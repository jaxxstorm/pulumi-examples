// Offline checks only: never import index.ts or initialize infrastructure.
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const pulumiRequire = createRequire(require.resolve('@pulumi/pulumi/package.json'));
const semver = pulumiRequire('semver');

for (const [name, minimum] of Object.entries({
    'hosted-git-info': '2.8.9', 'path-parse': '1.0.7', minimist: '1.2.8',
    protobufjs: '6.11.6', 'shell-quote': '1.7.3', 'aws-sdk': '2.1220.0',
})) {
    test(`${name}: locked and corresponding installed copies meet ${minimum}`, () => {
        let found = 0;
        function visit(dependencies, directory) {
            for (const [dependency, entry] of Object.entries(dependencies || {})) {
                const installed = path.join(directory, 'node_modules', dependency);
                if (dependency === name) {
                    found++;
                    assert.ok(semver.gte(entry.version, minimum), `${name}@${entry.version} < ${minimum}`);
                    assert.equal(JSON.parse(fs.readFileSync(path.join(installed, 'package.json'))).version, entry.version);
                }
                visit(entry.dependencies, installed);
            }
        }
        visit(require('./package-lock.json').dependencies, __dirname);
        assert.ok(found > 0);
    });
}

test('mkdirp-resolved minimist parses arguments without prototype pollution', () => {
    const parse = createRequire(pulumiRequire.resolve('mkdirp'))('minimist');
    assert.deepEqual(parse(['--name', 'offline', '-n', '3', 'file']), { _: ['file'], name: 'offline', n: 3 });
    const key = 'offlineMinimistRegression';
    assert.equal(Object.hasOwn(Object.prototype, key), false);
    try {
        parse([`--__proto__.${key}`, 'polluted', `--constructor.prototype.${key}`, 'polluted']);
        assert.equal(Object.hasOwn(Object.prototype, key), false);
    } finally { delete Object.prototype[key]; }
});

const protobuf = pulumiRequire('protobufjs');
test('Pulumi-resolved protobuf rejects prototype pollution', () => {
    const key = 'offlineProtobufRegression';
    assert.equal(Object.hasOwn(Object.prototype, key), false);
    try {
        protobuf.util.setProperty({}, `__proto__.${key}`, 'polluted');
        assert.equal(Object.hasOwn(Object.prototype, key), false);
    } finally { delete Object.prototype[key]; }
});

test('Pulumi-resolved protobuf round trips', () => {
    const Message = protobuf.parse('syntax = "proto3"; message Item { string name = 1; uint32 id = 2; }').root.lookupType('Item');
    const value = { name: 'offline', id: 42 };
    assert.equal(Message.verify(value), null);
    assert.deepEqual(Message.toObject(Message.decode(Message.encode(value).finish())), value);
});

test('hosted repository URLs, path parsing and shell argument quoting work offline', () => {
    assert.equal(require('hosted-git-info').fromUrl('github:example/project').https(), 'git+https://github.com/example/project.git');
    assert.deepEqual(require('path-parse')('/tmp/example.txt'), {
        root: '/', dir: '/tmp', base: 'example.txt', ext: '.txt', name: 'example',
    });
    const quote = require('shell-quote');
    const args = ['simple', 'two words', '$(not-executed)', "single'quote"];
    assert.deepEqual(quote.parse(quote.quote(args)), args);
});

test('AWS provider-resolved SDK constructs an S3 request without sending it', () => {
    const awsRequire = createRequire(require.resolve('@pulumi/aws/package.json'));
    const AWS = awsRequire('aws-sdk');
    const client = new AWS.S3({ region: 'us-east-1', credentials: new AWS.Credentials('offline', 'offline') });
    const request = client.putObject({ Bucket: 'offline-example', Key: 'example.txt', Body: 'offline' });
    // Build is intentionally not called: it may resolve endpoints/credentials.
    assert.equal(request.operation, 'putObject');
    assert.deepEqual(request.params, { Bucket: 'offline-example', Key: 'example.txt', Body: 'offline' });
    assert.equal(client.api.operations.putObject.httpMethod, 'PUT');
});

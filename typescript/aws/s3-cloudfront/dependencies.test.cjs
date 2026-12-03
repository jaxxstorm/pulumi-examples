// Offline only: never import index.ts or contact AWS.
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const protobuf = createRequire(require.resolve('@pulumi/pulumi/package.json'))('protobufjs');

test('locked protobuf copies and corresponding installed copies meet 6.11.6', () => {
    let found = 0;
    for (const [location, entry] of Object.entries(require('./package-lock.json').packages)) {
        if (!location.endsWith('node_modules/protobufjs')) continue;
        found++;
        const version = entry.version.split('.').map(Number);
        assert.ok(version[0] === 6 && (version[1] > 11 || (version[1] === 11 && version[2] >= 6)), entry.version);
        assert.equal(JSON.parse(fs.readFileSync(path.join(__dirname, location, 'package.json'))).version, entry.version);
    }
    assert.ok(found > 0);
});

test('Pulumi-resolved protobuf setProperty rejects prototype pollution', () => {
    const key = 'offlineCloudfrontProtobufRegression';
    assert.equal(Object.hasOwn(Object.prototype, key), false);
    try {
        protobuf.util.setProperty({}, `__proto__.${key}`, 'polluted');
        assert.equal(Object.hasOwn(Object.prototype, key), false);
    } finally {
        delete Object.prototype[key];
    }
});

test('Pulumi-resolved protobuf serialization round trips', () => {
    const Message = protobuf.parse('syntax = "proto3"; message Item { string name = 1; uint32 id = 2; }').root.lookupType('Item');
    const value = { name: 'offline', id: 42 };
    assert.equal(Message.verify(value), null);
    assert.deepEqual(Message.toObject(Message.decode(Message.encode(value).finish())), value);
});

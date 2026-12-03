# Dependency maintenance — November 30, 2026

This is one isolated batch in draft consolidation PR #234, not full security
remediation or proof of live EKS compatibility. Selected the oldest uncovered
source request (#14) and the other uncovered requests for the same example.
Resumed the interrupted November 29 local candidate; preserved its files in the
November 30 evidence and independently reran baseline/candidate validation.

## Source requests

All source heads were freshly verified open and unchanged before publication.

| PR | Inspected source SHA | Requested update |
| --- | --- | --- |
| #14 | ac4e54b681aa175998979dd365c3eb8eb06cdee0 | hosted-git-info 2.8.9 |
| #19 | b1b96f55e45bbb4fb3ac88fe27de80207c908af1 | path-parse 1.0.7 |
| #71 | afa0220259d2193f138b86609afde1375c43fbf4 | minimist 1.2.6 |
| #105 | b9dcc621018c188fc894ff52a967c6038aae4478 | protobufjs 6.11.3 |
| #142 | cbafa885bfa2001685ce356c0cbc5ac369dd7d95 | shell-quote 1.7.3 |
| #170 | 38174c52d8a8670e516efa5ddd1880d5d334facb | aws-sdk 2.1220.0 |
| #227 | e4b44e548bcdc8331155d0e590acaceacc08ffc2 | minimist 1.2.8; supersedes #71 |

The lock selects hosted-git-info 2.8.9, path-parse 1.0.7, minimist 1.2.8,
protobufjs 6.11.6, shell-quote 1.12.0 and aws-sdk 2.1693.0. Later compatible
versions supersede the historical requested floors, but still have advisories.
The SDK closure updates jmespath, uuid, xml2js/xmlbuilder and adds util's
compatibility helpers; shared function-bind, has-symbols, is-callable and
is-regex update to satisfy that closure. sax retains version 1.2.1 with
registry SHA512 integrity metadata. protobuf's compatible nested @types/node
13.13.15 is retained instead of the source PR's incidental 18.7.13 upgrade.
Direct dependency ranges, infrastructure source, and workflows are unchanged.

## Reproducible local checks

Node 26.7.0 / npm 11.19.0. Commands run inside this example (and an isolated
copy of its untouched HEAD files for the baseline):

```sh
npm ci --ignore-scripts --no-audit
node --test dependencies.test.cjs
./node_modules/.bin/tsc --noEmit
npm ls --all
npm audit --json
npm audit --omit=dev --json
npm install --package-lock-only --lockfile-version=1 --ignore-scripts --no-audit
```

- Clean install, typecheck and full dependency tree pass for baseline and candidate.
- Baseline: **4 pass, 7 expected failures** (six version floors and actual
  protobuf `util.setProperty` prototype pollution through Pulumi's resolver).
  Candidate: **11 pass, 0 fail**, no skips.
- The pollution test starts with a clean prototype and cleans its marker in
  `finally`. Other offline tests cover protobuf serialization, mkdirp's minimist,
  hosted Git URLs, paths, shell quoting, and AWS-provider-resolved SDK S3 request
  construction. The SDK request is neither built nor sent; no infrastructure
  entry point is imported.
- Previous nine example suites: **58/58 pass**, all nine typechecks pass using
  their existing installations; these are not fresh installs of every example.
- Two repeated lock-v1 generations and one clean-directory generation containing
  only package.json/package-lock.json are byte-identical:
  SHA256 `a26077599bf5d61f512033560b3025fc8f27fb67117e64ecc4cb6b621af302c7`.
- AWS, Kubernetes and Docker provider-install hooks, awsx peer installation,
  protobuf postinstall and all other lifecycle scripts are disabled. No Pulumi
  commands, infrastructure integration tests, or deployments were run.
- Old-lockfile/deprecation warnings and the AWS SDK v2 end-of-support warning
  remain. Tests rely on installed transitive dependencies and the modern local
  Node test runner; supported-runtime CI and explicit test dependencies remain
  follow-up work.

## Remaining audit findings

Both full and production audits exit 1. Each changes from **19** vulnerable
package entries (2 low, 5 moderate, 8 high, 4 critical) to **15**
(3 low, 3 moderate, 8 high, 1 critical). Eleven advisory IDs disappear; none
are introduced. Severity buckets are package classifications, not distinct
advisory counts. Full advisory URLs, ranges and fix availability are retained
in the local evidence JSON.

| Severity | Remaining packages |
| --- | --- |
| Critical | form-data |
| High | @grpc/grpc-js, @pulumi/pulumi, brace-expansion, minimatch, node-fetch, protobufjs, semver, tmp |
| Moderate | @protobufjs/utf8, aws-sdk, uuid |
| Low | @pulumi/aws, @pulumi/kubernetes, diff |

Fixing the reproduced protobuf issue does not remove all protobuf advisories.
This batch is not a clean audit or a readiness decision.

Evidence: watcher `20261130T150208Z/pulumi-examples-batch/`, including original
source heads/diffs, inherited candidate snapshots, baseline/candidate command
outputs, dependency delta, complete audits, deterministic hashes and exact-head
publication checks. Added-line security scan and diff check are performed
before commit. Review is implementer self-review only, not independent or human
approval. No repository Actions workflow validates these examples; local tests
must not be represented as remote CI success. Keep PR #234 draft and all source
PRs open; no merges, closures, releases or policy changes are authorized.

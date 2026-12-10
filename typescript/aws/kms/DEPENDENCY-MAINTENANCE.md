# KMS dependency maintenance — December 10, 2026

Partial batch in draft consolidation #234. Covers Dependabot #164 at
`f2418d1883291ec19f38750afd3e08f3e0d34f45` (protobufjs 6.10.2 → requested
6.11.3). Uses compatible 6.11.6 instead; retains nested @types/node 13.13.40.
Only protobufjs version/integrity and its upstream @types/node requirement
change, plus lock-key ordering. Direct ranges, provider versions, infrastructure
code and workflows are unchanged. Resumes the interrupted December 9 candidate,
with fresh baseline and candidate validation rather than reusing old results.

## Local validation

Node 26.7.0 / npm 11.19.0; lockfile v1 retained.

- Fresh baseline and candidate `npm ci --ignore-scripts --no-audit --no-fund`
  pass. Inspected AWS and Docker install hooks invoke Pulumi plugin installation;
  these and protobuf postinstall/all other lifecycle hooks were disabled.
  Old-lockfile and dependency deprecation warnings remain.
- `node --test dependencies.test.cjs`: baseline 1 pass / 2 expected failures;
  candidate 3/3 pass. Tests cover recursive locked protobuf floors and their
  corresponding installed copies, actual Pulumi-resolved `util.setProperty`
  prototype pollution, and protobuf serialization. The pollution fixture checks
  initial cleanliness and cleans its harmless marker in `finally`.
- Baseline and candidate `./node_modules/.bin/tsc --noEmit` and `npm ls --all`
  pass. No infrastructure entry point is imported or executed.
- Two in-place regenerations and a clean-directory regeneration using
  `npm install --package-lock-only --lockfile-version=1 --ignore-scripts --no-audit --no-fund`
  are byte-identical, SHA256
  `ea33ff2fa7f118689ff18f8e1176cdcc9c008a286557ed0f94f7089563972126`.
- All fourteen previous example suites pass (88 tests) and fourteen typechecks
  pass on existing installations; those are not fresh installs.

## Remaining blockers

Fresh full and production audits both exit 1. Each baseline has 19 vulnerable
package entries (1 low, 10 moderate, 6 high, 2 critical); each candidate also has
19 (1 low, 10 moderate, 7 high, 1 critical). Advisory IDs 1095134, 1097723 and
1244632 disappear; none are introduced. Severity reclassification is not a new
advisory. Critical minimist and high protobufjs findings remain: this historical
patch batch is NOT full security remediation.

Remaining affected packages: @grpc/grpc-js, @protobufjs/utf8, @pulumi/aws,
@pulumi/pulumi, aws-sdk, brace-expansion, diff, glob, hosted-git-info, js-yaml,
minimatch, minimist, path-parse, protobufjs, read-package-json, read-package-tree,
semver, uuid and xml2js.

One-shot implementer self-review only, not independent approval. No example
build/test Actions workflow exists; local tests are not remote CI or live AWS
validation. Maintainer review, supported-runtime CI and further modernization
remain outstanding. Keep draft and every source PR open. No deployment,
infrastructure execution, workflow/policy changes, force push, merge or release.

Evidence: watcher run `20261210T150219Z/pulumi-examples-batch`, containing fresh
baseline/candidate logs, audits, prior-suite results, lock hashes, source patch,
publication readbacks and coverage ledger.

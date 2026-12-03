# S3 CloudFront dependency maintenance — December 3, 2026

Partial draft consolidation #234 covers source #122 at
`2ba6fe9f19d5b7f9072e498788407ed9e709e0c7` (protobufjs 6.11.3 request).
The inspected source changes only protobufjs. This batch updates 6.11.2 to
6.11.6 within the existing consumer range, retaining lockfile v2 and all
other package versions. npm adds protobuf's license metadata. Direct ranges,
infrastructure source and workflows are unchanged. Source PR stays open.

## Executed validation

Node 26.7.0 / npm 11.19.0:

- Baseline and candidate clean `npm ci --ignore-scripts --no-audit` pass.
  AWS and Docker plugin install hooks and all lifecycle scripts disabled.
  Legacy dependency deprecation warnings remain.
- `node --test dependencies.test.cjs`: baseline 1 pass, 2 expected failures
  (locked-version floor and actual Pulumi-resolved `util.setProperty`
  prototype pollution); candidate 3 pass, no failures/skips. Offline
  serialization round trip also passes. Prototype marker cleaned in finally.
- Baseline/candidate `./node_modules/.bin/tsc --noEmit` and `npm ls --all` pass.
- Two repeated `npm install --package-lock-only --lockfile-version=2
  --ignore-scripts --no-audit` runs and a clean directory containing only
  package.json/package-lock.json reproduce identical SHA256:
  `95e2a64cac91a15dca6224ebb081ef1f8e0a794c4ec874d034fd154e52d4b5cc`.
- Previous twelve example suites: 82 tests pass and all twelve typechecks
  pass on existing installations; they were not clean-installed again.

## Remaining security and review blockers

Both full and production npm audits exit 1. Each baseline has 16 vulnerable
package entries (3 low, 5 moderate, 6 high, 2 critical); each candidate has
16 (3 low, 5 moderate, 7 high, 1 critical). No new advisory IDs; removed IDs
1095135, 1097723 and 1244632. The high increase is severity reclassification,
not a new advisory. minimist remains critical and protobufjs has remaining
high advisories. This bounded historical request is not full remediation.
Full raw audits and baseline/candidate logs are retained under the run's
pulumi-examples-batch folder in durable local watcher evidence.

One-shot implementer self-review only, not independent approval. Maintainer
review, supported-runtime CI, and remaining dependency modernization are
outstanding. Local compilation/offline tests do not establish live
infrastructure compatibility or passing remote CI. No infrastructure entry
point imported, provider invoked, deployment, workflow change, merge or closure.

# Fargate dependency maintenance — December 1, 2026

Partial draft consolidation #234 covers source #118 at
`f2491e898d1838bc08c5f51de68ba07b79c72a4e` (protobufjs 6.11.3 request).
The inspected source changes only protobufjs. This batch updates 6.11.2 to
6.11.6 within the existing consumer range, retaining lockfile v2 and all
other package versions. npm adds protobuf's license metadata. Direct ranges,
infrastructure source and workflows are unchanged. Source PR stays open.

## Executed validation

Node 26.7.0 / npm 11.19.0:

- Baseline and candidate clean `npm ci --ignore-scripts --no-audit` pass.
  AWS and Docker plugin install hooks and all lifecycle scripts disabled.
- `node --test dependencies.test.cjs`: baseline 1 pass, 2 expected failures
  (locked-version floor and actual Pulumi-resolved `util.setProperty`
  prototype pollution); candidate 3 pass, no failures/skips. Offline
  serialization round trip also passes. Prototype marker cleaned in finally.
- Baseline/candidate `./node_modules/.bin/tsc --noEmit` and `npm ls --all` pass.
- Two repeated `npm install --package-lock-only --lockfile-version=2
  --ignore-scripts --no-audit` runs and a clean directory containing only
  package.json/package-lock.json reproduce identical SHA256:
  `7054f8b97e41a3f11965452789359d00488a49972aa906bd02f2dc6693f383a0`.
- Previous ten example suites: 69 tests pass and all ten typechecks pass on
  existing installations; they were not clean-installed again.

## Remaining security and review blockers

Both full and production npm audits exit 1. Each baseline has 14 vulnerable
package entries (3 low, 4 moderate, 6 high, 1 critical); each candidate has
14 (3 low, 4 moderate, 7 high, 0 critical). No new advisory IDs. The high
increase is severity reclassification, not a new advisory. protobufjs still
has high advisories: this bounded historical request is not full remediation.

Remaining high: @grpc/grpc-js, @pulumi/pulumi, brace-expansion, js-yaml,
minimatch, protobufjs, semver. Moderate: @protobufjs/utf8, aws-sdk, uuid,
xml2js. Low: @pulumi/aws, @pulumi/awsx, diff. Full raw audit reports and
baseline/candidate logs retained under the run's pulumi-examples-batch
folder in the durable local watcher evidence.

One-shot implementer self-review only, not independent approval. Maintainer
review, supported-runtime CI, and remaining dependency modernization are
outstanding. Local compilation/offline tests do not establish live
infrastructure compatibility or passing remote CI. No infrastructure entry
point imported, provider invoked, deployment, workflow change, merge or closure.

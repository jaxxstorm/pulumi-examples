# Dependency maintenance — December 2, 2026

One bounded batch in draft PR #234, selected by the oldest remaining source
request (#15) and the compatible requests for the same example. This is not
full security remediation or validation against a live Kubernetes cluster.

## Source provenance

| PR | Inspected source head | Requested floor |
| --- | --- | --- |
| #15 | 62abb7d7bfc6e74f38af4003c7fccaee7c873edb | hosted-git-info 2.8.9 |
| #22 | 242801acd6ae47f86d26b4b3fed5b86209446dfc | path-parse 1.0.7 |
| #70 | c7da5f96e7ddc2049ca6f4a0d75d68815889c5a9 | minimist 1.2.6 |
| #104 | f6db7eedd0b4524fb8046a405ceb14040faa17ae | protobufjs 6.11.3 |
| #139 | 07fc986f8d3e1f5854e7ed73b64daad8a22b2823 | shell-quote 1.7.3 |
| #229 | 7d16680639413ca61a80b36479b329a300c077fa | minimist 1.2.8; supersedes #70 |

Selected hosted-git-info 2.8.9, path-parse 1.0.7, minimist 1.2.8,
protobufjs 6.11.6 and shell-quote 1.12.0 within the existing dependency ranges.
The nested protobuf @types/node 13.13.15 is retained, avoiding the incidental
Node types upgrade in #104. Direct dependency ranges, infrastructure source,
and workflows are unchanged; original lockfile v1 is retained.

npm also reconciles kubernetesx 0.1.3's dependency metadata to `latest`, matching
both its registry manifest and installed package.json. This does **not** upgrade
providers: duplicate Kubernetes 2.4.1 and Pulumi 2.7.1 entries are deduplicated to
identical root versions. An offline metadata-resolution check passes before and
after deduplication. The broad upstream tags are not a recommendation to update
providers without separate compatibility testing. npm also reorders root keys.

## Local validation

Node 26.7.0 / npm 11.19.0; commands run inside this example and an isolated copy
of the untouched previous draft head for baseline comparison:

```sh
npm ci --ignore-scripts --no-audit
node --test dependencies.test.cjs
./node_modules/.bin/tsc --noEmit
npm ls --all
npm audit --json
npm audit --omit=dev --json
npm install --package-lock-only --lockfile-version=1 --ignore-scripts --no-audit
```

- Baseline and candidate clean installs, compilation and full dependency trees pass.
- Baseline: **4 pass, 6 expected failures** — five version floors and an actual
  Pulumi-resolved protobuf `util.setProperty` prototype-pollution regression.
  Candidate: **10/10 pass**, no skips. The prototype starts clean and the marker
  is removed in `finally`, including on the red baseline.
- Other tests exercise consumer-resolved minimist arguments, protobuf round
  trips, Git URL parsing, paths, shell quoting and kubernetesx provider resolution.
  Floor checks cover every locked copy and its corresponding installed version.
- Previous eleven suites: **72/72 pass**, all eleven typechecks pass on existing
  installations, not fresh installs of all earlier examples.
- Two repeated lock generations and a clean directory containing only
  package.json/package-lock.json produce identical bytes: SHA256
  `2d0c37889fa06206fc9e50ad2a8205946aeb5ea58ffdeb0be81334a3062fd0f7`.
- Kubernetes provider-install hooks, protobuf postinstall and all other lifecycle
  scripts are disabled. No infrastructure entry point is loaded, kubeconfig read,
  Pulumi command run, or infrastructure service contacted. Installation/audit
  registry access is separate from the offline tests.
- Old-lockfile/deprecation warnings remain. The tests use the modern local Node
  test runner and installed transitive packages; supported-runtime hosted CI and
  explicit test dependencies remain follow-up work.

## Remaining audit findings

Full and production audits each exit 1: **17 → 13** vulnerable package entries.
Baseline: 2 low, 3 moderate, 8 high, 4 critical. Candidate: 2 low, 1 moderate,
9 high, 1 critical. Nine advisory IDs disappear; none are introduced. Severity
counts classify packages, not unique advisories; a high-count increase is not
proof of a new advisory. protobufjs still has high-severity findings.

| Severity | Remaining packages |
| --- | --- |
| Critical | form-data |
| High | @grpc/grpc-js, @pulumi/kubernetesx, @pulumi/pulumi, brace-expansion, minimatch, node-fetch, protobufjs, semver, tmp |
| Moderate | @protobufjs/utf8 |
| Low | @pulumi/kubernetes, diff |

All advisory details, source diffs, lifecycle hooks, baseline/candidate output,
lock hashes, previous-suite results and publication verification are retained
under watcher `20261202T150204Z/pulumi-examples-batch/`.

Review is one-shot implementer self-review and added-line security scanning,
not independent agent or human approval. No example build/test workflow exists;
local test success is not hosted CI. Existing audit findings, remaining source
backlog and maintainer review keep #234 draft. No source PR is closed. No merge,
release, deployment, policy change or workflow write is part of this batch.
The existing credential lacks workflow scope; this source-only update uses a
normal authenticated push, not a scope bypass. Any unsigned-commit setting is
command-local; global signing and credential configuration are unchanged.

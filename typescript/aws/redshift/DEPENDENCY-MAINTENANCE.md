# Redshift dependency maintenance

This isolated batch covers Dependabot #119 at source head
`8a57f52b97689247d919c7c0c7de9e29fdc3d5c6`: protobufjs 6.11.2 → 6.11.6,
which exceeds its requested 6.11.3 floor without changing the provider versions.
The original PR remains open. This is partial maintenance, not a clean security audit.

## Offline validation (2026-12-08)

Validated using Node 26.7.0 and npm 11.19.0:

```sh
npm ci --ignore-scripts --no-audit --no-fund
node --test dependencies.test.cjs
node node_modules/typescript/bin/tsc --noEmit
npm ls --all
npm audit --json
npm audit --omit=dev --json
```

All lifecycle scripts were disabled: AWS and Docker provider install hooks would
install Pulumi plugins. No example entry point, kubeconfig, deployment, or live
infrastructure was invoked. Compilation and dependency tests do not establish
compatibility with a real AWS account or a supported CI runtime.

The unchanged baseline passed compilation and dependency-tree validation, but
failed the protobuf version-floor and prototype-pollution regressions (one pass,
two expected failures). The updated candidate passed all three tests, compilation,
and dependency-tree validation after a clean install. The tests resolve protobuf
through Pulumi, cover locked copies and corresponding installed copies, and test
an offline serialization round trip.

The v1 lock was regenerated twice in place and once in an otherwise clean directory
containing only package.json and package-lock.json, using:

```sh
npm install --package-lock-only --ignore-scripts --no-audit --no-fund --lockfile-version=1
```

All generated locks had SHA-256
`17cd37cf26834ee49746008fdbbdcd8d0d6a903f68d0bc4390b1bd633306d03b`.

Full and production audits both still exit 1: 16 affected entries each
(0 critical, 7 high, 8 moderate, 1 low), versus baseline 16
(1 critical, 6 high, 8 moderate, 1 low). Advisory IDs 1095135, 1097723,
and 1244632 disappeared; no new advisory IDs appeared. The high count increases
because protobufjs still has high advisories after its critical advisory is removed.
Remaining vulnerabilities and deprecated dependencies require separate modernization.

The lock/test candidate was inherited from interrupted maintenance and revalidated
against a fresh snapshot of the published head. No independent or human approval
is implied; remote CI and maintainer review remain separate gates.

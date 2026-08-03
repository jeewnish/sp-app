# Dependency security status

Last reviewed: 2026-07-28

## Current release gate

After updating to Expo `54.0.36`, `npm audit --omit=dev` reports 31 transitive findings: 23 high and 8 moderate, with no critical findings. Affected build/runtime trees include Expo CLI, React Native code generation, Clerk/viem, `brace-expansion`, `js-yaml`, `postcss`, `shell-quote`, and `ws`.

The automatic all-finding remediation proposes Expo 57. That upgrade is outside this project's Expo SDK 54 constraint and must not be applied automatically.

Security acceptance remains incomplete until one of the following is completed:

1. Expo publishes an SDK 54-compatible patch that resolves the affected build dependencies, or compatible dependency overrides are reviewed and verified with Expo Doctor and production exports.
2. Each remaining finding is assessed for build-time and runtime reachability, then receives a time-bounded exception with a named owner and expiry date.

Do not use `npm audit fix --force` for this repository. Re-run the following after every dependency change:

```text
npm test
npx expo-doctor
npx expo export --platform android
npm audit --omit=dev
```

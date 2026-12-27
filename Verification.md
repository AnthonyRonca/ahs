# Verification · December 27, 2026

The application was copied into a clean directory without the original dependencies, build, credentials or database. Checks used Node 24.13.0 and npm 11.6.2 on macOS.

| Check | Result |
| --- | --- |
| Locked install | npm ci succeeded from the local package cache |
| Biome, TypeScript and Next.js build | Passed |
| Vitest | 23 passed |
| Playwright | 38 passed across desktop Chromium, Pixel 7 and iPhone 13 emulation. The single desktop skip is a touch-only test. |
| Fresh native Supabase stack | All three migrations applied. Synthetic seed, optional budget and anonymous read denial verified. |
| CMS | New editor setup, draft ownership, shared editor access, denial and revocation passed. |
| Inquiry and file handling | Concurrent retries, conflicting submissions, simulated alerts, private file transfer and access checks passed. |
| Staff | Both roles, manual intake, stale update protection, handoff, visit approval, signed value and simulated review requests passed. |

The integration tests used a separate loopback server on port 4320 with just the test origin adjusted, leaving the working preview on 4318. The delivered project uses 4318. Browser tests simulate saves, retries and uploads. The integration checks use a real local database with synthetic records. Screenshots show fictional data. Physical phones, production infrastructure, messaging and real customer records were outside this test.

See the [application guide](Website/ahs/README.md#verify-changes) to repeat the checks.

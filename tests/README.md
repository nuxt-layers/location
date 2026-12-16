# Location test-first candidate

No production code or package exports exist yet. The tests intentionally depend on the target public package; missing exports are a legitimate red-phase failure. There are no production stubs, silent test skips or substitute Location implementation.

## Tooling

Node 26.14.0, Corepack 0.36.0, pnpm 12.25.1, TypeScript 6.0.3, Nuxt 4.7.1, Vue 3.5.47 and Playwright 1.66.0 follow the accepted Development Tools catalogue. Vitest and V8 coverage 5.1.2 follow the Cryptographic candidate; pg and its types 8.23.1 and axe Playwright 4.13.0 follow the Identity development manifest. These are selected candidate versions, not installed or verified resolutions. No Nuxt test-utils dependency is needed: tests exercise the real independent Nuxt adapter and browser rather than a simulated runtime.

Generate the lockfile and synchronise the local toolchain through the authorised Development Tools procedure. Do not fabricate a lockfile or relax the repository supply-chain rules. None of the commands below has been run by the assistant.

| Command | Scope |
|---|---|
| pnpm test | Pure geography/device and public contract checks |
| pnpm typecheck | Actual public declaration and fixture type checks |
| pnpm test:integration | Real disposable PostgreSQL with isolated contract-conformant external ports |
| pnpm test:runtime | Real HTTP adapter in independently composed loopback Nuxt host |
| pnpm test:browser | Playwright/axe against the real presentation-enabled host |
| pnpm test:providers | Real mandatory provider acceptance |
| pnpm test:recovery | Explicit disposable infrastructure backup/restore acceptance |
| pnpm test:consumer | Clean external installation from packed candidate |
| pnpm test:performance | Explicit provisioned reference workload and 10,000-point exchange |
| pnpm test:coverage | Owned code coverage, 90% statements/lines/functions and 85% branches |

The default test command does not start external infrastructure, browsers or reference benchmarks. Explicitly select the other projects under owner authorisation. All applicable acceptance projects remain required; no missing environment is a pass.

## Disposable infrastructure and fixture inputs

Use a newly provisioned disposable PostgreSQL 18 database per integration run, separate owner runtime and migration credentials, and no existing application data. Run serially; the fixture uses distinct UUID ranges and explicit clock advancement. The owner destroys the disposable resource after the run. Set LOCATION_TEST_DISPOSABLE=yes, LOCATION_TEST_DATABASE_URL and LOCATION_TEST_MIGRATION_URL only for these resources.

Real-provider and reference projects require absolute local module paths LOCATION_TEST_PROVIDER_MODULE and LOCATION_TEST_REFERENCE_MODULE. Each exports createFixture() returning the typed fixture described in tests/fixtures/real-providers.ts, with actual composed provider bindings, trusted context and resource cleanup. Reference additionally supplies fifty authorised principals across ten scopes, independently recorded inventory of 100,000 active places and 250,000 pins, and sampled real references. Provision data through public contracts, record exact revisions and counts. LOCATION_TEST_REFERENCE=yes explicitly enables the reference workload. Do not represent supplied counts alone as measured acceptance. Recovery additionally requires LOCATION_TEST_RECOVERY=yes and LOCATION_TEST_RECOVERY_MODULE implementing the real Infrastructure orchestration boundary in tests/providers/recovery.test.ts, including qualified disposition and actual backup/restore. No real provider acceptance is possible through doubles.

For the independent Nuxt host, use tests/fixtures/nuxt-host, install the candidate through its package entrypoints and supply the same real provider fixture module. HTTP-only mode needs no presentation bindings. For presentation enable LOCATION_TEST_PRESENTATION=yes and supply compatible, actual UI/Theme Manager/Help contributions through the host configuration (LOCATION_TEST_NUXT_LAYERS where applicable). The host must bind only loopback; set LOCATION_TEST_HTTP_URL and LOCATION_TEST_HTTP_HEADERS to its address and authorised synthetic caller headers. The picker fixture is test-only. No host endpoint implements Location behaviour. Owner provides appropriate access, theme and locale configuration; never use real credentials or data.

For independent package acceptance, LOCATION_TEST_PACKAGE_TARBALL identifies the authorised packed candidate. The test installs it in a clean temporary directory from the local package store, performs actual Node ESM and TypeScript consumer checks, and cleans up. No source aliases or deep imports.

## Evidence and limitations

See the existing requirement-to-evidence mapping in docs/TEST-SPECIFICATION.md. The suite includes executable tests in every domain assertion group and eight Vitest projects plus Playwright. It is not yet demonstrated to provide 100% mandatory requirement coverage: the mapping identifies exact remaining subcases. External GIS application evidence and manual visual/usability review remain required, and numerical geographic tolerances must be refined against the selected published transformation profile. Real-provider compatibility and production package exports are absent; no test results or acceptance status are claimed.

No tests, builds, benchmarks or CI workflows have been run. No production functionality or approved functional contracts have been modified.

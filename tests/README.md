# Test-first candidate

PR #2 was merged before executable work began. This branch starts from its accepted specification.

The candidate has no production package exports yet. Geography and export assertions deliberately import the specified package entrypoints, which must fail until implemented. No production stubs or test substitutes for Location have been created.

Run only with owner authorisation. Install dependencies and generate the lockfile using the selected toolchain; no installation or execution was performed. Use a newly provisioned disposable PostgreSQL 18 database with separately scoped migration/runtime credentials per run. Set LOCATION_TEST_DISPOSABLE=yes, LOCATION_TEST_DATABASE_URL and LOCATION_TEST_MIGRATION_URL only for those resources. Destroy the disposable fixture after the run. The isolated typed provider doubles do not establish real provider acceptance.

Coverage gates: 90% statements, lines and functions, 85% branches (approved); mandatory requirement coverage 100%. This initial executable subset covers pure geography/device, public exports and selected native persistence/security cases. Remaining cases in TEST-SPECIFICATION.md are pending, including exhaustive per-operation and HTTP cases, real-provider acceptance, GIS reference vectors and interoperability, browser/Nuxt presentation, recovery, performance, full type fixtures, and separate project coverage reporting. No completion or acceptance claim is made.

Vitest 4 range follows the existing Clock development manifest; pg is the governing default driver. Exact compatible dependency pins, lockfile and supporting browser/Nuxt/axe tooling remain to be reconciled with Development Tools. No external provider implementation has been inspected or modified.

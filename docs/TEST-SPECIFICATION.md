# Location test specification

Status: target verification specification; no executable suite or executed evidence. Applies to contract 1.0.0-target. The governing design and contract remain normative.

## Baseline and scope

- Location master: d90563559e497c0dafc035ff550ac55f08c7a1da; root CONTRACT.md, capability.json, infrastructure-requirements.json and toolchain.json. No implementation or tests exist at baseline.
- Architecture master: 0ec322a72e017acd9d59d1141aa126d23284697a; docs/capabilities/location/capability-record.md and artefact.json; Engineering Standard, applicable standards and ADRs listed in RESOURCES.md; development protocol G1–G4.
- Infrastructure master: a6836cea3c0758c5b3fa8cbea5988d2f83549fa1; scoped PostgreSQL 18 and Storage/Scheduler integration via public contracts.
- Development Tools master: 90c71d8da43e1cd5e8f5d0aa381c2086d54eecdc215d4d3944e6955e387ded31; catalogue and shared standards.

Verify Location-owned register, geographic calculations, scoped disclosure, pins, exchange, projections, lifecycle and optional presentation. Do not test IAM policy evaluation, external GIS engines, source content ownership, routing, occupancy, custody, postal delivery, tracking, Storage internals or Scheduler internals. Test Location's observable interactions with these owners. Use target binding types for isolated tests; real provider compatibility remains a separate acceptance obligation.

## Phase 1 — Assertion matrix

Every row is a parameterised group. All assertions within a row must pass. Unless stated otherwise, use a valid trusted context, qualified providers, a private active place and current revision. Establish independent pre/post observations via public reads, receipts, provider call captures and, only for persistence invariants, owner-scoped database evidence. Rejected commands must not create domain changes, successful receipts, outbox facts or external effects; required denial audit and bounded diagnostics are permitted. Successful mutations must produce exactly the specified durable outcome, receipt and applicable event, never imply independent delivery. Test each applicable case through typed and HTTP interfaces; pure helpers also directly in Node and browser. HTTP route, method, permission and input/output references below are taken directly from CONTRACT.md §3; §2 and typed declarations supply complete field constraints.

### Universal operation assertions (LAC-07)

U01: for each operation below use valid minimum and full inputs; assert exact documented Result shape, permitted projection, HTTP mapping and safe status. Verify compile-time signature and runtime validation separately. For every field exercise omitted required, wrong type, null, unknown key, empty and boundary values where applicable; for patches null clears optional only. For every read test empty, missing, concealed and provider-unavailable distinctly where safe. For every protected operation test unauthenticated, wrong scope, revoked standing, missing permission, malformed trusted context, forged body caller, missing qualified constraints, expired evidence, and applicable assurance/procedure/entitlement; no forbidden disclosure or effects. For every command test same request/digest replay, differing digest conflict, stale expected revision, cancellation before and after commit, response loss and receipt reconciliation; no duplicate writes/events. Apply permissions and source checks before ranking, lookup, or output. Verify typed/HTTP semantic parity including Request-Id, Idempotency-Key and If-Match conflicts, JSON dates/units, repeated query arrays, safe problem details and private stream headers. No client task or provider binding endpoints.

### Operation inventory and traceability

Each OP row inherits U01 and requires its domain assertion group below. The expected outcome is the contract input-to-output mapping shown; compare the complete permitted shape to the named typed declaration, not to existing code.

| ID | Typed operation | HTTP | Permission suffix | Input → observable result |
|---|---|---|---|---|
| OP-01 | validateGeometry | POST /geometry/validate | read | Geometry, Accuracy → valid normalised geometry or field failures |
| OP-02 | transformGeometry | POST /geometry/transform | read | Geometry, target CRS → transformed geometry, provenance and accuracy |
| OP-03 | calculateSpatial | POST /geometry/calculate | read | permitted geometries, predicate or distance → result and units/uncertainty |
| OP-04 | createPlace | POST /places | create | Place fields, evidence → Place view, receipt |
| OP-05 | copyPlace | POST /places/{id}/copy | read and destination create | source ID/revision, destination scope, permitted fields, reason → new private unverified Place and receipt |
| OP-06 | getPlace | GET /places/{id} | read | ID, revision?, asOf?, knownAt? → Place view or qualified redirect |
| OP-07 | listPlaces | GET /places | read | filters, sort, cursor, limit → page |
| OP-08 | querySpatial | POST /places/spatial-query | read | Query → qualified page/distance/predicate results |
| OP-09 | revisePlace | PATCH /places/{id} | edit | patch, evidence?, precondition → new revision |
| OP-10 | addEvidence | POST /places/{id}/evidence | edit | Evidence claim → recorded evidence and affected quality |
| OP-11 | withdrawEvidence | POST /places/{id}/evidence/{evidenceId}/withdraw | edit | evidence and place preconditions, reason → withdrawn evidence and requalified place revision |
| OP-12 | listEvidence | GET /places/{id}/evidence | evidence.read | filters, cursor → authorised evidence page |
| OP-13 | verifyPlace | POST /places/{id}/verification | verify | decision, evidence IDs, validity → decision and revision |
| OP-14 | restrictPlace | POST /places/{id}/restrict | restrict | reason → restricted revision |
| OP-15 | reinstatePlace | POST /places/{id}/reinstate | restrict | reason, evidence → active revision |
| OP-16 | retirePlace | POST /places/{id}/retire | retire | reason → retired revision |
| OP-17 | mergePlace | POST /places/{id}/merge | merge | target ID/revision, reason → both revisions and redirect |
| OP-18 | correctMerge | POST /places/{id}/correct-merge | merge | source/target preconditions, reason → corrected revision |
| OP-19 | listHistory | GET /places/{id}/history | history.read | time/revision filters, cursor → permitted history |
| OP-20 | putRelation | POST /places/{id}/relations | edit | endpoint, type, evidence → relation |
| OP-21 | withdrawRelation | DELETE /relations/{id} | edit | precondition → withdrawn relation |
| OP-22 | listRelations | GET /places/{id}/relations | read | type, cursor → permitted edges |
| OP-23 | grantShare | POST /places/{id}/shares | share | audience, fields, ceiling, expiry → Share |
| OP-24 | listShares | GET /places/{id}/shares | share | cursor → authorised grant metadata |
| OP-25 | revokeShare | DELETE /shares/{id} | share | precondition → revoked grant |
| OP-26 | createPin | POST /pins | pin.manage | placement, source, type, text, disclosure → Pin |
| OP-27 | revisePin | PATCH /pins/{id} | pin.manage | patch, precondition → Pin |
| OP-28 | getPin | GET /pins/{id} | read | ID → eligible Pin |
| OP-29 | listPins | POST /pins/query | read | bounds, type, place, cursor → eligible page/clusters |
| OP-30 | detachPin | DELETE /pins/{id} | pin.manage | precondition → detached receipt |
| OP-31 | resolvePinIntent | POST /pins/{id}/intent | read | open/view/download → current source-authorised intent or refusal |
| OP-32 | beginAttachment | POST /pins/{id}/attachments | attachment.manage | filename, media type, size, checksum → pending record and scoped upload intent |
| OP-33 | claimAttachment | POST /attachments/{id}/claim | attachment.manage | byte receipt, precondition → status, assessment reference |
| OP-34 | listAttachments | GET /pins/{id}/attachments | read | cursor → eligible attachments |
| OP-35 | getAttachmentIntent | POST /attachments/{id}/intent | read | preview/download → current scoped intent |
| OP-36 | detachAttachment | DELETE /attachments/{id} | attachment.manage | precondition → detach/deletion status |
| OP-37 | geocode | POST /providers/geocode | provider.query | bounded address, locale, bounds? → attributed candidates |
| OP-38 | reverseGeocode | POST /providers/reverse-geocode | provider.query | permitted point, accuracy → attributed candidates |
| OP-39 | getMapSource | GET /providers/map-source | provider.query | permitted viewport, layer, locale → approved tile/source descriptor and attribution |
| OP-40 | stageImport | POST /imports | exchange.import | format, byte length, checksum, source/staged upload reference?, mapping, licence → staged Job and upload intent if needed |
| OP-41 | claimImport | POST /imports/{id}/claim | exchange.import | byte receipt, precondition → staged Job with qualified custody and assessment status |
| OP-42 | previewImport | POST /imports/{id}/preview | exchange.import | mapping revision → validation summary, bounded item page |
| OP-43 | commitImport | POST /imports/{id}/commit | exchange.import and applicable create/edit | preview revision, selected item keys → queued Job |
| OP-44 | requestExport | POST /exports | exchange.export | scope, filters, format, fields, precision, CRS → queued Job |
| OP-45 | getJob | GET /jobs/{id} | job.read | ID → state, totals, qualified outcome |
| OP-46 | listJobItems | GET /jobs/{id}/items | job.read | filters, cursor → item results |
| OP-47 | cancelJob | POST /jobs/{id}/cancel | job.manage | expected revision → cancellation state |
| OP-48 | retryJob | POST /jobs/{id}/retry | job.manage and original operation | failed retryable items, precondition → Job |
| OP-49 | downloadExport | POST /exports/{id}/download | exchange.export | current authorised job ID → time-limited scoped delivery intent |
| OP-50 | redeemDelivery | GET /delivery/{deliveryRef} | original read or exchange.export | opaque scoped delivery reference → authorised private byte stream |
| OP-51 | getProjection | GET /projection | report.read or authorised source service | filters, snapshot/change cursor → scoped source page |
| OP-52 | exportProjection | GET /projection (content negotiation) | report.read or authorised source service | same filters, cursor, requested csv/json format → authorised bounded projection export |
| OP-53 | getSummary | GET /summary | report.read | period, scope, dimensions → qualified measures |
| OP-54 | getReceipt | GET /receipts/{requestId} | original operation | request ID → current permitted committed/unknown outcome |
| OP-55 | applyDisposition | POST /disposition | disposition | qualified instruction, record IDs, preconditions → per-record outcome |
| OP-56 | getStatus | GET /status | operate | scope, component → safe readiness, backlog, provider and job status |
| OP-57 | reconcile | POST /maintenance/reconcile | operate | scope, bounded task kind → Job/receipt |

### Domain assertions

| ID / authority | Preconditions and action | Required outcome and prohibited effects | Environment |
|---|---|---|---|
| A01 L-01, LAC-01 | createPlace with manual point, address only, both; international address without postcode; missing both; repeat source key in same and different scope | New opaque stable UUID, private active unverified revision, evidence and receipt; address-only searchable but no spatial match; scoped uniqueness only; invalid no write | Contract, DB |
| A02 L-02, LAC-01 | validateGeometry all six kinds; endpoints ±180/±90, out-of-range, NaN/infinity, wrong tuple dimension, open/collapsed/self-intersecting ring, holes, multi geometry, antimeridian; unknown CRS | Correct valid normalisation preserving meaning, longitude first, no silent swap, invalid or unsupported error, unknown accuracy explicit not zero; no persistence | Pure, HTTP |
| A03 L-02/05 | transformGeometry WGS84 and EPSG:27700 with independent registered reference vectors in coverage, unsupported/out-of-area; calculateSpatial identical, separated points, line/polygon nearest, inside/boundary/outside, intersect/within, dateline and uncertainty | Provenance/version/source CRS/accuracy preserved, correct metre geodesic not route; tolerance based on declared transformation accuracy/reference precision, no invented certainty; bounded execution | Pure, HTTP |
| A04 L-03, LAC-02 | revisePlace geometry/evidence/precision and descriptive fields; addEvidence conflicting sources; verifyPlace with current vs expired/withdrawn evidence; withdrawEvidence; listEvidence/listHistory | Revision increases, prior claims preserved, material change removes unjustified verification, no averaging, immutable decision binds evidence/revision, withdrawal requalifies atomically; effective and known-at history correct | Contract, DB |
| A05 L-04, LAC-02 | restrictPlace, reinstatePlace, retirePlace, mergePlace same owner with target revision and confirmation; correctMerge; redirect chain 16 and beyond, cyclic/cross-owner target, hidden step; pinned historical getPlace | Immediate concealment, reinstatement only qualified, retired no new normal association, merge atomically redirects without moving pins or broadening visibility; correction restores source via revision, history intact; bounded authorised resolution | DB, security |
| A06 L-05, LAC-03 | getPlace/listPlaces/querySpatial on ID, qualified key, prefix/alias, type, quality, lifecycle, relation, temporal, bounds/radius, nearest; ties, empty, cursor change/expiry/transfer | Authorised matching before ranking, deterministic name/ID or distance/ID ordering; permitted representation only, boundary distinct, indeterminate where accuracy insufficient; no hidden counts/clusters or precise oracle | Contract, DB |
| A07 L-05/06 | putRelation/listRelations/withdrawRelation with visible endpoints, duplicate/self/cyclic ancestry, historical edge and revoked endpoint | Valid descriptive edge, withdrawn history, no hidden endpoints or passage assertion; invalid no write | DB |
| A08 L-06, LAC-03 | grantShare/listShares/revokeShare to public/group, field and precision caps, expiry, duplicate, restrictive rights; copyPlace with authorised source and destination then denied one side | Grant not IAM access, no onward sharing, public no annotation leakage; immediate revoke including old cursor/output; copy new private unverified ID, only permitted fields/evidence, no pins/history/shares/verification | DB, security |
| A09 L-07, LAC-04 | createPin/revisePin/getPin/listPins/detachPin/resolvePinIntent for all kinds, exactly one placement, source eligibility changes, unknown/quarantine/unpublication, source revision, missing source, unsupported type | Live source and Location checks at every disclosure/intent; hide without origin, no stored bearer URL, detach never deletes external source; no automatic relocation on merge | Contract, DB, real source |
| A10 L-07 | beginAttachment/claimAttachment/listAttachments/getAttachmentIntent/detachAttachment: valid staged bytes, wrong size/hash/type/scope, duplicate claim, expired intent, negative/unknown assessment, interruption, hold | Pending then qualified available only after confirmed custody/assessment, no premature download, quarantine/cleanup via Storage; deletion pending until confirmed, hold preserves bytes, EXIF untrusted until explicit confirmation | DB, Storage |
| A11 L-08, LAC-05 | stageImport/claimImport/previewImport/commitImport with GeoJSON and GeoPackage, mapping/CRS/licence/source ID, valid/invalid/duplicate items, malicious archive, expansion bomb, malformed geometry and receipt mismatch | Bounded staging/assessment before parsing; preview leaves live register unchanged; commit selected approved items only via native rules, per-item atomicity, accurate partial outcome and provenance | DB, Storage, Scheduler |
| A12 L-08 | requestExport/downloadExport/redeemDelivery each format, projected precision/fields, revoked grant between admission/generation/download/redemption, expired token, wrong scope | Authorised snapshot, CRS/revision/attribution and exclusion explanation, private stream no persistent URL, no-cache, fresh authority at each step; no disallowed bytes | Real integration |
| A13 L-08 | getJob/listJobItems/cancelJob/retryJob with mixed items, cancel before and between commits, crash after commit before checkpoint, duplicate occurrence, timeout and expired lease | Exact committed/failed/remaining/unknown totals, no rollback fiction or repeated committed item, retry only eligible, progress durable, reconciliation before repeating uncertain effects | DB, Scheduler |
| A14 L-08 | export/import representative point, line, polygon and multi fixtures with external IDs and rights; open in QGIS and ArcGIS and reimport documented supported profile; optional OGC landing/conformance/collections/items/item pagination and attempted writes | Round-trip semantic equivalence and provenance, no unsupported conformance claims or GIS writes, concealed projections; independent GIS evidence required | Real GIS, HTTP |
| A15 L-09, LAC-06 | geocode/reverseGeocode/getMapSource with conflicting candidates, unavailable/timeout/quota, revoked terms, unapproved endpoint and transfer, optional absent | Attributed candidates only, no place mutation or verification, bounded failures, no credentials or private transfer, native functions remain usable | Port, HTTP |
| A16 L-10 | qualifyDeviceFix with exact age/accuracy boundaries, stale/inaccurate/denied/unavailable; calculateCompass bearings, true/grid/magnetic heading with qualified and missing reference/model; explicit Recentre and Nearby separately | Transient fix only, correct north offset/reset without sensor, unqualified heading absent; no watch, persistence, implicit server disclosure or telemetry; manual fallback | Pure, browser |
| A17 §2.3, LAC-08 | getReceipt after simultaneous same/different digest and revision commands, crash before/after commit, DB connection loss | Single atomic domain/receipt/outbox commit or none; unknown if cannot establish, reconcile same request, no lost updates, current disclosure on replay | DB concurrency |
| A18 §2.3/5.2, LAC-09 | applyDisposition with qualified erasure/restriction, hold, unknown instruction, expired history/staging/receipt/outbox; reconcile expiry/quality/attachments/exchange/receipts | Holds prevent destruction not restriction, no purge of unresolved outcome, only eligible data removed, no source deletion without confirmed instruction; scoped per-record outcome | DB, Storage |
| A19 §2.4, LAC-12 | getProjection/exportProjection/getSummary with all dimensions, filters, change cursor, withdrawn record, stale coverage, CSV text formula and protected values | Authorised ID/revision/change, freshness and coverage, safe CSV stable header/quoting/neutralisation and empty withheld cells, consistent JSON/CSV page, sensitive small-cell suppression where required; no private cross-owner join | Contract, DB, HTTP |
| A20 §5.2, LAC-08/10 | getStatus/reconcile, initialise/shutdown under mandatory and optional provider loss, invalid settings/schema, lease recovery, restart and repeated runtime registration | Correct readiness by affected mode, no fabricated data, recover before ready, bounded drain/checkpoint, no new admission after shutdown, same runtime registration idempotent/different rejected | Lifecycle, real integration |
| A21 §3.2 | each declared event and audit action, duplicate/out-of-order/gap source events, queue refusal/unknown custody, audit unavailable before mandatory evidence and after intent, logging failure | Versioned minimal envelope, per-aggregate order, durable outbox replay, gap current-source reconciliation, no event grants access; mandatory evidence fail closed, pending not custody; bounded diagnostics | DB, port, real integration |
| A22 §3.1/3.2 | each LocationErrorCode, malformed provider error and unknown effect; inspect errors, audit, logs, metrics, HTTP and hydration | Exact category/status/certainty/retry contract, safe parameters only; no stack, raw source IDs/coordinates/address/tokens/payload; low-cardinality metrics, no false custody | Contract, security |
| A23 §5.1 | each setting default/min/max, outside bounds, wrong type, unknown key, invalid atomic update, tenant narrowing/user widening, in-flight changed policy | Exact declared defaults/ceilings, last safe valid settings only, validated versioned changes audited, no secrets or widening; no direct env vars | Contract, port |
| A24 §4 | matrix of platform, tenant A/B, sibling, parent, personal, public/anonymous, operator, trusted task; forged scope/evidence/replay, permission variants, assurance 5-minute boundary | No implied inheritance or operator access; qualified bound evidence and live source/standing/permission required; missing/denied concealed consistently; direct typed/HTTP/task calls cannot bypass | Security, DB, HTTP |
| A25 §4 | enumeration, differencing, precision inference, CSRF/injection, malicious URL/SSRF, unsafe HTML, oversized GIS/geometry, unapproved tile transfer, cached response after revoke | No protected information in response/body/header/count/cluster/cache/referrer, no arbitrary network, no unbounded parser or execution, safe content and explicit limit errors | Security, browser, DB |
| A26 §2.4/5 | cache disabled/eligible/ineligible, scope/precision/revision/config key change, authority loss, cache failure; projection lag/reconcile | Cache only eligible for ≤60s and current disclosure check; bypass on failure not policy; invalidate on changes, accurate lag, no device/private query storage | Contract, integration |
| A27 §5.2 | backup/restore, migration from supported version, interrupted upgrade, erased data present in historical backup, hold and pending outbox | IDs/revisions/scope/provenance/holds preserved, erased records not resurrected, reconcile downstream owners independently; unsupported major explicit refusal | Infrastructure |
| A28 LAC-10 | install candidate in independent Node project using CONTRACT.md only; import root/geography in Node and browser, optional Nuxt/presentation entry separately, inspect generated declarations/dependency graph | Every named export and declared type available, no deep import/private SDK/Nuxt in core, no server credentials in browser, one composition and ≤50 actual artefact-specific host lines | Type, consumer, static |
| A29 LAC-11 §6 | find/select, manual add/correct, verify/merge, share/revoke, pins/attachment, import/export, mobile map, operator recovery; authorised and denied roles; no tiles | Each journey discoverable, correct committed or qualified outcome, actionable fallback, preserved drafts/focus, no inaccessible map-only route, private default and explicit consequential confirmation | Component, Nuxt, browser, manual |
| A30 §6 | PlacePicker/PinPicker/MapPinDetails props, events, empty slot, cancel/clear/select/context change; useLocation and provideLocationRuntime | Exact declared types/events, cancel no selection, clear undefined, no stale scope selection, current intent only, safe slot and SSR/hydration, no client caller or provider props | Type, component, runtime |
| A31 §6.4/6.5 | all screen/action help IDs and locale keys including every error, fallback requested/base/en-GB, plural/RTL/formatting, themes and viewport 320/390/768/1024/1440/1920, tablet orientations, embedded widths | Complete authorised help and labels, canonical coordinates/metres unchanged, no protected translation, keyboard/touch/assistive alternatives, no serious/critical axe findings or clipping; owner visual/usability approval | Static, browser, manual |
| A32 §2.4, LAC-09 | 100k places, 250k pins, 10 tenant contexts, 50 concurrent interactive requests; 20 native req/s for 15 min; 10k simple points exchange | p95 get/search ≤500ms, spatial/write/admission ≤1s excluding separately recorded provider latency; exchange ≤10min, no lost changes/leak/starved reads; RPO ≤24h/RTO ≤4h at reference volume; bounded capacity refusal | Real performance/recovery |
| A33 §5.1/2 | each setting-controlled limit at limit−1, limit, limit+1, deadlines, redirect/cursor/download expiry, jobs per scope and installation, pending outbox, request rate, parser bytes/ratio | No admitted excess or uncontrolled resource use; documented qualified limit/quota/expiry response; existing committed effects preserved, unrelated safe work continues | Contract, DB, performance |
| A34 ADR-0012/0019, LAC-10 | inspect manifest/schema/contributions, independent headless with HTTP disabled, HTTP-only and presentation mode, invalid combination, missing required and optional ports one at a time | Schema-valid declarations match public surface; no host-owned Location logic, no reverse dependency, no hidden mandatory GIS/map service, conditional failure scoped, operational configuration rejects fakes | Static, consumer |

### Coverage binding

OP groups map by operation name to A01–A20; validateGeometry/transformGeometry/calculateSpatial to A02–A03; every operation also U01/A22/A24/A25 as applicable. All named exports, fields, enum members, event/error codes, settings, ports, contributions and screens are expanded from the pinned contract and manifests into individual cases with stable suffixes (e.g. A23.maxPageSize.maximum). Do not silently skip an item because implementation is missing. Maintain one mapping in this document, attaching evidence references and dispositions to IDs.

LAC-01 A01–03; 02 A04–05/A17; 03 A06–08/A24–26; 04 A09–10; 05 A11–14; 06 A15–16; 07 U01/all OP/A22–25; 08 A17/A20–21/A26; 09 A18/A27/A32–33; 10 A20/A28/A34; 11 A29–31; 12 A19/A26. All 12 criteria require evidence. CDC requirements apply via accepted design and architecture; structural evidence for ownership, dependency graph, metadata, documentation and resource directories complements behavioural evidence, not a second conceptual approval.

## Phase 2 — Classification and coverage

Use minimum environment per matrix. Pure functions and type checks need no Nuxt, database or network. Contract suites use actual Location code with typed controlled ports and real PostgreSQL for stateful behaviour; do not replace persistence with a fake when asserting transactions. Browser and Nuxt runtime only for adapter/presentation. Separate actual provider integration, independent package consumer and host acceptance. Property tests for geometry invariants (symmetry of distance, non-negative distance, valid round-trip within declared accuracy, deterministic normalisation) and scope isolation; seeded reproducible cases, independent reference vectors, no self-oracle. Fuzz bounded parsers, malformed geometry, cursor/receipt inputs and unsafe text; mutation checks target authorisation, revision, receipt, filter-before-disclosure and atomicity branches. These are proposed verification techniques, not new domain guarantees.

Require 100% applicable mandatory requirements and operation/guarantee traceability. Owner-approved engineering coverage floor for owned executable core and adapter code: 90% statements/lines/functions and 85% branches. Enforce across the candidate and the governed shared/server/app source boundaries; retain project-specific evidence. Security, transaction, disclosure and lifecycle decision outcomes must be fully exercised regardless of aggregate percentage; no coverage exclusion for unimplemented functions. Exclude generated declarations and generated assets only, document other exclusions individually. Measure resource use at approved workload; no invented memory ceiling. Performance, GIS, real-provider, manual usability and independent consumer evidence cannot be replaced by coverage.

## Phase 3 — Harness design

Future directory layout (no executable files created):
- tests/contract/ — public exports, operations, error and settings matrices.
- tests/geography/ — pure deterministic and property/fuzz cases.
- tests/security/ — scope, disclosure, procedure, hostile payloads.
- tests/integration/ — PostgreSQL, Storage, Scheduler, provider and transaction/recovery checks.
- tests/runtime/ — optional Nuxt HTTP, SSR, hydration and contributions.
- tests/components/ — presentation public props/events and accessible journeys.
- tests/consumer/ — clean headless and minimal Nuxt fixtures.
- tests/performance/ — reference workload, capacity and recovery measurement.
- tests/fixtures/ — synthetic typed records, GIS bytes, provider doubles and setup.

Use Vitest projects named geography, contract, security, integration, runtime, components, consumer and performance. Node environment for pure/core, Nuxt test runtime where necessary, real browser for layout/device/SSR interactions. Type checks use tsc and vue-tsc. Use Node 26.14.0, pnpm 12.25.1, Corepack 0.36.0, TS 6.0.3, Nuxt 4.7.1/Vue 3.5.47 as pinned by toolchain.json. Shared catalogue declares Playwright 1.66.0. Executable test work selects Vitest and coverage adapter 5.1.2 (Cryptographic candidate), pg and types 8.23.1 and axe 4.13.0 (Identity development baseline). Real Nuxt fixture and Playwright tests exercise the optional adapter; no separate Nuxt test-utils package is necessary for this approach. Verify actual compatibility and generate a lockfile using the governing synchronisation procedure before acceptance. Prefer existing approved tools; property/fuzz loops may use seeded fixtures without new dependency.

Fixture design: fixed valid UUID sequence, immutable UTC Clock with explicit advance, distinct platform and tenant/group contexts including anonymous and task principals, known authorisation decisions independently configured (never derived from Location output), valid and invalid evidence, source revisions/rights, synthetic point/line/polygon data including antimeridian and UK CRS vectors, small valid/malicious GeoJSON/GeoPackage files, stable request IDs and byte digests from approved Cryptographic contract. No real personal locations or secrets. Typed port doubles implement LocationBindings precisely, expose call records and controlled outcomes (success, deny, malformed, unavailable, timeout, unknown), no copied external business logic. Capture current evidence changes at explicit barriers. Never use doubles for Location itself. For missing owner contracts, mark integration evidence pending and use target ports only in isolated mode.

Provision isolated database using infrastructure public contract, separate runtime/migration credentials, unique test instance/schema scope per worker where supported, no production databases. Seed through public commands; only migrations/constraints/atomicity tests may inspect owner schema. Use real scoped Storage staging and deletion and Scheduler occurrence dispatch in integration; no direct S3/Temporal or private provider access. Independent consumer installs candidate revision and builds from CONTRACT.md alone; record actual host composition lines, package entrypoints and dependency graph. Do not import test-only internals. G4 real host acceptance remains separately owned.

Concurrency: coordinate via deferred promises/barriers and provider acknowledgement, not sleeps; race two requests at same expected revision; inject connection failure at transaction boundaries using controlled fixture; restart runtime with same durable store; assert receipt/outbox and public reads before resuming. Use explicit virtual Clock for expiry, scheduler occurrence and retry; actual elapsed monotonic time only for performance. Bound waits and fail with diagnostic evidence. Setup creates fresh state and registers one runtime; teardown shuts down, drains/checkpoints, releases leases, deletes only test-owned staged bytes and database resources, verifies no remaining active handles. Preserve failure artefacts safely and redact sensitive values. Tests must be independent, deterministic and repeatable.

Future commands (after manifest/scripts approved): pnpm exec vitest run --project geography; repeat for each selected project; pnpm exec vitest run --coverage for applicable coverage projects; pnpm exec tsc --noEmit and pnpm exec vue-tsc --noEmit; Playwright via approved configuration for actual browser journeys. Integration/performance projects explicitly selected against owner-authorised fixtures; no automatic production network access. Collect candidate SHA, provider versions, environment, seed, case IDs, status, logs/metrics, timing and coverage reports; failures retain reproducible inputs. CI/local owner executes only under authorised protocol. No execution in this PR.

## Test-first sequence and acceptance

1. Implement type/export, pure geometry, settings/error and independent consumer expectations.
2. Implement public contract/security assertions for register, revision, evidence, sharing and queries with real scoped DB; then persistence/receipt/outbox.
3. Add pin, attachment and GIS job cases with controlled ports, then real Storage/Scheduler/source acceptance.
4. Add projections, provider degradation, lifecycle and recovery; verify optional modes.
5. Add HTTP parity, Nuxt presentation and browser journeys, help/i18n and visual evidence.
6. Measure capacity, recovery and compatibility using real resources; reconcile every assertion to evidence.

G2: complete implementation plus prepared tests and reconciled public contracts, no placeholders. G3: all applicable cases passed against exact candidate and conforming real mandatory providers; independent headless/optional adapter evidence, GIS interoperability, security, performance and owner visual review. G4: actual host and real upstream revisions, representative complete journeys and composition cost. Record Passed/Failed/Pending/Not Run/Not Applicable with justification and exact evidence reference; no missing implementation treated as N/A. Production readiness cannot be inferred from prepared tests.

Outstanding: provider compatibility gaps recorded in CONTRACT.md remain real-integration prerequisites, not isolated test-writing blockers. Owner approved the numerical code coverage thresholds and selection of compatible supporting tools. Candidate pins are now recorded in package.json; authorised toolchain synchronisation, generated lockfile and dependency compatibility evidence remain outstanding. Numerical tolerances for geographic reference vectors must follow published transformation profile and reference precision; where the contract does not specify an objectively measurable tolerance, record the particular vector/profile for owner resolution rather than inventing a domain requirement. Manual GIS/visual, recovery and performance evidence remains unexecuted. This document does not alter approved requirements, public contracts or production code.


## Executable suite mapping — test-first candidate

The following is the existing requirement-to-evidence mapping's executable preparation status, not executed evidence. Every file imports the actual candidate public interface, not a substitute implementation. Source is still absent, so the first red phase will fail on missing package exports. Test files require later owner-run verification and real-provider compatibility.

| Assertion group | Prepared executable source | Material outstanding detail |
|---|---|---|
| U01 / OP-01–57 | tests/contract/exports.test.ts, public-types.test.ts; tests/integration/authority.test.ts; tests/runtime/http.test.ts, route-boundary.test.ts | Full valid and invalid parameter/HTTP parity for every operation, including structured GET encoding where not defined. |
| A01–03 | tests/integration/register.test.ts; tests/geography/geography.test.ts; tests/runtime/http.test.ts | Full external CRS profile and precision vectors; additional topology/geometry and input boundaries. |
| A04–05 | tests/integration/domain.test.ts, register.test.ts | Full temporal correction, expiry and redirect-depth permutations. |
| A06–08 | tests/integration/disclosure.test.ts, domain.test.ts, authority.test.ts | Same-tenant sibling/personal/parent grants, coarse spatial inference and all filtering/order permutations. |
| A09–10 | tests/integration/domain.test.ts, exchange.test.ts, provider-failure.test.ts | Complete source-owner/provider, assessment and byte lifecycle failure permutations; actual external owner evidence. |
| A11–14 | tests/integration/exchange.test.ts; tests/fixtures/geopackage.ts; tests/providers/operational.test.ts | Full hostile parser corpus, retryable partial item and interrupted lease permutations, independent QGIS/ArcGIS evidence and optional OGC conformance. |
| A15–16 | tests/integration/optional-provider.test.ts; tests/geography/geography.test.ts; tests/browser/workspace.spec.ts | Exact provider transfer/terms and sensor qualification permutations; real browser evidence. |
| A17–18 | tests/integration/register.test.ts, transaction-fault.test.ts, provider-failure.test.ts, limits.test.ts; tests/providers/recovery.test.ts | Broader fault/hold/retention combinations and qualified real disposition fixture. |
| A19–22 | tests/integration/domain.test.ts, recovery.test.ts, provider-failure.test.ts; tests/runtime/http.test.ts; tests/contract/contributions.test.ts | Full event, error/retry and diagnostic-redaction permutations; no production events or error catalogue currently exist. |
| A23–26 | tests/integration/configuration.test.ts, authority.test.ts, disclosure.test.ts, limits.test.ts, optional-provider.test.ts; tests/runtime/route-boundary.test.ts | All valid boundary/configuration update cases, hostile network/parser and complete qualified-evidence permutations. |
| A27–28 | tests/providers/recovery.test.ts; tests/consumer/headless.test.ts; tests/contract/exports.test.ts, public-types.test.ts | Actual recovery, migration, browser bundling and independent consumer composition measurements. |
| A29–31 | tests/browser/workspace.spec.ts, journeys.spec.ts; tests/fixtures/nuxt-host; tests/contract/public-types.test.ts, resources.test.ts | Remaining complete user journeys and component events, actual scope switch, SSR/hydration, locale/RTL, theme and visual/usability evidence. |
| A32–33 | tests/performance/reference.test.ts, exchange.test.ts; tests/integration/limits.test.ts, configuration.test.ts; tests/providers/recovery.test.ts | Provisioned reference dataset, capacity/failure boundaries and actual measured evidence. |
| A34 | tests/contract/contributions.test.ts, exports.test.ts; tests/consumer/headless.test.ts; tests/fixtures/nuxt-host | Operational rejection of nonconforming providers, exact dependency graph and actual composed line-count evidence. |

All 34 domain groups have prepared executable coverage, but coverage of a group is not proof that every parameterised requirement in that group is implemented. Treat the listed subcases as outstanding, not waived or passed. No public contract or conceptual design change is authorised by this mapping.


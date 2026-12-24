# Location public contract

| Item | Definition |
|---|---|
| Artefact | Location — platform capability, service subtype, stateful TypeScript core with optional Nuxt adapter |
| Package | `@nuxt-layers/location` |
| Contract | **1.0.0-target** (compatibility identifier 1.0.0) |
| Status | Target contract only; no implementation, package release, runtime exports or independent verification exists. Not an accepted operational dependency. |

Location is a stateful platform capability (service subtype) with a framework-independent TypeScript core and optional Nuxt presentation and HTTP adapter. It serves end users selecting places, geographical data stewards, administrators managing sharing and quality, operators managing providers and recovery, and independent consumers such as Asset, Facility, Events, Booking, Logistics and Publisher.

Location owns stable scoped place identifiers, descriptive names and aliases, place types, geographical representations and entrances, geographical relationships, source evidence and quality decisions, revisions and redirects, disclosure of its own records, geographical queries, pins and associations, Location-owned annotation attachments, exchange jobs and source events. It attests to the quality of its representation, not the truth of all external claims.

It does not own personal residential or contact addresses (Profile), customer/supplier addresses or delivery instructions (their source domains), postal deliverability, property title, physical occupancy, passage or building safety (Facility and relevant authorities), asset custody (Asset), stock/bin operation (Inventory/Warehouse), bookings, event suitability, dispatch or multi-stop routing (Logistics), publication (Publisher), media lifecycle (Media), file bytes (Storage), personal device permissions (host), continuous position tracking, movement history, geofence triggers, navigation or emergency assistance. A point, entrance, proximity result or map pin does not establish any of these facts. A qualified place address may describe a site without replacing a source-owned address. Office may reference a place but owns no geographical authority; a remote office need not have a place.



## Install

After implementation acceptance, declare `"@nuxt-layers/location": "github:nuxt-layers/location#master"` with the selected compatible development resolution recorded in the host lockfile. Candidate review uses the exact candidate revision. Target ESM compiled JavaScript and declarations: package root exports the typed service, models, pure geography functions, settings, event and error definitions, and composition operation; `@nuxt-layers/location/geography` exports the same browser-safe pure geography and device functions and their types without loading any server module; `@nuxt-layers/location/nuxt` is the optional Nuxt layer; `@nuxt-layers/location/presentation` exports optional Vue components and their prop/event types. No Nuxt, Vue or Nitro requirement for the Node 26 core; pure geography and device helpers support browser bundlers. Server operations and provider credentials are server-only. Optional Nuxt peer family: Nuxt 4, Vue 3; exact supported versions established by accepted package compatibility. No deep imports, private SQL or provider SDK imports. The package depends on `@nuxt-layers/file-library` contract 1 (see §5.3); the host neither passes nor configures it.

One target composition entry: `composeLocation(bindings, options?)` returns the service, lifecycle and declarative contributions. A host supplies its already composed scoped shared providers once; Location owns routes, tasks, data and adapters. Illustrative independent consumer (target exports; the host supplies a conforming binding set):

```ts
import { composeLocation, type LocationBindings, type LocationRuntime, type TrustedContext } from '@nuxt-layers/location'
async function compose(bindings: LocationBindings) {
  const runtime = await composeLocation(bindings, { presentation: false, http: false })
  const readiness = await runtime.initialise()
  if (!readiness.ok) throw readiness.error
  return runtime
}
// Ordinary consumption of the returned runtime, not composition wiring:
async function select(location: LocationRuntime, caller: TrustedContext, placeId: string) {
  return location.service.getPlace(caller, { id: placeId })
}
```

The bindings argument is the complete host-supplied, scoped binding set defined below. Compose once at startup; retain the returned runtime and use it for all subsequent requests, rather than calling compose per request. The independent example is the direct target composition shape, not measured evidence. Count the import, function, declaration and all actual binding/registration lines towards the 50-line limit. No measured integration evidence exists.

Optional Nuxt integration selects `extends: ['@nuxt-layers/location/nuxt']` and compatible UI/Theme Manager contributions in host configuration. Call the same composeLocation operation once in the host's startup composition with `{ http: true, presentation: true }` (or `presentation: false` for HTTP-only), initialise and register the returned runtime with the layer's public server auto-import `provideLocationRuntime(runtime: LocationRuntime): void`. The registration binds Location-owned routes and lifecycle to that instance; repeated registration of the same runtime is idempotent, a different instance is rejected. The layer does not create a second service, require host-written endpoints or invoke a global runtime lookup from headless code. Use composition tooling for the equivalent declarative registration. Public `useLocation()` on the Nuxt client returns the typed facade defined under Screens. No other runtime setup is required beyond the declared providers, contributions and host-owned placement/security configuration.

## Settings

### 5.1 Settings and resources

Declare settings under location.* through Configuration. Installation establishes ceilings, tenant/group may narrow where authorised; user preferences affect only presentation and cannot widen security. Effective precedence follows Configuration and qualified policy; changes are validated atomically, versioned, audited and applied to new operations, rechecked for security-sensitive in-flight commit/download. Invalid edits rejected, last known valid technical settings retained only where current qualification remains safe. No secrets in settings; provider aliases reference Integrations.

| Setting | Type/default | Constraint/scope |
|---|---|---|
| maxPageSize | integer 100 | 1–200; installation ceiling |
| maxGeometryVertices | integer 10,000 | 3–50,000; installation |
| maxRadiusMetres | integer 100,000 | 1–1,000,000; installation ceiling |
| maxBatchFeatures | integer 10,000 | 1–10,000; installation ceiling |
| maxExchangeBytes | integer 50 MiB | 1–100 MiB; decompressed maximum, ratio ≤100:1 |
| maxAttachmentBytes | integer 25 MiB | 1–100 MiB; source/storage ceiling, approved media types only |
| maxTextLength | integer 2,000 | 200–4,000; name/alias maximum 200, max 50 aliases/evidence references per place, 100 active relations/pins per page |
| maxConcurrentJobs | integer 2 per scope | 1–4; installation max 8; excess refused/queued within 100 outstanding per installation |
| requestRatePerPrincipal | integer 60/minute | 1–600; separate public/IP protection by host |
| nativeDeadlineMs / providerDeadlineMs | integers 3,000 / 5,000 | 100–10,000 / 100–15,000; no unlimited waits |
| jobDeadlineMinutes | integer 30 | 1–120; attempt lease 60s, renew during progress |
| historyRetentionDays | integer 365 | 0–3650; qualified constraints/hold prevail |
| stagingRetentionHours | integer 24 | 1–72; scoped staging/outputs |
| receiptRetentionDays / deliveredOutboxDays | integers 30 / 30 | 1–365; unresolved outcomes never silently purged |
| reconciliationMinutes | integer 15 | 1–60; stale evidence evaluated also at read |
| maxOutboxPending | integer 100,000 | 1,000–1,000,000; refuse new event-producing mutations at safe ceiling |
| queryCacheSeconds | integer 60 | 0–60; only eligible data, 0 disables |
| allowedCrs | set of registered IDs | default EPSG:4326, EPSG:27700; require WGS 84 support, qualified transforms only |
| geocoderAlias / tileAlias | optional provider alias | disabled by default; registered and approved function/source licence |
| ogcReadEnabled / presentationEnabled / attachmentEnabled | boolean false / true / true | per installation; enabling requires conforming providers; headless independent of HTTP adapter |
| deviceFixMaxAgeSeconds / deviceFixMaxAccuracyMetres | integers 60 / 100 | 1–120 / 1–1000; no persistence, may narrow |
| displayUnits | metric or imperial | metric; user preference, canonical metres unchanged |
| defaultLocale | BCP 47 tag | en-GB; effective platform locale selection |

**Registration keys.** `location.<name>` above and in `LocationContributions.settings[*].key` is Location's logical key and does not change. Configuration 2 accepts only lower-case hyphenated keys, so the configuration adapter registers each setting as `location.` followed by the name with every capital replaced by a hyphen and its lower-case letter: `maxPageSize` is `location.max-page-size` and `ogcReadEnabled` is `location.ogc-read-enabled`. The mapping is one-to-one; no alias keys are registered. Each declaration has owner `location`, version 1, the default and bounds above (none for the two provider aliases), a validator enforcing those bounds, and:

| Settings | Scopes | Visibility | Risk |
|---|---|---|---|
| maxPageSize, maxRadiusMetres, maxBatchFeatures, maxExchangeBytes, maxAttachmentBytes, maxConcurrentJobs, requestRatePerPrincipal, deviceFixMaxAgeSeconds, deviceFixMaxAccuracyMetres | platform, tenant, group (narrowing only) | server | medium |
| displayUnits | platform, account | members | low |
| defaultLocale | platform, tenant | members | low |
| historyRetentionDays, ogcReadEnabled | platform | server | high |
| all others | platform | server | medium |

All have sensitivity `organisational`. A validator refuses a tenant or group value looser than the installation value.

Bounds also apply to geometry components, request body, parser expansion, cursor lifetime (15 minutes), redirect depth (16), and export download intent (maximum 5 minutes). Reject unknown fields and unsupported setting values; no user override of privacy/precision or permissions. Provider credentials, connection secrets and encryption keys remain with their responsible owners.
No direct Location environment variables or secret values. Options select headless/adapter mode; omitted http and presentation default to false (standalone mode). The selected Nuxt adapter explicitly enables HTTP and, optionally, presentation. Presentation requires HTTP for the shipped workspace; reject presentation:true with http:false. Effective domain settings come from Configuration. Presentation may be disabled at composition even when enabled in configuration; a host cannot widen effective permissions. HTTP adapter can be omitted independently. Route base defaults to /locations; public API base is fixed /api/location/v1. TypeScript settings names and value types are the table above; keys use location.* exactly. MiB means 1,048,576 bytes.

## Host passes

### Required and optional providers

The core requires an owner-scoped durable database, IAM caller/standing/access, Clock, UUID Generator, Cryptographic, Error Normalisation, Configuration, Audit, Logging, Message Queue and Scheduler public contracts. Bind each through documented provider-neutral ports in a single composition entry; do not create a host business adapter, duplicate provider behaviour or import private code. The database is provisioned by the host under the Infrastructure public contract (see RESOURCES.md), with owner-controlled schema/migrations and recovery. No external geocoder, tiles, spatial extension or separate GIS service is required. Native register and geography do not themselves require byte storage. GIS exchange is mandatory in the complete operational capability and therefore requires scoped Storage for staged inputs and outputs; attachment uploads use the same scoped provider when enabled. Loss of Storage disables affected exchange and attachment operations, not otherwise safe native operations. The host supplies compatible scoped resources; no temporary in-memory substitute in production.

| Contract owner | Required purpose and failure |
|---|---|
| Authentication / Identity / Authorisation | authentication-assertion, standing-query, access-decision; core trusted caller, standing and access. Refuse affected protected operations if unavailable. |
| Clock / UUID Generator / Error Normalisation | current-time, generate-uuid, normalise-error; qualified UTC time, opaque IDs, safe errors. Refuse writes/time-sensitive access if time or identity generation unavailable; safe generic error fallback without internals. |
| Configuration | setting-declaration and effective-settings; source-owned declarations and validated effective runtime settings. Invalid mandatory settings block readiness; no unsafe default substitution. |
| Cryptographic | content-digests; canonical command identity and qualified evidence, attachment and exchange digests under ADR-0020; refuse affected integrity-sensitive operations if unavailable. |
| Audit / Logging / Message Queue | evidence-intake, diagnostic-intake, message-handoff; required custody/diagnostics/committed event transport, with §3 qualified degraded behaviour and backlog limits. |
| Scheduler | schedule-registration, occurrence-dispatch; required exchange and maintenance execution; no admission if execution cannot be established; recover previously admitted jobs. |
| Storage / File Library / Content Security | staged-transfer, file-placement, byte-integrity, file-delivery, file-deletion, operation-status, attachment-validation, assessment-request and eligibility; required GIS staged exchange and enabled annotation uploads, approved payload assessment; refuse affected transfers if absent. Storage and Content Security own their records; Location owns claims, GIS validation, provenance and disposition. |
| Privacy / Legal Compliance / Workflow | disclosure-constraint, retention-coordination, qualified-constraint, approval-outcome; applicable qualified constraints and independent procedure evidence. Refuse when required evidence missing; established non-applicability permits unrelated operations. Policy evaluation via designated independent authority under ADR-0018; bind qualified policy evidence rather than invent an unapproved Policy API. |
| Subscription | entitlement-decision; only where applicable commercial controls exist; refuse affected operation if entitlement cannot be established. |
| Integrations | provider-operation; optional geocoding, reverse lookup, maps and external source evidence; disable affected provider function without losing native operations. |
| Search / Reporting | optional source contributions and authorised read cooperation; native scoped queries and measures remain. Search owns index and cross-source ranking; Reporting owns derived reports. |
| Caching / Observability / Localisation | optional public cache, signal-intake and translation-handoff; native reads, status and authored labels remain. |
| UI / Theme Manager / Help | component-library, effective-theme, contextual-help; required for enabled presentation; core remains headless. Native help/messages contributions remain available without presentation. |

For external pins, a source owner supplies independently verifiable current eligibility and viewer intent through its own public contract; reject pin types with no registered conforming source. Source owners consume Location references via public interface, not a reverse mandatory package dependency. Asset retains placement/custody; Facility retains layouts and safe routes; Events and Booking retain venue suitability, attendance and capacity (including approved Events EVT-09); Logistics retains route/dispatch decisions; Warehouse/Inventory retain operational bins/stock; Office uses optional place references; Publisher/Media/Gallery retain content, viewer and publication rights; Search, Marketplace and Federation use only authorised projections, not global private data. No mandatory reverse dependency on those consumers. A source event is an invalidation hint, never authority. Resolve dependency graph without private access or disguised cycles; where a provider needs Location, pass independently verifiable current evidence, not reciprocal runtime calls.
### Binding compatibility and reconciliation

The following identifiers are required provider contracts, not invented exports. A number is the compatibility version the provider's published contract declares, reviewed on 24 December 2026; it is a target to build against, not evidence of implementation, release or acceptance. "Unresolved" means no published contract yet offers the interfaces Location requires, even where the provider publishes a narrower facet for another consumer. Identity 2, Authorisation 5, Configuration 2 and Storage 2 replace surfaces that are incompatible with their earlier versions: bind only the versions below. Location's own port types are unchanged by these versions.

| Provider | Contract version | Mode | Required conceptual interfaces |
|---|---|---|---|
| Authentication | 2 | Required | authentication-assertion |
| Identity | 2 | Required | standing-query |
| Authorisation | 5 | Required | access-decision |
| Clock | 1 | Required | current-time |
| UUIDGenerator | 1 (target) | Required | generate-uuid |
| ErrorNormalisation | 1 (target) | Required | normalise-error |
| Configuration | 2 | Required | effective-settings, setting-declaration |
| Audit | 1 (target) | Required | evidence-intake |
| Logging | 1 (target) | Required | diagnostic-intake |
| MessageQueue | 1 (target) | Required | message-handoff |
| Scheduler | 1 (target) | Required | schedule-registration, occurrence-dispatch |
| Storage | 2 (target) | Required | staged-transfer, file-delivery, file-deletion, operation-status, file-placement, byte-integrity |
| FileLibrary | 1 (target) | Required package dependency; no port | attachment-validation |
| ContentSecurity | Unresolved (published facet offers eligibility only, not assessment-request) | Required | assessment-request, eligibility |
| Privacy | 1 (target) | Conditional/optional | disclosure-constraint, retention-coordination |
| LegalCompliance | 1 (target) | Conditional/optional | qualified-constraint |
| Workflow | Unresolved (no published approval-outcome facet for Location) | Conditional/optional | approval-outcome |
| Integrations | Unresolved (no published provider-operation facet for Location) | Conditional/optional | provider-operation |
| Caching | 1 (target) | Conditional/optional | cache-read, cache-write, cache-invalidation |
| Observability | 1 (target) | Conditional/optional | signal-intake |
| Localisation | 1 (target) | Conditional/optional | translation-handoff |
| UI | Unresolved (no accepted component compatibility version) | Conditional/optional | component-library |
| ThemeManager | 1 | Conditional/optional | effective-theme |
| Help | 1 (target) | Conditional/optional | contextual-help |
| Cryptographic | 1 | Required | content-digests |
| Subscription | Unresolved (no published entitlement facet for Location) | Conditional/optional | entitlement-decision |

Search and Reporting consume projections, not mandatory runtime dependencies. Media, Gallery, Publisher and other resource owners must provide independently current eligibility and viewer intent; no unregistered owner is accepted. Location declares no Policy package dependency. Policy now publishes a target evaluation interface that a composition may use to implement `policyAuthority`; doing so does not change this port. The designated policy authority must establish admissible facts/evidence and independent verification before affected actions; this is a reconciliation requirement, not a local policy engine. Required qualified privacy/legal/workflow/subscription constraints fail closed if applicability cannot be established.

### Host binding shape and lifecycle

The following **Location-owned required port contracts** specify the minimum input and output at the Location composition boundary. They are not claims that another artefact exports these names, types or methods. Bind the actual owner-published definitions (or reproducibly generated semantically equivalent definitions) through Location-owned integration adapters where needed. The host selects and passes scoped providers and resources; it does not write reusable transformations, policy evaluators, stores, relays or security logic. A provider whose published interface cannot satisfy a port is not eligible for that operating mode. No fake provider is selected outside explicit isolated testing.

All port declarations are exported from the target Location root for independent implementation and test doubles. Names are normative at this boundary; foreign names and versions remain governed by their owners. Each asynchronous provider call is bounded by the effective deadline and cancellation signal; an exception, timeout, invalid answer or absent mandatory provider maps to unavailable or unknown effect, never implied permission or success. Providers must check current authority at their own boundaries. The following are the Location-required input/output types, not alternative definitions of foreign wire protocols.

```ts
type ProviderResult<T> =
  | {state:'ok';value:T}
  | {state:'denied'|'unavailable'|'unknown';retryable:boolean;reference?:string}
type ProviderCall<T> = Promise<ProviderResult<T>>
type Caller = {
  tenantId:UUID|null; subjectId:UUID|null
  assurance:unknown // original verified assurance, not a client-supplied value
}
interface VerifiedCaller {
  caller:Caller; kind:'anonymous'|'person'|'service'|'guest'
  assurance:{authenticatedAt?:Instant;phishingResistant:boolean}
  validUntil:Instant; assertionRef:string
}
interface ProviderContext {
  caller:Caller; scope:ScopeRef; correlationId:string; purpose:string
  deadline:Instant; signal?:AbortSignal
}
interface ResourceTarget {
  scope:ScopeRef; kind:'place'|'evidence'|'relation'|'share'|'pin'|'attachment'|'job'|'settings'|'projection'|'installation'
  id?:UUID; revision?:Revision
}
interface AuthorityRequest {
  context:ProviderContext; action:LocationPermission; resource:ResourceTarget
  facts:LocationPolicyFacts; inputDigest:string
}
interface EvidenceBinding {
  reference:string; actor:UUID|null; scope:ScopeRef; action:LocationPermission
  record?:VersionRef; inputDigest:string; issuedAt:Instant; validUntil:Instant
  authorityVersion:string
}
type ConstraintAnswer =
  | {kind:'not-applicable';evidence:EvidenceBinding}
  | {kind:'deny';evidence:EvidenceBinding}
  | {kind:'allow';evidence:EvidenceBinding;fields?:readonly PlaceField[];
      precisionMetres?:number;retainUntil?:Instant;deleteNotBefore?:Instant;hold:boolean}
type PolicyAnswer = ConstraintAnswer & {
  procedure:{kind:'none'}|{kind:'required';procedureId:string;version:string}
}
interface ProcedureAnswer {
  evidence:EvidenceBinding; procedureId:string; procedureVersion:string
  outcome:'completed'|'not-completed'; replayId:string
}
interface PgQueryResult {rows:readonly Record<string,unknown>[];rowCount:number|null}
interface PgConnection {
  query(text:string,values?:unknown[]):Promise<PgQueryResult>
  release(error?:Error|boolean):void
}
interface PgPool {connect():Promise<PgConnection>;query(text:string,values?:unknown[]):Promise<PgQueryResult>}
interface AuthenticationPort {
  verify(caller:Caller,context:ProviderContext):ProviderCall<VerifiedCaller>
}
interface IdentityPort {
  standing(caller:Caller,scope:ScopeRef,context:ProviderContext):
    ProviderCall<{active:boolean;scope:ScopeRef;validUntil:Instant}>
}
interface AccessPort {
  (caller:Caller,action:LocationPermission,resource:ResourceTarget):
    ProviderCall<{allowed:boolean;reason?:string;validUntil?:Instant}>
}
interface ClockPort {
  now():string
  qualify(context:ProviderContext):
    ProviderCall<{instant:Instant;validUntil:Instant;uncertaintyMs:number}>
}
interface UUIDPort {generate(context:ProviderContext):ProviderCall<UUID>}
interface DigestPort {
  digest(context:ProviderContext,input:{purpose:'command'|'geometry'|'evidence'|'attachment'|'exchange';
    encoding:'location-canonical-json-v1'|'raw-bytes';bytes:Uint8Array}):
    ProviderCall<{profile:'sha256-v1';hex:string}>
}
interface ErrorPort {
  normalise(raw:unknown,code:LocationErrorCode,context:ProviderContext,
    outcome:LocationError['outcome']):LocationError
}
interface ConfigurationPort {
  register(declarations:LocationContributions['settings'],context:ProviderContext):ProviderCall<{revision:string}>
  effective(context:ProviderContext):ProviderCall<{settings:LocationSettings;revision:string;validUntil:Instant}>
}
interface AccountabilityFact {
  id:UUID; code:string; action:LocationPermission; actor:UUID|null; scope:ScopeRef
  resource?:VersionRef; occurredAt:Instant; outcome:string; correlationId:string
  evidenceRefs:readonly string[]
}
interface AuditPort {
  intake(context:ProviderContext,fact:AccountabilityFact):
    ProviderCall<{receiptId:string;acceptedAt:Instant}>
}
interface LoggingPort {
  intake(context:ProviderContext,fact:{code:string;severity:'info'|'warn'|'error'|'critical';
    correlationId:string;durationMs?:number;category?:string;providerAlias?:string}):
    ProviderCall<{receiptId:string}>
}
interface MessagePort {
  handoff(context:ProviderContext,event:LocationEvent):
    ProviderCall<{eventId:UUID;custodyId:string;acceptedAt:Instant}>
}
type TaskKind = 'expiry'|'quality'|'outbox'|'sources'|'attachments'|'exchange'|'projection'|'receipts'
interface TaskOccurrence {
  id:string; task:TaskKind; scope:ScopeRef; dueAt:Instant; deadline:Instant
  attempt:number; authorityRef:string; jobId?:UUID
}
interface TaskRegistration {
  name:string; every:string; run(occurrence:TaskOccurrence):AsyncResult<Receipt>
}
interface SchedulerPort {
  register(context:ProviderContext,tasks:readonly TaskRegistration[]):ProviderCall<{registrationId:string}>
  enqueue(context:ProviderContext,task:{name:string;jobId:UUID;requestId:UUID;deadline:Instant}):
    ProviderCall<{occurrenceId:string}>
  verifyOccurrence(context:ProviderContext,occurrence:TaskOccurrence):
    ProviderCall<{verified:boolean;validUntil:Instant}>
}
interface ByteRef {reference:string;byteLength:number;checksum:string;mediaType:string}
interface ByteOperation {operationId:UUID;state:'committed'|'not-committed'|'pending'|'unknown';ref?:ByteRef}
interface ByteStream {metadata:ByteRef;body:ReadableStream<Uint8Array>}
interface StoragePort {
  stage(context:ProviderContext,input:ByteDeclaration & {operationId:UUID;expiresAt:Instant}):
    ProviderCall<{stagedReceipt:string;upload:Intent}>
  claim(context:ProviderContext,input:{stagedReceipt:string;operationId:UUID;expected:ByteDeclaration}):
    ProviderCall<ByteRef>
  inspect(context:ProviderContext,reference:string):ProviderCall<ByteRef>
  openPrivate(context:ProviderContext,reference:string):ProviderCall<ByteStream>
  writePrivate(context:ProviderContext,input:ByteDeclaration & {operationId:UUID;body:ReadableStream<Uint8Array>}):
    ProviderCall<ByteRef>
  remove(context:ProviderContext,input:{reference:string;operationId:UUID}):ProviderCall<ByteOperation>
  operationStatus(context:ProviderContext,operationId:UUID):ProviderCall<ByteOperation>
}
interface ContentSecurityPort {
  assess(context:ProviderContext,reference:ByteRef,requestId:UUID):
    ProviderCall<{assessmentRef:string;state:'pending'|'eligible'|'ineligible'}>
  eligibility(context:ProviderContext,reference:ByteRef,assessmentRef:string):
    ProviderCall<{state:'pending'|'eligible'|'ineligible';validUntil:Instant}>
}
interface PolicyPort {
  evaluate(request:AuthorityRequest):ProviderCall<PolicyAnswer>
  verifyEvidence(request:AuthorityRequest,evidence:EvidenceBinding):ProviderCall<{verified:boolean;validUntil:Instant}>
}
interface PrivacyPort {
  disclosure(request:AuthorityRequest):ProviderCall<ConstraintAnswer>
  disposition(request:AuthorityRequest,instructionRef:string):ProviderCall<ConstraintAnswer>
}
interface LegalCompliancePort {qualify(request:AuthorityRequest):ProviderCall<ConstraintAnswer>}
interface WorkflowPort {
  verifyCompletion(request:AuthorityRequest,procedure:{id:string;version:string},reference:string):
    ProviderCall<ProcedureAnswer>
}
interface SubscriptionPort {entitlement(request:AuthorityRequest):ProviderCall<ConstraintAnswer>}
interface IntegrationsPort {
  geocode(context:ProviderContext,input:{alias:string;address:AddressDescriptor;locale:string;bounds?:readonly [number,number,number,number]}):
    ProviderCall<readonly Candidate[]>
  reverseGeocode(context:ProviderContext,input:{alias:string;point:Position;accuracy:Accuracy;locale?:string}):
    ProviderCall<readonly Candidate[]>
  mapSource(context:ProviderContext,input:{alias:string;bounds:readonly [number,number,number,number];layer:string;locale:string}):
    ProviderCall<MapSource>
}
interface CachePort {
  read(context:ProviderContext,key:string):ProviderCall<Uint8Array|null>
  write(context:ProviderContext,key:string,value:Uint8Array,expiresAt:Instant):ProviderCall<void>
  invalidate(context:ProviderContext,namespace:string):ProviderCall<void>
}
interface ObservabilityPort {
  signal(context:ProviderContext,input:{name:string;value:number;unit:string;labels:Readonly<Record<string,string>>}):ProviderCall<void>
}
interface LocalisationPort {
  translate(context:ProviderContext,input:{text:string;sourceLocale:string;targetLocale:string}):
    ProviderCall<{text:string;locale:string;provenance:string}>
}
interface SourceOwnerPort {
  eligibility(context:ProviderContext,resource:ResourceRef):
    ProviderCall<{state:'eligible'|'ineligible'|'unknown';sourceRevision:string;validUntil:Instant}>
  resolveIntent(context:ProviderContext,resource:ResourceRef,intent:'open'|'view'|'download'):
    ProviderCall<Intent>
  verifyChange(context:ProviderContext,event:LocationSourceEvent):ProviderCall<{verified:boolean}>
}
interface LocationBindings {
  pool:PgPool; migrationPool:PgPool
  resolveCaller(event:unknown):Promise<Caller|null>
  decide:AccessPort
  authentication:AuthenticationPort; identity:IdentityPort; clock:ClockPort
  uuidGenerator:UUIDPort; cryptographic:DigestPort; errorNormalisation:ErrorPort
  configuration:ConfigurationPort; audit:AuditPort; logging:LoggingPort
  messageQueue:MessagePort; scheduler:SchedulerPort
  storage:StoragePort; contentSecurity:ContentSecurityPort
  policyAuthority:PolicyPort
  privacy?:PrivacyPort; legalCompliance?:LegalCompliancePort; workflow?:WorkflowPort
  subscription?:SubscriptionPort; integrations?:IntegrationsPort
  caching?:CachePort; observability?:ObservabilityPort; localisation?:LocalisationPort
  sourceOwners?:Readonly<Record<string,SourceOwnerPort>>
}
interface LocationCompositionOptions {
  presentation?:boolean;http?:boolean;routeBase?:string
}
interface LocationRuntime {
  service:LocationService
  contributions:LocationContributions
  initialise():AsyncResult<Status>
  shutdown():AsyncResult<Status>
  relay(context:TrustedContext):AsyncResult<Receipt>
  dispatchTask(context:TrustedContext,occurrence:TaskOccurrence):AsyncResult<Receipt>
  receiveSourceEvent(context:TrustedContext,event:LocationSourceEvent):AsyncResult<Receipt>
}
interface LocationSourceEvent {
  eventId:UUID;sourceCapability:string;resource:ResourceRef;scope:ScopeRef
  occurredAt:Instant;kind:string;schemaVersion:number
}
declare function composeLocation(bindings:LocationBindings,options?:LocationCompositionOptions):Promise<LocationRuntime>
```

The migration pool is passed to composeLocation solely for authorised initialisation, separately scoped from runtime; the runtime must release its migration connection and discard the migration binding after initialisation, and never use it for domain operations. A new authorised lifecycle may supply it again. The pg-compatible structural subset preserves ADR-0012: the owner opens/releases its own connections, uses parameterised queries, owns schema/migrations and manages transactions. The caller and decision port retain the common shape; the boundary qualifies caller assurance through Authentication and Identity, and maps the provider's native allow/deny into the qualified provider result without changing its decision. Only a trusted anonymous caller explicitly verified as such may use public disclosure. A null result from resolveCaller is not an authenticated principal. The typed service accepts the verified shared caller, not arbitrary JSON. No default system time, identity, policy, storage or database provider for protected operations.

The mandatory policyAuthority is a binding to the designated independent authority under ADR-0018, **not** a newly declared package dependency or a claim of an existing Policy export. Its evaluation must provide current, independently verified evidence including explicitly established non-applicability and procedure requirement or confirmed absence. No procedure means direct authorised execution; required procedure without valid Workflow completion refuses. Each independently applicable privacy, legal and entitlement condition must be qualified; a missing optional provider is allowed only when the designated authority establishes non-applicability for the exact operation. Deny overrides allow; fields intersect, precision ceiling uses the coarsest allowed representation, holds prohibit destruction, and stricter security/retention constraints apply. No policy evaluation or workflow state is owned by Location. Evidence references and replay IDs are verified with their owner, never accepted merely because they are present. Invalid, stale, unbound or unknown evidence refuses the affected action.

The location core consumes the Clock and Cryptographic target contracts via their qualified owner definitions; the digest profile is sha256-v1 and the canonical command identity is UTF-8 RFC 8785 canonical JSON of the validated operation, scope, actor, preconditions and consequential input (no transport metadata or credentials). Binary digests are of the exact bytes. Reject unsupported encoding/profile rather than silently substitute. A provider must enforce approved limits or return unavailable. Location's error projection consumes the published Error Normalisation operation and source catalogue; its own error definitions remain authoritative.

The Scheduler port names Location's requirements, not foreign methods. Register named `location.<task>` handlers through the one scheduler; expiry, quality, outbox, sources, attachments, exchange, projection and receipts each run at the configured reconciliation interval or earlier when due; exchange enqueues a scoped occurrence after durable job admission. Register once per installation, not per request. The Location outbox records pending admission/dispatch when handoff is uncertain. No job executes until trusted occurrence verification succeeds; use durable lease, deadline, revision and idempotency. Reconcile enqueue under the same request ID. Never lose admitted work or claim execution from registration alone. Worker receipts are qualified; no untrusted HTTP execution route. The Message Queue bridge acknowledges only actual durable custody of the same event ID; Audit acknowledges only native accepted evidence receipts, not message delivery. Logging acknowledgement does not determine domain commit. Their adapters do not read foreign private storage.

The Storage port is the Location-specific required byte semantics, **not a proposed replacement for StorageService**. The host binds the actual owner-scoped `storageFor('location')` service. Location's adapter maps stage to signUpload, claim to claim/head, inspect to head, openPrivate to get, writePrivate to put, remove to remove and operationStatus to operationStatus, preserving the actual provider's scope, current decision, region, byte length and SHA-256 integrity. It retains the opaque storage key only in owner-protected records. Existing Storage's signed URL is acceptable for narrowly scoped staging uploads, not for persistent read authority. Unknown write, claim or deletion effects require a provider-supported durable operation receipt or an equivalent authoritative scoped lookup of the same immutable operation identity; Storage 2's `operationStatus` by original command provides this; a composition that cannot supply it disables the affected path. Never interpret missing/unknown as proof of deletion or repeat an unconfirmed write with a new identity. Scoped object allocation and actual storage contract must agree; no direct S3 calls or host workaround. File Library validates references; Content Security independently assesses exact bytes and current eligibility, including on redemption. Neither acquires Location metadata ownership.

For local attachment and export downloads, Location issues a short-lived opaque **Location-mediated** delivery reference. Each redemption performs live Location permission, scope, revision, source/content eligibility and disclosure checks before opening a private stream through Storage. No raw bearer object URL is returned. The deliveryRef is a bounded opaque identifier (max 128 URL-safe characters), not an authentication credential; bind it to actor/scope, purpose, resource revision and expiry, redact it from diagnostics and require live access again. Public grants are checked in the trusted anonymous context. External viewer intents must be redeemed at the source owner's current-authority interface; owners unable to enforce that rule are not eligible for registration. Bytes already received by an independently authorised recipient cannot be recalled. The source owner retains all content and delivery authority; Location's pin attachment and detach semantics remain separate.

Presentation binding is declarative: selected UI and Theme Manager public Nuxt contributions and Help's contextual resource registration are required for enabled presentation, not duplicate runtime objects in LocationBindings. Composition tooling validates compatible registrations before exposing screens; unavailable prerequisites disable presentation and report degraded status, leaving headless operation independent. Source owners are explicitly registered by artefact ID; an absent owner refuses associated pins and does not block native records. Cache, Observability and Localisation absence preserves their documented native fallback. No dependency inferred from a resource contribution alone.

composeLocation validates inputs and creates a single runtime without exposing routes or admitting operations. Invalid composition rejects with a safe LocationError. initialise performs configuration registration, owner migrations, required resource/contract validation, source registration, scheduler registration and durable recovery; reports qualified readiness by component. Repeated initialise does not duplicate registrations or migrations. Only ready independent operations may execute; no work before readiness. shutdown is idempotent, stops admission and drains/checkpoints bounded attempts. The host registers returned contributions once through public composition tooling. The optional HTTP adapter exposes the same instance and security, not a second service. Location owns any required translations between the binding types above and actual provider contracts. A conforming independent test provider can implement these ports without importing any other artefact.

### Provider mapping and acceptance conditions

This mapping is a design-level reconciliation against the published provider contracts retrieved during preparation. It does not assert operational conformance. An owner with no usable published contract is given an explicit required Location-facing port above and a precise acceptance obligation, rather than an invented owner export. The Location target interaction and failure semantics are fixed by this contract; no change to the conceptual ownership model is proposed.

| Owner | Existing interface and resolution |
|---|---|
| Authentication / Identity / Authorisation | Authentication 2: `resolveCaller` uses `getAuthenticatedPrincipal`, naming the permitted `allowKinds` (its default admits people only). `VerifiedCaller` takes `authenticatedAt`, `phishingResistant` from a present `phishingResistantAt`, `validUntil` from `expiresAt` and `assertionRef` from the opaque `sessionId`. Identity 2: `getIdentityStandingQuery(context).standing(principalId, scope, {consistency:'strong'})`, with platform scope mapped to `{kind:'installation'}` and group scope to `{kind:'group',tenantId,groupId}`. `active` requires standing `active` and no applicable restriction; `null` is `unknown` and a rejected read is `unavailable`. Identity returns no validity window, so the adapter bounds `validUntil` to the current operation and never reuses it. Authorisation 5: `decide` with the registered permission names in §4 and a current resource descriptor (owner `location`, type equal to the resource part of the name). Preserve actual assertion, revocation, assurance and scope. Reject anonymous or service impersonation; anonymous callers have no standing query and reach only explicit public disclosure. IAM composition owns shared bindings; Location enforces its own domain invariants. |
| Clock | Clock 1 compatibility, now() and qualified time diagnostics; require current trusted time evidence, not its default system clock. No unqualified protected writes or expiry checks. |
| UUID Generator | `generateUuid(4)`; a failed result is `unavailable`. Version 4 avoids disclosing creation time through identifiers. No local ID generator or silent fallback. |
| Cryptographic | `generateDigest` and `verifyDigest`, profile `sha256-v1`, with profile and encoding validation; Location supplies canonical bytes and purpose; Cryptographic supplies the digest. No key or custom algorithm introduced. |
| Error Normalisation | `normaliseError({catalogue, inputCode, context, disclosure})` with Location's own catalogue (the 0.1.0 package offers only the positional form). Pass only approved safe codes; an unknown effect remains qualified. |
| Configuration | Configuration 2: register each setting under its registration key (§5.1) with `defineConfigurationSetting`; read with `resolveScopeEffective(caller, {context, keys, atomicRequired: true})` and retain the returned revision evidence. Bound `validUntil` to the current operation where the result gives none. An account preference cannot override group security. Do not invent combined precedence. |
| Audit | `submit(event, assertion)` with a registered definition for source `location`; only a matching accepted receipt checkpoints the fact, and an uncertain submission is reconciled with `reconcileReceipt`. Transport acknowledgement is not acceptance. Bind mandatory prior evidence when policy requires it. |
| Logging | `submit` or `submitDurable` with registered diagnostic definitions for source `location`, safe codes and bounded redacted attributes; map severity `critical` to `fatal`. Failure qualifies diagnostics only and never rolls back a domain commit. |
| Message Queue | `handoff(context, claim, source)` over Location's committed outbox claim and checkpoint, reconciled with `reconcileCustody`; unknown custody leaves the outbox pending. The adapter honours transport schema, classification and size limits. |
| Scheduler | Scheduler 1: Location declares a handler and an interval schedule for each `location.<task>` name; Scheduler owns registration, occurrences and execution custody. `TaskRegistration.every` is an ISO 8601 duration such as `PT15M`, passed to Scheduler as the equivalent whole seconds. The handler verifies the occurrence and calls `dispatchTask`. No direct Temporal API or local substitute. |
| Storage | Files compatibility 2 from `storageFor('location')`: `signUpload` (stage), `claim` and `head` (claim and inspect), `get` (open), `put` (write), `remove` (dispose) and `operationStatus` with the original command for any unconfirmed effect. The adapter supplies consumer `location`, the installation, tenant and group from the verified `ScopeRef`, the data region from the host's verified tenant record (never from client input) and a stable idempotency key per operation. `remove` needs a disposal instruction: build it only from Location's current qualified disposition decision, with a clear hold outcome; `unknown` or `held` does not dispose. Location mediates read redemption. An unresolved outcome remains `unknown`. |
| File Library / Content Security | File Library validates attachment values as §5.3 states. Content Security supplies a positive current assessment bound to exact bytes; pending, unknown or mismatch cannot be made available. Its published facet offers `getEligibility` only; assessment requests remain to be agreed with its owner. No direct scan or private storage access. |
| Policy / Privacy / Legal Compliance / Workflow / Subscription | Location supplies scoped facts and consumes independently verified decisions, limits and completion evidence with explicit non-applicability. Privacy: `resolveDisclosure` and `resolveRetention`. Legal Compliance: `getQualifiedConstraints`, answering `allow`, `deny` or `not-applicable` with `hold` and `retainUntil`; `unknown` is a provider failure. Policy: `evaluatePolicy` and `qualifyEvaluation` may serve `policyAuthority`. Workflow and Subscription facets for Location are not yet published. No local replacement authority or implied entitlement. |
| Integrations | Provider-neutral geocode, reverse lookup and map source requirements; candidates retain attribution/precision/rights. Optional provider absence leaves native operation. |
| Caching / Observability / Localisation | Caching: a declared `location.*` namespace through `cacheFor`, eligible values only. Observability: declared instruments, redacted bounded labels. Localisation: translation is a reviewed job workflow, so `translate` returns `ok` only for an approved handoff and otherwise `unavailable`, keeping the authored text. No reverse dependency or reliance on optional services for native truth. |
| UI / Theme Manager / Help | UI's Nuxt components and Theme Manager's semantic theme vocabulary are consumed as published contributions; Help resource discovery/registration is required for enabled contextual experience. Missing compatible presentation dependencies prevent enabling presentation, not headless operation. |
| Publisher / Media / Gallery / other source owners | Publisher's published document lifecycle/serving remains its own responsibility. No currently established uniform current-eligibility and viewer-intent contract for all source types. SourceOwnerPort fixes required cooperation; owners must provide independent current eligibility and intent redemption without exposing storage keys. No mandatory reverse Location imports. |
| Search / Reporting | Consumers bind authorised snapshot/change projection and measures, reauthorise dereferencing, retain own indexes/reports; no private joins or direct package cycle. |

The compatibility table above and capability.json identify target dependencies and declared versions. A null version means no published contract yet offers the interfaces Location requires; a narrower published facet is not thereby erased. The provider owners must publish/align their native contracts with these requirements before integrated acceptance. This is normal cross-artefact contract reconciliation, not deferred Location API design.

### Public contributions and integration

The root entry exposes the target declarations below, in addition to the service and geography types. Contribution descriptors use the governing resource-contribution envelope: resource type, source namespace location, resolved package release, declaration schema version, public resource location and access classification. Location-owned declarations are discoverable from the selected package; no private source scan or runtime plugin discovery. Settings declarations, permissions, errors, native Help and language contributions are independent of enabling presentation. Register through the designated owners; declaration or registration confers no authority.

```ts
interface LocationSettings {
  maxPageSize:number; maxGeometryVertices:number; maxRadiusMetres:number
  maxBatchFeatures:number; maxExchangeBytes:number; maxAttachmentBytes:number
  maxTextLength:number; maxConcurrentJobs:number; requestRatePerPrincipal:number
  nativeDeadlineMs:number; providerDeadlineMs:number; jobDeadlineMinutes:number
  historyRetentionDays:number; stagingRetentionHours:number; receiptRetentionDays:number
  deliveredOutboxDays:number; reconciliationMinutes:number; maxOutboxPending:number
  queryCacheSeconds:number; allowedCrs:readonly CRS[]
  geocoderAlias?:string; tileAlias?:string; ogcReadEnabled:boolean
  presentationEnabled:boolean; attachmentEnabled:boolean
  deviceFixMaxAgeSeconds:number; deviceFixMaxAccuracyMetres:number
  displayUnits:'metric'|'imperial'; defaultLocale:string
}
type LocationPermission = `location.${'read'|'create'|'edit'|'evidence.read'|'verify'|'restrict'|'retire'|'merge'|'history.read'|'share'|'pin.manage'|'attachment.manage'|'provider.query'|'exchange.import'|'exchange.export'|'job.read'|'job.manage'|'report.read'|'disposition'|'operate'|'settings.manage'|'task.execute'}`
type LocationEventType = `location.${'place.created'|'place.revised'|'place.verified'|'place.restricted'|'place.reinstated'|'place.retired'|'place.merged'|'place.merge-corrected'|'evidence.changed'|'relation.changed'|'share.granted'|'share.revoked'|'pin.changed'|'pin.detached'|'attachment.changed'|'exchange.completed'|'disposition.completed'}`
interface LocationEvent {
  eventId:UUID; eventType:LocationEventType; schemaVersion:1
  aggregateId:UUID; aggregateRevision:Revision; scope:ScopeRef
  occurredAt:Instant; correlationId:string; changeKind:string; redirectId?:UUID
}
interface LocationPolicyFacts {
  scope:ScopeRef; action:LocationPermission; classification:string
  sourceRights?:SourceRights; requestedPrecisionMetres?:number
  evidenceQuality?:Quality; record?:VersionRef; purpose:string
}
interface LocationResourceContribution {
  resourceType:'help'|'internationalisation';sourceNamespace:'location';resolvedRelease:string
  schemaVersion:1;publicLocation:string;access:'public'|'protected'
}
interface LocationContributions {
  settings:Readonly<{[K in keyof LocationSettings]-?:{key:`location.${K}`;defaultValue:LocationSettings[K];description:string}}>
  permissions:readonly LocationPermission[]
  errors:readonly LocationErrorCode[]
  eventTypes:readonly LocationEventType[]
  taskNames:readonly TaskKind[]
  resources:readonly LocationResourceContribution[]
}
```

LocationSettings numeric fields are integers in the settings-table units and ranges; effective values never widen installation or policy ceilings. allowedCrs is a unique set. The settings declaration exposes default, validation and scope semantics in the Settings section. LocationPolicyFacts is the Location-owned fact projection, not a Policy-provider request type or a substitute for independently verified authority. The Location event type names are fully qualified; consumers must process only supported schema versions and fetch currently authorised projections. Native resources are distributed at public package-relative help/<locale>/<topic>.md and i18n/<locale>.json locations, through the Location contribution descriptors returned by composition. Help metadata identifies topic, contexts, audience, access classification, locale and contract version; only public content is client-distributable. Message keys are namespaced location.*; locale catalogues map keys to validated message strings. The owner-specific registration uses the designated Help and localisation consumers' published contracts; the required resource data are defined here, not speculative provider exports.

## Client and server functions

### Public TypeScript declarations

All following declarations belong to the target root entry; every named type, interface and function in these TypeScript blocks is public and exported unless explicitly identified as a presentation-only prop/event type. UUIDs, UTC instants and CRS identifiers are strings validated at the boundary; opaque references are not credentials. Read projections are intentionally partial: omitted properties are not evidence of absence. A record projection includes id and revision where a reference itself is disclosable, with quality included only if permitted; nested protected references are omitted. No private RecordMeta, database rows or provider SDK types escape. The following types and the model constraints in §2 are jointly normative.

```ts
type UUID = string
type Instant = string
type CRS = string
type Revision = number
type ScopeRef = { installationId: UUID } & (
  { kind: 'platform' } | { kind: 'group'; tenantId: UUID; groupId: UUID })
type PlaceType = 'site'|'building'|'entrance'|'area'|'landmark'|'address-reference'|'other'
type Quality = 'unverified'|'verified'|'disputed'|'stale'
type Lifecycle = 'active'|'restricted'|'retired'|'merged'
type Visibility = 'private'|'shared'|'public'
type Position = readonly [number, number]
type Geometry = { crs: CRS; dimensions: 2 } & (
  { kind:'Point'; coordinates: Position } |
  { kind:'MultiPoint'|'LineString'; coordinates: readonly Position[] } |
  { kind:'MultiLineString'|'Polygon'; coordinates: readonly (readonly Position[])[] } |
  { kind:'MultiPolygon'; coordinates: readonly (readonly (readonly Position[])[])[] })
interface Accuracy {
  horizontalMetres?: number; method:'declared'|'measured'|'estimated'|'unknown'
  precision: number|'unknown'; observedAt?: Instant; validUntil?: Instant
}
interface SourceRef {
  owner: string; namespace: string; externalId?: string; sourceRevision?: string
}
interface SourceRights { licence: string; attribution: string; restrictions: readonly string[] }
interface AddressDescriptor {
  country?: string; lines: readonly string[]; locality?: string
  administrativeArea?: string; postalCode?: string; externalRef?: SourceRef
}
interface ResourceRef {
  sourceCapability:string; resourceType:string; resourceId:string; revision?:string
}
interface EvidenceClaim {
  sourceRef:SourceRef; method:'manual'|'survey'|'import'|'geocoder'|'source-attestation'
  observedAt?:Instant; claimedGeometry?:Geometry; claimedAddress?:AddressDescriptor
  accuracy:Accuracy; rights:SourceRights; evidenceDigest?:string; expiresAt?:Instant; note?:string
}
interface PlaceFields {
  name:string; aliases:readonly {text:string;language?:string}[]; type:PlaceType
  description?:string; address?:AddressDescriptor; geometry?:Geometry; accuracy:Accuracy
  effectiveFrom:Instant; effectiveTo?:Instant; sensitivity:string
}
type PlaceField = 'name'|'aliases'|'type'|'description'|'address'|'geometry'|'accuracy'|'quality'|'lifecycle'|'effectiveFrom'|'effectiveTo'|'provenance'
type Projection = { fields?:readonly PlaceField[]; precisionMetres?:number }
interface VersionRef {id:UUID; revision:Revision}
type View<T> = VersionRef & Partial<T>
type PlaceView = View<PlaceFields & {quality:Quality;lifecycle:Lifecycle;visibility:Visibility;redirectId:UUID; provenance:readonly SourceRef[]}>
type PlaceSelection = {id:UUID; revision?:Revision; quality?:Quality; precisionMetres?:number}
type EvidenceView = View<EvidenceClaim & {placeId:UUID; obtainedAt:Instant; status:'current'|'disputed'|'withdrawn'|'expired'}>
type VerificationView = View<{placeId:UUID; assessedRevision:Revision; evidenceIds:readonly UUID[]; outcome:'verified'|'disputed'|'unverified'; rationale:string; assessedAt:Instant; validUntil:Instant}>
type RelationKind = 'entrance-of'|'within'|'related'
type RelationView = View<{fromPlaceId:UUID;toPlaceId:UUID;kind:RelationKind;endpointRevision:Revision;effectiveFrom:Instant;effectiveTo:Instant;evidenceId:UUID;status:'active'|'withdrawn'}>
type Audience = {kind:'public'}|{kind:'group';scope:ScopeRef}
type ShareView = View<{placeId:UUID;audience:Audience;allowedPrecisionMetres:number;permittedFields:readonly PlaceField[];expiresAt:Instant;state:'active'|'revoked';effectiveFrom:Instant}>
type PinKind = 'place'|'photo'|'video'|'album'|'publication'|'document'|'file'|'annotation'
type Placement = {placeId:UUID;placeRevision?:Revision;geometry?:never}|{geometry:Geometry;placeId?:never;placeRevision?:never}
type PinFields = Placement & {kind:PinKind;source?:ResourceRef;title?:string;description?:string;visibility:Visibility;sensitivity:string}
type PinView = View<PinFields & {state:'active'|'hidden'|'detached';checkedAt:Instant;sourceEligibility:'unknown'|'eligible'|'ineligible'}>
type AttachmentState = 'pending'|'quarantined'|'available'|'failed'|'detached'|'deletion-pending'|'deleted'
interface ByteDeclaration {filename:string;mediaType:string;byteLength:number;checksum:string}
type AttachmentView = View<ByteDeclaration & {pinId:UUID;state:AttachmentState;expiresAt:Instant;assessmentRef:string}>
type ExchangeFormat = 'GeoJSON'|'GeoPackage'
type JobState = 'staged'|'validated'|'queued'|'running'|'completed'|'partial'|'failed'|'cancelled'|'expired'
interface JobItem {key:string; outcome:'valid'|'invalid'|'duplicate'|'committed'|'failed'|'cancelled'|'unknown';place?:VersionRef;error?:LocationError;retryable:boolean}
interface JobView extends VersionRef {kind:'import'|'export'|'maintenance';state:JobState;format?:ExchangeFormat;total:number;committed:number;failed:number;remaining:number;unknown:number;deadline:Instant;expiresAt?:Instant;cancellationRequested:boolean;custody?:'unclaimed'|'confirmed'|'unknown';assessmentState?:'pending'|'eligible'|'ineligible';assessmentRef?:string}
interface Receipt {requestId:UUID;outcome:'committed'|'failed'|'unknown';recordedAt?:Instant;references:readonly VersionRef[];correlationId:string}
interface Write<T> {value:T;receipt:Receipt}
interface Intent {kind:'open'|'view'|'preview'|'download'|'upload';url:string;method:'GET'|'PUT';headers?:Readonly<Record<string,string>>;expiresAt:Instant;deliveryRef?:string}
interface UploadAdmission<T> {value:T;upload?:Intent;stagedReceipt?:string}
interface Page<T> {items:readonly T[];nextCursor?:string;coverage:'complete'|'partial'|'unknown';asOf:Instant;freshnessAt:Instant}
interface PageInput {cursor?:string;limit?:number}
interface ReadInput extends Projection {revision?:Revision;asOf?:Instant;knownAt?:Instant}
interface PlaceFilter extends ReadInput,PageInput {externalKey?:SourceRef;namePrefix?:string;type?:readonly PlaceType[];quality?:readonly Quality[];lifecycle?:readonly Lifecycle[];relatedTo?:UUID;relation?:RelationKind;sort?:'name'|'distance'}
type Predicate = 'contains'|'intersects'|'within'|'distance'|'nearest'
interface SpatialInput extends PlaceFilter {geometry:Geometry;predicate:Predicate;radiusMetres?:number}
interface SpatialHit {place:PlaceView;distanceMetres?:number;match:'match'|'no-match'|'indeterminate';boundary?:boolean;basis:'permitted-geometry';accuracy?:Accuracy}
interface GeometryResult {geometry:Geometry;accuracy:Accuracy}
interface TransformResult extends GeometryResult {sourceCrs:CRS;targetCrs:CRS;transformationVersion:string;expectedAccuracyMetres?:number}
interface CalculationResult {match:'match'|'no-match'|'indeterminate';distanceMetres?:number;boundary?:boolean;units:'metres';basis:'horizontal-geodesic'|'mathematical'}
interface Candidate {geometry?:Geometry;address?:AddressDescriptor;source:SourceRef;accuracy:Accuracy;rights:SourceRights;observedAt?:Instant;confidence?:number}
interface MapSource {id:string;attribution:string;crs:CRS;source:SourceRef;rights:SourceRights;intent:Intent}
interface PinPage extends Page<PinView> {clusters?:readonly {geometry:Geometry;count:number}[]}
interface ImportMapping {sourceCrs:CRS;fields:Partial<Record<PlaceField,string>>;externalIdField?:string;source:SourceRef;rights:SourceRights}
interface Preview {job:JobView;items:Page<JobItem>;valid:number;invalid:number;duplicates:number}
interface ProjectionRow {place:PlaceView;change:'upsert'|'withdraw';sourceRevision:Revision}
interface ProjectionExport {format:'csv'|'json';mediaType:'text/csv'|'application/json';body:Uint8Array;nextCursor?:string;coverage:Page<never>['coverage'];asOf:Instant;freshnessAt:Instant}
interface Summary {measures:readonly {dimension:string;key:string;count:number}[];coverage:Page<never>['coverage'];freshnessAt:Instant}
interface Status {state:'ready'|'degraded'|'unavailable'|'maintenance';components:readonly {name:string;state:Status['state'];backlog?:number}[]}
interface LocationError {code:LocationErrorCode;correlationId:string;outcome:'no-effect'|'committed'|'partial'|'unknown';retry:'correct'|'retry'|'reconcile'|'none';parameters?:{field?:string;limit?:number;retryAfterSeconds?:number}}
type Result<T> = {ok:true;value:T}|{ok:false;error:LocationError}
type AsyncResult<T> = Promise<Result<T>>
interface Command {requestId:UUID;reason?:string;procedureEvidenceRef?:string}
type Existing = Command & {expectedRevision:Revision}
interface TrustedContext {caller:Caller;scope:ScopeRef;correlationId:string;purpose:string;signal?:AbortSignal}
interface DispositionInput {instructionRef:string;records:readonly VersionRef[]}
interface DispositionResult {items:readonly {id:UUID;outcome:'restricted'|'erased'|'preserved'|'unknown';error?:LocationError}[]}
```

The caller value is the shared trusted caller carrying the original Authentication/IAM assurance, qualified by the Authentication and Identity bindings, not an application-defined token or an HTTP body field. Composition verifies it through its provider. Scope is resolved by Identity. Byte receipt, procedure and instruction references are opaque references verified with their owning providers; not proof by possession. Sensitivity uses the platform information classification rather than a new Location taxonomy. All provider URLs returned by intents are ephemeral and must never be persisted. Explicit undefined is omitted in JSON; null in patch input clears an optional field only. A patch cannot clear required fields, both geography and address, or change ownership. Unknown keys are rejected on commands. Results are read projections, not complete privileged storage objects.

```ts
type ReadPage = PageInput & ReadInput
type Patch<T> = Partial<{[K in keyof T]:T[K]|null}>
type PlaceCreate = Command & PlaceFields & {evidence?:readonly EvidenceClaim[]}
type PlacePatch = Existing & {patch:Patch<PlaceFields>;evidence?:readonly EvidenceClaim[]}
type PinQuery = PageInput & Projection & {bounds?:readonly [number,number,number,number];kinds?:readonly PinKind[];placeId?:UUID;cluster?:boolean}
type HistoryQuery = ReadPage & {from?:Instant;to?:Instant}
type ExchangeAdmission = Command & {format:ExchangeFormat;byteLength:number;checksum:string;stagedReceipt?:string;mapping:ImportMapping}
interface LocationService {
  createPlace(c:TrustedContext,i:PlaceCreate):AsyncResult<Write<PlaceView>>
  copyPlace(c:TrustedContext,i:Command & {id:UUID;revision:Revision;destination:ScopeRef;projection:Projection;reason:string}):AsyncResult<Write<PlaceView>>
  getPlace(c:TrustedContext,i:ReadInput & {id:UUID}):AsyncResult<PlaceView>
  listPlaces(c:TrustedContext,i:PlaceFilter):AsyncResult<Page<PlaceView>>
  querySpatial(c:TrustedContext,i:SpatialInput):AsyncResult<Page<SpatialHit>>
  revisePlace(c:TrustedContext,i:PlacePatch & {id:UUID}):AsyncResult<Write<PlaceView>>
  addEvidence(c:TrustedContext,i:Existing & {id:UUID;claim:EvidenceClaim}):AsyncResult<Write<{evidence:EvidenceView;place:PlaceView}>>
  withdrawEvidence(c:TrustedContext,i:Existing & {id:UUID;evidenceId:UUID;evidenceRevision:Revision;reason:string}):AsyncResult<Write<{evidence:EvidenceView;place:PlaceView}>>
  listEvidence(c:TrustedContext,i:ReadPage & {id:UUID}):AsyncResult<Page<EvidenceView>>
  verifyPlace(c:TrustedContext,i:Existing & {id:UUID;evidenceIds:readonly UUID[];outcome:'verified'|'disputed'|'unverified';rationale:string;validUntil?:Instant}):AsyncResult<Write<{decision:VerificationView;place:PlaceView}>>
  restrictPlace(c:TrustedContext,i:Existing & {id:UUID;reason:string}):AsyncResult<Write<PlaceView>>
  reinstatePlace(c:TrustedContext,i:Existing & {id:UUID;reason:string;evidenceIds:readonly UUID[]}):AsyncResult<Write<PlaceView>>
  retirePlace(c:TrustedContext,i:Existing & {id:UUID;reason:string}):AsyncResult<Write<PlaceView>>
  mergePlace(c:TrustedContext,i:Existing & {id:UUID;targetId:UUID;targetRevision:Revision;reason:string}):AsyncResult<Write<{source:PlaceView;target:PlaceView;redirectId:UUID}>>
  correctMerge(c:TrustedContext,i:Existing & {id:UUID;targetRevision:Revision;reason:string}):AsyncResult<Write<PlaceView>>
  listHistory(c:TrustedContext,i:HistoryQuery & {id:UUID}):AsyncResult<Page<PlaceView>>
  putRelation(c:TrustedContext,i:Existing & {id:UUID;toPlaceId:UUID;kind:RelationKind;endpointRevision?:Revision;effectiveFrom:Instant;effectiveTo?:Instant;evidenceId?:UUID}):AsyncResult<Write<RelationView>>
  withdrawRelation(c:TrustedContext,i:Existing & {id:UUID}):AsyncResult<Write<RelationView>>
  listRelations(c:TrustedContext,i:ReadPage & {id:UUID;kind?:RelationKind}):AsyncResult<Page<RelationView>>
  grantShare(c:TrustedContext,i:Existing & {id:UUID;audience:Audience;permittedFields:readonly PlaceField[];allowedPrecisionMetres?:number;expiresAt?:Instant}):AsyncResult<Write<ShareView>>
  listShares(c:TrustedContext,i:PageInput & {id:UUID}):AsyncResult<Page<ShareView>>
  revokeShare(c:TrustedContext,i:Existing & {id:UUID}):AsyncResult<Write<ShareView>>
  createPin(c:TrustedContext,i:Command & PinFields):AsyncResult<Write<PinView>>
  revisePin(c:TrustedContext,i:Existing & {id:UUID;patch:Patch<PinFields>}):AsyncResult<Write<PinView>>
  getPin(c:TrustedContext,i:ReadInput & {id:UUID}):AsyncResult<PinView>
  listPins(c:TrustedContext,i:PinQuery):AsyncResult<PinPage>
  detachPin(c:TrustedContext,i:Existing & {id:UUID}):AsyncResult<Receipt>
  resolvePinIntent(c:TrustedContext,i:{id:UUID;intent:'open'|'view'|'download'}):AsyncResult<Intent>
  beginAttachment(c:TrustedContext,i:Existing & ByteDeclaration & {id:UUID}):AsyncResult<Write<UploadAdmission<AttachmentView>>>
  claimAttachment(c:TrustedContext,i:Existing & {id:UUID;byteReceipt:string}):AsyncResult<Write<AttachmentView>>
  listAttachments(c:TrustedContext,i:PageInput & {id:UUID}):AsyncResult<Page<AttachmentView>>
  getAttachmentIntent(c:TrustedContext,i:{id:UUID;intent:'preview'|'download'}):AsyncResult<Intent>
  detachAttachment(c:TrustedContext,i:Existing & {id:UUID}):AsyncResult<Write<AttachmentView>>
  geocode(c:TrustedContext,i:{address:AddressDescriptor;locale:string;bounds?:readonly [number,number,number,number]}):AsyncResult<readonly Candidate[]>
  reverseGeocode(c:TrustedContext,i:{point:Position;accuracy:Accuracy;locale?:string}):AsyncResult<readonly Candidate[]>
  getMapSource(c:TrustedContext,i:{bounds:readonly [number,number,number,number];layer:string;locale:string}):AsyncResult<MapSource>
  stageImport(c:TrustedContext,i:ExchangeAdmission):AsyncResult<Write<UploadAdmission<JobView>>>
  claimImport(c:TrustedContext,i:Existing & {id:UUID;byteReceipt:string}):AsyncResult<Write<JobView>>
  previewImport(c:TrustedContext,i:Existing & PageInput & {id:UUID;mapping?:ImportMapping}):AsyncResult<Write<Preview>>
  commitImport(c:TrustedContext,i:Existing & {id:UUID;selectedKeys:readonly string[]}):AsyncResult<Write<JobView>>
  requestExport(c:TrustedContext,i:Command & {scope:ScopeRef;filter:PlaceFilter;format:ExchangeFormat;fields:readonly PlaceField[];precisionMetres?:number;crs:CRS}):AsyncResult<Write<JobView>>
  getJob(c:TrustedContext,i:{id:UUID}):AsyncResult<JobView>
  listJobItems(c:TrustedContext,i:PageInput & {id:UUID;outcomes?:readonly JobItem['outcome'][]}):AsyncResult<Page<JobItem>>
  cancelJob(c:TrustedContext,i:Existing & {id:UUID}):AsyncResult<Write<JobView>>
  retryJob(c:TrustedContext,i:Existing & {id:UUID;keys:readonly string[]}):AsyncResult<Write<JobView>>
  downloadExport(c:TrustedContext,i:{id:UUID}):AsyncResult<Intent>
  redeemDelivery(c:TrustedContext,i:{deliveryRef:string}):AsyncResult<{filename:string;mediaType:string;byteLength:number;body:ReadableStream<Uint8Array>}>
  getProjection(c:TrustedContext,i:PlaceFilter & {changeCursor?:string}):AsyncResult<Page<ProjectionRow>>
  exportProjection(c:TrustedContext,i:PlaceFilter & {changeCursor?:string;format:'csv'|'json'}):AsyncResult<ProjectionExport>
  getSummary(c:TrustedContext,i:{from:Instant;to:Instant;scope:ScopeRef;dimensions:readonly ('type'|'quality'|'lifecycle'|'scope'|'age'|'exchange-outcome'|'source'|'reconciliation')[];filter?:PlaceFilter}):AsyncResult<Summary>
  getReceipt(c:TrustedContext,i:{requestId:UUID}):AsyncResult<Receipt>
  applyDisposition(c:TrustedContext,i:Command & DispositionInput):AsyncResult<Write<DispositionResult>>
  getStatus(c:TrustedContext,i:{scope:ScopeRef;component?:string}):AsyncResult<Status>
  reconcile(c:TrustedContext,i:Command & {scope:ScopeRef;kind:'expiry'|'quality'|'outbox'|'sources'|'attachments'|'exchange'|'projection'|'receipts'}):AsyncResult<Write<JobView>>
}
declare function validateGeometry(geometry:Geometry,accuracy:Accuracy):Result<GeometryResult>
declare function transformGeometry(geometry:Geometry,targetCrs:CRS):Result<TransformResult>
declare function calculateSpatial(first:Geometry,second:Geometry,predicate:Predicate,accuracy?:Accuracy):Result<CalculationResult>
interface DeviceFix {longitude:number;latitude:number;horizontalMetres:number;observedAt:Instant;altitudeMetres?:number;heading?:{degrees:number;reference:'true'|'magnetic'|'grid';quality:'qualified'|'unknown';observedAt:Instant}}
declare function qualifyDeviceFix(fix:DeviceFix,now:Instant,limits:{maxAgeSeconds:number;maxAccuracyMetres:number}):Result<DeviceFix>
declare function calculateCompass(input:{bearing:number;crs:CRS;heading?:DeviceFix['heading'];declinationDegrees?:number;gridConvergenceDegrees?:number}):Result<{northOffsetDegrees:number;headingTrueDegrees?:number;reference:'true'|'grid'}>
```

Geometry functions are synchronous and independent of persistence or Nuxt. Their HTTP equivalents execute with trusted read context and effective limits; stored geometry is retrieved through authorised service operations first. Service operations are asynchronous and return the discriminated result above, never a raw exception for an expected error. Cancellation before commit has no effect; cancellation after commit returns the committed receipt where disclosable. If the caller cannot establish commit certainty, use getReceipt with the same request ID. No retries of writes with a new request ID merely because the response was lost.

The delivery redemption route is GET /api/location/v1/delivery/{deliveryRef}, mapped to redeemDelivery with current original read or exchange.export permission as appropriate. Return 200 with the private byte stream, content type, length and safe Content-Disposition only after live checks; otherwise normal concealed refusal. No-cache/no-store; never redirect to a persistent object URL. Headless consumers call redeemDelivery directly. The admission's stagedReceipt is the opaque reference passed back to claimAttachment/claimImport as byteReceipt after uploading the exact declared bytes. It is not itself proof of successful upload. HTTP binds path ids to i.id, query values to documented read input, and JSON body fields to the remaining typed input. Request-Id (UUID) identifies the operation; Idempotency-Key, when present, must equal it. If-Match is the quoted decimal expectedRevision; body expectedRevision is equivalent and conflicting values are invalid. Context is resolved on the server, never deserialised from request body. Successful HTTP returns the unwrapped Result.value, including receipts where defined; 204 only on confirmed deletion/detachment with receipt retrievable by request ID. Failure uses RFC 9457 with stable code, safe correlation, certainty and retry advice. GET query arrays are repeated parameters; structured filters use POST where mapped. URI values never carry raw private coordinates. For getProjection, JSON is the default page. exportProjection returns the same authorised bounded page encoded as UTF-8 JSON or CSV, including snapshot/change cursor and freshness metadata. HTTP Accept text/csv maps to exportProjection with CSV; Accept application/json maps to getProjection and serialises the same JSON page. CSV uses a stable header (id,revision,change,name,type,quality,lifecycle,geometry,accuracy,effectiveFrom,effectiveTo,provenance), empty cells for withheld fields, JSON encoding for structured cells, RFC 4180 quoting and formula-injection neutralisation for untrusted text. Never render a withheld value in a header, metadata or body. JSON encodes the Page<ProjectionRow> shape. Explicit next cursor, coverage, as-of and freshness metadata are returned in the typed envelope and HTTP headers (Location-Next-Cursor when present, Location-Coverage, Location-As-Of, Location-Freshness-At). Use a fresh authorised snapshot; do not claim whole-register export when returning a bounded page. JSON/CSV native projection is distinct from the staged GeoJSON/GeoPackage exchange.


```ts
type LocationErrorCode = 'INVALID_INPUT'|'INVALID_GEOMETRY'|'UNSUPPORTED_CRS'|'ACCURACY_UNKNOWN'|'NOT_FOUND'|'UNAUTHENTICATED'|'ACCESS_DENIED'|'SCOPE_INVALID'|'REVISION_CONFLICT'|'REQUEST_CONFLICT'|'RELATION_CYCLE'|'MERGE_INVALID'|'STATE_INVALID'|'EVIDENCE_INVALID'|'EVIDENCE_STALE'|'DISCLOSURE_RESTRICTED'|'LICENCE_RESTRICTED'|'PROCEDURE_REQUIRED'|'CONSTRAINT_UNAVAILABLE'|'SOURCE_UNAVAILABLE'|'SOURCE_INELIGIBLE'|'PROVIDER_UNAVAILABLE'|'PROVIDER_TIMEOUT'|'ASSESSMENT_REQUIRED'|'ATTACHMENT_INVALID'|'IMPORT_INVALID'|'FORMAT_UNSUPPORTED'|'LIMIT_EXCEEDED'|'RATE_LIMITED'|'CURSOR_EXPIRED'|'HOLD_ACTIVE'|'JOB_CANCELLED'|'JOB_PARTIAL'|'TIME_UNAVAILABLE'|'DEPENDENCY_UNAVAILABLE'|'OUTCOME_UNKNOWN'|'INTERNAL_ERROR'
```


HTTP error mapping (conceal protected existence first): 400 INVALID_INPUT; 401 UNAUTHENTICATED; 403 ACCESS_DENIED, DISCLOSURE_RESTRICTED, LICENCE_RESTRICTED, PROCEDURE_REQUIRED or SCOPE_INVALID when safe, otherwise 404; 404 NOT_FOUND and concealed SOURCE_INELIGIBLE; 409 REVISION_CONFLICT, REQUEST_CONFLICT, STATE_INVALID, RELATION_CYCLE, MERGE_INVALID, HOLD_ACTIVE and JOB_CANCELLED; 410 CURSOR_EXPIRED where safe; 413 LIMIT_EXCEEDED; 422 INVALID_GEOMETRY, UNSUPPORTED_CRS, ACCURACY_UNKNOWN, EVIDENCE_INVALID, EVIDENCE_STALE, ATTACHMENT_INVALID, ASSESSMENT_REQUIRED, IMPORT_INVALID and FORMAT_UNSUPPORTED; 429 RATE_LIMITED; 503 CONSTRAINT_UNAVAILABLE, SOURCE_UNAVAILABLE, PROVIDER_UNAVAILABLE, TIME_UNAVAILABLE, DEPENDENCY_UNAVAILABLE and OUTCOME_UNKNOWN; 504 PROVIDER_TIMEOUT. JOB_PARTIAL is a qualified job outcome returned with the permitted job/receipt (not a falsely successful all-items result). INTERNAL_ERROR returns 500 when failure is confirmed or 503 OUTCOME_UNKNOWN when effect cannot be established. Explicitly mark retryable, correctable and reconciliation-only outcomes. No raw provider details.

### §2 — Models and behavioural guarantees

#### 2.1 Information model

The logical schema is **location**, exclusively owned by Location. Persistent records belong to one installation and one immutable owning scope: platform or a tenant/group recognised by IAM, including a personal group. Organisation context is an IAM group/tenant reference, not a duplicate organisation directory. Public is a disclosure audience, not an owner. An account selects a principal; neither account choice nor parentage grants access. IDs are opaque UUIDs, unique within installation and never reused; external identifiers are qualified by source and namespace. No private cross-owner joins or foreign keys.

In the following models fields are singular and required unless marked ? (zero or one) or * (zero or more). All text is valid Unicode; reject forbidden control characters and enforce §5 limits. Scope and identity are immutable. Geometry and source digests use the shared Cryptographic contract, with versioned canonical encoding and approved digest profile; never use a digest as access authority. A revision is a strictly increasing positive integer per record; an expected revision is required for mutations. Clock supplies recorded UTC instants. Effective intervals are half-open, with end after start; corrections preserve the previous recorded version and never silently rewrite consumers' historical facts.

| Model | Fields and constraints |
|---|---|
| ScopeRef | installationId: UUID; kind: platform or group; tenantId?: UUID, groupId?: UUID (required for group, resolved by IAM); identifiers trusted, not client assertions. |
| RecordMeta | id: UUID; scope: ScopeRef; revision: integer; previousRevision?: integer; createdAt, recordedAt: UTC instant; actor: trusted principal/service reference; reason?: text (required for verification, restriction, merge, retirement and correction). Private accountability metadata. |
| Place | RecordMeta; name: text 1–200 characters; aliases*: {text, language?: BCP 47 tag}, unique by normalised text and language; type: site, building, entrance, area, landmark, address-reference, other; description?: plain text; address?: AddressDescriptor; geometry?: Geometry; accuracy: Accuracy; evidenceIds*: UUID; quality: unverified, verified, disputed, stale; lifecycle: active, restricted, retired, merged; effectiveFrom: instant; effectiveTo?: instant; sensitivity: platform information classification; visibility: private, shared, public (default private); redirectId?: UUID (merged only). At least geometry or qualified address required; no spatial match without geometry. |
| AddressDescriptor | country?: ISO 3166-1 alpha-2; lines*: ordered text; locality?, administrativeArea?, postalCode?: text; externalRef?: SourceRef. At least one descriptive field; international formats, no universal postcode requirement. Not proof of delivery or an authoritative personal address. |
| Geometry | kind: Point, MultiPoint, LineString, MultiLineString, Polygon or MultiPolygon; coordinates: finite decimal coordinate tuples; crs: registered CRS identifier; dimensions: 2 (altitude is a separate observation, not used in horizontal predicates). Public exchange in WGS 84 longitude/latitude; authorised original CRS and coordinates preserved with transformation provenance. |
| Accuracy | horizontalMetres?: positive finite number; method: declared, measured, estimated or unknown; precision: source-reported resolution or unknown; observedAt?: instant; validUntil?: instant. Unknown is explicit, never zero; resolution does not imply accuracy. |
| SourceRef / Evidence | source owner/provider and namespace: bounded identifier; externalId?: opaque text; sourceRevision?: opaque version; evidence record: RecordMeta, placeId, sourceRef, method (manual, survey, import, geocoder, source-attestation), observedAt?, obtainedAt, claimedGeometry?/address?, accuracy, licence/attribution and processing restrictions, evidenceDigest?, expiresAt?, status (current, disputed, withdrawn, expired), safe note?. At least one claim. Source restrictions survive copying. No credentials or raw provider payload. |
| PlaceRelation | RecordMeta; fromPlaceId, toPlaceId; kind: entrance-of, within, related; endpointRevision?: revision for explicitly historical assertion; effectiveFrom, effectiveTo?; evidenceId?; status: active or withdrawn. No self relation, duplicate active edge or cycle for within/entrance ancestry. Both references must be visible to caller; relationship is descriptive, not passage permission. |
| Verification | RecordMeta; placeId, assessedRevision, evidenceIds (1..many); outcome: verified, disputed, unverified; rationale; assessedAt; validUntil?: instant. Immutable decision bound to exact evidence and revision; corrections create a new decision. |
| Share | RecordMeta; placeId; audience: public or IAM-resolved target group; allowedPrecisionMetres?: positive number; permittedFields*: allowlisted names; expiresAt?; state: active or revoked; effectiveFrom. Public does not require target group; no implicit onward sharing. Only one active grant per place/audience. Shares are disclosure ceilings, never IAM grants. |
| Pin | RecordMeta; placeId?; geometry?; exactly one placement, optionally pinned place revision; kind: place, photo, video, album, publication, document, file, annotation; source?: ResourceRef; title?: plain text; description?: plain text; visibility, sensitivity; state: active, hidden, detached; checkedAt?: instant; sourceEligibility: unknown, eligible, ineligible (derived). Source required for externally owned content; annotation may be local. |
| ResourceRef | sourceCapability: registered artefact ID; resourceType: registered type; resourceId: opaque source-issued ID; revision?: source version. Never object keys, credentials or signed URLs. |
| Attachment | RecordMeta; pinId; storageRef?: opaque byte receipt; filename, mediaType, byteLength, checksum; rulesRevision: revision of the attachment rules in force at admission; state: pending, quarantined, available, failed, detached, deletion-pending, deleted; expiresAt?; assessmentRef?; retention/hold reference?. Owned only for Location annotations; bytes and scanning remain with providers. |
| ExchangeJob | RecordMeta; kind: import or export; state: staged, validated, queued, running, completed, partial, failed, cancelled, expired; format: GeoJSON or GeoPackage; immutable source manifest/digest, mapping, CRS, licence, options, requested scope, count totals, cursor, item results*, outputRef?, deadline, expiry, cancellation flag. Each item has source key/index, outcome, optional committed place/revision, safe error and retryability. No persistent unbounded raw payload. |
| CommandReceipt / Outbox | ScopeRef; actor or service, operation, requestId, canonical input digest, result reference or safe outcome, recordedAt, expiresAt; outbox eventId, aggregateId, aggregateRevision, eventType, schemaVersion, occurredAt, correlationId, minimal payload, delivery state and attempts. Immutable committed facts; delivery state is operational. |
| DeviceFix (transient) | longitude, latitude; horizontalMetres; observedAt; altitudeMetres?; heading? (degrees in [0,360), reference true/magnetic/grid, quality, observedAt); host permission outcome. No stored history. |
| Query / Projection (derived) | Scoped filters, authorised bounding area or point/radius, relation predicate, locale, requested precision, asOf?, cursor?, limit; result: permitted Place/Pin views, distance in metres?, relation result?, source/accuracy/quality and recorded/effective revision, coverage and freshness, nextCursor?. Never include protected record metadata by default. |

Bounded external source references may be many per place, and a source key is unique among active places in one owning scope where the source warrants uniqueness. Duplicate candidates may legitimately represent the same real-world place; never infer global identity. Entrance relationships reference another place and do not certify access. Derived index, display geometry, summaries and source-eligibility observations are replaceable; authoritative data are records, revision history and decisions. Other owners remain authoritative for their references, current access and actual physical facts.

#### 2.2 Native place management and quality

L-01 — Register a place from manually entered coordinates or a qualified address. Validate, assign ID, write initial active/unverified revision and source evidence, and commit a change fact. Unverified places are useful, clearly labelled and never automatically verified. Native CRUD, geography and exchange work without external geocoders, maps, tiles or GUI. Address-only places are searchable by authorised attributes, not proximity.

L-02 — Validate CRS, coordinate ranges, axis order, finite values, precision and topology. WGS 84 longitude is in [-180,180], latitude [-90,90]; do not silently swap plausible coordinates. Reject invalid rings, self-intersections, collapsed geometries and unsupported CRS; normalise antimeridian representation without changing meaning, and split crossing bounds. Use explicit axis and units for projected CRS, including British National Grid EPSG:27700 where supported. Record transformation version, source CRS, expected accuracy and coverage; reject unsupported or out-of-area transforms. Preserve source coordinates. Geometry simplification/generalisation must not increase apparent accuracy or disclose withheld positions. GeoJSON follows RFC 7946; distance uses horizontal geodesic measurement on WGS 84, not road distance or travel duration.

L-03 — Amend via a new revision with expected revision and reason where required. A change to geometry, evidence or its precision invalidates the current verification; a material correction never inherits a verified status automatically. Assess evidence independently when policy requires it. Conflicting claims remain separately attributed; no automatic averaging or arbitrary winning provider. Verify only supported representation, with rationale and validity; distinguish stale, disputed, unverified and verified. Missing or expired evidence cannot support a current verified claim. Users can compare and correct conflicts, not overwrite the source's claims. Withdrawal preserves evidence lineage, removes it from current qualification and atomically re-evaluates dependent verification; historical evidence remains restricted by retention and disclosure. Effective historical queries specify both effective time and optionally known-at time; default is current effective state as currently recorded.

L-04 — Restrict immediately to prevent ordinary disclosure; reinstate only after current authority, quality and constraints are established. Retire prevents new normal associations, preserves authorised history. Merge only current same-owner places, after duplicate review and confirmation, target revision check, no redirect cycle and policy/hold checks. Atomically mark source merged and create redirect to active target; do not silently move pins or broaden visibility. Resolution follows bounded redirects only if every disclosed step and target are authorised; historical references remain resolvable at their pinned revision where permitted. Repoint pins explicitly under current permissions. A merged place cannot be independently reactivated; erroneous merge is corrected by an authorised new revision restoring the source and withdrawing the redirect, without rewriting history. No physical deletion until disposition conditions are met.

L-05 — Find by ID, qualified external key, name/alias prefix, type, quality, status, relation, time, area or radius. Filter by authorised scope, current grants, source eligibility and disclosure before matching, ranking, counts, clustering or paging. Support nearest, distance (point-to-point or minimum point-to-geometry), containment (boundary included), intersection and within predicates using valid geometries; identify boundary separately from interior. Return geometry, units, revision, uncertainty and distance basis. If accuracy prevents a definitive real-world conclusion, distinguish indeterminate from mathematical match. For coarsened disclosure compute predicates and distances only against the permitted representation; do not use precise geometry as an oracle. Sort by normalised name then ID, or distance then ID; cursors bind filters, scope, disclosure and snapshot, expire and cannot be transferred. A change in authorisation invalidates the cursor. No total count for restricted records. Empty and unavailable are different.

L-06 — Share explicitly with authorised public or named group audiences, fields and precision ceiling; default private. Sharing cannot override source licence, privacy or hold constraints. Revocation or expiry prevents further reads immediately, including previously issued cursors, exports and derived views under Location control; past lawful independent recipient copies follow their owners' retention responsibilities. Sharing does not transfer ownership, grant source-resource access or permit downstream sharing. Copying across owners requires explicit source disclosure and destination create authority, a new ID and a new record; no cross-tenant merge. Copy only fields, geometry and evidence whose source rights and permitted precision allow reproduction. No pins, shares, private history or verification status are inherited. The new record is private and unverified until independently assessed.

L-07 — Register and edit pins, geographical associations and related-place edges. Check both Location permission and source owner's current eligibility in the caller's context for an external pin, at creation and every disclosure, including list, map, export and viewer intent. Resolve source revision as appropriate; unknown, withdrawn, quarantined or ineligible source hides the pin/content without revealing its origin. Do not store bearer URLs; authorised Open/View/Download intents resolve through the source owner when invoked. Pin removal does not delete an external resource. Revalidate on change facts and scheduled reconciliation; current eligibility remains decisive, not an event or stale cache. For local annotation attachments, use a staged upload intent, scoped Storage receipt and content assessment; verify size/checksum, claim once and make available only on positive current eligibility. Interrupted, rejected or unclaimed bytes are quarantined or cleaned through Storage; detach is a Location action, byte deletion requires its own confirmed outcome and no hold. File Library supplies shared reference/validation, not storage or document catalogue. EXIF location is untrusted evidence; obtain explicit confirmation and apply disclosure constraints before use.

L-08 — Import GeoJSON and GeoPackage with explicit field/CRS mapping and source licence, source IDs, geometry quality and provenance. The import admission creates a scoped upload intent for the declared format, byte limit and checksum, or accepts an already authorised staged byte receipt. Claim once, verify custody and integrity, then stage and assess inputs before parsing, bound expansion and feature complexity, validate in a preview without changing live records. Show per-feature errors, duplicates and proposed actions. Commit only explicitly approved valid items, using same native commands, revision checks and idempotent item keys. Atomic per item; continue independent valid items when an item fails. A retry never repeats a committed item. Cancellation stops new items and reports committed effects; never claims rollback of committed changes. Export authorised snapshots with declared CRS, revision, permitted precision, attribution and excluded-field explanation; fresh authorisation at generation and download, revoke expired output. GeoJSON mandatory portable interchange; GeoPackage mandatory for authorised GIS exchange. QGIS primary and ArcGIS secondary exchange targets through standards, not private data access. Optional read-only OGC API — Features exposes only permitted projections, with collection/feature and paging rules; edits always use native commands. Other vector/raster formats are outside the required baseline.

L-09 — Optional external geocoding, reverse geocoding, map tiles and geographical evidence through approved Integrations adapters. Return candidates with source, precision, freshness, attribution and confidence as supplied; require selection/confirmation to create or amend a place; never treat provider output as verification. No provider-specific identifiers become Location IDs. Respect source terms, quotas, cache restrictions, attribution and withdrawal. Prefer permitted open-data/OpenStreetMap ecosystem; Google Maps Platform is optional. No mandatory OSM or Google service or public tile endpoint. Unknown or unavailable provider returns qualified failure; native work continues. Provider credentials stay with Integrations. No routable network or location safety assertion.

L-10 — Optional map Recentre requests a one-time permission-based fix through host on explicit user action, displays transient marker, accuracy circle and observed time, and moves viewport only if qualified. Default maximum age 60 seconds and accuracy 100 metres; show stale/inaccurate/refused/unavailable, allow manual search or coordinates, never start background watch. Nearby query is a separate deliberate action and explains any server disclosure. Compass always represents true north relative to map bearing and permits north-up reset without sensors; identify grid north on projected maps. Optional magnetic/device heading only from qualified calibrated readings with known reference, trusted position/date-dependent declination and grid convergence if needed; unknown reference or model is unavailable. GPS course is not stationary heading. No persistent device fixes, automatic pins, tracking or safety claims.

#### 2.3 Persistence, concurrency and disposition

Own transactional durable PostgreSQL storage supplied through a scoped provider-neutral database port. Keep place/revision, evidence/decision, relation/share/pin, attachment and job state, idempotency receipts and outbox consistent. Use owner-managed schemas, constraints and justified spatial/search indexes; no mandatory additional extension. The approved permissive dependency policy excludes embedding GPL PostGIS/QGIS; no new spatial service is assumed. Turf.js, Proj4js and OpenLayers are possible implementation candidates, not required contracts; verify actual licence, security, accessibility and performance before selection. No private shared datastore access.

Every state-changing command requires a trusted request ID and canonical input identity. Identical retry in the same actor/scope/operation returns original committed outcome after current disclosure check; different payload with same key conflicts. Compare expected revision atomically; no lost updates. Commit domain change, receipt and outbox together. Before commit validate current authority, policy, holds and evidence; unknown critical constraints fail closed. If transaction result is uncertain, return unknown outcome with request reference; reconcile receipt before retry. No external I/O transaction spans independent owners. Attachment and exchange jobs preserve durable progress, use owner-scoped staging and reconcile ambiguous provider outcomes before repeating or deleting. Source facts arrive at least once, deduplicate by event ID/revision, reject out-of-scope or stale updates, reconcile gaps via public source reads. No event grants access.

Retain current records until retired/disposition; default ordinary retired history 365 days, import staging/export output 24 hours after completion or cancellation, unsuccessful staged uploads 24 hours, receipts 30 days (longer if outstanding reconciliation), delivered outbox 30 days after confirmed custody. These are installation defaults subject to qualified legal/privacy constraints and source terms; holds override deletion, not disclosure restrictions. Apply purpose-limited retention by scope and sensitivity; suspend deletion on unknown hold. Restrict immediately on valid rights request, coordinate with Privacy and legal authority, purge eligible data and derived copies, record non-identifying disposition evidence, never reintroduce erased data from restore. Opaque tombstones only where needed to prevent identifier reuse/replay, with minimal retention. Consumer-owned facts are not erased by Location. Export portable scoped records; no unrestricted database dumps.

Scheduler drives expiry, quality staleness, outbox relay, source reconciliation, attachment cleanup and exchange jobs. Job attempts have lease, deadline and bounded retry; queued/running jobs use a single logical owner, recover after lease expiry and resume from durable cursor. Missed work is reconciled on startup; no concurrent overlapping work for same scope/job. Backoff 1s, 5s, 30s then capped 5 minutes with jitter until deadline; terminal errors require correction or authorised retry. Cancellation and failure preserve committed outcomes. No general workflow engine; required procedural evidence is verified under §4.

#### 2.4 Operating envelope and derived information

Reference workload per installation: 100,000 active places, 250,000 pins, 10 concurrent tenant contexts and 50 concurrent interactive requests; 10,000 features per exchange job. At the reference workload on the approved development infrastructure, measure p95 native get/search at ≤500 ms, spatial query ≤1 s, single write ≤1 s, job admission ≤1 s (excluding explicitly measured external provider latency); 20 native requests/s sustained for 15 minutes without lost committed changes or cross-scope leakage. Exchange of 10,000 simple points completes within 10 minutes without starving interactive reads. Capacity limits in §5 produce explicit bounded errors, not uncontrolled memory or processing. Scale owner-managed indexes and worker concurrency without altering scope or consistency. Separate worker budgets and per-scope limits.

Authoritative queries remain native; provide authorised source projections for Search and Reporting with ID/revision, visible name/type, permitted geometry/quality, effective time, provenance and change cursor. Consumers own cross-source indexing, aggregation and reports. Location contributes counts by type, quality, lifecycle, scope, age, exchange outcome, source and reconciliation state; aggregate only authorised records, suppress sensitive small cells when required by constraints. Report filters include period, scope, place type, source and quality. Projections specify snapshot position, coverage and freshness; default reconciliation every 15 minutes, lag visible; never serve stale projection as a current authority decision. Reauthorise before dereferencing. Native indexes must reflect committed changes; invalidate affected query/projection caches on change, withdrawal, policy or authority change. Optional caching of public/licensed and non-sensitive scoped reads up to 60 seconds only with current disclosure check, scope/precision/revision/configuration key; no device fixes, raw private queries or provider data prohibited by terms. Cache failure bypasses cache, not policy. No independent reporting, search, caching, notifications or monitoring subsystem.
### §3 — Operation and HTTP mapping

These are intended public typed operations and transport mappings, not claims of shipped exports. All server operations use trusted caller/assurance/scope and correlation context; typed and HTTP entry points share identical rules. Client input cannot assert authority. Inputs below refer to §2 models; mutations carry requestId, expectedRevision where existing, reason when required, and bound procedure evidence if applicable. Reads accept authorised field/precision projection. Return only current permitted fields. Commands resolve when durable commit is confirmed, not when downstream delivery completes; external calls are bounded asynchronous; jobs return admission separately from completion. Native deterministic geography validation/calculation is synchronous for bounded input; direct computation on caller-supplied values requires no persistent lookup, while protected HTTP invocation and any stored-record calculation enforce current read authority and the configured limits. No direct API path bypasses procedure or source checks.

Paths are relative to **/api/location/v1**. GET uses encoded query parameters; structured spatial or batch input uses POST. JSON uses UTC ISO 8601 instants, explicit units, opaque IDs and RFC 7946 coordinate order. Responses 200 (read/update), 201 (create), 202 (job accepted), 204 (confirmed detach/deletion with no body); 400 invalid, 401 authentication required, 403 denied where safe, 404 missing or concealed, 409 conflict, 410 expired cursor where safe, 413 limit, 422 unsupported or semantically invalid, 429 quota, 503 dependency unavailable/unknown commit, 504 bounded external timeout. Use governing error normalisation and RFC 9457 transport mapping. Never equate 202 with success. HTTP idempotency key and revision preconditions map to the typed request; use If-Match or explicit expectedRevision with one consistent value.

| Typed operation | HTTP method and path | Permission (location.*) | Input → output |
|---|---|---|---|
| validateGeometry | POST /geometry/validate | read | Geometry, Accuracy → valid normalised geometry or field failures |
| transformGeometry | POST /geometry/transform | read | Geometry, target CRS → transformed geometry, provenance and accuracy |
| calculateSpatial | POST /geometry/calculate | read | permitted geometries, predicate or distance → result and units/uncertainty |
| createPlace | POST /places | create | Place fields, evidence → Place view, receipt |
| copyPlace | POST /places/{id}/copy | read and destination create | source ID/revision, destination scope, permitted fields, reason → new private unverified Place and receipt |
| getPlace | GET /places/{id} | read | ID, revision?, asOf?, knownAt? → Place view or qualified redirect |
| listPlaces | GET /places | read | filters, sort, cursor, limit → page |
| querySpatial | POST /places/spatial-query | read | Query → qualified page/distance/predicate results |
| revisePlace | PATCH /places/{id} | edit | patch, evidence?, precondition → new revision |
| addEvidence | POST /places/{id}/evidence | edit | Evidence claim → recorded evidence and affected quality |
| withdrawEvidence | POST /places/{id}/evidence/{evidenceId}/withdraw | edit | evidence and place preconditions, reason → withdrawn evidence and requalified place revision |
| listEvidence | GET /places/{id}/evidence | evidence.read | filters, cursor → authorised evidence page |
| verifyPlace | POST /places/{id}/verification | verify | decision, evidence IDs, validity → decision and revision |
| restrictPlace | POST /places/{id}/restrict | restrict | reason → restricted revision |
| reinstatePlace | POST /places/{id}/reinstate | restrict | reason, evidence → active revision |
| retirePlace | POST /places/{id}/retire | retire | reason → retired revision |
| mergePlace | POST /places/{id}/merge | merge | target ID/revision, reason → both revisions and redirect |
| correctMerge | POST /places/{id}/correct-merge | merge | source/target preconditions, reason → corrected revision |
| listHistory | GET /places/{id}/history | history.read | time/revision filters, cursor → permitted history |
| putRelation | POST /places/{id}/relations | edit | endpoint, type, evidence → relation |
| withdrawRelation | DELETE /relations/{id} | edit | precondition → withdrawn relation |
| listRelations | GET /places/{id}/relations | read | type, cursor → permitted edges |
| grantShare | POST /places/{id}/shares | share | audience, fields, ceiling, expiry → Share |
| listShares | GET /places/{id}/shares | share | cursor → authorised grant metadata |
| revokeShare | DELETE /shares/{id} | share | precondition → revoked grant |
| createPin | POST /pins | pin.manage | placement, source, type, text, disclosure → Pin |
| revisePin | PATCH /pins/{id} | pin.manage | patch, precondition → Pin |
| getPin | GET /pins/{id} | read | ID → eligible Pin |
| listPins | POST /pins/query | read | bounds, type, place, cursor → eligible page/clusters |
| detachPin | DELETE /pins/{id} | pin.manage | precondition → detached receipt |
| resolvePinIntent | POST /pins/{id}/intent | read | open/view/download → current source-authorised intent or refusal |
| beginAttachment | POST /pins/{id}/attachments | attachment.manage | filename, media type, size, checksum → pending record and scoped upload intent |
| claimAttachment | POST /attachments/{id}/claim | attachment.manage | byte receipt, precondition → status, assessment reference |
| listAttachments | GET /pins/{id}/attachments | read | cursor → eligible attachments |
| getAttachmentIntent | POST /attachments/{id}/intent | read | preview/download → current scoped intent |
| detachAttachment | DELETE /attachments/{id} | attachment.manage | precondition → detach/deletion status |
| geocode | POST /providers/geocode | provider.query | bounded address, locale, bounds? → attributed candidates |
| reverseGeocode | POST /providers/reverse-geocode | provider.query | permitted point, accuracy → attributed candidates |
| getMapSource | GET /providers/map-source | provider.query | permitted viewport, layer, locale → approved tile/source descriptor and attribution |
| stageImport | POST /imports | exchange.import | format, byte length, checksum, source/staged upload reference?, mapping, licence → staged Job and upload intent if needed |
| claimImport | POST /imports/{id}/claim | exchange.import | byte receipt, precondition → staged Job with qualified custody and assessment status |
| previewImport | POST /imports/{id}/preview | exchange.import | mapping revision → validation summary, bounded item page |
| commitImport | POST /imports/{id}/commit | exchange.import and applicable create/edit | preview revision, selected item keys → queued Job |
| requestExport | POST /exports | exchange.export | scope, filters, format, fields, precision, CRS → queued Job |
| getJob | GET /jobs/{id} | job.read | ID → state, totals, qualified outcome |
| listJobItems | GET /jobs/{id}/items | job.read | filters, cursor → item results |
| cancelJob | POST /jobs/{id}/cancel | job.manage | expected revision → cancellation state |
| retryJob | POST /jobs/{id}/retry | job.manage and original operation | failed retryable items, precondition → Job |
| downloadExport | POST /exports/{id}/download | exchange.export | current authorised job ID → time-limited scoped delivery intent |
| redeemDelivery | GET /delivery/{deliveryRef} | original read or exchange.export | opaque scoped delivery reference → authorised private byte stream |
| getProjection | GET /projection | report.read or authorised source service | filters, snapshot/change cursor → scoped source page |
| exportProjection | GET /projection (content negotiation) | report.read or authorised source service | same filters, cursor, requested csv/json format → authorised bounded projection export |
| getSummary | GET /summary | report.read | period, scope, dimensions → qualified measures |
| getReceipt | GET /receipts/{requestId} | original operation | request ID → current permitted committed/unknown outcome |
| applyDisposition | POST /disposition | disposition | qualified instruction, record IDs, preconditions → per-record outcome |
| getStatus | GET /status | operate | scope, component → safe readiness, backlog, provider and job status |
| reconcile | POST /maintenance/reconcile | operate | scope, bounded task kind → Job/receipt |

Optional OGC API — Features read-only routes are mounted under /api/location/v1/ogc with landing page, conformance, collections, collection metadata, items and item by ID; map list/get semantics and current access to those protocol resources, advertise only supported conformance classes. No GIS writes. Device-fix qualification and compass calculation are public client-side typed operations, with host permission and no HTTP route, no persistence or telemetry of coordinates. Server-side nearby is querySpatial with explicit request. Location exposes settings declarations and typed policy facts/evidence requirements as source contributions. Policy evidence is supplied by the designated authority, not evaluated or invented by Location. Job task dispatch, outbox relay, source-event intake and source eligibility ports are trusted internal-to-composition public service contracts, not client HTTP endpoints: consume validated occurrence/source envelopes, return qualified task receipt, enforce scope, idempotency and source provenance. Health contributes to host readiness; no public raw diagnostics.

#### 3.1 Failures

Location owns stable error definitions under the governing error-code schema; the following symbolic codes are in the Location namespace. Message keys follow §6. Category, outcome and retry advice apply uniformly across transports; no raw exceptions, provider payloads, coordinates, source identifiers or stack traces in public errors. Unknown commit is distinct from confirmed failure. Safe parameters are field name, allowed limit, retry-after and correlation reference only where disclosable.

| Code | Condition / result | Recovery |
|---|---|---|
| INVALID_INPUT | Invalid shape, text, field or range; no write | Correct field |
| INVALID_GEOMETRY | Invalid geometry/topology or coordinate range; no write | Correct geometry |
| UNSUPPORTED_CRS | Unknown/unsupported transformation or coverage; no write | Supply supported CRS |
| ACCURACY_UNKNOWN | Requested operation requires unavailable accuracy; indeterminate | Qualify source |
| NOT_FOUND | Missing or concealed resource; no disclosure | Check authorised reference |
| UNAUTHENTICATED / ACCESS_DENIED | Missing trusted caller or denied action; no write | Authenticate or obtain authority |
| SCOPE_INVALID | Missing or unauthorised scope; no data | Select authorised context |
| REVISION_CONFLICT / REQUEST_CONFLICT | Stale revision or reused key with different input; no new effect | Reload or use new request |
| RELATION_CYCLE / MERGE_INVALID | Invalid relationship/redirect/merge scope; no write | Correct references |
| STATE_INVALID | Action incompatible with lifecycle | Reload and use permitted transition |
| EVIDENCE_INVALID / EVIDENCE_STALE | Unqualified/conflicting or expired evidence; not verified | Obtain/review evidence |
| DISCLOSURE_RESTRICTED / LICENCE_RESTRICTED | Constraint prohibits requested fields/action; no disclosure | Reduce scope or obtain authority |
| PROCEDURE_REQUIRED / CONSTRAINT_UNAVAILABLE | Missing current bound evidence or unknown mandatory constraint; no commit | Complete procedure or restore provider |
| SOURCE_UNAVAILABLE / SOURCE_INELIGIBLE | Unknown or denied source eligibility; hide content | Retry provider or correct source |
| PROVIDER_UNAVAILABLE / PROVIDER_TIMEOUT | External result unavailable or uncertain; no automatic place change | Bounded retry if safe |
| ASSESSMENT_REQUIRED / ATTACHMENT_INVALID | Missing positive assessment or mismatched byte receipt; no available file | Reassess or replace |
| IMPORT_INVALID / FORMAT_UNSUPPORTED | Unsafe or unsupported input; no affected writes | Correct mapping/format |
| LIMIT_EXCEEDED / RATE_LIMITED | Resource or quota ceiling; no affected new admission | Reduce input or retry after |
| CURSOR_EXPIRED | Snapshot expired or authority changed; no page | Restart query |
| HOLD_ACTIVE | Disposition not permitted; restricted data remain protected | Obtain authorised release |
| JOB_CANCELLED / JOB_PARTIAL | Remaining work stopped or some items failed; prior commits retained | Inspect receipt, retry eligible items |
| TIME_UNAVAILABLE / DEPENDENCY_UNAVAILABLE | Required qualification/provider absent; affected operation refused | Restore dependency |
| OUTCOME_UNKNOWN | Commit/provider effect not confirmed | Reconcile same request before retry |
| INTERNAL_ERROR | Unexpected/malformed failure, safe generic result; certainty qualified | Correlation-based investigation |

Normalise via Error Normalisation; source-owned failures retain safe category and certainty, unknown errors map to INTERNAL_ERROR or OUTCOME_UNKNOWN as appropriate. Audit and Logging intake failures are separately qualified; never report success of independent custody without receipt.

#### 3.2 Events and operational evidence

Use committed, versioned Location events: place.created, place.revised, place.verified, place.restricted, place.reinstated, place.retired, place.merged, place.merge-corrected, evidence.changed, relation.changed, share.granted, share.revoked, pin.changed, pin.detached, attachment.changed, exchange.completed, disposition.completed. Event envelope follows common source contract with event ID, version, aggregate ID/revision, trusted scope, Clock occurrence time, correlation and minimal change kind; merge carries permitted opaque target reference only where authorised. Never include precise coordinates, source content or personal fixes. Receivers fetch current authorised projection. Per-aggregate order, at-least-once handoff, idempotent replay, gap reconciliation and durable outbox custody through Message Queue. Delivery uncertainty does not undo committed facts. No event subscription implies read rights.

Audit significant create/revise/verify/restrict/reinstate/retire/merge/correct, share/revoke, pin and attachment changes, privileged precise/evidence/history reads, bulk import/export, disposition/hold actions, denied privileged attempts, procedure decisions and operator configuration/maintenance. Use event codes location.audit.<action> with trusted actor/service, action, scoped resource reference, revision, time, outcome, policy/procedure evidence reference and correlation; no raw geography or file content. Commit durable evidence intent atomically for mandatory accountability; if it cannot be recorded refuse mutation or sensitive disclosure. Relay to Audit and distinguish pending receipt from custody; where governing rule requires confirmed prior audit, refuse until confirmed. No private audit store duplication.

Logging codes location.log.validation, access-denied, conflict, provider-failure, source-unavailable, exchange-failure, outbox-lag, audit-unavailable, storage-failure, job-retry, recovery, configuration-invalid, readiness-change and unexpected-error. Severity info for lifecycle/readiness, warn for expected degradation/denial/retry/limits, error for failed required operations, critical for integrity/isolation loss. Structured operation, error category, duration, provider alias, correlation, safe counts and scope pseudonym only where permitted; never raw coordinates, addresses, query strings, keys, tokens or payload. Bounded diagnostic buffering and degraded status on Logging failure, no false receipt. Operational metrics: latency, request/error counts, rejection rates, queue age/depth, projection lag, provider health, job outcomes, reconciliation failures and storage utilisation; low-cardinality labels, no user/location IDs. Observability owns monitoring/alerts. Reporting owns report composition and export beyond Location's geographic exchange.
For machine-readable event consumers, the Location namespace prefixes each event type listed above. The envelope carries eventId, eventType, schemaVersion (1), aggregateId, aggregateRevision, scope, occurredAt, correlationId and minimal changeKind. Acknowledgement means durable transport custody, not source completion. Source eligibility and intent are separate live checks; a source adapter must return a qualified eligible/ineligible/unknown result with source revision and validity, and current viewer intent only when authorised. Location registers an adapter only after its owner contract establishes those semantics. Location settings and typed policy facts are source contributions; required evidence binds actor, action, scope, record revision, input digest, policy/procedure versions, expiry and replay protection. No untrusted client evidence is accepted.

## Permissions

### §4 — Authority and disclosure

Apply Identity and Access, Security and Privacy Standards. Authentication supplies trusted caller and assurance, Identity supplies current standing and scope, Authorisation decides action/resource permission; Location enforces own record, source, precision, lifecycle and policy constraints on every interface including HTTP, tasks, export, projection, pin and map. No local user store or roles engine. Public queries use trusted anonymous context and explicit current public disclosure; private access requires authenticated principal. No parent group/tenant inheritance without IAM decision, no implicit platform operator access, no unverified service impersonation. Missing/invalid context or authorisation fails closed. Apply access before lookup/disclosure, avoid distinguishable missing/denied responses, and never include hidden features in aggregates or tiles. Delegate via current IAM grants only; revocation applies on next operation and invalidates active session views/cursors/outputs as applicable.

Permissions are the exact location.* suffixes in §3: read, create, edit, evidence.read, verify, restrict, retire, merge, history.read, share, pin.manage, attachment.manage, provider.query, exchange.import, exchange.export, job.read, job.manage, report.read, disposition, operate. Add settings.manage for declared Location settings through Configuration's own management interfaces; task.execute for narrowly scoped trusted task dispatch and event intake. Assignable independently by IAM. Suggested roles: viewer, editor, quality steward, sharing steward, GIS exchange operator, privacy custodian and operational administrator; not fixed organisational roles. Source owner must separately authorise external content. Job read/manage additionally requires current original scope and operation entitlement. Restricted/history/precise protected disclosure requires corresponding permission and explicit qualified purpose; no job or report can elevate privilege. Public grant/revoke, merge/correction, sensitive export, permanent disposition and provider security changes require recent authentication (maximum 5 minutes) and phishing-resistant assurance under IAM; trusted workload identity for authorised service tasks, bound to explicit instruction rather than human credentials. Never bypass required procedure for service calls.

**Permission registration.** The `location.*` names are Location's public vocabulary and do not change. Authorisation 5 registers `resource:action` names, so Location registers exactly the one-to-one mapping below (owner `location`, definition revision 1) and its `decide` adapter translates each name. No separator rewriting, wildcard or alias grant applies. The descriptor's resource type is the part before the colon. Every permission is permitted in installation and tenant scope except `location.operate`, which is installation only; guest, delegable and owner-delegable eligibility are false and no resource facts are declared. Only `location:read` is public-eligible, and only for current explicit public disclosure.

| Permission | Registered name | Effect | Risk |
|---|---|---|---|
| location.read | location:read | view | low |
| location.create | location:create | change | medium |
| location.edit | location:edit | change | medium |
| location.evidence.read | location.evidence:read | view | medium |
| location.verify | location:verify | change | medium |
| location.restrict | location:restrict | change | high |
| location.retire | location:retire | change | high |
| location.merge | location:merge | change | high |
| location.history.read | location.history:read | view | medium |
| location.share | location:share | change | high |
| location.pin.manage | location.pin:manage | change | medium |
| location.attachment.manage | location.attachment:manage | change | medium |
| location.provider.query | location.provider:query | change | medium |
| location.exchange.import | location.exchange:import | change | medium |
| location.exchange.export | location.exchange:export | change | high |
| location.job.read | location.job:read | view | low |
| location.job.manage | location.job:manage | change | medium |
| location.report.read | location.report:read | view | low |
| location.disposition | location:disposition | change | high |
| location.operate | location:operate | change | high |
| location.settings.manage | location.settings:manage | change | high |
| location.task.execute | location.task:execute | change | medium |

Risk sets the minimum assurance Authorisation applies (high requires `aal2` by default). `location.task.execute` stays medium because Authorisation refuses service callers above it. Policy may require stronger assurance, never weaker.

Where the host applies commercial entitlements, require current qualified entitlement for enabled capabilities or quotas; absence of a commercial restriction must be established rather than inferred. Location never owns billing, subscriptions or provisioning. Technical settings are not policy. Location supplies typed facts (scope, classification, action, source rights, requested precision, evidence quality, current revision and purpose) and accepts qualified policy outcomes (allow/deny, field/precision limits, validity, retention/hold, procedure required/none). The designated Policy authority evaluates governed instruments; Location enforces its domain invariants and qualified constraints. Policy and procedure evidence binds actor, scope, action, record revision, consequential input identity, policy/procedure versions, validity and replay protection. Unknown mandatory policy or incomplete procedure refuses operation; confirmed no procedure executes directly. Verify completion evidence independently, not a client assertion or workflow status alone. Apply current preconditions and in-flight policy rules at execution; no universal approval queue or circular dependency. Workflow owns procedure state, Legal Compliance owns qualified legal constraints, Privacy owns rights/consent coordination. Location owns its action and outcome.

Precise or inferred personal location, home addresses, protected facilities, source IDs and file metadata can be sensitive. Minimise, classify, restrict precision and fields, apply purpose and lawful processing basis before collection/disclosure, and prohibit secondary tracking. Default private, no background device collection, no public location by default. Do not send private geography to external providers without approved purpose, data transfer and source terms; no unconsented third-party tiles/telemetry. Avoid precise values in URLs, logs, referrers and analytics; use POST for structured sensitive inputs, safe headers, TLS and controlled cache policy. Secure storage/backup, scoped database credentials and encryption per platform; secrets only through designated owner. Defend against enumeration, differencing, abusive radius/polygon queries, request forgery, injection, malicious GIS archives/EXIF, untrusted URLs/SSRF, decompression bombs and unsafe content rendering. Allowlisted provider endpoints and types; bounded parsers, no arbitrary network fetches or executable files, no raw HTML. Require content assessment where applicable and refuse unknown eligibility. Legal holds prevent destruction, not restriction. Device fix remains transient in memory and cleared on context change, dismissal or 60s expiry; no browser persistent storage or server transmission except explicit authorised request. Limit export/download TTL, prevent public caching of restricted data, recheck authority before issue.

Domain standards: RFC 7946 (GeoJSON), OGC Simple Features and GeoPackage, optional OGC API — Features/Core; ISO 19107 (spatial schema), 19111 (referencing by coordinates), 19115-1 (metadata) and 19157-1 (data quality) inform semantics; ISO 19112/19155/19160 for geographic identifiers/place identifiers/address references, UK BS 7666, UPRN/USRN and UK GEMINI where relevant. Use registered CRS definitions and declared versions; do not imply certification. Applicable UK GDPR/Data Protection Act 2018 and EU GDPR where jurisdiction requires; location data may be personal data; apply data protection by design, minimisation, rights and lawful transfer. Provider copyright/database rights, ODbL attribution and share-alike where applicable, provider tile/use terms and redistribution restrictions are distinct from software licences. Accessibility WCAG 2.2 AA and governing ASVS security assurance apply. Source rights/terms must be qualified before processing or publication; no legal certification claimed.

## Screens

### §6 — Presentation and resources

Optional reusable presentation is a complete workspace, independently disableable from the core. Host owns shell, route placement, navigation composition and branding; Location owns screens and behaviour using shared UI and Theme Manager. Default entry /locations, with authorised sidebar entry and local navigation. Common states: loading with accessible status, empty with appropriate create/search action, denied without leakage, stale/uncertain with source/freshness, validation by field, conflict reload/compare, unavailable with safe retry, completed/partial with receipt. All actions call §3 operations; hide unavailable controls and enforce server-side. Clear scoped selection, previews, map caches and temporary fixes on identity/scope switch; preserve keyboard focus after dialog, cancellation or errors.

| Screen / component | Route / entry | Contents and actions |
|---|---|---|
| Dashboard | /locations | Scoped measures, quality backlog, pending jobs/provider status, navigation; report.read/operate for respective panels. |
| Register | /locations/places | Search by name/type/quality/state and bounds/radius, sort, cursor pagination, map/list toggle, create and select; read/create. |
| Create/detail/editor | /locations/places/new, /locations/places/:id | Name, aliases, type, address, coordinates/CRS, accuracy, evidence, visibility, relations; text geometry alternative, field validation, preview, revision conflict, save/restrict/retire/history with corresponding permissions. |
| Quality and reconciliation | /locations/quality | Compare source candidates, provenance, quality, validity and conflicts; verify/dispute, merge with target/impact preview, correct merge, reconcile; evidence.read/verify/merge/operate. |
| Sharing/history | /locations/places/:id/sharing, /history | Current grants, audience, fields/precision, expiry, revoke; revision/effective-time view and redirect; share/history.read. |
| Pins/map | /locations/map | Places, Photos, Videos, Albums, Published Documents and Files layers; filters, list alternative, authorised thumbnails and current viewer intents, create/edit/detach, attachment status; read/pin.manage/attachment.manage. Recentre/Compass as L-10. |
| Exchange | /locations/exchange | Format, source, CRS, field mapping, licence/attribution, preview/errors, selected commit, progress, cancel/retry, authorised export/download; exchange/job permissions. |
| Administration | /locations/settings, /locations/status | Effective settings, scope, validation, provenance, approved provider aliases and diagnostics, scoped maintenance; settings.manage/operate. Configuration owns setting edits, Integrations owns connection credentials. |
| PlacePicker / PinPicker / MapPinDetails | reusable embedding | Authorised current or pinned reference, explicit uncertainty, selection/clear, source-intent action, accessible list; never decides consumer booking, custody or publication. |

Map and textual coordinate entry remain usable without tiles or provider; no map-only tasks. Provide keyboard-operated geometry editing through coordinate lists, focus order and visible focus, labelled zoom/recentre/compass controls, non-colour status, accessible result counts, screen-reader announcements, responsive touch targets, accessible validation and sufficient contrast. Meet WCAG 2.2 AA and platform visual language. Do not use precise map links or external content automatically; show attribution and safe accuracy warnings. Mobile Recentre/Compass behaviour and denied/manual fallback in L-10. No map preview of source-hidden content.

#### 6.1 Workspace design and visual language

Location must feel like a coherent geographical workspace, not a collection of administrative forms. Apply UX-01–12 and §2.2 of the Presentation Standard (see RESOURCES.md), using the approved shared UI and Theme Manager semantic tokens, typography, spacing, density, radius, interaction states and accessible colour roles. The host supplies the outer shell; Location supplies a rounded, container-aware workspace with a clear title, current authorised scope, concise explanatory text, icon-led local navigation with visible selected state, and contextual actions. Use the accepted Configuration and Logging presentation patterns as guidance, not as runtime dependencies or a rigid template. Do not establish a parallel palette, hard-coded branding or separate design system.

Prioritise the task and its content: primary action adjacent to the title, search and filters immediately above results, supplementary information visually subordinate, and destructive actions separated from routine controls. Use consistent headings, readable labels, whitespace and restrained iconography. Distinguish navigation, actionable controls, passive status badges, warnings and empty states. Use a single primary action per task stage; expose infrequent actions in a clearly labelled contextual menu, never hide mandatory actions. Display current scope and effective disclosure prominently when managing private or shared geography. Convey verified, unverified, stale, disputed, restricted and retired states through words and distinct accessible symbols, not colour alone.

| Workspace | Desktop and wide containers | Narrow containers and mobile |
|---|---|---|
| Dashboard | Compact summary of permitted measures; actionable quality backlog and recent jobs beneath; prominent Find a place and, if authorised, Add place. Provider status is secondary. | Stack summaries and actionable lists; avoid dense metric grids; retain direct search/create access. |
| Register and map | Search bar, filter/layer controls, results list beside a dominant map; selecting a result highlights its feature and opens a concise detail panel without losing results. List-only and map-focused modes available. | Full-width list or map selected by labelled toggle; selected feature opens a dismissible detail sheet or dedicated view; filters open a labelled panel with Apply and Clear. Preserve search and selection within the same scope. |
| Place detail and editing | Read-only summary first: name, type, quality, visibility, location preview and primary actions. Group editing into Basics, Location, Evidence and Sharing; show context alongside editor when space permits. History and related records are subordinate views. | Single-column sections, collapsible supplementary detail, accessible coordinate list; editing uses a dedicated view with persistent accessible Save/Cancel access. |
| Quality | Compare existing and candidate representations side by side, including coordinate difference, accuracy, observation time, attribution and changed fields; clearly distinguish current and proposed. | Stack comparable labelled values, retaining both sides and explicit differences. Never force comparison solely through map overlays. |
| Exchange | Stepwise source selection, mapping/validation, preview, explicit commit, progress and results. Present item errors alongside valid totals and download/repair actions. | One focused step at a time; preserve completed steps and access to item outcomes; no mandatory wide table. |
| Administration | Separate effective settings, provider readiness and job/reconciliation information; distinguish inherited, editable and unavailable settings. | Group settings by purpose, use readable labelled status rows, and retain the same authorised actions. |

Adapt to available container space, including an embedded picker inside a host panel, rather than assuming viewport width. Preserve equivalent authorised functionality at desktop, tablet and mobile sizes, portrait/landscape and zoomed layouts. Avoid page-level horizontal overflow, clipped controls and overlapping map tools. Specialist coordinate/comparison tables may scroll within an explicitly labelled region. Use light, dark and high-contrast modes; honour reduced motion, font scaling and density preferences without compromising readability or focus. Target touch controls of at least 44 × 44 CSS pixels. Draw no administrative or restricted content in public projections.

#### 6.2 Geographical interaction design

Provide a consistent map vocabulary: point markers with distinguishable type symbols; lines and areas with visually distinct outlines and fills; an unmistakable selected feature; an accuracy circle when uncertainty is available; and a labelled legend explaining symbols, quality and units. Clusters show counts only for currently authorised features and expand on deliberate selection; do not imply precise positions for coarsened or uncertain records. Use shared semantic tokens for selection, focus, boundaries and status while preserving legibility against varied base maps. Show source attribution, scale and north orientation without obscuring data. Map labels and marker contents use permitted fields and precision only.

Position search and layers with the results controls; keep zoom, Recentre and Compass together in an unobstructed map control group with visible labels or accessible names. Allow panning, zooming, fit to selected feature and north-up reset without trapping page scrolling or keyboard focus. Preserve viewport when adjusting filters where practical; provide an explicit Search this area action rather than continuously transmitting a user's changing position. Do not recenter automatically when a user is examining another area. On unavailable base maps, retain local geography over a neutral coordinate canvas and keep textual search, list and coordinate tools fully usable. Never substitute a misleading map or fabricated coordinates.

Geometry editing supports direct placement, moving points, drawing lines/areas, coordinate entry, undo of uncommitted edits, clear/reset, preview and validation. Explain longitude/latitude order and CRS with inline examples that contain no private data. Display source and transformed coordinates separately where relevant, with accuracy and conversion warnings. Provide an equivalent keyboard-operable coordinate editor for every map editing action. Explicitly distinguish the current saved geometry from a draft. Do not save on pan, selection or external candidate lookup.

#### 6.3 Complete user journeys

| Journey | Required experience and observable completion |
|---|---|
| Find and use a place | Start with search or browse, optionally narrow by place type, quality, map area or radius; see the permitted results, select one, inspect quality and location, and confirm the intended current or pinned reference. A picker returns that reference to the invoking consumer; cancel returns no selection. No forced map interaction or unexplained identifier entry. |
| Register or correct a place | Start from Add place or an authorised existing record; enter name/type and an address or geometry. Offer manual coordinates and optional geocoding candidates as peers. Show source, quality, precision and private-by-default visibility before saving. Reveal advanced CRS and evidence fields progressively without hiding requirements. Validate inline; preserve the draft when correcting errors or reviewing conflicts. Explicit save returns the committed reference and quality state; return to detail with a clear success or uncertain-outcome message. |
| Verify and reconcile | Select a quality issue, compare evidence and existing geometry, understand what differs and why, record decision and rationale, preview impact and confirm. Show resulting revision and remaining uncertainty. Merge explicitly names source and target, warns that historical references remain, and never suggests external records are rewritten. |
| Share or withdraw | From detail, select audience and permitted fields/precision, review a representation preview at exactly that disclosure ceiling, set expiry if desired and confirm. Show current grant, constraints and revocation outcome. Warn clearly before making a place public; do not preselect public sharing. |
| Browse or attach a pin | Select map layer or list, inspect an eligible pin, then use explicit Open/View/Download. To create, select a place or authorised position and resource type, use the source selector, confirm placement and disclosure. For local attachments show upload, assessment and availability states separately. Detaching explains whether only the pin or a Location-owned attachment is affected. |
| Import or export | Choose format and scope, review licence, mapping, CRS and fields, inspect preview and item issues, explicitly authorise selected import or export. Show progress, cancellation and partial/unknown effects without pretending rollback; provide actionable per-item correction, retry and current authorised download. |
| Use a mobile map | Search or browse without location permission. Recentre is optional, requests one fix only on deliberate action, explains why permission is needed, and shows accuracy/freshness or a manual fallback. Compass reset remains available independently. |
| Recover or administer | Open scoped status, identify a failed or degraded function and its effect, follow a safe recovery action or contextual help. Show task receipt and distinguish queued, running, completed, partial and unknown outcomes; do not require access to raw logs or internal provider details. |

Use plain English labels such as Find a place, Add place, Verify location, Share and View history, with inline explanations for specialist concepts. Confirm only consequential actions; routine filtering and selection should be immediate. Keep entered data and filter context across recoverable failures, preserve focus when returning from detail, and provide clear cancellation/back navigation. Warn before abandoning unsaved edits. Show the reason for a disabled action when safe to disclose; otherwise omit it. Distinguish a genuinely empty register, no matches, unavailable service and denied access. Offer the next practical action without revealing inaccessible records. Do not force a user to understand IAM, a provider's internal terminology, or a GIS format to perform ordinary place selection.

#### 6.4 Presentation acceptance requirements

The design is accepted conceptually when every authorised journey has a discoverable entry, clear task sequence, appropriate information and controls, accessible alternative, explicit outcome and responsive layout. Implementation visual acceptance under LAC-11 must inspect the composed workspace at the Presentation Standard's representative widths (320, 390, 768, 1024, 1440 and 1920 CSS pixels), both tablet orientations, narrow embedded containers, light/dark/high-contrast themes, keyboard, touch and assistive technology. Verify that a first-time user can find/select a place, register a manual place, distinguish an unverified result and complete a share preview without specialist assistance; stewards and operators can reconcile evidence and inspect partial jobs without ambiguous outcomes. Assess the quality of hierarchy, spacing, readability, map legibility, focus and interaction consistency in a manual owner visual/usability review alongside automated accessibility and functional evidence. No serious or critical axe findings, inaccessible controls, missing labels, inaccessible map-only paths or unintended page-level clipping. Exact pixel values, component implementation and theme styling remain with their designated owners; the visual and ergonomic requirements above are binding on Location presentation.

#### 6.5 Help and internationalisation

Native help resources owned by Location under ADR-0011: location.overview, register, geometry-crs, accuracy-evidence, verify, history-merge, sharing-privacy, pins-attachments, spatial-search, gis-import, gis-export, mobile-map, provider-settings, jobs-recovery, errors and integration. Each matches screen/action context, audience and current permissions (public overview only where relevant; user, steward, administrator, operator, developer), en-GB initial language, versioned alongside features; safe content, no example real private coordinates. Contribute through designated Help contract and toolbar/context resolution; no separate help engine. Developer contract documents all typed/HTTP interfaces, schemas, ports, permissions, errors, event delivery, settings, supported modes, limitations, independent consumer and optional UI embedding. Headless mode still contributes resources and consumer documentation.

Own location.* interface message keys for screens/navigation, fields/types/states, buttons/confirmations, validation, accuracy/provenance/units, jobs, provider states, accessibility labels, and location.error.<code> for each §3 code. Initial complete en-GB catalogue; locale negotiation/fallback through platform i18n (requested supported locale → base language → en-GB), validated message parameters (counts, safe field labels, units, durations, opaque correlation only), pluralisation, bidirectional layout and locale-aware number/date/time/unit formatting. Canonical coordinates, CRS and metres remain invariant; translate labels, not identifiers or user content silently. Multilingual authored aliases carry language tags; optional Localisation handoff for authorised descriptive content, original retained and translated provenance labelled. No translation of secrets or protected source details without authority. Help and i18n remain independent of optional GUI; actual resource files belong to implementation.
The optional Nuxt layer exposes `provideLocationRuntime` as a server auto-import and `useLocation` as a client/server-rendering-safe composable. `useLocation()` returns the following typed HTTP facade; it serialises documented operations, obtains current server-resolved authority, and never accepts a caller object, scope assertion as authority, privileged provider or service task. It uses the same Result and LocationError types; normalises transport and cancellation failures, with unknown mutation outcome where commit cannot be established. Binary redemption and projection export return the same typed representations. No private provider data enters hydration. Geometry-only helpers remain independently available from the browser-safe geography entry.

```ts
type LocationClient = {
  [K in keyof LocationService]: LocationService[K] extends
    (context: TrustedContext, input: infer I) => infer R ? (input:I) => R : never
}
declare function useLocation(): LocationClient
// server auto-import from the optional Nuxt layer, never a client export
declare function provideLocationRuntime(runtime:LocationRuntime):void
```

The presentation entry provides the following reusable component contracts. All operations use the composed HTTP/client facade, current context and permissions. No raw provider or store prop.

```ts
interface PlacePickerProps {modelValue?:PlaceSelection;filter?:PlaceFilter;allowPinned?:boolean;disabled?:boolean}
interface PinPickerProps {modelValue?:VersionRef;filter?:PinQuery;disabled?:boolean}
interface MapPinDetailsProps {pinId:UUID;disabled?:boolean}
type PlacePickerEmits = {'update:modelValue':[PlaceSelection|undefined];select:[PlaceSelection];clear:[];cancel:[]}
type PinPickerEmits = {'update:modelValue':[VersionRef|undefined];select:[VersionRef];clear:[];cancel:[]}
type MapPinDetailsEmits = {close:[];intent:[Intent];error:[LocationError]}
```

PlacePicker and PinPicker expose no required slots. Optional default empty-state slot receives only safe empty-state information, never inaccessible results. MapPinDetails performs current source-authorised intent checks; emits only an authorised short-lived intent and never raw source metadata. Components support accessible labelled controls and preserve scoped selection only until context changes. Explicit cancel returns no selection; clear emits undefined. No browser persistence of device fixes.

## Headless surface

The direct service uses explicit trusted contexts. With HTTP disabled, upload and delivery intents may use the already configured scoped Storage upload facility and direct redeemDelivery; no Nuxt or HTTP adapter is required to perform GIS exchange. Consumers never manufacture provider keys, replay credentials or bypass current access.

No Location-owned cookies, localStorage, sessionStorage, IndexedDB or persistent device history are required. Transient drafts and device fixes remain in memory and are cleared on scope change, dismissal or expiry. Durable Location records, history, receipt/outbox and job metadata use the scoped location schema; Storage owns staged and export/attachment bytes under the specified retention and hold rules. Optional cache uses only authorised eligible data. Host handles applicable disclosure, consent, retention, protected backups and withdrawal; a factual STORAGE-REGISTER.md is required when implementation introduces or causes persistent storage. No actual store currently exists.

Every operation in LocationService, including GIS exchange, explicit share, receipt and authorised pin intent, is available without optional presentation. All typed and HTTP checks are equivalent when the adapter is enabled; optional OGC is read-only. Pure geography, device helper, settings, Help and i18n contributions remain independent of GUI. Headless Node integration requires the same mandatory providers, not ephemeral state. No external map, geocoder or commercial provider is required for native register and geography. No separate GIS infrastructure or compulsory spatial extension.

### §5.2 — Lifecycle and operational guarantees

Initialise by validating contracts, effective settings, scoped schema compatibility, provider readiness, Clock and mandatory access/evidence paths; apply owner migrations under authorised lifecycle; advertise readiness by mode. Optional provider failure is degraded, not a global outage. Required database failure refuses authoritative reads and writes; no fake data. Recover leases, reconcile uncertain commits/outbox, expired grants/jobs and source eligibility before claiming readiness of affected work. Graceful shutdown stops admission, completes or checkpoints bounded attempts, releases leases and preserves committed records. Monitor backlog and enforce §5.1 ceilings. Independent operational status distinguishes ready, degraded, unavailable and maintenance; operators may retry/reconcile scoped failed tasks but not bypass IAM or source constraints.

Use installation backup/restore and recovery contract; Location owns schema/version checks, integrity verification, outbox reconciliation, disposition reapplication and projection rebuild. Default recovery objectives RPO ≤24 hours and RTO ≤4 hours at reference volume, subject to stricter installation obligations; verify recovered records, revisions, redirects and holds, reconcile downstream owner state, never claim independent owners atomically restored. Backups protected by installation policies; do not restore erased data into active service. Maintenance and upgrades retain compatible contracts, version events/HTTP and public fields, tolerate additive fields and reject unsupported major versions explicitly; no silent semantic changes. Migrations preserve IDs, revision/provenance, scope, hold, disclosure and idempotency, with controlled recovery. Host selects compatible accepted revisions; no automatic provider upgrades. Public contract describes supported versions, deprecation and migration. Native core independently usable without Nuxt; optional adapter supplies routes, presentation, help/messages and declared contributions. Entire artefact-specific host composition within ADR-0012's 50-line ceiling; one documented composition entry, independently supplied contract-conformant test doubles, no host-owned reusable logic. Infrastructure acceptance uses relevant provisioned database, Storage and Scheduler/Temporal resources via their contracts; no direct Temporal dependency or new GIS infrastructure.

### §5.3 — Attachment validation

File Library is a stateless library, so Location depends on its published package, `@nuxt-layers/file-library` contract 1, and calls its functions directly (ADR-0001). It is not a host-selected provider: Location declares no File Library port and composition passes none. File Library issues no validation reference or expiry, and Location does not require or invent one. A current result comes from revalidation at commitment together with current Content Security eligibility.

Location owns the effective rules: the approved media types and their suffixes, each bounded by maxAttachmentBytes, under an opaque revision that changes whenever any rule changes. Location records that revision on the attachment and retains the rules for it while an attachment still needs them. A rule requires a detected type only if a selected provider's published contract supplies independent format evidence. The approved media types and suffixes are not yet specified: until they are approved and recorded, beginAttachment refuses every upload.

| Location value | File Library value |
|---|---|
| request identity of beginAttachment | operationId, retained for the claim |
| owner `location`, resource type `pin`, pin ID | parent: owner, resourceType, resourceId |
| ScopeRef of kind group | scope of kind `tenant` with tenantId and groupId |
| ScopeRef of kind platform | scope of kind `installation` with installationId |
| filename, mediaType, byteLength, checksum | name, contentType, size, sha256 |
| rulesRevision | policyRevision of the intent and revision of the rules |

| Step | Location behaviour |
|---|---|
| beginAttachment | Call `validateUploadIntent` with the current rules before reserving or staging anything; keep the canonical metadata it returns. |
| claimAttachment | Build a transfer observation from Storage's confirmed result and call `revalidateVerifiedUpload` with the rules retained for rulesRevision and the current rules. A confirmed claim is `verified`, with size, digest and content type taken from the stored bytes' receipt, never from the request. |
| Pending or unconfirmed transfer | Observe `pending`, `uncertain` or `failed` and check it with `validateTransferObservation`; none of these makes a file available. |

A File Library failure refuses the step with ATTACHMENT_INVALID and makes no file available; an internal failure is a safe failure, never success. A valid result is not a scan, permission or acceptance: Location still applies current authority, quota and Content Security eligibility before an attachment becomes available.

## You will hit this

- IDs are opaque UUIDs; never invent or reuse them. Revision is a positive integer; expectedRevision is mandatory on existing-record changes. Source keys are qualified and scoped. WGS 84 is longitude then latitude; unknown accuracy is never zero.
- All mutation admissions require unique requestId per scope/actor/operation and canonical digest; identical retries return the same result subject to current disclosure, differing payloads conflict. Uncertain effects require receipt reconciliation.
- A share is a disclosure ceiling, never an access grant. Public sharing, merge/correction, sensitive export, permanent disposition and provider security changes require qualified recent phishing-resistant assurance; no direct API bypass. Revoke invalidates Location-controlled views and output, not independent lawful copies.
- GeoPackage and GeoJSON are required formats; validated preview does not change live places. Commit is per-item atomic; cancellation never rolls back committed effects. Source licences, holds and evidence must be established.
- Never use Location to infer passage rights, custody, availability, live tracking or emergency navigation. Unknown required constraints fail closed.
- Test doubles reproduce the same typed results, revision/receipt semantics, scope isolation, current permission and evidence changes, source revocation, cursors, errors, partial jobs and uncertain effects. Explicitly select isolated test configuration; operational binding rejects fakes. No default test identity or security bypass. Tests use deterministic time/IDs only in isolated mode.

### Verification and compatibility

The following contract acceptance matrix is binding:

The following observable outcomes establish later implementation and acceptance, not executed evidence. G2 requires complete implementation and public contract mapping; G3 uses independent consumers and conforming real mandatory providers; G4 exercises applicable composed host journeys. All applicable negative outcomes are as important as normal operation.

| Criterion | Required outcome / evidence |
|---|---|
| LAC-01 (L-01/02) | Manually create address-only and geographic places, resolve stable IDs, validate all supported geometry types, coordinate ordering, antimeridian, invalid topology, CRS conversion and unknown accuracy; no third-party mapping service; G3 contract/geography verification. |
| LAC-02 (L-03/04) | Evidence conflict/expiry and corrected geometry remove unjustified verification; expected-revision conflicts, idempotent retries, restriction, retirement, merge, bounded authorised redirect and correction preserve historical references; G3 real storage and concurrency. |
| LAC-03 (L-05/06, §4) | Exact, text, spatial, relation, temporal, nearest and page operations return correct authorised results; private tenant/personal/group data invisible by IDs, counts, clusters, bounds, cursors, error distinctions, export and coarse-precision inference; public share does not expose annotations; revoke takes effect immediately; G3 multi-scope negative evidence. |
| LAC-04 (L-07) | Asset/Event/Office consumes reference without custody, availability or occupancy decision; source-authorised photo/video/album/document/file pins hide on quarantine, unpublication, access loss and provider outage; detach never deletes source; own attachment claims, mismatch, quarantine, hold and cleanup prove safe recovery; G3/G4. |
| LAC-05 (L-08) | GeoJSON/GeoPackage round trip with source IDs, CRS, revision and attribution; invalid/malicious input rejected before writes; preview no effect; partial, interrupted, cancelled and retried batches preserve exact committed effects; export scope/precision/expiry enforced, QGIS and ArcGIS standards-based exchange demonstrated for documented profile; optional OGC read-only conformance when enabled; G3. |
| LAC-06 (L-09/10) | Conflicting geocoders remain candidates, provider absence leaves native core; rights/terms and quota refusal; Recentre only on explicit action, accurate marker/timestamp or safe fallback, true north without sensors, optional heading qualified, no persistent position history; G3/G4. |
| LAC-07 (§2/3/4) | Every typed and HTTP operation matches model, permission, validation, error, certainty, revision/idempotency semantics; direct invocation cannot bypass source, assurance, procedure, policy or tenant rules; no forbidden data in logs/errors/events; G3. |
| LAC-08 (§2/3/5) | Commit receipt and outbox atomic; duplicates, ordering gaps, transport failure, uncertain provider outcome, restart and job lease recovery preserve effects; required audit failure refuses affected action, receipt qualified; cache/invalidation and current read authority correct; G3 real-provider failure/recovery. |
| LAC-09 (§2/4/5) | Hold, retention, erasure, restore and migration preserve isolation, provenance and disposition; no restore resurrection; reference workload meets stated latency/throughput/job and recovery targets, limits reject safely; G3 measured evidence. |
| LAC-10 (§5) | Independent TypeScript consumer using root CONTRACT.md only, complete settings/ports/test doubles, no Nuxt requirement for core, mandatory missing providers fail affected operations, optional absence documented; host composition within 50 lines, no private dependencies, no hidden domain logic; G3/G4. |
| LAC-11 (§6) | Complete workspace and embedded selection with real services, role-appropriate actions, headless mode, keyboard/assistive technology/mobile, no tiles fallback, translated labels and contextual help; visual, ergonomic and accessibility acceptance under §6.4 and Presentation Standard; G3/G4. |
| LAC-12 (§2/3/5) | Authorised source projections, reporting dimensions, freshness, scoped filters and reconciliation reflect source revisions; stale coverage clearly qualified, no cross-owner private access or duplicated search/reporting; G3/G4. |


G2 requires complete public exports, generated declarations and provider reconciliation; G3 requires independent real-provider and headless/optional adapter verification, G4 actual host composition. Preserve compatible additive changes; incompatible semantics or versions require an explicit reviewed contract revision, migration and affected-consumer acceptance. Document deprecation before removal; no formal release is implied. 

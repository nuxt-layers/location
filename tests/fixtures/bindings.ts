import { createHash } from 'node:crypto'
import type { LocationBindings, LocationSettings, TrustedContext, ScopeRef, Caller, ProviderContext, AuthorityRequest, EvidenceBinding, ProviderResult, LocationEvent, AccountabilityFact, TaskRegistration, ByteRef, ByteDeclaration, Intent } from '@nuxt-layers/location'

export const id = (n:number) => '00000000-0000-4000-8000-'+n.toString(16).padStart(12,'0')
export const scope: ScopeRef={installationId:id(1),kind:'group',tenantId:id(2),groupId:id(3)}
export const otherScope: ScopeRef={installationId:id(1),kind:'group',tenantId:id(4),groupId:id(5)}
export const caller: Caller={tenantId:id(2),subjectId:id(6),assurance:{fixture:true}}
export const context: TrustedContext={caller,scope,correlationId:'location-test',purpose:'verification'}
export const otherContext:TrustedContext={...context,scope:otherScope,caller:{tenantId:id(4),subjectId:id(8),assurance:{fixture:true}}}
export const anonymousContext:TrustedContext={...context,caller:{tenantId:null,subjectId:null,assurance:{fixture:true,anonymous:true}},purpose:'public lookup'}
export const taskContext:TrustedContext={...context,caller:{tenantId:caller.tenantId,subjectId:id(7),assurance:{fixture:true,service:true}},purpose:'authorised maintenance'}
const ok=<T>(value:T):ProviderResult<T>=>({state:'ok',value})
const unavailable={state:'unavailable',retryable:true} as const
export const settings:LocationSettings={
 maxPageSize:100,maxGeometryVertices:10000,maxRadiusMetres:100000,maxBatchFeatures:10000,
 maxExchangeBytes:50*1048576,maxAttachmentBytes:25*1048576,maxTextLength:2000,maxConcurrentJobs:2,
 requestRatePerPrincipal:60,nativeDeadlineMs:3000,providerDeadlineMs:5000,jobDeadlineMinutes:30,
 historyRetentionDays:365,stagingRetentionHours:24,receiptRetentionDays:30,deliveredOutboxDays:30,
 reconciliationMinutes:15,maxOutboxPending:100000,queryCacheSeconds:60,allowedCrs:['EPSG:4326','EPSG:27700'],
 ogcReadEnabled:false,presentationEnabled:true,attachmentEnabled:true,deviceFixMaxAgeSeconds:60,
 deviceFixMaxAccuracyMetres:100,displayUnits:'metric',defaultLocale:'en-GB'
}
export function fixture(pool:LocationBindings['pool'],migrationPool:LocationBindings['migrationPool'], seed=10000){
 let sequence=seed
 const effectiveSettings={...settings,allowedCrs:[...settings.allowedCrs]}
 const control={now:'2026-01-01T00:00:00.000Z',allowed:true,standing:true,auditAvailable:true,queueAvailable:true,clockAvailable:true,sourceEligible:true,assessment:'eligible' as 'pending'|'eligible'|'ineligible',procedureRequired:false,phishingResistant:true,occurrenceVerified:true,policyAvailable:true,storageAvailable:true,assuranceAgeMs:0,requiredPriorAudit:false,procedureVerified:false,hold:false,crossScopeAllowed:false}
 const events:LocationEvent[]=[], audits:AccountabilityFact[]=[], tasks:TaskRegistration[]=[]
 const validUntil=()=>new Date(Date.parse(control.now)+3600000).toISOString()
 const evidence=(r:AuthorityRequest):EvidenceBinding=>({reference:'fixture-evidence',actor:r.context.caller.subjectId,scope:r.context.scope,action:r.action,record:r.resource.id&&r.resource.revision?{id:r.resource.id,revision:r.resource.revision}:undefined,inputDigest:r.inputDigest,issuedAt:control.now,validUntil:validUntil(),authorityVersion:'fixture-1'})
 const staged=new Map<string,ByteRef>(), bytes=new Map<string,Uint8Array>()
 const operations=new Map<string,import('@nuxt-layers/location').ByteOperation>()
 const upload=(ref:string):Intent=>({kind:'upload',url:'https://fixture.invalid/'+ref,method:'PUT',expiresAt:validUntil()})
 const bindings:LocationBindings={
  pool,migrationPool,resolveCaller:async()=>caller,
  authentication:{verify:async(c)=>ok({caller:c,kind:c.subjectId===null?'anonymous':c.subjectId===taskContext.caller.subjectId?'service':'person',assurance:{authenticatedAt:new Date(Date.parse(control.now)-control.assuranceAgeMs).toISOString(),phishingResistant:control.phishingResistant},validUntil:validUntil(),assertionRef:'fixture-assertion'})},
  identity:{standing:async(c,s)=>ok({active:control.standing&&(c.subjectId===null||c.tenantId===('tenantId' in s?s.tenantId:null)||control.crossScopeAllowed),scope:s,validUntil:validUntil()})},
  decide:async()=>ok({allowed:control.allowed,validUntil:validUntil()}),
  clock:{now:()=>control.now,qualify:async()=>control.clockAvailable?ok({instant:control.now,validUntil:validUntil(),uncertaintyMs:0}):unavailable},
  uuidGenerator:{generate:async()=>ok(id(++sequence))},
  cryptographic:{digest:async(_c,i)=>ok({profile:'sha256-v1',hex:createHash('sha256').update(i.bytes).digest('hex')})},
  errorNormalisation:{normalise:(_raw,code,c,outcome)=>({code,correlationId:c.correlationId,outcome,retry:outcome==='unknown'?'reconcile':'correct'})},
  configuration:{register:async()=>ok({revision:'1'}),effective:async()=>ok({settings:effectiveSettings,revision:'1',validUntil:validUntil()})},
  audit:{intake:async(_c,f)=>{if(!control.auditAvailable)return unavailable;audits.push(f);return ok({receiptId:'audit-'+f.id,acceptedAt:control.now})}},
  logging:{intake:async()=>ok({receiptId:'log-fixture'})},
  messageQueue:{handoff:async(_c,e)=>{if(!control.queueAvailable)return unavailable;events.push(e);return ok({eventId:e.eventId,custodyId:'queue-'+e.eventId,acceptedAt:control.now})}},
  scheduler:{register:async(_c,t)=>{tasks.push(...t);return ok({registrationId:'scheduler-fixture'})},enqueue:async(_c,t)=>ok({occurrenceId:t.requestId}),verifyOccurrence:async()=>ok({verified:control.occurrenceVerified,validUntil:validUntil()})},
  storage:{
    stage:async(_c,i)=>{if(!control.storageAvailable)return unavailable;const reference=i.operationId;staged.set(reference,{reference,byteLength:i.byteLength,checksum:i.checksum,mediaType:i.mediaType});return ok({stagedReceipt:reference,upload:upload(reference)})},
    claim:async(_c,i)=>{const ref=staged.get(i.stagedReceipt);const data=ref&&bytes.get(ref.reference);return ref&&data?ok({...ref,byteLength:data.length,checksum:createHash('sha256').update(data).digest('hex')}):unavailable},
    inspect:async(_c,r)=>{const ref=staged.get(r);return ref?ok(ref):unavailable},
    openPrivate:async(_c,r)=>{const ref=staged.get(r),data=bytes.get(r);return ref&&data?ok({metadata:ref,body:new ReadableStream({start(c){c.enqueue(data);c.close()}})}):unavailable},
    writePrivate:async(_c,i)=>{const data=new Uint8Array(await new Response(i.body).arrayBuffer());const ref={reference:i.operationId,byteLength:data.length,checksum:i.checksum,mediaType:i.mediaType};bytes.set(ref.reference,data);staged.set(ref.reference,ref);operations.set(i.operationId,{operationId:i.operationId,state:'committed',ref});return ok(ref)},
    remove:async(_c,i)=>{bytes.delete(i.reference);staged.delete(i.reference);const operation={operationId:i.operationId,state:'committed'} as const;operations.set(i.operationId,operation);return ok(operation)},
    operationStatus:async(_c,operationId)=>ok(operations.get(operationId)??{operationId,state:'unknown'})
  },
  fileLibrary:{validateAttachment:async()=>ok({valid:true,validationRef:'validation-fixture',validUntil:validUntil()})},
  contentSecurity:{assess:async()=>ok({assessmentRef:'assessment-fixture',state:control.assessment}),eligibility:async()=>ok({state:control.assessment,validUntil:validUntil()})},
  policyAuthority:{evaluate:async(r)=>control.policyAvailable?ok({kind:'allow',hold:control.hold,evidence:evidence(r),procedure:control.procedureRequired?{kind:'required',procedureId:'fixture-procedure',version:'1'}:{kind:'none'}}):unavailable,verifyEvidence:async()=>ok({verified:true,validUntil:validUntil()})},
  workflow:{verifyCompletion:async(r,procedure)=>ok({evidence:evidence(r),procedureId:procedure.id,procedureVersion:procedure.version,outcome:control.procedureVerified?'completed':'not-completed',replayId:'fixture-completion'})},
  privacy:{disclosure:async(r)=>ok({kind:'not-applicable',evidence:evidence(r)}),disposition:async(r)=>ok({kind:'allow',hold:control.hold,evidence:evidence(r)})},
  legalCompliance:{qualify:async(r)=>ok({kind:'not-applicable',evidence:evidence(r)})},
  subscription:{entitlement:async(r)=>ok({kind:'not-applicable',evidence:evidence(r)})},
  sourceOwners:{fixture:{eligibility:async()=>ok({state:control.sourceEligible?'eligible':'ineligible',sourceRevision:'1',validUntil:validUntil()}),resolveIntent:async(_c,_r,intent)=>ok({kind:intent,url:'https://fixture.invalid/view',method:'GET',expiresAt:validUntil()}),verifyChange:async()=>ok({verified:true})}}
 }
 return {bindings,control,effectiveSettings,events,audits,tasks,advance(ms:number){control.now=new Date(Date.parse(control.now)+ms).toISOString()},stageBytes:(reference:string,data:Uint8Array)=>bytes.set(reference,data)}
}

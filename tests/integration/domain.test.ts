import { afterAll,afterEach,beforeAll,describe,expect,it } from 'vitest'
import { databaseFixture,unwrap,makePlace,command,point } from '../fixtures/database.js'
import { context,id,otherScope } from '../fixtures/bindings.js'
import type { EvidenceClaim, LocationService } from '@nuxt-layers/location'
let f:Awaited<ReturnType<typeof databaseFixture>>, s:LocationService
beforeAll(async()=>{f=await databaseFixture(20000);s=f.runtime.service})
afterAll(async()=>{if(f)await f.close()})
afterEach(()=>{if(f)f.advance(61000)})
const create=async(n:number)=>unwrap(await s.createPlace(context,makePlace(n))).value
const evidence:EvidenceClaim={sourceRef:{owner:'fixture',namespace:'survey'},method:'survey',claimedGeometry:point(),accuracy:{method:'measured',precision:1,horizontalMetres:1},rights:{licence:'CC0-1.0',attribution:'Synthetic fixture',restrictions:[]}}
describe('A04 evidence and quality',()=>{
 it('binds evidence to a revision and invalidates verification after material change',async()=>{
  const p=await create(201), added=unwrap(await s.addEvidence(context,{...command(202,p),claim:evidence})).value
  const verified=unwrap(await s.verifyPlace(context,{...command(203,added.place),evidenceIds:[added.evidence.id],outcome:'verified',rationale:'Measured reference'})).value
  expect(verified.place.quality).toBe('verified')
  const revised=unwrap(await s.revisePlace(context,{...command(204,verified.place),patch:{geometry:point(2,2)}})).value
  expect(revised.quality).not.toBe('verified')
  expect(unwrap(await s.listEvidence(context,{id:p.id})).items.map(x=>x.id)).toContain(added.evidence.id)
  expect(unwrap(await s.listHistory(context,{id:p.id})).items.map(x=>x.revision)).toContain(verified.place.revision)
  const withdrawn=unwrap(await s.withdrawEvidence(context,{...command(205,revised),evidenceId:added.evidence.id,evidenceRevision:added.evidence.revision,reason:'Source withdrawn'})).value
  expect(withdrawn.evidence.status).toBe('withdrawn')
  expect(withdrawn.place.quality).not.toBe('verified')
 })
})
describe('A05/A07 lifecycle and relations',()=>{
 it('prevents a self relation and an ancestry cycle, permits withdrawal',async()=>{
  const a=await create(210),b=await create(211),at='2026-01-01T00:00:00.000Z'
  expect((await s.putRelation(context,{...command(212,a),toPlaceId:a.id,kind:'within',effectiveFrom:at})).ok).toBe(false)
  const relation=unwrap(await s.putRelation(context,{...command(213,a),toPlaceId:b.id,kind:'within',effectiveFrom:at})).value
  expect(unwrap(await s.listRelations(context,{id:a.id})).items.map(x=>x.id)).toContain(relation.id)
  expect(await s.putRelation(context,{...command(214,b),toPlaceId:a.id,kind:'within',effectiveFrom:at})).toMatchObject({ok:false,error:{code:'RELATION_CYCLE'}})
  expect(unwrap(await s.withdrawRelation(context,command(215,relation))).value.status).toBe('withdrawn')
 })
 it('merges explicitly and corrects without rewriting the original revision',async()=>{
  const a=await create(220),b=await create(221)
  const merged=unwrap(await s.mergePlace(context,{...command(222,a),targetId:b.id,targetRevision:b.revision,reason:'Confirmed duplicate'})).value
  expect(merged.redirectId).toBe(b.id)
  expect(merged.source.lifecycle).toBe('merged')
  const corrected=unwrap(await s.correctMerge(context,{...command(223,merged.source),targetRevision:merged.target.revision,reason:'Incorrect duplicate'})).value
  expect(corrected.lifecycle).toBe('active')
  expect(corrected.id).toBe(a.id)
  expect(unwrap(await s.listHistory(context,{id:a.id})).items.map(x=>x.revision)).toContain(a.revision)
 })
 it('retirement preserves permitted history',async()=>{
  const a=await create(224)
  expect(unwrap(await s.retirePlace(context,{...command(225,a),reason:'No longer current'})).value.lifecycle).toBe('retired')
  expect(unwrap(await s.listHistory(context,{id:a.id})).items.map(x=>x.revision)).toContain(a.revision)
 })
})
describe('A06/A08 disclosure',()=>{
 it('lists and revokes a restricted-field share and creates a separate private copy',async()=>{
  const p=await create(230)
  const share=unwrap(await s.grantShare(context,{...command(231,p),audience:{kind:'public'},permittedFields:['name'],allowedPrecisionMetres:100})).value
  expect(share.state).toBe('active')
  expect(unwrap(await s.listShares(context,{id:p.id})).items.map(x=>x.id)).toContain(share.id)
  expect(unwrap(await s.revokeShare(context,command(232,share))).value.state).toBe('revoked')
  const current=unwrap(await s.getPlace(context,{id:p.id}))
  const copied=unwrap(await s.copyPlace(context,{requestId:id(233),id:p.id,revision:current.revision,destination:context.scope,projection:{fields:['name','type','geometry','accuracy']},reason:'Explicit copy'})).value
  expect(copied.id).not.toBe(p.id)
  expect(copied).toMatchObject({quality:'unverified',visibility:'private'})
  expect((await s.copyPlace(context,{requestId:id(234),id:p.id,revision:current.revision,destination:otherScope,projection:{},reason:'Denied copy'})).ok).toBe(false)
 })
 it('invalidates paging after access changes',async()=>{
  await create(235);await create(236)
  const page=unwrap(await s.listPlaces(context,{namePrefix:'Synthetic location 23',limit:1}))
  expect(page.nextCursor).toBeDefined()
  f.control.allowed=false
  try{expect((await s.listPlaces(context,{namePrefix:'Synthetic location 23',limit:1,cursor:page.nextCursor})).ok).toBe(false)}
  finally{f.control.allowed=true}
 })
 it('requires current qualified procedure and assurance at direct entry',async()=>{
  const p=await create(240)
  const grant={...command(241,p),audience:{kind:'public'} as const,permittedFields:['name'] as const}
  f.control.phishingResistant=false
  try{expect((await s.grantShare(context,grant)).ok).toBe(false)}finally{f.control.phishingResistant=true}
  f.control.assuranceAgeMs=300001
  try{expect((await s.grantShare(context,grant)).ok).toBe(false)}finally{f.control.assuranceAgeMs=0}
  f.control.procedureRequired=true
  try{expect((await s.grantShare(context,{...grant,procedureEvidenceRef:'forged'})).ok).toBe(false)}finally{f.control.procedureRequired=false}
  expect(unwrap(await s.listShares(context,{id:p.id})).items).toHaveLength(0)
 })
})
describe('A09 pin and source authority',()=>{
 it.each(['photo','video','album','publication','document','file'] as const)('rechecks %s eligibility for reads and intents',async kind=>{
  const n=250+['photo','video','album','publication','document','file'].indexOf(kind)*4
  const p=await create(n)
  const pin=unwrap(await s.createPin(context,{requestId:id(n+1),placeId:p.id,kind,source:{sourceCapability:'fixture',resourceType:kind,resourceId:'fixture-'+kind},visibility:'private',sensitivity:'private'})).value
  expect(unwrap(await s.getPin(context,{id:pin.id})).id).toBe(pin.id)
  expect(unwrap(await s.resolvePinIntent(context,{id:pin.id,intent:'view'})).kind).toBe('view')
  f.control.sourceEligible=false
  try{
   expect((await s.getPin(context,{id:pin.id})).ok).toBe(false)
   expect(unwrap(await s.listPins(context,{placeId:p.id})).items.map(x=>x.id)).not.toContain(pin.id)
   expect((await s.resolvePinIntent(context,{id:pin.id,intent:'download'})).ok).toBe(false)
  }finally{f.control.sourceEligible=true}
  const revised=unwrap(await s.revisePin(context,{...command(n+2,pin),patch:{title:'Revised pin'}})).value
  expect(unwrap(await s.detachPin(context,command(n+3,revised))).outcome).toBe('committed')
  expect((await s.getPin(context,{id:pin.id})).ok).toBe(false)
 })
})
describe('A19/A20/A21 projections, receipts and lifecycle',()=>{
 it('returns only the requested projection and safe CSV',async()=>{
  const p=unwrap(await s.createPlace(context,{...makePlace(280),name:'=1+1'})).value
  const page=unwrap(await s.getProjection(context,{namePrefix:'=1+1',fields:['name']}))
  expect(page.items.find(x=>x.place.id===p.id)?.place.geometry).toBeUndefined()
  const csv=unwrap(await s.exportProjection(context,{namePrefix:'=1+1',fields:['name'],format:'csv'}))
  const body=new TextDecoder().decode(csv.body)
  expect(body).toContain('id,revision,change,name,type,quality,lifecycle,geometry,accuracy,effectiveFrom,effectiveTo,provenance')
  expect(body).not.toMatch(/(?:^|,)\s*"?=1\+1(?:,|"|$)/m)
  expect(unwrap(await s.getSummary(context,{from:'2025-01-01T00:00:00.000Z',to:'2027-01-01T00:00:00.000Z',scope:context.scope,dimensions:['type','quality','lifecycle']})).measures).toBeInstanceOf(Array)
 })
 it('returns the committed receipt during a downstream queue failure and reconciles custody',async()=>{
  f.control.queueAvailable=false
  let p
  try{p=await create(281);expect(unwrap(await s.getReceipt(context,{requestId:id(281)})).outcome).toBe('committed')}
  finally{f.control.queueAvailable=true}
  unwrap(await f.runtime.relay(context))
  expect(f.events.some(e=>e.aggregateId===p.id&&e.eventType==='location.place.created')).toBe(true)
  expect(JSON.stringify(f.events)).not.toContain('coordinates')
  expect(unwrap(await s.getStatus(context,{scope:context.scope})).components).toBeInstanceOf(Array)
 })
 it('does not use an unqualified policy decision',async()=>{
  f.control.policyAvailable=false
  try{expect((await s.createPlace(context,makePlace(282))).ok).toBe(false)}finally{f.control.policyAvailable=true}
  expect(unwrap(await s.listPlaces(context,{namePrefix:makePlace(282).name})).items).toHaveLength(0)
 })
 it('maintains native service without an optional map provider',async()=>{
  expect((await s.geocode(context,{address:{lines:['Synthetic']},locale:'en-GB'})).ok).toBe(false)
  expect((await s.reverseGeocode(context,{point:[0,0],accuracy:{method:'unknown',precision:'unknown'}})).ok).toBe(false)
  expect((await s.getMapSource(context,{bounds:[-1,-1,1,1],layer:'base',locale:'en-GB'})).ok).toBe(false)
  expect((await s.createPlace(context,makePlace(283))).ok).toBe(true)
 })
})

it('A05: a qualified reinstatement restores active lifecycle in a new revision',async()=>{
 const p=await create(290)
 const added=unwrap(await s.addEvidence(context,{...command(291,p),claim:evidence})).value
 const restricted=unwrap(await s.restrictPlace(context,{...command(292,added.place),reason:'Temporary restriction'})).value
 const active=unwrap(await s.reinstatePlace(context,{...command(293,restricted),reason:'Current evidence reviewed',evidenceIds:[added.evidence.id]})).value
 expect(active.id).toBe(p.id)
 expect(active.lifecycle).toBe('active')
 expect(active.revision).toBeGreaterThan(restricted.revision)
})

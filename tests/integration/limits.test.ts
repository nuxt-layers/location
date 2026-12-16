import { afterAll,afterEach,beforeAll,expect,it } from 'vitest'
import { databaseFixture,makePlace,unwrap,point } from '../fixtures/database.js'
import { context,id } from '../fixtures/bindings.js'
let f:Awaited<ReturnType<typeof databaseFixture>>
beforeAll(async()=>{f=await databaseFixture(60000)})
afterEach(()=>{if(f)f.advance(61000)})
afterAll(async()=>{if(f)await f.close()})
it('A33: rejects invalid bounds and resource sizes without new admissions',async()=>{
 const s=f.runtime.service
 expect((await s.listPlaces(context,{limit:101})).ok).toBe(false)
 expect((await s.querySpatial(context,{geometry:point(),predicate:'nearest',radiusMetres:100001})).ok).toBe(false)
 const input=makePlace(701)
 expect((await s.createPlace(context,{...input,name:'x'.repeat(201)})).ok).toBe(false)
 expect((await s.createPlace(context,{...input,aliases:Array.from({length:51},(_,i)=>({text:'alias'+i}))})).ok).toBe(false)
 expect((await s.createPlace(context,{...input,effectiveTo:input.effectiveFrom})).ok).toBe(false)
 expect(unwrap(await s.listPlaces(context,{namePrefix:input.name})).items).toHaveLength(0)
})
it('A24: rejects forged source change and occurrence envelopes',async()=>{
 f.control.occurrenceVerified=false
 try{
  expect((await f.runtime.dispatchTask(context,{id:id(702),task:'expiry',scope:context.scope,dueAt:f.control.now,deadline:new Date(Date.parse(f.control.now)+60000).toISOString(),attempt:1,authorityRef:'forged'})).ok).toBe(false)
 }finally{f.control.occurrenceVerified=true}
 expect((await f.runtime.receiveSourceEvent(context,{eventId:id(703),sourceCapability:'unknown-owner',resource:{sourceCapability:'unknown-owner',resourceType:'file',resourceId:'unknown'},scope:context.scope,occurredAt:f.control.now,kind:'changed',schemaVersion:1})).ok).toBe(false)
})
it('A18: hold prohibits erasure, not access restriction',async()=>{
 const s=f.runtime.service,p=unwrap(await s.createPlace(context,makePlace(704))).value
 f.control.hold=true
 try{
  const result=await s.applyDisposition(context,{requestId:id(705),instructionRef:'fixture-hold',records:[{id:p.id,revision:p.revision}]})
  if(result.ok)expect(result.value.value.items.every(i=>i.outcome!=='erased')).toBe(true)
  else expect(result.error.outcome).not.toBe('committed')
  expect(unwrap(await s.restrictPlace(context,{requestId:id(706),id:p.id,expectedRevision:p.revision,reason:'Restrict held place'})).value.lifecycle).toBe('restricted')
 }finally{f.control.hold=false}
})

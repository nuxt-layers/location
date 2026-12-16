import { afterAll,afterEach,beforeAll,expect,it } from 'vitest'
import { databaseFixture,makePlace,unwrap,command,point } from '../fixtures/database.js'
import { context,id,taskContext } from '../fixtures/bindings.js'
import type { Candidate,MapSource,LocationBindings } from '@nuxt-layers/location'
let f:Awaited<ReturnType<typeof databaseFixture>>
beforeAll(async()=>{f=await databaseFixture(100000)})
afterEach(()=>{if(f)f.advance(61000)})
afterAll(async()=>{if(f)await f.close()})
it('A17: identical concurrent requests commit exactly once',async()=>{
 const input=makePlace(901)
 const results=await Promise.all([f.runtime.service.createPlace(context,input),f.runtime.service.createPlace(context,input)])
 const a=unwrap(results[0]),b=unwrap(results[1])
 expect(a.value.id).toBe(b.value.id)
 expect(a.receipt.references).toEqual(b.receipt.references)
 expect(unwrap(await f.runtime.service.listPlaces(context,{namePrefix:input.name})).items).toHaveLength(1)
})
it('A08/A21: outbox custody is distinct from durable command receipt',async()=>{
 const input=makePlace(902)
 f.control.queueAvailable=false
 let place
 try{
  place=unwrap(await f.runtime.service.createPlace(context,input)).value
  expect(unwrap(await f.runtime.service.getReceipt(context,{requestId:input.requestId})).outcome).toBe('committed')
  await f.runtime.relay(taskContext)
  expect(f.events.some(e=>e.aggregateId===place.id)).toBe(false)
 }finally{f.control.queueAvailable=true}
 unwrap(await f.runtime.relay(taskContext))
 const delivered=f.events.filter(e=>e.aggregateId===place.id&&e.eventType==='location.place.created')
 expect(delivered).toHaveLength(1)
 unwrap(await f.runtime.relay(taskContext))
 expect(f.events.filter(e=>e.eventId===delivered[0].eventId)).toHaveLength(1)
})
it('A10/A20: storage loss refuses affected exchange admission without losing native records',async()=>{
 f.control.storageAvailable=false
 try{
  const res=await f.runtime.service.stageImport(context,{requestId:id(903),format:'GeoJSON',byteLength:1,checksum:'0'.repeat(64),mapping:{sourceCrs:'EPSG:4326',fields:{name:'name'},source:{owner:'fixture',namespace:'failure'},rights:{licence:'CC0-1.0',attribution:'Fixture',restrictions:[]}}})
  expect(res.ok).toBe(false)
  expect((await f.runtime.service.createPlace(context,makePlace(904))).ok).toBe(true)
 }finally{f.control.storageAvailable=true}
})
it('A20: maintenance admission does not itself claim successful task execution',async()=>{
 const job=unwrap(await f.runtime.service.reconcile(context,{requestId:id(905),scope:context.scope,kind:'quality'})).value
 expect(job.kind).toBe('maintenance')
 expect(['queued','running']).toContain(job.state)
})

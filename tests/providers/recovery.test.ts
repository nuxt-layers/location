import { afterAll,beforeAll,expect,it } from 'vitest'
import { randomUUID } from 'node:crypto'
import { root } from '../fixtures/candidate.js'
import { realFixture,type ProviderFixture } from '../fixtures/real-providers.js'
import { unwrap } from '../fixtures/database.js'
import type { LocationRuntime,LocationBindings,TrustedContext,VersionRef } from '@nuxt-layers/location'
interface RecoveryFixture extends ProviderFixture {
 // Implement these test-only orchestration functions using the actual approved
 // Infrastructure backup/restore procedure. Do not emulate restored state.
 backup():Promise<{reference:string;completedAt:string}>
 restore(reference:string):Promise<{bindings:LocationBindings;context:TrustedContext}>
 qualifyErasure(record:VersionRef):Promise<string>
}
let f:RecoveryFixture,runtime:LocationRuntime
beforeAll(async()=>{
 if(process.env.LOCATION_TEST_RECOVERY!=='yes')throw new Error('Explicit destructive disposable recovery opt-in required')
 f=await realFixture<RecoveryFixture>('LOCATION_TEST_RECOVERY_MODULE')
 runtime=await (await root()).composeLocation(f.bindings,{http:false,presentation:false})
 unwrap(await runtime.initialise())
},120000)
afterAll(async()=>{try{if(runtime)await runtime.shutdown()}finally{if(f)await f.cleanup()}},120000)
it('A27/A32: backup recovery preserves committed identities and does not resurrect erased data',async()=>{
 const c=f.context,now=f.bindings.clock.now()
 const create=async()=>unwrap(await runtime.service.createPlace(c,{requestId:randomUUID(),name:'Synthetic recovery '+randomUUID(),aliases:[],type:'site',geometry:{kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0]},accuracy:{method:'unknown',precision:'unknown'},effectiveFrom:now,sensitivity:'private'})).value
 const keep=await create(),erase=await create()
 const backup=await f.backup()
 const instructionRef=await f.qualifyErasure({id:erase.id,revision:erase.revision})
 const erased=unwrap(await runtime.service.applyDisposition(c,{requestId:randomUUID(),instructionRef,records:[{id:erase.id,revision:erase.revision}]})).value
 expect(erased.items).toContainEqual(expect.objectContaining({id:erase.id,outcome:'erased'}))
 unwrap(await runtime.shutdown())
 const incident=Date.parse(f.bindings.clock.now())
 expect(incident-Date.parse(backup.completedAt)).toBeLessThanOrEqual(24*60*60*1000)
 const start=performance.now(),restored=await f.restore(backup.reference)
 runtime=await (await root()).composeLocation(restored.bindings,{http:false,presentation:false})
 unwrap(await runtime.initialise())
 expect(unwrap(await runtime.service.getPlace(restored.context,{id:keep.id}))).toMatchObject({id:keep.id,revision:keep.revision})
 expect((await runtime.service.getPlace(restored.context,{id:erase.id})).ok).toBe(false)
 expect(performance.now()-start).toBeLessThanOrEqual(4*60*60*1000)
},5*60*60*1000)

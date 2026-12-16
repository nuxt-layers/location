import { performance } from 'node:perf_hooks'
import { randomUUID } from 'node:crypto'
import { afterAll,beforeAll,expect,it } from 'vitest'
import { root } from '../fixtures/candidate.js'
import { realFixture,waitForJob,type ReferenceFixture } from '../fixtures/real-providers.js'
import { unwrap,point } from '../fixtures/database.js'
import type { LocationRuntime } from '@nuxt-layers/location'
let f:ReferenceFixture,runtime:LocationRuntime
beforeAll(async()=>{
 if(process.env.LOCATION_TEST_REFERENCE!=='yes')throw new Error('Reference workload opt-in required')
 f=await realFixture<ReferenceFixture>('LOCATION_TEST_REFERENCE_MODULE')
 runtime=await (await root()).composeLocation(f.bindings,{http:false,presentation:false})
 expect(unwrap(await runtime.initialise()).state).toBe('ready')
},120000)
afterAll(async()=>{try{if(runtime)await runtime.shutdown()}finally{if(f)await f.cleanup()}},120000)
const p95=(xs:number[])=>xs.slice().sort((a,b)=>a-b)[Math.ceil(xs.length*.95)-1]
it('A32: 100k places, 250k pins, ten scopes and fifty concurrent requests',async()=>{
 expect(f.inventory.reduce((n,x)=>n+x.activePlaces,0)).toBeGreaterThanOrEqual(100000)
 expect(f.inventory.reduce((n,x)=>n+x.pins,0)).toBeGreaterThanOrEqual(250000)
 expect(new Set(f.inventory.map(x=>JSON.stringify(x.scope))).size).toBeGreaterThanOrEqual(10)
 expect(new Set(f.subjects.map(x=>x.context.caller.subjectId)).size).toBeGreaterThanOrEqual(50)
 const s=runtime.service,subjects=f.subjects.slice(0,50)
 expect(new Set(subjects.map(x=>JSON.stringify(x.context.scope))).size).toBeGreaterThanOrEqual(10)
 const samples={get:[] as number[],search:[] as number[],spatial:[] as number[],write:[] as number[],admission:[] as number[]}
 const timed=async<T>(values:number[],fn:()=>Promise<T>)=>{const start=performance.now(),result=await fn();values.push(performance.now()-start);return result}
 await Promise.all(subjects.map(async x=>{
  expect(unwrap(await timed(samples.get,()=>s.getPlace(x.context,{id:x.place.id}))).id).toBe(x.place.id)
 }))
 const start=performance.now()
 // 20 requests per second for 15 minutes. Scheduled pacing belongs only to
 // the workload measurement; each request is independently qualified.
 for(let tick=0;tick<900;tick++){
  const jobs=Array.from({length:20},(_,i)=>{const index=tick*20+i,x=subjects[index%subjects.length];return (async()=>{
   switch(index%4){
    case 0:expect(unwrap(await timed(samples.get,()=>s.getPlace(x.context,{id:x.place.id}))).id).toBe(x.place.id);break
    case 1:unwrap(await timed(samples.search,()=>s.listPlaces(x.context,{namePrefix:x.name,limit:10})));break
    case 2:unwrap(await timed(samples.spatial,()=>s.querySpatial(x.context,{geometry:point(),predicate:'nearest',radiusMetres:100,limit:10})));break
    case 3:{
     const requestId=randomUUID()
     const written=unwrap(await timed(samples.write,()=>s.createPlace(x.context,{requestId,name:'Synthetic load '+requestId,aliases:[],type:'site',geometry:point(),accuracy:{method:'unknown',precision:'unknown'},effectiveFrom:f.bindings.clock.now(),sensitivity:'private'})))
     expect(written.receipt.outcome).toBe('committed')
    }
   }
  })()})
  await Promise.all(jobs)
  const remaining=start+(tick+1)*1000-performance.now()
  if(remaining>0)await new Promise<void>(resolve=>setTimeout(resolve,remaining))
 }
 const elapsed=performance.now()-start
 expect(elapsed).toBeLessThanOrEqual(900000+1000)
 expect(p95(samples.get)).toBeLessThanOrEqual(500)
 expect(p95(samples.search)).toBeLessThanOrEqual(500)
 expect(p95(samples.spatial)).toBeLessThanOrEqual(1000)
 expect(p95(samples.write)).toBeLessThanOrEqual(1000)
},1200000)

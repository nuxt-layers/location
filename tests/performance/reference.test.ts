import { performance } from 'node:perf_hooks'
import { afterAll,beforeAll,expect,it } from 'vitest'
import { databaseFixture,unwrap,makePlace,point } from '../fixtures/database.js'
import { context } from '../fixtures/bindings.js'
// Explicitly selected, owner-authorised reference fixture; no default benchmark execution.
let f:Awaited<ReturnType<typeof databaseFixture>>
beforeAll(async()=>{
 if(process.env.LOCATION_TEST_REFERENCE!=='yes')throw new Error('Reference workload opt-in required')
 f=await databaseFixture(70000)
})
afterAll(async()=>{if(f)await f.close()})
const percentile=(xs:number[],p:number)=>xs.slice().sort((a,b)=>a-b)[Math.ceil(xs.length*p)-1]
it('A32: measures native reads under reference workload',async()=>{
 const s=f.runtime.service
 // Fixture must be populated via public commands beforehand, not private SQL.
 const summary=unwrap(await s.getSummary(context,{scope:context.scope,from:'2025-01-01T00:00:00.000Z',to:'2027-01-01T00:00:00.000Z',dimensions:['lifecycle']}))
 expect(summary.measures.find(m=>m.dimension==='lifecycle'&&m.key==='active')?.count).toBeGreaterThanOrEqual(100000)
 const sample=unwrap(await s.listPlaces(context,{limit:50})).items
 expect(sample).toHaveLength(50)
 const get:number[]=[],search:number[]=[],spatial:number[]=[]
 const timed=async<T>(samples:number[],fn:()=>Promise<T>)=>{const start=performance.now();const result=await fn();samples.push(performance.now()-start);return result}
 for(let batch=0;batch<20;batch++)await Promise.all(sample.map(async place=>{
  unwrap(await timed(get,()=>s.getPlace(context,{id:place.id})))
  unwrap(await timed(search,()=>s.listPlaces(context,{namePrefix:place.name,limit:10})))
  unwrap(await timed(spatial,()=>s.querySpatial(context,{geometry:point(),predicate:'nearest',radiusMetres:100,limit:10})))
 }))
 expect(percentile(get,.95)).toBeLessThanOrEqual(500)
 expect(percentile(search,.95)).toBeLessThanOrEqual(500)
 expect(percentile(spatial,.95)).toBeLessThanOrEqual(1000)
})

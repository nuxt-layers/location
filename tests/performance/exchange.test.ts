import { afterAll,beforeAll,expect,it } from 'vitest'
import { createHash,randomUUID } from 'node:crypto'
import { root } from '../fixtures/candidate.js'
import { realFixture,waitForJob,type ReferenceFixture } from '../fixtures/real-providers.js'
import { unwrap } from '../fixtures/database.js'
import type { LocationRuntime } from '@nuxt-layers/location'
let f:ReferenceFixture,runtime:LocationRuntime
beforeAll(async()=>{
 if(process.env.LOCATION_TEST_REFERENCE!=='yes')throw new Error('Reference workload opt-in required')
 f=await realFixture<ReferenceFixture>('LOCATION_TEST_REFERENCE_MODULE')
 runtime=await (await root()).composeLocation(f.bindings,{http:false,presentation:false})
 unwrap(await runtime.initialise())
},120000)
afterAll(async()=>{try{if(runtime)await runtime.shutdown()}finally{if(f)await f.cleanup()}},120000)
it('A32: 10000-point import meets admission and execution targets without starving reads',async()=>{
 const s=runtime.service,c=f.context,namespace=randomUUID()
 const features=Array.from({length:10000},(_,i)=>({type:'Feature',properties:{name:'Load fixture '+namespace+' '+i,type:'site',key:String(i)},geometry:{type:'Point',coordinates:[-10+(i%100)*.001,45+Math.floor(i/100)*.001]}}))
 const bytes=new TextEncoder().encode(JSON.stringify({type:'FeatureCollection',features}))
 const admitted=unwrap(await s.stageImport(c,{requestId:randomUUID(),format:'GeoJSON',byteLength:bytes.length,checksum:createHash('sha256').update(bytes).digest('hex'),mapping:{sourceCrs:'EPSG:4326',fields:{name:'name',type:'type'},externalIdField:'key',source:{owner:'fixture',namespace},rights:{licence:'CC0-1.0',attribution:'Synthetic reference load',restrictions:[]}}})).value
 expect(admitted.upload).toBeDefined();expect(admitted.stagedReceipt).toBeDefined()
 const upload=admitted.upload!
 expect((await fetch(upload.url,{method:upload.method,headers:upload.headers,body:Buffer.from(bytes),signal:AbortSignal.timeout(60000),redirect:'error'})).ok).toBe(true)
 let claimed=unwrap(await s.claimImport(c,{requestId:randomUUID(),id:admitted.value.id,expectedRevision:admitted.value.revision,byteReceipt:admitted.stagedReceipt!})).value
 const assessmentDeadline=performance.now()+600000
 while(claimed.assessmentState==='pending'&&performance.now()<assessmentDeadline){
  await new Promise<void>(resolve=>setTimeout(resolve,2000))
  claimed=unwrap(await s.getJob(c,{id:claimed.id}))
 }
 expect(claimed.assessmentState).toBe('eligible')
 const preview=unwrap(await s.previewImport(c,{requestId:randomUUID(),id:claimed.id,expectedRevision:claimed.revision})).value
 expect(preview.valid).toBe(10000)
 const keys:string[]=[]
 let cursor:string|undefined
 do{
  const page=unwrap(await s.listJobItems(c,{id:claimed.id,outcomes:['valid'],limit:100,cursor}))
  keys.push(...page.items.map(i=>i.key));cursor=page.nextCursor
  if(cursor)await new Promise<void>(resolve=>setTimeout(resolve,1100))
 }while(cursor)
 expect(new Set(keys).size).toBe(10000)
 const start=performance.now()
 const queued=unwrap(await s.commitImport(c,{requestId:randomUUID(),id:preview.job.id,expectedRevision:preview.job.revision,selectedKeys:keys})).value
 expect(performance.now()-start).toBeLessThanOrEqual(1000)
 let completed=false
 const readSamples:number[]=[]
 const observer=f.subjects.find(x=>x.context.caller.subjectId!==c.caller.subjectId)!
 expect(observer).toBeDefined()
 const reading=(async()=>{
  while(!completed){
   const t=performance.now()
   expect(unwrap(await s.getPlace(observer.context,{id:observer.place.id})).id).toBe(observer.place.id)
   readSamples.push(performance.now()-t)
   await new Promise<void>(resolve=>setTimeout(resolve,2000))
  }
 })()
 try{
  const job=await waitForJob(runtime,c,queued.id,600000)
  expect(job.state).toBe('completed');expect(job.committed).toBe(10000)
  expect(performance.now()-start).toBeLessThanOrEqual(600000)
 }finally{completed=true;await reading}
 expect(readSamples.length).toBeGreaterThan(0)
 readSamples.sort((a,b)=>a-b)
 expect(readSamples[Math.ceil(readSamples.length*.95)-1]).toBeLessThanOrEqual(500)
},2400000)

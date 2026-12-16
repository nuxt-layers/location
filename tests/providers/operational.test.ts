import { beforeAll,afterAll,expect,it } from 'vitest'
import { createHash,randomUUID } from 'node:crypto'
import { root } from '../fixtures/candidate.js'
import { realFixture,waitForJob,type ProviderFixture } from '../fixtures/real-providers.js'
import { unwrap } from '../fixtures/database.js'
import type { LocationRuntime } from '@nuxt-layers/location'
let f:ProviderFixture,runtime:LocationRuntime
beforeAll(async()=>{
 f=await realFixture<ProviderFixture>('LOCATION_TEST_PROVIDER_MODULE')
 runtime=await (await root()).composeLocation(f.bindings,{http:false,presentation:false})
 expect(unwrap(await runtime.initialise()).state).toBe('ready')
},120000)
afterAll(async()=>{try{if(runtime)await runtime.shutdown()}finally{if(f)await f.cleanup()}},120000)
it('G3: native register and both staged exchange formats via real mandatory providers',async()=>{
 const s=runtime.service,c=f.context,uuid=randomUUID(),name='Synthetic operational '+uuid
 const now=f.bindings.clock.now()
 const p=unwrap(await s.createPlace(c,{requestId:uuid,name,aliases:[],type:'site',geometry:{kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0]},accuracy:{method:'unknown',precision:'unknown'},effectiveFrom:now,sensitivity:'private'})).value
 expect(unwrap(await s.getPlace(c,{id:p.id})).id).toBe(p.id)
 for(const format of ['GeoJSON','GeoPackage'] as const){
  const job=unwrap(await s.requestExport(c,{requestId:randomUUID(),scope:c.scope,filter:{namePrefix:name},format,fields:['name','type','geometry','accuracy'],crs:'EPSG:4326'})).value
  expect((await waitForJob(runtime,c,job.id,600000)).state).toBe('completed')
  const intent=unwrap(await s.downloadExport(c,{id:job.id}))
  expect(intent.deliveryRef).toBeTruthy()
  const delivered=unwrap(await s.redeemDelivery(c,{deliveryRef:intent.deliveryRef!}))
  const bytes=new Uint8Array(await new Response(delivered.body).arrayBuffer())
  expect(bytes.length).toBe(delivered.byteLength)
  const admission=unwrap(await s.stageImport(c,{requestId:randomUUID(),format,byteLength:bytes.length,checksum:createHash('sha256').update(bytes).digest('hex'),mapping:{sourceCrs:'EPSG:4326',fields:{name:'name',type:'type'},source:{owner:'fixture',namespace:uuid},rights:{licence:'CC0-1.0',attribution:'Synthetic fixture',restrictions:[]}}})).value
  expect(admission.upload).toBeDefined()
  expect(admission.stagedReceipt).toBeDefined()
  const upload=admission.upload!
  expect(upload.method).toBe('PUT')
  const transfer=await fetch(upload.url,{method:upload.method,headers:upload.headers,body:Buffer.from(bytes),signal:AbortSignal.timeout(60000),redirect:'error'})
  expect(transfer.ok).toBe(true)
  const claimed=unwrap(await s.claimImport(c,{requestId:randomUUID(),id:admission.value.id,expectedRevision:admission.value.revision,byteReceipt:admission.stagedReceipt!})).value
  expect(claimed.custody).toBe('confirmed')
  // Current Content Security qualification may be asynchronous; use the public
  // job state to observe it rather than bypassing assessment.
  const end=performance.now()+600000
  let ready=claimed
  while(ready.assessmentState==='pending'&&performance.now()<end){
   await new Promise<void>(resolve=>setTimeout(resolve,2000))
   ready=unwrap(await s.getJob(c,{id:claimed.id}))
  }
  expect(ready.assessmentState).toBe('eligible')
  const preview=unwrap(await s.previewImport(c,{requestId:randomUUID(),id:ready.id,expectedRevision:ready.revision})).value
  expect(preview.valid+preview.duplicates).toBeGreaterThan(0)
  expect(preview.invalid).toBe(0)
 }
},1800000)

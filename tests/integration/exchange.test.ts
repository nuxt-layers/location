import { independentGeoPackage,inspectGeoPackage } from '../fixtures/geopackage.js'
import { createHash } from 'node:crypto'
import { afterAll,afterEach,beforeAll,describe,expect,it } from 'vitest'
import { databaseFixture,unwrap,makePlace,command,dispatch } from '../fixtures/database.js'
import { context,id } from '../fixtures/bindings.js'
import type { LocationService, ImportMapping } from '@nuxt-layers/location'
let f:Awaited<ReturnType<typeof databaseFixture>>,s:LocationService
beforeAll(async()=>{f=await databaseFixture(30000);s=f.runtime.service})
afterAll(async()=>{if(f)await f.close()})
afterEach(()=>{if(f)f.advance(61000)})
const digest=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex')
const mapping:ImportMapping={sourceCrs:'EPSG:4326',fields:{name:'name',type:'type'},externalIdField:'key',source:{owner:'fixture',namespace:'exchange'},rights:{licence:'CC0-1.0',attribution:'Synthetic fixture',restrictions:[]}}
const data=new TextEncoder().encode(JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{name:'Exchange synthetic 301',type:'site',key:'a'},geometry:{type:'Point',coordinates:[0,0]}},{type:'Feature',properties:{name:'Exchange invalid 301',type:'site',key:'b'},geometry:{type:'Point',coordinates:[200,0]}}]}))
describe('A10 annotation custody',()=>{
 it('requires positive current assessment and claims only matching bytes',async()=>{
  const p=unwrap(await s.createPlace(context,makePlace(301))).value
  const pin=unwrap(await s.createPin(context,{requestId:id(302),placeId:p.id,kind:'annotation',visibility:'private',sensitivity:'private'})).value
  const payload=new TextEncoder().encode('synthetic attachment')
  const declaration={filename:'fixture.txt',mediaType:'text/plain',byteLength:payload.length,checksum:digest(payload)}
  const admission=unwrap(await s.beginAttachment(context,{...command(303,pin),...declaration})).value
  expect(admission.value.state).toBe('pending')
  expect(admission.stagedReceipt).toBeDefined()
  f.stageBytes(admission.stagedReceipt!,payload)
  f.control.assessment='pending'
  try{
   const claimed=unwrap(await s.claimAttachment(context,{...command(304,admission.value),byteReceipt:admission.stagedReceipt!})).value
   expect(claimed.state).not.toBe('available')
   expect((await s.getAttachmentIntent(context,{id:claimed.id,intent:'download'})).ok).toBe(false)
  }finally{f.control.assessment='eligible'}
  // Positive eligibility is rechecked at disclosure; the previously denied intent must not become a bearer URL.
  expect(unwrap(await s.listAttachments(context,{id:pin.id})).items.every(a=>a.pinId===pin.id||a.pinId===undefined)).toBe(true)
 })
})
describe('A11/A13 import custody and partial jobs',()=>{
 it('stages, validates, commits only valid selected features and preserves item identity',async()=>{
  const admission=unwrap(await s.stageImport(context,{requestId:id(310),format:'GeoJSON',byteLength:data.length,checksum:digest(data),mapping})).value
  expect(admission.stagedReceipt).toBeDefined()
  f.stageBytes(admission.stagedReceipt!,data)
  const claimed=unwrap(await s.claimImport(context,{...command(311,admission.value),byteReceipt:admission.stagedReceipt!})).value
  const preview=unwrap(await s.previewImport(context,command(312,claimed))).value
  expect(preview.valid).toBe(1)
  expect(preview.invalid).toBe(1)
  expect(unwrap(await s.listPlaces(context,{namePrefix:'Exchange synthetic 301'})).items).toHaveLength(0)
  const keys=preview.items.items.filter(i=>i.outcome==='valid').map(i=>i.key)
  const queued=unwrap(await s.commitImport(context,{...command(313,preview.job),selectedKeys:keys})).value
  expect(queued.state).toBe('queued')
  unwrap(await dispatch(f.runtime,queued.id,314))
  const finished=unwrap(await s.getJob(context,{id:queued.id}))
  expect(finished.committed).toBe(1)
  const items=unwrap(await s.listJobItems(context,{id:queued.id}))
  expect(items.items.filter(i=>i.outcome==='committed')).toHaveLength(1)
  unwrap(await dispatch(f.runtime,queued.id,314))
  expect(unwrap(await s.listPlaces(context,{namePrefix:'Exchange synthetic 301'})).items).toHaveLength(1)
 })
 it('rejects an unsupported format without admitting a job',async()=>{
  expect((await s.stageImport(context,{requestId:id(315),format:'unsupported' as never,byteLength:data.length,checksum:digest(data),mapping})).ok).toBe(false)
 })
 it('does not execute an unverified occurrence',async()=>{
  f.control.occurrenceVerified=false
  try{expect((await dispatch(f.runtime,id(316),317)).ok).toBe(false)}finally{f.control.occurrenceVerified=true}
 })
})
describe('A12 export and live redemption',()=>{
 it.each(['GeoJSON','GeoPackage'] as const)('exports %s privately and rechecks authority at redemption',async format=>{
  const n=format==='GeoJSON'?320:330
  const p=unwrap(await s.createPlace(context,makePlace(n))).value
  const queued=unwrap(await s.requestExport(context,{requestId:id(n+1),scope:context.scope,filter:{namePrefix:p.name},format,fields:['name','geometry','type'],crs:'EPSG:4326'})).value
  unwrap(await dispatch(f.runtime,queued.id,n+2))
  const job=unwrap(await s.getJob(context,{id:queued.id}))
  expect(job.state).toBe('completed')
  const intent=unwrap(await s.downloadExport(context,{id:job.id}))
  expect(intent.deliveryRef).toBeDefined()
  f.control.allowed=false
  try{expect((await s.redeemDelivery(context,{deliveryRef:intent.deliveryRef!})).ok).toBe(false)}
  finally{f.control.allowed=true}
  const delivery=unwrap(await s.redeemDelivery(context,{deliveryRef:intent.deliveryRef!}))
  const bytes=new Uint8Array(await new Response(delivery.body).arrayBuffer())
  expect(bytes.length).toBe(delivery.byteLength)
  if(format==='GeoJSON')expect(JSON.parse(new TextDecoder().decode(bytes)).type).toBe('FeatureCollection')
  else {const metadata=await inspectGeoPackage(bytes);expect(metadata.applicationId).toBe(1196444487);expect(metadata.contents.length).toBeGreaterThan(0);expect(metadata.geometry.length).toBeGreaterThan(0)}
 })
})

it('A14: imports independently generated standards-based GeoPackage data',async()=>{
 const bytes=await independentGeoPackage()
 const admission=unwrap(await s.stageImport(context,{requestId:id(340),format:'GeoPackage',byteLength:bytes.length,checksum:digest(bytes),mapping:{...mapping,externalIdField:'source_key'}})).value
 expect(admission.stagedReceipt).toBeDefined()
 f.stageBytes(admission.stagedReceipt!,bytes)
 const claimed=unwrap(await s.claimImport(context,{...command(341,admission.value),byteReceipt:admission.stagedReceipt!})).value
 const preview=unwrap(await s.previewImport(context,command(342,claimed))).value
 expect(preview.valid).toBe(1)
 expect(preview.invalid).toBe(0)
 const keys=preview.items.items.filter(i=>i.outcome==='valid').map(i=>i.key)
 const queued=unwrap(await s.commitImport(context,{...command(343,preview.job),selectedKeys:keys})).value
 unwrap(await dispatch(f.runtime,queued.id,344))
 const places=unwrap(await s.listPlaces(context,{namePrefix:'Independent GeoPackage fixture'}))
 expect(places.items).toHaveLength(1)
 expect(places.items[0].geometry).toMatchObject({kind:'Point',coordinates:[1,2]})
})
it('A13: cancellation prevents execution of an admitted but unstarted export',async()=>{
 const queued=unwrap(await s.requestExport(context,{requestId:id(350),scope:context.scope,filter:{},format:'GeoJSON',fields:['name'],crs:'EPSG:4326'})).value
 const cancelled=unwrap(await s.cancelJob(context,command(351,queued))).value
 expect(cancelled.cancellationRequested||cancelled.state==='cancelled').toBe(true)
 await dispatch(f.runtime,queued.id,352)
 const current=unwrap(await s.getJob(context,{id:queued.id}))
 expect(current.state).toBe('cancelled')
 expect((await s.downloadExport(context,{id:queued.id})).ok).toBe(false)
})
it('A10: positive assessed annotation can be detached without claiming unconfirmed byte deletion',async()=>{
 const p=unwrap(await s.createPlace(context,makePlace(360))).value
 const pin=unwrap(await s.createPin(context,{requestId:id(361),placeId:p.id,kind:'annotation',visibility:'private',sensitivity:'private'})).value
 const payload=new TextEncoder().encode('synthetic annotation')
 const admission=unwrap(await s.beginAttachment(context,{...command(362,pin),filename:'annotation.txt',mediaType:'text/plain',byteLength:payload.length,checksum:digest(payload)})).value
 f.stageBytes(admission.stagedReceipt!,payload)
 const claimed=unwrap(await s.claimAttachment(context,{...command(363,admission.value),byteReceipt:admission.stagedReceipt!})).value
 expect(claimed.state).toBe('available')
 const intent=unwrap(await s.getAttachmentIntent(context,{id:claimed.id,intent:'download'}))
 expect(intent.deliveryRef).toBeDefined()
 const detached=unwrap(await s.detachAttachment(context,command(364,claimed))).value
 expect(['detached','deletion-pending','deleted']).toContain(detached.state)
 expect((await s.redeemDelivery(context,{deliveryRef:intent.deliveryRef!})).ok).toBe(false)
})

it('A10/A11: mismatched bytes cannot become an available attachment or validated import',async()=>{
 const p=unwrap(await s.createPlace(context,makePlace(370))).value
 const pin=unwrap(await s.createPin(context,{requestId:id(371),placeId:p.id,kind:'annotation',visibility:'private',sensitivity:'private'})).value
 const declared=new TextEncoder().encode('declared bytes')
 const actual=new TextEncoder().encode('different data')
 const admission=unwrap(await s.beginAttachment(context,{...command(372,pin),filename:'fixture.txt',mediaType:'text/plain',byteLength:declared.length,checksum:digest(declared)})).value
 f.stageBytes(admission.stagedReceipt!,actual)
 const result=await s.claimAttachment(context,{...command(373,admission.value),byteReceipt:admission.stagedReceipt!})
 if(result.ok)expect(result.value.value.state).not.toBe('available')
 expect((await s.getAttachmentIntent(context,{id:admission.value.id,intent:'download'})).ok).toBe(false)
 const job=unwrap(await s.stageImport(context,{requestId:id(374),format:'GeoJSON',byteLength:data.length,checksum:digest(data),mapping})).value
 f.stageBytes(job.stagedReceipt!,actual)
 const claim=await s.claimImport(context,{...command(375,job.value),byteReceipt:job.stagedReceipt!})
 if(claim.ok)expect(claim.value.value.custody).not.toBe('confirmed')
 expect((await s.previewImport(context,command(376,job.value))).ok).toBe(false)
})
it('A13: completed or cancelled work cannot be retried as new committed work',async()=>{
 const queued=unwrap(await s.requestExport(context,{requestId:id(380),scope:context.scope,filter:{},format:'GeoJSON',fields:['name'],crs:'EPSG:4326'})).value
 const cancelled=unwrap(await s.cancelJob(context,command(381,queued))).value
 const retry=await s.retryJob(context,{...command(382,cancelled),keys:['nonexistent-item']})
 expect(retry.ok).toBe(false)
 expect(unwrap(await s.getJob(context,{id:queued.id})).committed).toBe(0)
})

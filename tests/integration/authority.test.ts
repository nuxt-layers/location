import { afterAll,beforeAll,expect,it,describe } from 'vitest'
import { databaseFixture,unwrap,makePlace,command,point } from '../fixtures/database.js'
import { context,id } from '../fixtures/bindings.js'
import type { LocationService, EvidenceClaim, ImportMapping } from '@nuxt-layers/location'
let f:Awaited<ReturnType<typeof databaseFixture>>
beforeAll(async()=>{f=await databaseFixture(40000)})
afterAll(async()=>{if(f)await f.close()})
const rights={licence:'CC0-1.0',attribution:'Fixture',restrictions:[]}
const accuracy={method:'unknown',precision:'unknown'} as const
const evidence:EvidenceClaim={sourceRef:{owner:'fixture',namespace:'authority'},method:'manual',claimedGeometry:point(),accuracy,rights}
const mapping:ImportMapping={sourceCrs:'EPSG:4326',fields:{name:'name'},source:{owner:'fixture',namespace:'authority'},rights}
type Cases={ [K in keyof LocationService]: Parameters<LocationService[K]>[1] }
describe('U01 / A24: every service operation rejects untrusted standing',()=>{
 it('does not disclose or commit through any typed operation',async()=>{
  const service=f.runtime.service
  const place=unwrap(await service.createPlace(context,makePlace(401))).value
  const existing=command(402,place), read={id:place.id}, receipt={requestId:id(402)}
  const cases:Cases={
   createPlace:makePlace(403),copyPlace:{...receipt,id:place.id,revision:place.revision,destination:context.scope,projection:{},reason:'Fixture'},
   getPlace:read,listPlaces:{},querySpatial:{geometry:point(),predicate:'nearest'},
   revisePlace:{...existing,patch:{name:'Forbidden'}},addEvidence:{...existing,claim:evidence},
   withdrawEvidence:{...existing,evidenceId:id(404),evidenceRevision:1,reason:'Fixture'},listEvidence:read,
   verifyPlace:{...existing,evidenceIds:[id(404)],outcome:'verified',rationale:'Fixture'},
   restrictPlace:{...existing,reason:'Fixture'},reinstatePlace:{...existing,reason:'Fixture',evidenceIds:[id(404)]},retirePlace:{...existing,reason:'Fixture'},
   mergePlace:{...existing,targetId:id(405),targetRevision:1,reason:'Fixture'},correctMerge:{...existing,targetRevision:1,reason:'Fixture'},
   listHistory:read,putRelation:{...existing,toPlaceId:id(405),kind:'related',effectiveFrom:'2026-01-01T00:00:00.000Z'},withdrawRelation:existing,listRelations:read,
   grantShare:{...existing,audience:{kind:'public'},permittedFields:['name']},listShares:read,revokeShare:existing,
   createPin:{...receipt,placeId:place.id,kind:'annotation',visibility:'private',sensitivity:'private'},revisePin:{...existing,patch:{title:'Forbidden'}},getPin:read,listPins:{},detachPin:existing,
   resolvePinIntent:{...read,intent:'view'},beginAttachment:{...existing,filename:'fixture.txt',mediaType:'text/plain',byteLength:1,checksum:'0'.repeat(64)},
   claimAttachment:{...existing,byteReceipt:'fixture'},listAttachments:read,getAttachmentIntent:{...read,intent:'download'},detachAttachment:existing,
   geocode:{address:{lines:['Fixture']},locale:'en-GB'},reverseGeocode:{point:[0,0],accuracy},getMapSource:{bounds:[-1,-1,1,1],layer:'base',locale:'en-GB'},
   stageImport:{...receipt,format:'GeoJSON',byteLength:1,checksum:'0'.repeat(64),mapping},claimImport:{...existing,byteReceipt:'fixture'},previewImport:existing,commitImport:{...existing,selectedKeys:['fixture']},
   requestExport:{...receipt,scope:context.scope,filter:{},format:'GeoJSON',fields:['name'],crs:'EPSG:4326'},getJob:read,listJobItems:read,cancelJob:existing,retryJob:{...existing,keys:['fixture']},
   downloadExport:read,redeemDelivery:{deliveryRef:'fixture'},getProjection:{},exportProjection:{format:'csv'},getSummary:{from:'2025-01-01T00:00:00.000Z',to:'2027-01-01T00:00:00.000Z',scope:context.scope,dimensions:['type']},
   getReceipt:receipt,applyDisposition:{...receipt,instructionRef:'fixture',records:[{id:place.id,revision:place.revision}]},getStatus:{scope:context.scope},reconcile:{...receipt,scope:context.scope,kind:'expiry'}
  }
  f.control.standing=false
  try {
   for(const name of Object.keys(cases) as (keyof Cases)[]){
    // The mapped type above checks each individual operation/input pair.
    const invoke=service[name].bind(service) as (c:typeof context,i:Cases[keyof Cases])=>Promise<{ok:boolean}>
    expect((await invoke(context,cases[name])).ok,name).toBe(false)
   }
  }finally{f.control.standing=true}
  expect(unwrap(await service.getPlace(context,read)).revision).toBe(place.revision)
  expect(unwrap(await service.listPlaces(context,{namePrefix:makePlace(403).name})).items).toHaveLength(0)
 })
})

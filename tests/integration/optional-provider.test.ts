import { afterAll,afterEach,beforeAll,expect,it } from 'vitest'
import { databaseFixture,makePlace,unwrap,point,command } from '../fixtures/database.js'
import { context,id } from '../fixtures/bindings.js'
import type { Candidate,ProviderResult,MapSource,LocationBindings } from '@nuxt-layers/location'
const ok=<T>(value:T):ProviderResult<T>=>({state:'ok',value})
const rights={licence:'CC0-1.0',attribution:'Synthetic candidate',restrictions:[]}
const candidates:Candidate[]=[1,2].map(i=>({geometry:point(i,i),source:{owner:'fixture',namespace:'geocode',externalId:String(i)},accuracy:{method:'estimated',precision:10,horizontalMetres:10},rights,confidence:.5}))
const control={unavailable:false,timeout:false,cacheFailure:false}
const cache=new Map<string,Uint8Array>()
let f:Awaited<ReturnType<typeof databaseFixture>>
beforeAll(async()=>{
 f=await databaseFixture(130000,fixture=>{
  fixture.effectiveSettings.geocoderAlias='fixture-geocoder'
  fixture.effectiveSettings.tileAlias='fixture-tiles'
  fixture.effectiveSettings.providerDeadlineMs=100
  fixture.bindings.integrations={
   geocode:async(c)=>{
    if(control.unavailable)return {state:'unavailable',retryable:true}
    if(control.timeout)return new Promise<ProviderResult<readonly Candidate[]>>(resolve=>{
     if(c.signal?.aborted)resolve({state:'unavailable',retryable:true})
     else c.signal?.addEventListener('abort',()=>resolve({state:'unavailable',retryable:true}),{once:true})
    })
    return ok(candidates)
   },
   reverseGeocode:async()=>ok(candidates),
   mapSource:async()=>ok<MapSource>({id:'fixture-map',attribution:'Synthetic tiles',crs:'EPSG:4326',source:{owner:'fixture',namespace:'tiles'},rights,intent:{kind:'view',url:'https://fixture.invalid/tiles',method:'GET',expiresAt:'2026-01-01T02:00:00.000Z'}})
  }
  fixture.bindings.caching={
   read:async(_c,key)=>control.cacheFailure?{state:'unavailable',retryable:true}:ok(cache.get(key)??null),
   write:async(_c,key,value)=>{cache.set(key,value);return ok(undefined)},
   invalidate:async()=>{cache.clear();return ok(undefined)}
  }
 })
})
afterEach(()=>{if(f)f.advance(61000)})
afterAll(async()=>{if(f)await f.close()})
it('A15: provider candidates retain their separate evidence and do not become places',async()=>{
 const s=f.runtime.service
 const result=unwrap(await s.geocode(context,{address:{lines:['Synthetic location 1301']},locale:'en-GB'}))
 expect(result).toHaveLength(2)
 expect(result.map(x=>x.source.externalId)).toEqual(['1','2'])
 expect(result.map(x=>x.rights.attribution)).toEqual(['Synthetic candidate','Synthetic candidate'])
 expect(unwrap(await s.reverseGeocode(context,{point:[0,0],accuracy:{method:'unknown',precision:'unknown'}}))).toHaveLength(2)
 expect(unwrap(await s.getMapSource(context,{bounds:[-1,-1,1,1],layer:'base',locale:'en-GB'}))).toMatchObject({attribution:'Synthetic tiles',crs:'EPSG:4326'})
 expect(unwrap(await s.listPlaces(context,{namePrefix:'Synthetic location 1301'})).items).toHaveLength(0)
 const chosen=unwrap(await s.createPlace(context,{...makePlace(1301),geometry:result[0].geometry,accuracy:result[0].accuracy})).value
 expect(chosen.quality).toBe('unverified')
})
it('A15/A20: optional provider outage and deadline do not block native operations',async()=>{
 const s=f.runtime.service
 control.unavailable=true
 try{expect((await s.geocode(context,{address:{lines:['Unavailable']},locale:'en-GB'})).ok).toBe(false)}
 finally{control.unavailable=false}
 control.timeout=true
 try{
  const result=await s.geocode(context,{address:{lines:['Deadline']},locale:'en-GB'})
  expect(result.ok).toBe(false)
  if(!result.ok)expect(['PROVIDER_TIMEOUT','PROVIDER_UNAVAILABLE']).toContain(result.error.code)
 }finally{control.timeout=false}
 expect((await s.createPlace(context,makePlace(1302))).ok).toBe(true)
})
it('A26: cache failure cannot bypass current permission or return a stale revision',async()=>{
 const s=f.runtime.service,p=unwrap(await s.createPlace(context,makePlace(1303))).value
 unwrap(await s.getPlace(context,{id:p.id}))
 const changed=unwrap(await s.revisePlace(context,{...command(1304,p),patch:{name:'Revised cache marker'}})).value
 expect(unwrap(await s.getPlace(context,{id:p.id})).revision).toBe(changed.revision)
 control.cacheFailure=true
 try{
  expect(unwrap(await s.getPlace(context,{id:p.id})).revision).toBe(changed.revision)
  f.control.allowed=false
  expect((await s.getPlace(context,{id:p.id})).ok).toBe(false)
 }finally{control.cacheFailure=false;f.control.allowed=true}
})

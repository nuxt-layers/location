import { beforeAll,expect,it } from 'vitest'
import { httpFixture } from '../fixtures/http.js'
import { makePlace } from '../fixtures/database.js'
import { id } from '../fixtures/bindings.js'
let h:ReturnType<typeof httpFixture>
beforeAll(()=>{h=httpFixture()})
const json=(method:string,body:unknown,requestId?:string):RequestInit=>({method,headers:{'content-type':'application/json',...(requestId?{'Request-Id':requestId,'Idempotency-Key':requestId}:{})},body:JSON.stringify(body)})
it('U01: creates, reads and idempotently replays through the real HTTP adapter',async()=>{
 const {requestId,...fields}=makePlace(601)
 const first=await h.call('/places',json('POST',fields,requestId))
 expect(first.status).toBe(201)
 const value=await first.json()
 expect(value.value).toMatchObject({revision:1,quality:'unverified',visibility:'private'})
 expect(value.receipt.outcome).toBe('committed')
 const again=await h.call('/places',json('POST',fields,requestId))
 expect(again.ok).toBe(true)
 expect((await again.json()).value.id).toBe(value.value.id)
 expect((await h.call('/places/'+value.value.id)).status).toBe(200)
 expect((await h.call('/places/'+value.value.id,{},false)).ok).toBe(false)
 const conflict=await h.call('/places',json('POST',{...fields,name:'Different'},requestId))
 expect(conflict.status).toBe(409)
 expect(conflict.headers.get('content-type')).toContain('application/problem+json')
 expect(await conflict.json()).toMatchObject({code:'REQUEST_CONFLICT'})
})
it('U01: rejects conflicting transport preconditions and spoofed authority',async()=>{
 const {requestId,...fields}=makePlace(602)
 const init=json('POST',fields,requestId)
 const conflicting=new Headers(init.headers);conflicting.set('Idempotency-Key',id(603))
 expect((await h.call('/places',{...init,headers:conflicting})).status).toBe(400)
 expect((await h.call('/places',json('POST',{...fields,caller:{subjectId:id(1)},scope:{installationId:id(1),kind:'platform'}},requestId),false)).ok).toBe(false)
})
it('A02: geometry transport uses explicit axis order and rejects invalid geometry',async()=>{
 const valid=await h.call('/geometry/validate',json('POST',{geometry:{kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[40,20]},accuracy:{method:'unknown',precision:'unknown'}}))
 expect(valid.status).toBe(200)
 expect(await valid.json()).toMatchObject({geometry:{coordinates:[40,20]}})
 const invalid=await h.call('/geometry/validate',json('POST',{geometry:{kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[181,0]},accuracy:{method:'unknown',precision:'unknown'}}))
 expect(invalid.status).toBe(422)
 expect(await invalid.json()).toMatchObject({code:'INVALID_GEOMETRY'})
})
it('A19: projection content negotiation carries snapshot and safe CSV headers',async()=>{
 const res=await h.call('/projection',{headers:{Accept:'text/csv'}})
 expect(res.status).toBe(200)
 expect(res.headers.get('content-type')).toContain('text/csv')
 for(const name of ['Location-Coverage','Location-As-Of','Location-Freshness-At'])expect(res.headers.get(name)).toBeTruthy()
 expect(await res.text()).toContain('id,revision,change,name,type,quality,lifecycle,geometry,accuracy,effectiveFrom,effectiveTo,provenance')
})

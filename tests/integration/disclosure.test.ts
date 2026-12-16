import { afterAll,afterEach,beforeAll,expect,it } from 'vitest'
import { databaseFixture,makePlace,unwrap,command,point } from '../fixtures/database.js'
import { context,otherContext,anonymousContext,id } from '../fixtures/bindings.js'
let f:Awaited<ReturnType<typeof databaseFixture>>
beforeAll(async()=>{f=await databaseFixture(80000)})
afterEach(()=>{if(f)f.advance(61000)})
afterAll(async()=>{if(f)await f.close()})
it('A06/A08/A24: two current authorised tenants remain isolated in ID, text, proximity and pin queries',async()=>{
 const s=f.runtime.service
 const own=unwrap(await s.createPlace(context,{...makePlace(801),name:'Isolation marker alpha'})).value
 const foreign=unwrap(await s.createPlace(otherContext,{...makePlace(802),name:'Isolation marker beta'})).value
 expect(unwrap(await s.getPlace(otherContext,{id:foreign.id})).id).toBe(foreign.id)
 expect((await s.getPlace(otherContext,{id:own.id})).ok).toBe(false)
 const page=unwrap(await s.listPlaces(otherContext,{namePrefix:'Isolation marker'}))
 expect(page.items.map(x=>x.id)).toEqual([foreign.id])
 const spatial=unwrap(await s.querySpatial(otherContext,{geometry:point(),predicate:'nearest',radiusMetres:10}))
 expect(spatial.items.some(x=>x.place.id===own.id)).toBe(false)
 const pin=unwrap(await s.createPin(context,{requestId:id(803),placeId:own.id,kind:'annotation',visibility:'private',sensitivity:'private'})).value
 expect((await s.getPin(otherContext,{id:pin.id})).ok).toBe(false)
 expect(unwrap(await s.listPins(otherContext,{cluster:true})).items.map(x=>x.id)).not.toContain(pin.id)
 const projection=unwrap(await s.getProjection(otherContext,{namePrefix:'Isolation marker'}))
 expect(projection.items.map(x=>x.place.id)).not.toContain(own.id)
})
it('A08: public share discloses only allowed fields and revocation takes effect immediately',async()=>{
 const s=f.runtime.service,p=unwrap(await s.createPlace(context,makePlace(810))).value
 const before=await s.getPlace(anonymousContext,{id:p.id})
 expect(before.ok).toBe(false)
 const share=unwrap(await s.grantShare(context,{...command(811,p),audience:{kind:'public'},permittedFields:['name'],allowedPrecisionMetres:100})).value
 const publicView=unwrap(await s.getPlace(anonymousContext,{id:p.id}))
 expect(publicView.name).toBe(p.name)
 expect(publicView.geometry).toBeUndefined()
 expect(publicView.address).toBeUndefined()
 unwrap(await s.revokeShare(context,command(812,share)))
 expect((await s.getPlace(anonymousContext,{id:p.id})).ok).toBe(false)
})
it('A08: copy across authorised owners creates a private unverified independent reference',async()=>{
 const s=f.runtime.service,p=unwrap(await s.createPlace(context,makePlace(820))).value
 f.control.crossScopeAllowed=true
 try{
  const copy=unwrap(await s.copyPlace(context,{requestId:id(821),id:p.id,revision:p.revision,destination:otherContext.scope,projection:{fields:['name','type','geometry','accuracy']},reason:'Explicit reproduction'})).value
  expect(copy.id).not.toBe(p.id)
  expect(copy).toMatchObject({visibility:'private',quality:'unverified'})
  expect(unwrap(await s.getPlace(otherContext,{id:copy.id})).id).toBe(copy.id)
  expect(unwrap(await s.listShares(otherContext,{id:copy.id})).items).toHaveLength(0)
 }finally{f.control.crossScopeAllowed=false}
})

it('A08/A33: expired public disclosure and expired cursor cannot be reused',async()=>{
 const s=f.runtime.service,p=unwrap(await s.createPlace(context,makePlace(830))).value
 const expiresAt=new Date(Date.parse(f.control.now)+1000).toISOString()
 unwrap(await s.grantShare(context,{...command(831,p),audience:{kind:'public'},permittedFields:['name'],expiresAt}))
 expect((await s.getPlace(anonymousContext,{id:p.id})).ok).toBe(true)
 f.advance(1000)
 expect((await s.getPlace(anonymousContext,{id:p.id})).ok).toBe(false)
 await s.createPlace(context,makePlace(832));await s.createPlace(context,makePlace(833))
 const page=unwrap(await s.listPlaces(context,{namePrefix:'Synthetic location 83',limit:1}))
 expect(page.nextCursor).toBeDefined()
 f.advance(15*60*1000+1)
 expect((await s.listPlaces(context,{namePrefix:'Synthetic location 83',limit:1,cursor:page.nextCursor})).ok).toBe(false)
})

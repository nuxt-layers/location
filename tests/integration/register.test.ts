import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { Pool } from 'pg'
import { root } from '../fixtures/candidate.js'
import { fixture, context, otherScope, id } from '../fixtures/bindings.js'
import type { LocationRuntime, PlaceCreate, Result, PlaceView } from '@nuxt-layers/location'
let runtime:LocationRuntime
let db:Pool, migration:Pool
let f:ReturnType<typeof fixture>
const unwrap=<T>(result:Result<T>):T=>{if(!result.ok)throw new Error(result.error.code);return result.value}
const make=(n:number):PlaceCreate=>({requestId:id(n),name:'Synthetic place '+n,aliases:[],type:'site',geometry:{kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0]},accuracy:{method:'unknown',precision:'unknown'},effectiveFrom:'2026-01-01T00:00:00.000Z',sensitivity:'private'})
beforeAll(async()=>{
  // Explicit opt-in to a disposable database; never assume a production connection.
  if(process.env.LOCATION_TEST_DISPOSABLE!=='yes'||!process.env.LOCATION_TEST_DATABASE_URL||!process.env.LOCATION_TEST_MIGRATION_URL)throw new Error('Dedicated disposable runtime and migration database URLs required')
  db=new Pool({connectionString:process.env.LOCATION_TEST_DATABASE_URL})
  migration=new Pool({connectionString:process.env.LOCATION_TEST_MIGRATION_URL})
  f=fixture(db,migration)
  runtime=await (await root()).composeLocation(f.bindings,{http:false,presentation:false})
  expect(unwrap(await runtime.initialise()).state).toBe('ready')
})
afterAll(async()=>{try{if(runtime)await runtime.shutdown()}finally{await Promise.all([db?.end(),migration?.end()])}})
afterEach(()=>{if(f)f.advance(61000)})
describe('A01/A04/A17: durable register',()=>{
 it('creates a private unverified place and retains its stable reference on retry',async()=>{
  const input=make(101), first=unwrap(await runtime.service.createPlace(context,input)), second=unwrap(await runtime.service.createPlace(context,input))
  expect(first.value).toMatchObject({revision:1,name:input.name,quality:'unverified',visibility:'private',lifecycle:'active'})
  expect(first.receipt.outcome).toBe('committed')
  expect(second.value.id).toBe(first.value.id)
  expect(second.receipt.references).toEqual(first.receipt.references)
  expect(unwrap(await runtime.service.getPlace(context,{id:first.value.id}))).toMatchObject({id:first.value.id,revision:1})
  expect(await runtime.service.createPlace(context,{...input,name:'Changed'})).toMatchObject({ok:false,error:{code:'REQUEST_CONFLICT'}})
 })
 it('accepts an address-only place but does not spatially match it',async()=>{
  const input=make(102);delete input.geometry;input.address={lines:['Synthetic site'],country:'GB'}
  const place=unwrap(await runtime.service.createPlace(context,input)).value
  const page=unwrap(await runtime.service.querySpatial(context,{geometry:{kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0]},predicate:'nearest',radiusMetres:10}))
  expect(page.items.map(x=>x.place.id)).not.toContain(place.id)
 })
 it('rejects absent geography and address without creating a place',async()=>{
  const input=make(103);delete input.geometry
  expect(await runtime.service.createPlace(context,input)).toMatchObject({ok:false})
  expect(unwrap(await runtime.service.listPlaces(context,{namePrefix:input.name})).items).toHaveLength(0)
 })
 it('resolves a simultaneous expected-revision race without lost updates',async()=>{
  const place=unwrap(await runtime.service.createPlace(context,make(104))).value
  const outcomes=await Promise.all([105,106].map(n=>runtime.service.revisePlace(context,{requestId:id(n),id:place.id,expectedRevision:place.revision,patch:{name:'Revision '+n}})))
  expect(outcomes.filter(x=>x.ok)).toHaveLength(1)
  expect(outcomes.filter(x=>!x.ok)).toEqual([expect.objectContaining({error:expect.objectContaining({code:'REVISION_CONFLICT'})})])
  expect(unwrap(await runtime.service.getPlace(context,{id:place.id})).revision).toBe(place.revision+1)
 })
 it('does not disclose a private place in another scope',async()=>{
  const place=unwrap(await runtime.service.createPlace(context,make(107))).value
  const denied=await runtime.service.getPlace({...context,scope:otherScope},{id:place.id})
  expect(denied.ok).toBe(false)
 })
 it('refuses an operation after authority is revoked',async()=>{
  const place=unwrap(await runtime.service.createPlace(context,make(108))).value
  f.control.allowed=false
  try{expect((await runtime.service.getPlace(context,{id:place.id})).ok).toBe(false);expect((await runtime.service.revisePlace(context,{id:place.id,expectedRevision:place.revision,requestId:id(109),patch:{name:'Forbidden'}})).ok).toBe(false)}
  finally{f.control.allowed=true}
  expect(unwrap(await runtime.service.getPlace(context,{id:place.id})).revision).toBe(place.revision)
 })
 it('restricts immediately without deleting historical state',async()=>{
  const place=unwrap(await runtime.service.createPlace(context,make(110))).value
  const restricted=unwrap(await runtime.service.restrictPlace(context,{id:place.id,expectedRevision:place.revision,requestId:id(111),reason:'Fixture restriction'}))
  expect(restricted.value.lifecycle).toBe('restricted')
  expect(unwrap(await runtime.service.listPlaces(context,{namePrefix:place.name})).items.map(x=>x.id)).not.toContain(place.id)
 })
 it('refuses a protected write when qualified time is unavailable',async()=>{
  f.control.clockAvailable=false
  try{expect((await runtime.service.createPlace(context,make(112))).ok).toBe(false)}
  finally{f.control.clockAvailable=true}
  expect(unwrap(await runtime.service.listPlaces(context,{namePrefix:make(112).name})).items).toHaveLength(0)
 })
})

import { afterAll,beforeAll,expect,it } from 'vitest'
import { databaseFixture,unwrap,makePlace,command } from '../fixtures/database.js'
import { context,id } from '../fixtures/bindings.js'
import { root } from '../fixtures/candidate.js'
let f:Awaited<ReturnType<typeof databaseFixture>>
beforeAll(async()=>{f=await databaseFixture(50000)})
afterAll(async()=>{if(f)await f.close()})
it('A17/A20: preserves committed facts and receipt identity across runtime restart',async()=>{
 const input=makePlace(501)
 const first=unwrap(await f.runtime.service.createPlace(context,input))
 unwrap(await f.runtime.shutdown())
 const next=await (await root()).composeLocation(f.bindings,{http:false,presentation:false})
 try{
  unwrap(await next.initialise())
  expect(unwrap(await next.service.getPlace(context,{id:first.value.id})).revision).toBe(first.value.revision)
  expect(unwrap(await next.service.getReceipt(context,{requestId:input.requestId})).references).toEqual(first.receipt.references)
  expect(unwrap(await next.service.createPlace(context,input)).value.id).toBe(first.value.id)
 }finally{await next.shutdown()}
})

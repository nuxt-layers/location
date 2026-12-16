import { afterAll,beforeAll,expect,it } from 'vitest'
import { databaseFixture,makePlace,unwrap } from '../fixtures/database.js'
import { context } from '../fixtures/bindings.js'
import { root } from '../fixtures/candidate.js'
import type { LocationBindings,LocationRuntime,PgConnection,PgQueryResult } from '@nuxt-layers/location'
let f:Awaited<ReturnType<typeof databaseFixture>>, runtime:LocationRuntime
let lost=false,armed=false
beforeAll(async()=>{
 f=await databaseFixture(120000)
 unwrap(await f.runtime.shutdown())
 const actual=f.bindings.pool
 const query=async(fn:()=>Promise<PgQueryResult>,sql:string)=>{
  const result=await fn()
  if(armed&&!lost&&/^\s*COMMIT\s*;?\s*$/i.test(sql)){
   lost=true
   throw Object.assign(new Error('Synthetic lost commit acknowledgement'),{code:'ECONNRESET'})
  }
  return result
 }
 const pool:LocationBindings['pool']={
  connect:async()=>{
   const connection=await actual.connect()
   const wrapped:PgConnection={query:(sql,values)=>query(()=>connection.query(sql,values),sql),release:error=>connection.release(error)}
   return wrapped
  },
  query:(sql,values)=>query(()=>actual.query(sql,values),sql)
 }
 runtime=await (await root()).composeLocation({...f.bindings,pool},{http:false,presentation:false})
 unwrap(await runtime.initialise())
})
afterAll(async()=>{try{if(runtime)await runtime.shutdown()}finally{if(f)await f.close()}})
it('A17: lost acknowledgement after a real commit does not duplicate or misreport durable effects',async()=>{
 const input=makePlace(1001)
 armed=true
 let response
 try{response=await runtime.service.createPlace(context,input)}finally{armed=false}
 expect(lost).toBe(true)
 if(!response.ok)expect(response.error).toMatchObject({code:'OUTCOME_UNKNOWN',outcome:'unknown',retry:'reconcile'})
 const receipt=unwrap(await runtime.service.getReceipt(context,{requestId:input.requestId}))
 expect(receipt.outcome).toBe('committed')
 const replay=unwrap(await runtime.service.createPlace(context,input))
 expect(replay.receipt.references).toEqual(receipt.references)
 expect(unwrap(await runtime.service.listPlaces(context,{namePrefix:input.name})).items).toHaveLength(1)
})

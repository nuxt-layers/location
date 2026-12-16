import { afterAll,beforeAll,describe,expect,it } from 'vitest'
import { Pool } from 'pg'
import { fixture,settings,context } from '../fixtures/bindings.js'
import { root } from '../fixtures/candidate.js'
import type { LocationSettings,LocationRuntime } from '@nuxt-layers/location'
let pool:Pool,migration:Pool
beforeAll(()=>{
 if(process.env.LOCATION_TEST_DISPOSABLE!=='yes'||!process.env.LOCATION_TEST_DATABASE_URL||!process.env.LOCATION_TEST_MIGRATION_URL)throw new Error('Disposable PostgreSQL required')
 pool=new Pool({connectionString:process.env.LOCATION_TEST_DATABASE_URL});migration=new Pool({connectionString:process.env.LOCATION_TEST_MIGRATION_URL})
})
afterAll(async()=>{await Promise.all([pool?.end(),migration?.end()])})
const bounds=[
 ['maxPageSize',1,200],['maxGeometryVertices',3,50000],['maxRadiusMetres',1,1000000],
 ['maxBatchFeatures',1,10000],['maxExchangeBytes',1048576,100*1048576],
 ['maxAttachmentBytes',1048576,100*1048576],['maxTextLength',200,4000],
 ['maxConcurrentJobs',1,4],['requestRatePerPrincipal',1,600],['nativeDeadlineMs',100,10000],
 ['providerDeadlineMs',100,15000],['jobDeadlineMinutes',1,120],['historyRetentionDays',0,3650],
 ['stagingRetentionHours',1,72],['receiptRetentionDays',1,365],['deliveredOutboxDays',1,365],
 ['reconciliationMinutes',1,60],['maxOutboxPending',1000,1000000],['queryCacheSeconds',0,60],
 ['deviceFixMaxAgeSeconds',1,120],['deviceFixMaxAccuracyMetres',1,1000],
] as const satisfies readonly (readonly [keyof LocationSettings,number,number])[]
describe('A23: invalid configuration never admits authoritative operations',()=>{
 it.each(bounds)('rejects %s values beyond either ceiling',async(key,min,max)=>{
  for(const value of [min-1,max+1,1.5]){
   const provider=fixture(pool,migration,91000)
   Object.assign(provider.effectiveSettings,{[key]:value})
   let runtime:LocationRuntime|undefined
   try{
    runtime=await (await root()).composeLocation(provider.bindings,{http:false,presentation:false})
    const status=await runtime.initialise()
    if(status.ok)expect(status.value.state).not.toBe('ready')
    expect((await runtime.service.listPlaces(context,{})).ok).toBe(false)
   }catch(error){
    // Composition itself may reject an invalid configuration safely; do not
    // swallow an assertion failure or arbitrary internal error.
    if(runtime)throw error
    expect(error).toMatchObject({code:expect.any(String)})
   }finally{if(runtime)await runtime.shutdown()}
  }
 })
})

import { Pool } from 'pg'
import { root } from './candidate.js'
import { fixture, context, taskContext, id } from './bindings.js'
import type { LocationRuntime, Result, PlaceCreate, Geometry, TrustedContext, TaskOccurrence } from '@nuxt-layers/location'

export function unwrap<T>(result:Result<T>):T {
 if (!result.ok) throw new Error(result.error.code+' / '+result.error.correlationId)
 return result.value
}
export const point=(x=0,y=0):Geometry=>({kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[x,y]})
export const makePlace=(n:number):PlaceCreate=>({requestId:id(n),name:'Synthetic location '+n,aliases:[],type:'site',geometry:point(),accuracy:{method:'unknown',precision:'unknown'},effectiveFrom:'2026-01-01T00:00:00.000Z',sensitivity:'private'})
export const command=(n:number,record:{id:string;revision:number})=>({id:record.id,expectedRevision:record.revision,requestId:id(n)})
export async function databaseFixture(seed:number,configure?:(f:ReturnType<typeof fixture>)=>void){
 if(process.env.LOCATION_TEST_DISPOSABLE!=='yes'||!process.env.LOCATION_TEST_DATABASE_URL||!process.env.LOCATION_TEST_MIGRATION_URL)throw new Error('Explicit disposable PostgreSQL 18 runtime and migration credentials required')
 const pool=new Pool({connectionString:process.env.LOCATION_TEST_DATABASE_URL})
 const migration=new Pool({connectionString:process.env.LOCATION_TEST_MIGRATION_URL})
 const f=fixture(pool,migration,seed)
 configure?.(f)
 let runtime:LocationRuntime|undefined
 try {
  runtime=await (await root()).composeLocation(f.bindings,{http:false,presentation:false})
  unwrap(await runtime.initialise())
 } catch(e){await Promise.all([pool.end(),migration.end()]);throw e}
 const active=runtime
 return {...f,runtime:active,pool,migration,async close(){try{await active.shutdown()}finally{await Promise.all([pool.end(),migration.end()])}}}
}
export async function dispatch(runtime:LocationRuntime, jobId:string, n:number, c:TrustedContext=taskContext){
 const occurrence:TaskOccurrence={id:id(n),task:'exchange',scope:c.scope,dueAt:'2026-01-01T00:00:00.000Z',deadline:'2026-01-01T02:00:00.000Z',attempt:1,authorityRef:'fixture-occurrence',jobId}
 return runtime.dispatchTask(c,occurrence)
}

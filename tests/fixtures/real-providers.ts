import { pathToFileURL } from 'node:url'
import { isAbsolute } from 'node:path'
import type { LocationBindings,TrustedContext,LocationRuntime,ScopeRef,VersionRef } from '@nuxt-layers/location'

// The independent fixture supplies owner-composed real public ports. This is a test
// provisioning boundary, not an additional Location production interface.
export interface ProviderFixture {
 bindings:LocationBindings
 context:TrustedContext
 cleanup():Promise<void>
}
export interface ReferenceFixture extends ProviderFixture {
 subjects:readonly {context:TrustedContext;place:VersionRef;name:string}[]
 // Owner-provisioned, public-command-created dataset; evidence must identify the
 // actual candidate, fixture revision, scope counts, and pin counts.
 inventory:readonly {scope:ScopeRef;activePlaces:number;pins:number}[]
}
export async function realFixture<T extends ProviderFixture>(variable:string):Promise<T>{
 if(process.env.LOCATION_TEST_DISPOSABLE!=='yes')throw new Error('Explicit disposable fixture authorisation required')
 const path=process.env[variable]
 if(!path||!isAbsolute(path))throw new Error(variable+' must identify an absolute local fixture module')
 const module=await import(pathToFileURL(path).href)
 if(typeof module.createFixture!=='function')throw new Error('Fixture must export createFixture()')
 return await module.createFixture() as T
}
export async function waitForJob(runtime:LocationRuntime,context:TrustedContext,jobId:string,limitMs:number){
 const end=performance.now()+limitMs
 while(performance.now()<end){
  const result=await runtime.service.getJob(context,{id:jobId})
  if(!result.ok)throw new Error(result.error.code)
  if(['completed','partial','failed','cancelled','expired'].includes(result.value.state))return result.value
  // Polling is confined to real external scheduling, not isolated tests.
  await new Promise<void>(resolve=>setTimeout(resolve,2000))
 }
 throw new Error('No terminal job state within the declared observation deadline')
}

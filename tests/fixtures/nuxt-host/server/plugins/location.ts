import { composeLocation } from '@nuxt-layers/location'
import { pathToFileURL } from 'node:url'
import { isAbsolute } from 'node:path'

export default defineNitroPlugin(async app=>{
 if(process.env.LOCATION_TEST_DISPOSABLE!=='yes')throw new Error('Disposable test host required')
 const path=process.env.LOCATION_TEST_PROVIDER_MODULE
 if(!path||!isAbsolute(path))throw new Error('Absolute owner fixture module required')
 const {createFixture}=await import(pathToFileURL(path).href)
 const fixture=await createFixture()
 const runtime=await composeLocation(fixture.bindings,{http:true,presentation:process.env.LOCATION_TEST_PRESENTATION==='yes'})
 const status=await runtime.initialise()
 if(!status.ok)throw new Error(status.error.code)
 provideLocationRuntime(runtime)
 app.hooks.hook('close',async()=>{try{await runtime.shutdown()}finally{await fixture.cleanup()}})
})

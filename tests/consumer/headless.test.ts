import { expect,it } from 'vitest'
import { mkdtemp,readFile,rm,writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join,resolve } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createRequire } from 'node:module'
const require=createRequire(import.meta.url)
const execute=promisify(execFile)
// Owner supplies a packed candidate produced using the authorised build. Test
// runs outside the repository and cannot resolve repository-private imports.
it('A28: independently installed candidate exposes a headless ESM consumer',async()=>{
 const candidate=process.env.LOCATION_TEST_PACKAGE_TARBALL
 if(!candidate)throw new Error('Candidate package tarball required')
 const folder=await mkdtemp(join(tmpdir(),'location-consumer-'))
 try{
  await writeFile(join(folder,'package.json'),JSON.stringify({name:'location-independent-consumer',private:true,type:'module',dependencies:{'@nuxt-layers/location':'file:'+resolve(candidate)}}))
  await writeFile(join(folder,'index.mjs'),`import {validateGeometry,composeLocation} from '@nuxt-layers/location'
import {calculateSpatial} from '@nuxt-layers/location/geography'
const geometry={kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0]}
if(!validateGeometry(geometry,{method:'unknown',precision:'unknown'}).ok)throw Error('geometry rejected')
if(typeof composeLocation!=='function'||!calculateSpatial(geometry,geometry,'distance').ok)throw Error('public export failure')
`)
  // Use the selected package manager; dependency installation is part of this
  // explicitly selected future owner-run independent-consumer test.
  const pnpm=process.platform==='win32'?'pnpm.cmd':'pnpm'
  await execute(pnpm,['install','--ignore-scripts','--offline'],{cwd:folder,timeout:120000,shell:process.platform==='win32'})
  await execute(process.execPath,['index.mjs'],{cwd:folder,timeout:15000})
  await writeFile(join(folder,'index.ts'),`import {composeLocation,validateGeometry,type LocationBindings,type Geometry,type Result,type GeometryResult} from '@nuxt-layers/location'\nimport {calculateSpatial} from '@nuxt-layers/location/geography'\nexport async function consume(bindings:LocationBindings){return composeLocation(bindings,{http:false,presentation:false})}\nconst geometry:Geometry={kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0]}\nconst value:Result<GeometryResult>=validateGeometry(geometry,{method:'unknown',precision:'unknown'})\ncalculateSpatial(geometry,geometry,'distance')\n// @ts-expect-error geography tuples cannot carry a third coordinate\nconst invalid:Geometry={kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0,0]}\n`)
  await execute(process.execPath,[require.resolve('typescript/bin/tsc'),'--noEmit','--strict','--module','NodeNext','--moduleResolution','NodeNext','--target','ES2024','index.ts'],{cwd:folder,timeout:60000})
  const manifest=JSON.parse(await readFile(join(folder,'node_modules','@nuxt-layers','location','package.json'),'utf8'))
  for(const name of ['nuxt','vue','nitropack'])expect(manifest.dependencies?.[name],name).toBeUndefined()
 }finally{await rm(folder,{recursive:true,force:true})}
},180000)

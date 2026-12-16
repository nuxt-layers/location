import { readFile,stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname,join,resolve,relative,isAbsolute } from 'node:path'
import { beforeAll,expect,it } from 'vitest'
import { root } from '../fixtures/candidate.js'
import { fixture } from '../fixtures/bindings.js'
import type { LocationBindings,LocationRuntime } from '@nuxt-layers/location'
const forbidden=async():Promise<never>=>{throw new Error('No database access for resource declarations')}
const pool:LocationBindings['pool']={connect:forbidden,query:forbidden}
let runtime:LocationRuntime,packageRoot:string
beforeAll(async()=>{
 runtime=await (await root()).composeLocation(fixture(pool,pool).bindings,{http:false,presentation:false})
 let dir=dirname(fileURLToPath(import.meta.resolve('@nuxt-layers/location')))
 for(;;){
  try{const p=JSON.parse(await readFile(join(dir,'package.json'),'utf8'));if(p.name==='@nuxt-layers/location'){packageRoot=dir;break}}catch{}
  const parent=dirname(dir);if(parent===dir)throw new Error('Candidate package root not found');dir=parent
 }
})
const topics=['overview','register','geometry-crs','accuracy-evidence','verify','history-merge','sharing-privacy','pins-attachments','spatial-search','gis-import','gis-export','mobile-map','provider-settings','jobs-recovery','errors','integration']
it('A31: publishes every required en-GB help topic and complete error message keys',async()=>{
 for(const topic of topics){
  const location=join(packageRoot,'help','en-GB',topic+'.md')
  const content=await readFile(location,'utf8')
  expect(content.trim().length,topic).toBeGreaterThan(0)
 }
 const messages=JSON.parse(await readFile(join(packageRoot,'i18n','en-GB.json'),'utf8'))
 function lookup(key:string):unknown{
  if(Object.hasOwn(messages,key))return messages[key]
  return key.split('.').reduce<unknown>((v,k)=>v&&typeof v==='object'?(v as Record<string,unknown>)[k]:undefined,messages)
 }
 for(const code of runtime.contributions.errors)expect(lookup('location.error.'+code),code).toEqual(expect.any(String))
 for(const contribution of runtime.contributions.resources){
  const target=resolve(packageRoot,contribution.publicLocation)
  const rel=relative(packageRoot,target)
  expect(isAbsolute(rel)||rel==='..'||rel.startsWith('../')||rel.startsWith('..\\')).toBe(false)
  expect(await stat(target)).toBeDefined()
 }
})

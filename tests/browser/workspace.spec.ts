import { test,expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const routes=['/locations','/locations/places','/locations/places/new','/locations/quality','/locations/map','/locations/exchange','/locations/settings','/locations/status']
for(const scheme of ['light','dark'] as const)for(const width of [320,390,768,1024,1440,1920]){
 test('A31: '+scheme+' workspace at '+width+' CSS pixels',async({page})=>{
  await page.emulateMedia({colorScheme:scheme})
  await page.setViewportSize({width,height:900})
  for(const route of routes){
   const response=await page.goto(route)
   expect(response?.ok(),route).toBe(true)
   await expect(page.getByRole('heading',{level:1}).first()).toBeVisible()
   await expect(page.locator('main')).toHaveCount(1)
   const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
   expect(axe.violations.filter(v=>v.impact==='serious'||v.impact==='critical'),route).toEqual([])
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route).toBe(true)
   await page.keyboard.press('Tab')
   expect(await page.evaluate(()=>document.activeElement!==document.body),route).toBe(true)
  }
 })
}
test('A16/A29: map does not request location until deliberate Recentre',async({page})=>{
 await page.addInitScript(()=>{
  const calls={get:0,watch:0}
  Object.defineProperty(window,'__locationTestCalls',{value:calls})
  Object.defineProperty(navigator,'geolocation',{value:{
   getCurrentPosition(_success:unknown,error:(e:unknown)=>void){calls.get++;error({code:1,message:'Fixture denied'})},
   watchPosition(){calls.watch++;return 1},clearWatch(){}
  }})
 })
 await page.goto('/locations/map')
 const counts=()=>page.evaluate(()=> (window as unknown as {__locationTestCalls:{get:number;watch:number}}).__locationTestCalls)
 expect(await counts()).toEqual({get:0,watch:0})
 await page.getByRole('button',{name:/recentre/i}).click()
 expect(await counts()).toEqual({get:1,watch:0})
 await expect(page.getByRole('button',{name:/compass|north/i})).toBeVisible()
 const storage=await page.evaluate(()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage)}))
 expect([...storage.local,...storage.session].filter(k=>/location.*(fix|coordinate|position)/i.test(k))).toHaveLength(0)
})

import { test,expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
test('A29: register a manual place, find it and distinguish uncertainty',async({page})=>{
 const name='Synthetic UI '+randomUUID()
 await page.goto('/locations/places/new')
 await page.getByRole('textbox',{name:/name/i}).first().fill(name)
 // Location supports text geometry entry as an equivalent to the map.
 await page.getByLabel(/longitude/i).fill('0')
 await page.getByLabel(/latitude/i).fill('0')
 await page.getByRole('button',{name:/^save$/i}).click()
 await expect(page.getByText(name,{exact:true}).first()).toBeVisible()
 await expect(page.getByText(/unverified/i).first()).toBeVisible()
 await expect(page.getByText(/private/i).first()).toBeVisible()
 await page.goto('/locations/places')
 const search=page.getByRole('searchbox').or(page.getByRole('textbox',{name:/search|find a place/i})).first()
 await search.fill(name)
 await expect(page.getByText(name,{exact:true}).first()).toBeVisible()
})
test('A30: independent picker preserves a scoped selection only on explicit select',async({page})=>{
 await page.goto('/location-test-picker')
 const section=page.getByRole('region',{name:'Place selection'})
 await expect(section).toBeVisible()
 await expect(page.getByLabel('Selected place')).toHaveText('none')
 await section.getByRole('button',{name:/cancel/i}).click()
 await expect(page.getByLabel('Selected place')).toHaveText('none')
 await expect(page.getByLabel('Selection event')).toHaveText('cancelled')
})
test('A31: high contrast and tablet orientation retain readable workspace',async({page})=>{
 await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'})
 for(const [width,height] of [[768,1024],[1024,768]]){
  await page.setViewportSize({width,height})
  await page.goto('/locations/map')
  await expect(page.locator('main')).toHaveCount(1)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  await expect(page.getByRole('button',{name:/recentre/i})).toBeVisible()
 }
})

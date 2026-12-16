import { beforeAll,describe,expect,it } from 'vitest'
import { root } from '../fixtures/candidate.js'
import { fixture,settings,context } from '../fixtures/bindings.js'
import type { LocationRuntime,LocationBindings } from '@nuxt-layers/location'
const forbidden=async():Promise<never>=>{throw new Error('Composition must not perform database operations before initialise')}
const pool:LocationBindings['pool']={connect:forbidden,query:forbidden}
let runtime:LocationRuntime
beforeAll(async()=>{runtime=await (await root()).composeLocation(fixture(pool,pool).bindings,{http:false,presentation:false})})
describe('A20/A23/A28/A34: declarative composition',()=>{
 it('exposes exact stable permission, error, event and task inventories',()=>{
  const c=runtime.contributions
  expect([...c.permissions].sort()).toEqual(["location.read","location.create","location.edit","location.evidence.read","location.verify","location.restrict","location.retire","location.merge","location.history.read","location.share","location.pin.manage","location.attachment.manage","location.provider.query","location.exchange.import","location.exchange.export","location.job.read","location.job.manage","location.report.read","location.disposition","location.operate","location.settings.manage","location.task.execute"].sort())
  expect([...c.errors].sort()).toEqual(["INVALID_INPUT","INVALID_GEOMETRY","UNSUPPORTED_CRS","ACCURACY_UNKNOWN","NOT_FOUND","UNAUTHENTICATED","ACCESS_DENIED","SCOPE_INVALID","REVISION_CONFLICT","REQUEST_CONFLICT","RELATION_CYCLE","MERGE_INVALID","STATE_INVALID","EVIDENCE_INVALID","EVIDENCE_STALE","DISCLOSURE_RESTRICTED","LICENCE_RESTRICTED","PROCEDURE_REQUIRED","CONSTRAINT_UNAVAILABLE","SOURCE_UNAVAILABLE","SOURCE_INELIGIBLE","PROVIDER_UNAVAILABLE","PROVIDER_TIMEOUT","ASSESSMENT_REQUIRED","ATTACHMENT_INVALID","IMPORT_INVALID","FORMAT_UNSUPPORTED","LIMIT_EXCEEDED","RATE_LIMITED","CURSOR_EXPIRED","HOLD_ACTIVE","JOB_CANCELLED","JOB_PARTIAL","TIME_UNAVAILABLE","DEPENDENCY_UNAVAILABLE","OUTCOME_UNKNOWN","INTERNAL_ERROR"].sort())
  expect([...c.eventTypes].sort()).toEqual(["location.place.created","location.place.revised","location.place.verified","location.place.restricted","location.place.reinstated","location.place.retired","location.place.merged","location.place.merge-corrected","location.evidence.changed","location.relation.changed","location.share.granted","location.share.revoked","location.pin.changed","location.pin.detached","location.attachment.changed","location.exchange.completed","location.disposition.completed"].sort())
  expect([...c.taskNames].sort()).toEqual(['expiry','quality','outbox','sources','attachments','exchange','projection','receipts'].sort())
 })
 it('declares every required setting and its contract default',()=>{
  for(const [key,value] of Object.entries(settings)){
   const declaration=runtime.contributions.settings[key as keyof typeof settings]
   expect(declaration,key).toBeDefined()
   expect(declaration.key).toBe('location.'+key)
   expect(declaration.defaultValue).toEqual(value)
   expect(declaration.description).toBeTruthy()
  }
 })
 it('publishes native resources even in headless mode',()=>{
  const resources=runtime.contributions.resources
  expect(resources.some(r=>r.resourceType==='help')).toBe(true)
  expect(resources.some(r=>r.resourceType==='internationalisation')).toBe(true)
  for(const r of resources){
   expect(r).toMatchObject({sourceNamespace:'location',schemaVersion:1})
   expect(r.publicLocation).toMatch(/^(?:\.\/)?(?:help|i18n)\//)
   expect(r.resolvedRelease).toBeTruthy()
  }
 })
 it('does not allow an authoritative read before readiness',async()=>{
  expect((await runtime.service.listPlaces(context,{})).ok).toBe(false)
 })
 it('rejects presentation without HTTP',async()=>{
  await expect((await root()).composeLocation(fixture(pool,pool).bindings,{http:false,presentation:true})).rejects.toBeDefined()
 })
})

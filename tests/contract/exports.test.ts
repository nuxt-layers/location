import { beforeAll, describe, expect, it } from 'vitest'
import { root, geography } from '../fixtures/candidate.js'
import type { LocationService } from '@nuxt-layers/location'
const operations = ["createPlace","copyPlace","getPlace","listPlaces","querySpatial","revisePlace","addEvidence","withdrawEvidence","listEvidence","verifyPlace","restrictPlace","reinstatePlace","retirePlace","mergePlace","correctMerge","listHistory","putRelation","withdrawRelation","listRelations","grantShare","listShares","revokeShare","createPin","revisePin","getPin","listPins","detachPin","resolvePinIntent","beginAttachment","claimAttachment","listAttachments","getAttachmentIntent","detachAttachment","geocode","reverseGeocode","getMapSource","stageImport","claimImport","previewImport","commitImport","requestExport","getJob","listJobItems","cancelJob","retryJob","downloadExport","redeemDelivery","getProjection","exportProjection","getSummary","getReceipt","applyDisposition","getStatus","reconcile"] as const satisfies readonly (keyof LocationService)[]
type Missing = Exclude<keyof LocationService, typeof operations[number]>
const complete: Missing extends never ? true : never = true
describe('A28: public package boundary',()=>{
  let api: Awaited<ReturnType<typeof root>>
  beforeAll(async()=>{api=await root()})
  it('declares every service operation at compile time',()=>expect(complete).toBe(true))
  it.each(['composeLocation','validateGeometry','transformGeometry','calculateSpatial','qualifyDeviceFix','calculateCompass'] as const)('exports %s',name=>expect(typeof api[name]).toBe('function'))
  it('has equivalent pure exports in browser-safe entry',async()=>{
    const geo=await geography()
    for(const name of ['validateGeometry','transformGeometry','calculateSpatial','qualifyDeviceFix','calculateCompass'] as const) expect(typeof geo[name]).toBe('function')
  })
})

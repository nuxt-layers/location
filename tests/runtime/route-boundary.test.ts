import { beforeAll,expect,it } from 'vitest'
import { httpFixture } from '../fixtures/http.js'
import { id } from '../fixtures/bindings.js'
let h:ReturnType<typeof httpFixture>
beforeAll(()=>{h=httpFixture()})
const routes=[
  {
    "operation": "validateGeometry",
    "method": "POST",
    "path": "/geometry/validate"
  },
  {
    "operation": "transformGeometry",
    "method": "POST",
    "path": "/geometry/transform"
  },
  {
    "operation": "calculateSpatial",
    "method": "POST",
    "path": "/geometry/calculate"
  },
  {
    "operation": "createPlace",
    "method": "POST",
    "path": "/places"
  },
  {
    "operation": "copyPlace",
    "method": "POST",
    "path": "/places/{id}/copy"
  },
  {
    "operation": "getPlace",
    "method": "GET",
    "path": "/places/{id}"
  },
  {
    "operation": "listPlaces",
    "method": "GET",
    "path": "/places"
  },
  {
    "operation": "querySpatial",
    "method": "POST",
    "path": "/places/spatial-query"
  },
  {
    "operation": "revisePlace",
    "method": "PATCH",
    "path": "/places/{id}"
  },
  {
    "operation": "addEvidence",
    "method": "POST",
    "path": "/places/{id}/evidence"
  },
  {
    "operation": "withdrawEvidence",
    "method": "POST",
    "path": "/places/{id}/evidence/{evidenceId}/withdraw"
  },
  {
    "operation": "listEvidence",
    "method": "GET",
    "path": "/places/{id}/evidence"
  },
  {
    "operation": "verifyPlace",
    "method": "POST",
    "path": "/places/{id}/verification"
  },
  {
    "operation": "restrictPlace",
    "method": "POST",
    "path": "/places/{id}/restrict"
  },
  {
    "operation": "reinstatePlace",
    "method": "POST",
    "path": "/places/{id}/reinstate"
  },
  {
    "operation": "retirePlace",
    "method": "POST",
    "path": "/places/{id}/retire"
  },
  {
    "operation": "mergePlace",
    "method": "POST",
    "path": "/places/{id}/merge"
  },
  {
    "operation": "correctMerge",
    "method": "POST",
    "path": "/places/{id}/correct-merge"
  },
  {
    "operation": "listHistory",
    "method": "GET",
    "path": "/places/{id}/history"
  },
  {
    "operation": "putRelation",
    "method": "POST",
    "path": "/places/{id}/relations"
  },
  {
    "operation": "withdrawRelation",
    "method": "DELETE",
    "path": "/relations/{id}"
  },
  {
    "operation": "listRelations",
    "method": "GET",
    "path": "/places/{id}/relations"
  },
  {
    "operation": "grantShare",
    "method": "POST",
    "path": "/places/{id}/shares"
  },
  {
    "operation": "listShares",
    "method": "GET",
    "path": "/places/{id}/shares"
  },
  {
    "operation": "revokeShare",
    "method": "DELETE",
    "path": "/shares/{id}"
  },
  {
    "operation": "createPin",
    "method": "POST",
    "path": "/pins"
  },
  {
    "operation": "revisePin",
    "method": "PATCH",
    "path": "/pins/{id}"
  },
  {
    "operation": "getPin",
    "method": "GET",
    "path": "/pins/{id}"
  },
  {
    "operation": "listPins",
    "method": "POST",
    "path": "/pins/query"
  },
  {
    "operation": "detachPin",
    "method": "DELETE",
    "path": "/pins/{id}"
  },
  {
    "operation": "resolvePinIntent",
    "method": "POST",
    "path": "/pins/{id}/intent"
  },
  {
    "operation": "beginAttachment",
    "method": "POST",
    "path": "/pins/{id}/attachments"
  },
  {
    "operation": "claimAttachment",
    "method": "POST",
    "path": "/attachments/{id}/claim"
  },
  {
    "operation": "listAttachments",
    "method": "GET",
    "path": "/pins/{id}/attachments"
  },
  {
    "operation": "getAttachmentIntent",
    "method": "POST",
    "path": "/attachments/{id}/intent"
  },
  {
    "operation": "detachAttachment",
    "method": "DELETE",
    "path": "/attachments/{id}"
  },
  {
    "operation": "geocode",
    "method": "POST",
    "path": "/providers/geocode"
  },
  {
    "operation": "reverseGeocode",
    "method": "POST",
    "path": "/providers/reverse-geocode"
  },
  {
    "operation": "getMapSource",
    "method": "GET",
    "path": "/providers/map-source"
  },
  {
    "operation": "stageImport",
    "method": "POST",
    "path": "/imports"
  },
  {
    "operation": "claimImport",
    "method": "POST",
    "path": "/imports/{id}/claim"
  },
  {
    "operation": "previewImport",
    "method": "POST",
    "path": "/imports/{id}/preview"
  },
  {
    "operation": "commitImport",
    "method": "POST",
    "path": "/imports/{id}/commit"
  },
  {
    "operation": "requestExport",
    "method": "POST",
    "path": "/exports"
  },
  {
    "operation": "getJob",
    "method": "GET",
    "path": "/jobs/{id}"
  },
  {
    "operation": "listJobItems",
    "method": "GET",
    "path": "/jobs/{id}/items"
  },
  {
    "operation": "cancelJob",
    "method": "POST",
    "path": "/jobs/{id}/cancel"
  },
  {
    "operation": "retryJob",
    "method": "POST",
    "path": "/jobs/{id}/retry"
  },
  {
    "operation": "downloadExport",
    "method": "POST",
    "path": "/exports/{id}/download"
  },
  {
    "operation": "redeemDelivery",
    "method": "GET",
    "path": "/delivery/{deliveryRef}"
  },
  {
    "operation": "getProjection",
    "method": "GET",
    "path": "/projection"
  },
  {
    "operation": "exportProjection",
    "method": "GET",
    "path": "/projection"
  },
  {
    "operation": "getSummary",
    "method": "GET",
    "path": "/summary"
  },
  {
    "operation": "getReceipt",
    "method": "GET",
    "path": "/receipts/{requestId}"
  },
  {
    "operation": "applyDisposition",
    "method": "POST",
    "path": "/disposition"
  },
  {
    "operation": "getStatus",
    "method": "GET",
    "path": "/status"
  },
  {
    "operation": "reconcile",
    "method": "POST",
    "path": "/maintenance/reconcile"
  }
] as const
it.each(routes.filter(r=>r.method!=='GET'))('U01: $operation cannot accept a forged caller in an unauthenticated body',async({method,path},i)=>{
 const requestId=id(11000+(routes.findIndex(r=>r.path===path&&r.method===method)))
 const uri=path.replace(/\{[^}]+\}/g,id(11999))
 const response=await h.call(uri,{method,headers:{'content-type':'application/json','Request-Id':requestId},body:JSON.stringify({caller:{tenantId:id(1),subjectId:id(2),assurance:{phishingResistant:true}},scope:{installationId:id(1),kind:'platform'},requestId})},false)
 expect(response.ok).toBe(false)
 expect([400,401,403,404,422]).toContain(response.status)
 // A bare router 404 is not accepted as proof of a protected Location route.
 const problem=await response.json()
 expect(problem.code).toEqual(expect.any(String))
})

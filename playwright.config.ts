import { defineConfig } from '@playwright/test'
const baseURL=process.env.LOCATION_TEST_HTTP_URL
if(process.env.LOCATION_TEST_DISPOSABLE!=='yes'||!baseURL||!['localhost','127.0.0.1','[::1]'].includes(new URL(baseURL).hostname))throw new Error('Disposable loopback host required')
export default defineConfig({testDir:'tests/browser',workers:1,use:{baseURL,extraHTTPHeaders:JSON.parse(process.env.LOCATION_TEST_HTTP_HEADERS??'{}'),trace:'retain-on-failure'},projects:[{name:'chromium',use:{browserName:'chromium'}},{name:'firefox',use:{browserName:'firefox'}},{name:'webkit',use:{browserName:'webkit'}}]})

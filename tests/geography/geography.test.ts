import { beforeAll, describe, expect, it } from 'vitest'
import { geography } from '../fixtures/candidate.js'
import type { Geometry, Accuracy } from '@nuxt-layers/location'

let api: Awaited<ReturnType<typeof geography>>
beforeAll(async () => { api = await geography() })
const accuracy: Accuracy = { method: 'unknown', precision: 'unknown' }
const point = (x: number, y: number): Geometry => ({ kind: 'Point', crs: 'EPSG:4326', dimensions: 2, coordinates: [x,y] })
const ring = [[0,0],[2,0],[2,2],[0,2],[0,0]] as const
const polygon: Geometry = {kind:'Polygon',crs:'EPSG:4326',dimensions:2,coordinates:[ring]}
describe('A02: geometry validation', () => {
  const base = { crs:'EPSG:4326', dimensions:2 } as const
  const valid: Geometry[] = [
    point(180,90), point(-180,-90), point(40,20),
    {...base,kind:'MultiPoint',coordinates:[[0,0],[1,1]]},
    {...base,kind:'LineString',coordinates:[[0,0],[1,1]]},
    {...base,kind:'MultiLineString',coordinates:[[[0,0],[1,1]]]},
    polygon, {...base,kind:'MultiPolygon',coordinates:[[ring]]},
  ]
  it.each(valid)('accepts supported geometry %j', geometry => {
    const result = api.validateGeometry(geometry,accuracy)
    expect(result.ok).toBe(true)
    if (!result.ok) throw new Error(result.error.code)
    expect(result.value.accuracy.horizontalMetres).toBeUndefined()
    expect(result.value.accuracy.method).toBe('unknown')
  })
  it.each([[181,0],[-181,0],[0,91],[0,-91],[NaN,0],[Infinity,0]])('rejects invalid coordinate %s %s',(x,y)=>{
    expect(api.validateGeometry(point(x,y),accuracy)).toMatchObject({ok:false,error:{code:'INVALID_GEOMETRY'}})
  })
  it.each([
    [[0,0],[2,0],[2,2],[0,2]],
    [[0,0],[2,2],[0,2],[2,0],[0,0]],
    [[0,0],[0,0],[0,0],[0,0]],
  ])('rejects invalid ring %j', coordinates=>{
    expect(api.validateGeometry({...polygon,coordinates:[coordinates]} as Geometry,accuracy).ok).toBe(false)
  })
  it('does not swap plausible longitude and latitude',()=>{
    expect(api.validateGeometry(point(40,20),accuracy)).toMatchObject({ok:true,value:{geometry:{coordinates:[40,20]}}})
  })
  it('rejects an unregistered CRS',()=>{
    expect(api.transformGeometry(point(0,0),'EPSG:999999')).toMatchObject({ok:false,error:{code:'UNSUPPORTED_CRS'}})
  })
})
describe('A03: independent spatial reference cases',()=>{
  it('measures the equatorial degree using WGS84 metres',()=>{
    const result=api.calculateSpatial(point(0,0),point(1,0),'distance')
    expect(result).toMatchObject({ok:true,value:{units:'metres',basis:'horizontal-geodesic'}})
    if (!result.ok) throw new Error(result.error.code)
    // WGS84 semi-major axis 6378137 m; broad numerical interval is a test oracle, not a new accuracy guarantee.
    expect(result.value.distanceMetres).toBeGreaterThan(111000)
    expect(result.value.distanceMetres).toBeLessThan(111700)
  })
  it('handles the antimeridian rather than travelling around the globe',()=>{
    const result=api.calculateSpatial(point(179.9,0),point(-179.9,0),'distance')
    if (!result.ok) throw new Error(result.error.code)
    expect(result.value.distanceMetres).toBeGreaterThan(22000)
    expect(result.value.distanceMetres).toBeLessThan(22400)
  })
  it.each([[1,1,false],[0,1,true]])('includes interior and boundary separately', (x,y,boundary)=>{
    expect(api.calculateSpatial(polygon,point(Number(x),Number(y)),'contains')).toMatchObject({ok:true,value:{match:'match',boundary}})
  })
  it('excludes an exterior point',()=>{
    expect(api.calculateSpatial(polygon,point(3,3),'contains')).toMatchObject({ok:true,value:{match:'no-match'}})
  })
  it('has nonnegative symmetric distance for deterministic reference pairs',()=>{
    for(let i=0;i<40;i++){
      const a=point(-170+i*8,-70+i*3), b=point(170-i*7,70-i*2)
      const ab=api.calculateSpatial(a,b,'distance'), ba=api.calculateSpatial(b,a,'distance')
      if(!ab.ok||!ba.ok) throw new Error('Valid pair rejected')
      expect(ab.value.distanceMetres).toBeGreaterThanOrEqual(0)
      expect(ab.value.distanceMetres).toBeCloseTo(ba.value.distanceMetres!,5)
    }
  })
  it('returns zero distance for identical points',()=>{
    expect(api.calculateSpatial(point(12,34),point(12,34),'distance')).toMatchObject({ok:true,value:{distanceMetres:0}})
  })
})
describe('A16: transient device qualification',()=>{
  const now='2026-01-01T00:01:00.000Z'
  const fix={longitude:1,latitude:2,horizontalMetres:100,observedAt:'2026-01-01T00:00:00.000Z'}
  const limits={maxAgeSeconds:60,maxAccuracyMetres:100}
  it('accepts the exact age and accuracy ceilings',()=>expect(api.qualifyDeviceFix(fix,now,limits).ok).toBe(true))
  it('rejects stale fixes',()=>expect(api.qualifyDeviceFix({...fix,observedAt:'2025-12-31T23:59:59.999Z'},now,limits).ok).toBe(false))
  it('rejects inaccurate fixes',()=>expect(api.qualifyDeviceFix({...fix,horizontalMetres:100.01},now,limits).ok).toBe(false))
  it('provides true north without device heading',()=>{
    expect(api.calculateCompass({bearing:0,crs:'EPSG:4326'})).toMatchObject({ok:true,value:{northOffsetDegrees:0,reference:'true'}})
  })
  it('does not qualify unknown magnetic heading',()=>{
    const result=api.calculateCompass({bearing:0,crs:'EPSG:4326',heading:{degrees:15,reference:'magnetic',quality:'unknown',observedAt:now}})
    if(!result.ok) throw new Error(result.error.code)
    expect(result.value.headingTrueDegrees).toBeUndefined()
  })
})

describe('A02/A03: CRS provenance and independent geographic vectors',()=>{
 it('preserves WGS84 identity and explicit source/target CRS',()=>{
  const input=point(1.71605,52.65798)
  const transformed=api.transformGeometry(input,'EPSG:4326')
  expect(transformed).toMatchObject({ok:true,value:{sourceCrs:'EPSG:4326',targetCrs:'EPSG:4326',geometry:{coordinates:input.coordinates}}})
 })
 it('converts a published Ordnance Survey reference area and preserves provenance',()=>{
  // OS worked example easting/northing 651409.903,313177.270. Approximate
  // WGS84 reference 1.71605 E, 52.65798 N. This broad sanity interval
  // does not replace the accepted transformation profile's accuracy evidence.
  const input:Geometry={kind:'Point',crs:'EPSG:27700',dimensions:2,coordinates:[651409.903,313177.270]}
  const result=api.transformGeometry(input,'EPSG:4326')
  if(!result.ok)throw new Error(result.error.code)
  expect(result.value.sourceCrs).toBe('EPSG:27700')
  expect(result.value.targetCrs).toBe('EPSG:4326')
  expect(result.value.transformationVersion).toBeTruthy()
  if(result.value.geometry.kind!=='Point')throw new Error('Unexpected geometry type')
  const [longitude,latitude]=result.value.geometry.coordinates
  expect(Math.abs(longitude-1.71605)).toBeLessThan(.005)
  expect(Math.abs(latitude-52.65798)).toBeLessThan(.005)
  expect(input.coordinates).toEqual([651409.903,313177.270])
 })
 it('rejects a known out-of-coverage projected conversion',()=>{
  expect(api.transformGeometry(point(-120,45),'EPSG:27700').ok).toBe(false)
 })
 it('preserves holes, boundaries and minimum point-to-line distance',()=>{
  const hole=[[.5,.5],[.5,1.5],[1.5,1.5],[1.5,.5],[.5,.5]] as const
  const withHole:Geometry={...polygon,coordinates:[ring,hole]}
  expect(api.calculateSpatial(withHole,point(1,1),'contains')).toMatchObject({ok:true,value:{match:'no-match'}})
  const line:Geometry={kind:'LineString',crs:'EPSG:4326',dimensions:2,coordinates:[[-1,0],[1,0]]}
  const d=api.calculateSpatial(point(0,0),line,'distance')
  expect(d).toMatchObject({ok:true,value:{distanceMetres:0,units:'metres'}})
 })
 it('does not mutate geometry or accuracy inputs on hostile values',()=>{
  const g=Object.freeze(point(181,0)),a=Object.freeze({...accuracy})
  const before=JSON.stringify([g,a])
  expect(api.validateGeometry(g,a).ok).toBe(false)
  expect(JSON.stringify([g,a])).toBe(before)
 })
})

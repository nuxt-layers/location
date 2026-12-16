import { expect,it } from 'vitest'
import type { Geometry,Placement,Result,LocationService,LocationClient,TrustedContext,PlaceCreate,LocationErrorCode } from '@nuxt-layers/location'
import type { PlacePickerProps,PlacePickerEmits,PinPickerProps,PinPickerEmits,MapPinDetailsProps,MapPinDetailsEmits } from '@nuxt-layers/location/presentation'
type Equal<A,B>=(<T>()=>T extends A?1:2) extends (<T>()=>T extends B?1:2)?true:false
type Assert<T extends true>=T
type ClientArgument=Assert<Equal<Parameters<LocationClient['createPlace']>,[input:PlaceCreate]>>
type ServiceArgument=Assert<Equal<Parameters<LocationService['createPlace']>,[c:TrustedContext,i:PlaceCreate]>>
type PlaceCancel=Assert<Equal<PlacePickerEmits['cancel'],[]>>
type PinCancel=Assert<Equal<PinPickerEmits['cancel'],[]>>
type MapClose=Assert<Equal<MapPinDetailsEmits['close'],[]>>
it('A28/A30: compile-time surface cannot accept illegal geometry or caller inputs',()=>{
 const p:Geometry={kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0]}
 const valid:Placement={geometry:p}
 // @ts-expect-error cannot combine point placement and place reference
 const invalid:Placement={geometry:p,placeId:'opaque'}
 // @ts-expect-error horizontal coordinate tuple contains only two values
 const three:Geometry={kind:'Point',crs:'EPSG:4326',dimensions:2,coordinates:[0,0,1]}
 // @ts-expect-error known errors are a closed public union
 const bad:LocationErrorCode='PROVIDER_SECRET'
 expect(valid.geometry).toEqual(p)
 const picker:PlacePickerProps={allowPinned:true}
 const pinPicker:PinPickerProps={disabled:true}
 const details:MapPinDetailsProps={pinId:'opaque'}
 expect([picker.allowPinned,pinPicker.disabled,details.pinId]).toEqual([true,true,'opaque'])
})

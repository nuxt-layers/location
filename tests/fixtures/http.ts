// Real adapter boundary, supplied by the disposable independent Nuxt consumer.
// No route is reimplemented or mocked in the test harness.
export function httpFixture(){
 if(process.env.LOCATION_TEST_DISPOSABLE!=='yes')throw new Error('Explicit disposable host authorisation required')
 const base=new URL(process.env.LOCATION_TEST_HTTP_URL??'')
 if(!['localhost','127.0.0.1','[::1]'].includes(base.hostname))throw new Error('Only a loopback test host is supported')
 const headers=JSON.parse(process.env.LOCATION_TEST_HTTP_HEADERS??'{}') as Record<string,string>
 if(!Object.keys(headers).length)throw new Error('Trusted fixture authentication headers required')
 const call=(path:string,init:RequestInit={},authenticated=true)=>{
  const h=new Headers(authenticated?headers:{})
  new Headers(init.headers).forEach((value,key)=>h.set(key,value))
  return fetch(new URL('/api/location/v1'+path,base),{...init,headers:h,redirect:'manual',signal:AbortSignal.timeout(10000)})
 }
 return {base,call}
}

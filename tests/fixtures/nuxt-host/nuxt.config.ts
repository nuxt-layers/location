export default defineNuxtConfig({
 extends:['@nuxt-layers/location/nuxt',...JSON.parse(process.env.LOCATION_TEST_NUXT_LAYERS??'[]')],
 devServer:{host:'127.0.0.1'},
 devtools:{enabled:false},
})

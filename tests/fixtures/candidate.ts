// Resolve the candidate's declared package exports, not its private source.
// The red phase deliberately fails if the package does not yet expose them.
export const root = () => import('@nuxt-layers/location')
export const geography = () => import('@nuxt-layers/location/geography')

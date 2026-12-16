<script setup lang="ts">
import { PlacePicker, PinPicker, MapPinDetails } from '@nuxt-layers/location/presentation'
import type { PlaceSelection, VersionRef } from '@nuxt-layers/location'
const selected=ref<PlaceSelection>()
const pin=ref<VersionRef>()
const event=ref('none')
</script>
<template>
  <main>
    <h1>Independent Location picker fixture</h1>
    <section aria-label="Place selection">
      <PlacePicker v-model="selected" :allow-pinned="true" @select="event='selected'" @clear="event='cleared'" @cancel="event='cancelled'" />
      <output aria-label="Selected place">{{ selected?.id ?? 'none' }}</output>
    </section>
    <section aria-label="Pin selection">
      <PinPicker v-model="pin" @select="event='pin-selected'" @clear="event='pin-cleared'" @cancel="event='pin-cancelled'" />
      <MapPinDetails v-if="pin" :pin-id="pin.id" @close="pin=undefined" @intent="event='intent'" @error="event='error'" />
    </section>
    <output aria-label="Selection event">{{ event }}</output>
  </main>
</template>

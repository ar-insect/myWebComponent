<template>
  <section class="card">
    <p class="eyebrow">
      Vue 3 + TypeScript
    </p>
    <h1>你好，{{ props.name }}</h1>
    <p class="desc">
      当前计数：{{ count }}
    </p>
    <p class="desc">
      防抖同步：{{ syncedCount }}
    </p>
    <button
      class="button"
      type="button"
      @click="increase"
    >
      点击 +1
    </button>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { CounterService } from './decorators'

const props = withDefaults(
  defineProps<{
    name?: string
  }>(),
  {
    name: 'Web Component'
  }
)

const service = new CounterService(0)
const count = ref(service.value)
const syncedCount = ref(service.value)

service.setOnValueChange((value) => {
  syncedCount.value = value
})

function increase() {
  count.value = service.increment()
  service.notifyValueChange()
}
</script>

<style lang="scss">
:host {
  box-sizing: border-box;
  display: inline-block;
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI',
    sans-serif;
}

*,
*:before,
*:after {
  box-sizing: inherit;
}

.card {
  min-width: 280px;
  padding: 20px;
  border-radius: $radius-card;
  border: 1px solid $color-border;
  background: linear-gradient(180deg, #ffffff 0%, #f7faff 100%);
  box-shadow: $shadow-card;
}

.eyebrow {
  margin: 0 0 8px;
  color: $color-accent;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 8px;
  color: $color-text-main;
  font-size: 24px;
}

.desc {
  margin: 0 0 16px;
  color: $color-text-muted;
}

.button {
  border: 0;
  border-radius: $radius-pill;
  padding: 10px 16px;
  color: #ffffff;
  background: $color-primary;
  cursor: pointer;

  &:hover {
    background: $color-primary-hover;
  }
}
</style>

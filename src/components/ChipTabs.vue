<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  items: { type: Array, required: true },
  modelValue: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const navRef = ref(null)
const tabRefs = ref([])
const pill = ref({ left: 0, width: 0 })
const ready = ref(false)

const activeIndex = computed(() => {
  const index = props.items.findIndex((item) => item.key === props.modelValue)
  return index >= 0 ? index : 0
})

function measure(animate = true) {
  const el = tabRefs.value[activeIndex.value]
  const nav = navRef.value
  if (!el || !nav) return
  const navBox = nav.getBoundingClientRect()
  const box = el.getBoundingClientRect()
  const next = { left: box.left - navBox.left, width: box.width }
  if (animate) pill.value = next
  else {
    pill.value = next
    ready.value = false
    requestAnimationFrame(() => {
      ready.value = true
    })
  }
}

onMounted(async () => {
  await nextTick()
  measure(false)
  window.addEventListener('resize', () => measure(false))
})

watch(
  () => props.modelValue,
  () => requestAnimationFrame(() => measure(true)),
)

function pick(item) {
  emit('update:modelValue', item.key)
}

function onKeydown(event) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  const step = event.key === 'ArrowRight' ? 1 : -1
  const next = (activeIndex.value + step + props.items.length) % props.items.length
  emit('update:modelValue', props.items[next].key)
}

onBeforeUnmount(() => window.removeEventListener('resize', measure))
</script>

<template>
  <nav
    ref="navRef"
    class="pg-tabs pg-tabs-slide pg-chip-tabs"
    aria-label="分类筛选"
    tabindex="0"
    @keydown="onKeydown"
  >
    <span
      class="pg-tab-pill"
      :class="{ 'is-ready': ready }"
      aria-hidden="true"
      :style="{ transform: `translateX(${pill.left}px)`, width: `${pill.width}px` }"
    />
    <button
      v-for="(item, index) in items"
      :key="item.key"
      :ref="(el) => (tabRefs[index] = el)"
      type="button"
      class="pg-tab"
      :class="{ on: item.key === modelValue }"
      @click="pick(item)"
    >
      {{ item.label }}
    </button>
  </nav>
</template>

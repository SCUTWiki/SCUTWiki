<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const tabs = [
  { to: '/wiki', label: '文章' },
  { to: '/files', label: '文件' },
  { to: '/links', label: '链接' },
]

const route = useRoute()
const router = useRouter()
const navRef = ref(null)
const tabRefs = ref([])
const pill = ref({ left: 0, width: 0 })

const activeIndex = computed(() => {
  const index = tabs.findIndex((tab) => route.path === tab.to)
  return index >= 0 ? index : 0
})

function targetOf(index = activeIndex.value) {
  const el = tabRefs.value[index]?.$el || tabRefs.value[index]
  const nav = navRef.value
  if (!el || !nav) return null
  const navBox = nav.getBoundingClientRect()
  const box = el.getBoundingClientRect()
  return { left: box.left - navBox.left, width: box.width }
}

function setTab(el, index) {
  tabRefs.value[index] = el
}

function measure() {
  const target = targetOf()
  if (target) pill.value = target
}

onMounted(async () => {
  await nextTick()
  measure()
  window.addEventListener('resize', measure)
  window.addEventListener('keydown', onKeydown)
})

// 三条路由共用同一个组件，胶囊不会重建，过渡从当前位置开始
watch(activeIndex, () => nextTick(measure))

function go(step) {
  const next = (activeIndex.value + step + tabs.length) % tabs.length
  router.push(tabs[next].to)
}

function onKeydown(event) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
  const el = event.target
  const tag = el?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || el?.isContentEditable) return
  if (el?.closest?.('.pg-chip-tabs')) return
  event.preventDefault()
  go(event.key === 'ArrowRight' ? 1 : -1)
}

onBeforeUnmount(() => {
  window.removeEventListener('resize', measure)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <nav ref="navRef" class="pg-tabs pg-tabs-slide" aria-label="内容汇总">
    <span
      class="pg-tab-pill"
      aria-hidden="true"
      :style="{ transform: `translateX(${pill.left}px)`, width: `${pill.width}px` }"
    />
    <RouterLink
      v-for="(tab, index) in tabs"
      :key="tab.to"
      :ref="(el) => setTab(el, index)"
      class="pg-tab"
      :to="tab.to"
    >
      {{ tab.label }}
    </RouterLink>
  </nav>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useContentStats } from '../../composables/useContentStats'

const emit = defineEmits(['close'])
const router = useRouter()
const { entries } = useContentStats()

function randomEntry() {
  if (!entries.length) return
  router.push(entries[Math.floor(Math.random() * entries.length)].href)
  emit('close')
}
</script>

<template>
  <aside class="hp-panel" aria-label="互动区">
    <header class="hp-panel-head">
      <span class="hp-panel-title">互动</span>
      <button class="hp-panel-close" type="button" aria-label="关闭互动区" @click="$emit('close')">
        ×
      </button>
    </header>

    <button class="hp-panel-btn" type="button" @click="randomEntry">随机摇一篇</button>

    <footer class="hp-panel-foot">{{ entries.length }} 篇</footer>
  </aside>
</template>

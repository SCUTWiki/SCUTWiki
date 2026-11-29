<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useContentStats } from '../../composables/useContentStats'

const emit = defineEmits(['close'])
const router = useRouter()
const { entries } = useContentStats()

const latest = computed(() => entries[0] || null)

function randomEntry() {
  if (!entries.length) return
  router.push(entries[Math.floor(Math.random() * entries.length)].href)
  emit('close')
}

function go(path) {
  router.push(path)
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

    <p class="hp-panel-note">随机逛逛，或者直接去汇总页。</p>

    <button class="hp-panel-btn" type="button" @click="randomEntry">随机看一篇</button>
    <button
      v-if="latest"
      class="hp-panel-btn"
      type="button"
      :title="latest.title"
      @click="go(latest.href)"
    >
      最新：{{ latest.title }}
    </button>
    <button class="hp-panel-btn" type="button" @click="go('/wiki')">全部词条</button>
    <button class="hp-panel-btn" type="button" @click="go('/files')">文件汇总</button>
    <button class="hp-panel-btn" type="button" @click="go('/links')">链接汇总</button>

    <footer class="hp-panel-foot">{{ entries.length }} 篇词条</footer>
  </aside>
</template>

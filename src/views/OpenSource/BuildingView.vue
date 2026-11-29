<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import OpensourceNav from './OpensourceNav.vue'
import './opensource.css'

const route = useRoute()
const title = computed(() => {
  const t = typeof route.query.t === 'string' ? route.query.t : ''
  return t ? `${t} · 还在建设` : '这个页面还在建设'
})
</script>

<template>
  <div class="opensource-page">
    <OpensourceNav current="opensource" />

    <main class="building">
      <div class="building-card">
        <span class="badge">建设中</span>
        <h1>{{ title }}</h1>
        <p>内容正在准备中，先回开源主页看看吧。</p>
        <RouterLink to="/opensource">返回</RouterLink>
      </div>
    </main>
  </div>
</template>

<style scoped>
.opensource-page {
  min-height: 100vh;
  background: #fff;
  color: var(--ink, #0f172a);
  font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif;
}
:global(html[data-theme='dark']) .opensource-page { background: #0c1017; }
</style>

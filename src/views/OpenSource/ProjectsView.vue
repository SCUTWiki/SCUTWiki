<script setup>
import { computed, ref, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import OpensourceNav from './OpensourceNav.vue'
import { PROJECTS, CATS, fmt, normText, scoreProject } from './opensourceData.js'
import { useRings } from './rings.js'
import './opensource.css'

const route = useRoute()
const { syncGroup } = useRings()

const categories = ['全部', ...CATS]
const cat = ref('全部')
const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
const sort = ref('date')
const desc = ref(true)
const collapsed = ref(false)

function sortByState(list) {
  const k = sort.value
  return [...list].sort((a, b) => {
    const va = k === 'date' ? a.date : a[k]
    const vb = k === 'date' ? b.date : b[k]
    if (va < vb) return desc.value ? 1 : -1
    if (va > vb) return desc.value ? -1 : 1
    return 0
  })
}

const list = computed(() => {
  let base = PROJECTS.filter((p) => cat.value === '全部' || p.cat === cat.value)
  const query = normText(q.value)
  if (query) {
    return base
      .map((p) => ({ p, score: scoreProject(p, query) }))
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score || b.p.stars - a.p.stars)
      .map((x) => x.p)
  }
  return sortByState(base)
})

function selectCat(name) {
  cat.value = name
}

watch(cat, () => {
  nextTick(() => syncGroup('.cat-list .cat-item'))
})

function toggleCollapse() {
  collapsed.value = !collapsed.value
}
</script>

<template>
  <div class="opensource-page">
    <OpensourceNav current="opensource" />

    <div class="projects">
      <aside class="cat-rail" :class="{ 'is-collapsed': collapsed }">
        <RouterLink class="rail-home" to="/opensource">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 12H5"></path>
            <path d="m11 18-6-6 6-6"></path>
          </svg>
          返回
        </RouterLink>

        <button class="cat-head" type="button" :aria-expanded="!collapsed" @click="toggleCollapse">
          分类
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6"></path>
          </svg>
        </button>

        <div class="cat-list">
          <button
            v-for="c in categories"
            :key="c"
            class="cat-item"
            :class="{ 'is-active': cat === c }"
            type="button"
            @click="selectCat(c)"
          >
            {{ c }}
          </button>
        </div>

        <RouterLink class="rail-submit" to="/opensource/guide">我要投稿</RouterLink>
      </aside>

      <main class="proj-main">
        <form class="search" role="search" @submit.prevent>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <path d="m20 20-3.5-3.5"></path>
          </svg>
          <input v-model="q" type="search" placeholder="搜索开源项目、文档与工具" />
        </form>

        <div class="filter-bar">
          <span class="filter-label">分类标签：</span>
          <div class="tags">
            <button
              v-for="c in categories"
              :key="c"
              class="tag"
              :class="{ 'is-active': cat === c }"
              type="button"
              @click="selectCat(c)"
            >
              {{ c }}
            </button>
          </div>

          <div class="sort">
            <select class="sort-select" v-model="sort" aria-label="排序方式">
              <option value="date">按时间</option>
              <option value="stars">按星数</option>
              <option value="visits">按访问数</option>
            </select>
            <button
              class="sort-dir"
              :class="{ 'is-desc': desc }"
              type="button"
              aria-label="切换升序 / 降序"
              @click="desc = !desc"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m6 14 6-6 6 6"></path>
              </svg>
            </button>
          </div>
        </div>

        <div class="cards">
          <RouterLink
            v-for="p in list"
            :key="p.name"
            class="card"
            :to="`/opensource/project/${encodeURIComponent(p.name)}`"
          >
            <div class="card-cover" :class="`g-${p.tone}`">
              <span class="glyph">{{ p.glyph }}</span>
              <span class="card-stars">
                <span class="stat">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.9z"/></svg>
                  {{ fmt(p.stars) }}
                </span>
                <span class="sep"></span>
                <span class="stat">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 12S5.7 6.2 12 6.2 21.8 12 21.8 12 18.3 17.8 12 17.8 2.2 12 2.2 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor" stroke="none"/></svg>
                  {{ fmt(p.visits) }}
                </span>
              </span>
            </div>
            <h3>{{ p.name }}</h3>
            <div class="card-author"><span class="up-badge">UP</span>{{ p.author }}<span class="card-date">{{ p.date }}</span></div>
          </RouterLink>
        </div>

        <p v-if="list.length === 0" class="result-empty">没有找到匹配的项目</p>
      </main>
    </div>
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

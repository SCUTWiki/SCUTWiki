<script setup>
import { computed, nextTick, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import '../../assets/pages.css'

import Title from '../../components/Title.vue'
import { useContentStats, formatDate } from '../../composables/useContentStats'
import { parseUnits, highlightElement } from '../../components/searchEngine.js'
import { useReading } from '../../composables/useReading'

const route = useRoute()
const router = useRouter()
const { entries, files } = useContentStats()
const { size, setSize } = useReading()

const sizeOptions = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '标准' },
  { value: 'lg', label: '大' },
]

const entry = computed(() => entries.find((item) => item.slug === route.params.slug))

// 从搜索结果跳转带来的关键词：在正文里高光并定位到首个命中
const searchQuery = computed(() => String(route.query.q || ''))

async function applyHighlight() {
  await nextTick()
  const root = document.querySelector('.pg-doc')
  if (!root || !entry.value) return
  const units = parseUnits(searchQuery.value)
  if (!units.phrases.length) return
  const first = highlightElement(root, units)
  if (first) first.scrollIntoView({ behavior: 'instant', block: 'center' })
}

onMounted(applyHighlight)
watch(() => [route.params.slug, route.query.q], applyHighlight)

// 找不到词条时，列出最新几篇做兜底
const latest = computed(() => entries.slice(0, 4))

// 这篇词条引用的附件（public/files 下的文件可直接打开）
const attachments = computed(() =>
  (entry.value?.files || [])
    .map((path) => files.find((item) => item.path === path))
    .filter(Boolean),
)

// 有来源页就返回上一页；直接打开链接时回词条列表
function goBack() {
  if (window.history.state?.back) router.back()
  else router.push('/wiki')
}
</script>

<template>
  <Title />

  <main class="pg">
    <div class="pg-wrap">
      <header class="pg-hero">
        <a class="pg-back" href="#" @click.prevent="goBack">← 返回上一页</a>
        <span class="pg-eyebrow">{{ entry?.section || 'WIKI' }}</span>
        <h1>{{ entry?.title || '词条不存在' }}</h1>
        <p v-if="entry" class="pg-meta">
          更新于 {{ formatDate(entry.updatedAt) }} · {{ entry.links.length }} 条链接
          <span class="pg-reading" role="group" aria-label="正文字号">
            <button
              v-for="option in sizeOptions"
              :key="option.value"
              type="button"
              :class="{ on: size === option.value }"
              @click="setSize(option.value)"
            >
              {{ option.label }}
            </button>
          </span>
        </p>
      </header>

      <article v-if="entry" class="pg-doc" v-html="entry.html" />

      <section v-if="entry && attachments.length" class="pg-section">
        <h2>附件 · {{ attachments.length }}</h2>
        <ul class="pg-doc-list">
          <li v-for="file in attachments" :key="file.path">
            <a :href="file.url" target="_blank" rel="noopener">
              <b>{{ file.title }}</b>
              <span>{{ file.ext.toUpperCase() }} · 打开 ↗</span>
            </a>
          </li>
        </ul>
      </section>

      <section v-if="!entry" class="pg-section">
        <p class="pg-lead">没有找到这个词条，可能已经被移动或删除。</p>
        <p class="pg-note">下面是最新更新的几篇，也可以直接回到全部词条。</p>

        <ul class="pg-doc-list">
          <li v-for="item in latest" :key="item.slug">
            <RouterLink :to="item.href">
              <b>{{ item.title }}</b>
              <span>{{ formatDate(item.updatedAt) }}</span>
            </RouterLink>
          </li>
        </ul>

        <div class="pg-link-row">
          <RouterLink class="pg-btn" to="/wiki">回到全部词条</RouterLink>
        </div>
      </section>
    </div>
  </main>
</template>

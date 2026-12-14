<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import '../../assets/pages.css'

import Title from '../../components/Title.vue'
import SummaryTabs from '../../components/SummaryTabs.vue'
import ChipTabs from '../../components/ChipTabs.vue'
import { useContentStats, formatDate } from '../../composables/useContentStats'

const route = useRoute()
const { entries, files, links } = useContentStats()

const type = computed(() => {
  if (route.path === '/files') return 'files'
  if (route.path === '/links') return 'links'
  return 'wiki'
})

const hero = computed(() => {
  if (type.value === 'files') {
    return {
      eyebrow: 'FILES / 文件',
      title: '文件汇总',
      lead: `共 ${files.length} 个文件，按更新时间排序。只有在词条 front-matter 的 files: 里登记、且确实存在的文件才会出现在这里。`,
    }
  }
  if (type.value === 'links') {
    return {
      eyebrow: 'LINKS / 链接',
      title: '链接汇总',
      lead: `共 ${links.length} 条外链，按更新时间排序。词条 front-matter 和正文里的链接都会自动去重汇总到这里。`,
    }
  }
  return {
    eyebrow: 'WIKI / 词条',
    title: '全部词条',
    lead: `共 ${entries.length} 篇，按更新时间排序。内容都来自仓库里的 Markdown 文件，提交后自动出现在这里。`,
  }
})

const activeSection = ref('全部')

const sections = computed(() => {
  const names = [...new Set(entries.map((entry) => entry.section))]
  return [{ key: '全部', label: `全部 · ${entries.length}` }].concat(
    names.map((name) => ({
      key: name,
      label: `${name} · ${entries.filter((entry) => entry.section === name).length}`,
    })),
  )
})

const groups = computed(() => {
  const map = new Map()
  for (const entry of entries) {
    if (activeSection.value !== '全部' && entry.section !== activeSection.value) continue
    if (!map.has(entry.section)) map.set(entry.section, [])
    map.get(entry.section).push(entry)
  }
  return [...map.entries()].map(([section, items]) => ({ section, items }))
})

function humanSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
</script>

<template>
  <Title />

  <main class="pg">
    <div class="pg-wrap">
      <header class="pg-hero pg-hero--summary">
        <span class="pg-eyebrow">{{ hero.eyebrow }}</span>
        <h1>{{ hero.title }}</h1>
        <p class="pg-lead">{{ hero.lead }}</p>
      </header>

      <SummaryTabs />

      <template v-if="type === 'wiki'">
        <ChipTabs v-model="activeSection" :items="sections" />

        <section v-for="group in groups" :key="group.section" class="pg-section">
          <h2>{{ group.section }} · {{ group.items.length }}</h2>
          <ul class="pg-doc-list">
            <li v-for="entry in group.items" :key="entry.slug">
              <RouterLink :to="`/wiki/${entry.slug}`">
                <b>{{ entry.title }}</b>
                <span>{{ formatDate(entry.updatedAt) }}</span>
              </RouterLink>
              <p>{{ entry.summary }}</p>
            </li>
          </ul>
        </section>
      </template>

      <template v-else-if="type === 'files'">
        <section class="pg-section">
          <ul v-if="files.length" class="pg-doc-list">
            <li v-for="file in files" :key="file.path">
              <a class="pg-row" :href="file.url" target="_blank" rel="noopener">
                <b>{{ file.title }}</b>
                <span class="pg-row-meta">
                  {{ file.ext.toUpperCase() }}
                  <template v-if="humanSize(file.size)"> · {{ humanSize(file.size) }}</template>
                  <template v-if="file.updatedAt"> · {{ formatDate(file.updatedAt) }}</template>
                  · 打开 ↗
                </span>
              </a>
            </li>
          </ul>
          <p v-else class="pg-note">还没有登记任何文件。</p>
        </section>
      </template>

      <template v-else>
        <section class="pg-section">
          <ul v-if="links.length" class="pg-doc-list">
            <li v-for="link in links" :key="link.url">
              <a :href="link.url" target="_blank" rel="noopener">
                <b>{{ link.title && link.title !== link.url ? link.title : (link.host || link.url) }}</b>
                <span>{{ link.host }} · {{ formatDate(link.updatedAt) }}</span>
              </a>
            </li>
          </ul>
          <p v-else class="pg-note">还没有登记任何外链。</p>
        </section>
      </template>
    </div>
  </main>
</template>

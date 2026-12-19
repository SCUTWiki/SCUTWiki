<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import '../../assets/home.css'
import '../../assets/pages.css'
import Title from '../../components/Title.vue'
import { formatDate } from '../../composables/useContentStats'
import {
  MORE_THRESHOLD,
  PAGE_SIZE,
  PREVIEW_SIZE,
  groupById,
  searchGroups,
} from '../../search/index.js'

const route = useRoute()
const router = useRouter()

const keyword = ref(String(route.query.q || ''))
const inputRef = ref(null)
let timer = null

/** 输入即搜（防抖），不写历史，避免退格时堆一串记录 */
watch(keyword, (value) => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    const next = value.trim()
    if (next === String(route.query.q || '')) return
    router.replace({ path: '/search', query: next ? { q: next } : {} })
  }, 180)
})

/** 从地址栏回退、或从别处带 q 进来时，把输入框同步回来 */
watch(
  () => route.query.q,
  (value) => {
    const next = String(value || '')
    if (next !== keyword.value.trim()) keyword.value = next
  },
)

onMounted(() => {
  inputRef.value?.focus()
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

const search = computed(() => searchGroups(keyword.value))
const hasQuery = computed(() => keyword.value.trim().length > 0)

const activeId = computed(() => String(route.query.cat || ''))
const activeGroup = computed(() => (activeId.value ? groupById(search.value, activeId.value) : null))

const page = computed(() => {
  const raw = Number.parseInt(String(route.query.page || '1'), 10)
  return Number.isFinite(raw) && raw > 1 ? raw : 1
})
const pageCount = computed(() =>
  activeGroup.value ? Math.max(1, Math.ceil(activeGroup.value.total / PAGE_SIZE)) : 1,
)
const pageItems = computed(() => {
  if (!activeGroup.value) return []
  const from = (page.value - 1) * PAGE_SIZE
  return activeGroup.value.items.slice(from, from + PAGE_SIZE)
})
/** 整组都没有日期时（联系人、服务、群聊），表格不显示日期列 */
const hasDate = computed(() =>
  activeGroup.value ? activeGroup.value.items.some((item) => item.date) : false,
)

const KIND_LABEL = {
  entry: '词条',
  college: '学院',
  counselor: '辅导员',
  teacher: '导师',
  utility: '水电',
  express: '快递',
  group: '群聊',
}

/** 展开中的条目（结构化条目点开看全文） */
const expandedId = ref('')
const copyTip = ref('')
let copyTimer = null

watch([keyword, activeId, page], () => {
  expandedId.value = ''
})

function submitNow() {
  if (timer) clearTimeout(timer)
  const next = keyword.value.trim()
  router.replace({ path: '/search', query: next ? { q: next } : {} })
}

function clearKeyword() {
  keyword.value = ''
  nextTick(() => inputRef.value?.focus())
}

function openGroup(group) {
  router.push({ path: '/search', query: { q: keyword.value.trim(), cat: group.id } })
}

function backToGroups() {
  router.push({ path: '/search', query: { q: keyword.value.trim() } })
}

function goPage(target) {
  const next = Math.min(Math.max(1, target), pageCount.value)
  if (next === page.value) return
  // 翻页只换 query，保持当前视线位置（路由层已对仅 page 变化放行）
  router.replace({
    path: '/search',
    query: { q: keyword.value.trim(), cat: activeId.value, page: String(next) },
  })
}

/** 词条跳对应页面（带 q 定位高亮）；结构化条目没有独立页面，就地展开全文 */
function open(item) {
  if (item.kind === 'entry') {
    router.push({ path: item.href, query: { q: keyword.value.trim() } })
    return
  }
  expandedId.value = expandedId.value === item.id ? '' : item.id
}

function toggle(item) {
  if (item.kind === 'entry') {
    open(item)
    return
  }
  expandedId.value = expandedId.value === item.id ? '' : item.id
}

async function copyDetail(item) {
  const lines = (item.detail || []).map((row) => `${row.label}：${row.value}`)
  const text = [`${item.title}`, ...lines].join('\n')
  try {
    await navigator.clipboard.writeText(text)
    copyTip.value = item.id
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copyTip.value = '' }, 1600)
  } catch {
    copyTip.value = ''
  }
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <div class="se-page">
    <Title />

    <main class="se-main">
      <form class="se-box" role="search" @submit.prevent="submitNow">
        <svg class="se-box-icon" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="8.6" cy="8.6" r="5.6" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path d="M12.9 12.9L17 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <input
          ref="inputRef"
          v-model="keyword"
          class="se-box-input"
          type="search"
          placeholder="搜索词条、服务、联系方式、群号…"
          aria-label="站内搜索"
        />
        <button
          v-if="keyword"
          class="se-box-clear"
          type="button"
          aria-label="清空"
          @click="clearKeyword"
        >
          ×
        </button>
        <button class="se-box-go" type="submit">搜索</button>
      </form>

      <!-- 分组预览 -->
      <template v-if="!activeGroup">
        <div class="se-summary">
          <template v-if="!hasQuery">输入关键词，搜索全站词条、服务与联系方式</template>
          <template v-else-if="search.total">
            共 <b>{{ search.total }}</b> 条结果
            <span v-if="search.groups.length">· {{ search.groups.length }} 个分类</span>
            <span v-if="search.truncated" class="se-cap">
              · 按相关度显示前 {{ search.shown }} 条
            </span>
          </template>
        </div>

        <section v-for="group in search.groups" :key="group.id" class="se-group">
          <header class="se-group-head">
            <h2>{{ group.label }}</h2>
            <span class="se-badge">{{ group.total }}</span>
            <span class="se-group-hint">{{ group.hint }}</span>
          </header>

          <ul class="se-list">
            <li v-for="item in group.items.slice(0, PREVIEW_SIZE)" :key="item.id">
              <a
                v-if="item.kind === 'entry'"
                class="se-item"
                :href="item.href"
                @click.prevent="open(item)"
              >
                <span class="se-ico" :data-kind="item.kind">
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path
                      d="M5 3.2h7.2L15.6 6.6V16.8H5Z"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linejoin="round"
                    />
                    <path d="M12 3.4v3.4h3.4M7.2 10h6.2M7.2 12.8h4.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                  </svg>
                </span>
                <span class="se-body">
                  <span class="se-row">
                    <b class="se-title">{{ item.title }}</b>
                    <span v-if="item.date" class="se-date">{{ formatDate(item.date) }}</span>
                  </span>
                  <span v-if="item.meta" class="se-meta">{{ item.meta }}</span>
                  <span v-if="item.snippet" class="se-snip">{{ item.snippet }}</span>
                </span>
              </a>

              <button
                v-else
                class="se-item se-item-btn"
                type="button"
                :aria-expanded="expandedId === item.id"
                @click="toggle(item)"
              >
                <span class="se-ico" :data-kind="item.kind">
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path
                      d="M5 3.2h7.2L15.6 6.6V16.8H5Z"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linejoin="round"
                    />
                    <path d="M12 3.4v3.4h3.4M7.2 10h6.2M7.2 12.8h4.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                  </svg>
                </span>
                <span class="se-body">
                  <span class="se-row">
                    <b class="se-title">{{ item.title }}</b>
                    <span class="se-kind-inline">{{ KIND_LABEL[item.kind] || item.kind }}</span>
                    <span class="se-chevron" :class="{ 'is-open': expandedId === item.id }" aria-hidden="true">⌄</span>
                  </span>
                  <span v-if="item.meta" class="se-meta">{{ item.meta }}</span>
                  <span v-if="item.snippet" class="se-snip">{{ item.snippet }}</span>
                </span>
              </button>

              <div v-if="expandedId === item.id" class="se-detail">
                <dl>
                  <div v-for="row in item.detail" :key="row.label" class="se-detail-row">
                    <dt>{{ row.label }}</dt>
                    <dd>{{ row.value }}</dd>
                  </div>
                </dl>
                <div class="se-detail-foot">
                  <button type="button" class="se-mini" @click="copyDetail(item)">
                    {{ copyTip === item.id ? '已复制' : '复制信息' }}
                  </button>
                  <RouterLink class="se-mini" :to="item.href">在联系页查看</RouterLink>
                </div>
              </div>
            </li>
          </ul>

          <button v-if="group.total >= MORE_THRESHOLD" class="se-more" type="button" @click="openGroup(group)">
            查看 {{ group.total }} 条搜索结果
          </button>
        </section>

        <div v-if="hasQuery && !search.total" class="se-empty">
          <p class="se-empty-title">暂无相关内容</p>
          <p class="se-empty-sub">换个更短的关键词试试，比如「快递」「社团」「辅导员」</p>
        </div>
      </template>

      <!-- 分类全量表格 -->
      <template v-else>
        <div class="se-table-head">
          <button class="se-back" type="button" @click="backToGroups">← 返回全部分类</button>
          <h2>
            {{ activeGroup.label }}
            <span class="se-badge">{{ activeGroup.total }}</span>
          </h2>
          <span class="se-group-hint">{{ activeGroup.hint }}</span>
        </div>

        <div class="se-table-wrap">
          <table class="se-table">
            <thead>
              <tr>
                <th class="se-col-name">名称</th>
                <th>摘要</th>
                <th v-if="hasDate" class="se-col-date">日期</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="item in pageItems" :key="item.id">
                <tr>
                  <td class="se-col-name">
                    <a :href="item.href" @click.prevent="toggle(item)">{{ item.title }}</a>
                    <span class="se-kind">{{ KIND_LABEL[item.kind] || item.kind }}</span>
                  </td>
                  <td class="se-col-meta">{{ item.meta || '—' }}</td>
                  <td v-if="hasDate" class="se-col-date">{{ item.date ? formatDate(item.date) : '—' }}</td>
                </tr>
                <tr v-if="expandedId === item.id" class="se-detail-tr">
                  <td :colspan="hasDate ? 3 : 2">
                    <dl class="se-detail-inline">
                      <div v-for="row in item.detail" :key="row.label" class="se-detail-row">
                        <dt>{{ row.label }}</dt>
                        <dd>{{ row.value }}</dd>
                      </div>
                    </dl>
                    <div class="se-detail-foot">
                      <button type="button" class="se-mini" @click="copyDetail(item)">
                        {{ copyTip === item.id ? '已复制' : '复制信息' }}
                      </button>
                      <RouterLink class="se-mini" :to="item.href">在联系页查看</RouterLink>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <nav v-if="pageCount > 1" class="se-pager">
          <button type="button" :disabled="page <= 1" @click="goPage(page - 1)">上一页</button>
          <span>第 {{ page }} / {{ pageCount }} 页</span>
          <button type="button" :disabled="page >= pageCount" @click="goPage(page + 1)">下一页</button>
        </nav>
      </template>
    </main>
  </div>
</template>

<style>
/* 搜索页底色跟随皮肤；#app 不再单独居中，和其余内页保持同一版心 */
body:has(.se-page) {
  background: var(--ik-bg, #181818);
}

html[data-theme='light'] body:has(.se-page) {
  background: var(--ik-bg, #f6f3ea);
}
</style>

<style scoped>
.se-page {
  background: var(--hp-bg);
  min-height: 100vh;
  padding-bottom: 72px;
}

.se-head {
  min-height: 196px;
  height: 196px;
  display: block;
  /* 全局 .hp-head 是 width:100vw + 负外边距（为首页铺满设计），这里回到容器宽度，
     再由 .hp-band 自己铺满整屏，避免 #app 居中后绿带整体右移 */
  width: auto;
  margin-left: 0;
}

.se-head .hp-band {
  height: 196px;
  /* #app 居中后绿带要重新铺满整屏，否则两侧会露出底色 */
  width: 100vw;
  left: 50%;
  right: auto;
  transform: translateX(-50%);
}

.se-head .hp-brand {
  top: 24px;
}

/* 全局样式给窄屏品牌文字设了深色 text-fill，这条绿带上要用当前色 */
.se-head .hp-brand h1,
.se-head .hp-brand p {
  -webkit-text-fill-color: currentColor;
}

/* 搜索框：进入内容区顶部，和结果同一版心，使用站点令牌 */
.se-box {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 720px;
  height: 52px;
  margin: 0 auto 24px;
  padding: 0 8px 0 18px;
  border-radius: 999px;
  border: 1px solid var(--ik-line, rgba(242, 239, 228, 0.22));
  background: var(--ik-surface, rgba(15, 26, 21, 0.55));
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.se-box:focus-within {
  border-color: var(--ik-blue, rgba(67, 181, 129, 0.75));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ik-blue, #3c6f9c) 16%, transparent);
}

.se-box-icon {
  width: 18px;
  height: 18px;
  flex: none;
  color: var(--ik-muted, rgba(242, 239, 228, 0.7));
}

.se-box-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  background: transparent;
  outline: none;
  color: var(--ik-ink, var(--hp-cream));
  font-size: 14px;
  font-family: inherit;
}

.se-box-input::placeholder {
  color: var(--ik-muted, rgba(242, 239, 228, 0.42));
}

.se-box-input::-webkit-search-cancel-button {
  display: none;
}

.se-box-clear {
  flex: none;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background: var(--ik-surface-2, rgba(242, 239, 228, 0.14));
  color: var(--ik-muted, var(--hp-cream));
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}

.se-box-clear:hover { color: var(--ik-ink, var(--hp-cream)); }

.se-box-go {
  flex: none;
  height: 36px;
  padding: 0 18px;
  border: none;
  border-radius: 999px;
  background: var(--ik-ink, var(--hp-green));
  color: var(--ik-bg, #0f1a15);
  font-size: 13px;
  font-weight: 650;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.se-box-go:hover {
  background: var(--ik-blue, #52cca0);
  color: #fff;
}

.se-theme {
  position: absolute;
  right: 48px;
  top: 80px;
  z-index: 2;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1px solid rgba(242, 239, 228, 0.22);
  background: rgba(15, 26, 21, 0.5);
  color: var(--hp-cream);
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}

.se-theme:hover {
  border-color: rgba(67, 181, 129, 0.7);
  color: var(--hp-green);
}

.se-theme svg {
  width: 20px;
  height: 20px;
}

.se-main {
  width: 100%;
  max-width: 940px;
  margin: 0 auto;
  padding: 28px 24px 0;
  box-sizing: border-box;
}

.se-summary {
  color: var(--hp-cream);
  opacity: 0.66;
  font-size: 13.5px;
  letter-spacing: 0.02em;
  margin-bottom: 20px;
}

.se-summary b {
  color: var(--hp-green);
  font-weight: 700;
}

.se-group {
  padding: 20px 0 8px;
  border-top: 1px solid rgba(242, 239, 228, 0.12);
}

.se-group-head {
  display: flex;
  align-items: baseline;
  gap: 9px;
  margin-bottom: 6px;
}

.se-group-head h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--hp-cream);
  letter-spacing: 0.04em;
}

.se-badge {
  display: inline-block;
  min-width: 20px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(67, 181, 129, 0.18);
  color: var(--hp-green);
  font-size: 11.5px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
}

.se-group-hint {
  color: var(--hp-cream);
  opacity: 0.32;
  font-size: 12px;
}

.se-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.se-item {
  display: flex;
  gap: 12px;
  padding: 11px 12px;
  border-radius: 10px;
  text-decoration: none;
  transition: background 0.16s ease;
}

.se-item:hover {
  background: rgba(242, 239, 228, 0.07);
}

.se-ico {
  flex: none;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: rgba(242, 239, 228, 0.08);
  color: var(--hp-green);
}

.se-ico svg {
  width: 16px;
  height: 16px;
}

.se-ico[data-kind='group'] {
  color: #7cc6ff;
}

.se-ico[data-kind='counselor'],
.se-ico[data-kind='college'],
.se-ico[data-kind='teacher'] {
  color: #f0c674;
}

.se-body {
  min-width: 0;
  flex: 1;
  display: block;
}

.se-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.se-title {
  color: var(--hp-cream);
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.se-date {
  margin-left: auto;
  flex: none;
  color: var(--hp-cream);
  opacity: 0.34;
  font-size: 11.5px;
}

.se-meta {
  display: block;
  margin-top: 1px;
  color: var(--hp-green);
  opacity: 0.72;
  font-size: 11.5px;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.se-snip {
  display: block;
  margin-top: 2px;
  color: var(--hp-cream);
  opacity: 0.52;
  font-size: 12.5px;
  line-height: 1.6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.se-more {
  margin: 4px 0 2px 54px;
  padding: 0;
  border: none;
  background: none;
  color: var(--hp-green);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
}

/* 结构化条目：按钮化 + 展开全文 */
.se-item-btn {
  width: 100%;
  border: none;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
  color: inherit;
}

.se-kind-inline {
  flex: none;
  padding: 0 5px;
  border-radius: 4px;
  background: rgba(67, 181, 129, 0.14);
  color: var(--hp-green);
  font-size: 10.5px;
  line-height: 16px;
}

.se-chevron {
  margin-left: auto;
  flex: none;
  color: var(--hp-cream);
  opacity: 0.36;
  font-size: 14px;
  transition: transform 0.18s ease, opacity 0.18s ease;
}

.se-chevron.is-open {
  transform: rotate(180deg);
  opacity: 0.75;
}

.se-detail {
  margin: 2px 0 6px 54px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid rgba(242, 239, 228, 0.12);
  background: rgba(242, 239, 228, 0.035);
}

.se-detail dl {
  margin: 0;
  display: grid;
  gap: 6px;
}

.se-detail-row {
  display: flex;
  gap: 10px;
  font-size: 12.5px;
  line-height: 1.6;
}

.se-detail-row dt {
  flex: none;
  width: 52px;
  color: var(--hp-cream);
  opacity: 0.42;
}

.se-detail-row dd {
  margin: 0;
  color: var(--hp-cream);
  opacity: 0.86;
  word-break: break-all;
}

.se-detail-foot {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.se-mini {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(242, 239, 228, 0.18);
  background: none;
  color: var(--hp-cream);
  font-size: 11.5px;
  font-family: inherit;
  text-decoration: none;
  cursor: pointer;
}

.se-mini:hover {
  border-color: rgba(67, 181, 129, 0.6);
  color: var(--hp-green);
}

.se-detail-tr > td {
  background: rgba(242, 239, 228, 0.035);
  padding-top: 4px;
}

.se-detail-inline {
  margin: 0;
  display: grid;
  gap: 6px;
}

.se-cap {
  color: var(--hp-cream);
  opacity: 0.5;
}

.se-more:hover {
  text-decoration: underline;
}

.se-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: min(42vh, 380px);
  padding: 32px 24px;
  text-align: center;
}

.se-empty-title {
  margin: 0;
  color: var(--hp-cream);
  opacity: 0.72;
  font-size: 15px;
  letter-spacing: 0.04em;
}

.se-empty-sub {
  margin: 8px 0 0;
  color: var(--hp-cream);
  opacity: 0.38;
  font-size: 12.5px;
}

/* 表格视图 */
.se-table-head {
  margin-bottom: 16px;
}

.se-back {
  display: block;
  padding: 0;
  border: none;
  background: none;
  color: var(--hp-cream);
  opacity: 0.55;
  font-size: 12.5px;
  font-family: inherit;
  cursor: pointer;
  margin-bottom: 10px;
}

.se-back:hover {
  opacity: 0.9;
  color: var(--hp-green);
}

.se-table-head h2 {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin: 0 10px 0 0;
  font-size: 19px;
  color: var(--hp-cream);
  letter-spacing: 0.04em;
}

.se-table-wrap {
  border: 1px solid rgba(242, 239, 228, 0.14);
  border-radius: 12px;
  overflow: hidden;
}

.se-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.se-table thead th {
  padding: 11px 14px;
  text-align: left;
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--hp-cream);
  opacity: 0.55;
  background: rgba(242, 239, 228, 0.05);
  border-bottom: 1px solid rgba(242, 239, 228, 0.12);
}

.se-table tbody td {
  padding: 12px 14px;
  color: var(--hp-cream);
  opacity: 0.82;
  border-bottom: 1px solid rgba(242, 239, 228, 0.07);
  vertical-align: top;
  line-height: 1.55;
}

.se-table tbody tr:last-child td {
  border-bottom: none;
}

.se-table tbody tr:hover td {
  background: rgba(242, 239, 228, 0.045);
}

.se-table a {
  color: var(--hp-cream);
  text-decoration: none;
  font-weight: 600;
}

.se-table a:hover {
  color: var(--hp-green);
}

.se-kind {
  display: inline-block;
  margin-left: 8px;
  padding: 0 6px;
  border-radius: 4px;
  background: rgba(67, 181, 129, 0.14);
  color: var(--hp-green);
  font-size: 10.5px;
  line-height: 17px;
  vertical-align: 1px;
}

.se-col-name {
  width: 36%;
}

.se-col-meta {
  word-break: break-all;
}

.se-col-date {
  width: 96px;
  text-align: right;
  white-space: nowrap;
}

.se-pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 20px 0 0;
  color: var(--hp-cream);
  opacity: 0.7;
  font-size: 12.5px;
}

.se-pager button {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(242, 239, 228, 0.2);
  background: none;
  color: var(--hp-cream);
  font-size: 12.5px;
  font-family: inherit;
  cursor: pointer;
}

.se-pager button:hover:not(:disabled) {
  border-color: rgba(67, 181, 129, 0.7);
  color: var(--hp-green);
}

.se-pager button:disabled {
  opacity: 0.35;
  cursor: default;
}

/* 浅色主题 */
html[data-theme='light'] .se-page {
  background: #f6f3ea;
}

/* 浅色主题下这条绿带仍是深绿，品牌文字保持米白 */
html[data-theme='light'] .se-head .hp-brand h1 {
  color: #f2efe4;
}

html[data-theme='light'] .se-head .hp-brand h1 em {
  color: #9ef0c8;
}

html[data-theme='light'] .se-head .hp-brand p {
  color: rgba(242, 239, 228, 0.6);
}

html[data-theme='light'] .se-box,
html[data-theme='light'] .se-theme {
  background: rgba(255, 255, 255, 0.72);
  border-color: rgba(15, 26, 21, 0.16);
}

html[data-theme='light'] .se-box:focus-within {
  border-color: rgba(30, 138, 96, 0.7);
  box-shadow: 0 0 0 3px rgba(30, 138, 96, 0.14);
}

html[data-theme='light'] .se-box-icon,
html[data-theme='light'] .se-theme {
  color: #2b3a32;
}

html[data-theme='light'] .se-box-input {
  color: #13221b;
}

html[data-theme='light'] .se-box-input::placeholder {
  color: rgba(19, 34, 27, 0.38);
}

html[data-theme='light'] .se-box-clear {
  background: rgba(15, 26, 21, 0.1);
  color: #13221b;
}

html[data-theme='light'] .se-box-go {
  background: #1e8a60;
  color: #f6f3ea;
}

html[data-theme='light'] .se-box-go:hover {
  background: #19714f;
}

html[data-theme='light'] .se-summary,
html[data-theme='light'] .se-group-hint,
html[data-theme='light'] .se-empty,
html[data-theme='light'] .se-back,
html[data-theme='light'] .se-pager {
  color: #13221b;
  opacity: 0.55;
}

html[data-theme='light'] .se-summary b {
  color: #1e8a60;
  opacity: 1;
}

/* 空结果提示在浅色下也要看得见 */
html[data-theme='light'] .se-empty-title {
  color: #13221b;
  opacity: 0.82;
}

html[data-theme='light'] .se-empty-sub {
  color: #13221b;
  opacity: 0.5;
}

html[data-theme='light'] .se-group {
  border-top-color: rgba(15, 26, 21, 0.12);
}

html[data-theme='light'] .se-group-head h2,
html[data-theme='light'] .se-title,
html[data-theme='light'] .se-table-head h2,
html[data-theme='light'] .se-table a {
  color: #13221b;
}

html[data-theme='light'] .se-badge {
  background: rgba(30, 138, 96, 0.13);
  color: #1e8a60;
}

html[data-theme='light'] .se-item:hover {
  background: rgba(15, 26, 21, 0.05);
}

html[data-theme='light'] .se-ico {
  background: rgba(15, 26, 21, 0.06);
  color: #1e8a60;
}

html[data-theme='light'] .se-meta {
  color: #16794f;
  opacity: 1;
}

html[data-theme='light'] .se-snip {
  color: #13221b;
  opacity: 0.6;
}

html[data-theme='light'] .se-date {
  color: #13221b;
  opacity: 0.4;
}

html[data-theme='light'] .se-more {
  color: #1e8a60;
}

html[data-theme='light'] .se-table-wrap {
  border-color: rgba(15, 26, 21, 0.14);
  background: rgba(255, 255, 255, 0.6);
}

html[data-theme='light'] .se-table thead th {
  color: #13221b;
  opacity: 0.62;
  background: rgba(15, 26, 21, 0.045);
  border-bottom-color: rgba(15, 26, 21, 0.12);
}

html[data-theme='light'] .se-table tbody td {
  color: #13221b;
  border-bottom-color: rgba(15, 26, 21, 0.07);
}

html[data-theme='light'] .se-table tbody tr:hover td {
  background: rgba(15, 26, 21, 0.035);
}

html[data-theme='light'] .se-kind {
  background: rgba(30, 138, 96, 0.12);
  color: #1e8a60;
}

html[data-theme='light'] .se-pager button {
  border-color: rgba(15, 26, 21, 0.2);
  color: #13221b;
}

html[data-theme='light'] .se-detail {
  border-color: rgba(15, 26, 21, 0.12);
  background: rgba(15, 26, 21, 0.035);
}

html[data-theme='light'] .se-detail-tr > td {
  background: rgba(15, 26, 21, 0.035);
}

html[data-theme='light'] .se-detail-row dt,
html[data-theme='light'] .se-detail-row dd,
html[data-theme='light'] .se-chevron {
  color: #13221b;
}

html[data-theme='light'] .se-detail-row dd {
  opacity: 0.9;
}

html[data-theme='light'] .se-mini {
  border-color: rgba(15, 26, 21, 0.16);
  color: #13221b;
}

html[data-theme='light'] .se-mini:hover {
  border-color: rgba(30, 138, 96, 0.6);
  color: #1e8a60;
}

html[data-theme='light'] .se-kind-inline {
  background: rgba(30, 138, 96, 0.12);
  color: #1e8a60;
}

html[data-theme='light'] .se-cap {
  color: #13221b;
  opacity: 0.55;
}

@media (max-width: 820px) {
  .se-head {
    min-height: 172px;
    height: 172px;
  }

  .se-head .hp-band {
    height: 172px;
  }

  /* 窄屏下品牌块回到文档流，需要抬到绿带之上 */
  .se-head .hp-brand {
    position: relative;
    top: auto;
    left: auto;
    z-index: 3;
  }

  .se-group-head {
    flex-wrap: wrap;
    row-gap: 2px;
  }

  .se-group-head h2 {
    white-space: nowrap;
  }

  .se-group-hint {
    display: none;
  }

  .se-box {
    height: 48px;
    padding-left: 16px;
  }

  .se-theme {
    right: 20px;
    top: 22px;
    width: 40px;
    height: 40px;
  }

  .se-main {
    padding: 20px 16px 0;
  }

  .se-table {
    font-size: 12.5px;
  }

  .se-col-name {
    width: 44%;
  }

  .se-col-date {
    display: none;
  }
}

/* ink 皮肤：搜索页统一用站点蓝灰令牌（覆盖上面的旧绿版规则） */
html[data-skin='ink'] .se-page { background: var(--ik-bg); color: var(--ik-ink); }
html[data-skin='ink'] .se-page .se-box { background: var(--ik-surface); border-color: var(--ik-line); }
html[data-skin='ink'] .se-page .se-box:focus-within {
  border-color: var(--ik-blue);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ik-blue) 16%, transparent);
}
html[data-skin='ink'] .se-page .se-box-icon { color: var(--ik-muted); }
html[data-skin='ink'] .se-page .se-box-input { color: var(--ik-ink); }
html[data-skin='ink'] .se-page .se-box-input::placeholder { color: var(--ik-muted); }
html[data-skin='ink'] .se-page .se-box-clear { background: var(--ik-surface-2); color: var(--ik-muted); }
html[data-skin='ink'] .se-page .se-box-go { background: var(--ik-ink); color: var(--ik-bg); }
html[data-skin='ink'] .se-page .se-box-go:hover { background: var(--ik-blue); color: #fff; }
html[data-skin='ink'] .se-page .se-summary,
html[data-skin='ink'] .se-page .se-group-hint,
html[data-skin='ink'] .se-page .se-empty,
html[data-skin='ink'] .se-page .se-back,
html[data-skin='ink'] .se-page .se-pager { color: var(--ik-muted); opacity: 1; }
html[data-skin='ink'] .se-page .se-summary b { color: var(--ik-blue); opacity: 1; }
html[data-skin='ink'] .se-page .se-empty-title { color: var(--ik-ink); opacity: 1; }
html[data-skin='ink'] .se-page .se-empty-sub { color: var(--ik-muted); opacity: 1; }
html[data-skin='ink'] .se-page .se-group { border-top-color: var(--ik-line); }
html[data-skin='ink'] .se-page .se-group-head h2,
html[data-skin='ink'] .se-page .se-title,
html[data-skin='ink'] .se-page .se-table-head h2,
html[data-skin='ink'] .se-page .se-table a { color: var(--ik-ink); }
html[data-skin='ink'] .se-page .se-badge { background: color-mix(in srgb, var(--ik-blue) 14%, transparent); color: var(--ik-blue); }
html[data-skin='ink'] .se-page .se-item:hover { background: var(--ik-surface-2); }
html[data-skin='ink'] .se-page .se-ico { background: var(--ik-surface-2); color: var(--ik-blue); }
html[data-skin='ink'] .se-page .se-ico[data-kind] { color: var(--ik-blue); }
html[data-skin='ink'] .se-page .se-meta { color: var(--ik-blue); opacity: 1; }
html[data-skin='ink'] .se-page .se-snip { color: var(--ik-muted); opacity: 1; }
html[data-skin='ink'] .se-page .se-date { color: var(--ik-muted); opacity: 1; }
html[data-skin='ink'] .se-page .se-more { color: var(--ik-blue); }
html[data-skin='ink'] .se-page .se-table-wrap { border-color: var(--ik-line); background: var(--ik-surface); }
html[data-skin='ink'] .se-page .se-table thead th {
  color: var(--ik-muted); opacity: 1; background: var(--ik-surface-2); border-bottom-color: var(--ik-line);
}
html[data-skin='ink'] .se-page .se-table tbody td { color: var(--ik-ink); border-bottom-color: var(--ik-line); }
html[data-skin='ink'] .se-page .se-table tbody tr:hover td { background: var(--ik-surface-2); }
html[data-skin='ink'] .se-page .se-kind,
html[data-skin='ink'] .se-page .se-kind-inline { background: color-mix(in srgb, var(--ik-blue) 14%, transparent); color: var(--ik-blue); }
html[data-skin='ink'] .se-page .se-pager button { border-color: var(--ik-line-2); color: var(--ik-ink); }
html[data-skin='ink'] .se-page .se-detail { border-color: var(--ik-line); background: var(--ik-surface-2); }
html[data-skin='ink'] .se-page .se-detail-tr > td { background: var(--ik-surface-2); }
html[data-skin='ink'] .se-page .se-detail-row dt { color: var(--ik-muted); opacity: 1; }
html[data-skin='ink'] .se-page .se-detail-row dd { color: var(--ik-ink); opacity: 1; }
html[data-skin='ink'] .se-page .se-chevron { color: var(--ik-muted); opacity: 0.7; }
html[data-skin='ink'] .se-page .se-mini { border-color: var(--ik-line-2); color: var(--ik-ink); }
html[data-skin='ink'] .se-page .se-mini:hover { border-color: var(--ik-blue); color: var(--ik-blue); }
html[data-skin='ink'] .se-page .se-cap { color: var(--ik-muted); opacity: 1; }
</style>

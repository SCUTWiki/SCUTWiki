<script setup>
/**
 * 组织模块（参照 College/WikiHome.vue 的视觉模式）：
 *   /club          板块选择页：快速进入卡片 + 全部目录
 *   /club/<sub>    板块页：顶部返回 + 板块切换 + 正文
 *
 * 内容来自 src/content/organization/<submodule>/*.md
 */
import { computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Title from '../../components/Title.vue'
import ClubGameBoard from './ClubGameBoard.vue'
import ClubDirectory from './ClubDirectory.vue'
import { useContentStats } from '../../composables/useContentStats'
import { formatDate } from '../../composables/useContentStats'

const route = useRoute()
const router = useRouter()
const { entries } = useContentStats()

// 板块登记：key 对应 src/content/organization/<key>/ 目录
const submodules = [
  { key: 'school', icon: '🏛', label: '校级组织', desc: '面向全校学生的组织机构与办事入口' },
  { key: 'college', icon: '🏫', label: '院级组织', desc: '各学院的学生会、团委与特色组织' },
  { key: 'clubs', icon: '🎭', label: '社团', desc: '百余个学生社团的分类、名录与招新信息' },
]

const orgEntries = computed(() =>
  entries.filter((entry) => entry.module === 'organization'),
)

// 目录里出现、但没登记过的新板块，自动补一项
const discovered = computed(() => {
  const known = new Set(submodules.map((s) => s.key))
  const keys = [...new Set(orgEntries.value.map((e) => e.submodule).filter(Boolean))]
  return keys.filter((k) => !known.has(k)).map((k) => ({ key: k, icon: '📄', label: k, desc: '' }))
})

const allSubmodules = computed(() => [...submodules, ...discovered.value])

const entriesOf = (key) =>
  orgEntries.value
    .filter((e) => e.submodule === key)
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))

// 首页卡片需要篇数
const cards = computed(() =>
  allSubmodules.value.map((s) => ({ ...s, count: entriesOf(s.key).length })),
)

const currentKey = computed(() => route.params.sub || null)
const current = computed(() => allSubmodules.value.find((s) => s.key === currentKey.value))

const list = computed(() => entriesOf(currentKey.value))

function go(key) {
  router.push(`/club/${key}`)
}
const goSiteHome = () => router.push('/')
const goClubHome = () => router.push('/club')

// ---- 正文目录：给 h2 加锚点 ----
function tocOf(html, prefix) {
  const items = []
  const re = /<h2[^>]*>([\s\S]*?)<\/h2>/g
  let m
  while ((m = re.exec(html))) {
    const text = m[1].replace(/<[^>]+>/g, '').trim()
    if (text) items.push({ id: `${prefix}-h-${items.length}`, text })
  }
  return items
}
function withAnchors(html, prefix) {
  let i = 0
  return html.replace(/<h2(\s[^>]*)?>/g, (all, attr) => `<h2 id="${prefix}-h-${i++}"${attr || ''}>`)
}

const articles = computed(() =>
  list.value.map((e) => ({ ...e, toc: tocOf(e.html, e.slug), html: withAnchors(e.html, e.slug) })),
)

// 社团板块：去掉「社团分类与名录」整节（已用卡片网格替代），只保留前后其余内容
function htmlAfterDirectory(html) {
  // 从 <h2>社团分类与名录</h2> 到下一个 <h2> 之间整段移除
  return html.replace(/<h2[^>]*>[^<]*社团分类与名录[^<]*<\/h2>[\s\S]*?(?=<h2|$)/, '')
}

// 首页用：每个板块带上它的小节列表，点小节直接跳到子页面锚点
const outline = computed(() =>
  cards.value.map((s) => ({
    ...s,
    sections: entriesOf(s.key).flatMap((e) =>
      tocOf(e.html, e.slug).map((item) => ({ id: item.id, text: item.text })),
    ),
  })),
)

// 首页点小节跳进来时，等渲染完再滚到锚点
watch(
  () => [route.params.sub, route.hash],
  async ([sub, hash]) => {
    if (!sub || !hash) return
    await nextTick()
    const el = document.getElementById(hash.replace(/^#/, ''))
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  },
  { immediate: true },
)
</script>

<template>
  <div class="club-app">
    <Title variant="home" :compact="true" />

    <!-- ============ 首页：左内容 + 右游戏 ============ -->
    <div v-if="!currentKey" class="cl-wrap">
      <header class="cl-bar">
        <button type="button" class="cl-site-home" @click="goSiteHome">← 返回 Home 首页</button>
        <span class="cl-brand">SCUT · 组织模块</span>
      </header>

      <div class="cl-home-shell">
        <!-- 左：内容 -->
        <div class="cl-home-main">
          <header class="cl-intro">
            <h2 class="cl-title">SCUT · 组织模块</h2>
            <p class="cl-lead">校级组织、院级组织与社团，找组织从这里开始。</p>
          </header>

          <section class="cl-block">
            <h3 class="cl-h3">快速进入</h3>
            <nav class="cl-cards" aria-label="板块入口">
              <a
                v-for="c in cards"
                :key="c.key"
                class="cl-card"
                :href="`/club/${c.key}`"
                @click.prevent="go(c.key)"
              >
                <span class="cl-icon" aria-hidden="true">{{ c.icon }}</span>
                <strong>{{ c.label }}</strong>
                <small>{{ c.desc }}</small>
                <span class="cl-arrow" aria-hidden="true">进入 →</span>
              </a>
            </nav>
          </section>

          <section class="cl-block">
            <h3 class="cl-h3">全部目录</h3>
            <div class="cl-grid">
              <div v-for="s in outline" :key="s.key" class="cl-group">
                <h4>
                  <a :href="`/club/${s.key}`" @click.prevent="go(s.key)">
                    {{ s.label }} ↗
                  </a>
                </h4>
                <ul class="cl-group-list">
                  <li v-for="item in s.sections" :key="item.id">
                    <RouterLink :to="`/club/${s.key}#${item.id}`" class="cl-group-link">
                      {{ item.text }}
                    </RouterLink>
                  </li>
                  <li v-if="!s.sections.length" class="cl-item-empty">待补充</li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <!-- 右：小游戏 -->
        <aside class="cl-home-side" aria-label="小游戏">
          <ClubGameBoard />
          <p class="cl-side-tip">
            牌面上的社团都能在
            <RouterLink to="/club/clubs">社团板块</RouterLink>
            里找到详细介绍。
          </p>
        </aside>
      </div>
    </div>

    <!-- ============ 板块页：左侧固定导航 + 右侧正文 ============ -->
    <div v-else class="cl-wrap">
      <header class="cl-bar">
        <button type="button" class="cl-site-home" @click="goClubHome">← 全部板块</button>
        <span class="cl-brand">SCUT · {{ current?.label || currentKey }}</span>
      </header>

      <div class="cl-shell">
        <!-- 左侧固定导航 -->
        <aside class="cl-side" aria-label="板块与文章导航">
          <p class="cl-side-title">板块</p>
          <nav class="cl-side-nav">
            <RouterLink
              v-for="s in cards"
              :key="s.key"
              class="cl-side-item"
              :class="{ active: s.key === currentKey }"
              :to="`/club/${s.key}`"
            >
              {{ s.label }}<em>{{ s.count }}</em>
            </RouterLink>
          </nav>

          <template v-if="articles.length && articles[0].toc.length">
            <p class="cl-side-title">本页目录</p>
            <ul class="cl-toc">
              <li v-for="item in articles[0].toc" :key="item.id">
                <a :href="`#${item.id}`">{{ item.text }}</a>
              </li>
            </ul>
          </template>
        </aside>

        <!-- 右侧正文 -->
        <div class="cl-main">
          <header class="cl-intro">
            <h2 class="cl-title">{{ current?.label || currentKey }}</h2>
            <p v-if="current?.desc" class="cl-lead">{{ current.desc }}</p>
          </header>

          <article v-for="art in articles" :key="art.slug" :id="art.slug" class="cl-article">
            <p class="cl-meta">更新于 {{ formatDate(art.updatedAt) }} · {{ art.summary }}</p>

            <!-- 社团板块：名录改成卡片网格，其余正文照旧 -->
            <template v-if="currentKey === 'clubs'">
              <ClubDirectory />
              <div class="cl-doc cl-doc-rest" v-html="htmlAfterDirectory(art.html)" />
            </template>

            <div v-else class="cl-doc" v-html="art.html" />
          </article>

          <p v-if="!articles.length" class="cl-lead">这个板块还没有内容，等待投稿。</p>

          <div class="cl-foot">
            <RouterLink class="cl-site-home" to="/wiki">查看全部词条 →</RouterLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.club-app {
  --hp-green: #43b581;
  color: var(--color-text);
}

.cl-wrap {
  max-width: 1080px;
  margin: 0 auto;
  padding: 1.2rem 1.25rem 4rem;
  font-family: 'Noto Serif SC', 'Songti SC', Georgia, serif;
}

/* ===== 顶部条 ===== */
.cl-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  margin-bottom: 1rem;
}
.cl-site-home {
  font: inherit;
  font-size: 0.84rem;
  cursor: pointer;
  color: var(--hp-green);
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 0.3rem 0.8rem;
  text-decoration: none;
}
.cl-site-home:hover {
  border-color: var(--hp-green);
}
.cl-brand {
  font-size: 0.84rem;
  color: var(--color-text);
  opacity: 0.7;
}

/* ===== 标题区 ===== */
.cl-intro {
  margin: 0 0 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--color-border);
}
.cl-title {
  font-size: 1.9rem;
  font-weight: 700;
  color: var(--color-heading);
  margin: 0 0 0.3rem;
  letter-spacing: 0.02em;
}
.cl-lead {
  margin: 0;
  color: var(--color-text);
  opacity: 0.8;
}

/* ===== 区块 ===== */
.cl-block {
  margin: 0 0 2.4rem;
}
.cl-h3 {
  font-size: 1.05rem;
  font-weight: 650;
  color: var(--color-heading);
  margin: 0 0 0.9rem;
  padding-left: 0.65rem;
  border-left: 3px solid var(--hp-green);
}

/* ===== 快速进入卡片 ===== */
.cl-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 0;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow: hidden;
}
.cl-card {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  position: relative;
  padding: 1.1rem 1.1rem 1.4rem;
  border-right: 1px solid var(--color-border);
  background: var(--color-background-soft);
  color: var(--color-heading);
  text-decoration: none;
  transition: background 0.2s, transform 0.2s;
}
.cl-card:last-child {
  border-right: 0;
}
.cl-card:hover {
  background: var(--color-background-mute);
  transform: translateY(-2px);
}
.cl-icon {
  font-size: 1.4rem;
  line-height: 1;
  filter: grayscale(1);
  opacity: 0.7;
}
.cl-card strong {
  font-size: 1rem;
}
.cl-card small {
  color: var(--color-text);
  opacity: 0.8;
  font-size: 0.78rem;
  line-height: 1.55;
}
.cl-arrow {
  position: absolute;
  right: 1rem;
  bottom: 0.9rem;
  font-size: 0.75rem;
  color: var(--hp-green);
}

/* ===== 全部目录 ===== */
.cl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 1.4rem;
}
.cl-group {
  border-top: 2px solid var(--color-heading);
  padding: 0.6rem 0 0;
}
.cl-group h4 {
  margin: 0 0 0.5rem;
  font-size: 0.95rem;
}
.cl-group h4 a {
  color: var(--color-heading);
  text-decoration: none;
}
.cl-group h4 a:hover {
  color: var(--hp-green);
}
.cl-group ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.3rem;
}
.cl-group li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  font-size: 0.84rem;
  color: var(--color-text);
}
.cl-item-date {
  font-size: 0.72rem;
  opacity: 0.45;
}
.cl-item-empty {
  opacity: 0.4;
  font-style: italic;
}

/* 全部目录里的小节链接：带左竖线，hover 变绿 */
.cl-group-link {
  display: block;
  padding: 0.22rem 0 0.22rem 0.7rem;
  border-left: 1px solid var(--color-border);
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--color-text);
  text-decoration: none;
  opacity: 0.72;
  transition: color 0.2s, border-color 0.2s, opacity 0.2s;
}
.cl-group-link:hover {
  color: var(--hp-green);
  border-left-color: var(--hp-green);
  opacity: 1;
}

/* ===== 首页两栏：左内容 + 右游戏 ===== */
.cl-home-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 2.4rem;
  align-items: start;
}

.cl-home-main {
  min-width: 0;
}

.cl-home-side {
  position: sticky;
  top: 1.2rem;
  align-self: start;
}

.cl-side-tip {
  margin: 0.8rem 0 0;
  font-size: 0.72rem;
  line-height: 1.7;
  opacity: 0.45;
  text-align: center;
}
.cl-side-tip a {
  color: var(--hp-green);
  text-decoration: none;
}

/* ===== 板块页两栏 ===== */
.cl-shell {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr);
  gap: 2.6rem;
  align-items: start;
}

/* 左侧固定导航 */
.cl-side {
  position: sticky;
  top: 1.2rem;
  align-self: start;
  max-height: calc(100vh - 2.4rem);
  overflow-y: auto;
  padding-right: 1rem;
  border-right: 1px solid var(--color-border);
}

.cl-side-title {
  margin: 0 0 0.6rem;
  font-size: 0.7rem;
  letter-spacing: 3px;
  opacity: 0.45;
}

.cl-side-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 1.6rem;
}

.cl-side-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.45rem 0.6rem;
  border-left: 2px solid transparent;
  border-radius: 6px;
  font-size: 0.88rem;
  color: var(--color-text);
  text-decoration: none;
  opacity: 0.78;
  transition: background 0.2s, color 0.2s, border-color 0.2s, opacity 0.2s;
}
.cl-side-item em {
  font-style: normal;
  font-size: 0.7rem;
  opacity: 0.5;
}
.cl-side-item:hover {
  color: var(--hp-green);
  opacity: 1;
}
.cl-side-item.active {
  background: var(--color-background-mute);
  border-left-color: var(--hp-green);
  color: var(--hp-green);
  opacity: 1;
}

/* 本页目录 */
.cl-toc {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.15rem;
}
.cl-toc a {
  display: block;
  padding: 0.3rem 0.6rem;
  border-left: 1px solid var(--color-border);
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--color-text);
  text-decoration: none;
  opacity: 0.68;
  transition: opacity 0.2s, color 0.2s, border-color 0.2s;
}
.cl-toc a:hover {
  color: var(--hp-green);
  border-left-color: var(--hp-green);
  opacity: 1;
}

.cl-main {
  min-width: 0;
}

/* ===== 正文 ===== */
.cl-article {
  scroll-margin-top: 24px;
}
.cl-article + .cl-article {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid var(--color-border);
}
.cl-meta {
  margin: 0 0 1rem;
  font-size: 0.76rem;
  opacity: 0.45;
  letter-spacing: 0.5px;
}

.cl-doc {
  font-size: 0.95rem;
  line-height: 1.95;
}
.cl-doc-rest {
  margin-top: 2rem;
}
.cl-doc :deep(h2) {
  margin: 2rem 0 0.7rem;
  font-size: 1.3rem;
  font-weight: 650;
  color: var(--color-heading);
  scroll-margin-top: 24px;
}
.cl-doc :deep(h3) {
  margin: 1.5rem 0 0.5rem;
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--color-heading);
}
.cl-doc :deep(p) {
  margin: 0.7rem 0;
  opacity: 0.86;
}
.cl-doc :deep(ul),
.cl-doc :deep(ol) {
  margin: 0.7rem 0;
  padding-left: 1.3rem;
  opacity: 0.86;
}
.cl-doc :deep(li) {
  margin: 0.3rem 0;
}
.cl-doc :deep(a) {
  color: var(--hp-green);
  text-decoration: none;
  border-bottom: 1px solid rgba(67, 181, 129, 0.4);
}
.cl-doc :deep(a:hover) {
  border-bottom-color: var(--hp-green);
}
.cl-doc :deep(strong) {
  font-weight: 650;
  color: var(--color-heading);
}
.cl-doc :deep(blockquote) {
  margin: 1rem 0;
  padding: 0.5rem 1rem;
  border-left: 3px solid var(--hp-green);
  background: var(--color-background-mute);
  border-radius: 4px;
  opacity: 0.9;
}
.cl-doc :deep(blockquote p) {
  margin: 0.3rem 0;
}
.cl-doc :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
  font-size: 0.88rem;
}
.cl-doc :deep(th),
.cl-doc :deep(td) {
  padding: 0.5rem 0.7rem;
  border: 1px solid var(--color-border);
  text-align: left;
}
.cl-doc :deep(th) {
  background: var(--color-background-mute);
  font-weight: 600;
  color: var(--color-heading);
}
.cl-doc :deep(code) {
  padding: 0.12rem 0.35rem;
  font-size: 0.86em;
  background: var(--color-background-mute);
  border-radius: 4px;
}
.cl-doc :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 6px;
}
.cl-doc :deep(hr) {
  margin: 2rem 0;
  border: 0;
  border-top: 1px solid var(--color-border);
}

.cl-foot {
  margin-top: 2.5rem;
}

:focus-visible {
  outline: 2px solid var(--hp-green);
  outline-offset: 2px;
}

/* ===== 窄屏 ===== */
@media (max-width: 1080px) {
  /* 首页：游戏收到下方 */
  .cl-home-shell {
    grid-template-columns: 1fr;
    gap: 1.6rem;
  }
  .cl-home-side {
    position: static;
    max-width: 360px;
  }
}

@media (max-width: 860px) {
  .cl-cards {
    grid-template-columns: 1fr;
  }
  .cl-card {
    border-right: 0;
    border-bottom: 1px solid var(--color-border);
  }
  .cl-card:last-child {
    border-bottom: 0;
  }
  .cl-title {
    font-size: 1.5rem;
  }
  /* 窄屏：左侧导航收到顶部，改为横向滚动 */
  .cl-shell {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  .cl-side {
    position: static;
    max-height: none;
    padding: 0 0 0.8rem;
    border-right: 0;
    border-bottom: 1px solid var(--color-border);
  }
  .cl-side-nav {
    flex-direction: row;
    flex-wrap: wrap;
    margin-bottom: 0.8rem;
  }
  .cl-toc {
    display: none;
  }
}
</style>

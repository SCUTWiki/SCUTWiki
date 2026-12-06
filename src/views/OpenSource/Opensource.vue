<script setup>
import { ref, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'

import OpensourceNav from './OpensourceNav.vue'
import { PROJECTS, fmt } from './opensourceData.js'
import { useRings } from './rings.js'
import hero from './test/assets/hero.jpg'

const router = useRouter()
const { activateRing, deactivateRing } = useRings()

/* 主页卡片：星数前三 */
const projects = [...PROJECTS].sort((a, b) => b.stars - a.stars).slice(0, 3)

const notices = [
  'SCUTwiki 正式开源',
  '开源社区投稿规范已更新',
  '第一批 Issue 欢迎认领',
]

/* 主页 / 访问记录 / 贡献记录 视图切换（记录为登录后占位） */
const view = ref('home')
const recordsTitle = ref('访问记录')

function openRecords(kind) {
  recordsTitle.value = kind === 'contrib' ? '贡献记录' : '访问记录'
  view.value = kind
}
function backHome() {
  view.value = 'home'
}

/* 记录按钮描边：当前视图对应按钮锁定整圈，其余擦除；回主页全部擦除 */
watch(view, () => {
  nextTick(() => {
    document.querySelectorAll('.rail-btn[data-view]').forEach((el) => {
      const match =
        (view.value === 'visits' && el.dataset.view === 'visits') ||
        (view.value === 'contrib' && el.dataset.view === 'contrib')
      if (match) activateRing(el)
      else deactivateRing(el)
    })
  })
})

function goSearch() {
  const q = searchKeyword.value.trim()
  router.push({ path: '/opensource/projects', query: q ? { q } : {} })
}
const searchKeyword = ref('')
</script>

<template>
  <div class="opensource-page">
    <OpensourceNav current="opensource" />

    <div class="layout">
      <aside class="rail">
        <div class="rail-inner">
          <section class="panel notice">
            <h2>公告</h2>
            <ul>
              <li v-for="notice in notices" :key="notice">
                <RouterLink :to="{ path: '/opensource/building', query: { t: notice } }">{{ notice }}</RouterLink>
              </li>
            </ul>
          </section>

          <div class="rail-actions">
            <button class="rail-btn" :class="{ 'is-active': view === 'visits' }" type="button" data-view="visits" @click="openRecords('visits')">访问记录</button>
            <button class="rail-btn" :class="{ 'is-active': view === 'contrib' }" type="button" data-view="contrib" @click="openRecords('contrib')">贡献记录</button>
            <RouterLink class="rail-submit" to="/opensource/guide">我要投稿</RouterLink>
          </div>
        </div>
      </aside>

      <main class="main">
        <!-- ---------- 主页 ---------- -->
        <div v-if="view === 'home'">
          <section class="hero">
            <img :src="hero" alt="华南理工大学校门" />
            <div class="hero-text">
              <h1>欢迎来到开源模块</h1>
              <p>由 SCUTer 共建、面向全体华工人的校园百科开源项目</p>
            </div>
          </section>

          <div class="rule"></div>

          <section class="community-group">
            <RouterLink class="community" to="/opensource/projects">
              <h2>开源社区</h2>
              <p>来自本校自制的开源项目，欢迎一起共建</p>
              <span class="community-more">
                查看更多
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h13"></path>
                  <path d="m12 6 6 6-6 6"></path>
                </svg>
              </span>

              <div class="community-art" aria-hidden="true">
                <svg class="art art-people" viewBox="0 0 64 56" fill="currentColor">
                  <circle cx="32" cy="15" r="9"></circle>
                  <path d="M13 49c0-10.5 8.5-17 19-17s19 6.5 19 17v1H13z"></path>
                  <circle cx="11" cy="21" r="6.5"></circle>
                  <path d="M0 49c0-8.5 5.5-13.5 12.5-13.5 2.9 0 5.2.8 7 2.2-3.3 3-5 7-5 11.3v1H0z"></path>
                  <circle cx="53" cy="21" r="6.5"></circle>
                  <path d="M64 49c0-8.5-5.5-13.5-12.5-13.5-2.9 0-5.2.8-7 2.2 3.3 3 5 7 5 11.3v1h14.5z"></path>
                </svg>

                <svg class="art art-code" viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 8 6 20l14 12"></path>
                  <path d="M44 8l14 12-14 12"></path>
                  <path d="M37 4l-10 32"></path>
                </svg>

                <svg class="art art-cc" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="2.4">
                  <circle cx="28" cy="28" r="23"></circle>
                  <text x="28" y="37" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" fill="currentColor" stroke="none">cc</text>
                </svg>

                <svg class="art art-bubble" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round">
                  <path d="M8 10h40a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H30l-9 9v-9H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z"></path>
                </svg>
              </div>
            </RouterLink>

            <form class="search" role="search" @submit.prevent="goSearch">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7"></circle>
                <path d="m20 20-3.5-3.5"></path>
              </svg>
              <input v-model="searchKeyword" type="search" placeholder="搜索开源项目、文档与工具" />
            </form>

            <div class="cards">
              <RouterLink
                v-for="p in projects"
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
          </section>

          <p class="cta">你也有自己的小项目吗？<em>可以在此处投稿哦~</em></p>

          <div class="contribute">
            <RouterLink class="book-link" to="/opensource/guide" aria-label="投稿流程">
              <div class="book-scene">
                <div class="book">
                  <div class="book-shell">
                    <span class="book-title">贡献指南</span>
                    <span class="book-sub">CONTRIBUTING</span>
                  </div>
                </div>
              </div>
            </RouterLink>

            <RouterLink class="door-link" to="/opensource/submit" aria-label="提交项目">
              <div class="door">
                <div class="door-inside"><span>入口</span></div>
                <div class="door-panel">
                  <span class="plaque">投稿</span>
                  <span class="knob"></span>
                </div>
              </div>
            </RouterLink>
          </div>
        </div>

        <!-- ---------- 访问 / 贡献记录（登录后占位） ---------- -->
        <section v-else class="view-records">
          <div class="records-head">
            <div>
              <h2>{{ recordsTitle }}</h2>
              <p class="crumbs">这里会显示你最近浏览过的项目</p>
            </div>
            <button class="back-btn" type="button" @click="backHome">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M19 12H5"></path>
                <path d="m11 18-6-6 6-6"></path>
              </svg>
              返回
            </button>
          </div>
          <div class="empty">
            <strong>登录账号后可查看</strong>
            登录后这里会展示你浏览过的项目，或参与过的开源项目
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
.opensource-page {
  --blue: #2563eb;
  --blue-deep: #1d4ed8;
  --ink: #0f172a;
  --text: #334155;
  --muted: #64748b;
  --line: #e5e9f0;
  --line-soft: #eef2f7;
  --shadow: 0 6px 18px rgba(15, 23, 42, 0.1);
  --shadow-lg: 0 16px 36px rgba(15, 23, 42, 0.14);

  min-height: 100vh;
  background: #fff;
  color: var(--ink);
  font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif;
  font-size: 14px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

:global(html[data-theme='dark']) .opensource-page {
  --blue: #5a86ff;
  --blue-deep: #4a73e8;
  --ink: #e9eef8;
  --text: #c3ccdc;
  --muted: #8b97ad;
  --line: #26303f;
  --line-soft: #1c2431;
  --shadow: 0 6px 18px rgba(0, 0, 0, 0.5);
  --shadow-lg: 0 18px 40px rgba(0, 0, 0, 0.6);
  background: #0c1017;
}

h1, h2, h3, p, ul { margin: 0; }
ul { padding: 0; list-style: none; }
a { color: inherit; text-decoration: none; }
button { font: inherit; color: inherit; }
img { display: block; max-width: 100%; }

/* ================= 两栏骨架 ================= */
.layout {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
}

.rail { border-right: 1px solid var(--line); }

.rail-inner {
  position: sticky;
  top: 72px;
  padding: 28px 26px 48px;
}

.main {
  min-width: 0;
  padding: 28px 32px 96px;
}

/* ================= 左栏 ================= */
.panel {
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
}

:global(html[data-theme='dark']) .panel,
:global(html[data-theme='dark']) .rail-btn,
:global(html[data-theme='dark']) .search,
:global(html[data-theme='dark']) .community-group,
:global(html[data-theme='dark']) .back-btn {
  background: #131a25;
  border-color: var(--line);
}

.notice { padding: 18px 18px 20px; }

.notice h2 {
  margin-bottom: 12px;
  color: var(--ink);
  font-size: 15px;
  font-weight: 600;
  text-align: center;
}

.notice li + li { margin-top: 4px; }

.notice a {
  display: block;
  padding: 6px 8px;
  border-radius: 8px;
  color: var(--text);
  font-size: 13px;
  transition: background 0.2s, color 0.2s;
}

.notice a:hover {
  background: #f6f8fc;
  color: var(--blue);
}

:global(html[data-theme='dark']) .notice a:hover { background: #1a2230; }

.rail-actions {
  display: grid;
  gap: 16px;
  margin-top: 72px;
}

.rail-btn {
  height: 56px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  color: var(--ink);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: box-shadow 0.2s ease, background 0.2s ease;
}

.rail-btn:hover { box-shadow: var(--shadow); }

.rail-btn.is-active {
  background: #f4f6f9;
  box-shadow: var(--shadow);
}

:global(html[data-theme='dark']) .rail-btn.is-active { background: #1d2637; }

.rail-submit {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  border-radius: 10px;
  background: #16a34a;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  transition: background 0.2s, box-shadow 0.2s;
}

.rail-submit:hover {
  background: #15803d;
  box-shadow: var(--shadow);
}

/* ================= 主页 ================= */
.hero {
  position: relative;
  height: 320px;
  border-radius: 12px;
  overflow: hidden;
  background: #0b1220;
}

.hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 58%;
}

:global(html[data-theme='dark']) .hero img { filter: brightness(0.82) saturate(0.95); }

.hero-text {
  position: absolute;
  top: 50%;
  left: 48px;
  z-index: 2;
  max-width: 46%;
  color: #fff;
  transform: translateY(-50%);
}

.hero-text h1 {
  font-size: 40px;
  font-weight: 700;
  letter-spacing: 2px;
  line-height: 1.25;
}

.hero-text p {
  margin-top: 12px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 14px;
}

.hero::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    115deg,
    #000 0%, #000 8%, rgba(0, 0, 0, 0.92) 20%,
    rgba(0, 0, 0, 0, 0.62) 36%, rgba(0, 0, 0, 0.24) 52%, rgba(0, 0, 0, 0) 66%
  );
}

.rule {
  height: 1px;
  margin: 22px 0;
  background: var(--line);
}

/* 搜索框 */
.search {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: none;
  height: 52px;
  margin: 20px 0 0;
  padding: 0 22px;
  border: 1px solid #dde3ec;
  border-radius: 999px;
  background: #fff;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search:focus-within {
  border-color: #b7c3d6;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.08);
}

.search svg {
  flex: none;
  width: 19px;
  height: 19px;
  color: var(--muted);
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
}

.search input::placeholder { color: var(--muted); }
:global(html[data-theme='dark']) .search { border-color: #2a3548; }

/* 开源社区宽条 */
.community-group {
  margin-top: 26px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: #fff;
}

.community-group .community {
  height: 156px;
  margin-top: 0;
}

.community-group .cards {
  gap: 20px;
  margin-top: 20px;
}

.community-group .card-cover {
  aspect-ratio: 16 / 9;
  border-radius: 10px;
}

.community-group .card-cover .glyph { font-size: 34px; }
.community-group .card h3 { margin-top: 10px; font-size: 14px; }
.community-group .card-stars { left: 8px; bottom: 8px; font-size: 11px; }

.community {
  position: relative;
  display: block;
  height: 190px;
  margin-top: 26px;
  padding: 26px 32px;
  border: 1px solid #e2eaf6;
  border-radius: 8px;
  overflow: hidden;
  background: linear-gradient(118deg, #f8fbff 0%, #eef5ff 52%, #e8f0ff 100%);
  transition: box-shadow 0.25s ease, transform 0.25s ease, border-color 0.25s ease;
}

.community:hover {
  border-color: #cfe0f8;
  box-shadow: 0 16px 36px rgba(37, 99, 235, 0.13);
  transform: translateY(-2px);
}

:global(html[data-theme='dark']) .community {
  border-color: #223148;
  background: linear-gradient(118deg, #131c2a 0%, #15202f 52%, #17263c 100%);
}

.community h2 {
  position: relative;
  z-index: 1;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 1px;
}

.community p {
  position: relative;
  z-index: 1;
  margin-top: 4px;
  color: var(--muted);
  font-size: 13px;
}

.community-more {
  position: absolute;
  top: 50%;
  right: 32px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--blue);
  font-size: 14px;
  font-weight: 500;
  transform: translateY(-50%);
}

.community-more svg { width: 22px; transition: transform 0.25s ease; }
.community:hover .community-more svg { transform: translateX(7px); }

.community-art {
  position: absolute;
  inset: 0;
  color: var(--blue);
  pointer-events: none;
}

.community-art .art {
  position: absolute;
  width: 84px;
  height: 84px;
  stroke: currentColor;
  opacity: 0.16;
}

.community-art .art-people { top: 36%; left: 41%; }
.community-art .art-code { top: 10%; left: 16%; }
.community-art .art-cc { top: 18%; left: 63%; }
.community-art .art-bubble { top: 4%; left: 80%; }

/* 项目卡 */
.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
  margin-top: 28px;
}

.card { display: block; min-width: 0; }

.card-cover {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 10;
  border-radius: 12px;
  overflow: hidden;
  transition: box-shadow 0.25s ease, transform 0.25s ease;
}

.card:hover .card-cover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-3px);
}

.card-cover .glyph {
  color: rgba(255, 255, 255, 0.9);
  font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
  font-size: 46px;
  font-weight: 700;
  letter-spacing: 2px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.18);
}

.card-stars {
  position: absolute;
  left: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.42);
  color: #fff;
  font-size: 12px;
  backdrop-filter: blur(3px);
}

.card-stars .stat { display: inline-flex; align-items: center; gap: 4px; }
.card-stars .sep { width: 1px; height: 9px; background: rgba(255, 255, 255, 0.4); }
.card-stars svg { width: 12px; height: 12px; }

.card h3 {
  margin-top: 12px;
  font-size: 16px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-author {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  color: var(--muted);
  font-size: 12px;
}

.up-badge {
  padding: 0 4px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  color: #94a3b8;
  font-size: 10px;
  line-height: 14px;
}

:global(html[data-theme='dark']) .up-badge {
  border-color: #39465c;
  color: #8b97ad;
}

.card-date { margin-left: auto; color: var(--muted); font-size: 12px; }

/* 封面配色 */
.g-blue { background: linear-gradient(140deg, #2b6cb0, #1e3a8a); }
.g-mint { background: linear-gradient(140deg, #0f9d76, #065f46); }
.g-violet { background: linear-gradient(140deg, #7c5cd6, #4c1d95); }
.g-amber { background: linear-gradient(140deg, #d97706, #92400e); }
.g-rose { background: linear-gradient(140deg, #db2777, #9d174d); }
.g-slate { background: linear-gradient(140deg, #475569, #1e293b); }

/* 投稿引导 + 贡献区 */
.cta {
  margin: 64px 0 40px;
  color: var(--ink);
  font-size: 18px;
  text-align: center;
}

.cta em {
  color: var(--blue);
  font-style: normal;
}

.contribute {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 120px;
  max-width: 900px;
  margin: 0 auto;
}

.contribute > a {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: 300px;
}

/* ---------- 书 ---------- */
.book-scene {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.book {
  position: relative;
  width: 220px;
  height: 240px;
  border-radius: 10px 14px 14px 10px;
  background: linear-gradient(150deg, #942f2f 0%, #7a2020 55%, #641a1a 100%);
  box-shadow: 0 18px 32px rgba(15, 23, 42, 0.22);
  overflow: hidden;
  transition: transform 0.35s ease, box-shadow 0.35s ease;
}

.book-link:hover .book {
  transform: translateY(-8px) rotate(-2deg);
  box-shadow: 0 26px 40px rgba(15, 23, 42, 0.28);
}

.book-shell {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #fff;
}

.book-shell::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 12px;
  border-radius: 10px 0 0 10px;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.32), transparent);
}

.book-shell::after {
  content: "";
  position: absolute;
  inset: 16px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 4px 8px 8px 4px;
}

.book-title {
  position: relative;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 6px;
  text-indent: 6px;
}

.book-sub {
  position: relative;
  color: rgba(255, 255, 255, 0.55);
  font-size: 10px;
  letter-spacing: 3px;
}

/* ---------- 门 ---------- */
.door {
  position: relative;
  width: 200px;
  height: 268px;
  perspective: 1100px;
}

.door::after {
  content: "";
  position: absolute;
  right: -20px;
  bottom: -24px;
  left: -20px;
  height: 20px;
  background: radial-gradient(50% 50% at 50% 50%, rgba(15, 23, 42, 0.2), transparent 72%);
}

.door::before {
  content: "";
  position: absolute;
  inset: -12px -12px -14px;
  border-radius: 118px 118px 8px 8px;
  background: linear-gradient(180deg, #7d5334, #5d3c23);
  box-shadow: 0 18px 34px rgba(15, 23, 42, 0.18);
}

.door-inside {
  position: absolute;
  inset: 0;
  border-radius: 100px 100px 4px 4px;
  overflow: hidden;
  background: radial-gradient(120% 95% at 50% 100%, #ffedcf 0%, #d9a86c 28%, #3d2a1c 78%);
}

.door-inside span {
  position: absolute;
  top: 50%;
  right: 6px;
  color: #fffaf1;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 2px;
  white-space: nowrap;
  opacity: 0;
  transform: translateY(-50%) scale(0.94);
  transition: opacity 0.45s ease 0.3s, transform 0.45s ease 0.3s;
}

.door:hover .door-inside span,
.door-link:hover .door-inside span {
  opacity: 1;
  transform: scale(1);
}

.door-panel {
  position: absolute;
  inset: 0;
  border-radius: 100px 100px 4px 4px;
  transform-origin: left center;
  transform-style: preserve-3d;
  overflow: hidden;
  background:
    repeating-linear-gradient(90deg, rgba(60, 30, 10, 0.16) 0 2px, transparent 2px 13px),
    linear-gradient(160deg, #9a663f 0%, #82522e 55%, #6b4023 100%);
  box-shadow: inset -14px 0 20px rgba(0, 0, 0, 0.18), 0 6px 18px rgba(15, 23, 42, 0.22);
  transition: transform 0.85s cubic-bezier(0.4, 0.05, 0.2, 1);
}

.door:hover .door-panel,
.door-link:hover .door-panel {
  transform: rotateY(-42deg);
}

.door-panel::before,
.door-panel::after {
  content: "";
  position: absolute;
  left: 18px;
  right: 18px;
  border: 2px solid rgba(60, 30, 10, 0.35);
  border-radius: 4px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent);
}

.door-panel::before {
  top: 22px;
  height: 116px;
  border-radius: 58px 58px 4px 4px;
}

.door-panel::after {
  top: 154px;
  height: 92px;
}

.plaque {
  position: absolute;
  top: 128px;
  left: 50%;
  z-index: 2;
  padding: 3px 10px;
  border: 1px solid rgba(255, 226, 178, 0.6);
  border-radius: 4px;
  background: rgba(45, 28, 15, 0.55);
  color: #ffe9c2;
  font-size: 12px;
  letter-spacing: 4px;
  text-indent: 4px;
  transform: translateX(-50%);
}

.knob {
  position: absolute;
  top: 52%;
  right: 16px;
  z-index: 2;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ffe9a8, #b8862f 60%, #7a5518);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
}

/* ================= 记录视图 ================= */
.view-records h2 { font-size: 24px; font-weight: 700; }

.records-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
}

.back-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
  color: var(--text);
  font-size: 14px;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, box-shadow 0.2s;
}

.back-btn:hover {
  border-color: #cfe0f8;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  color: var(--blue);
}

.back-btn svg { width: 16px; height: 16px; }

.view-records .crumbs {
  margin-top: 4px;
  color: var(--muted);
  font-size: 13px;
}

.empty {
  margin-top: 28px;
  padding: 72px 24px;
  border: 1px dashed #dbe2ec;
  border-radius: 14px;
  color: var(--muted);
  text-align: center;
}

:global(html[data-theme='dark']) .empty { border-color: #2a3548; }

.empty strong {
  display: block;
  margin-bottom: 6px;
  color: var(--text);
  font-size: 15px;
  font-weight: 600;
}

/* 窄屏 */
@media (max-width: 860px) {
  .layout { grid-template-columns: 1fr; }
  .rail { border-right: 0; border-bottom: 1px solid var(--line); }
  .rail-inner { position: static; padding: 20px; }
  .main { padding: 20px 16px 72px; }
  .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .contribute { gap: 40px; }
}

@media (max-width: 520px) {
  .cards { grid-template-columns: 1fr; }
  .hero-text h1 { font-size: 28px; }
}

/* 手机窄屏：查看更多对齐标题行；书/门竖排单列；隐藏装饰图标 */
@media (max-width: 640px) {
  .community-more {
    top: 38px;
    transform: none;
  }

  .community-art { display: none; }

  .contribute {
    grid-template-columns: 1fr;
    gap: 48px;
    justify-items: center;
  }

  .contribute > a { min-height: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .door-panel, .book, .community, .card-cover { transition: none !important; }
}
</style>

<!-- 让本页占满整个窗口宽度：抵消 assets/main.css 里 #app 的最大宽度和内边距 -->
<style>
  #app:has(.opensource-page) {
    max-width: none;
    padding: 0;
  }
</style>

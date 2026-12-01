<script setup>
/**
 * 组织模块小游戏：社团消消乐（翻牌配对）
 * 数据来源：src/content/organization/clubs/club.md 里的社团名录
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import Title from '../../components/Title.vue'
import { useContentStats } from '../../composables/useContentStats'

const router = useRouter()
const { entries } = useContentStats()

/* ---------------- 数据：从社团 md 解析出「社团名 + 分类」 ---------------- */

const CATEGORY_ICON = {
  思想政治类: '🚩',
  学术科技类: '🔬',
  创新创业类: '💡',
  文化体育类: '🎭',
  志愿公益类: '❤️',
  自律互助类: '📚',
}

// 只取有把握的四类，避免解析出错
const PICK_CATEGORIES = ['学术科技类', '文化体育类', '志愿公益类', '思想政治类']

function parseClubs() {
  const entry = entries.find((e) => e.slug === 'clubs')
  if (!entry?.html) return []

  // 按 <h3>分类</h3> 切块
  const blocks = entry.html.split(/<h3[^>]*>/).slice(1)
  const out = []
  for (const block of blocks) {
    const catMatch = block.match(/^([^<]+)<\/h3>/)
    if (!catMatch) continue
    const cat = catMatch[1].trim()
    if (!PICK_CATEGORIES.includes(cat)) continue

    // 分类下的正文部分
    const body = block.slice(catMatch[0].length)
    // 抓「分类：社团A、社团B、社团C」这种结构
    let names = []
    const detail = body.match(/分类<\/strong>：([\s\S]*?)<\/li>/)
    if (cat === '文化体育类') {
      // 文体类是【艺术】xxx、【体育】xxx、【文化】xxx 三段
      const segs = [...body.matchAll(/<strong>([^<]+)<\/strong>：([\s\S]*?)<\/li>/g)]
      for (const s of segs) {
        names.push(...s[2].split('、').map((x) => x.replace(/<[^>]+>/g, '').trim()).filter(Boolean))
      }
    } else {
      const flat = body.replace(/<[^>]+>/g, '')
      for (const line of flat.split('\n')) {
        const t = line.trim()
        if (!t || t.length > 200) continue
        names.push(...t.split('、').map((x) => x.trim()).filter(Boolean))
      }
    }
    for (const n of names) {
      // 去掉可能残留的多余字符
      const clean = n.replace(/^[-*\s]+/, '').replace(/[。，,\s]+$/, '').trim()
      if (clean && clean.length <= 20 && !clean.includes('：')) {
        out.push({ name: clean, cat, icon: CATEGORY_ICON[cat] || '🎯' })
      }
    }
  }
  return out
}

const ALL_CLUBS = parseClubs()

/* ---------------- 游戏状态 ---------------- */

const PAIRS = 8
const gameClubs = ref([])
const cards = ref([])
const flipped = ref([]) // 当前翻开还没判定的卡 index
const matched = ref(new Set())
const moves = ref(0)
const startedAt = ref(0)
const elapsed = ref(0)
const finished = ref(false)
let timer = null
let lock = false

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function newGame() {
  const pool = ALL_CLUBS.length >= PAIRS ? shuffle(ALL_CLUBS).slice(0, PAIRS) : []
  // 池子不够就补默认数据，保证能玩
  while (pool.length < PAIRS) {
    const fb = [
      { name: 'S.K.Crew 街舞协会', cat: '文化体育类', icon: '🎭' },
      { name: 'Melody 音乐协会', cat: '文化体育类', icon: '🎭' },
      { name: '数模电子协会', cat: '学术科技类', icon: '🔬' },
      { name: '机器人协会', cat: '学术科技类', icon: '🔬' },
      { name: 'Fresh 环保协会', cat: '志愿公益类', icon: '❤️' },
      { name: '爱西支教协会', cat: '志愿公益类', icon: '❤️' },
      { name: '学生红十字会', cat: '志愿公益类', icon: '❤️' },
      { name: 'Allstar 天文协会', cat: '学术科技类', icon: '🔬' },
    ]
    pool.push(fb[pool.length % fb.length])
  }
  gameClubs.value = pool
  cards.value = shuffle(
    pool.flatMap((c, i) => [
      { key: i, club: c, id: `${i}-a` },
      { key: i, club: c, id: `${i}-b` },
    ]),
  )
  flipped.value = []
  matched.value = new Set()
  moves.value = 0
  finished.value = false
  elapsed.value = 0
  startedAt.value = 0
  lock = false
  if (timer) clearInterval(timer)
  timer = null
}

function startTimer() {
  if (timer) return
  startedAt.value = Date.now()
  timer = setInterval(() => {
    elapsed.value = Math.floor((Date.now() - startedAt.value) / 1000)
  }, 1000)
}

function stopTimer() {
  if (timer) clearInterval(timer)
  timer = null
}

function pick(index) {
  if (finished.value || lock) return
  if (flipped.value.includes(index) || matched.value.has(cards.value[index].key)) return

  if (!timer) startTimer()

  // 只允许同时翻开 1 张在等待
  const cur = [...flipped.value, index]
  flipped.value = cur

  if (cur.length < 2) return

  moves.value++
  const [a, b] = cur
  if (cards.value[a].key === cards.value[b].key) {
    // 配对成功
    matched.value = new Set([...matched.value, cards.value[a].key])
    flipped.value = []
    if (matched.value.size === PAIRS) {
      finished.value = true
      stopTimer()
    }
  } else {
    // 配对失败，锁住 800ms 再翻回
    lock = true
    setTimeout(() => {
      flipped.value = []
      lock = false
    }, 800)
  }
}

function isOpen(index) {
  return flipped.value.includes(index) || matched.value.has(cards.value[index].key)
}

const matchedPairs = computed(() => matched.value.size)

const stars = computed(() => {
  if (moves.value <= 10) return 3
  if (moves.value <= 15) return 2
  return 1
})

const timeText = computed(() => {
  const m = Math.floor(elapsed.value / 60)
  const s = elapsed.value % 60
  return `${m}:${String(s).padStart(2, '0')}`
})

onBeforeUnmount(stopTimer)

// 首次进入就开一局
newGame()
</script>

<template>
  <div class="club-app">
    <Title variant="home" :compact="true" />

    <div class="cl-wrap">
      <header class="cl-bar">
        <button type="button" class="cl-site-home" @click="router.push('/club')">← 返回组织模块</button>
        <span class="cl-brand">SCUT · 社团消消乐</span>
      </header>

      <header class="cl-intro">
        <h2 class="cl-title">社团消消乐</h2>
        <p class="cl-lead">
          翻牌配对，找出同一个社团的两张牌。配对的社团名字都来自真实的华工社团名录。
        </p>
      </header>

      <!-- 状态条 -->
      <div class="cl-stat-row">
        <div class="cl-stat">
          <b>{{ matchedPairs }}<span>/{{ PAIRS }}</span></b>
          <small>已配对</small>
        </div>
        <div class="cl-stat">
          <b>{{ moves }}</b>
          <small>步数</small>
        </div>
        <div class="cl-stat">
          <b>{{ timeText }}</b>
          <small>用时</small>
        </div>
        <button type="button" class="cl-reset" @click="newGame">重新开始</button>
      </div>

      <!-- 牌桌 -->
      <div class="cl-board" :class="{ done: finished }">
        <button
          v-for="(card, i) in cards"
          :key="card.id"
          type="button"
          class="cl-tile"
          :class="{
            open: isOpen(i),
            matched: matched.has(card.key),
            wrong: flipped.includes(i) && flipped.length === 2 && !isOpen(i),
          }"
          :disabled="isOpen(i)"
          @click="pick(i)"
        >
          <span class="cl-tile-back" aria-hidden="true">?</span>
          <span v-if="isOpen(i)" class="cl-tile-face">
            <span class="cl-tile-icon">{{ card.club.icon }}</span>
            <span class="cl-tile-name">{{ card.club.name }}</span>
          </span>
        </button>
      </div>

      <!-- 结算 -->
      <transition name="cl-pop">
        <div v-if="finished" class="cl-result">
          <div class="cl-result-stars">
            <span v-for="n in 3" :key="n" :class="{ on: n <= stars }">★</span>
          </div>
          <h3>全部配对完成！</h3>
          <p>
            用时 <b>{{ timeText }}</b> · 步数 <b>{{ moves }}</b>
          </p>
          <p class="cl-result-tip">
            {{ stars === 3 ? '高手！记性好得离谱。' : stars === 2 ? '不错，再快一点就满星了。' : '配对成功，多玩几局会更熟练。' }}
          </p>
          <div class="cl-result-actions">
            <button type="button" class="cl-btn" @click="newGame">再来一局</button>
            <RouterLink class="cl-btn ghost" to="/club/clubs">去逛逛社团 →</RouterLink>
          </div>
        </div>
      </transition>

      <p class="cl-tip">
        小提示：牌面上的社团名都能在
        <RouterLink to="/club/clubs">社团板块</RouterLink>
        里找到详细介绍。
      </p>
    </div>
  </div>
</template>

<style scoped>
.club-app {
  --hp-green: #43b581;
  color: var(--color-text);
}

.cl-wrap {
  max-width: 880px;
  margin: 0 auto;
  padding: 1.2rem 1.25rem 4rem;
  font-family: 'Noto Serif SC', 'Songti SC', Georgia, serif;
}

/* 顶部条 */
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
}
.cl-site-home:hover {
  border-color: var(--hp-green);
}
.cl-brand {
  font-size: 0.84rem;
  opacity: 0.7;
}

/* 标题 */
.cl-intro {
  margin: 0 0 1.6rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--color-border);
}
.cl-title {
  font-size: 1.9rem;
  font-weight: 700;
  color: var(--color-heading);
  margin: 0 0 0.3rem;
}
.cl-lead {
  margin: 0;
  opacity: 0.8;
}

/* 状态条 */
.cl-stat-row {
  display: flex;
  align-items: center;
  gap: 1.8rem;
  margin-bottom: 1.4rem;
  flex-wrap: wrap;
}
.cl-stat {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}
.cl-stat b {
  font-size: 1.3rem;
  font-family: 'Noto Serif SC', Georgia, serif;
  color: var(--color-heading);
}
.cl-stat b span {
  font-size: 0.8rem;
  opacity: 0.5;
}
.cl-stat small {
  font-size: 0.68rem;
  letter-spacing: 2px;
  opacity: 0.45;
}
.cl-reset {
  margin-left: auto;
  font: inherit;
  font-size: 0.82rem;
  cursor: pointer;
  padding: 0.35rem 0.9rem;
  color: var(--color-heading);
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 999px;
}
.cl-reset:hover {
  border-color: var(--hp-green);
  color: var(--hp-green);
}

/* 牌桌 */
.cl-board {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.7rem;
}
.cl-tile {
  position: relative;
  aspect-ratio: 3 / 4;
  padding: 0.4rem;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-background-mute);
  cursor: pointer;
  overflow: hidden;
  transition: transform 0.15s, border-color 0.2s, background 0.2s;
}
.cl-tile:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: var(--hp-green);
}
.cl-tile:disabled {
  cursor: default;
}

/* 背面：问号 */
.cl-tile-back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 1.5rem;
  color: var(--hp-green);
  opacity: 0.55;
}

/* 正面 */
.cl-tile-face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.5rem;
  background: var(--color-background-soft);
}
.cl-tile-icon {
  font-size: 1.6rem;
  line-height: 1;
}
.cl-tile-name {
  font-size: 0.72rem;
  line-height: 1.35;
  text-align: center;
  color: var(--color-heading);
  word-break: break-word;
}

/* 已配对：淡绿边 + 轻微缩 */
.cl-tile.matched {
  border-color: var(--hp-green);
  background: rgba(67, 181, 129, 0.1);
  transform: scale(0.97);
}
.cl-tile.done {
  pointer-events: none;
}
.cl-board.done .cl-tile {
  pointer-events: none;
}

/* 结算弹层 */
.cl-result {
  margin-top: 1.6rem;
  padding: 1.6rem;
  text-align: center;
  border: 1px solid var(--hp-green);
  border-radius: 12px;
  background: var(--color-background-soft);
}
.cl-result-stars {
  font-size: 1.6rem;
  letter-spacing: 0.3rem;
  color: var(--color-border);
}
.cl-result-stars .on {
  color: #f2b705;
}
.cl-result h3 {
  margin: 0.5rem 0 0.3rem;
  font-size: 1.15rem;
  color: var(--color-heading);
}
.cl-result p {
  margin: 0.2rem 0;
  font-size: 0.88rem;
  opacity: 0.8;
}
.cl-result-tip {
  font-size: 0.8rem !important;
  opacity: 0.6 !important;
}
.cl-result-actions {
  display: flex;
  justify-content: center;
  gap: 0.7rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}
.cl-btn {
  font: inherit;
  font-size: 0.85rem;
  padding: 0.4rem 1.1rem;
  border-radius: 999px;
  border: 1px solid var(--hp-green);
  background: var(--hp-green);
  color: #fff;
  text-decoration: none;
  cursor: pointer;
}
.cl-btn.ghost {
  background: transparent;
  color: var(--hp-green);
}

.cl-pop-enter-active {
  transition: opacity 0.3s, transform 0.3s;
}
.cl-pop-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.cl-tip {
  margin-top: 1.8rem;
  font-size: 0.78rem;
  opacity: 0.5;
  text-align: center;
}
.cl-tip a {
  color: var(--hp-green);
  text-decoration: none;
}

@media (max-width: 640px) {
  .cl-board {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.4rem;
  }
  .cl-tile-name {
    font-size: 0.62rem;
  }
  .cl-tile-icon {
    font-size: 1.2rem;
  }
  .cl-title {
    font-size: 1.5rem;
  }
}
</style>

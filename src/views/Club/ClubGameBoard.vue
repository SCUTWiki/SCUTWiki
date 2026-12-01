<script setup>
/**
 * 社团消消乐（嵌入版组件）
 * 数据来源：src/content/organization/clubs/club.md 的社团名录
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import { useContentStats } from '../../composables/useContentStats'

const { entries } = useContentStats()

const CATEGORY_ICON = {
  思想政治类: '🚩',
  学术科技类: '🔬',
  创新创业类: '💡',
  文化体育类: '🎭',
  志愿公益类: '❤️',
  自律互助类: '📚',
}
const PICK_CATEGORIES = ['学术科技类', '文化体育类', '志愿公益类', '思想政治类']

/* ---------- 解析社团名录 ---------- */
function parseClubs() {
  const entry = entries.find((e) => e.slug === 'clubs')
  if (!entry?.html) return []
  const blocks = entry.html.split(/<h3[^>]*>/).slice(1)
  const out = []
  for (const block of blocks) {
    const catMatch = block.match(/^([^<]+)<\/h3>/)
    if (!catMatch) continue
    const cat = catMatch[1].trim()
    if (!PICK_CATEGORIES.includes(cat)) continue
    const body = block.slice(catMatch[0].length)
    const names = []
    if (cat === '文化体育类') {
      const segs = [...body.matchAll(/<strong>[^<]+<\/strong>：([\s\S]*?)<\/li>/g)]
      for (const s of segs) {
        names.push(
          ...s[1]
            .split('、')
            .map((x) => x.replace(/<[^>]+>/g, '').trim())
            .filter(Boolean),
        )
      }
    } else {
      const flat = body.replace(/<[^>]+>/g, '').replace(/<li>/g, '\n')
      for (const line of flat.split('\n')) {
        const t = line.trim()
        if (!t || t.length > 300) continue
        names.push(...t.split('、').map((x) => x.trim()).filter(Boolean))
      }
    }
    for (const n of names) {
      const clean = n.replace(/^[-*\s]+/, '').replace(/[。，,\s]+$/, '').trim()
      if (clean && clean.length <= 18 && !clean.includes('：') && !clean.includes('分类')) {
        out.push({ name: clean, cat, icon: CATEGORY_ICON[cat] || '🎯' })
      }
    }
  }
  return out
}

const FALLBACK = [
  { name: 'S.K.Crew 街舞协会', cat: '文化体育类', icon: '🎭' },
  { name: 'Melody 音乐协会', cat: '文化体育类', icon: '🎭' },
  { name: '数模电子协会', cat: '学术科技类', icon: '🔬' },
  { name: '机器人协会', cat: '学术科技类', icon: '🔬' },
  { name: 'Fresh 环保协会', cat: '志愿公益类', icon: '❤️' },
  { name: '爱西支教协会', cat: '志愿公益类', icon: '❤️' },
  { name: 'Allstar 天文协会', cat: '学术科技类', icon: '🔬' },
  { name: '摄影协会', cat: '文化体育类', icon: '🎭' },
]

const ALL_CLUBS = parseClubs()

/* ---------- 游戏 ---------- */
const PAIRS = 8
const cards = ref([])
const flipped = ref([])
const matched = ref(new Set())
const moves = ref(0)
const elapsed = ref(0)
const finished = ref(false)
let timer = null
let lock = false

function shuffle(a) {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

function newGame() {
  let pool = ALL_CLUBS.length >= PAIRS ? shuffle(ALL_CLUBS).slice(0, PAIRS) : []
  for (let i = pool.length; i < PAIRS; i++) pool.push(FALLBACK[i % FALLBACK.length])

  cards.value = shuffle(
    pool.flatMap((c, i) => [
      { key: i, club: c, id: `${i}-a` },
      { key: i, club: c, id: `${i}-b` },
    ]),
  )
  flipped.value = []
  matched.value = new Set()
  moves.value = 0
  elapsed.value = 0
  finished.value = false
  lock = false
  if (timer) clearInterval(timer)
  timer = null
}

function startTimer() {
  if (timer) return
  timer = setInterval(() => (elapsed.value += 1), 1000)
}
function stopTimer() {
  if (timer) clearInterval(timer)
  timer = null
}

function pick(i) {
  if (finished.value || lock) return
  if (flipped.value.includes(i) || matched.value.has(cards.value[i].key)) return
  startTimer()

  const cur = [...flipped.value, i]
  flipped.value = cur
  if (cur.length < 2) return

  moves.value += 1
  const [a, b] = cur
  if (cards.value[a].key === cards.value[b].key) {
    matched.value = new Set([...matched.value, cards.value[a].key])
    flipped.value = []
    if (matched.value.size === PAIRS) {
      finished.value = true
      stopTimer()
    }
  } else {
    lock = true
    setTimeout(() => {
      flipped.value = []
      lock = false
    }, 750)
  }
}

const isOpen = (i) => flipped.value.includes(i) || matched.value.has(cards.value[i].key)
const stars = computed(() => (moves.value <= 10 ? 3 : moves.value <= 15 ? 2 : 1))
const timeText = computed(
  () => `${Math.floor(elapsed.value / 60)}:${String(elapsed.value % 60).padStart(2, '0')}`,
)

onBeforeUnmount(stopTimer)
newGame()
</script>

<template>
  <div class="gm">
    <header class="gm-head">
      <h3>🎲 社团消消乐</h3>
      <button type="button" class="gm-reset" @click="newGame">重开</button>
    </header>
    <p class="gm-sub">翻牌配对，找出同一个社团的两张牌</p>

    <div class="gm-board" :class="{ done: finished }">
      <button
        v-for="(card, i) in cards"
        :key="card.id"
        type="button"
        class="gm-tile"
        :class="{ open: isOpen(i), matched: matched.has(card.key) }"
        :disabled="isOpen(i)"
        @click="pick(i)"
      >
        <span v-if="!isOpen(i)" class="gm-q">?</span>
        <span v-else class="gm-face">
          <span class="gm-icon">{{ card.club.icon }}</span>
          <span class="gm-name">{{ card.club.name }}</span>
        </span>
      </button>
    </div>

    <div class="gm-stat">
      <span>配对 <b>{{ matched.size }}</b>/{{ PAIRS }}</span>
      <span>步数 <b>{{ moves }}</b></span>
      <span>用时 <b>{{ timeText }}</b></span>
    </div>

    <div v-if="finished" class="gm-done">
      <p class="gm-stars">
        <span v-for="n in 3" :key="n" :class="{ on: n <= stars }">★</span>
      </p>
      <p class="gm-done-text">
        {{ timeText }} · {{ moves }} 步
        {{ stars === 3 ? '· 记性好得离谱！' : stars === 2 ? '· 再快一点就满星' : '· 多玩几局更熟练' }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.gm {
  --g: #43b581;
  padding: 1.1rem 1.2rem 1.3rem;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-background-soft);
}
.gm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}
.gm-head h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 650;
  color: var(--color-heading);
}
.gm-reset {
  font: inherit;
  font-size: 0.72rem;
  padding: 0.2rem 0.65rem;
  color: var(--color-text);
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  cursor: pointer;
  opacity: 0.7;
}
.gm-reset:hover {
  border-color: var(--g);
  color: var(--g);
  opacity: 1;
}
.gm-sub {
  margin: 0.3rem 0 0.9rem;
  font-size: 0.74rem;
  opacity: 0.55;
}

.gm-board {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.45rem;
}
.gm-tile {
  position: relative;
  aspect-ratio: 1;
  padding: 0.2rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-background-mute);
  cursor: pointer;
  transition: transform 0.15s, border-color 0.2s, background 0.2s;
}
.gm-tile:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: var(--g);
}
.gm-tile:disabled {
  cursor: default;
}
.gm-q {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 1.1rem;
  color: var(--g);
  opacity: 0.5;
}
.gm-face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  padding: 0.25rem;
  background: var(--color-background-soft);
}
.gm-icon {
  font-size: 1.1rem;
  line-height: 1;
}
.gm-name {
  font-size: 0.58rem;
  line-height: 1.25;
  text-align: center;
  color: var(--color-heading);
  word-break: break-word;
  overflow: hidden;
}
.gm-tile.matched {
  border-color: var(--g);
  background: rgba(67, 181, 129, 0.12);
  transform: scale(0.96);
}
.gm-board.done .gm-tile {
  pointer-events: none;
}

.gm-stat {
  display: flex;
  justify-content: space-between;
  margin-top: 0.9rem;
  font-size: 0.72rem;
  opacity: 0.6;
}
.gm-stat b {
  font-size: 0.85rem;
  color: var(--color-heading);
  opacity: 1;
}

.gm-done {
  margin-top: 0.9rem;
  padding-top: 0.8rem;
  border-top: 1px dashed var(--color-border);
  text-align: center;
}
.gm-stars {
  margin: 0;
  font-size: 1.1rem;
  letter-spacing: 0.2rem;
  color: var(--color-border);
}
.gm-stars .on {
  color: #f2b705;
}
.gm-done-text {
  margin: 0.3rem 0 0;
  font-size: 0.74rem;
  opacity: 0.7;
}

@media (max-width: 1080px) {
  .gm-name {
    font-size: 0.5rem;
  }
}
</style>

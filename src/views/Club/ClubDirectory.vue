<script setup>
/**
 * 社团名录卡片网格
 * 从 clubs/club.md 的 html 里解析「分类 → 社团名列表」，渲染成小卡片
 */
import { computed } from 'vue'
import { useContentStats } from '../../composables/useContentStats'

const { entries } = useContentStats()

const CAT_META = {
  思想政治类: { icon: '🚩', desc: '理论学习与社会实践' },
  学术科技类: { icon: '🔬', desc: '科研竞赛与技术交流' },
  创新创业类: { icon: '💡', desc: '创意孵化与项目实践' },
  文化体育类: { icon: '🎭', desc: '文体艺术与兴趣团体' },
  志愿公益类: { icon: '❤️', desc: '志愿服务与公益行动' },
  自律互助类: { icon: '📚', desc: '互助成长与自治服务' },
}

function strip(html) {
  return html.replace(/<[^>]+>/g, '').trim()
}

function parseCategories() {
  const entry = entries.find((e) => e.slug === 'clubs')
  if (!entry?.html) return []

  // 按 <h3>分类</h3> 切段
  const parts = entry.html.split(/<h3[^>]*>/)
  const out = []
  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i]
    const m = seg.match(/^([^<]+)<\/h3>([\s\S]*)$/)
    if (!m) continue
    const cat = m[1].trim()
    let body = m[2]

    // 截到下一个 <h2> 为止（避免把后面的「如何加入」也吃进来）
    const h2 = body.indexOf('<h2')
    if (h2 !== -1) body = body.slice(0, h2)

    const names = []
    if (cat === '文化体育类') {
      // 文体类是：【艺术】A、B、【体育】C、D、【文化】E、F
      const rows = [...body.matchAll(/<strong>([^<]+)<\/strong>：([\s\S]*?)(?:<\/li>|<\/ul>|$)/g)]
      for (const r of rows) {
        const sub = strip(r[1])
        const list = strip(r[2])
          .split('、')
          .map((x) => x.trim())
          .filter(Boolean)
        for (const n of list) names.push({ name: n, sub })
      }
    } else {
      const text = strip(body).replace(/\s+/g, '')
      for (const n of text.split('、')) {
        const t = n.trim()
        if (t && t.length <= 20) names.push({ name: t, sub: '' })
      }
    }

    const clean = names
      .map((n) => ({ ...n, name: n.name.replace(/^[-*·\s]+/, '').replace(/[。，,.]+$/, ''), cat }))
      .filter((n) => n.name && n.name.length <= 20)

    if (clean.length) {
      out.push({
        cat,
        icon: CAT_META[cat]?.icon || '🎯',
        desc: CAT_META[cat]?.desc || '',
        items: clean,
      })
    }
  }
  return out
}

const categories = computed(parseCategories)
const total = computed(() => categories.value.reduce((s, c) => s + c.items.length, 0))

/* ---------- 跳转判定：有词条去详情，没有去「待建设」占位页 ---------- */

// 已发布的社团词条 slug 集合
const publishedSlugs = computed(
  () => new Set(entries.filter((e) => e.module === 'organization').map((e) => e.slug)),
)

// 社团名 → 稳定的 slug（拼音不搞了，用 encode 保证唯一且可读）
function slugOf(name) {
  return `club-${encodeURIComponent(name).replace(/%/g, '').toLowerCase()}`
}

// 每个社团的跳转目标
function hrefOf(item) {
  const slug = slugOf(item.name)
  return publishedSlugs.value.has(slug)
    ? `/wiki/${slug}` // 已有宣传页
    : `/club/coming?name=${encodeURIComponent(item.name)}&cat=${encodeURIComponent(item.cat || '')}` // 占位页
}

function hasPage(item) {
  return publishedSlugs.value.has(slugOf(item.name))
}
</script>

<template>
  <div class="cc-grid">
    <section v-for="c in categories" :key="c.cat" class="cc-block">
      <header class="cc-head">
        <span class="cc-icon" aria-hidden="true">{{ c.icon }}</span>
        <h3 class="cc-title">{{ c.cat }}</h3>
        <span class="cc-count">{{ c.items.length }}</span>
      </header>
      <p v-if="c.desc" class="cc-desc">{{ c.desc }}</p>

      <div class="cc-cards">
        <RouterLink
          v-for="item in c.items"
          :key="item.name"
          class="cc-card"
          :class="{ 'has-page': hasPage(item) }"
          :to="hrefOf(item)"
          :title="item.sub || c.cat"
        >
          <span class="cc-name">{{ item.name }}</span>
          <span v-if="item.sub" class="cc-sub">{{ item.sub }}</span>
        </RouterLink>
      </div>
    </section>

    <p v-if="categories.length" class="cc-total">
      共 <b>{{ total }}</b> 个社团 · 具体招新以各社团当年公告为准
    </p>
  </div>
</template>

<style scoped>
.cc-grid {
  --g: #43b581;
}

/* 每个分类一块 */
.cc-block {
  margin: 0 0 2rem;
}
.cc-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.3rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--color-border);
}
.cc-icon {
  font-size: 1rem;
  line-height: 1;
}
.cc-title {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 650;
  color: var(--color-heading);
}
.cc-count {
  margin-left: auto;
  font-size: 0.72rem;
  opacity: 0.45;
}
.cc-desc {
  margin: 0.4rem 0 0.9rem;
  font-size: 0.76rem;
  opacity: 0.55;
}

/* 卡片网格 */
.cc-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 0.5rem;
}

.cc-card {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.55rem 0.7rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-background-soft);
  color: inherit;
  text-decoration: none;
  transition: border-color 0.2s, background 0.2s, transform 0.15s;
  cursor: pointer;
}
.cc-card:hover {
  border-color: var(--g);
  background: var(--color-background-mute);
  transform: translateY(-1px);
}

/* 已有宣传页的：左边加一条绿线 */
.cc-card.has-page {
  border-left: 2px solid var(--g);
}

.cc-name {
  font-size: 0.8rem;
  line-height: 1.4;
  color: var(--color-heading);
  word-break: break-word;
}
.cc-sub {
  font-size: 0.66rem;
  opacity: 0.45;
}

.cc-total {
  margin: 0.4rem 0 0;
  font-size: 0.74rem;
  opacity: 0.5;
}
.cc-total b {
  color: var(--color-heading);
  opacity: 1;
}

@media (max-width: 640px) {
  .cc-cards {
    grid-template-columns: repeat(auto-fill, minmax(108px, 1fr));
    gap: 0.4rem;
  }
  .cc-name {
    font-size: 0.72rem;
  }
}
</style>

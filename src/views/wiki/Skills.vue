<script setup>
import { computed, ref } from 'vue'
import '../../assets/pages.css'
import Title from '../../components/Title.vue'
import { skillCategories, skills } from '../../data/skills'

const query = ref('')
const category = ref('全部')

const list = computed(() => {
  const q = query.value.trim().toLowerCase()
  return skills.filter((skill) => {
    const hitCategory = category.value === '全部' || skill.category === category.value
    if (!hitCategory) return false
    if (!q) return true
    return `${skill.title} ${skill.en} ${skill.tagline} ${skill.summary}`.toLowerCase().includes(q)
  })
})
</script>

<template>
  <Title />

  <main class="pg skill-page">
    <div class="pg-wrap">
      <header class="pg-hero skill-hero">
        <span class="pg-eyebrow">SKILLS / 技能库</span>
        <h1>把课程交付变成标准流程</h1>
        <p class="pg-lead">
          华南理工大学课程大作业的 Agent Skills：报告、答辩 PPT、演示视频，以及把新流程沉淀成技能的元技能。装一次，之后直接说需求。
        </p>
      </header>

      <div class="skill-toolbar">
        <label class="skill-search">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="9" cy="9" r="5.5" />
            <path d="M13.5 13.5 17 17" />
          </svg>
          <input v-model="query" type="search" placeholder="搜技能，比如 ppt、报告、字幕" />
        </label>
        <div class="skill-chips">
          <button
            v-for="item in skillCategories"
            :key="item"
            type="button"
            :class="{ on: category === item }"
            @click="category = item"
          >
            {{ item }}
          </button>
        </div>
      </div>

      <section class="skill-grid" aria-label="技能列表">
        <RouterLink v-for="skill in list" :key="skill.slug" class="skill-card" :to="`/skills/${skill.slug}`">
          <div class="skill-card-top">
            <span class="skill-cat">{{ skill.category }}</span>
            <span class="skill-platform">{{ skill.platform }}</span>
          </div>
          <h2>{{ skill.title }}</h2>
          <p class="skill-tagline">{{ skill.tagline }}</p>
          <p class="skill-summary">{{ skill.summary }}</p>
          <span class="skill-more">查看详情 →</span>
        </RouterLink>
        <p v-if="!list.length" class="pg-note">没有匹配的技能。</p>
      </section>

      <footer class="skill-foot">
        <p>
          技能仓库：
          <a href="https://github.com/SCUTWiki/awesome-schoolwork-skill" target="_blank" rel="noopener">
            SCUTWiki/awesome-schoolwork-skill ↗
          </a>
        </p>
        <p>安装全部：<code>npx skills add SCUTWiki/awesome-schoolwork-skill</code></p>
      </footer>
    </div>
  </main>
</template>

<style scoped>
.skill-hero { padding-bottom: 8px; }
.skill-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 18px 0 22px;
  flex-wrap: wrap;
}
.skill-search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: min(420px, 100%);
  height: 42px;
  padding: 0 14px;
  border: 1px solid var(--ik-line, #e3e3dc);
  border-radius: 999px;
  background: var(--ik-surface, #fff);
}
.skill-search svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: var(--ik-muted, #6f6f6b);
  stroke-width: 1.6;
}
.skill-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--ik-ink, #161616);
  font-size: 13px;
}
.skill-chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.skill-chips button {
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--ik-line, #e3e3dc);
  background: transparent;
  color: var(--ik-muted, #6f6f6b);
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, background 0.2s;
}
.skill-chips button.on {
  background: var(--ik-ink, #161616);
  border-color: var(--ik-ink, #161616);
  color: var(--ik-bg, #f5f5f2);
}
.skill-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.skill-card {
  display: block;
  padding: 18px 18px 16px;
  border: 1px solid var(--ik-line, #e3e3dc);
  border-radius: 12px;
  background: var(--ik-surface, #fff);
  color: var(--ik-ink, #161616);
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}
.skill-card:hover {
  border-color: var(--ik-blue, #3c6f9c);
  transform: translateY(-2px);
  box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.5);
}
.skill-card-top {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  letter-spacing: 1px;
  color: var(--ik-muted, #6f6f6b);
}
.skill-card h2 {
  margin: 8px 0 4px;
  font-size: 18px;
  font-weight: 650;
}
.skill-tagline {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--ik-blue, #3c6f9c);
}
.skill-summary {
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 1.75;
  color: var(--ik-muted, #6f6f6b);
}
.skill-more {
  font-size: 11px;
  color: var(--ik-muted, #6f6f6b);
}
.skill-foot {
  margin-top: 26px;
  font-size: 12px;
  color: var(--ik-muted, #6f6f6b);
}
.skill-foot a { color: var(--ik-blue, #3c6f9c); }
.skill-foot code {
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--ik-surface-2, #efefea);
  font-size: 11px;
}
@media (max-width: 720px) {
  .skill-grid { grid-template-columns: 1fr; }
}
</style>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import '../../assets/pages.css'
import Title from '../../components/Title.vue'
import { findSkill, skills } from '../../data/skills'

const route = useRoute()
const skill = computed(() => findSkill(String(route.params.slug || '')))
const copied = ref('')

const related = computed(() =>
  skills.filter((item) => item.slug !== skill.value?.slug).slice(0, 3),
)

function repoUrl(item) {
  return `https://github.com/SCUTWiki/awesome-schoolwork-skill/tree/main/skills/${item.slug}`
}

async function copy(text, key) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  copied.value = key
  setTimeout(() => {
    if (copied.value === key) copied.value = ''
  }, 1600)
}
</script>

<template>
  <Title />

  <main class="pg skill-page">
    <div class="pg-wrap">
      <template v-if="skill">
        <nav class="skill-back">
          <RouterLink to="/skills">← 技能库</RouterLink>
          <span>{{ skill.category }} · {{ skill.platform }}</span>
        </nav>

        <header class="skill-hero">
          <span class="pg-eyebrow">{{ skill.en }}</span>
          <h1>{{ skill.title }}</h1>
          <p class="skill-tagline">{{ skill.tagline }}</p>
          <p class="pg-lead">{{ skill.summary }}</p>
        </header>

        <div class="skill-call">
          <div class="skill-call-row">
            <span>安装</span>
            <code>{{ skill.install }}</code>
            <button type="button" @click="copy(skill.install, 'install')">
              {{ copied === 'install' ? '已复制' : '复制' }}
            </button>
          </div>
          <div class="skill-call-row">
            <span>调用</span>
            <code>{{ skill.trigger }}</code>
            <button type="button" @click="copy(skill.trigger, 'trigger')">
              {{ copied === 'trigger' ? '已复制' : '复制' }}
            </button>
          </div>
        </div>

        <div class="skill-cols">
          <section class="skill-block">
            <h2>能做什么</h2>
            <ul class="skill-dots">
              <li v-for="point in skill.points" :key="point">{{ point }}</li>
            </ul>
          </section>

          <section class="skill-block">
            <h2>产出</h2>
            <ul class="skill-dots">
              <li v-for="output in skill.outputs" :key="output">{{ output }}</li>
            </ul>
          </section>
        </div>

        <section class="skill-block">
          <h2>工作流</h2>
          <ol class="skill-steps">
            <li v-for="(step, index) in skill.steps" :key="step">
              <span>{{ String(index + 1).padStart(2, '0') }}</span>
              {{ step }}
            </li>
          </ol>
        </section>

        <section class="skill-block">
          <h2>包含文件</h2>
          <ul class="skill-files">
            <li v-for="file in skill.files" :key="file"><code>{{ file }}</code></li>
          </ul>
        </section>

        <footer class="skill-foot">
          <a :href="repoUrl(skill)" target="_blank" rel="noopener">在 GitHub 查看这个技能 ↗</a>
          <RouterLink to="/skills">返回技能库 →</RouterLink>
        </footer>

        <section class="skill-related">
          <h2>其他技能</h2>
          <div class="skill-related-list">
            <RouterLink v-for="item in related" :key="item.slug" :to="`/skills/${item.slug}`">
              <b>{{ item.title }}</b>
              <span>{{ item.tagline }}</span>
            </RouterLink>
          </div>
        </section>
      </template>

      <template v-else>
        <header class="skill-hero">
          <span class="pg-eyebrow">SKILLS</span>
          <h1>没有这个技能</h1>
          <p class="pg-lead">它可能还没被收录，或者链接里的名字拼错了。</p>
        </header>
        <RouterLink class="skill-back-inline" to="/skills">← 回技能库</RouterLink>
      </template>
    </div>
  </main>
</template>

<style scoped>
.skill-back {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 6px 0 18px;
  font-size: 11px;
  color: var(--ik-muted, #6f6f6b);
}
.skill-back a { color: var(--ik-muted, #6f6f6b); }
.skill-back a:hover { color: var(--ik-blue, #3c6f9c); }
.skill-tagline {
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--ik-blue, #3c6f9c);
}
.skill-call {
  display: grid;
  gap: 8px;
  margin: 18px 0 24px;
  padding: 14px;
  border: 1px solid var(--ik-line, #e3e3dc);
  border-radius: 12px;
  background: var(--ik-surface, #fff);
}
.skill-call-row {
  display: grid;
  grid-template-columns: 40px 1fr auto;
  gap: 10px;
  align-items: center;
}
.skill-call-row span {
  font-size: 11px;
  color: var(--ik-muted, #6f6f6b);
}
.skill-call-row code {
  padding: 8px 10px;
  border-radius: 7px;
  background: var(--ik-surface-2, #efefea);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.skill-call-row button {
  height: 30px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--ik-line, #e3e3dc);
  background: transparent;
  font-size: 11px;
  color: var(--ik-ink, #161616);
  cursor: pointer;
}
.skill-call-row button:hover { border-color: var(--ik-blue, #3c6f9c); color: var(--ik-blue, #3c6f9c); }
.skill-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.skill-block { margin-bottom: 22px; }
.skill-block h2 {
  margin: 0 0 10px;
  font-size: 12px;
  letter-spacing: 2px;
  font-weight: 600;
  color: var(--ik-muted, #6f6f6b);
}
.skill-dots {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 8px;
}
.skill-dots li {
  position: relative;
  padding-left: 14px;
  font-size: 13px;
  line-height: 1.7;
}
.skill-dots li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.65em;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ik-blue, #3c6f9c);
}
.skill-steps {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 10px;
}
.skill-steps li {
  display: grid;
  grid-template-columns: 34px 1fr;
  gap: 10px;
  font-size: 13px;
  line-height: 1.7;
}
.skill-steps span {
  color: var(--ik-blue, #3c6f9c);
  font-variant-numeric: tabular-nums;
}
.skill-files {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.skill-files code {
  padding: 5px 8px;
  border-radius: 6px;
  border: 1px solid var(--ik-line, #e3e3dc);
  font-size: 11px;
  color: var(--ik-muted, #6f6f6b);
}
.skill-foot {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0 28px;
  padding-top: 14px;
  border-top: 1px solid var(--ik-line, #e3e3dc);
  font-size: 12px;
}
.skill-foot a { color: var(--ik-blue, #3c6f9c); }
.skill-related h2 {
  margin: 0 0 10px;
  font-size: 12px;
  letter-spacing: 2px;
  font-weight: 600;
  color: var(--ik-muted, #6f6f6b);
}
.skill-related-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.skill-related-list a {
  padding: 12px;
  border: 1px solid var(--ik-line, #e3e3dc);
  border-radius: 10px;
  color: var(--ik-ink, #161616);
}
.skill-related-list a:hover { border-color: var(--ik-blue, #3c6f9c); }
.skill-related-list b { display: block; font-size: 13px; }
.skill-related-list span {
  display: block;
  margin-top: 4px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--ik-muted, #6f6f6b);
}
.skill-back-inline { color: var(--ik-blue, #3c6f9c); font-size: 13px; }
@media (max-width: 720px) {
  .skill-cols { grid-template-columns: 1fr; }
  .skill-related-list { grid-template-columns: 1fr; }
}
</style>

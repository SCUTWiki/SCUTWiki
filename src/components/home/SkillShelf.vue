<script setup>
import { skills } from '../../data/skills'
</script>

<template>
  <section class="skill-shelf" aria-label="SCUT 技能">
    <div class="skill-head">
      <h2>SKILL</h2>
      <span class="skill-line" />
      <RouterLink to="/skills" class="skill-all">全部 →</RouterLink>
    </div>

    <ul class="skill-list">
      <li v-for="skill in skills" :key="skill.slug">
        <RouterLink :to="`/skills/${skill.slug}`">
          <b>{{ skill.title }}</b>
          <span>{{ skill.tagline }}</span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.skill-shelf { margin-top: 26px; }
.skill-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.skill-head h2 {
  margin: 0;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: 600;
  color: var(--ik-muted, #6f6f6b);
}
.skill-line { flex: 1; height: 1px; background: var(--ik-line, #e3e3dc); }
.skill-all {
  font-size: 10px;
  color: var(--ik-muted, #6f6f6b);
}
.skill-all:hover { color: var(--ik-blue, #3c6f9c); }
.skill-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
}
.skill-list a {
  display: grid;
  gap: 2px;
  padding: 9px 10px;
  border: 1px solid var(--ik-line, #e3e3dc);
  border-radius: 8px;
  background: var(--ik-surface, #fff);
  color: var(--ik-ink, #161616);
  transition: border-color 0.18s ease;
}
.skill-list a:hover { border-color: var(--ik-blue, #3c6f9c); }
.skill-list b { font-size: 12px; font-weight: 650; }
.skill-list span {
  font-size: 10.5px;
  line-height: 1.5;
  color: var(--ik-muted, #6f6f6b);
}
</style>

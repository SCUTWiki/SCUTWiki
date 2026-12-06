<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import OpensourceNav from './OpensourceNav.vue'
import { PROJECTS, PROJECT_DETAILS, fmt } from './opensourceData.js'
import { useRings } from './rings.js'
import './opensource.css'

useRings()

const route = useRoute()
const router = useRouter()

const name = computed(() => decodeURIComponent(route.params.name || ''))
const proj = computed(() => PROJECTS.find((p) => p.name === name.value))
const detail = computed(() => (proj.value ? PROJECT_DETAILS[proj.value.name] || {} : {}))

const avatarText = computed(() => (proj.value ? proj.value.author.charAt(0).toUpperCase() : ''))
const brief = computed(() => detail.value.brief || '来自本校的开源项目，欢迎打开仓库了解详情。')
const desc = computed(() => detail.value.desc || '这个项目的详细介绍正在补充中，可先查看仓库 README 了解功能与使用方式。')
const license = computed(() => detail.value.license || '未注明')
const updated = computed(() => detail.value.updated || proj.value?.date || '')
const images = computed(() => detail.value.images || [])

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/opensource/projects')
}
</script>

<template>
  <div class="opensource-page">
    <OpensourceNav current="opensource" />

    <main class="detail-main">
      <button class="back-btn" type="button" @click="goBack">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 12H5"></path>
          <path d="m11 18-6-6 6-6"></path>
        </svg>
        返回
      </button>

      <!-- 未找到项目时的降级提示 -->
      <section v-if="!proj" class="building-card">
        <span class="badge">提示</span>
        <h1>项目信息暂未收录</h1>
        <p>这个项目的详情页还在准备中，先回开源社区看看其他项目吧。</p>
        <RouterLink to="/opensource/projects">返回开源社区</RouterLink>
      </section>

      <div v-else>
        <!-- 标题 + 统计 -->
        <section class="detail-head">
          <div class="detail-title-row">
            <h1>{{ proj.name }}</h1>
          </div>
          <div class="detail-stats">
            <span class="stat">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.9z"/></svg>
              {{ fmt(proj.stars) }}
            </span>
            <span class="stat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 12S5.7 6.2 12 6.2 21.8 12 21.8 12 18.3 17.8 12 17.8 2.2 12 2.2 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor" stroke="none"/></svg>
              {{ fmt(proj.visits) }}
            </span>
            <span class="stat-date">发布于 {{ proj.date }}</span>
          </div>
        </section>

        <!-- 作者：头像 + 名字 + 简介 -->
        <section class="detail-author">
          <div class="author-head">
            <div class="avatar" :class="`g-${proj.tone}`">{{ avatarText }}</div>
            <div class="author-name">{{ proj.author }}</div>
          </div>
          <p class="author-brief">{{ brief }}</p>
        </section>

        <!-- 仓库 / 演示地址（暂未接真实链接） -->
        <section class="detail-links">
          <a class="link-btn" href="#" @click.prevent>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"></path>
            </svg>
            <span>仓库地址</span>
          </a>
          <a class="link-btn ghost" href="#" @click.prevent>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <path d="M15 3h6v6"></path>
              <path d="M10 14 21 3"></path>
            </svg>
            在线演示
          </a>
        </section>

        <!-- 演示图（选填，有才显示） -->
        <section v-if="images.length" class="detail-section">
          <h3>演示图</h3>
          <div class="gallery-grid">
            <div v-for="img in images" :key="img.label" class="gallery-shot" :class="`g-${img.tone}`">
              <span class="glyph">{{ img.glyph }}</span>
              <span class="gallery-label">{{ img.label }}</span>
            </div>
          </div>
        </section>

        <!-- 项目介绍 -->
        <section class="detail-section">
          <h3>项目介绍</h3>
          <p class="detail-desc">{{ desc }}</p>
        </section>

        <!-- 元信息 -->
        <section class="detail-meta">
          <span>开源许可证：<b>{{ license }}</b></span>
          <span>最近更新：<b>{{ updated }}</b></span>
        </section>

        <!-- 讨论区 -->
        <section class="detail-discuss">
          <div class="discuss-divider"></div>
          <h2 class="discuss-title">讨论区</h2>
          <div class="empty">
            <strong>登录账号后可发表评论</strong>
            登录后即可在此讨论项目问题、使用反馈与改进建议
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.opensource-page {
  min-height: 100vh;
  background: #fff;
  color: var(--ink, #0f172a);
  font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif;
}
:global(html[data-theme='dark']) .opensource-page { background: #0c1017; }
.stat-date { color: var(--muted, #64748b); }
</style>

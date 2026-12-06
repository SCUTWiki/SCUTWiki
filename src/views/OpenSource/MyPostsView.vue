<script setup>
import { computed, ref } from 'vue'

import OpensourceNav from './OpensourceNav.vue'
import { MY_POSTS, POST_STATUS, TL_DOT } from './opensourceData.js'
import { useRings } from './rings.js'
import './opensource.css'

useRings()

const railLinks = [
  { label: '投稿流程', to: '/opensource/guide', active: false },
  { label: '提交项目', to: '/opensource/submit', active: false },
  { label: '我的投稿', to: '/opensource/myposts', active: true },
]

const activeId = ref(MY_POSTS[0].id)
const active = computed(() => MY_POSTS.find((p) => p.id === activeId.value))
const activeStatus = computed(() => POST_STATUS[active.value.status])
</script>

<template>
  <div class="opensource-page">
    <OpensourceNav current="opensource" />

    <div class="layout">
      <aside class="rail">
        <div class="rail-inner">
          <RouterLink class="rail-home" to="/opensource">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 12H5"></path>
              <path d="m11 18-6-6 6-6"></path>
            </svg>
            返回
          </RouterLink>
          <div class="rail-actions rail-nav">
            <RouterLink
              v-for="item in railLinks"
              :key="item.label"
              class="rail-btn"
              :class="{ 'is-active': item.active }"
              :to="item.to"
            >
              {{ item.label }}
            </RouterLink>
          </div>
        </div>
      </aside>

      <main class="main">
        <div class="records-head">
          <div>
            <h2>我的投稿</h2>
            <p class="crumbs">贡献记录与各条投稿的审核进度，点击左侧记录查看详情</p>
          </div>
        </div>

        <div class="posts-layout">
          <section class="posts-list">
            <div
              v-for="p in MY_POSTS"
              :key="p.id"
              class="post-item"
              :class="{ 'is-active': p.id === activeId }"
              @click="activeId = p.id"
            >
              <div class="post-thumb" :class="`g-${p.tone}`">{{ p.glyph }}</div>
              <div class="post-body">
                <h3>{{ p.name }}</h3>
                <div class="post-meta">
                  <span>{{ p.cat }}</span><span>·</span><span>{{ p.date }}</span>
                </div>
                <span class="post-status" :class="POST_STATUS[p.status].cls">{{ POST_STATUS[p.status].label }}</span>
              </div>
            </div>
          </section>

          <section class="posts-detail">
            <h3>{{ active.name }}</h3>
            <p class="detail-sub">
              {{ active.cat }} · 投稿于 {{ active.date }}
              <span class="post-status" :class="activeStatus.cls">{{ activeStatus.label }}</span>
            </p>
            <div class="timeline">
              <div v-for="(s, i) in active.steps" :key="i" class="tl-item" :class="s.state">
                <div class="tl-dot">{{ TL_DOT[s.state] }}</div>
                <div class="tl-body">
                  <h4>{{ s.title }}</h4>
                  <p v-if="s.desc">{{ s.desc }}</p>
                  <div v-if="s.note" class="tl-note">{{ s.note }}</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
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
.post-body { min-width: 0; }
</style>

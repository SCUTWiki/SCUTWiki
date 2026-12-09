<script setup>
/**
 * 社团宣传页占位：宣传内容还没交过来时落到这里
 * 用法：/club/coming?name=社团名&cat=分类
 */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Title from '../../components/Title.vue'

const route = useRoute()
const router = useRouter()

const name = computed(() => String(route.query.name || '这个社团'))
const cat = computed(() => String(route.query.cat || ''))

const back = () => {
  if (window.history.state?.back) router.back()
  else router.push('/club/clubs')
}
</script>

<template>
  <div class="club-app">
    <Title variant="home" :compact="true" />

    <div class="cm-wrap">
      <header class="cm-bar">
        <button type="button" class="cm-back" @click="back">← 返回</button>
        <span class="cm-brand">SCUT · 社团</span>
      </header>

      <div class="cm-card">
        <p class="cm-icon" aria-hidden="true">📝</p>
        <h1 class="cm-title">{{ name }}</h1>
        <p v-if="cat" class="cm-cat">{{ cat }}</p>

        <p class="cm-text">这个社团的宣传页还在建设中。</p>
        <p class="cm-text-sm">
          宣传内容由社团自己提供，交过来之后会在这里展示，包括社团介绍、活动照片、招新信息等。
        </p>

        <div class="cm-actions">
          <RouterLink class="cm-btn" to="/club/clubs">看看其他社团 →</RouterLink>
          <a class="cm-btn ghost" href="https://github.com/SCUTWiki/SCUTWiki/issues" target="_blank" rel="noopener">
            帮它补充内容
          </a>
        </div>
      </div>

      <p class="cm-tip">
        如果你是<b>{{ name }}</b>的成员，欢迎把宣传材料提交给我们。
      </p>
    </div>
  </div>
</template>

<style scoped>
.club-app {
  --hp-green: #43b581;
  color: var(--color-text);
}

.cm-wrap {
  max-width: 680px;
  margin: 0 auto;
  padding: 1.2rem 1.25rem 4rem;
  font-family: 'Noto Serif SC', 'Songti SC', Georgia, serif;
}

.cm-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  margin-bottom: 2rem;
}
.cm-back {
  font: inherit;
  font-size: 0.84rem;
  cursor: pointer;
  color: var(--hp-green);
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 0.3rem 0.8rem;
}
.cm-back:hover {
  border-color: var(--hp-green);
}
.cm-brand {
  font-size: 0.84rem;
  opacity: 0.7;
}

.cm-card {
  padding: 2.4rem 2rem;
  text-align: center;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-background-soft);
}

.cm-icon {
  margin: 0 0 0.8rem;
  font-size: 2.2rem;
  line-height: 1;
  filter: grayscale(0.4);
  opacity: 0.8;
}

.cm-title {
  margin: 0 0 0.4rem;
  font-size: 1.7rem;
  font-weight: 700;
  color: var(--color-heading);
  letter-spacing: 0.02em;
}

.cm-cat {
  margin: 0 0 1.6rem;
  font-size: 0.78rem;
  letter-spacing: 2px;
  opacity: 0.45;
}

.cm-text {
  margin: 0 0 0.6rem;
  font-size: 0.98rem;
  color: var(--color-heading);
}

.cm-text-sm {
  margin: 0 auto;
  max-width: 420px;
  font-size: 0.82rem;
  line-height: 1.85;
  opacity: 0.6;
}

.cm-actions {
  display: flex;
  justify-content: center;
  gap: 0.7rem;
  margin-top: 1.8rem;
  flex-wrap: wrap;
}

.cm-btn {
  font: inherit;
  font-size: 0.84rem;
  padding: 0.45rem 1.2rem;
  border-radius: 999px;
  border: 1px solid var(--hp-green);
  background: var(--hp-green);
  color: #fff;
  text-decoration: none;
  transition: opacity 0.2s;
}
.cm-btn:hover {
  opacity: 0.85;
}
.cm-btn.ghost {
  background: transparent;
  color: var(--hp-green);
}
.cm-btn.ghost:hover {
  background: rgba(67, 181, 129, 0.1);
}

.cm-tip {
  margin: 1.6rem 0 0;
  text-align: center;
  font-size: 0.76rem;
  line-height: 1.8;
  opacity: 0.45;
}
.cm-tip b {
  color: var(--color-heading);
  opacity: 1;
}
</style>

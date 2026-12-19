<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import ThemeSwitch from '../components/ThemeSwitch.vue'
import { useContentStats, formatDate } from '../composables/useContentStats'
import { useInteractive } from '../composables/useInteractive'
import { useCommand } from '../composables/useCommand'

defineProps({
  variant: { type: String, default: 'home' },
  // 默认与首页同一套标题排版；只保留 prop 兼容旧调用
  compact: { type: Boolean, default: false },
})

const router = useRouter()


const { open: panelOpen, toggle: togglePanel } = useInteractive()
const { show: showCommand } = useCommand()
const pulling = ref(false)
// ink 下全站统一用首页那套标题排版；手帐试验皮肤的内页暂时保留窄版
const legacyCompact = document.documentElement.dataset.skin === 'journal'

// 顶部「更多」菜单：把关于/联系/赞助收进一个按钮
const moreOpen = ref(false)
const moreRef = ref(null)
const moreLinks = [
  { label: '关于我们', href: '/about' },
  { label: '联系我们 / 投稿', href: '/contact-us' },
  { label: '支持 / 赞助我们', href: '/support' },
  { label: '技能库', href: '/skills' },
  { label: '全部词条', href: '/wiki' },
]

function onDocumentClick(event) {
  if (!moreRef.value?.contains(event.target)) moreOpen.value = false
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
watch(() => router.currentRoute.value.fullPath, () => { moreOpen.value = false })

function onFlagClick() {
  pulling.value = false
  // 重新触发一次下拉动画
  requestAnimationFrame(() => {
    pulling.value = true
    window.setTimeout(() => { pulling.value = false }, 620)
  })
  togglePanel()
}

const { entries, counts } = useContentStats()

// 最近更新的一篇词条
const latest = computed(() => entries[0] || null)
const updateText = computed(() =>
  latest.value
    ? `《${latest.value.title}》 更新于 ${formatDate(latest.value.updatedAt)} · 共 ${counts.doc} 篇词条`
    : '暂无更新',
)


const headerQuery = ref('')

function submitHeaderSearch() {
  const q = headerQuery.value.trim()
  if (q) router.push({ path: '/search', query: { q } })
}

function goHome() {
  router.push('/')
}

</script>

<template>
  <!-- 首页：整条绿色带 + 工具条 + 旗子 -->
  <header v-if="variant === 'home'" class="hp-head" :class="{ 'is-compact': compact || legacyCompact, 'is-home': variant === 'home' }">
    <div class="hp-band" aria-hidden="true">
      <svg viewBox="0 0 1512 240" preserveAspectRatio="none">
        <defs>
          <linearGradient id="hp-band-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#36936d" />
            <stop offset="1" stop-color="#1d5b45" />
          </linearGradient>
          <clipPath id="hp-band-clip">
            <path d="
              M0,150
              C 70,150 120,146 168,140
              C 212,134 246,122 268,110
              C 284,102 294,96 308,98
              C 336,102 358,88 388,72
              C 438,46 482,14 532,4
              C 562,0 590,0 620,0
              L1512,0
              L1512,212
              C 1380,226 1250,204 1112,218
              C 976,232 848,208 712,222
              C 578,236 442,210 312,224
              C 196,236 92,218 0,226
              Z" />
          </clipPath>
        </defs>
        <g clip-path="url(#hp-band-clip)">
          <rect width="1512" height="240" fill="url(#hp-band-grad)" />
          <path fill="#46a87e" d="
            M300,0 C 336,90 348,170 380,240 L900,240 C 950,170 1000,90 1040,0 Z" />
          <path fill="#174a38" d="
            M1040,0 C 1000,90 950,170 900,240 L1512,240 L1512,0 Z" />
          <path fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1.2" d="
            M1040,0 C 1000,90 950,170 900,240" />
          <path fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1" d="
            M300,0 C 336,90 348,170 380,240" />
        </g>
      </svg>
    </div>

    <!-- Logo：图标 + 文字（横向） -->
    <a class="hp-brand" href="/" @click.prevent="goHome">
      <img class="hp-brand-mark" src="../assets/logo-mark.png" alt="" />
      <span class="hp-brand-word">
        <span class="hp-brand-word-base" aria-hidden="true" />
        <img class="hp-brand-word-color" src="../assets/logo-word.png" alt="SCUTWiki" />
      </span>
    </a>

    <!-- 最新更新：取词条里最近更新的一篇 -->
    <RouterLink class="hp-tool hp-update" :to="latest?.href || '/wiki'">
      <i class="hp-dot" />
      <span class="hp-tag">最新</span>
      <span class="hp-txt">{{ updateText }}</span>
    </RouterLink>

    <!-- 搜索：跳转到独立搜索页 -->
    <form class="hp-tool hp-search hp-search-form" role="search" @submit.prevent="submitHeaderSearch">
      <svg class="hp-search-ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4 4" stroke-linecap="round" />
      </svg>
      <input
        v-model="headerQuery"
        class="hp-search-input"
        type="search"
        placeholder="搜索课程、老师、词条…"
        aria-label="搜索"
      />
      <button class="hp-search-cmd" type="button" aria-label="命令面板" title="命令面板（⌘K）" @click="showCommand">⌘K</button>
      <button class="hp-search-submit" type="submit">搜索</button>
    </form>

    <!-- 仓库 + 主题 -->
    <div class="hp-tool hp-tools">
      <a
        class="hp-ic"
        href="https://github.com/SCUTWiki/SCUTWiki"
        target="_blank"
        rel="noopener"
        title="GitHub 仓库"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.1-1.47-1.1-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.88 1.52 2.32 1.08 2.88.82.09-.64.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
        </svg>
      </a>
      <span class="hp-div" />
      <ThemeSwitch />
    </div>

    <!-- 更多：关于 / 联系 / 赞助 收进一个按钮 -->
    <div ref="moreRef" class="hp-more" :class="{ 'is-open': moreOpen }">
      <button
        class="hp-more-btn"
        type="button"
        :aria-expanded="moreOpen"
        aria-haspopup="menu"
        @click.stop="moreOpen = !moreOpen"
      >
        更多
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
          <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>

      <Transition name="hp-more-fade">
        <nav v-if="moreOpen" class="hp-more-menu" role="menu">
          <RouterLink
            v-for="link in moreLinks"
            :key="link.href"
            :to="link.href"
            role="menuitem"
            @click="moreOpen = false"
          >
            <span>{{ link.label }}</span>
          </RouterLink>
        </nav>
      </Transition>
    </div>

    <!-- 倒挂三角旗：点开拉出一条目录 -->
    <button
      class="hp-flag"
      :class="{ 'is-pulling': pulling }"
      type="button"
      :aria-expanded="panelOpen"
      aria-label="展开互动区"
      @click="onFlagClick"
    >
      <i class="hp-flag-pin" />
      <svg class="hp-flag-cloth" viewBox="0 0 44 54" aria-hidden="true">
        <path d="M2 2H42L22 52Z" fill="#f7f2e4" stroke="rgba(19,34,27,.22)" stroke-width="1" />
        <path d="M25 15a9 9 0 1 0 0 18 11.5 11.5 0 0 1 0-18z" fill="#1d5b45" />
      </svg>
    </button>

    <SearchEngine :open="searchOpen" @close="searchOpen = false" />
  </header>

  <!-- 其它页面：保持原来的标题样式 -->
  <header v-else class="hero">
    <h1 class="brand" @click="goHome">
      <img class="logo" src="../assets/logo.svg" alt="" />
      <span>SCUT<span class="accent">Wiki</span></span>
    </h1>
    <p class="tagline">welcome, students of SCUT!</p>
  </header>
</template>

<style scoped>
.hp-search-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.hp-search-link:hover {
  border-color: rgba(67, 181, 129, 0.6);
}

.hero {
  padding: 3rem 0 2.5rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: clamp(2rem, 6vw, 3.2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: var(--color-heading);
  cursor: pointer;
}

.accent {
  color: var(--ik-blue, hsla(160, 100%, 37%, 1));
}

.tagline {
  margin-top: 0.75rem;
  font-size: 1.05rem;
  color: var(--color-text);
  opacity: 0.7;
}

.logo {
  width: 0.85em;
  height: 0.85em;
  flex-shrink: 0;
  display: block;
}
</style>

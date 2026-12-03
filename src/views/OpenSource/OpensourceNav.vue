<script setup>
import { ref } from 'vue'
import { useTheme } from '../../composables/useTheme'
import logoMark from '../../assets/logo.svg'

defineProps({
  // 当前导航高亮项的 key，对应下方 navItems 的 key
  current: { type: String, default: 'opensource' },
})

const { theme, toggle } = useTheme()

const navItems = [
  { key: 'home', label: '首页', to: '/' },
  { key: 'college', label: '通用', to: '/college' },
  { key: 'faculty', label: '学院', to: '/faculty' },
  { key: 'club', label: '组织', to: '/club' },
  { key: 'opensource', label: '开源', to: '/opensource' },
  { key: 'contact', label: '联系', to: '/contact' },
  { key: 'more', label: '其他', to: '/more' },
]

/* 拉绳拉动动画：点一下触发一次绳线拉伸，结束后复位 */
const pulling = ref(false)
let pullTimer = null

function onToggle() {
  toggle()
  pulling.value = false
  requestAnimationFrame(() => {
    pulling.value = true
  })
  clearTimeout(pullTimer)
  pullTimer = setTimeout(() => {
    pulling.value = false
  }, 1000)
}
</script>

<template>
  <header class="nav">
    <RouterLink class="nav-logo" to="/" title="返回网站主页">
      <img class="logo-mark" :src="logoMark" alt="SCUTWiki" />
      <span class="logo-text">SCUT<span class="logo-wiki">Wiki</span></span>
    </RouterLink>

    <nav class="nav-menu">
      <RouterLink
        v-for="item in navItems"
        :key="item.key"
        class="nav-item"
        :class="{ 'is-current': item.key === current }"
        :to="item.to"
      >
        {{ item.label }}
      </RouterLink>
    </nav>

    <button
      class="cord"
      :class="{ 'is-pulling': pulling }"
      type="button"
      :title="theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
      :aria-label="theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
      @click="onToggle"
    >
      <span class="cord-body">
        <span class="cord-line"></span>
        <span class="cord-knob"></span>
      </span>
    </button>
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  gap: 32px;
  height: 72px;
  padding: 0 32px;
  background: #fff;
  border-bottom: 1px solid var(--line, #e5e9f0);
}

:global(html[data-theme='dark']) .nav {
  background: #10161f;
  border-color: #26303f;
}

.nav-logo {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  height: 54px;
}

.logo-mark {
  width: 38px;
  height: 38px;
  object-fit: contain;
  background: #fff;
  border-radius: 50%;
}

.logo-text {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 0.5px;
  line-height: 1;
  color: var(--ink, #0f172a);
}

.logo-wiki { color: #1f8a66; }
:global(html[data-theme='dark']) .logo-wiki { color: #4cc39a; }

.nav-menu {
  display: flex;
  align-items: center;
  gap: 14px;
}

.nav-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--ink, #0f172a);
  font-size: 20px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  transition: box-shadow 0.22s ease, background 0.22s ease;
}

.nav-item:hover {
  background: #f4f6f9;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.1);
}

:global(html[data-theme='dark']) .nav-item { color: #e9eef8; }
:global(html[data-theme='dark']) .nav-item:hover {
  background: #1a2230;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}

.nav-item.is-current,
.nav-item.is-current:hover {
  background: var(--blue, #2563eb);
  color: #fff;
  box-shadow: none;
}

/* ============ 床头灯拉绳 ============ */
.cord {
  position: absolute;
  top: 100%;
  right: 10px;
  z-index: 55;
  width: 24px;
  height: 84px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.cord-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-origin: 50% 0;
}

.cord-line {
  width: 3px;
  height: 58px;
  border-radius: 2px;
  background: repeating-linear-gradient(180deg, #cfae72 0 4px, #b08d4d 4px 8px);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.18);
}

.cord-knob {
  width: 12px;
  height: 16px;
  margin-top: -1px;
  border-radius: 6px 6px 4px 4px;
  background: linear-gradient(180deg, #efd39b 0%, #c99a4d 60%, #a97c34 100%);
  box-shadow: 0 2px 4px rgba(15, 23, 42, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.55);
}

.cord:hover .cord-knob {
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.55);
}

.cord.is-pulling .cord-line {
  animation: cordStretch 0.9s cubic-bezier(0.33, 0.6, 0.4, 1) 1;
}

@keyframes cordStretch {
  0% { height: 58px; }
  22% { height: 88px; }
  46% { height: 53px; }
  68% { height: 60px; }
  85%, 100% { height: 58px; }
}

/* ============ 手机窄屏：导航两行平铺 ============ */
@media (max-width: 640px) {
  .nav {
    height: auto;
    flex-wrap: wrap;
    gap: 10px 16px;
    padding: 12px 16px;
  }

  .nav-logo { height: auto; }

  .logo-mark { width: 32px; height: 32px; }

  .logo-text { font-size: 20px; }

  .nav-menu {
    flex: 1 1 100%;
    width: 100%;
    min-width: 0;
    flex-wrap: wrap;
    gap: 6px 8px;
  }

  .nav-item {
    height: 38px;
    padding: 0 12px;
    font-size: 16px;
  }
}
</style>

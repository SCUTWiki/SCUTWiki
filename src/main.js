import './assets/main.css'
import './assets/theme.css'
import './assets/home.css'
import './assets/transition.css'
import './assets/skin-bigbro.css'
import './assets/skin-play.css'
import './assets/skin-journal.css'
import './assets/skin-ink.css'

import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
// 提前应用已保存的主题，避免刷新时闪一下
import './composables/useTheme'
import './composables/useReading'
import { installPageTransition } from './composables/usePageTransition'
import { installSeo } from './composables/useSeo'

// 皮肤：正式默认用 ink；?skin=journal 可切换手帐试验版（记在 localStorage）
const SKIN_KEY = 'scutwiki-skin'
{
  const SKINS = ['journal', 'ink']
  const param = new URLSearchParams(window.location.search).get('skin')
  if (SKINS.includes(param)) window.localStorage.setItem(SKIN_KEY, param)
  if (param === 'off' || param === 'default') window.localStorage.removeItem(SKIN_KEY)
  const savedSkin = window.localStorage.getItem(SKIN_KEY)
  // 没有保存过、或存的是旧皮肤时，统一回落到 ink
  const skin = SKINS.includes(savedSkin) ? savedSkin : 'ink'
  document.documentElement.dataset.skin = skin
}

const app = createApp(App)
app.use(router)
app.mount('#app')

// 首页跳转时的圆形放大转场
installPageTransition(router)
// 路由切换时更新标题 / 描述 / canonical
installSeo(router)

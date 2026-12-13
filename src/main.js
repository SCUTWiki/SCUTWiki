import './assets/main.css'
import './assets/theme.css'
import './assets/home.css'
import './assets/transition.css'
import './assets/skin-bigbro.css'
import './assets/skin-play.css'

import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
// 提前应用已保存的主题，避免刷新时闪一下
import './composables/useTheme'
import './composables/useReading'
import { installPageTransition } from './composables/usePageTransition'
import { installSeo } from './composables/useSeo'

// 皮肤：?skin=bigbro / play 开启，?skin=off 关闭（记在 localStorage）
const SKIN_KEY = 'scutwiki-skin'
{
  const param = new URLSearchParams(window.location.search).get('skin')
  if (param === 'bigbro' || param === 'play') window.localStorage.setItem(SKIN_KEY, param)
  if (param === 'off' || param === 'default') window.localStorage.removeItem(SKIN_KEY)
  const savedSkin = window.localStorage.getItem(SKIN_KEY)
  if (savedSkin === 'bigbro' || savedSkin === 'play') {
    document.documentElement.dataset.skin = savedSkin
  }
}

const app = createApp(App)
app.use(router)
app.mount('#app')

// 首页跳转时的圆形放大转场
installPageTransition(router)
// 路由切换时更新标题 / 描述 / canonical
installSeo(router)

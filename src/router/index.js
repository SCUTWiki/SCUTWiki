import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import College from '../views/College/WikiHome.vue'
import Faculty from '../views/Faculty/Faculty.vue'
import Club from '../views/Club/Club.vue'
import Opensource from '../views/OpenSource/Opensource.vue'
import ProjectsView from '../views/OpenSource/ProjectsView.vue'
import DetailView from '../views/OpenSource/DetailView.vue'
import GuideView from '../views/OpenSource/GuideView.vue'
import SubmitView from '../views/OpenSource/SubmitView.vue'
import MyPostsView from '../views/OpenSource/MyPostsView.vue'
import BuildingView from '../views/OpenSource/BuildingView.vue'
import Contact from '../views/Contact/Contact.vue'
import More from '../views/More/More.vue'
import About from '../views/aboutUs/About.vue'
import TeamContact from '../views/ContactUs/TeamContact.vue'
import Support from '../views/SupportUs/Support.vue'
import WikiList from '../views/wiki/WikiList.vue'
import WikiEntry from '../views/wiki/WikiEntry.vue'
import FileList from '../views/wiki/FileList.vue'
import LinkList from '../views/wiki/LinkList.vue'
import SearchView from '../views/Search/SearchView.vue'

// 限时词斗蛐蛐入口暂时下线，代码保留，恢复时取消下面两行注释即可
// const CricketGame = () => import('../views/Cricket/CricketGame.vue')

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/college', name: 'college', component: College },
  { path: '/faculty', name: 'faculty', component: Faculty },
  { path: '/club', name: 'club', component: Club },
  { path: '/club/game', name: 'club-game', component: () => import('../views/Club/ClubGame.vue') },
  { path: '/club/:sub', name: 'club-sub', component: Club },
  { path: '/opensource', name: 'opensource', component: Opensource },
  { path: '/opensource/projects', name: 'opensource-projects', component: ProjectsView },
  { path: '/opensource/project/:name', name: 'opensource-project-detail', component: DetailView },
  { path: '/opensource/guide', name: 'opensource-guide', component: GuideView },
  { path: '/opensource/submit', name: 'opensource-submit', component: SubmitView },
  { path: '/opensource/myposts', name: 'opensource-myposts', component: MyPostsView },
  { path: '/opensource/building', name: 'opensource-building', component: BuildingView },
  { path: '/contact', name: 'contact', component: Contact },
  { path: '/more', name: 'more', component: More },
  { path: '/more/:sub', name: 'more-sub', component: More },
  { path: '/about', name: 'about', component: About },
  { path: '/contact-us', name: 'team-contact', component: TeamContact },
  { path: '/support', name: 'support', component: Support },
  { path: '/wiki', name: 'wiki', component: WikiList },
  { path: '/wiki/:slug', name: 'wiki-entry', component: WikiEntry },
  { path: '/files', name: 'files', component: FileList },
  { path: '/links', name: 'links', component: LinkList },
  { path: '/search', name: 'search', component: SearchView },
  // { path: '/cricket', name: 'cricket', component: CricketGame },
]

export default createRouter({
  history: createWebHistory(),
  routes,
  // 切换页面回到顶部；后退/前进恢复原来的位置；带 #锚点 的交给页面自己处理
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return false
    // 搜索页翻页（只有 page 变，关键词和分类不变）保持当前视角，不回到顶部
    if (
      to.path === '/search' &&
      from.path === '/search' &&
      to.query.q === from.query.q &&
      (to.query.cat || '') === (from.query.cat || '')
    ) {
      return false
    }
    return { top: 0 }
  },
})

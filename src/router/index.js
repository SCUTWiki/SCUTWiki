import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
// 首页直接加载，其余页面按需加载，减小首屏 JS
const College = () => import('../views/College/WikiHome.vue')
const Faculty = () => import('../views/Faculty/Faculty.vue')
const Club = () => import('../views/Club/Club.vue')
const Opensource = () => import('../views/OpenSource/Opensource.vue')
const ProjectsView = () => import('../views/OpenSource/ProjectsView.vue')
const DetailView = () => import('../views/OpenSource/DetailView.vue')
const GuideView = () => import('../views/OpenSource/GuideView.vue')
const SubmitView = () => import('../views/OpenSource/SubmitView.vue')
const MyPostsView = () => import('../views/OpenSource/MyPostsView.vue')
const BuildingView = () => import('../views/OpenSource/BuildingView.vue')
const Contact = () => import('../views/Contact/Contact.vue')
const More = () => import('../views/More/More.vue')
const About = () => import('../views/aboutUs/About.vue')
const TeamContact = () => import('../views/ContactUs/TeamContact.vue')
const Support = () => import('../views/SupportUs/Support.vue')
const SummaryPage = () => import('../views/wiki/SummaryPage.vue')
const Skills = () => import('../views/wiki/Skills.vue')
const SkillDetail = () => import('../views/wiki/SkillDetail.vue')
const WikiEntry = () => import('../views/wiki/WikiEntry.vue')
const SearchView = () => import('../views/Search/SearchView.vue')
// 限时词斗蛐蛐入口暂时下线，代码保留，恢复时取消下面两行注释即可
// const CricketGame = () => import('../views/Cricket/CricketGame.vue')

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/college', name: 'college', component: College },
  { path: '/faculty', name: 'faculty', component: Faculty },
  { path: '/club', name: 'club', component: Club },
  { path: '/club/game', name: 'club-game', component: () => import('../views/Club/ClubGame.vue') },
  { path: '/club/coming', name: 'club-coming', component: () => import('../views/Club/ClubComing.vue') },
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
  { path: '/skills', name: 'skills', component: Skills },
  { path: '/skills/:slug', name: 'skill-detail', component: SkillDetail },
  { path: '/wiki', name: 'wiki', component: SummaryPage },
  { path: '/files', name: 'files', component: SummaryPage },
  { path: '/links', name: 'links', component: SummaryPage },
  { path: '/wiki/:slug', name: 'wiki-entry', component: WikiEntry },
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
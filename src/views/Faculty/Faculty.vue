<template>
  <!-- 根据是否进入详情页，动态绑定类名以切换滚动模式 -->
  <div class="college-module" :class="{ 'is-detail': currentCollege }">
    <div class="paper-texture"></div>

    <!-- 列表页 -->
    <div v-if="!currentCollege" class="content-page">
      <header class="page-header">
        <div class="back-btn" @click="goHome">← 返回主页面</div>
        <h2>学院图鉴</h2>
        <p>探索华工顶尖学术殿堂</p>
      </header>

      <div class="card-grid">
        <div
          v-for="(college, index) in colleges"
          :key="index"
          class="college-card"
          @click="goToCollege(college)"
        >
          <div class="card-corner"></div>
          <div class="card-icon">{{ college.icon }}</div>
          <h2>{{ college.name }}</h2>
          <p>{{ college.slogan }}</p>
        </div>
      </div>
    </div>

    <!-- 详情页：左侧导航 + 右侧内容 -->
    <div v-else class="detail-page-wrapper">
      <header class="page-header">
        <div class="breadcrumb">
          <span class="back-link" @click="currentCollege = null">← 返回学院图鉴</span>
          <span class="divider"></span>
        </div>
        <h2 class="page-title">{{ collegeDetail.name }}</h2>
      </header>

      <div class="layout-container">
        <!-- 左侧导航栏 -->
        <aside class="sidebar">
          <ul class="nav-list">
            <li 
              v-for="section in collegeDetail.sections" 
              :key="section.id"
              :class="['nav-item', { active: activeSection === section.id }]"
              @click="scrollToSection(section.id)"
            >
              {{ section.title }}
            </li>
          </ul>
        </aside>

        <!-- 右侧内容区 -->
        <main class="main-content" ref="scrollContainer" @scroll="handleScroll">
          <div class="content-inner">
            <div 
              v-for="section in collegeDetail.sections" 
              :key="section.id" 
              :id="section.id"
              class="content-section"
            >
              <h3 class="section-title">{{ section.title }}</h3>
              
              <!-- 普通 Markdown 内容 -->
              <div v-if="section.type === 'markdown'" class="markdown-body" v-html="renderMarkdown(section.content)"></div>

              <!-- 科研平台双栏特殊布局 -->
              <div v-else-if="section.type === 'platform'">
                <p class="mission-lead">{{ section.lead }}</p>
                <div class="platform-grid">
                  <div class="platform-column">
                    <h4 class="platform-subtitle">{{ section.leftTitle }}</h4>
                    <div class="platform-list">
                      <div class="platform-item" v-for="(item, index) in section.platformsLeft" :key="'l-'+index">
                        <span class="platform-num num-blue">{{ String(index + 1).padStart(2, '0') }}</span>
                        <span class="platform-text">{{ item }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="platform-column">
                    <h4 class="platform-subtitle">{{ section.rightTitle }}</h4>
                    <div class="platform-list">
                      <div class="platform-item" v-for="(item, index) in section.platformsRight" :key="'r-'+index">
                        <span class="platform-num num-dark-blue">{{ index + 1 }}</span>
                        <span class="platform-text">{{ item }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 底部提示 -->
            <div class="footer-nav">
              <p class="more-hint">更多内容敬请期待</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const currentCollege = ref(null)
const activeSection = ref('')
const scrollContainer = ref(null)

const colleges = ref([
  { id: "software", name: "软件学院", icon: "💻", slogan: "Code is Law · 编织未来" },
  { id: "mech", name: "机械与汽车", icon: "⚙️", slogan: "Precision & Power · 驱动世界" },
  { id: "arch", name: "建筑学院", icon: "🏛️", slogan: "Form Follows Function · 构筑空间" },
  { id: "ee", name: "电子与信息", icon: "⚡", slogan: "Connecting the World · 敏捷触达" },
  { id: "chem", name: "化学与化工", icon: "⚗️", slogan: "Transmutation of Matter · 探索本质" },
  { id: "bbt", name: "百步梯学院", icon: "🎓", slogan: "Step by Step · 拾级而上" }
])

const collegeData = {
  software: {
    name: "软件学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2026年**：广东省工业软件人才培养试点高校\n- **2025年**：获ZHGC首批工业软件人才培养综合改革试点高校项目\n- **2021年**：通过软件工程教育专业认证\n- **2019年**：国家一流本科专业建设点\n- **2011年**：获软件工程一级学科博士点\n- **2001年**：软件学院成立，首批国家示范性软件学院之一" },
      { id: "direction", title: "方向", type: "markdown", content: "勇担自主软件报国使命\n\n- **工业软件：纳入国家关键核心技术攻关**  \n  聚焦工业软件，破解高端依赖问题，推动产业自主可控发展，为新型工业化提供核心支撑。\n- **基础软件：鸿蒙等国产操作系统从“可用”到“好用”**  \n  推动国产操作系统从政企落地迈向好用，提升国产桌面系统、数据库等市场份额与生态成熟度。\n- **AI软件：智能体、大模型、开源成为热点**  \n  推动AI软件规模化商业化应用，强调创新与治理并重，繁荣AI软件生态。\n- **信创+AI：自主可控软件底座+AI融合**  \n  将自主可控软件底座与AI融合，赋能千行百业智能化升级，支撑数字中国建设。" },
      { id: "platform", title: "科研平台", type: "platform", lead: "7个省部级科研平台、11个校企联合实验室", leftTitle: "科研平台", rightTitle: "校企联合实验室", platformsLeft: ["大数据与智能机器人教育部重点实验室", "跨媒体大数据与机器智能广东省普通高校重点实验室", "广东省多媒体智能营销工程技术研究中心", "广东省软件开发与服务工程技术研究中心", "广州市机器人软件及复杂信息处理重点实验室"], platformsRight: ["金山办公-华南理工大学联合实验室", "广州思迈特软件-自然语言分析联合实验室", "华南理工大学-广物中南智慧物联联合实验室", "智能无人系统数字协同创新联合实验室", "产业数据创新应用联合实验室"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  mech: {
    name: "机械与汽车工程学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2008年**：由原机械工程学院、工业装备与控制工程学院、汽车工程学院合并组建\n- **1972年**：车辆工程专业开始招生，国内最早涉足汽车人才培养的院校之一\n- **1952年**：全国院系调整，机械学科汇聚中南地区优质资源\n- **1918年**：办学渊源可追溯至广东省立第一甲种工业学校机械科" },
      { id: "strength", title: "学科实力", type: "markdown", content: "全校规模最大的学院之一，机械工程学科评估A-\n\n- **机械工程：A-学科，国家级一流本科专业**  \n  全国第四轮学科评估机械工程获评A-，拥有机械工程一级学科博士点及博士后流动站，是华南地区智能制造高层次人才培养重镇。\n- **新能源汽车：行业“黄埔军校”**  \n  车辆工程专业深耕智能网联新能源汽车领域，与广汽、比亚迪、小鹏等龙头企业紧密合作，被誉为“新能源汽车的黄埔军校”。\n- **智能制造与机器人：九个创新研究中心**  \n  设有精密装备与智能机器人、智能电动汽车、工业人工智能、激光与增材制造等九个创新研究中心，覆盖智能制造全链条。" },
      { id: "platform", title: "科研与教学平台", type: "platform", lead: "2个国家工程研究中心、22个省部级科研基地", leftTitle: "国家级平台", rightTitle: "省部级及教学平台", platformsLeft: ["国家工程研究中心（2个）", "国家工程实验室", "国家地方联合工程实验室（2个）", "国家级实验教学示范中心（3个）"], platformsRight: ["教育部创新团队（2个）", "广东省重点实验室", "广东省工程技术研究中心", "国家级一流本科课程（4门）"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  arch: {
    name: "建筑学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **1932年**：始于勷勤大学，为中国最早建立的建筑学科之一，建筑教育从未间断\n- **1981年**：成为第一批建筑学博士点\n- **至今**：中国建筑“老八校”之一，岭南建筑学派发源地与中坚力量" },
      { id: "feature", title: "学科特色", type: "markdown", content: "立足岭南，突出亚热带地域特色\n\n- **岭南建筑学派：六位院士、十五位设计大师**  \n  培养了莫伯治、容柏生、何镜堂等六位院士及十五位全国工程勘察设计大师，设计作品包括上海世博会中国馆、侵华日军南京大屠杀遇难同胞纪念馆扩建工程等国家级标志项目。\n- **亚热带建筑科学：全国重点实验室**  \n  拥有亚热带建筑与城市科学全国重点实验室，在亚热带建筑设计、城市规划、岭南风景园林与古建筑保护等方面特色突出，蜚声中外。\n- **学研产一体化：设计院深度联动**  \n  依托华南理工大学建筑设计研究院等平台，构建从理论到实践的全方位培养体系，学生在国际太阳能十项全能竞赛中获总冠军。" },
      { id: "platform", title: "学科平台", type: "platform", lead: "建筑学、城乡规划、风景园林三个国家级一流本科专业", leftTitle: "国家级平台", rightTitle: "学科与人才", platformsLeft: ["亚热带建筑与城市科学全国重点实验室", "国家级虚拟仿真实验教学中心", "建筑学科首个“111”创新引智基地", "《南方建筑》编辑部"], platformsRight: ["中国科学院院士1人、中国工程院院士1人", "全国工程勘察设计大师3人", "国家级教学团队", "国家卓越工程师团队"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  ee: {
    name: "电子与信息学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2002年**：由原无线电系、无线电与自动控制研究所等组建新的电子与信息学院\n- **1988年**：通信与电子系统获首批国家重点学科（华南地区唯一）\n- **1952年**：前身华南工学院无线电系创建，奠基人为著名电子学专家冯秉铨教授" },
      { id: "direction", title: "研究方向", type: "markdown", content: "围绕信息探测、传输、处理与服务，聚焦国家重大战略\n\n- **移动超声探测：国家级工程技术研究中心**  \n  拥有国家移动超声探测工程技术研究中心，在移动超声传感与探测、声电融合网络等方向形成鲜明特色，成果应用于多个行业。\n- **空天地海一体化网络**  \n  在无线通信、水声通信、空天地海一体化网络等方向深入研究，与华为等龙头企业深度合作，成果实现大规模应用。\n- **人工智能与人体数据科学**  \n  涵盖机器学习、模式识别、人体感知与跨媒体智能、人工智能医疗等交叉领域，拥有广东省人体数据科学工程技术研究中心。" },
      { id: "platform", title: "科研与产业平台", type: "platform", lead: "1个国家级工程中心、7个省部级重点实验室", leftTitle: "国家级及省部级平台", rightTitle: "产业合作", platformsLeft: ["国家移动超声探测工程技术研究中心", "近距离无线通信与网络教育部工程研究中心", "短距离无线探测与通信广东省重点实验室", "毫米波与太赫兹广东省重点实验室"], platformsRight: ["华为、TCL、中兴通讯联合实习基地", "中国移动、中国电信、中国联通合作", "国家集成电路人才培养基地", "中法菁英班（3+2信息工程）"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  chem: {
    name: "化学与化工学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2008年**：学校学科调整，成立化学与化工学院\n- **1952年**：全国院系调整，中南地区多所大学化工系合并组建华南工学院化工系\n- **1918年**：化学专业源头可追溯至广东省立第一甲种工业学校" },
      { id: "advantage", title: "学科优势", type: "markdown", content: "化学ESI全球万分之一，两度入选“双一流”\n\n- **化学：ESI全球万分之一，双一流学科**  \n  化学学科ESI排名进入全球万分之一，为国际顶尖学科，2017年和2022年两度入选“双一流”建设学科。\n- **化学工程与技术：教育部A-学科**  \n  化学工程与技术是学校工程学ESI全球万分之一的主要贡献者，教育部学科评估A-，拥有两个一级学科博士点及博士后流动站。\n- **顶刊突破：Science主刊论文**  \n  2018年以第一作者单位在《SCIENCE》主刊发表论文（学校首篇），近三年在Science、Nature、Cell子刊发表论文18篇。" },
      { id: "platform", title: "科研平台", type: "platform", lead: "12个省部级重点科研平台", leftTitle: "重点实验室", rightTitle: "工程中心", platformsLeft: ["教育部传热强化与过程节能重点实验室", "广东省绿色化学产品技术重点实验室", "广东省燃料电池技术重点实验室", "广东省功能分子工程重点实验室"], platformsRight: ["广东省热能高效储存与利用工程技术研究中心", "广东省生物医学传热工程技术研究中心", "广东省电化学能源工程技术研究中心", "广东省先进绝缘涂料工程技术研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  bbt: {
    name: "百步梯创新学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2026年**：增设拔尖创新人才培养新班型“骐骥班”\n- **2025年**：进入实体化运行阶段，设立工科试验班（院士特色班）等4个班型\n- **2021年**：入选教育部基础学科拔尖学生培养基地\n- **2020年**：百步梯创新学院成立" },
      { id: "feature", title: "培养特色", type: "markdown", content: "汇聚优质资源，培养“三力”卓越的“三创型”拔尖人才\n\n- **顶尖师资聚合：院士、杰青担任班主任**  \n  遴选院士、长江学者、国家杰青等高层次人才担任班主任，定期举办“百咖争鸣”“百川讲坛”系列讲座，强化科学家精神感召与学术引领。\n- **一生一导师，自由分流**  \n  实施“未来学者养成计划”，打造“璞玉-琢玉-未来学者”进阶式科研项目体系，专业分流按学生意愿自由选择，第四、第六学期进行阶段考核。\n- **高深知识进阶：重数理、重思维、重交叉**  \n  构建具有“三重”特色的人才培养方案，开设新生先导课、研讨课、训练营，实现思政教育、科研训练、国际化“四年不断线”。" },
      { id: "platform", title: "培养体系", type: "platform", lead: "“百步梯攀登者”一体化培养体系", leftTitle: "核心计划", rightTitle: "班型与荣誉", platformsLeft: ["顶尖师资聚合计划", "高深知识进阶计划", "未来学者养成计划", "培根铸魂引领计划"], platformsRight: ["工科试验班（院士特色班）", "化学类拔尖基地班", "计算机科学与技术拔尖基地班", "骐骥班（2026年新增）", "百步梯荣誉学位项目"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  }
}

const collegeDetail = computed(() => {
  return collegeData[currentCollege.value] || collegeData.software
})

const handleScroll = () => {
  if (!scrollContainer.value) return
  const containerTop = scrollContainer.value.scrollTop
  const sections = collegeDetail.value.sections
  
  for (let i = sections.length - 1; i >= 0; i--) {
    const el = document.getElementById(sections[i].id)
    if (el) {
      if (containerTop >= el.offsetTop - 100) {
        activeSection.value = sections[i].id
        return
      }
    }
  }
  activeSection.value = sections[0]?.id || ''
}

const scrollToSection = (id) => {
  const el = document.getElementById(id)
  if (el && scrollContainer.value) {
    scrollContainer.value.scrollTo({
      top: el.offsetTop - 20,
      behavior: 'smooth'
    })
    activeSection.value = id
  }
}

watch(currentCollege, () => {
  nextTick(() => {
    if (scrollContainer.value) {
      scrollContainer.value.scrollTop = 0
      activeSection.value = collegeDetail.value.sections[0]?.id || ''
    }
  })
})

const goHome = () => {
  router.push('/')
}

const goToCollege = (college) => {
  if (collegeData[college.id]) {
    currentCollege.value = college.id
  }
}

// 简单的 Markdown 渲染
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s) => escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
const renderMarkdown = (md) => {
  const lines = md.trim().split('\n')
  let html = ''
  let listType = null
  const closeList = () => { if (listType) { html += `</${listType}>`; listType = null } }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    if (!trimmed) { if (listType) closeList(); continue }
    if (trimmed.startsWith('>')) { closeList(); html += `<blockquote>${inline(trimmed.replace(/^>\s?/, ''))}</blockquote>`; continue }
    const ul = trimmed.match(/^[-*]\s+(.*)$/)
    if (ul) {
      if (listType !== 'ul') { closeList(); html += '<ul>'; listType = 'ul' }
      html += `<li>${inline(ul[1])}</li>`
      continue
    }
    if (listType && /^\s{2,}/.test(line)) {
      html = html.replace(/<\/li>$/, ` ${inline(trimmed)}</li>`)
      continue
    }
    closeList()
    html += `<p>${inline(trimmed)}</p>`
  }
  closeList()
  return html
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Noto+Serif+SC:wght@400;600&display=swap');

/* ================= 基础容器 ================= */
.college-module {
  width: 100%;
  background-color: #F5F4EF;
  color: #2E2E2E;
  font-family: 'Noto Serif SC', serif;
  position: relative;
}

/* 列表页：高度由内容撑开，允许页面滚动 */
.college-module:not(.is-detail) {
  min-height: 100vh;
}

/* 详情页：高度锁定视口，禁止外部滚动，内部独立滚动 */
.college-module.is-detail {
  height: 100vh;
  overflow: hidden;
}

.paper-texture {
  position: fixed;
  top: 0; left: 0; width: 100%; height: 100%;
  opacity: 0.04;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  z-index: 1;
}

/* ================= 列表页 ================= */
.content-page {
  width: 100%;
  min-height: 100vh;
  padding: clamp(32px, 5vw, 70px) clamp(5%, 12vw, 14%);
  box-sizing: border-box;
  position: relative;
  z-index: 2;
}

.page-header {
  text-align: center;
  margin-bottom: clamp(28px, 5vw, 50px);
  position: relative;
}
.page-header .back-btn {
  position: absolute;
  left: 0;
  top: 10px;
  font-family: sans-serif;
  font-size: clamp(13px, 1vw, 14px);
  letter-spacing: 1px;
  color: #888;
  cursor: pointer;
  transition: color 0.3s;
}
.page-header .back-btn:hover { color: #333; }

.page-header h2 {
  font-size: clamp(28px, 3.2vw, 44px);
  letter-spacing: clamp(4px, 0.7vw, 10px);
  margin-bottom: 10px;
  font-weight: 400;
  color: #333;
}
.page-header p {
  font-size: clamp(12px, 1vw, 15px);
  letter-spacing: clamp(2px, 0.4vw, 5px);
  color: #888;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(clamp(240px, 26vw, 360px), 1fr));
  gap: clamp(16px, 2.2vw, 36px);
}
.college-card {
  background: #fff;
  padding: clamp(32px, 4vw, 60px) clamp(20px, 2.5vw, 36px);
  text-align: center;
  cursor: pointer;
  position: relative;
  border: 1px solid #e5e5e5;
  transition: all 0.4s ease;
}
.card-corner {
  position: absolute;
  top: 0; left: 0;
  width: 20px; height: 20px;
  border-top: 1px solid #333;
  border-left: 1px solid #333;
  opacity: 0;
  transition: opacity 0.4s ease, transform 0.4s ease;
  transform: translate(-5px, -5px);
}
.college-card:hover {
  background: #fafafa;
  box-shadow: 0 20px 40px rgba(0,0,0,0.05);
  transform: translateY(-4px);
}
.college-card:hover .card-corner { opacity: 1; transform: translate(0, 0); }
.card-icon {
  font-size: clamp(28px, 3vw, 40px);
  margin-bottom: clamp(14px, 1.6vw, 20px);
  filter: grayscale(100%) opacity(0.8);
  transition: filter 0.4s ease, transform 0.4s ease;
}
.college-card:hover .card-icon { filter: grayscale(0%) opacity(1); transform: scale(1.1); }
.college-card h2 {
  font-size: clamp(18px, 1.6vw, 24px);
  font-weight: 600;
  margin-bottom: 12px;
  letter-spacing: clamp(1px, 0.2vw, 2px);
  color: #333;
}
.college-card p {
  font-size: clamp(12px, 1vw, 14px);
  color: #888;
  font-family: sans-serif;
  letter-spacing: 1px;
}

/* ================= 详情页 ================= */
.detail-page-wrapper {
  width: 100%; height: 100vh;
  display: flex; flex-direction: column;
  position: relative; z-index: 2;
  overflow: hidden;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30px 50px;
  border-bottom: 1px solid #E5E2D9;
  flex-shrink: 0;
  margin-bottom: 0;
}
.detail-page-wrapper .page-title {
  font-size: 32px;
  font-weight: 600;
  color: #1A1A1A;
  margin: 0;
  flex: 1;
  text-align: center;
  padding-right: 120px; /* 平衡左侧返回按钮 */
}
.breadcrumb {
  font-family: sans-serif;
  font-size: 14px;
  color: #5D7B6F;
  width: 120px;
}
.back-link { cursor: pointer; }
.back-link:hover { text-decoration: underline; }

.layout-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 240px;
  padding: 40px 20px;
  overflow-y: auto;
  position: relative;
}
.sidebar::after {
  content: '';
  position: absolute;
  right: 0; top: 40px; bottom: 40px;
  width: 1px;
  background-color: #E5E2D9;
}

.nav-list {
  list-style: none;
  padding: 0; margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.nav-item {
  padding: 12px 16px;
  font-size: 15px;
  color: #666;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
  border-left: 3px solid transparent;
}
.nav-item:hover {
  color: #1A1A1A;
  background: rgba(0,0,0,0.02);
}
.nav-item.active {
  background: #E8E6DF;
  color: #2E5038;
  border-left-color: #2E5038;
  font-weight: 600;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 40px 60px 80px;
  position: relative;
}
.content-inner {
  max-width: 800px;
}
.content-section {
  margin-bottom: 60px;
  scroll-margin-top: 20px;
}
.section-title {
  font-size: 24px;
  font-weight: 600;
  color: #1A1A1A;
  margin-bottom: 24px;
  letter-spacing: 1px;
}

/* Markdown 内容样式 */
.markdown-body {
  font-family: sans-serif;
  font-size: 15px;
  color: #4A4A4A;
  line-height: 1.8;
}
.markdown-body :deep(p) { margin-bottom: 16px; }
.markdown-body :deep(ul) { padding-left: 20px; margin-bottom: 16px; }
.markdown-body :deep(li) { margin-bottom: 12px; }
.markdown-body :deep(strong) { color: #1A1A1A; font-weight: 600; }
.markdown-body :deep(blockquote) {
  margin: 16px 0; padding: 12px 20px;
  background: #EBEAE4; border-left: 3px solid #D1CDC4;
  color: #666; border-radius: 4px;
}

/* 平台双栏 */
.mission-lead {
  font-family: sans-serif;
  font-size: 15px;
  color: #666;
  margin-bottom: 20px;
}
.platform-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}
.platform-column { display: flex; flex-direction: column; }
.platform-subtitle {
  font-size: 18px;
  font-weight: 600;
  color: #1A1A1A;
  margin-bottom: 16px;
}
.platform-list {
  display: flex; flex-direction: column; gap: 10px;
}
.platform-item {
  display: flex; align-items: flex-start; gap: 12px;
  background: #fff;
  padding: 12px 16px;
  border: 1px solid #E5E2D9;
  border-radius: 4px;
}
.platform-num {
  flex-shrink: 0; display: flex; justify-content: center; align-items: center;
  font-family: sans-serif; font-size: 12px; font-weight: bold; color: #fff;
}
.num-blue { width: 24px; height: 18px; background-color: #2E5038; border-radius: 4px; }
.num-dark-blue { width: 20px; height: 20px; background-color: #8C9F93; border-radius: 50%; }
.platform-text {
  font-family: sans-serif; font-size: 14px; color: #333; line-height: 1.5;
}

.footer-nav {
  margin-top: 60px; padding-top: 20px; border-top: 1px solid #E5E2D9;
  text-align: right;
}
.more-hint {
  font-family: sans-serif; font-size: 13px; color: #999;
}

@media (max-width: 768px) {
  .layout-container { flex-direction: column; }
  .sidebar {
    width: 100%; padding: 10px; overflow-x: auto; border-right: none;
    border-bottom: 1px solid #E5E2D9; display: flex;
  }
  .sidebar::after { display: none; }
  .nav-list { flex-direction: row; gap: 10px; }
  .nav-item { white-space: nowrap; border-left: none; border-bottom: 3px solid transparent; border-radius: 4px 4px 0 0; }
  .nav-item.active { border-left: none; border-bottom-color: #2E5038; }
  
  .main-content { padding: 20px; }
  .platform-grid { grid-template-columns: 1fr; gap: 20px; }
  .page-header { flex-direction: column; gap: 10px; padding: 20px; text-align: center; }
  .detail-page-wrapper .page-title { padding-right: 0; font-size: 24px; }
  .breadcrumb { width: 100%; text-align: center; margin-bottom: 10px; }
}
</style>
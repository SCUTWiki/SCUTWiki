<template>
  <div class="college-module" :class="{ 'is-detail': currentCollege }">
    <div class="paper-texture"></div>

    <!-- 列表页 -->
    <div v-if="!currentCollege" class="content-page">
      <header class="page-header">
        <div class="back-btn" @click="goHome">← 返回主页面</div>
        <h2>学院图鉴</h2>
        <p>探索华工顶尖学术殿堂</p>
      </header>

      <!-- 大学城校区 -->
      <h3 class="campus-group-title">大学城校区</h3>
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

      <!-- 五山校区 -->
      <h3 class="campus-group-title" style="margin-top: 60px;">五山校区</h3>
      <div class="card-grid">
        <div
          v-for="(college, index) in wushanColleges"
          :key="'ws-'+index"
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

    <!-- 详情页 -->
    <div v-else class="detail-page-wrapper">
      <header class="page-header">
        <div class="breadcrumb">
          <span class="back-link" @click="currentCollege = null">← 返回学院图鉴</span>
        </div>
        <h2 class="page-title">{{ collegeDetail.name }}</h2>
      </header>

      <div class="layout-container">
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

        <main class="main-content" ref="scrollContainer" @scroll="handleScroll">
          <div class="content-inner">
            <div 
              v-for="section in collegeDetail.sections" 
              :key="section.id" 
              :id="section.id"
              class="content-section"
            >
              <h3 class="section-title">{{ section.title }}</h3>
              
              <div v-if="section.type === 'markdown'" class="markdown-body" v-html="renderMarkdown(section.content)"></div>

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

// ============ 大学城校区 13 个院系 ============
const colleges = ref([
  { id: "software", name: "软件学院", icon: "💻", slogan: "Code is Law · 编织未来" },
  { id: "cs", name: "计算机科学与工程学院", icon: "🖥️", slogan: "Compute the World · 智算未来" },
  { id: "econ", name: "经济与金融学院", icon: "💹", slogan: "Finance the Future · 经世济民" },
  { id: "law", name: "法学院（知识产权学院）", icon: "⚖️", slogan: "Justice & Knowledge · 法安天下" },
  { id: "bio", name: "生物科学与工程学院", icon: "🧬", slogan: "Life Science · 探索生命" },
  { id: "env", name: "环境与能源学院", icon: "🌱", slogan: "Green & Sustainable · 环能共生" },
  { id: "news", name: "新闻与传播学院", icon: "📡", slogan: "Media & Communication · 传播真相" },
  { id: "design", name: "设计学院", icon: "🎨", slogan: "Design Thinking · 设计赋能" },
  { id: "art", name: "艺术学院", icon: "🎭", slogan: "Art & Expression · 艺以载道" },
  { id: "medicine", name: "医学院", icon: "🏥", slogan: "Healing Science · 医者仁心" },
  { id: "tourism", name: "旅游管理系", icon: "🗺️", slogan: "Explore & Manage · 游知天下" },
  { id: "ebusiness", name: "电子商务系", icon: "🛒", slogan: "Digital Commerce · 商联万物" },
  { id: "intl", name: "国际教育学院", icon: "🌐", slogan: "Global Learning · 融通中外" }
])

// ============ 五山校区 17 个院系 ============
const wushanColleges = ref([
  { id: "mech", name: "机械与汽车工程学院", icon: "⚙️", slogan: "Precision & Power · 驱动世界" },
  { id: "arch", name: "建筑学院", icon: "🏛️", slogan: "Form Follows Function · 构筑空间" },
  { id: "civil", name: "土木与交通学院", icon: "🌉", slogan: "Build the Future · 筑基通达" },
  { id: "ee", name: "电子与信息学院", icon: "⚡", slogan: "Connecting the World · 敏捷触达" },
  { id: "mse", name: "材料科学与工程学院", icon: "🔬", slogan: "Materials Matter · 塑造可能" },
  { id: "chem", name: "化学与化工学院", icon: "⚗️", slogan: "Transmutation of Matter · 探索本质" },
  { id: "light", name: "轻工科学与工程学院", icon: "📄", slogan: "From Fiber to Future · 轻工智造" },
  { id: "food", name: "食品科学与工程学院", icon: "🍎", slogan: "Science of Sustenance · 食安天下" },
  { id: "math", name: "数学学院", icon: "📐", slogan: "Logic & Abstraction · 数往知来" },
  { id: "physics", name: "物理与光电学院", icon: "🔭", slogan: "Light & Matter · 格物致知" },
  { id: "automation", name: "自动化科学与工程学院", icon: "🤖", slogan: "Sense & Control · 自动赋能" },
  { id: "power", name: "电力学院", icon: "🔌", slogan: "Power the World · 电亮未来" },
  { id: "business", name: "工商管理学院", icon: "📊", slogan: "Business & Beyond · 商以载道" },
  { id: "public", name: "公共管理学院", icon: "🏛️", slogan: "Public Service · 公为天下" },
  { id: "marx", name: "马克思主义学院", icon: "📕", slogan: "Theory & Practice · 真理之光" },
  { id: "foreign", name: "外国语学院", icon: "🌐", slogan: "Language Connects · 语通世界" },
  { id: "sport", name: "体育学院", icon: "🏃", slogan: "Sport & Health · 健体铸魂" }
])

// ============ 通用空模板 ============
const createEmptySections = (sectionTitle = "学科实力") => [
  { id: "history", title: "发展历程", type: "markdown", content: "> 待填充" },
  { id: "strength", title: sectionTitle, type: "markdown", content: "> 待填充" },
  { id: "platform", title: "科研平台", type: "platform", lead: "待填充", leftTitle: "国家级/省部级平台", rightTitle: "校企/产业合作", platformsLeft: ["待填充"], platformsRight: ["待填充"] },
  { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
  { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
]

// ============ 学院详情数据 ============
const collegeData = {
  // ==================== 大学城校区 ====================
  software: {
    name: "软件学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2001年**：软件学院成立，首批国家示范性软件学院之一\n- **2011年**：获软件工程一级学科博士点\n- **2019年**：国家一流本科专业建设点\n- **2021年**：通过软件工程教育专业认证\n- **2025年**：获ZHGC首批工业软件人才培养综合改革试点高校项目\n- **2026年**：广东省工业软件人才培养试点高校" },
      { id: "strength", title: "方向", type: "markdown", content: "勇担自主软件报国使命\n\n- **工业软件**：聚焦工业软件，破解高端依赖问题，推动产业自主可控发展。\n- **基础软件**：推动国产操作系统从“可用”到“好用”，提升市场份额与生态成熟度。\n- **AI软件**：推动AI软件规模化商业化应用，繁荣AI软件生态。\n- **信创+AI**：自主可控软件底座与AI融合，赋能千行百业智能化升级。" },
      { id: "platform", title: "科研平台", type: "platform", lead: "7个省部级科研平台、11个校企联合实验室", leftTitle: "科研平台", rightTitle: "校企联合实验室", platformsLeft: ["大数据与智能机器人教育部重点实验室", "跨媒体大数据与机器智能广东省普通高校重点实验室", "广东省多媒体智能营销工程技术研究中心", "广东省软件开发与服务工程技术研究中心", "广州市机器人软件及复杂信息处理重点实验室"], platformsRight: ["金山办公-华南理工大学联合实验室", "广州思迈特软件-自然语言分析联合实验室", "华南理工大学-广物中南智慧物联联合实验室", "智能无人系统数字协同创新联合实验室", "产业数据创新应用联合实验室"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  cs: {
    name: "计算机科学与工程学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **1958年**：开始计算机科学研究工作，研制华南地区第一台模拟式电子计算机\n- **1960年**：设立计算机专业\n- **1981年**：成立计算机科学与工程系\n- **2001年**：成立计算机科学与工程学院\n- **2019年**：计算机科学与技术专业入选国家一流专业\n- **2026年**：计算机学科进入全球ESI前0.34‰" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **计算机科学与技术**：国家一流专业、国家特色专业、广东省重点学科\n- **网络工程**：国家特色专业、广东省一流专业\n- **信息安全**：广东省一流专业\n- 拥有计算机科学与技术一级学科博士学位授权点及博士后流动站" },
      { id: "platform", title: "科研平台", type: "platform", lead: "教育部工程研究中心1个、省级重点实验室2个、省级工程中心4个", leftTitle: "部省级平台", rightTitle: "科研团队与成果", platformsLeft: ["教育部工程研究中心", "广东省重点实验室（2个）", "广东省工程中心（4个）"], platformsRight: ["科技部重点领域创新团队1个", "10个学术科研团队", "近三年合同经费1.17亿元"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  econ: {
    name: "经济与金融学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **1982年**：前身管理工程系成立\n- **2004年**：原工商管理学院应用经济学系、金融系组建经济与贸易学院\n- 后调整为经济与金融学院" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- 以应用经济学为核心，涵盖经济学、金融学、金融科技、国际经济与贸易等本科专业\n- 依托华工工科优势，注重金融工程与数量经济分析\n- 与区域经济发展紧密结合，服务粤港澳大湾区金融产业" },
      { id: "platform", title: "科研平台", type: "platform", lead: "金融工程研究中心等研究平台", leftTitle: "省级研究基地", rightTitle: "特色平台", platformsLeft: ["金融工程研究中心（广东省人文社科重点研究基地）"], platformsRight: ["跨境金融创新研究中心（广东省普通高校特色新型智库）"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  law: {
    name: "法学院（知识产权学院）",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：华南理工大学法学院正式成立\n- 与知识产权学院合署办公，实行“两个牌子、一套人马”管理\n- 设法学和知识产权两个本科专业" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- **法学**与**知识产权**双专业并行，突出理工科背景下的知识产权法特色\n- 依托华工工科优势，在专利法、科技法等领域形成差异化竞争力\n- 广东地方法制研究中心为省级研究基地" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级人文社科研究基地", leftTitle: "省级基地", rightTitle: "特色方向", platformsLeft: ["广东地方法制研究中心"], platformsRight: ["知识产权法与科技法", "地方法治与区域治理"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  bio: {
    name: "生物科学与工程学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：生物科学与工程学院成立，坐落于大学城校区\n- 由原食品与生物工程学院生物与制药工程系及相关学科组建而成\n- 设生物技术、生物工程、生物制药等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- 依托华工工科优势，聚焦生物工程与生物制药应用方向\n- 广东省发酵与酶工程重点实验室为省级重点平台\n- 工业生物技术广东省教育厅重点实验室" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级重点实验室及教育厅平台", leftTitle: "省级平台", rightTitle: "教育厅平台", platformsLeft: ["广东省发酵与酶工程重点实验室"], platformsRight: ["工业生物技术广东省教育厅重点实验室"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  env: {
    name: "环境与能源学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- 由全国首批环境化工博士学位授予点基础上发展而来\n- 后由原环境科学与工程学院与化学与化工学院新能源研究中心组建而成\n- 经过近四十年发展，处于华南领先、国内一流地位" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- **环境科学与工程**：第四轮学科评估A-档\n- 设环境科学与工程、环境工程（全英班）等本科专业\n- 在工业聚集区污染控制、生态修复等方向特色突出" },
      { id: "platform", title: "科研平台", type: "platform", lead: "教育部重点实验室及省级平台", leftTitle: "教育部平台", rightTitle: "省级平台", platformsLeft: ["工业聚集区污染控制与生态修复教育部重点实验室"], platformsRight: ["广东省能源高效清洁利用重点实验室", "污染控制与生态修复广东省教育厅重点实验室", "大气污染控制广东高校工程技术研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  news: {
    name: "新闻与传播学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：新闻与传播学院成立\n- 由原人文社会科学学院相关学科组建而成\n- 设新闻学、广告学、传播学等本科专业" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- 建设“文科中的工科”，融合华工信息技术优势\n- 聚焦融合新闻、计算广告与品牌传播、视听传播等方向\n- 广东省公众健康风险监测与信息传播中心为省级特色智库" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级特色新型智库", leftTitle: "省级平台", rightTitle: "研究方向", platformsLeft: ["广东省公众健康风险监测与信息传播中心"], platformsRight: ["融合新闻与数据新闻", "计算广告与品牌传播", "视听传播与新媒体"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  design: {
    name: "设计学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- 由原机械与汽车工程学院工业设计与图学研究所、原艺术学院艺术设计系、原材料学院新型建筑材料与装饰设计专业组建而成\n- 设工业设计、环境设计、产品设计、服装与服饰设计等本科专业" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- **产品设计**：软科2026 A+专业，全国排名第8\n- 依托华工工科背景，突出设计与工程融合\n- 涵盖工业设计、环境设计、服装设计等多方向" },
      { id: "platform", title: "科研平台", type: "platform", lead: "设计学科研与实践平台", leftTitle: "研究方向", rightTitle: "特色优势", platformsLeft: ["工业设计与图学", "艺术设计", "新型建筑材料与装饰设计"], platformsRight: ["产品设计全国A+", "设计与工程交叉融合", "粤港澳大湾区产业对接"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  art: {
    name: "艺术学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：艺术学院成立\n- 前身为华南工大人文社会科学学院艺术系\n- 由原艺术学院音乐系、器乐系、声乐系、舞蹈系组成" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- 设音乐表演、音乐学、舞蹈表演、舞蹈学等本科专业\n- 依托理工科大学背景，注重艺术与科技融合\n- 广东省体育产业研究基地（艺术与体育交叉方向）" },
      { id: "platform", title: "科研平台", type: "platform", lead: "艺术实践与研究平台", leftTitle: "省级基地", rightTitle: "实践平台", platformsLeft: ["广东省体育产业研究基地"], platformsRight: ["音乐表演实践中心", "舞蹈创作与展演平台"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  medicine: {
    name: "医学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2015年**：医学院成立\n- 以本科教育为基础，以研究生教育为重点\n- 设临床医学、医学影像学等本科专业\n- 华南理工大学附属珠海妇儿医院为合作平台" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- 依托华工工科优势，发展医工交叉特色\n- 广东省生物医学工程重点实验室支撑\n- 母婴健康研究院为省级平台" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级重点实验室及研究院", leftTitle: "省级平台", rightTitle: "附属医院", platformsLeft: ["广东省生物医学工程重点实验室", "母婴健康研究院"], platformsRight: ["华南理工大学附属珠海妇儿医院"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  tourism: {
    name: "旅游管理系",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：新建旅游管理本科专业，后设立旅游管理系\n- 设旅游管理、会展经济与管理等本科专业" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- **旅游管理**：软科2026 A+专业，全国排名第5\n- 依托粤港澳大湾区文旅产业优势\n- 注重会展经济与旅游数字化方向" },
      { id: "platform", title: "科研平台", type: "platform", lead: "文旅研究与实践平台", leftTitle: "研究方向", rightTitle: "产业对接", platformsLeft: ["旅游管理与规划", "会展经济与管理"], platformsRight: ["粤港澳大湾区文旅产业", "旅游数字化与智慧旅游"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  ebusiness: {
    name: "电子商务系",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- 原电子商务学院，后并入经济与贸易学院，现为电子商务系\n- 设电子商务、物流工程、大数据管理与应用等本科专业" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- 融合计算机技术与管理科学，突出电商运营与数据分析\n- 依托华工工科背景，强化技术驱动的电商解决方案\n- 物流工程方向对接粤港澳大湾区供应链产业" },
      { id: "platform", title: "科研平台", type: "platform", lead: "电商与物流研究平台", leftTitle: "研究方向", rightTitle: "实践平台", platformsLeft: ["电子商务运营与管理", "物流与供应链优化", "大数据管理与应用"], platformsRight: ["电商校企合作基地", "物流系统仿真实验室"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  intl: {
    name: "国际教育学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：国际教育学院成立，集留学生招生、管理、汉语教学、中外合作办学于一体\n- 设汉语国际教育本科专业" },
      { id: "strength", title: "培养特色", type: "markdown", content: "- 来华留学生教育与管理\n- 中外合作办学项目运营\n- 汉语国际教育与跨文化传播" },
      { id: "platform", title: "科研平台", type: "platform", lead: "国际化教育平台", leftTitle: "教学平台", rightTitle: "合作项目", platformsLeft: ["汉语国际教育中心", "留学生管理服务平台"], platformsRight: ["中外合作办学项目", "国际交流交换项目"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },

  // ==================== 五山校区 ====================
  mech: {
    name: "机械与汽车工程学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2008年**：由原机械工程学院、工业装备与控制工程学院、汽车工程学院合并组建\n- **1972年**：车辆工程专业开始招生，国内最早涉足汽车人才培养的院校之一\n- **1952年**：全国院系调整，机械学科汇聚中南地区优质资源\n- **1918年**：办学渊源可追溯至广东省立第一甲种工业学校机械科" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **机械工程**：第四轮学科评估A-档，全校规模最大的学院之一\n- **机械电子工程**：软科2026 A+专业，全国排名第6\n- 拥有机械工程一级学科博士点及博士后流动站\n- 新能源汽车领域被誉为行业“黄埔军校”" },
      { id: "platform", title: "科研平台", type: "platform", lead: "2个国家工程研究中心、22个省部级科研基地", leftTitle: "国家级平台", rightTitle: "省部级及教学平台", platformsLeft: ["国家工程研究中心（2个）", "国家工程实验室", "国家地方联合工程实验室（2个）", "国家级实验教学示范中心（3个）"], platformsRight: ["教育部创新团队（2个）", "广东省重点实验室（含广东省汽车工程重点实验室）", "广东省工程技术研究中心", "国家级一流本科课程（4门）"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  arch: {
    name: "建筑学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **1932年**：始于勷勤大学，为中国最早建立的建筑学科之一，建筑教育从未间断\n- **1981年**：成为第一批建筑学博士点\n- 中国建筑“老八校”之一，岭南建筑学派发源地与中坚力量" },
      { id: "strength", title: "学科特色", type: "markdown", content: "- **建筑学**：第四轮学科评估A-档，软科2026 A+专业全国第5\n- 设建筑学、城乡规划、风景园林三个本科专业\n- 岭南建筑学派：培养了莫伯治、容柏生、何镜堂等院士及设计大师" },
      { id: "platform", title: "科研平台", type: "platform", lead: "全国重点实验室及国家级平台", leftTitle: "国家级平台", rightTitle: "学科与人才", platformsLeft: ["亚热带建筑科学国家重点实验室", "国家级虚拟仿真实验教学中心", "建筑学科首个“111”创新引智基地", "《南方建筑》编辑部"], platformsRight: ["中国科学院院士1人、中国工程院院士1人", "全国工程勘察设计大师3人", "国家级教学团队", "国家卓越工程师团队"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  civil: {
    name: "土木与交通学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- 华南理工大学土木与交通学院为企业家、工程师的摇篮\n- 为我国土木工程、交通运输、航空航天、船舶工业、水利等行业培养大批人才\n- 设土木工程、智能建造、水务工程、交通运输、交通工程、船舶与海洋工程等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **水务工程**：软科2026 A+专业，全国排名第2\n- 涵盖土木、交通、水利、船舶多学科方向\n- 现代道路工程广东高校工程技术研究中心为省级平台" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级工程技术研究中心", leftTitle: "省级平台", rightTitle: "研究方向", platformsLeft: ["现代道路工程广东高校工程技术研究中心", "广东省船舶与海洋工程技术研究开发中心"], platformsRight: ["土木工程与智能建造", "交通运输与智慧交通", "船舶与海洋工程"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  ee: {
    name: "电子与信息学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **1952年**：前身华南工学院无线电系创建，奠基人为著名电子学专家冯秉铨教授\n- **1988年**：通信与电子系统获首批国家重点学科（华南地区唯一）\n- **2002年**：由原无线电系、无线电与自动控制研究所等组建新的电子与信息学院" },
      { id: "strength", title: "研究方向", type: "markdown", content: "- 拥有信息与通信工程、电子科学与技术2个一级学科博士点\n- 国家级人才培养基地3个、国家级科研基地1个\n- 与华为、TCL、中兴通讯等龙头企业深度合作" },
      { id: "platform", title: "科研与产业平台", type: "platform", lead: "1个国家级科研基地、7个省部级科研基地", leftTitle: "国家级及省部级平台", rightTitle: "产业合作", platformsLeft: ["国家移动超声探测工程技术研究中心", "近距离无线通信与网络教育部工程研究中心", "广东省短距离无线探测与通信重点实验室", "广东省无线通信网络与终端教育厅重点实验室"], platformsRight: ["华为、TCL、中兴通讯联合实习基地", "中国移动、中国电信、中国联通合作", "国家集成电路人才培养基地", "中法菁英班（3+2信息工程）"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  mse: {
    name: "材料科学与工程学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- 历史可追溯至二十世纪五十年代原华南工学院相关传统优势专业\n- 致力成为“具有一定国际影响的材料领域教育与研究机构”\n- 材料学科ESI全球排名曾进入前0.79‰（2017年）" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **材料科学与工程**：第四轮学科评估A-档，ESI全球前1‰\n- **生物材料**：软科2026 A+专业，全国排名第1\n- **功能材料**：软科2026 A+专业，全国排名第2\n- 拥有材料科学与工程、生物医学工程2个一级学科博士点及2个博士后流动站" },
      { id: "platform", title: "科研平台", type: "platform", lead: "国家级及省部级科研平台", leftTitle: "国家级平台", rightTitle: "省部级平台", platformsLeft: ["发光材料与器件国家重点实验室", "国家金属材料近净成形工程技术研究中心", "国家人体组织功能重建工程技术研究中心", "国家工程实验室（植入医疗器械等）"], platformsRight: ["教育部重点实验室（特种功能材料等）", "广东省金属新材料制备与成形重点实验室", "广东省高性能与功能高分子材料重点实验室", "广东省功能材料工程技术研究开发中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  chem: {
    name: "化学与化工学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **1952年**：全国院系调整，中南地区多所大学化工系合并组建华南工学院化工系\n- **2008年**：学校学科调整，成立化学与化工学院\n- **1918年**：化学专业源头可追溯至广东省立第一甲种工业学校" },
      { id: "strength", title: "学科优势", type: "markdown", content: "- **化学**：ESI全球前1‰，双一流建设学科\n- **化学工程与技术**：第四轮学科评估A-档，双一流支撑学科\n- **应用化学**：软科2026 A+专业，全国排名第6\n- 拥有化学和化学工程与技术两个一级学科博士点" },
      { id: "platform", title: "科研平台", type: "platform", lead: "教育部重点实验室及省级平台", leftTitle: "教育部/省级重点实验室", rightTitle: "工程中心", platformsLeft: ["传热强化与过程节能教育部重点实验室", "广东省绿色化学产品技术重点实验室", "广东省燃料电池技术重点实验室", "广东省功能分子工程重点实验室"], platformsRight: ["广东省绿色精细化学产品工程技术研究开发中心", "广东省生物医学传热工程技术研究中心", "广东省电化学能源工程技术研究中心", "广东省先进绝缘涂料工程技术研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  light: {
    name: "轻工科学与工程学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2015年底**：从原轻工与食品学院分离组建，是全校最年轻的学院之一\n- 下设轻化工程专业\n- 办学历史可追溯至1952年" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **轻工技术与工程**：第四轮学科评估A+档（全国排名第一）\n- **轻化工程**：软科2026 A+专业，全国排名第1\n- 拥有制浆造纸工程国家重点实验室支撑" },
      { id: "platform", title: "科研平台", type: "platform", lead: "国家重点实验室及省级工程中心", leftTitle: "国家级平台", rightTitle: "省部级平台", platformsLeft: ["制浆造纸工程国家重点实验室", "造纸与污染控制国家工程研究中心"], platformsRight: ["广东省造纸技术与装备公共实验室", "广东省植物纤维材料重点实验室"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  food: {
    name: "食品科学与工程学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2015年底**：从原轻工与食品学院分离组建\n- 办学历史可追溯至1952年，是我国食品科学与工程领域的重要人才培养基地" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **食品科学与工程**：第四轮学科评估A-档\n- **食品科学与工程**：软科2026 A+专业，全国排名第4\n- 建有食品科学与工程一级学科博士点及博士后流动站" },
      { id: "platform", title: "科研平台", type: "platform", lead: "国家级及省部级科研平台", leftTitle: "国家级平台", rightTitle: "省部级平台", platformsLeft: ["小麦和玉米深加工国家工程实验室（分中心）", "国家农产品加工技术研发专业中心"], platformsRight: ["广东省天然产物绿色加工与产品安全重点实验室", "广东省食品绿色加工与营养调控工程技术研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  math: {
    name: "数学学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：数学科学学院成立\n- 其历史可追溯至1952年建校初期的数学教研组\n- 2016年正式更名为数学学院" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **数学与应用数学**：国家级一流本科专业建设点\n- **信息与计算科学**：广东省一流本科专业\n- 拥有数学一级学科博士点及博士后流动站\n- 数学学科ESI全球排名前1%" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级重点实验室及研究基地", leftTitle: "省级平台", rightTitle: "研究基地", platformsLeft: ["广东省大数据与计算重点实验室"], platformsRight: ["广东省普通高校工程技术研究中心", "统计与大数据研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  physics: {
    name: "物理与光电学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2014年**：由原理学院物理系、光电系等组建物理与光电学院\n- 办学历史可追溯至1952年建校初期\n- 设应用物理学、光电信息科学与工程等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **光电信息科学与工程**：国家级一流本科专业、软科2026 A专业\n- **应用物理学**：广东省一流本科专业\n- 物理学进入ESI全球排名前1%" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级重点实验室及工程中心", leftTitle: "省级平台", rightTitle: "研究基地", platformsLeft: ["广东省光电技术重点实验室", "广东省光纤激光器工程技术研究中心"], platformsRight: ["广州市光电技术重点实验室", "光学与光电子研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  automation: {
    name: "自动化科学与工程学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2002年**：自动化科学与工程学院成立\n- 由原自动控制工程系及相关学科组建\n- 设自动化、智能科学与技术等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **控制科学与工程**：第四轮学科评估B+档，广东省重点学科\n- **自动化**：国家级一流本科专业、国家特色专业\n- 拥有控制科学与工程一级学科博士点及博士后流动站" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级重点实验室及工程中心", leftTitle: "省级平台", rightTitle: "研究基地", platformsLeft: ["广东省智能控制与优化重点实验室", "广东省自动化工程技术研究中心"], platformsRight: ["广州市自动化重点实验室", "机器人及自动化研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  power: {
    name: "电力学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：电力学院成立\n- 由原电力工程系及相关学科组建\n- 设电气工程及其自动化、能源与动力工程等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **电气工程**：第四轮学科评估B档，广东省重点学科\n- **电气工程及其自动化**：国家级一流本科专业、国家特色专业\n- 拥有电气工程一级学科博士点及博士后流动站" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级重点实验室及工程中心", leftTitle: "省级平台", rightTitle: "研究基地", platformsLeft: ["广东省智能电网重点实验室", "广东省电力工程技术研究中心"], platformsRight: ["广州市电力系统重点实验室", "新能源与智能电网研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  business: {
    name: "工商管理学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **1982年**：管理工程系成立\n- **2004年**：组建工商管理学院\n- 设工商管理、会计学、市场营销等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **工商管理**：第四轮学科评估A-档，广东省重点学科\n- **工商管理**：国家级一流本科专业\n- 拥有工商管理一级学科博士点及博士后流动站\n- 获得AACSB、EQUIS等国际商学院认证" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级研究基地及国际认证", leftTitle: "省级平台", rightTitle: "国际认证与合作", platformsLeft: ["广东省普通高校人文社科重点研究基地", "华南理工大学中国企业战略管理研究中心"], platformsRight: ["AACSB国际认证", "EQUIS国际认证", "与多所国际知名商学院合作"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  public: {
    name: "公共管理学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：公共管理学院成立\n- 由原人文社会科学学院相关学科组建\n- 设行政管理、土地资源管理、社会保障等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **公共管理**：第四轮学科评估B档\n- **行政管理**：广东省一流本科专业\n- 拥有公共管理一级学科博士点及博士后流动站" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级研究基地及智库", leftTitle: "省级平台", rightTitle: "智库建设", platformsLeft: ["广东省普通高校人文社科重点研究基地", "广东社会治理研究中心"], platformsRight: ["广东省特色新型智库", "粤港澳大湾区社会治理研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  marx: {
    name: "马克思主义学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：马克思主义学院成立\n- 由原社会科学系及相关学科组建\n- 承担全校思想政治理论课教学任务" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **马克思主义理论**：广东省重点学科\n- 拥有马克思主义理论一级学科博士点\n- 广东省重点马克思主义学院" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级研究基地", leftTitle: "省级平台", rightTitle: "研究中心", platformsLeft: ["广东省中国特色社会主义理论体系研究中心华工基地"], platformsRight: ["马克思主义理论与思想政治教育研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  foreign: {
    name: "外国语学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：外国语学院成立\n- 由原外语系及相关学科组建\n- 设英语、日语、商务英语等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **商务英语**：软科2026 A专业\n- **英语**：广东省一流本科专业\n- 拥有外国语言文学一级学科硕士点" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级研究基地", leftTitle: "省级平台", rightTitle: "研究中心", platformsLeft: ["广东省普通高校人文社科重点研究基地（外国语言学及应用语言学）"], platformsRight: ["跨文化交际研究中心", "翻译研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  },
  sport: {
    name: "体育学院",
    sections: [
      { id: "history", title: "发展历程", type: "markdown", content: "- **2004年**：体育学院成立\n- 由原体育部及相关学科组建\n- 设运动训练、体育教育等本科专业" },
      { id: "strength", title: "学科实力", type: "markdown", content: "- **运动训练**：广东省一流本科专业\n- 依托华工高水平运动队建设\n- 体育学科在广东省内具有较高影响力" },
      { id: "platform", title: "科研平台", type: "platform", lead: "省级研究基地", leftTitle: "省级平台", rightTitle: "实践平台", platformsLeft: ["广东省体育产业研究基地"], platformsRight: ["高水平运动队训练基地", "体育与健康研究中心"] },
      { id: "recommend", title: "专业好用东西推荐", type: "markdown", content: "> 待填充" },
      { id: "share", title: "专业内容分享", type: "markdown", content: "> 待填充" }
    ]
  }
}

// ============ 以下逻辑保持不变 ============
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

.college-module:not(.is-detail) {
  min-height: 100vh;
}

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

.campus-group-title {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #5D7B6F;
  margin-bottom: 24px;
  padding-bottom: 10px;
  border-bottom: 1px solid #D1CDC4;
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
  padding-right: 120px;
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
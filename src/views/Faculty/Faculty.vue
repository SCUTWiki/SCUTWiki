<template>
  <div class="college-module">
    <div class="paper-texture"></div>

    <!-- ================= 1. 学院列表页 ================= -->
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

    <!-- ================= 2. 软件学院详情页 ================= -->
    <div v-else-if="currentCollege === 'software'" class="content-page detail-page">
      <!-- 返回列表 -->
      <div class="back-btn" @click="currentCollege = null">← 返回学院图鉴</div>

      <header class="detail-header">
        <h1>软件学院</h1>
        <p class="slogan">Code is Law · 编织未来</p>
      </header>

      <!-- 一、发展历程（一级标题） -->
      <h2 class="section-title">发展历程</h2>

      <div class="timeline">
        <div class="timeline-item" v-for="(item, index) in history" :key="index">
          <div class="timeline-year">{{ item.year }}</div>
          <div class="timeline-dot"></div>
          <div class="timeline-content">{{ item.content }}</div>
        </div>
      </div>

      <!-- 二、方向（一级标题） -->
      <h2 class="section-title" style="margin-top: 60px;">方向</h2>
      <p class="mission-lead">勇担自主软件报国使命</p>

      <div class="mission-list">
        <div class="mission-item" v-for="(item, index) in missions" :key="index">
          <div class="mission-icon">
            <div v-if="index === 0" class="icon-hex"></div>
            <div v-else-if="index === 1" class="icon-pie"></div>
            <div v-else-if="index === 2" class="icon-layers"></div>
            <div v-else class="icon-book"></div>
          </div>
          <div class="mission-text">
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </div>
        </div>
      </div>

      <!-- 三、科研平台（一级标题） -->
      <h2 class="section-title" style="margin-top: 60px;">科研平台</h2>
      <p class="mission-lead">教学科研支撑-科研平台 > 7个省部级科研平台、11个校企联合实验室</p>

      <div class="platform-grid">
        <!-- 左侧：科研平台 -->
        <div class="platform-column left-col">
          <h3 class="platform-subtitle">科研平台</h3>
          <div class="platform-list">
            <div class="platform-item" v-for="(item, index) in platforms.research" :key="'res-'+index">
              <span class="platform-num num-blue">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="platform-text">{{ item }}</span>
            </div>
          </div>
        </div>

        <!-- 右侧：校企联合实验室 -->
        <div class="platform-column right-col">
          <h3 class="platform-subtitle">校企联合实验室</h3>
          <div class="platform-list">
            <div class="platform-item" v-for="(item, index) in platforms.labs" :key="'lab-'+index">
              <span class="platform-num num-dark-blue">{{ index + 1 }}</span>
              <span class="platform-text">{{ item }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部院训 -->
      <div class="motto">
        <p>博学、慎思、明辨、笃行</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const currentCollege = ref(null)

const colleges = ref([
  { id: "software", name: "软件学院", icon: "💻", slogan: "Code is Law · 编织未来" },
  { id: "mech", name: "机械与汽车", icon: "⚙️", slogan: "Precision & Power · 驱动世界" },
  { id: "arch", name: "建筑学院", icon: "🏛️", slogan: "Form Follows Function · 构筑空间" },
  { id: "ee", name: "电子与信息", icon: "⚡", slogan: "Connecting the World · 敏捷触达" },
  { id: "chem", name: "化学与化工", icon: "⚗️", slogan: "Transmutation of Matter · 探索本质" },
  { id: "bbt", name: "百步梯学院", icon: "🎓", slogan: "Step by Step · 拾级而上" }
])

const history = [
  { year: "2026年", content: "广东省工业软件人才培养试点高校" },
  { year: "2025年", content: "获ZHGC首批工业软件人才培养综合改革试点高校项目、广东省工业软件人才培养实验区" },
  { year: "2021年", content: "通过软件工程教育专业认证" },
  { year: "2019年", content: "国家一流本科专业建设点" },
  { year: "2012年", content: "软件工程一级学科增设博士后科研流动站" },
  { year: "2011年", content: "获软件工程一级学科博士点，首批“国家工程实践教育中心”" },
  { year: "2010年", content: "获教育部首批“卓越工程师教育培养计划”试点专业" },
  { year: "2009年", content: "成立教育部“国家软件人才培养模式创新实验区”" },
  { year: "2001年", content: "软件学院成立，首批国家示范性软件学院之一" }
]

const missions = [
  {
    title: "工业软件：纳入国家关键核心技术攻关",
    desc: "聚焦工业软件，建议将其纳入国家关键核心技术攻关，设立专项、政策驱动、生态建设，以破解高端依赖的问题，推动工业软件产业的自主可控发展，为新型工业化提供核心支撑。"
  },
  {
    title: "基础软件：鸿蒙等国产操作系统从“可用”到“好用”",
    desc: "关注基础软件，提出要让鸿蒙等国产操作系统从政企全面落地，从“可用”迈向“好用”，打造中国范式，提升国产桌面操作系统、数据库等市场份额与生态成熟度。"
  },
  {
    title: "AI软件：智能体、大模型、开源成为热点",
    desc: "重视AI软件，指出智能体、大模型、开源成为热点，强调创新与治理并重，要推动AI软件在各领域的规模化商业化应用，繁荣AI软件生态。"
  },
  {
    title: "信创+AI：自主可控软件底座+AI融合",
    desc: "提出信创+AI的发展方向，主张将自主可控软件底座与AI融合，赋能千行百业智能化升级，全面支撑数字中国、网络强国、新型工业化与新质生产力建设。"
  }
]

const platforms = {
  research: [
    "大数据与智能机器人教育部重点实验室",
    "大数据与机器人智能粤港澳联合实验室",
    "跨媒体大数据与机器智能广东省普通高校重点实验室",
    "广东省多媒体智能营销工程技术研究中心",
    "广东省软件开发与服务工程技术研究中心",
    "广东省社会媒体处理与软件开发工程技术研究中心",
    "广州市机器人软件及复杂信息处理重点实验室"
  ],
  labs: [
    "广州思迈特软件有限公司-华南理工大学自然语言分析联合实验室",
    "华南理工大学—广物中南智慧物联与数字供应链联合实验室",
    "华南理工大学—深圳金三立视频科技有限公司深度学习与机器视觉联合实验室",
    "华南理工大学—广州易方信息科技有限公司“智能音视频联合实验室”",
    "金山办公-华南理工大学联合实验室",
    "智能无人系统数字协同创新联合实验室",
    "广州诺顶智能科技有限公司-华南理工大学芯片半导体人工智能联合实验室",
    "产业数据创新应用联合实验室",
    "冠町科技（上海）有限公司-华南理工大学大模型研发项目联合实验室",
    "华南理工大学-广东朝元信息科技有限公司智能技术与系统联合实验室",
    "广州港-华南理工大学数智化联合实验室"
  ]
}

const goHome = () => {
  router.push('/')
}

const goToCollege = (college) => {
  if (college.id === 'software') {
    currentCollege.value = 'software'
    window.scrollTo(0, 0)
  } else {
    console.log("暂未开发该学院详情:", college.name)
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Noto+Serif+SC:wght@400;600&display=swap');

/* ================= 全局设定 ================= */
.college-module {
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  background-color: var(--page-bg);
  color: var(--text);
  font-family: 'Playfair Display', 'Noto Serif SC', serif;
  position: relative;
  transition: background-color 0.5s ease, color 0.5s ease;
}

.paper-texture {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  opacity: 0.04;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  z-index: 1;
}

/* ================= 列表页容器 ================= */
.content-page {
  width: 100%;
  min-height: 100vh;
  padding: clamp(32px, 5vw, 70px) clamp(5%, 12vw, 14%);
  box-sizing: border-box;
  position: relative;
  z-index: 2;
}

/* 详情页加大宽度，方便左右两列排版 */
.detail-page {
  max-width: 1100px; 
  margin: 0 auto;
  padding-left: clamp(20px, 5vw, 40px);
  padding-right: clamp(20px, 5vw, 40px);
}

/* ================= 页头与返回按钮 ================= */
.page-header {
  text-align: center;
  margin-bottom: clamp(28px, 5vw, 50px);
  position: relative;
}
.back-btn {
  position: absolute;
  left: 0;
  top: 10px;
  font-family: sans-serif;
  font-size: clamp(13px, 1vw, 14px);
  letter-spacing: 1px;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.3s;
}
.back-btn:hover { color: var(--text); }

.detail-page .back-btn {
  position: static;
  display: inline-block;
  margin-bottom: 30px;
}

.page-header h2 {
  font-size: clamp(28px, 3.2vw, 44px);
  letter-spacing: clamp(4px, 0.7vw, 10px);
  margin-bottom: 10px;
  font-weight: 400;
  color: var(--text);
}
.page-header p {
  font-size: clamp(12px, 1vw, 15px);
  letter-spacing: clamp(2px, 0.4vw, 5px);
  color: var(--muted);
}

/* ================= 卡片网格 ================= */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(clamp(240px, 26vw, 360px), 1fr));
  gap: clamp(16px, 2.2vw, 36px);
}
.college-card {
  background: var(--card-bg);
  padding: clamp(32px, 4vw, 60px) clamp(20px, 2.5vw, 36px);
  text-align: center;
  cursor: pointer;
  position: relative;
  border: 1px solid var(--line);
  transition: all 0.4s ease;
}
.card-corner {
  position: absolute;
  top: 0; left: 0;
  width: 20px; height: 20px;
  border-top: 1px solid var(--corner);
  border-left: 1px solid var(--corner);
  opacity: 0;
  transition: opacity 0.4s ease, transform 0.4s ease;
  transform: translate(-5px, -5px);
}
.college-card:hover {
  background: var(--card-hover-bg);
  box-shadow: 0 20px 40px var(--shadow);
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
  color: var(--text);
}
.college-card p {
  font-size: clamp(12px, 1vw, 14px);
  color: var(--muted);
  font-family: sans-serif;
  letter-spacing: 1px;
}

/* ================= 详情页样式 ================= */
.detail-header {
  text-align: center;
  margin-bottom: clamp(40px, 6vw, 60px);
}
.detail-header h1 {
  font-size: clamp(32px, 4vw, 48px);
  letter-spacing: clamp(4px, 0.6vw, 8px);
  margin-bottom: 12px;
  font-weight: 400;
  color: var(--text);
}
.detail-header p {
  font-size: clamp(13px, 1vw, 15px);
  letter-spacing: 3px;
  color: var(--muted);
  font-family: sans-serif;
}

.section-title {
  font-size: clamp(22px, 2.5vw, 28px);
  font-weight: 600;
  letter-spacing: 4px;
  margin-bottom: 40px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
  color: var(--text);
}

.mission-lead {
  font-size: clamp(16px, 1.6vw, 20px);
  font-weight: 600;
  color: var(--text);
  margin-bottom: 30px;
  letter-spacing: 2px;
}

/* 时间线 */
.timeline {
  position: relative;
  margin-left: 10px;
  padding-left: 30px;
  border-left: 2px solid var(--line);
}
.timeline-item {
  position: relative;
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.timeline-item:last-child {
  margin-bottom: 0;
}
.timeline-year {
  font-family: 'Playfair Display', serif;
  font-size: clamp(18px, 1.6vw, 22px);
  font-weight: 600;
  color: var(--text);
  letter-spacing: 1px;
}
.timeline-dot {
  position: absolute;
  left: -37px;
  top: 6px;
  width: 12px;
  height: 12px;
  background-color: var(--card-bg);
  border: 2px solid var(--text);
  border-radius: 50%;
  transition: border-color 0.5s ease;
}
.timeline-content {
  font-size: clamp(14px, 1.2vw, 16px);
  line-height: 1.6;
  color: var(--muted);
  letter-spacing: 1px;
}

/* ================= 方向版块 ================= */
.mission-list {
  display: flex;
  flex-direction: column;
  gap: 30px;
}
.mission-item {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  background: var(--card-bg);
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 4px;
  transition: all 0.4s ease;
}
.mission-item:hover {
  box-shadow: 0 10px 30px var(--shadow);
  transform: translateX(4px);
}
.mission-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #4CAF50;
}
.icon-hex {
  width: 24px; height: 28px;
  background: currentColor;
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
}
.icon-pie {
  width: 24px; height: 24px;
  background: currentColor;
  border-radius: 50% 0 50% 50%;
  transform: rotate(45deg);
}
.icon-layers {
  width: 24px; height: 24px;
  background: currentColor;
  clip-path: polygon(50% 0%, 100% 25%, 50% 50%, 0% 25%);
  position: relative;
}
.icon-layers::after {
  content: ''; position: absolute; top: 8px; left: 0;
  width: 24px; height: 24px;
  background: currentColor;
  clip-path: polygon(50% 0%, 100% 25%, 50% 50%, 0% 25%);
}
.icon-book {
  width: 24px; height: 24px;
  border: 3px solid currentColor;
  border-radius: 2px;
  position: relative;
}
.icon-book::after {
  content: ''; position: absolute; top: 4px; left: 4px;
  width: 2px; height: 12px; background: currentColor;
}
.mission-text h3 {
  font-size: clamp(16px, 1.4vw, 18px);
  font-weight: 600;
  color: var(--text);
  margin-bottom: 10px;
  letter-spacing: 1px;
  margin-top: 4px;
}
.mission-text p {
  font-size: clamp(13px, 1.1vw, 15px);
  color: var(--muted);
  line-height: 1.8;
  letter-spacing: 0.5px;
  font-family: sans-serif;
  text-align: justify;
}

/* ================= 科研平台版块（新增排版） ================= */
.platform-grid {
  display: grid;
  grid-template-columns: 1fr 1fr; /* 电脑端左右两列 */
  gap: 40px;
  position: relative;
}

/* 在中间加一条淡淡的分隔线，更有质感 */
.platform-grid::after {
  content: '';
  position: absolute;
  top: 10px;
  bottom: 10px;
  left: 50%;
  width: 1px;
  background-color: var(--line);
  transform: translateX(-50%);
}

.platform-column {
  display: flex;
  flex-direction: column;
  padding: 0 10px;
}

.platform-subtitle {
  font-size: clamp(18px, 1.6vw, 22px);
  font-weight: 600;
  color: var(--text);
  margin-bottom: 20px;
  text-align: center;
  letter-spacing: 2px;
}

.platform-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.platform-item {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--card-bg);
  padding: 12px 16px;
  border: 1px solid var(--line);
  border-radius: 4px;
  transition: all 0.3s ease;
}

.platform-item:hover {
  border-color: var(--muted);
  box-shadow: 0 4px 12px var(--shadow);
}

.platform-num {
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  font-family: sans-serif;
  font-size: 13px;
  font-weight: bold;
  color: #fff;
  border-radius: 4px;
}

.num-blue {
  width: 28px;
  height: 20px;
  background-color: #3b5998; 
  border-radius: 10px;
}

.num-dark-blue {
  width: 24px;
  height: 24px;
  background-color: #2c3e50; 
  border-radius: 50%;
}

.platform-text {
  font-size: clamp(13px, 1.1vw, 14px);
  color: var(--text);
  line-height: 1.5;
  letter-spacing: 0.5px;
  font-family: sans-serif;
}

/* 院训 */
.motto {
  margin-top: 60px;
  text-align: center;
  padding: 30px;
  border-top: 1px solid var(--line);
}
.motto p {
  font-family: 'Noto Serif SC', serif;
  font-size: clamp(18px, 1.8vw, 24px);
  letter-spacing: 8px;
  color: var(--text);
}

/* ================= 手机竖屏兜底（<768px） ================= */
@media (max-width: 767px) {
  .content-page { padding: 32px 5%; }
  .page-header { margin-bottom: 28px; }
  .page-header .back-btn { position: static; display: inline-block; margin-bottom: 16px; }
  .page-header h2 { font-size: 28px; letter-spacing: 4px; }
  .page-header p { font-size: 12px; letter-spacing: 2px; }
  .card-grid { grid-template-columns: 1fr; gap: 16px; }
  .college-card { padding: 32px 20px; }
  .college-card:hover { transform: none; }
  .card-icon { font-size: 30px; }
  .college-card h2 { font-size: 18px; }
  
  /* 详情页手机适配 */
  .timeline { margin-left: 5px; padding-left: 20px; }
  .timeline-dot { left: -27px; }
  .motto p { letter-spacing: 4px; }
  
  .mission-item { padding: 16px; gap: 16px; flex-direction: column;}
  .mission-icon { display: none; }
  
  /* 科研平台手机端变为上下排列，且隐藏中间的线 */
  .platform-grid {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  .platform-grid::after {
    display: none;
  }
}
</style>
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

    <!-- ================= 2. 通用详情页（所有学院共用） ================= -->
    <div v-else class="content-page detail-page">
      <div class="back-btn" @click="currentCollege = null">← 返回学院图鉴</div>

      <header class="detail-header">
        <h1>{{ collegeDetail.name }}</h1>
        <p class="slogan">{{ collegeDetail.slogan }}</p>
      </header>

      <!-- 发展历程 -->
      <h2 class="section-title">发展历程</h2>
      <div class="timeline">
        <div class="timeline-item" v-for="(item, index) in collegeDetail.history" :key="index">
          <div class="timeline-year">{{ item.year }}</div>
          <div class="timeline-dot"></div>
          <div class="timeline-content">{{ item.content }}</div>
        </div>
      </div>

      <!-- 方向/特色 -->
      <h2 class="section-title" style="margin-top: 60px;">{{ collegeDetail.sectionTitle }}</h2>
      <p class="mission-lead">{{ collegeDetail.lead }}</p>

      <div class="mission-list">
        <div class="mission-item" v-for="(item, index) in collegeDetail.missions" :key="index">
          <div class="mission-icon">
            <div v-if="index === 0" class="icon-hex"></div>
            <div v-else-if="index === 1" class="icon-pie"></div>
            <div v-else class="icon-layers"></div>
          </div>
          <div class="mission-text">
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </div>
        </div>
      </div>

      <!-- 平台/资源 -->
      <h2 class="section-title" style="margin-top: 60px;">{{ collegeDetail.platformTitle }}</h2>
      <p class="mission-lead">{{ collegeDetail.platformLead }}</p>

      <div class="platform-grid">
        <div class="platform-column left-col">
          <h3 class="platform-subtitle">{{ collegeDetail.platformLeftTitle }}</h3>
          <div class="platform-list">
            <div class="platform-item" v-for="(item, index) in collegeDetail.platformsLeft" :key="'res-'+index">
              <span class="platform-num num-blue">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="platform-text">{{ item }}</span>
            </div>
          </div>
        </div>

        <div class="platform-column right-col">
          <h3 class="platform-subtitle">{{ collegeDetail.platformRightTitle }}</h3>
          <div class="platform-list">
            <div class="platform-item" v-for="(item, index) in collegeDetail.platformsRight" :key="'lab-'+index">
              <span class="platform-num num-dark-blue">{{ index + 1 }}</span>
              <span class="platform-text">{{ item }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 院训/标语 -->
      <div class="motto">
        <p>{{ collegeDetail.motto }}</p>
      </div>

      <!-- 底部提示 -->
      <p class="more-hint">更多内容敬请期待</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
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

// 所有学院详情数据
const collegeData = {
  software: {
    name: "软件学院",
    slogan: "Code is Law · 编织未来",
    history: [
      { year: "2026年", content: "广东省工业软件人才培养试点高校" },
      { year: "2025年", content: "获ZHGC首批工业软件人才培养综合改革试点高校项目" },
      { year: "2021年", content: "通过软件工程教育专业认证" },
      { year: "2019年", content: "国家一流本科专业建设点" },
      { year: "2011年", content: "获软件工程一级学科博士点" },
      { year: "2001年", content: "软件学院成立，首批国家示范性软件学院之一" }
    ],
    sectionTitle: "方向",
    lead: "勇担自主软件报国使命",
    missions: [
      { title: "工业软件：纳入国家关键核心技术攻关", desc: "聚焦工业软件，破解高端依赖问题，推动产业自主可控发展，为新型工业化提供核心支撑。" },
      { title: "基础软件：鸿蒙等国产操作系统从“可用”到“好用”", desc: "推动国产操作系统从政企落地迈向好用，提升国产桌面系统、数据库等市场份额与生态成熟度。" },
      { title: "AI软件：智能体、大模型、开源成为热点", desc: "推动AI软件规模化商业化应用，强调创新与治理并重，繁荣AI软件生态。" },
      { title: "信创+AI：自主可控软件底座+AI融合", desc: "将自主可控软件底座与AI融合，赋能千行百业智能化升级，支撑数字中国建设。" }
    ],
    platformTitle: "科研平台",
    platformLead: "7个省部级科研平台、11个校企联合实验室",
    platformLeftTitle: "科研平台",
    platformRightTitle: "校企联合实验室",
    platformsLeft: [
      "大数据与智能机器人教育部重点实验室",
      "跨媒体大数据与机器智能广东省普通高校重点实验室",
      "广东省多媒体智能营销工程技术研究中心",
      "广东省软件开发与服务工程技术研究中心",
      "广州市机器人软件及复杂信息处理重点实验室"
    ],
    platformsRight: [
      "金山办公-华南理工大学联合实验室",
      "广州思迈特软件-自然语言分析联合实验室",
      "华南理工大学-广物中南智慧物联联合实验室",
      "智能无人系统数字协同创新联合实验室",
      "产业数据创新应用联合实验室"
    ],
    motto: "博学、慎思、明辨、笃行"
  },

  mech: {
    name: "机械与汽车工程学院",
    slogan: "Precision & Power · 驱动世界",
    history: [
      { year: "2008年", content: "由原机械工程学院、工业装备与控制工程学院、汽车工程学院合并组建" },
      { year: "1972年", content: "车辆工程专业开始招生，国内最早涉足汽车人才培养的院校之一" },
      { year: "1952年", content: "全国院系调整，机械学科汇聚中南地区优质资源" },
      { year: "1918年", content: "办学渊源可追溯至广东省立第一甲种工业学校机械科" }
    ],
    sectionTitle: "学科实力",
    lead: "全校规模最大的学院之一，机械工程学科评估A-",
    missions: [
      { title: "机械工程：A-学科，国家级一流本科专业", desc: "全国第四轮学科评估机械工程获评A-，拥有机械工程一级学科博士点及博士后流动站，是华南地区智能制造高层次人才培养重镇。" },
      { title: "新能源汽车：行业“黄埔军校”", desc: "车辆工程专业深耕智能网联新能源汽车领域，与广汽、比亚迪、小鹏等龙头企业紧密合作，被誉为“新能源汽车的黄埔军校”。" },
      { title: "智能制造与机器人：九个创新研究中心", desc: "设有精密装备与智能机器人、智能电动汽车、工业人工智能、激光与增材制造等九个创新研究中心，覆盖智能制造全链条。" }
    ],
    platformTitle: "科研与教学平台",
    platformLead: "2个国家工程研究中心、22个省部级科研基地",
    platformLeftTitle: "国家级平台",
    platformRightTitle: "省部级及教学平台",
    platformsLeft: [
      "国家工程研究中心（2个）",
      "国家工程实验室",
      "国家地方联合工程实验室（2个）",
      "国家级实验教学示范中心（3个）"
    ],
    platformsRight: [
      "教育部创新团队（2个）",
      "广东省重点实验室",
      "广东省工程技术研究中心",
      "国家级一流本科课程（4门）"
    ],
    motto: "机韵启梦，智造未来"
  },

  arch: {
    name: "建筑学院",
    slogan: "Form Follows Function · 构筑空间",
    history: [
      { year: "1932年", content: "始于勷勤大学，为中国最早建立的建筑学科之一，建筑教育从未间断" },
      { year: "1981年", content: "成为第一批建筑学博士点" },
      { year: "至今", content: "中国建筑“老八校”之一，岭南建筑学派发源地与中坚力量" }
    ],
    sectionTitle: "学科特色",
    lead: "立足岭南，突出亚热带地域特色",
    missions: [
      { title: "岭南建筑学派：六位院士、十五位设计大师", desc: "培养了莫伯治、容柏生、何镜堂等六位院士及十五位全国工程勘察设计大师，设计作品包括上海世博会中国馆、侵华日军南京大屠杀遇难同胞纪念馆扩建工程等国家级标志项目。" },
      { title: "亚热带建筑科学：全国重点实验室", desc: "拥有亚热带建筑与城市科学全国重点实验室，在亚热带建筑设计、城市规划、岭南风景园林与古建筑保护等方面特色突出，蜚声中外。" },
      { title: "学研产一体化：设计院深度联动", desc: "依托华南理工大学建筑设计研究院等平台，构建从理论到实践的全方位培养体系，学生在国际太阳能十项全能竞赛中获总冠军。" }
    ],
    platformTitle: "学科平台",
    platformLead: "建筑学、城乡规划、风景园林三个国家级一流本科专业",
    platformLeftTitle: "国家级平台",
    platformRightTitle: "学科与人才",
    platformsLeft: [
      "亚热带建筑与城市科学全国重点实验室",
      "国家级虚拟仿真实验教学中心",
      "建筑学科首个“111”创新引智基地",
      "《南方建筑》编辑部"
    ],
    platformsRight: [
      "中国科学院院士1人、中国工程院院士1人",
      "全国工程勘察设计大师3人",
      "国家级教学团队",
      "国家卓越工程师团队"
    ],
    motto: "筑梦天下，规划湾区"
  },

  ee: {
    name: "电子与信息学院",
    slogan: "Connecting the World · 敏捷触达",
    history: [
      { year: "2002年", content: "由原无线电系、无线电与自动控制研究所等组建新的电子与信息学院" },
      { year: "1988年", content: "通信与电子系统获首批国家重点学科（华南地区唯一）" },
      { year: "1952年", content: "前身华南工学院无线电系创建，奠基人为著名电子学专家冯秉铨教授" }
    ],
    sectionTitle: "研究方向",
    lead: "围绕信息探测、传输、处理与服务，聚焦国家重大战略",
    missions: [
      { title: "移动超声探测：国家级工程技术研究中心", desc: "拥有国家移动超声探测工程技术研究中心，在移动超声传感与探测、声电融合网络等方向形成鲜明特色，成果应用于多个行业。" },
      { title: "空天地海一体化网络", desc: "在无线通信、水声通信、空天地海一体化网络等方向深入研究，与华为等龙头企业深度合作，成果实现大规模应用。" },
      { title: "人工智能与人体数据科学", desc: "涵盖机器学习、模式识别、人体感知与跨媒体智能、人工智能医疗等交叉领域，拥有广东省人体数据科学工程技术研究中心。" }
    ],
    platformTitle: "科研与产业平台",
    platformLead: "1个国家级工程中心、7个省部级重点实验室",
    platformLeftTitle: "国家级及省部级平台",
    platformRightTitle: "产业合作",
    platformsLeft: [
      "国家移动超声探测工程技术研究中心",
      "近距离无线通信与网络教育部工程研究中心",
      "短距离无线探测与通信广东省重点实验室",
      "毫米波与太赫兹广东省重点实验室"
    ],
    platformsRight: [
      "华为、TCL、中兴通讯联合实习基地",
      "中国移动、中国电信、中国联通合作",
      "国家集成电路人才培养基地",
      "中法菁英班（3+2信息工程）"
    ],
    motto: "连接世界，感知未来"
  },

  chem: {
    name: "化学与化工学院",
    slogan: "Transmutation of Matter · 探索本质",
    history: [
      { year: "2008年", content: "学校学科调整，成立化学与化工学院" },
      { year: "1952年", content: "全国院系调整，中南地区多所大学化工系合并组建华南工学院化工系" },
      { year: "1918年", content: "化学专业源头可追溯至广东省立第一甲种工业学校" }
    ],
    sectionTitle: "学科优势",
    lead: "化学ESI全球万分之一，两度入选“双一流”",
    missions: [
      { title: "化学：ESI全球万分之一，双一流学科", desc: "化学学科ESI排名进入全球万分之一，为国际顶尖学科，2017年和2022年两度入选“双一流”建设学科。" },
      { title: "化学工程与技术：教育部A-学科", desc: "化学工程与技术是学校工程学ESI全球万分之一的主要贡献者，教育部学科评估A-，拥有两个一级学科博士点及博士后流动站。" },
      { title: "顶刊突破：Science主刊论文", desc: "2018年以第一作者单位在《SCIENCE》主刊发表论文（学校首篇），近三年在Science、Nature、Cell子刊发表论文18篇。" }
    ],
    platformTitle: "科研平台",
    platformLead: "12个省部级重点科研平台",
    platformLeftTitle: "重点实验室",
    platformRightTitle: "工程中心",
    platformsLeft: [
      "教育部传热强化与过程节能重点实验室",
      "广东省绿色化学产品技术重点实验室",
      "广东省燃料电池技术重点实验室",
      "广东省功能分子工程重点实验室"
    ],
    platformsRight: [
      "广东省热能高效储存与利用工程技术研究中心",
      "广东省生物医学传热工程技术研究中心",
      "广东省电化学能源工程技术研究中心",
      "广东省先进绝缘涂料工程技术研究中心"
    ],
    motto: "化梦为翼，工启新程"
  },

  bbt: {
    name: "百步梯创新学院",
    slogan: "Step by Step · 拾级而上",
    history: [
      { year: "2026年", content: "增设拔尖创新人才培养新班型“骐骥班”" },
      { year: "2025年", content: "进入实体化运行阶段，设立工科试验班（院士特色班）等4个班型" },
      { year: "2021年", content: "入选教育部基础学科拔尖学生培养基地" },
      { year: "2020年", content: "百步梯创新学院成立" }
    ],
    sectionTitle: "培养特色",
    lead: "汇聚优质资源，培养“三力”卓越的“三创型”拔尖人才",
    missions: [
      { title: "顶尖师资聚合：院士、杰青担任班主任", desc: "遴选院士、长江学者、国家杰青等高层次人才担任班主任，定期举办“百咖争鸣”“百川讲坛”系列讲座，强化科学家精神感召与学术引领。" },
      { title: "一生一导师，自由分流", desc: "实施“未来学者养成计划”，打造“璞玉-琢玉-未来学者”进阶式科研项目体系，专业分流按学生意愿自由选择，第四、第六学期进行阶段考核。" },
      { title: "高深知识进阶：重数理、重思维、重交叉", desc: "构建具有“三重”特色的人才培养方案，开设新生先导课、研讨课、训练营，实现思政教育、科研训练、国际化“四年不断线”。" }
    ],
    platformTitle: "培养体系",
    platformLead: "“百步梯攀登者”一体化培养体系",
    platformLeftTitle: "核心计划",
    platformRightTitle: "班型与荣誉",
    platformsLeft: [
      "顶尖师资聚合计划",
      "高深知识进阶计划",
      "未来学者养成计划",
      "培根铸魂引领计划"
    ],
    platformsRight: [
      "工科试验班（院士特色班）",
      "化学类拔尖基地班",
      "计算机科学与技术拔尖基地班",
      "骐骥班（2026年新增）",
      "百步梯荣誉学位项目"
    ],
    motto: "百步梯，致千里"
  }
}

const collegeDetail = computed(() => {
  return collegeData[currentCollege.value] || collegeData.software
})

const goHome = () => {
  router.push('/')
}

const goToCollege = (college) => {
  if (collegeData[college.id]) {
    currentCollege.value = college.id
    window.scrollTo(0, 0)
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Noto+Serif+SC:wght@400;600&display=swap');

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

.content-page {
  width: 100%;
  min-height: 100vh;
  padding: clamp(32px, 5vw, 70px) clamp(5%, 12vw, 14%);
  box-sizing: border-box;
  position: relative;
  z-index: 2;
}

.detail-page {
  max-width: 1100px;
  margin: 0 auto;
  padding-left: clamp(20px, 5vw, 40px);
  padding-right: clamp(20px, 5vw, 40px);
}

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
.timeline-item:last-child { margin-bottom: 0; }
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

.platform-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  position: relative;
}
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

.more-hint {
  text-align: center;
  margin-top: 24px;
  font-family: sans-serif;
  font-size: clamp(11px, 0.9vw, 13px);
  letter-spacing: 3px;
  color: var(--muted);
  opacity: 0.7;
}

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

  .timeline { margin-left: 5px; padding-left: 20px; }
  .timeline-dot { left: -27px; }
  .motto p { letter-spacing: 4px; }

  .mission-item { padding: 16px; gap: 16px; flex-direction: column;}
  .mission-icon { display: none; }

  .platform-grid {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  .platform-grid::after {
    display: none;
  }
}
</style>
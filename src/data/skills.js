export const skillCategories = ['全部', '文档', '演示', '视频', '元技能']

export const skills = [
  {
    slug: 'write-class-report',
    title: '课程报告',
    en: 'write-class-report',
    category: '文档',
    platform: 'Windows · Word',
    tagline: '按学院模板，把课设写成能交的报告',
    summary:
      '收集课程要求、模板、PPT 与代码提交记录，按规范撰写正文、绘制学术配图并自动排版，最后导出 PDF 逐页核验版面。',
    points: [
      '官方封面、校徽与评分表完整收在第一页',
      '原生三级目录，页码与点状引导线自动对齐',
      '三线表、300 DPI 黑白打印友好的配图',
      'Word COM 导出 PDF 后逐页核对分页与目录',
    ],
    steps: [
      '收集课程要求、模板、参考资料与代码/提交记录',
      '对齐章节结构、字数与评分点，先给提纲',
      '撰写正文，生成黑白学术配图',
      '套模板排版：宋体 / Times New Roman、三级目录、页码',
      '导出 PDF，逐页核对封面、目录与分页',
    ],
    outputs: ['.docx 课程报告', 'PDF 版面预览', '图表源文件'],
    files: [
      'SKILL.md',
      'resources/本科生课程论文参考模板.docx',
      'troubleshooting/matplotlib-chinese-fonts.md',
      'troubleshooting/word-com-toc-and-headings.md',
    ],
    install: 'npx skills add SCUTWiki/awesome-schoolwork-skill --skill write-class-report',
    trigger: '用 write-class-report 技能，帮我写《课程名》的课程报告，代码在 ./project。',
  },
  {
    slug: 'make-course-defense-ppt',
    title: '答辩 PPT',
    en: 'make-course-defense-ppt',
    category: '演示',
    platform: 'Windows · PowerPoint',
    tagline: '先定故事板，再做一套能讲的答辩稿',
    summary:
      '先对齐汇报目标、听众与时长，确认故事板后套用华工蓝白模板，写克制的讲稿短句、配实验图表与 Morph 平滑推进，最后逐页导出核验。',
    points: [
      '四章叙事：背景 / 内容 / 方案 / 效果',
      '目录与每页顶栏标签严格一致',
      'Morph 垂直推进，遮罩避免阴影穿帮',
      '审计脚本 + PowerPoint COM 逐页导出检查遮挡与溢出',
    ],
    steps: [
      '自动检查工作区：项目说明、报告、截图、评分表',
      '采访作者：为什么讲、讲给谁、讲多久、只记哪一点',
      '输出逐页故事板表格，等待确认',
      '生成 PPT：版式、图表比例、克制动效',
      '运行审计脚本，导出逐页 PNG 核查',
      '按问题修订，直到每页可直接讲',
    ],
    outputs: ['.pptx 答辩稿', '逐页 PNG 核验图', '讲稿提示'],
    files: [
      'SKILL.md',
      'references/styles/scut-blue-white/scut-defense-template.pptx',
      'references/style_guide.md',
      'references/animations_and_morph.md',
      'references/troubleshooting.md',
      'scripts/audit_ppt.py',
      'scripts/export_slides_com.ps1',
    ],
    install: 'npx skills add SCUTWiki/awesome-schoolwork-skill --skill make-course-defense-ppt',
    trigger: '用 make-course-defense-ppt 技能，帮我做 8 分钟的课程项目答辩 PPT，代码和报告在 ./project。',
  },
  {
    slug: 'make-a-big-schoolwork-video',
    title: '演示视频',
    en: 'make-a-big-schoolwork-video',
    category: '视频',
    platform: 'Windows · ffmpeg',
    tagline: '把原始录屏剪成能提交的演示片',
    summary:
      '自动扫描录屏与作业要求，先输出一页剪辑稿让你确认，再以音频为轴合成章节转场、命令条、源码窗口与软字幕，严格卡住时长与体积。',
    points: [
      '自动探测录屏分辨率、时长、音轨与作业限制',
      '剪辑稿先确认，再开始渲染',
      '章节页、MP4 书签、可开关软字幕',
      '代码画面 1:1 像素裁切，按体积换算码率',
    ],
    steps: [
      '运行 inspect_inputs.py，盘点录屏与要求',
      '生成剪辑稿：章节划分、删减停顿、时长预估',
      '确认后合成封面、目录与章节转场',
      '音频为轴对齐画面，生成字幕',
      '按目标体积换算码率渲染成片',
      'FFmpeg 校验音画同步、解码错误与体积',
    ],
    outputs: ['1080p MP4', '封面图', '.srt 字幕', 'MP4 章节书签'],
    files: [
      'SKILL.md',
      'references/edit_plan_template.md',
      'references/pipeline_spec.md',
      'references/styles/scut-blue-white/style_guide.md',
      'scripts/inspect_inputs.py',
    ],
    install: 'npx skills add SCUTWiki/awesome-schoolwork-skill --skill make-a-big-schoolwork-video',
    trigger: '用 make-a-big-schoolwork-video 技能，帮我把 ./record.mp4 剪成 5 分钟以内的作业演示视频。',
  },
  {
    slug: 'write-scut-skill',
    title: '贡献技能',
    en: 'write-scut-skill',
    category: '元技能',
    platform: '跨平台',
    tagline: '把一套流程沉淀成可复用的技能',
    summary:
      '参照提案先审后写的流程，用完整不缩写的命名与渐进式结构沉淀新技能，自动脱敏、校验，并辅助提交 PR。',
    points: [
      '先提案、后写作，避免方向跑偏',
      '完整命名 + 渐进式目录结构',
      '自动脱敏：去掉个人路径、姓名与内部信息',
      '本地进化与 GitHub Issue 双通道',
    ],
    steps: [
      '写提案：解决什么问题、触发场景、边界',
      '设计目录：SKILL.md + references/ + scripts/',
      '撰写流程与验收步骤',
      '脱敏与格式校验',
      '提交分支并创建 PR',
    ],
    outputs: ['规范 SKILL.md', '模块化子目录', 'GitHub PR'],
    files: ['SKILL.md'],
    install: 'npx skills add SCUTWiki/awesome-schoolwork-skill --skill write-scut-skill',
    trigger: '用 write-scut-skill 技能，帮我把「课程实验报告配图」这套流程沉淀成技能。',
  },
]

export function findSkill(slug) {
  return skills.find((skill) => skill.slug === slug)
}

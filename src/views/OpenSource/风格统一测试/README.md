# 开源模块 · 改版原型（只读）

把 `SCUTWiki` 里原来的开源模块，改成和其他模块一套视觉语言：奶油纸底 / 墨绿点缀 / 衬线标题 / 细描边纸卡 / 字距小标签。
**本目录是纯静态原型，不读写 `C:\Users\Sethis\Desktop\wiki\SCUTWiki` 里的任何文件**，所有样式、脚本、数据、图片都是复制出来的独立副本。

## 怎么看

双击 `index.html` 即可，不需要装依赖、不需要起服务（`file://` 直接能跑）。
右上角的按钮可以切换深色 / 浅色两套主题（默认深色，与主页一致；选择会记在 localStorage）。

## 页面

| 文件 | 页面 | 说明 |
| --- | --- | --- |
| `index.html` | 开源模块首页 | 头图 + 搜索、绿色「开源社区」带、星数前三项目、书 / 门两个投稿入口、公告列表、快速入口；「访问记录 / 贡献记录」是占位视图 |
| `projects.html` | 全部项目 | 左栏分类计数 + 筛选、胶囊标签、排序、12 张项目卡、空态 |
| `project.html` | 项目详情 | 用 `?name=xxx` 取项目名，例如 `project.html?name=SCUT 课程表导出`；没有详情的项目会落到提示卡 |
| `guide.html` | 投稿流程 | 4 步流程条 + 11 条投稿字段指南（左「字段」右「怎么获得」） |
| `submit.html` | 提交项目 | 双列表单、封面「上传 / 预设」切换、底色与图案实时预览、勾选确认后才能提交、成功态 |
| `myposts.html` | 我的投稿 | 左侧投稿列表 + 右侧审核时间线，状态胶囊，点左侧切换 |
| `building.html` | 建设中 | 用 `?t=标题` 拼接标题，给还没做的入口兜底 |

公共文件：`assets/opensource.css`（全部样式）、`assets/data.js`（12 个项目 / 分类 / 公告 / 我的投稿等假数据）、`assets/app.js`（主题切换与格式化小工具）、`assets/hero.jpg`、`assets/logo.svg`（从仓库原样复制的素材）。

## 和旧版开源模块的差别

- 旧版是白底 + 蓝色（`#2563eb`）的 SaaS 风、独立 72px 白色导航条、7 个胶囊 tab，和全站两套语言。
- 新版换成全站那套：`Title` 式页头（logo + SCUTWiki 字标 + tagline）+ 模块胶囊导航 + 纸页骨架（左 212px sticky 目录 + 右正文），标题用衬线、强调色只用墨绿，纸卡沿用 `.pg-card` 的 `#fffdf7 → #efe7d6` 渐变。
- 信息架构没删东西：公告、访问记录、贡献记录、我要投稿、分类筛选、11 项投稿字段、我的投稿时间线都还在。

## 回填到 Vue 的建议

1. `assets/opensource.css` 按段落拆进 `src/views/Opensource/opensource.css`，把 `--os-*` 变量换成站内已有的 `--hp-*`（`#181818 / #f2efe4 / #43b581 / #d8c39a / 宋体标题`）。
2. 页头直接复用 `components/Title.vue` 的默认 hero，导航条复用现有模块 tab 的写法，不必再维护 `OpensourceNav.vue`。
3. `index.html` / `projects.html` / `project.html` / `guide.html` / `submit.html` / `myposts.html` 的内联脚本就是现成的渲染逻辑，照着拆成 6 个 `.vue` 即可；`assets/data.js` 对应现在的静态数据，接接口时替换 `window.OS_DATA`。
4. 主题只留 `html[data-theme]` 一个开关，不要再引第二套配色。

## 说明

- 原型里的项目、作者、星数、公告、投稿记录都是示意数据，不代表真实数据。
- 「访问记录 / 贡献记录」只做了占位视图；「讨论区」是登录态空态。
- 页面顶部的「改版原型 · 只读」徽标是为了标明这是原型，正式上线时删掉即可。

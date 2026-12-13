<script setup>
import OpensourceNav from './OpensourceNav.vue'
import { useRings } from './rings.js'
import './opensource.css'

useRings()

const railLinks = [
  { label: '投稿流程', to: '/opensource/guide', active: true },
  { label: '提交项目', to: '/opensource/submit', active: false },
  { label: '我的投稿', to: '/opensource/myposts', active: false },
]
</script>

<template>
  <div class="opensource-page">
    <OpensourceNav current="opensource" />

    <div class="layout">
      <aside class="rail">
        <div class="rail-inner">
          <RouterLink class="rail-home" to="/opensource">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 12H5"></path>
              <path d="m11 18-6-6 6-6"></path>
            </svg>
            返回
          </RouterLink>
          <div class="rail-actions rail-nav">
            <RouterLink
              v-for="item in railLinks"
              :key="item.label"
              class="rail-btn"
              :class="{ 'is-active': item.active }"
              :to="item.to"
            >
              {{ item.label }}
            </RouterLink>
          </div>
        </div>
      </aside>

      <main class="main">
        <div class="records-head">
          <div>
            <h2>投稿流程</h2>
            <p class="crumbs">提交前先按清单准备好下面这些信息，再去填写投稿表单</p>
          </div>
        </div>

        <!-- 阶段步骤条 -->
        <div class="guide-steps">
          <div class="gstep">
            <span class="gstep-num">1</span>
            <div><strong>准备信息</strong><p>对照下方清单逐项准备</p></div>
          </div>
          <div class="gstep-arrow">→</div>
          <div class="gstep">
            <span class="gstep-num">2</span>
            <div><strong>填写表单</strong><p>在提交项目页录入信息</p></div>
          </div>
          <div class="gstep-arrow">→</div>
          <div class="gstep">
            <span class="gstep-num">3</span>
            <div><strong>编辑部审核</strong><p>3–5 个工作日，可能反馈修改</p></div>
          </div>
          <div class="gstep-arrow">→</div>
          <div class="gstep">
            <span class="gstep-num">4</span>
            <div><strong>收录展示</strong><p>通过后出现在项目列表</p></div>
          </div>
        </div>

        <!-- 各信息项怎么获取 -->
        <section class="guide-list">
          <article class="guide-item">
            <div class="guide-field">
              <h3>项目名称 <span class="req">*</span></h3>
              <p class="guide-role">展示在项目卡片上的标题。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>从仓库名或 README 标题提炼，格式建议「用途 + 技术 / 平台」，例如「基于 STM32 的环境监测站」；不要用纯编号或外人看不懂的英文代号。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>仓库地址 <span class="req">*</span></h3>
              <p class="guide-role">读者查看源码、编辑核对可访问性的入口。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>打开 GitHub / Gitee 仓库主页，复制浏览器地址栏里的链接。提交前确认仓库为 <strong>Public 公开</strong>状态，私有仓库无法通过审核。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>演示 / 文档地址</h3>
              <p class="guide-role">在线体验或查看详细文档的入口，选填。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>项目部署上线后，把访问域名填进来（GitHub Pages、Vercel、自己的服务器均可）；文档可以是仓库内 README 链接或在线文档地址。暂时没有可以留空。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>开源许可证 <span class="req">*</span></h3>
              <p class="guide-role">声明他人使用、修改、分发你代码的权利，是收录的必要条件。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <ul class="guide-tips">
                <li><strong>GitHub</strong>：仓库页面 → Add file → Create new file，文件名输入 <code>LICENSE</code>，点右侧「Choose a license template」，选择 MIT / Apache-2.0 / GPL-3.0 等后提交。</li>
                <li><strong>Gitee</strong>：进入仓库「管理 → 开源许可证」，选择协议后生成 LICENSE 文件。</li>
                <li>也可以手动在仓库根目录新建 <code>LICENSE</code>，粘贴许可证全文。</li>
                <li>拿不准时：软件代码选 MIT（最宽松）；教程、文档类作品可选 CC BY-SA 4.0。</li>
              </ul>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>项目分类 <span class="req">*</span></h3>
              <p class="guide-role">决定项目在列表中的归类与筛选。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>对照提交页下拉里的分类（硬件 / 固件、嵌入式工具、Web 应用、移动端应用、开发工具 / 脚本、教程 / 学习资料、其他），按项目最主要的用途选一个；跨类别按主用途归类。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>标签</h3>
              <p class="guide-role">帮助读者按技术栈、平台、场景检索，选填。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>从仓库 Topics 或 README 关键词提炼，如 <code>STM32</code>、<code>传感器</code>、<code>IoT</code>；多个标签用逗号分隔，每个标签 2–8 个字为宜。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>一句话简介 <span class="req">*</span></h3>
              <p class="guide-role">项目卡片上的短介绍，吸引读者点开。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>从 README 第一段压缩成 50 字以内：先说解决什么问题，再说适合谁；不要堆砌「强大、高效」这类形容词。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>详细介绍 <span class="req">*</span></h3>
              <p class="guide-role">项目详情页的主体说明。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>整理 README 中的内容，包含：项目背景、核心功能、技术栈 / 硬件平台、运行方式、适用人群、后续计划。README 完善的项目直接复用即可。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>封面图</h3>
              <p class="guide-role">项目卡片的视觉封面。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>两种方式：自己上传清晰截图（界面、实物或架构图，建议 16:9）；不上传截图时，可在提交页直接挑选预设底色 + 图案组合。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>作者 / 团队名称 <span class="req">*</span></h3>
              <p class="guide-role">展示时使用的署名。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>填个人昵称或团队名；多人协作可填团队名，成员名单写进详细介绍里。</p>
            </div>
          </article>

          <article class="guide-item">
            <div class="guide-field">
              <h3>联系方式 <span class="req">*</span></h3>
              <p class="guide-role">审核反馈与后续更新联系用，仅编辑部可见，不会公开展示。</p>
            </div>
            <div class="guide-how">
              <strong>怎么获得</strong>
              <p>填常用邮箱（GitHub 账号绑定邮箱即可），确保能收到审核结果通知。</p>
            </div>
          </article>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
.opensource-page {
  min-height: 100vh;
  background: #fff;
  color: var(--ink, #0f172a);
  font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif;
}
:global(html[data-theme='dark']) .opensource-page { background: #0c1017; }
</style>

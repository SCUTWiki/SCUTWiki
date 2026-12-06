<script setup>
import { ref } from 'vue'

import OpensourceNav from './OpensourceNav.vue'
import { COVER_TONES, COVER_GLYPHS } from './opensourceData.js'
import { useRings } from './rings.js'
import './opensource.css'

useRings()

const railLinks = [
  { label: '投稿流程', to: '/opensource/guide', active: false },
  { label: '提交项目', to: '/opensource/submit', active: true },
  { label: '我的投稿', to: '/opensource/myposts', active: false },
]

/* 表单字段（前端 mock，不接后端） */
const form = ref({
  name: '',
  license: 'MIT',
  repo: '',
  demo: '',
  cat: '硬件 / 固件',
  tags: '',
  brief: '',
  desc: '',
  author: '',
  contact: '',
  consent: false,
})

const submitted = ref(false)
function submitForm() {
  if (!form.value.consent) return
  submitted.value = true
}

/* 封面预设：选中的底色 + 图案，左侧实时预览 */
const coverTab = ref('upload')
const selected = ref({ tone: 'blue', glyph: COVER_GLYPHS[0] })

function pickTone(key) {
  selected.value = { ...selected.value, tone: key }
}

function pickGlyph(glyph) {
  selected.value = { ...selected.value, glyph }
}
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
            <h2>提交项目</h2>
            <p class="crumbs">带 <span class="req">*</span> 为必填项；信息准备方式可先看「投稿流程」</p>
          </div>
        </div>

        <!-- 表单（提交成功前显示） -->
        <form v-if="!submitted" class="post-form" novalidate @submit.prevent="submitForm">
          <div class="form-grid">
            <div class="field">
              <label>项目名称 <span class="req">*</span></label>
              <input v-model="form.name" type="text" placeholder="例如：基于 STM32 的环境监测站" />
            </div>

            <div class="field">
              <label>开源许可证 <span class="req">*</span></label>
              <select v-model="form.license">
                <option>MIT</option>
                <option>Apache-2.0</option>
                <option>GPL-3.0</option>
                <option>BSD-3-Clause</option>
                <option>CC BY-SA 4.0</option>
                <option>其他 / 仓库内说明</option>
              </select>
            </div>

            <div class="field">
              <label>仓库地址 <span class="req">*</span></label>
              <input v-model="form.repo" type="url" placeholder="https://github.com/xxx/xxx" />
              <p class="field-hint">代码仓库主页链接，需公开可访问</p>
            </div>

            <div class="field">
              <label>演示 / 文档地址</label>
              <input v-model="form.demo" type="url" placeholder="https://…（选填）" />
            </div>

            <div class="field">
              <label>项目分类 <span class="req">*</span></label>
              <select v-model="form.cat">
                <option>硬件 / 固件</option>
                <option>嵌入式工具</option>
                <option>Web 应用</option>
                <option>移动端应用</option>
                <option>开发工具 / 脚本</option>
                <option>教程 / 学习资料</option>
                <option>其他</option>
              </select>
            </div>

            <div class="field">
              <label>标签</label>
              <input v-model="form.tags" type="text" placeholder="多个标签用逗号分隔，如：STM32, 传感器, IoT" />
            </div>

            <div class="field field-wide">
              <label>一句话简介 <span class="req">*</span></label>
              <input v-model="form.brief" type="text" placeholder="用一句话说明项目做什么、适合谁（50 字以内）" />
            </div>

            <div class="field field-wide">
              <label>详细介绍 <span class="req">*</span></label>
              <textarea v-model="form.desc" placeholder="建议包含：项目背景、核心功能、技术栈 / 硬件平台、运行方式、适用人群与后续计划。"></textarea>
            </div>

            <!-- 封面图：上传 / 预设 -->
            <div class="field field-wide">
              <label>封面图</label>
              <div class="cover-picker">
                <div class="cover-tabs">
                  <button
                    type="button"
                    class="cover-tab"
                    :class="{ 'is-active': coverTab === 'upload' }"
                    @click="coverTab = 'upload'"
                  >上传图片</button>
                  <button
                    type="button"
                    class="cover-tab"
                    :class="{ 'is-active': coverTab === 'preset' }"
                    @click="coverTab = 'preset'"
                  >预设封面</button>
                </div>

                <div v-show="coverTab === 'upload'" class="cover-pane">
                  <div class="upload-drop">
                    <strong>点击选择</strong> 或拖拽截图到此处上传<br />
                    建议尺寸 16:9，清晰展示界面或实物效果
                  </div>
                </div>

                <div v-show="coverTab === 'preset'" class="cover-pane preset-pane">
                  <div class="preset-preview">
                    <div class="preview-cover" :class="`g-${selected.tone}`">
                      <span class="glyph">{{ selected.glyph }}</span>
                    </div>
                  </div>

                  <div class="preset-options">
                    <div class="option-row">
                      <span class="option-label">底色：</span>
                      <div class="swatches">
                        <button
                          v-for="t in COVER_TONES"
                          :key="t.key"
                          class="swatch"
                          :class="[`g-${t.key}`, { 'is-active': selected.tone === t.key }]"
                          :title="t.name"
                          type="button"
                          @click="pickTone(t.key)"
                        />
                      </div>
                    </div>
                    <div class="option-row">
                      <span class="option-label">图案：</span>
                      <div class="swatches glyphs">
                        <button
                          v-for="g in COVER_GLYPHS"
                          :key="g"
                          class="glyph-swatch"
                          :class="{ 'is-active': selected.glyph === g }"
                          type="button"
                          @click="pickGlyph(g)"
                        >{{ g }}</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="field">
              <label>作者 / 团队名称 <span class="req">*</span></label>
              <input v-model="form.author" type="text" placeholder="个人昵称或团队名" />
            </div>

            <div class="field">
              <label>联系方式 <span class="req">*</span></label>
              <input v-model="form.contact" type="email" placeholder="邮箱（用于审核反馈与后续联系）" />
            </div>
          </div>

          <label class="consent">
            <input v-model="form.consent" type="checkbox" />
            <span>我确认：项目内容为原创或已获授权，仓库公开可访问，不存在侵权或违规内容；同意平台在收录后以表单信息展示项目，并保留作者署名。</span>
          </label>

          <div class="form-actions">
            <button class="btn-primary" type="submit" :disabled="!form.consent">提交投稿</button>
            <button class="btn-ghost" type="button">保存草稿</button>
          </div>
        </form>

        <!-- 提交成功态 -->
        <section v-else class="post-success">
          <div class="building-card">
            <span class="badge">提交成功</span>
            <h1>投稿已进入审核队列</h1>
            <p>编辑部将在 3–5 个工作日内完成审核，结果会发送到你填写的联系邮箱，也可以在「我的投稿」中查看进度。</p>
            <RouterLink to="/opensource/myposts">查看我的投稿</RouterLink>
          </div>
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

/* ============ 预设封面：左预览 + 右选色 / 选图案 ============ */
.preset-pane {
  display: flex;
  align-items: center;
  gap: 28px;
}

.preset-preview {
  flex: 0 0 44%;
  max-width: 360px;
}

.preview-cover {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 10;
  border-radius: 14px;
  overflow: hidden;
}

.preview-cover .glyph {
  color: rgba(255, 255, 255, 0.92);
  font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
  font-size: 40px;
  font-weight: 700;
  letter-spacing: 2px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.18);
}

.preset-options {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.option-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.option-label {
  flex: none;
  width: 52px;
  color: var(--text, #334155);
  font-size: 14px;
}

.swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.swatch {
  width: 30px;
  height: 30px;
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow 0.2s, border-color 0.2s, transform 0.2s;
}

.swatch:hover { transform: translateY(-2px); }

.swatch.is-active {
  border-color: var(--blue, #2563eb);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18);
}

.glyph-swatch {
  display: grid;
  place-items: center;
  min-width: 34px;
  width: auto;
  height: 34px;
  padding: 0 8px;
  border: 1px solid var(--line, #e5e9f0);
  border-radius: 8px;
  background: #fff;
  color: var(--ink, #0f172a);
  font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
  font-size: 15px;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
}

.glyph-swatch:hover { border-color: #b7c3d6; }

.glyph-swatch.is-active {
  border-color: var(--blue, #2563eb);
  background: rgba(37, 99, 235, 0.08);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18);
}

:global(html[data-theme='dark']) .glyph-swatch {
  background: #fff;
  border-color: #26303f;
  color: #0f172a;
}

@media (max-width: 720px) {
  .preset-pane { flex-direction: column; align-items: stretch; }
  .preset-preview { max-width: none; }
}
</style>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useContentStats } from '../composables/useContentStats'
import { useCommand } from '../composables/useCommand'

const { open, hide } = useCommand()
const router = useRouter()
const { entries } = useContentStats()

const query = ref('')
const active = ref(0)
const inputRef = ref(null)

const staticItems = [
  { group: '页面', label: '首页', hint: '/', to: '/' },
  { group: '页面', label: '全部词条', hint: '/wiki', to: '/wiki' },
  { group: '页面', label: '文件汇总', hint: '/files', to: '/files' },
  { group: '页面', label: '链接汇总', hint: '/links', to: '/links' },
  { group: '页面', label: '关于我们', hint: '/about', to: '/about' },
  { group: '页面', label: '联系我们 / 投稿', hint: '/contact-us', to: '/contact-us' },
  { group: '页面', label: '支持 / 赞助我们', hint: '/support', to: '/support' },
  { group: '模块', label: '大学主模块', hint: '/college', to: '/college' },
  { group: '模块', label: '学院模块', hint: '/faculty', to: '/faculty' },
  { group: '模块', label: '组织模块', hint: '/club', to: '/club' },
  { group: '模块', label: '开源模块', hint: '/opensource', to: '/opensource' },
  { group: '模块', label: '联系模块', hint: '/contact', to: '/contact' },
  { group: '模块', label: '其他模块', hint: '/more', to: '/more' },
]

const items = computed(() => {
  const q = query.value.trim().toLowerCase()
  const recent = entries
    .slice(0, 6)
    .map((entry) => ({ group: '最近词条', label: entry.title, hint: entry.section, to: entry.href }))
  let list = [...staticItems, ...recent]
  if (q) {
    list = list.filter(
      (item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q),
    )
  }
  return list
})

const highlight = computed(() => items.value[active.value] || null)

watch(open, async (value) => {
  if (!value) return
  query.value = ''
  active.value = 0
  await nextTick()
  inputRef.value?.focus()
})

watch(items, () => {
  if (active.value >= items.value.length) active.value = 0
})

function move(step) {
  const total = items.value.length
  if (!total) return
  active.value = (active.value + step + total) % total
}

function run(item) {
  if (!item) return
  hide()
  router.push(item.to)
}

function onKeydown(event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    run(highlight.value)
  } else if (event.key === 'Escape') {
    hide()
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="cmd-fade">
      <div v-if="open" class="cmd-overlay" @mousedown.self="hide">
        <div class="cmd-panel" role="dialog" aria-modal="true" aria-label="命令面板">
          <div class="cmd-input-row">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4 4" stroke-linecap="round" />
            </svg>
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              placeholder="搜索页面、模块或词条…"
              aria-label="搜索页面、模块或词条"
              @keydown="onKeydown"
            />
            <kbd>esc</kbd>
          </div>

          <ul class="cmd-list" role="listbox">
            <li
              v-for="(item, index) in items"
              :key="item.group + item.label"
              class="cmd-item"
              :class="{ on: index === active }"
              role="option"
              :aria-selected="index === active"
              @mouseenter="active = index"
              @click="run(item)"
            >
              <span class="cmd-group">{{ item.group }}</span>
              <span class="cmd-label">{{ item.label }}</span>
              <span class="cmd-hint">{{ item.hint }}</span>
            </li>
            <li v-if="!items.length" class="cmd-empty">没有匹配的页面或词条</li>
          </ul>

          <div class="cmd-foot">
            <span><kbd>↑↓</kbd> 选择</span>
            <span><kbd>↵</kbd> 打开</span>
            <span><kbd>esc</kbd> 关闭</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cmd-overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 14vh;
  background: rgba(10, 10, 10, 0.42);
  backdrop-filter: blur(3px);
}

.cmd-panel {
  width: min(580px, calc(100% - 32px));
  background: var(--ik-surface, #fff);
  color: var(--ik-ink, #161616);
  border: 1px solid var(--ik-line, #e3e3dc);
  border-radius: 14px;
  box-shadow: 0 30px 70px -30px rgba(0, 0, 0, 0.6);
  overflow: hidden;
}

.cmd-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--ik-line, #e3e3dc);
  color: var(--ik-muted, #6f6f6b);
}

.cmd-input-row input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: none;
  color: var(--ik-ink, #161616);
  font-size: 14px;
  outline: none;
}

.cmd-input-row input::placeholder {
  color: var(--ik-muted, #6f6f6b);
}

kbd {
  font-family: inherit;
  font-size: 10.5px;
  color: var(--ik-muted, #6f6f6b);
  background: var(--ik-surface-2, #efefea);
  border-radius: 5px;
  padding: 2px 6px;
}

.cmd-list {
  margin: 0;
  padding: 6px;
  list-style: none;
  max-height: 46vh;
  overflow-y: auto;
}

.cmd-item {
  display: grid;
  grid-template-columns: 74px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
}

.cmd-item.on {
  background: var(--ik-blue-soft, #e9f0f6);
  box-shadow: inset 2px 0 0 var(--ik-blue, #3c6f9c);
}

.cmd-group {
  font-size: 10.5px;
  letter-spacing: 1px;
  color: var(--ik-muted, #6f6f6b);
}

.cmd-label {
  font-weight: 550;
}

.cmd-hint {
  font-size: 11px;
  color: var(--ik-muted, #6f6f6b);
}

.cmd-empty {
  padding: 28px 0;
  text-align: center;
  font-size: 12.5px;
  color: var(--ik-muted, #6f6f6b);
}

.cmd-foot {
  display: flex;
  gap: 14px;
  padding: 9px 16px;
  border-top: 1px solid var(--ik-line, #e3e3dc);
  font-size: 11px;
  color: var(--ik-muted, #6f6f6b);
}

.cmd-fade-enter-active,
.cmd-fade-leave-active {
  transition: opacity 0.16s ease;
}

.cmd-fade-enter-from,
.cmd-fade-leave-to {
  opacity: 0;
}
</style>

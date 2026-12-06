import { onBeforeUnmount, onMounted } from 'vue'

/*
 * 描边环状态机（开源模块共享）
 *
 * 匀速顺时针画圈；单选组选中后锁定整圈；离开、取消、切换时从起点端以相同
 * 速度、相同方向（顺时针）擦除。可见段为路径上的 [start, progress]。
 *
 * 分组归属：
 *  - RING_SINGLE 单选组：组内互斥，带 .is-active 的元素锁定整圈，其余擦除
 *  - RING_INSTANT 瞬时组：悬停画圈 / 离开擦除，不锁定；主页记录按钮由调用方手动锁定
 *  - 静态绿框（无动画环）由 CSS 处理：.post-item、.tags .tag、.swatch、.glyph-swatch
 */

const RING_DURATION = 350 // 绕一整圈的毫秒数（画圈 / 擦除同速）
const ringStates = new Map()

const RING_SINGLE = ['.rail-nav .rail-btn', '.cat-list .cat-item']
const RING_INSTANT = ['.back-btn', '.rail-home', '.rail-btn[data-view]']

let ringRaf = null
let ringLast = null

function ringGeometry(el, path) {
  const w = el.clientWidth || 100
  const h = el.clientHeight || 32
  const r = Math.min(parseFloat(getComputedStyle(el).borderRadius) || 10, w / 2, h / 2)
  path.setAttribute(
    'd',
    [
      `M0 ${h / 2}`,
      `L0 ${h - r}`,
      `Q0 ${h} ${r} ${h}`,
      `L${w - r} ${h}`,
      `Q${w} ${h} ${w} ${h - r}`,
      `L${w} ${r}`,
      `Q${w} 0 ${w - r} 0`,
      `L${r} 0`,
      `Q0 0 0 ${r}`,
      `L0 ${h / 2} Z`,
    ].join(' '),
  )
  return path.getTotalLength()
}

function renderRing(inst) {
  const L = inst.len
  const gap0 = inst.start * L
  const seg = (inst.progress - inst.start) * L
  inst.path.style.strokeDasharray = seg > 0.5 ? `0 ${gap0} ${seg} ${L}` : 'none'
  inst.path.style.opacity = seg > 0.5 ? '1' : '0'
}

function ringTick(ts) {
  if (ringLast == null) ringLast = ts
  const dt = ts - ringLast
  ringLast = ts
  const speed = dt / RING_DURATION // 每帧推进的圈数（匀速）
  let alive = false
  ringStates.forEach((inst) => {
    if (inst.mode === 'drawing') {
      inst.progress = Math.min(1, inst.progress + speed)
      if (inst.progress >= 1) inst.mode = inst.active ? 'holding' : 'shown'
      alive = true
    } else if (inst.mode === 'erasing') {
      inst.start = Math.min(inst.progress, inst.start + speed)
      if (inst.start >= inst.progress) {
        inst.mode = 'idle'
        inst.progress = 0
        inst.start = 0
      }
      alive = true
    }
    renderRing(inst)
  })
  if (alive) {
    ringRaf = requestAnimationFrame(ringTick)
  } else {
    ringRaf = null
    ringLast = null
  }
}

function ringKick() {
  if (ringRaf == null) ringRaf = requestAnimationFrame(ringTick)
}

export function activateRing(el) {
  const inst = ringStates.get(el)
  if (!inst) return
  inst.active = true
  inst.progress = 1
  inst.start = 0
  inst.mode = 'holding'
  renderRing(inst)
}

export function deactivateRing(el) {
  const inst = ringStates.get(el)
  if (!inst) return
  inst.active = false
  if (inst.mode !== 'idle' && inst.mode !== 'erasing') inst.mode = 'erasing'
  ringKick()
}

function ensureRing(el, group, owner) {
  let inst = ringStates.get(el)
  if (!el.querySelector('.ring')) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('class', 'ring')
    svg.setAttribute('preserveAspectRatio', 'none')
    svg.setAttribute('aria-hidden', 'true')
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    svg.appendChild(p)
    el.appendChild(svg)
  }
  const svg = el.querySelector('.ring')
  const path = el.querySelector('.ring path')
  svg.setAttribute('viewBox', `0 0 ${el.clientWidth || 100} ${el.clientHeight || 32}`)

  if (inst) {
    inst.group = group || inst.group
    inst.len = ringGeometry(el, path)
    return inst
  }

  const onEnter = () => {
    if (inst.active) return
    if (inst.mode === 'erasing') inst.start = 0
    inst.mode = 'drawing'
    ringKick()
  }
  const onLeave = () => {
    if (inst.active) return
    if (inst.mode === 'drawing' || inst.mode === 'shown') inst.mode = 'erasing'
    ringKick()
  }

  inst = {
    el,
    path,
    len: ringGeometry(el, path),
    progress: 0,
    start: 0,
    mode: 'idle',
    active: false,
    group: group || null,
    owner,
    onEnter,
    onLeave,
  }
  ringStates.set(el, inst)

  el.addEventListener('mouseenter', onEnter)
  el.addEventListener('mouseleave', onLeave)

  if (group && el.classList.contains('is-active')) activateRing(el)
  return inst
}

export function mountRings(root = document) {
  RING_INSTANT.forEach((sel) =>
    root.querySelectorAll(sel).forEach((el) => ensureRing(el, null, root)),
  )
  RING_SINGLE.forEach((sel) =>
    root.querySelectorAll(sel).forEach((el) => ensureRing(el, sel, root)),
  )
}

// 按单选组同步：.is-active 锁定整圈，其余转擦除
export function syncGroup(selector, root = document) {
  root.querySelectorAll(selector).forEach((el) => {
    if (el.classList.contains('is-active')) activateRing(el)
    else deactivateRing(el)
  })
}

function destroyOwner(owner) {
  if (!owner) return
  ringStates.forEach((inst, el) => {
    if (inst.owner === owner) {
      el.removeEventListener('mouseenter', inst.onEnter)
      el.removeEventListener('mouseleave', inst.onLeave)
      ringStates.delete(el)
    }
  })
}

// 组件内调用：onMounted 自动挂载当前页控件，卸载时清理本组件注入的环
export function useRings() {
  let owner = null

  onMounted(() => {
    owner = document.querySelector('.opensource-page') || document
    mountRings(owner)
  })

  onBeforeUnmount(() => destroyOwner(owner))

  return { mountRings, syncGroup, activateRing, deactivateRing }
}

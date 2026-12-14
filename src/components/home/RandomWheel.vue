<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useContentStats } from '../../composables/useContentStats'

const emit = defineEmits(['close'])
const router = useRouter()
const { entries } = useContentStats()

// 每次打开时随机挑 8 篇，转盘停下就是其中一篇
const picks = ref([])
const chosen = ref(null)
const winner = ref(-1)

const angle = ref(0)
const wheelRef = ref(null)
const rotorRef = ref(null)
const pointerRef = ref(null)
const resultRef = ref(null)

const N = 8
const R = 112

const segments = computed(() =>
  picks.value.map((entry, index) => {
    const a0 = (index / N) * 2 * Math.PI - Math.PI / 2
    const a1 = ((index + 1) / N) * 2 * Math.PI - Math.PI / 2
    const am = (a0 + a1) / 2
    const x0 = Math.cos(a0) * R
    const y0 = Math.sin(a0) * R
    const x1 = Math.cos(a1) * R
    const y1 = Math.sin(a1) * R
    const label = entry.title.length > 5 ? `${entry.title.slice(0, 4)}…` : entry.title
    return {
      d: `M0 0 L${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`,
      label,
      x: (Math.cos(am) * 72).toFixed(2),
      y: (Math.sin(am) * 72).toFixed(2),
      tone: index % 4,
    }
  }),
)

let ang = 0
let vel = 0
let flap = 0
let raf = 0
let last = 0
let spinning = false
let lastSeg = 0
let drag = null

function apply() {
  const g = rotorRef.value
  const pt = pointerRef.value
  if (!g || !pt) return
  angle.value = ang
  g.setAttribute('transform', `rotate(${ang.toFixed(2)})`)
  pt.style.transform = `rotate(${flap.toFixed(1)}deg)`
}

function under() {
  const a = ((-ang % 360) + 360) % 360
  return Math.floor(a / (360 / N)) % N
}

function frame(now) {
  raf = 0
  const dt = Math.min(0.033, Math.max(0, (now - last) / 1000))
  last = now
  if (!drag) {
    vel *= Math.pow(0.42, dt)
    if (Math.abs(vel) < 260) vel -= Math.sign(vel) * 60 * dt
    ang += vel * dt
  }
  const seg = Math.floor(ang / (360 / N))
  if (seg !== lastSeg) {
    flap = Math.max(-28, Math.min(28, -Math.sign(vel || 1) * Math.min(28, 8 + Math.abs(vel) / 40)))
    lastSeg = seg
  }
  flap *= Math.pow(0.0005, dt)
  apply()
  if (!drag && spinning && Math.abs(vel) < 6) {
    spinning = false
    vel = 0
    finish()
    return
  }
  if (drag || spinning || Math.abs(flap) > 0.3) raf = requestAnimationFrame(frame)
}

function kick() {
  if (raf) return
  last = performance.now()
  raf = requestAnimationFrame(frame)
}

function finish() {
  const index = under()
  winner.value = index
  chosen.value = picks.value[index] || null
  if (resultRef.value) {
    resultRef.value.textContent = chosen.value ? `抽到：${chosen.value.title}` : ''
    resultRef.value.classList.add('is-on')
  }
}

function start(v) {
  chosen.value = null
  winner.value = -1
  if (resultRef.value) {
    resultRef.value.classList.remove('is-on')
    resultRef.value.textContent = ''
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    ang += Math.sign(v) * (720 + Math.random() * 360)
    apply()
    finish()
    return
  }
  vel = v
  spinning = true
  kick()
}

function spin() {
  if (spinning) return
  start(900 + Math.random() * 500)
}

function angAt(event) {
  const wh = wheelRef.value
  if (!wh) return 0
  const r = wh.getBoundingClientRect()
  return (Math.atan2(event.clientY - (r.top + r.height / 2), event.clientX - (r.left + r.width / 2)) * 180) / Math.PI
}

function onDown(event) {
  drag = { la: angAt(event), hist: [[performance.now(), ang]] }
  spinning = false
  vel = 0
  winner.value = -1
  chosen.value = null
  if (resultRef.value) resultRef.value.classList.remove('is-on')
  try {
    wheelRef.value.setPointerCapture(event.pointerId)
  } catch (_) {
    /* ignore */
  }
  kick()
}

function onMove(event) {
  if (!drag) return
  const a = angAt(event)
  let d = a - drag.la
  if (d > 180) d -= 360
  if (d < -180) d += 360
  drag.la = a
  ang += d
  drag.hist.push([performance.now(), ang])
  if (drag.hist.length > 40) drag.hist.shift()
  apply()
}

function onUp() {
  if (!drag) return
  const hist = drag.hist
  const now = performance.now()
  let j = hist.length - 1
  while (j > 0 && now - hist[j][0] < 120) j--
  const v = (ang - hist[j][1]) / Math.max(0.05, (now - hist[j][0]) / 1000)
  drag = null
  if (Math.abs(v) > 120) start(Math.max(-1800, Math.min(1800, v * 1.3)))
  else kick()
}

function go() {
  if (!chosen.value) return
  emit('close')
  router.push(chosen.value.href)
}

onMounted(async () => {
  const pool = [...entries]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  picks.value = pool.slice(0, N)
  if (picks.value.length < N) {
    while (picks.value.length < N) picks.value.push(picks.value[0] || { title: '暂无', href: '/wiki' })
  }
  await nextTick()
  apply()
})

onBeforeUnmount(() => {
  if (raf) cancelAnimationFrame(raf)
})
</script>

<template>
  <Teleport to="body">
    <div class="wheel-overlay" @mousedown.self="emit('close')">
      <div class="u331" role="dialog" aria-label="随机抽一篇">
        <button class="u331-x" type="button" aria-label="关闭" @click="emit('close')">×</button>
        <div
          ref="wheelRef"
          class="u331-wh"
          role="img"
          aria-label="随机词条转盘，可拖动甩动"
          @pointerdown="onDown"
          @pointermove="onMove"
          @pointerup="onUp"
          @pointercancel="onUp"
        >
          <svg viewBox="-120 -120 240 240" aria-hidden="true">
            <defs>
              <radialGradient id="wheel-gloss" cx="50%" cy="36%" r="62%">
                <stop offset="0" stop-color="#fff" stop-opacity="0.28" />
                <stop offset="0.55" stop-color="#fff" stop-opacity="0.05" />
                <stop offset="1" stop-color="#fff" stop-opacity="0" />
              </radialGradient>
              <radialGradient id="wheel-hub" cx="38%" cy="32%" r="70%">
                <stop offset="0" stop-color="#fff" />
                <stop offset="0.65" stop-color="#e8e8e4" />
                <stop offset="1" stop-color="#c9c9c4" />
              </radialGradient>
            </defs>
            <g ref="rotorRef" class="u331-rot">
              <path
                v-for="(seg, i) in segments"
                :key="i"
                :d="seg.d"
                :class="[`tone-${seg.tone}`, { win: i === winner }]"
                stroke-width="2"
              />
              <text
                v-for="(seg, i) in segments"
                :key="`t-${i}`"
                :transform="`rotate(${-angle} ${seg.x} ${seg.y})`"
                :x="seg.x"
                :y="seg.y"
                text-anchor="middle"
                dominant-baseline="middle"
                font-size="11"
                font-weight="800"
              >
                {{ seg.label }}
              </text>
              <circle :r="R + 4" class="ring" fill="none" stroke-width="7" />
              <circle :r="R - 2" fill="url(#wheel-gloss)" />
              <circle r="24" class="hub" />
              <circle r="12" class="hub-dot" />
            </g>
          </svg>
        </div>

        <svg ref="pointerRef" class="u331-pt" viewBox="0 0 26 36" aria-hidden="true">
          <circle cx="13" cy="8" r="7" class="pt-face" />
          <path d="M5 10 L13 34 L21 10 Z" class="pt-face" />
          <circle cx="13" cy="8" r="3" class="pt-dot" />
        </svg>

        <div class="u331-ft">
          <button type="button" class="u331-go" :disabled="spinning" @click="spin">
            {{ spinning ? '转…' : '随机一篇' }}
          </button>
          <button v-if="chosen" type="button" class="u331-open" @click="go">读这篇 →</button>
        </div>
        <p ref="resultRef" class="u331-rs" aria-live="polite" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.wheel-overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  background: rgba(10, 10, 10, 0.45);
  backdrop-filter: blur(3px);
}

.u331 {
  --wheel-surface: var(--ik-surface, var(--hp-cream, #fff));
  --wheel-ink: var(--ik-ink, var(--hp-ink, #161616));
  --wheel-muted: var(--ik-muted, #6f6f6b);
  --wheel-line: var(--ik-line, rgba(19, 34, 27, 0.16));
  --wheel-blue: var(--ik-blue, #3c6f9c);
  --wheel-bg: var(--ik-bg, #f5f5f2);

  position: relative;
  width: 340px;
  height: 380px;
  border-radius: 18px;
  overflow: hidden;
  background: var(--wheel-surface);
  border: 1px solid var(--wheel-line);
  box-shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.55);
  color: var(--wheel-ink);
}

.u331-x {
  position: absolute;
  right: 12px;
  top: 10px;
  z-index: 2;
  border: 0;
  background: none;
  color: var(--wheel-muted);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}
.u331-x:hover { color: var(--wheel-ink); }

.u331-wh {
  position: absolute;
  left: 50%;
  top: 34px;
  width: 250px;
  height: 250px;
  margin-left: -125px;
  border-radius: 50%;
  cursor: grab;
  touch-action: none;
  filter: drop-shadow(0 18px 22px rgba(0, 0, 0, 0.28)) drop-shadow(0 2px 2px rgba(0, 0, 0, 0.2));
  transition: transform 0.25s ease, filter 0.25s ease;
}
.u331-wh:hover {
  transform: translateY(-2px) scale(1.01);
  filter: drop-shadow(0 22px 26px rgba(0, 0, 0, 0.32)) drop-shadow(0 3px 3px rgba(0, 0, 0, 0.2));
}
.u331-wh:active { cursor: grabbing; }
.u331-wh svg { width: 100%; height: 100%; display: block; }

/* 八片：只做四种蓝灰层次，和站点黑白 + 蓝一致 */
.u331-rot path.tone-0 { fill: color-mix(in srgb, var(--wheel-blue) 8%, var(--wheel-surface)); }
.u331-rot path.tone-1 { fill: color-mix(in srgb, var(--wheel-blue) 18%, var(--wheel-surface)); }
.u331-rot path.tone-2 { fill: color-mix(in srgb, var(--wheel-blue) 28%, var(--wheel-surface)); }
.u331-rot path.tone-3 { fill: color-mix(in srgb, var(--wheel-blue) 38%, var(--wheel-surface)); }
.u331-rot path { stroke: var(--wheel-surface); }
.u331-rot path.win { fill: color-mix(in srgb, var(--wheel-blue) 62%, var(--wheel-surface)); }
.u331-rot text { fill: var(--wheel-ink); }
.u331-rot .ring { stroke: var(--wheel-line); filter: drop-shadow(0 0 3px rgba(0, 0, 0, 0.18)); }
.u331-rot .hub { fill: url(#wheel-hub); stroke: var(--wheel-line); }
.u331-rot .hub-dot { fill: var(--wheel-blue); }

.u331-pt {
  position: absolute;
  left: 50%;
  top: 20px;
  width: 26px;
  height: 36px;
  margin-left: -13px;
  transform-origin: 50% 8px;
  pointer-events: none;
}
.u331-pt .pt-face { fill: var(--wheel-surface); stroke: var(--wheel-line); }
.u331-pt .pt-dot { fill: var(--wheel-blue); }

.u331-ft {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.u331-go,
.u331-open {
  height: 36px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--wheel-line);
  background: var(--wheel-surface);
  color: var(--wheel-ink);
  font: inherit;
  font-size: 12.5px;
  font-weight: 650;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.u331-go:hover,
.u331-open:hover {
  border-color: var(--wheel-blue);
  color: var(--wheel-blue);
}
.u331-go:disabled { opacity: 0.65; cursor: default; }
.u331-open {
  background: var(--wheel-ink);
  color: var(--wheel-bg);
  border-color: transparent;
}
.u331-open:hover { background: var(--wheel-blue); color: #fff; border-color: transparent; }

.u331-rs {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 18px;
  margin: 0;
  text-align: center;
  font-size: 12px;
  color: var(--wheel-muted);
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.3s, transform 0.4s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.u331-rs.is-on { opacity: 1; transform: none; }
</style>

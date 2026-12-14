<script setup>
import { computed } from 'vue'
import { useTheme } from '../composables/useTheme'

const { theme, toggle } = useTheme()
const dark = computed(() => theme.value === 'dark')
</script>

<template>
  <button
    class="theme-sw"
    :class="{ night: dark }"
    type="button"
    role="switch"
    :aria-checked="dark"
    aria-label="切换深浅主题"
    :title="dark ? '切换到浅色' : '切换到深色'"
    @click="toggle"
  >
    <span class="theme-sky" />
    <span class="theme-night" />
    <span class="theme-stars">
      <i /><i /><i /><i />
    </span>
    <span class="theme-knob">
      <span class="theme-craters"><i /><i /><i /></span>
    </span>
  </button>
</template>

<style scoped>
.theme-sw {
  position: relative;
  width: 58px;
  height: 30px;
  flex: none;
  padding: 0;
  border: 0;
  border-radius: 999px;
  overflow: hidden;
  isolation: isolate;
  cursor: pointer;
  background: #4fa8f7;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.28), inset 0 -1px 2px rgba(255, 255, 255, 0.25),
    0 0 0 1px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease;
}
.theme-sw:active { transform: scale(0.97); }
.theme-sw:focus-visible { outline: 2px solid #3c6f9c; outline-offset: 2px; }

.theme-sky,
.theme-night {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: opacity 0.5s;
}
.theme-sky { background: linear-gradient(180deg, #3e97ec, #86c8ff); }
.theme-night { background: linear-gradient(180deg, #151840, #2c3170); opacity: 0; }
.night .theme-night { opacity: 1; }

.theme-knob {
  position: absolute;
  left: 4px;
  top: 4px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ffe27a, #ffc21f 60%, #f2a900);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3), inset -2px -2px 4px rgba(190, 110, 0, 0.35),
    inset 2px 2px 3px rgba(255, 255, 255, 0.45);
  transition: transform 0.55s cubic-bezier(0.34, 1.3, 0.5, 1), background 0.4s;
}
.night .theme-knob {
  transform: translateX(28px) rotate(200deg);
  background: radial-gradient(circle at 35% 30%, #f4f3fa, #d6d3e6 65%, #b9b5cf);
}

.theme-craters {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.3s 0.1s;
}
.night .theme-craters { opacity: 1; }
.theme-craters i {
  position: absolute;
  border-radius: 50%;
  background: #a9a4c4;
}
.theme-craters i:nth-child(1) { width: 6px; height: 6px; left: 4px; top: 6px; }
.theme-craters i:nth-child(2) { width: 5px; height: 5px; left: 12px; top: 12px; }
.theme-craters i:nth-child(3) { width: 3px; height: 3px; left: 12px; top: 4px; }

.theme-stars {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: translateY(-8px);
  transition: opacity 0.4s, transform 0.5s;
}
.night .theme-stars { opacity: 1; transform: none; }
.theme-stars i {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: #fff;
  animation: twinkle 2.4s ease-in-out infinite;
}
.theme-stars i:nth-child(1) { left: 9px; top: 8px; }
.theme-stars i:nth-child(2) { left: 16px; top: 15px; animation-delay: -0.8s; }
.theme-stars i:nth-child(3) { left: 25px; top: 7px; animation-delay: -1.6s; }
.theme-stars i:nth-child(4) { left: 32px; top: 18px; animation-delay: -1.1s; }
@keyframes twinkle {
  50% { opacity: 0.4; transform: scale(0.7); }
}
@media (prefers-reduced-motion: reduce) {
  .theme-sw, .theme-knob, .theme-stars i { transition: none; animation: none; }
}
</style>

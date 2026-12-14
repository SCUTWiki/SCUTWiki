<script setup>
import { ref } from 'vue'
import RandomWheel from './RandomWheel.vue'

const emit = defineEmits(['close'])
const showWheel = ref(false)
</script>

<template>
  <aside class="hp-panel" aria-label="互动区">
    <header class="hp-panel-head">
      <span class="hp-panel-title">互动</span>
      <button class="hp-panel-close" type="button" aria-label="关闭互动区" @click="$emit('close')">
        ×
      </button>
    </header>

    <button class="hp-panel-btn" type="button" @click="showWheel = true">随机抽一篇</button>

    <RandomWheel v-if="showWheel" @close="showWheel = false" />

    <footer class="hp-panel-foot">点转盘，抽到哪篇读哪篇</footer>
  </aside>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterView } from 'vue-router'
import FeedbackButton from './components/FeedbackButton.vue'
import CommandPalette from './components/CommandPalette.vue'
import { useCommand } from './composables/useCommand'


const { toggle, hide } = useCommand()


function onKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    toggle()
  } else if (event.key === 'Escape') {
    hide()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <RouterView />

  <CommandPalette />
  <FeedbackButton />
</template>

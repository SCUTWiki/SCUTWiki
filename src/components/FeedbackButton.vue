<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const repo = 'https://github.com/SCUTWiki/SCUTWiki'

const issueUrl = computed(() => {
  const path = route.fullPath
  const title = encodeURIComponent(`[内容反馈] ${path}`)
  const body = encodeURIComponent(
    `页面：https://scutwiki.com${path}\n\n` +
      `问题描述：\n\n` +
      `（说明：哪一段内容有误 / 过期 / 链接失效，正确的信息是什么）\n`,
  )
  return `${repo}/issues/new?title=${title}&body=${body}`
})
</script>

<template>
  <a
    class="fb-btn"
    :href="issueUrl"
    target="_blank"
    rel="noopener"
    title="内容有误？告诉我们"
    aria-label="反馈内容问题"
  >
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
      <path d="M12 8v5M12 16.5v.5" stroke-linecap="round" />
      <circle cx="12" cy="12" r="9" />
    </svg>
    <span>内容有误？</span>
  </a>
</template>

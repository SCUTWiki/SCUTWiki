<script setup>
defineProps({
  name: { type: String, required: true },
})

// 六个模块的线稿图标：华工牌坊、红砖拱窗、社团旗、木棉、信笺、书页
const paths = {
  // 大学主模块：华工牌坊（校门）
  hall: `
    <path d="M6 15h36" />
    <path d="M9 15l-3-4h36l-3 4" />
    <path d="M13 15v21M35 15v21" />
    <path d="M9 36h30M6 40h36" />
    <path d="M19 20h10v6H19z" />
    <path d="M21 36v-4h6v4" />
  `,
  // 学院模块：红砖教学楼与拱窗
  academy: `
    <path d="M8 19l16-8 16 8" />
    <path d="M11 19v20h26V19" />
    <path d="M17 39v-8a3.5 3.5 0 0 1 7 0v8" />
    <path d="M28 26h4v5h-4z" />
    <path d="M7 39h34" />
  `,
  // 组织模块：社团旗与人群
  org: `
    <path d="M13 9v30" />
    <path d="M13 10l15 5-15 5z" />
    <circle cx="13" cy="33" r="3" />
    <circle cx="23" cy="35" r="3" />
    <circle cx="33" cy="33" r="3" />
    <path d="M8 41c0-3 2-5 5-5s5 2 5 5M18 41c0-3 2-5 5-5s5 2 5 5M28 41c0-3 2-5 5-5s5 2 5 5" />
  `,
  // 开源模块：代码分支 + 木棉花
  branch: `
    <circle cx="14" cy="12" r="4" />
    <circle cx="14" cy="35" r="4" />
    <circle cx="33" cy="24" r="4" />
    <path d="M14 16v15" />
    <path d="M14 20c0 5 8 9 15 9" />
    <path d="M38 7c1.4.2 2.3 1.2 2.3 2.6M42 11c-.2 1.4-1.2 2.3-2.6 2.3" />
  `,
  // 联系模块：信笺与邮戳
  phone: `
    <path d="M6 15h36v20H6z" />
    <path d="M6 16l18 12 18-12" />
    <path d="M30 11l9-2-1 7-9 2z" />
    <circle cx="13" cy="29" r="2" />
  `,
  // 其他模块：摊开的书与钢笔
  person: `
    <path d="M24 15c-5-3-11-3-17-1v23c6-2 12-2 17 1 5-3 11-3 17-1V14c-6-2-12-2-17 1z" />
    <path d="M24 15v23" />
    <path d="M11 21h9M11 26h9M28 21h9M28 26h9" />
    <path d="M36 5l4 4-9 9-4 1 1-4z" />
  `,
}
</script>

<template>
  <svg
    class="hp-icon"
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="paths[name]"
  />
</template>

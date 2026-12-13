<script setup>
defineProps({
  name: { type: String, required: true },
})

// 六个模块的极简线稿：牌坊、红楼、社团旗、分支、信笺、书
const paths = {
  // 大学主模块：牌坊校门
  hall: `
    <path d="M8 16h32" />
    <path d="M13 16v21M35 16v21" />
    <path d="M8 37h32M6 41h36" />
  `,
  // 学院模块：红砖楼
  academy: `
    <path d="M9 20l15-7 15 7" />
    <path d="M12 20v18h24V20" />
    <path d="M20 38v-8h8v8" />
  `,
  // 组织模块：社团旗与人群
  org: `
    <path d="M14 10v30" />
    <path d="M14 11l13 5-13 5z" />
    <circle cx="14" cy="34" r="3" />
    <circle cx="24" cy="36" r="3" />
    <circle cx="34" cy="34" r="3" />
  `,
  // 开源模块：代码分支
  branch: `
    <circle cx="14" cy="13" r="4" />
    <circle cx="14" cy="35" r="4" />
    <circle cx="34" cy="24" r="4" />
    <path d="M14 17v14" />
    <path d="M14 21c0 5 9 9 16 9" />
  `,
  // 联系模块：信笺
  phone: `
    <path d="M6 16h36v20H6z" />
    <path d="M6 17l18 12 18-12" />
  `,
  // 其他模块：摊开的书
  person: `
    <path d="M24 15c-5-2-11-2-17-1v22c6-1 12-1 17 1 5-2 11-2 17-1V14c-6-1-12-1-17 1z" />
    <path d="M24 15v22" />
  `,
}
</script>

<template>
  <svg
    class="hp-icon"
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    stroke-width="1.9"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="paths[name]"
  />
</template>

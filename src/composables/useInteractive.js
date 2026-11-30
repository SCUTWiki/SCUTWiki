import { ref } from 'vue'

// 首页左侧「互动区」面板的开关，旗子和 Home 页共享
const open = ref(false)

export function useInteractive() {
  return {
    open,
    toggle() {
      open.value = !open.value
    },
    close() {
      open.value = false
    },
  }
}

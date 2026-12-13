import { ref, watch } from 'vue'

const KEY = 'scutwiki-reading-size'
const SIZES = ['sm', 'md', 'lg']

function initial() {
  if (typeof window === 'undefined') return 'md'
  const saved = window.localStorage.getItem(KEY)
  return SIZES.includes(saved) ? saved : 'md'
}

const size = ref(initial())

if (typeof window !== 'undefined') {
  document.documentElement.dataset.reading = size.value
  watch(size, (value) => {
    document.documentElement.dataset.reading = value
    window.localStorage.setItem(KEY, value)
  })
}

export function useReading() {
  return {
    size,
    setSize(value) {
      if (SIZES.includes(value)) size.value = value
    },
  }
}

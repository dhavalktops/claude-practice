import { useProgress } from '~/stores/progress'

export function useTheme() {
  const progress = useProgress()

  const apply = (mode: 'light' | 'dark' | 'system') => {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    let dark: boolean
    if (mode === 'system') {
      dark = window.matchMedia('(prefers-color-scheme: dark)').matches
    } else {
      dark = mode === 'dark'
    }
    root.classList.toggle('dark', dark)
  }

  onMounted(() => {
    apply(progress.preferences.theme)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      if (progress.preferences.theme === 'system') apply('system')
    }
    mq.addEventListener('change', handler)
    onBeforeUnmount(() => mq.removeEventListener('change', handler))
  })

  watch(() => progress.preferences.theme, (m) => apply(m))

  return {
    theme: computed(() => progress.preferences.theme),
    setTheme: (m: 'light' | 'dark' | 'system') => {
      progress.preferences.theme = m
    },
    cycleTheme: () => {
      const order: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system']
      const next = order[(order.indexOf(progress.preferences.theme) + 1) % order.length]
      progress.preferences.theme = next
    },
  }
}

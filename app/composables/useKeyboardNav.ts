export function useKeyboardNav(handlers: {
  onPick?: (idx: number) => void
  onSubmitOrNext?: () => void
  onBookmark?: () => void
  onQuit?: () => void
}) {
  const onKey = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
    const k = e.key.toLowerCase()
    if (['1', '2', '3', '4'].includes(k)) {
      handlers.onPick?.(parseInt(k, 10) - 1)
    } else if (k === 'm') {
      handlers.onBookmark?.()
    } else if (k === 'enter') {
      handlers.onSubmitOrNext?.()
    } else if (k === 'escape') {
      handlers.onQuit?.()
    }
  }
  onMounted(() => window.addEventListener('keydown', onKey))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
}

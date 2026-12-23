// The viewer returns focus to its opener. Only suppress the indicator for that
// focus visit so Tab and Shift+Tab can highlight the same element again.
export function markPreviewReturn(opener: HTMLElement | null) {
  if (!opener?.isConnected || opener === document.body) return
  opener.dataset.previewReturn = ''
  opener.addEventListener('blur', () => delete opener.dataset.previewReturn, { once: true })
}

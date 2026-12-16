import { type PointerEvent, useLayoutEffect, useRef } from 'react'

export function moveHighlight(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget
  const bounds = card.getBoundingClientRect()
  card.style.setProperty('--mx', `${event.clientX - bounds.left}px`)
  card.style.setProperty('--my', `${event.clientY - bounds.top}px`)
}

export function useFeatureReveals() {
  const section = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!section.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.removeAttribute('data-pending')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -40px 0px' }
    )
    for (const element of section.current.querySelectorAll('.home-feature-reveal')) {
      element.setAttribute('data-pending', '')
      observer.observe(element)
    }
    return () => observer.disconnect()
  }, [])

  return section
}

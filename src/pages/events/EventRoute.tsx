import { Component, type ComponentType, type LazyExoticComponent, type ReactNode, Suspense } from 'react'

/** The event pages' paper colour, so a slow chunk shows a blank page instead of the site's dark background. */
const PAGE_BG = '#e4e4df'

/** Lazy event page: page-coloured while loading, and a reload button if the chunk fails on a weak network. */
export default function EventRoute({ page: Page }: { page: LazyExoticComponent<ComponentType> }) {
  return (
    <LoadBoundary>
      <Suspense fallback={<div className="min-h-dvh" style={{ background: PAGE_BG }} />}>
        <Page />
      </Suspense>
    </LoadBoundary>
  )
}

class LoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    // A rejected lazy import stays cached, so only a full reload can retry it.
    return (
      <div
        className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center text-[#151515]"
        style={{ background: PAGE_BG }}>
        <p className="text-base font-semibold">页面没有加载完整，可能是网络不太稳定</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-12 rounded-xl bg-[#121211] px-6 text-base font-semibold text-[#ffd400] active:bg-black">
          重新加载
        </button>
      </div>
    )
  }
}

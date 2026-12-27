import { Component, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

function Recovery({ demo }: { demo: boolean }) {
  const { t } = useTranslation()
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-4 p-5 text-center',
        demo ? 'h-full' : 'min-h-dvh bg-background text-foreground'
      )}>
      <p>{t(demo ? 'load_error.demo' : 'load_error.page')}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="cursor-pointer rounded-full border border-current px-5 py-2 hover:opacity-80">
        {t('load_error.reload')}
      </button>
    </div>
  )
}

interface Props {
  children: ReactNode
  demo?: boolean
  resetKey?: string
}

export default class LoadBoundary extends Component<Props> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false })
  }

  render() {
    return this.state.failed ? <Recovery demo={!!this.props.demo} /> : this.props.children
  }
}

import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { BRAND } from '../config/brand.ts'
import { primaryButtonClass, secondaryButtonClass } from './ui.ts'

interface Props {
  children: ReactNode
}

interface State {
  failed: boolean
}

/** Last line of defence: a render crash shows a way out instead of a blank screen. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('Render failed', error, info.componentStack)
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children

    return (
      <div
        role="alert"
        className="mx-auto max-w-xl space-y-4 rounded-2xl border border-danger-line bg-danger-surface p-6 text-ink shadow-soft"
      >
        <h1 className="font-display text-2xl tracking-tight">Something went wrong on this screen.</h1>
        <p className="text-sm text-ink-muted">
          Nothing was uploaded anywhere — the crash happened in this tab. Reload to keep going, or
          start again from the home page.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
          <a
            href="#/"
            className={secondaryButtonClass}
            onClick={() => this.setState({ failed: false })}
          >
            Go home
          </a>
        </div>
        <p className="text-xs text-ink-soft">{BRAND.privacyNote}</p>
      </div>
    )
  }
}

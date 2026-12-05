import { Component, type ErrorInfo, type ReactNode } from 'react';
import { EVENT_NAME } from '@/src/config';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--zh-bg)] text-[var(--zh-text)] flex items-center justify-center px-6">
          <div className="max-w-lg w-full border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-8">
            <p className="font-mono text-xs tracking-widest text-[var(--zh-accent-bright)]">
              {EVENT_NAME.toUpperCase()} · APPLICATION NOTICE
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold">
              Something went wrong while loading this view.
            </h1>
            <p className="mt-3 text-sm text-[var(--zh-text-muted)] leading-relaxed">
              Please reload the page or return to the homepage. If the issue persists, check your
              network connection and sign-in status.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="zh-btn-primary px-5 py-2.5 text-xs font-semibold"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="border border-[var(--zh-hairline)] px-5 py-2.5 text-xs font-medium text-[var(--zh-text)] hover:border-[var(--zh-accent-bright)]"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

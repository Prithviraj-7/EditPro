import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('EditPro render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#050507] px-6 text-center text-[#F8FAFC]">
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Something went wrong
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#94A3B8]">
            An unexpected display error occurred. Reloading the page usually resolves it right away.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#7C3AED] cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

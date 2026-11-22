import React, { useState } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
    this.setState({ error, errorInfo })
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-neutral-50">
          <div className="max-w-md w-full card p-8 text-center animate-fade-in">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mx-auto mb-6">
              <AlertTriangle className="h-8 w-8 text-red-600" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-neutral-900 mb-3">Something went wrong</h2>
            <p className="text-neutral-600 mb-6">
              An unexpected error occurred while loading the application.
            </p>

            {this.state.error && (
              <details className="mb-6 text-left bg-neutral-100 rounded-lg p-4 max-h-64 overflow-auto">
                <summary className="cursor-pointer font-mono text-sm text-neutral-700 mb-2">
                  View error details (for debugging)
                </summary>
                <pre className="font-mono text-xs text-red-800 whitespace-pre-wrap break-all">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack && `\n\n${this.state.errorInfo.componentStack}`}
                </pre>
              </details>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleRetry}
                className="btn-primary flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try Again
              </button>
              <a
                href="/"
                className="btn-secondary flex items-center gap-2"
              >
                Go Home
              </a>
            </div>

            <p className="mt-6 text-xs text-neutral-500">
              If this persists, please{' '}
              <a href="mailto:flust786@gmail.com" className="text-primary-700 hover:underline">
                contact support
              </a>
              {' '}with the error details above.
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
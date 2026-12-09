import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('[ErrorBoundary] Render error caught:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const message = this.state.error?.message || 'Something went wrong while rendering.';
      return (
        <div
          className="min-h-[100dvh] flex items-center justify-center px-4"
          style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
        >
          <div className="max-w-lg w-full ds-card rounded-2xl p-8 text-center">
            <div className="ds-eyebrow mb-2" style={{ color: 'var(--danger)' }}>
              Application Error
            </div>
            <h1 className="font-display text-xl font-bold mb-2">Something went wrong</h1>
            <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
              {message}
            </p>
            {process.env.NODE_ENV !== 'production' && this.state.errorInfo && (
              <pre
                className="text-left text-xs rounded-lg p-3 mb-5 overflow-x-auto whitespace-pre-wrap border"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-secondary)',
                }}
              >
                {this.state.error?.stack}
              </pre>
            )}
            <div className="flex gap-3 justify-center">
              <button onClick={this.handleReload} className="btn-primary text-xs">
                Reload
              </button>
              <button
                onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                className="btn-secondary text-xs"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

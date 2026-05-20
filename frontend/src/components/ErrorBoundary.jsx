import React from 'react';

export default class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '2rem',
          fontFamily: 'system-ui, sans-serif',
          maxWidth: 600,
          margin: '2rem auto',
          background: '#fff',
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ color: '#c53030', marginBottom: '1rem' }}>Something went wrong</h2>
          <p style={{ color: '#4a5568', marginBottom: '1rem' }}>
            The app crashed. Try refreshing the page. If the issue persists, clear your browser cache or try in a different browser.
          </p>
          <details style={{ fontSize: '0.85rem', color: '#718096' }}>
            <summary style={{ cursor: 'pointer' }}>Error details</summary>
            <pre style={{ marginTop: '0.5rem', overflow: 'auto', padding: '1rem', background: '#f7fafc', borderRadius: 8 }}>
              {this.state.error?.message || String(this.state.error)}
            </pre>
          </details>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              background: '#1a237e',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Refresh page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

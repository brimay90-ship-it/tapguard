import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  // Clear the error when the user switches tabs, so one broken screen
  // doesn't lock them out of the rest of the app.
  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.name !== this.props.name) {
      this.setState({ hasError: false, error: null });
    }
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error in " + (this.props.name || "Component") + ":", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          height: '100%', 
          width: '100%',
          background: '#080808', 
          color: '#fff', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          padding: 40, 
          textAlign: 'center',
          fontFamily: "'Space Grotesk', sans-serif"
        }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>⚠️</div>
          <h1 style={{ 
            color: '#FF3B5C', 
            marginBottom: 16, 
            fontFamily: "'Barlow Condensed', sans-serif", 
            fontWeight: 900, 
            letterSpacing: 2 
          }}>
            COMPONENTS FAILED
          </h1>
          <p style={{ opacity: 0.7, marginBottom: 24, fontSize: 14 }}>
            An unexpected error occurred in {this.props.name || 'a critical component'}.
          </p>
          <div style={{ 
            background: '#111', 
            padding: 16, 
            borderRadius: 12, 
            fontSize: 11, 
            maxWidth: '100%', 
            overflow: 'auto', 
            marginBottom: 32,
            border: '1px solid #222',
            color: '#FF3B5C',
            textAlign: 'left'
          }}>
            <code style={{ whiteSpace: 'pre-wrap' }}>{this.state.error?.message}</code>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            style={{ 
              background: '#0BF571', 
              color: '#000', 
              border: 'none', 
              padding: '14px 28px', 
              borderRadius: 12, 
              fontWeight: 900, 
              cursor: 'pointer',
              letterSpacing: 1,
              textTransform: 'uppercase'
            }}
          >
            REBOOT SYSTEM
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

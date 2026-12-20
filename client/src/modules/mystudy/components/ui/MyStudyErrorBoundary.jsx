import React from 'react';
import { RefreshCw } from 'lucide-react';

/**
 * Route-level Error Boundary for /mystudy so any runtime or lazy-chunk
 * error renders a friendly recovery card instead of a blank screen.
 */
export class MyStudyErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Something went wrong while loading this view.',
    };
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
    if (this.props.onRetry) {
      this.props.onRetry();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="ms-scope flex items-center justify-center min-h-[60vh] p-6">
          <div
            className="max-w-md w-full rounded-[24px] p-8 text-center space-y-4"
            style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-md)' }}
          >
            <h2 className="text-[22px] font-bold" style={{ color: 'var(--text)' }}>
              Could not load this page
            </h2>
            <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-full text-[14px] font-semibold cursor-pointer"
              style={{ background: 'var(--blue)', color: '#fff' }}
            >
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default MyStudyErrorBoundary;

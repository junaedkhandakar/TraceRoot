import React from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'An unexpected error occurred.' };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto mt-16 max-w-lg p-6">
          <Alert variant="error" title="Something went wrong">
            <p className="mb-3">{this.state.errorMessage}</p>
            <Button
              size="sm"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.href = '/dashboard';
              }}
            >
              Return to Dashboard
            </Button>
          </Alert>
        </div>
      );
    }
    return this.props.children;
  }
}

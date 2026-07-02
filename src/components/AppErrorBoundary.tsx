import { Component, type ErrorInfo, type ReactNode } from 'react';
import { recordClientDiagnostic } from '../observability/clientDiagnostics';
import FieldStatusScreen from './FieldStatusScreen';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  error: Error | null;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    recordClientDiagnostic('error', error.message, {
      name: error.name,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });
  }

  render() {
    if (this.state.error) {
      return (
        <FieldStatusScreen
          title="FIELD INTERRUPTED"
          message="The diagnostic trace has been sent"
          tone="error"
        />
      );
    }

    return this.props.children;
  }
}

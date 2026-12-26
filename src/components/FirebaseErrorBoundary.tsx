import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
  isQuotaError: boolean;
}

function parseErrorMessage(error: Error): { message: string; isQuotaError: boolean } {
  const raw = error.message || '';
  const isQuotaError = raw.toLowerCase().includes('quota exceeded');
  try {
    const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string | null };
    if (parsed && typeof parsed.error === 'string') {
      const target = parsed.path ? ` (${parsed.operationType || 'op'}: ${parsed.path})` : '';
      return { message: `${parsed.error}${target}`, isQuotaError };
    }
  } catch {
    // plain error string
  }
  return { message: raw || 'Unexpected error occurred.', isQuotaError };
}

export class FirebaseErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '', isQuotaError: false };

  static getDerivedStateFromError(error: Error): State {
    const { message, isQuotaError } = parseErrorMessage(error);
    return { hasError: true, message, isQuotaError };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FirebaseErrorBoundary caught error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '', isQuotaError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-[40vh] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-[#FDA29B] rounded-xl p-6 space-y-4 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B42318] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#101828]">
                {this.state.isQuotaError
                  ? 'Firestore daily quota reached'
                  : 'Database operation interrupted'}
              </h2>
              <p className="text-xs text-[#475467] break-words">{this.state.message}</p>
              {this.state.isQuotaError && (
                <p className="text-[11px] text-[#667085]">
                  Free-tier daily quota resets at midnight Pacific.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }
}

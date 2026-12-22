import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Đã xảy ra sự cố hiển thị giao diện.' };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled cleanly in UI without leaking sensitive details
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#FFF4E5] border border-[#FDB022] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6 text-[#B54708]" />
          </div>
          <h1 className="text-xl font-bold text-[#101828]">Trang này tạm thời gặp sự cố</h1>
          <p className="text-sm text-[#475467]">
            {this.state.errorMessage}. Dữ liệu DEMO lưu trên trình duyệt của bạn vẫn được bảo toàn.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md inline-flex items-center gap-2 hover:bg-[#104BC4] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Quay về trang chủ BIZBOX
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

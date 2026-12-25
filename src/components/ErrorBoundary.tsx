import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { Locale } from '../data/types';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

const ERROR_COPY: Record<Locale, { title: string; fallback: string; note: string; backHome: string }> = {
  vi: {
    title: 'Trang này tạm thời gặp sự cố',
    fallback: 'Đã xảy ra sự cố hiển thị giao diện.',
    note: 'Dữ liệu trải nghiệm lưu trên trình duyệt của bạn vẫn được bảo toàn.',
    backHome: 'Quay về trang chủ BIZBOX',
  },
  en: {
    title: 'This page encountered an error',
    fallback: 'A rendering error occurred.',
    note: 'Your local demonstration data saved in the browser remains safe.',
    backHome: 'Back to BIZBOX Home',
  },
  zh: {
    title: '页面暂时出现异常',
    fallback: '界面渲染发生错误。',
    note: '保存在浏览器中的演示数据依然安全。',
    backHome: '返回 BIZBOX 首页',
  },
  ja: {
    title: 'ページの表示中に問題が発生しました',
    fallback: '画面表示でエラーが発生しました。',
    note: 'ブラウザーに保存されたデモデータは保持されています。',
    backHome: 'BIZBOX ホームへ戻る',
  },
  ko: {
    title: '페이지를 표시하는 중 문제가 발생했습니다',
    fallback: '화면 렌더링 중 오류가 발생했습니다.',
    note: '브라우저에 저장된 체험 데이터는 안전하게 유지됩니다.',
    backHome: 'BIZBOX 홈으로 돌아가기',
  },
};

function detectLocale(): Locale {
  if (typeof document === 'undefined') return 'vi';
  const lang = (document.documentElement.lang || 'vi').slice(0, 2);
  if (lang === 'en' || lang === 'zh' || lang === 'ja' || lang === 'ko') return lang;
  return 'vi';
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const loc = detectLocale();
    return { hasError: true, errorMessage: error?.message || ERROR_COPY[loc].fallback };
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
      const c = ERROR_COPY[detectLocale()];
      return (
        <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#FFF4E5] border border-[#FDB022] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6 text-[#B54708]" />
          </div>
          <h1 className="text-xl font-bold text-[#101828]">{c.title}</h1>
          <p className="text-sm text-[#475467]">
            {this.state.errorMessage}. {c.note}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md inline-flex items-center gap-2 hover:bg-[#104BC4] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {c.backHome}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

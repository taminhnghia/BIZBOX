import type { ReactNode } from 'react';
import { Lock, LogIn, ShieldAlert, UserPlus } from 'lucide-react';
import { useAuth, type WorkspaceKey } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { isDemoMode } from '../lib/runtimeMode';
import { sanitizeReturnToPath } from '../lib/commercialMembership';
import type { Locale } from '../data/types';

const GUARD_COPY: Record<
  Locale,
  {
    loading: string;
    authTitle: string;
    authDesc: string;
    signIn: string;
    register: string;
    deniedTitle: string;
    deniedDesc: string;
    backHome: string;
  }
> = {
  vi: {
    loading: 'Đang kiểm tra phiên đăng nhập...',
    authTitle: 'Vui lòng đăng nhập để tiếp tục',
    authDesc: 'Khu vực làm việc này yêu cầu tài khoản xác thực thực tế qua Supabase Auth.',
    signIn: 'Đăng nhập',
    register: 'Đăng ký',
    deniedTitle: 'Không có quyền truy cập (403)',
    deniedDesc: 'Tài khoản hoặc tư cách thành viên doanh nghiệp hiện tại chưa được cấp quyền cho không gian này.',
    backHome: 'Quay về trang chủ',
  },
  en: {
    loading: 'Verifying session...',
    authTitle: 'Please sign in to continue',
    authDesc: 'This workspace requires an authenticated account verified via Supabase Auth.',
    signIn: 'Sign in',
    register: 'Register',
    deniedTitle: 'Access denied (403)',
    deniedDesc: 'Your account or active organization membership does not have permission to access this workspace.',
    backHome: 'Back to home',
  },
  zh: {
    loading: '正在验证登录会话...',
    authTitle: '请登录后继续',
    authDesc: '此工作空间需要通过 Supabase Auth 验证的真实账户。',
    signIn: '登录',
    register: '注册',
    deniedTitle: '无权限访问 (403)',
    deniedDesc: '当前账户或有效企业成员身份无权访问该工作空间。',
    backHome: '返回首页',
  },
  ja: {
    loading: 'セッションを確認しています...',
    authTitle: '続行するにはログインしてください',
    authDesc: 'このワークスペースには Supabase Auth で認証されたアカウントが必要です。',
    signIn: 'ログイン',
    register: '新規登録',
    deniedTitle: 'アクセス権限がありません (403)',
    deniedDesc: '現在のアカウントまたは有効な組織メンバーシップには、このワークスペースへのアクセス権がありません。',
    backHome: 'ホームへ戻る',
  },
  ko: {
    loading: '세션을 확인하는 중...',
    authTitle: '계속하려면 로그인해 주세요',
    authDesc: '이 워크스페이스는 Supabase Auth로 인증된 실제 계정이 필요합니다.',
    signIn: '로그인',
    register: '회원가입',
    deniedTitle: '접근 권한 없음 (403)',
    deniedDesc: '현재 계정 또는 활성 조직 멤버십에는 이 워크스페이스에 대한 접근 권한이 없습니다.',
    backHome: '홈으로 돌아가기',
  },
};

export function ProtectedRoute({
  workspace,
  children,
}: {
  workspace: WorkspaceKey;
  children: ReactNode;
}) {
  const { loading, isAuthenticated, canAccessWorkspace } = useAuth();
  const { locale, navigate } = useApp();
  const tx = GUARD_COPY[locale] ?? GUARD_COPY.vi;

  // Keep sandbox browsing functional strictly in DEMO_MODE
  if (isDemoMode()) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm text-[#475467]">
        {tx.loading}
      </div>
    );
  }

  if (!isAuthenticated) {
    const safeReturnTo =
      typeof window !== 'undefined'
        ? sanitizeReturnToPath(`${window.location.pathname}${window.location.search || ''}`)
        : '/';
    const returnQuery = safeReturnTo && safeReturnTo !== '/' ? `?returnTo=${encodeURIComponent(safeReturnTo)}` : '';
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-8 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#EFF4FF] text-[#155EEF] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold text-[#101828]">{tx.authTitle}</h1>
          <p className="text-xs text-[#475467] leading-relaxed">{tx.authDesc}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/login${returnQuery}`)}
              className="h-10 px-4 text-xs font-semibold border border-[#D0D5DD] rounded-md text-[#101828] hover:bg-[#F5F7FA] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              {tx.signIn}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/register${returnQuery}`)}
              className="h-10 px-4 text-xs font-semibold bg-[#155EEF] text-white rounded-md hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {tx.register}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!canAccessWorkspace(workspace)) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-[#FECACA] rounded-xl p-8 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FEF2F2] text-[#B42318] flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold text-[#101828]">{tx.deniedTitle}</h1>
          <p className="text-xs text-[#475467] leading-relaxed">{tx.deniedDesc}</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-10 px-5 text-xs font-semibold bg-[#101828] text-white rounded-md hover:bg-[#1D2939] cursor-pointer"
          >
            {tx.backHome}
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

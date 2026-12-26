import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Lock, LogIn, LogOut, Mail, Plus, RefreshCw, ShieldCheck, Trash2, User, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useFirebase } from '../context/FirebaseContext';
import type { Locale } from '../data/types';
import {
  buildSupabaseGoogleOAuthUrl,
  getLocalClientSupabaseConfig,
} from '../lib/supabaseClient';

export type AuthPortalMode = 'login' | 'register' | 'forgot' | 'callback';

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    loginTitle: string;
    registerTitle: string;
    forgotTitle: string;
    callbackTitle: string;
    subtitle: string;
    email: string;
    password: string;
    fullName: string;
    individualLabel: string;
    businessLabel: string;
    orgNameLabel: string;
    taxCodeLabel: string;
    signInBtn: string;
    signUpBtn: string;
    resetBtn: string;
    signOutBtn: string;
    googleBtn: string;
    switchLogin: string;
    switchRegister: string;
    switchForgot: string;
    demoNote: string;
    mfaNote: string;
    notConfigured: string;
    browserKeysNote: string;
    callbackNote: string;
    callbackOk: string;
    callbackError: string;
    resetSent: string;
    signUpSent: string;
    signedIn: string;
    signedOut: string;
    activeSession: string;
    modeLabel: string;
    roleGuardNote: string;
    backHome: string;
    emailVerified: string;
    emailUnverified: string;
    resendBtn: string;
    resendSent: string;
    newPasswordLabel: string;
    updatePasswordBtn: string;
    passwordUpdated: string;
    prodNote: string;
  }
> = {
  vi: {
    eyebrow: 'BIZBOX 360 · Tài khoản doanh nghiệp',
    loginTitle: 'Đăng nhập',
    registerTitle: 'Tạo tài khoản mới',
    forgotTitle: 'Khôi phục mật khẩu',
    callbackTitle: 'Đang xác nhận phiên đăng nhập',
    subtitle: 'Một tài khoản thống nhất cho mọi không gian làm việc doanh nghiệp và cá nhân.',
    email: 'Địa chỉ thư điện tử',
    password: 'Mật khẩu',
    fullName: 'Họ và tên',
    individualLabel: 'Cá nhân',
    businessLabel: 'Doanh nghiệp',
    orgNameLabel: 'Tên doanh nghiệp / tổ chức',
    taxCodeLabel: 'Mã số thuế (không bắt buộc)',
    signInBtn: 'Đăng nhập',
    signUpBtn: 'Đăng ký tài khoản',
    resetBtn: 'Gửi liên kết đặt lại',
    signOutBtn: 'Đăng xuất',
    googleBtn: 'Tiếp tục với Google',
    switchLogin: 'Đã có tài khoản? Đăng nhập',
    switchRegister: 'Chưa có tài khoản? Đăng ký',
    switchForgot: 'Quên mật khẩu?',
    demoNote: 'Môi trường trải nghiệm tách biệt hoàn toàn khỏi xác thực thực tế. Chuyển vai trò mẫu không cấp quyền quản trị thật.',
    mfaNote: 'Tài khoản quản trị tài chính và quản trị nền tảng yêu cầu xác thực đa yếu tố khi bật vận hành thực tế.',
    notConfigured: 'Dịch vụ xác thực đang chờ cấu hình khóa dự án. Bạn vẫn có thể khám phá chế độ trải nghiệm bình thường.',
    browserKeysNote: 'Máy chủ đã nhận cấu hình Supabase. Đảm bảo VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY cũng được khai báo khi bật đăng nhập trình duyệt.',
    callbackNote: 'Đang kiểm tra mã xác nhận từ nhà cung cấp xác thực...',
    callbackOk: 'Phiên đăng nhập đã được xác nhận thành công.',
    callbackError: 'Không thể hoàn tất phiên đăng nhập. Vui lòng thử lại.',
    resetSent: 'Nếu địa chỉ tồn tại, liên kết đặt lại mật khẩu đã được gửi.',
    signUpSent: 'Đăng ký thành công. Vui lòng kiểm tra thư điện tử để xác minh tài khoản.',
    signedIn: 'Đăng nhập thành công.',
    signedOut: 'Đã đăng xuất khỏi phiên hiện tại.',
    activeSession: 'Đang đăng nhập với tài khoản thực',
    modeLabel: 'Chế độ vận hành',
    roleGuardNote: 'Tài khoản mới không bao giờ tự động được cấp quyền quản trị nền tảng.',
    backHome: 'Quay về trang chủ',
    emailVerified: 'Đã xác minh email',
    emailUnverified: 'Chưa xác minh email',
    resendBtn: 'Gửi lại email xác minh',
    resendSent: 'Đã gửi lại liên kết xác minh tới email của bạn.',
    newPasswordLabel: 'Mật khẩu mới',
    updatePasswordBtn: 'Cập nhật mật khẩu',
    passwordUpdated: 'Đã cập nhật mật khẩu thành công.',
    prodNote: 'Hệ thống đang vận hành ở chế độ thực tế với xác thực Supabase Auth và chính sách bảo mật RLS.',
  },
  en: {
    eyebrow: 'BIZBOX 360 · Unified Account',
    loginTitle: 'Sign in',
    registerTitle: 'Create an account',
    forgotTitle: 'Reset password',
    callbackTitle: 'Completing sign-in session',
    subtitle: 'One unified account for every business and individual workspace.',
    email: 'Email address',
    password: 'Password',
    fullName: 'Full name',
    individualLabel: 'Individual',
    businessLabel: 'Business',
    orgNameLabel: 'Company / organization name',
    taxCodeLabel: 'Tax ID (optional)',
    signInBtn: 'Sign in',
    signUpBtn: 'Create account',
    resetBtn: 'Send reset link',
    signOutBtn: 'Sign out',
    googleBtn: 'Continue with Google',
    switchLogin: 'Already have an account? Sign in',
    switchRegister: 'New here? Create an account',
    switchForgot: 'Forgot password?',
    demoNote: 'Demo role switching is strictly separated from real authentication and never grants production admin access.',
    mfaNote: 'Finance and platform administrator accounts require multi-factor authentication in production.',
    notConfigured: 'Authentication service is awaiting project credentials. You can continue exploring demo mode.',
    browserKeysNote: 'Server Supabase configuration detected. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set for browser sign-in.',
    callbackNote: 'Verifying authentication callback response...',
    callbackOk: 'Sign-in session verified successfully.',
    callbackError: 'Could not complete sign-in session. Please try again.',
    resetSent: 'If the email exists, a password recovery link has been sent.',
    signUpSent: 'Account created. Please check your inbox to verify your email.',
    signedIn: 'Signed in successfully.',
    signedOut: 'Signed out successfully.',
    activeSession: 'Signed in with a verified account',
    modeLabel: 'Runtime mode',
    roleGuardNote: 'New registrations never self-assign platform administrator privileges.',
    backHome: 'Return to homepage',
    emailVerified: 'Email verified',
    emailUnverified: 'Email not verified',
    resendBtn: 'Resend verification email',
    resendSent: 'Verification email sent.',
    newPasswordLabel: 'New password',
    updatePasswordBtn: 'Update password',
    passwordUpdated: 'Password updated successfully.',
    prodNote: 'Running in production mode with Supabase Auth and database Row-Level Security.',
  },
  zh: {
    eyebrow: 'BIZBOX 360 · 统一账户',
    loginTitle: '登录',
    registerTitle: '创建新账户',
    forgotTitle: '找回密码',
    callbackTitle: '正在确认登录会话',
    subtitle: '一个统一账户，畅通所有企业与个人工作空间。',
    email: '电子邮箱',
    password: '密码',
    fullName: '姓名',
    individualLabel: '个人',
    businessLabel: '企业',
    orgNameLabel: '企业 / 组织名称',
    taxCodeLabel: '税号（选填）',
    signInBtn: '登录',
    signUpBtn: '注册账户',
    resetBtn: '发送重置链接',
    signOutBtn: '退出登录',
    googleBtn: '使用 Google 继续',
    switchLogin: '已有账户？登录',
    switchRegister: '没有账户？立即注册',
    switchForgot: '忘记密码？',
    demoNote: '演示角色切换与真实身份验证严格分离，绝不会授予生产管理权限。',
    mfaNote: '财务与平台管理员账户在生产环境中必须启用多因素认证。',
    notConfigured: '身份验证服务正在等待项目密钥配置，您可继续浏览演示模式。',
    browserKeysNote: '已检测到服务端 Supabase 配置。启用浏览器登录前请确保已配置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY。',
    callbackNote: '正在校验身份认证回调信息...',
    callbackOk: '登录会话验证成功。',
    callbackError: '无法完成登录会话，请重试。',
    resetSent: '如邮箱存在，重置链接已发送。',
    signUpSent: '注册成功，请查收邮箱完成验证。',
    signedIn: '登录成功。',
    signedOut: '已退出当前会话。',
    activeSession: '已通过真实账户登录',
    modeLabel: '运行模式',
    roleGuardNote: '新注册账户绝不会自动获得平台管理员权限。',
    backHome: '返回首页',
    emailVerified: '邮箱已验证',
    emailUnverified: '邮箱未验证',
    resendBtn: '重新发送验证邮件',
    resendSent: '验证邮件已重新发送。',
    newPasswordLabel: '新密码',
    updatePasswordBtn: '更新密码',
    passwordUpdated: '密码已成功更新。',
    prodNote: '系统当前运行于生产模式，启用 Supabase Auth 与数据库行级安全策略。',
  },
  ja: {
    eyebrow: 'BIZBOX 360 · 統合アカウント',
    loginTitle: 'ログイン',
    registerTitle: '新規アカウント作成',
    forgotTitle: 'パスワード再設定',
    callbackTitle: 'ログインセッションを確認中',
    subtitle: '1つの統合アカウントですべての法人・個人ワークスペースにアクセスできます。',
    email: 'メールアドレス',
    password: 'パスワード',
    fullName: '氏名',
    individualLabel: '個人',
    businessLabel: '法人',
    orgNameLabel: '法人・組織名',
    taxCodeLabel: '税務番号（任意）',
    signInBtn: 'ログイン',
    signUpBtn: 'アカウントを作成',
    resetBtn: '再設定リンクを送信',
    signOutBtn: 'ログアウト',
    googleBtn: 'Googleで続行',
    switchLogin: 'アカウントをお持ちの方はログイン',
    switchRegister: '新規登録はこちら',
    switchForgot: 'パスワードをお忘れですか？',
    demoNote: 'デモの役割切替は実認証と厳密に分離されており、本番管理権限は付与されません。',
    mfaNote: '財務・プラットフォーム管理者アカウントは本番環境で多要素認証が必須です。',
    notConfigured: '認証サービスは接続キーの設定待ちです。デモモードは引き続きご利用いただけます。',
    browserKeysNote: 'サーバー側のSupabase設定を検出しました。ブラウザログインにはVITE_SUPABASE_URLとVITE_SUPABASE_ANON_KEYも必要です。',
    callbackNote: '認証コールバックを確認しています...',
    callbackOk: 'ログインセッションの確認が完了しました。',
    callbackError: 'ログインセッションを完了できませんでした。',
    resetSent: '該当アドレスが存在する場合、再設定リンクを送信しました。',
    signUpSent: '登録が完了しました。確認メールをご確認ください。',
    signedIn: 'ログインしました。',
    signedOut: 'ログアウトしました。',
    activeSession: '実アカウントでログイン中',
    modeLabel: '稼働モード',
    roleGuardNote: '新規登録ではプラットフォーム管理者権限は付与されません。',
    backHome: 'ホームへ戻る',
    emailVerified: 'メール認証済み',
    emailUnverified: 'メール未認証',
    resendBtn: '確認メールを再送信',
    resendSent: '確認メールを再送信しました。',
    newPasswordLabel: '新しいパスワード',
    updatePasswordBtn: 'パスワードを更新',
    passwordUpdated: 'パスワードを更新しました。',
    prodNote: 'Supabase Auth と RLS による本番モードで稼働中です。',
  },
  ko: {
    eyebrow: 'BIZBOX 360 · 통합 계정',
    loginTitle: '로그인',
    registerTitle: '새 계정 만들기',
    forgotTitle: '비밀번호 재설정',
    callbackTitle: '로그인 세션 확인 중',
    subtitle: '하나의 통합 계정으로 모든 기업 및 개인 워크스페이스를 이용하세요.',
    email: '이메일 주소',
    password: '비밀번호',
    fullName: '이름',
    individualLabel: '개인',
    businessLabel: '기업',
    orgNameLabel: '기업 / 조직명',
    taxCodeLabel: '사업자등록번호 (선택)',
    signInBtn: '로그인',
    signUpBtn: '계정 만들기',
    resetBtn: '재설정 링크 보내기',
    signOutBtn: '로그아웃',
    googleBtn: 'Google로 계속하기',
    switchLogin: '이미 계정이 있으신가요? 로그인',
    switchRegister: '계정이 없으신가요? 회원가입',
    switchForgot: '비밀번호를 잊으셨나요?',
    demoNote: '체험 역할 전환은 실제 인증과 완전히 분리되어 있으며 운영 관리자 권한을 부여하지 않습니다.',
    mfaNote: '재무 및 플랫폼 관리자 계정은 운영 환경에서 다중 인증이 필수입니다.',
    notConfigured: '인증 서비스는 프로젝트 키 설정 대기 중입니다. 체험 모드는 계속 이용하실 수 있습니다.',
    browserKeysNote: '서버 Supabase 설정이 감지되었습니다. 브라우저 로그인을 위해 VITE_SUPABASE_URL 및 VITE_SUPABASE_ANON_KEY를 설정해 주세요.',
    callbackNote: '인증 콜백을 확인하고 있습니다...',
    callbackOk: '로그인 세션이 확인되었습니다.',
    callbackError: '로그인 세션을 완료하지 못했습니다. 다시 시도해 주세요.',
    resetSent: '등록된 이메일인 경우 재설정 링크가 발송되었습니다.',
    signUpSent: '가입이 완료되었습니다. 이메일 인증을 진행해 주세요.',
    signedIn: '로그인되었습니다.',
    signedOut: '로그아웃되었습니다.',
    activeSession: '실제 계정으로 로그인됨',
    modeLabel: '실행 모드',
    roleGuardNote: '신규 가입 계정에 플랫폼 관리자 권한이 자동으로 부여되지 않습니다.',
    backHome: '홈으로 돌아가기',
    emailVerified: '이메일 인증 완료',
    emailUnverified: '이메일 미인증',
    resendBtn: '인증 메일 재발송',
    resendSent: '인증 메일을 다시 보냈습니다.',
    newPasswordLabel: '새 비밀번호',
    updatePasswordBtn: '비밀번호 변경',
    passwordUpdated: '비밀번호가 성공적으로 변경되었습니다.',
    prodNote: 'Supabase Auth 및 RLS 보안 정책이 적용된 운영 모드입니다.',
  },
};

export function AuthPortalView({ initialMode = 'login' }: { initialMode?: AuthPortalMode }) {
  const { locale, navigate, toast } = useApp();
  const auth = useAuth();
  const firebase = useFirebase();
  const tx = COPY[locale];
  const [accountType, setAccountType] = useState<'individual' | 'business'>('individual');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [googleBusy, setGoogleBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [isRecoveryCallback, setIsRecoveryCallback] = useState(false);
  const [callbackStatus, setCallbackStatus] = useState<'pending' | 'ok' | 'error'>('pending');
  const [callbackDetail, setCallbackDetail] = useState<string>('');
  const localCfg = getLocalClientSupabaseConfig();
  const config = auth.authConfig;

  useEffect(() => {
    if (initialMode !== 'callback') return;
    const hash = window.location.hash.replace(/^#/, '');
    const hashParams = new URLSearchParams(hash);
    const searchParams = new URLSearchParams(window.location.search);
    const errorDesc = hashParams.get('error_description') || searchParams.get('error_description');
    const cbType = hashParams.get('type') || searchParams.get('type');
    if (errorDesc) {
      setCallbackStatus('error');
      setCallbackDetail(errorDesc);
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token') || undefined;
    const expiresIn = Number(hashParams.get('expires_in') || 3600);
    if (accessToken) {
      window.history.replaceState({}, document.title, window.location.pathname);
      if (cbType === 'recovery') setIsRecoveryCallback(true);
      void auth.completeOAuthCallback(accessToken, refreshToken, expiresIn).then((res) => {
        if (res.ok) {
          setCallbackStatus('ok');
          setCallbackDetail(res.email || '');
        } else {
          setCallbackStatus('error');
          setCallbackDetail(tx.callbackError);
        }
      });
      return;
    }
    setCallbackStatus('error');
    setCallbackDetail(tx.callbackNote);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.supabaseConfigured || !localCfg.configured) {
      toast(auth.supabaseConfigured && !localCfg.configured ? tx.browserKeysNote : tx.notConfigured, 'info');
      return;
    }
    setSubmitting(true);
    try {
      if (initialMode === 'login') {
        const res = await auth.signIn(email, password);
        if (!res.ok) {
          toast(res.message || tx.notConfigured, 'warning');
        } else {
          toast(tx.signedIn, 'success');
          navigate('/account');
        }
      } else if (initialMode === 'register') {
        const res = await auth.signUp({
          email,
          password,
          fullName,
          locale,
          accountType,
          organizationName: accountType === 'business' ? organizationName : undefined,
          taxCode: accountType === 'business' ? taxCode : undefined,
        });
        if (!res.ok) toast(res.message || tx.notConfigured, 'warning');
        else toast(tx.signUpSent, 'success');
      } else if (initialMode === 'forgot') {
        const res = await auth.resetPassword(email);
        if (!res.ok) toast(res.message || tx.notConfigured, 'warning');
        else toast(tx.resetSent, 'success');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) return;
    setSubmitting(true);
    try {
      const res = await auth.updatePassword(newPassword);
      if (!res.ok) toast(res.message || tx.callbackError, 'warning');
      else {
        toast(tx.passwordUpdated, 'success');
        setNewPassword('');
        setIsRecoveryCallback(false);
        navigate('/account');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const res = await auth.resendVerification();
      if (!res.ok) toast(res.message || tx.notConfigured, 'warning');
      else toast(tx.resendSent, 'success');
    } finally {
      setResending(false);
    }
  };

  const handleSignOut = async () => {
    await auth.signOut();
    toast(tx.signedOut, 'info');
    navigate('/');
  };

  const handleGoogleFirebase = async () => {
    setGoogleBusy(true);
    try {
      const res = await firebase.signInWithGoogle();
      if (res.ok) {
        toast(tx.signedIn, 'success');
      } else {
        toast(res.message || tx.callbackError, 'warning');
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleGoogleSupabase = () => {
    const url = buildSupabaseGoogleOAuthUrl(`${window.location.origin}/auth/callback`);
    if (!url || !config?.googleOAuthEnabled) {
      toast(tx.notConfigured, 'info');
      return;
    }
    window.location.assign(url);
  };

  const handleAddQuickTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const ok = await firebase.addTask(newTaskTitle.trim());
    if (ok) setNewTaskTitle('');
  };

  const title =
    initialMode === 'register'
      ? tx.registerTitle
      : initialMode === 'forgot'
      ? tx.forgotTitle
      : initialMode === 'callback'
      ? tx.callbackTitle
      : tx.loginTitle;

  return (
    <div className="max-w-[520px] mx-auto px-4 py-12 space-y-6">
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="space-y-1.5 text-center">
          <p className="text-xs font-semibold text-[#155EEF]">{tx.eyebrow}</p>
          <h1 className="text-2xl font-bold text-[#101828]">{title}</h1>
          <p className="text-xs text-[#475467]">{tx.subtitle}</p>
          {config && (
            <p className="text-[11px] font-medium text-[#344054] pt-1">
              {tx.modeLabel}: <span className="font-mono font-semibold text-[#155EEF]">{config.mode}</span>
            </p>
          )}
        </div>

        {auth.isAuthenticated && (
          <div className="p-3 bg-[#ECFDF3] border border-[#ABEFC6] rounded-lg text-xs text-[#067647] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold">{tx.activeSession}</p>
                <p className="truncate">{auth.displayName || auth.user?.email}</p>
                <p className="inline-flex items-center gap-1 text-[11px] mt-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  {auth.isEmailVerified ? tx.emailVerified : tx.emailUnverified}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="h-8 px-3 bg-white border border-[#067647]/30 rounded text-xs font-medium text-[#067647] inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                {tx.signOutBtn}
              </button>
            </div>
            {!auth.isEmailVerified && (
              <button
                type="button"
                disabled={resending}
                onClick={() => void handleResendVerification()}
                className="h-7 px-2.5 bg-white border border-[#067647]/40 rounded text-[11px] font-medium text-[#067647] inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className="w-3 h-3" />
                {tx.resendBtn}
              </button>
            )}
          </div>
        )}

        {firebase.isFirebaseSignedIn && firebase.user && (
          <div className="p-3.5 bg-[#EFF8FF] border border-[#B2DDFF] rounded-lg text-xs text-[#175CD3] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {firebase.user.photoURL ? (
                  <img
                    src={firebase.user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full border border-[#B2DDFF] shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#155EEF] text-white flex items-center justify-center font-semibold shrink-0">
                    {(firebase.user.displayName || firebase.user.email || 'G').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold truncate">{firebase.profile?.displayName || firebase.user.displayName || firebase.user.email}</p>
                  <p className="text-[11px] truncate">{firebase.user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void firebase.signOut().then(() => toast(tx.signedOut, 'info'))}
                className="h-8 px-3 bg-white border border-[#175CD3]/30 rounded text-xs font-medium text-[#175CD3] inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                {tx.signOutBtn}
              </button>
            </div>
            <div className="pt-2 border-t border-[#B2DDFF]/70 space-y-2">
              <form onSubmit={handleAddQuickTask} className="flex gap-1.5">
                <input
                  type="text"
                  maxLength={160}
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Firestore task..."
                  className="flex-1 h-8 px-2.5 bg-white border border-[#B2DDFF] rounded text-[#101828] text-xs"
                />
                <button
                  type="submit"
                  className="h-8 px-2.5 bg-[#155EEF] text-white rounded inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
              {firebase.tasks.length > 0 && (
                <ul className="space-y-1 max-h-32 overflow-y-auto">
                  {firebase.tasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-center justify-between gap-2 bg-white border border-[#E4E7EC] rounded px-2.5 py-1.5 text-[#101828]"
                    >
                      <button
                        type="button"
                        disabled={task.status === 'completed'}
                        onClick={() => void firebase.updateTaskStatus(task.id, task.status === 'todo' ? 'in_progress' : 'completed')}
                        className="flex items-center gap-1.5 min-w-0 text-left cursor-pointer disabled:cursor-default"
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            task.status === 'completed' ? 'text-[#067647]' : 'text-[#98A2B3]'
                          }`}
                        />
                        <span className={`truncate ${task.status === 'completed' ? 'line-through text-[#667085]' : ''}`}>
                          {task.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void firebase.deleteTask(task.id)}
                        className="text-[#667085] hover:text-[#B42318] cursor-pointer shrink-0"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {!auth.supabaseConfigured ? (
          <div className="p-3 bg-[#FFF4E5] border border-[#FEDF89] rounded-lg text-xs text-[#B54708] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{tx.notConfigured}</span>
          </div>
        ) : !localCfg.configured ? (
          <div className="p-3 bg-[#EFF8FF] border border-[#B2DDFF] rounded-lg text-xs text-[#175CD3] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{tx.browserKeysNote}</span>
          </div>
        ) : null}

        {initialMode === 'callback' ? (
          <div className="space-y-4 text-center text-xs text-[#475467]">
            <p className={callbackStatus === 'ok' ? 'text-[#067647] font-medium' : callbackStatus === 'error' ? 'text-[#B42318] font-medium' : ''}>
              {callbackStatus === 'ok' ? tx.callbackOk : callbackStatus === 'error' ? tx.callbackError : tx.callbackNote}
            </p>
            {callbackDetail && <p className="text-[11px] text-[#667085]">{callbackDetail}</p>}
            {callbackStatus === 'ok' && isRecoveryCallback ? (
              <form onSubmit={handleUpdatePassword} className="space-y-3 text-left pt-2">
                <label className="block space-y-1">
                  <span className="font-medium text-[#344054] inline-flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> {tx.newPasswordLabel}
                  </span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                  />
                </label>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-10 bg-[#155EEF] text-white font-semibold rounded-md cursor-pointer disabled:opacity-60"
                >
                  {tx.updatePasswordBtn}
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => navigate(callbackStatus === 'ok' ? '/account' : '/')}
                className="h-10 px-5 bg-[#155EEF] text-white font-semibold rounded-md cursor-pointer"
              >
                {tx.backHome}
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {initialMode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAccountType('individual')}
                    className={`h-9 px-3 rounded-md border font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      accountType === 'individual'
                        ? 'bg-[#155EEF] text-white border-[#155EEF]'
                        : 'bg-white text-[#344054] border-[#D0D5DD]'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    {tx.individualLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('business')}
                    className={`h-9 px-3 rounded-md border font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      accountType === 'business'
                        ? 'bg-[#155EEF] text-white border-[#155EEF]'
                        : 'bg-white text-[#344054] border-[#D0D5DD]'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    {tx.businessLabel}
                  </button>
                </div>
                <label className="block space-y-1">
                  <span className="font-medium text-[#344054]">{tx.fullName}</span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                  />
                </label>
                {accountType === 'business' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="font-medium text-[#344054]">{tx.orgNameLabel}</span>
                      <input
                        type="text"
                        required
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-medium text-[#344054]">{tx.taxCodeLabel}</span>
                      <input
                        type="text"
                        value={taxCode}
                        onChange={(e) => setTaxCode(e.target.value)}
                        className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                      />
                    </label>
                  </div>
                )}
              </>
            )}
            <label className="block space-y-1">
              <span className="font-medium text-[#344054] inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> {tx.email}
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
              />
            </label>
            {initialMode !== 'forgot' && (
              <label className="block space-y-1">
                <span className="font-medium text-[#344054] inline-flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> {tx.password}
                </span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 bg-[#155EEF] text-white font-semibold rounded-md inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {initialMode === 'register' ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              {initialMode === 'register' ? tx.signUpBtn : initialMode === 'forgot' ? tx.resetBtn : tx.signInBtn}
            </button>

            {initialMode !== 'forgot' && (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={googleBusy}
                  onClick={() => void handleGoogleFirebase()}
                  className="w-full h-10 border border-[#D0D5DD] bg-white text-[#101828] font-semibold rounded-md cursor-pointer hover:border-[#155EEF] inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.96H1.29v3.11A12 12 0 0 0 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.99-3.11z" />
                    <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l3.99 3.11c.95-2.85 3.6-4.97 6.72-4.97z" />
                  </svg>
                  {tx.googleBtn}
                </button>
                {config?.googleOAuthEnabled && (
                  <button
                    type="button"
                    onClick={handleGoogleSupabase}
                    className="w-full h-9 border border-[#E4E7EC] bg-[#F9FAFB] text-[#475467] font-medium rounded-md cursor-pointer hover:border-[#155EEF]"
                  >
                    {tx.googleBtn} (Supabase OAuth)
                  </button>
                )}
              </div>
            )}
          </form>
        )}

        <div className="pt-2 border-t border-[#E4E7EC] flex flex-wrap justify-between gap-2 text-xs text-[#155EEF]">
          {initialMode !== 'login' && (
            <button type="button" onClick={() => navigate('/login')} className="hover:underline cursor-pointer">
              {tx.switchLogin}
            </button>
          )}
          {initialMode !== 'register' && (
            <button type="button" onClick={() => navigate('/register')} className="hover:underline cursor-pointer">
              {tx.switchRegister}
            </button>
          )}
          {initialMode === 'login' && (
            <button type="button" onClick={() => navigate('/forgot-password')} className="hover:underline cursor-pointer">
              {tx.switchForgot}
            </button>
          )}
        </div>

        <div className="space-y-1.5 text-[11px] text-[#667085] bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-3">
          <p>{auth.mode === 'PRODUCTION_MODE' ? tx.prodNote : tx.demoNote}</p>
          <p>{tx.roleGuardNote}</p>
          <p>{tx.mfaNote}</p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Lock, LogIn, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Locale } from '../data/types';
import {
  buildSupabaseGoogleOAuthUrl,
  fetchServerAuthConfig,
  supabasePasswordReset,
  supabasePasswordSignIn,
  supabasePasswordSignUp,
  type ClientAuthConfig,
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
    signInBtn: string;
    signUpBtn: string;
    resetBtn: string;
    googleBtn: string;
    switchLogin: string;
    switchRegister: string;
    switchForgot: string;
    demoNote: string;
    mfaNote: string;
    notConfigured: string;
    callbackNote: string;
    resetSent: string;
    signUpSent: string;
    signedIn: string;
    backHome: string;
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
    signInBtn: 'Đăng nhập',
    signUpBtn: 'Đăng ký tài khoản',
    resetBtn: 'Gửi liên kết đặt lại',
    googleBtn: 'Tiếp tục với Google',
    switchLogin: 'Đã có tài khoản? Đăng nhập',
    switchRegister: 'Chưa có tài khoản? Đăng ký',
    switchForgot: 'Quên mật khẩu?',
    demoNote: 'Môi trường trải nghiệm tách biệt hoàn toàn khỏi xác thực thực tế. Chuyển vai trò mẫu không cấp quyền quản trị thật.',
    mfaNote: 'Tài khoản quản trị tài chính và quản trị nền tảng yêu cầu xác thực đa yếu tố khi bật vận hành thực tế.',
    notConfigured: 'Dịch vụ xác thực đang chờ cấu hình khóa dự án. Bạn vẫn có thể khám phá chế độ trải nghiệm bình thường.',
    callbackNote: 'Sau khi cấu hình nhà cung cấp xác thực, trang này sẽ hoàn tất phiên đăng nhập và chuyển về không gian làm việc.',
    resetSent: 'Nếu địa chỉ tồn tại, liên kết đặt lại mật khẩu đã được gửi.',
    signUpSent: 'Đăng ký thành công. Vui lòng kiểm tra thư điện tử để xác minh tài khoản.',
    signedIn: 'Đăng nhập thành công.',
    backHome: 'Quay về trang chủ',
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
    signInBtn: 'Sign in',
    signUpBtn: 'Create account',
    resetBtn: 'Send reset link',
    googleBtn: 'Continue with Google',
    switchLogin: 'Already have an account? Sign in',
    switchRegister: 'New here? Create an account',
    switchForgot: 'Forgot password?',
    demoNote: 'Demo role switching is strictly separated from real authentication and never grants production admin access.',
    mfaNote: 'Finance and platform administrator accounts require multi-factor authentication in production.',
    notConfigured: 'Authentication service is awaiting project credentials. You can continue exploring demo mode.',
    callbackNote: 'Once authentication credentials are configured, this route finishes OAuth callbacks and restores your workspace.',
    resetSent: 'If the email exists, a password recovery link has been sent.',
    signUpSent: 'Account created. Please check your inbox to verify your email.',
    signedIn: 'Signed in successfully.',
    backHome: 'Return to homepage',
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
    signInBtn: '登录',
    signUpBtn: '注册账户',
    resetBtn: '发送重置链接',
    googleBtn: '使用 Google 继续',
    switchLogin: '已有账户？登录',
    switchRegister: '没有账户？立即注册',
    switchForgot: '忘记密码？',
    demoNote: '演示角色切换与真实身份验证严格分离，绝不会授予生产管理权限。',
    mfaNote: '财务与平台管理员账户在生产环境中必须启用多因素认证。',
    notConfigured: '身份验证服务正在等待项目密钥配置，您可继续浏览演示模式。',
    callbackNote: '完成认证配置后，此页面将处理回调并返回工作空间。',
    resetSent: '如邮箱存在，重置链接已发送。',
    signUpSent: '注册成功，请查收邮箱完成验证。',
    signedIn: '登录成功。',
    backHome: '返回首页',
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
    signInBtn: 'ログイン',
    signUpBtn: 'アカウントを作成',
    resetBtn: '再設定リンクを送信',
    googleBtn: 'Googleで続行',
    switchLogin: 'アカウントをお持ちの方はログイン',
    switchRegister: '新規登録はこちら',
    switchForgot: 'パスワードをお忘れですか？',
    demoNote: 'デモの役割切替は実認証と厳密に分離されており、本番管理権限は付与されません。',
    mfaNote: '財務・プラットフォーム管理者アカウントは本番環境で多要素認証が必須です。',
    notConfigured: '認証サービスは接続キーの設定待ちです。デモモードは引き続きご利用いただけます。',
    callbackNote: '認証設定完了後、このページがコールバックを完了してワークスペースへ戻ります。',
    resetSent: '該当アドレスが存在する場合、再設定リンクを送信しました。',
    signUpSent: '登録が完了しました。確認メールをご確認ください。',
    signedIn: 'ログインしました。',
    backHome: 'ホームへ戻る',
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
    signInBtn: '로그인',
    signUpBtn: '계정 만들기',
    resetBtn: '재설정 링크 보내기',
    googleBtn: 'Google로 계속하기',
    switchLogin: '이미 계정이 있으신가요? 로그인',
    switchRegister: '계정이 없으신가요? 회원가입',
    switchForgot: '비밀번호를 잊으셨나요?',
    demoNote: '체험 역할 전환은 실제 인증과 완전히 분리되어 있으며 운영 관리자 권한을 부여하지 않습니다.',
    mfaNote: '재무 및 플랫폼 관리자 계정은 운영 환경에서 다중 인증이 필수입니다.',
    notConfigured: '인증 서비스는 프로젝트 키 설정 대기 중입니다. 체험 모드는 계속 이용하실 수 있습니다.',
    callbackNote: '인증 설정 완료 후 이 페이지에서 콜백을 처리하고 워크스페이스로 이동합니다.',
    resetSent: '등록된 이메일인 경우 재설정 링크가 발송되었습니다.',
    signUpSent: '가입이 완료되었습니다. 이메일 인증을 진행해 주세요.',
    signedIn: '로그인되었습니다.',
    backHome: '홈으로 돌아가기',
  },
};

export function AuthPortalView({ initialMode = 'login' }: { initialMode?: AuthPortalMode }) {
  const { locale, navigate, toast } = useApp();
  const tx = COPY[locale];
  const [config, setConfig] = useState<ClientAuthConfig | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void fetchServerAuthConfig().then(setConfig);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config?.supabaseConfigured) {
      toast(tx.notConfigured, 'info');
      return;
    }
    setSubmitting(true);
    try {
      if (initialMode === 'login') {
        const res = await supabasePasswordSignIn({ email, password });
        if (!res.ok) toast(res.message || tx.notConfigured, 'warning');
        else {
          toast(tx.signedIn, 'success');
          navigate('/command-center');
        }
      } else if (initialMode === 'register') {
        const res = await supabasePasswordSignUp({ email, password, fullName, locale });
        if (!res.ok) toast(res.message || tx.notConfigured, 'warning');
        else toast(tx.signUpSent, 'success');
      } else if (initialMode === 'forgot') {
        const res = await supabasePasswordReset(email);
        if (!res.ok) toast(res.message || tx.notConfigured, 'warning');
        else toast(tx.resetSent, 'success');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = () => {
    const url = buildSupabaseGoogleOAuthUrl(`${window.location.origin}/auth/callback`);
    if (!url || !config?.googleOAuthEnabled) {
      toast(tx.notConfigured, 'info');
      return;
    }
    window.location.assign(url);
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
        </div>

        {!config?.supabaseConfigured && (
          <div className="p-3 bg-[#FFF4E5] border border-[#FEDF89] rounded-lg text-xs text-[#B54708] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{tx.notConfigured}</span>
          </div>
        )}

        {initialMode === 'callback' ? (
          <div className="space-y-4 text-center text-xs text-[#475467]">
            <p>{tx.callbackNote}</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="h-10 px-5 bg-[#155EEF] text-white font-semibold rounded-md cursor-pointer"
            >
              {tx.backHome}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {initialMode === 'register' && (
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
              <button
                type="button"
                onClick={handleGoogle}
                className="w-full h-10 border border-[#D0D5DD] bg-white text-[#101828] font-semibold rounded-md cursor-pointer hover:border-[#155EEF]"
              >
                {tx.googleBtn}
              </button>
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
          <p>{tx.demoNote}</p>
          <p>{tx.mfaNote}</p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import type { Locale } from '../data/types';
import { decodeClientJwtAal } from '../lib/supabaseClient';

interface AccountCopy {
  title: string;
  subtitle: string;
  signInPromptTitle: string;
  signInPromptDesc: string;
  signInBtn: string;
  personalSection: string;
  fullName: string;
  phone: string;
  localeLabel: string;
  countryLabel: string;
  timezoneLabel: string;
  saveProfile: string;
  profileSaved: string;
  profileError: string;
  emailLabel: string;
  emailVerified: string;
  emailUnverified: string;
  resendVerify: string;
  resendVerifySent: string;
  orgsSection: string;
  noOrgs: string;
  activeLabel: string;
  switchBtn: string;
  rolesSection: string;
  personalIdentity: string;
  businessRole: string;
  platformAuthority: string;
  platformAdminYes: string;
  platformAdminNo: string;
  noBusinessRole: string;
  permissionsLabel: string;
  noPermissions: string;
  securitySection: string;
  mfaTitle: string;
  mfaDesc: string;
  mfaStatusAal2: string;
  mfaStatusAal1: string;
  mfaEnrolledBadge: string;
  mfaNotEnrolledBadge: string;
  enrollTotpBtn: string;
  scanQrHint: string;
  manualSecretLabel: string;
  codePlaceholder: string;
  verifyCodeBtn: string;
  verifyExistingBtn: string;
  mfaVerifiedToast: string;
  mfaVerifyError: string;
  removeFactorBtn: string;
  factorRemoved: string;
  passwordTitle: string;
  newPasswordPlaceholder: string;
  updatePasswordBtn: string;
  passwordUpdated: string;
  sessionSection: string;
  providerLabel: string;
  assuranceLabel: string;
  expiresLabel: string;
  signOutBtn: string;
  signOutAllBtn: string;
  signedOutToast: string;
  adminSection: string;
  adminUnlockedDesc: string;
  adminMfaGateTitle: string;
  adminMfaGateDesc: string;
  goVerifyMfaBtn: string;
  openAdmin: string;
  openDataImport: string;
  openGovernance: string;
  openReadiness: string;
  refreshLabel: string;
  verifyErrorTitle: string;
  retryVerifyBtn: string;
  orgsUnavailableOnError: string;
}

const COPY: Record<Locale, AccountCopy> = {
  vi: {
    title: 'Trung tâm tài khoản',
    subtitle: 'Quản lý hồ sơ cá nhân, tổ chức, vai trò thực tế, bảo mật hai lớp và phiên đăng nhập.',
    signInPromptTitle: 'Vui lòng đăng nhập để quản lý tài khoản',
    signInPromptDesc: 'Thông tin hồ sơ, vai trò doanh nghiệp và bảo mật được đồng bộ trực tiếp từ hệ thống xác thực.',
    signInBtn: 'Đăng nhập',
    personalSection: 'Hồ sơ cá nhân',
    fullName: 'Họ và tên',
    phone: 'Số điện thoại',
    localeLabel: 'Ngôn ngữ ưu tiên',
    countryLabel: 'Quốc gia',
    timezoneLabel: 'Múi giờ',
    saveProfile: 'Lưu hồ sơ',
    profileSaved: 'Đã cập nhật hồ sơ cá nhân.',
    profileError: 'Không thể cập nhật hồ sơ.',
    emailLabel: 'Email tài khoản',
    emailVerified: 'Đã xác minh',
    emailUnverified: 'Chưa xác minh',
    resendVerify: 'Gửi lại email xác minh',
    resendVerifySent: 'Đã gửi liên kết xác minh tới email của bạn.',
    orgsSection: 'Tổ chức đang tham gia',
    noOrgs: 'Chưa có tổ chức doanh nghiệp nào được liên kết với tài khoản này.',
    activeLabel: 'Đang chọn',
    switchBtn: 'Chuyển không gian',
    rolesSection: 'Vai trò & quyền hạn thực tế',
    personalIdentity: 'Danh tính cá nhân',
    businessRole: 'Vai trò doanh nghiệp',
    platformAuthority: 'Quyền quản trị nền tảng',
    platformAdminYes: 'Quản trị viên nền tảng',
    platformAdminNo: 'Không áp dụng',
    noBusinessRole: 'Chưa có vai trò tổ chức',
    permissionsLabel: 'Quyền được cấp từ hệ thống',
    noPermissions: 'Chưa có quyền bổ sung nào.',
    securitySection: 'Bảo mật & xác thực hai lớp (MFA)',
    mfaTitle: 'Ứng dụng xác thực (TOTP)',
    mfaDesc: 'Tài khoản quản trị nền tảng cần xác thực hai lớp trước khi thực hiện thao tác quản trị.',
    mfaStatusAal2: 'Phiên đã xác thực hai lớp',
    mfaStatusAal1: 'Phiên xác thực một lớp',
    mfaEnrolledBadge: 'Đã thiết lập TOTP',
    mfaNotEnrolledBadge: 'Chưa thiết lập TOTP',
    enrollTotpBtn: 'Thiết lập ứng dụng xác thực',
    scanQrHint: 'Quét mã QR bằng Google Authenticator, Authy hoặc Microsoft Authenticator, sau đó nhập mã 6 số.',
    manualSecretLabel: 'Mã thiết lập thủ công',
    codePlaceholder: 'Nhập mã 6 số',
    verifyCodeBtn: 'Xác minh & nâng cấp phiên',
    verifyExistingBtn: 'Xác thực 2 lớp ngay',
    mfaVerifiedToast: 'Đã xác thực hai lớp thành công.',
    mfaVerifyError: 'Mã xác thực không hợp lệ hoặc đã hết hạn.',
    removeFactorBtn: 'Gỡ thiết bị',
    factorRemoved: 'Đã gỡ thiết bị xác thực.',
    passwordTitle: 'Đổi mật khẩu',
    newPasswordPlaceholder: 'Mật khẩu mới (tối thiểu 8 ký tự)',
    updatePasswordBtn: 'Cập nhật mật khẩu',
    passwordUpdated: 'Đã cập nhật mật khẩu.',
    sessionSection: 'Phiên đăng nhập & đăng xuất',
    providerLabel: 'Phương thức đăng nhập',
    assuranceLabel: 'Mức bảo mật phiên',
    expiresLabel: 'Hết hạn phiên',
    signOutBtn: 'Đăng xuất thiết bị này',
    signOutAllBtn: 'Đăng xuất tất cả thiết bị',
    signedOutToast: 'Đã đăng xuất khỏi phiên làm việc.',
    adminSection: 'Trung tâm quản trị nền tảng',
    adminUnlockedDesc: 'Phiên đã xác thực đầy đủ. Bạn có thể truy cập các khu vực quản trị dưới đây.',
    adminMfaGateTitle: 'Cần xác thực hai lớp để mở quyền quản trị',
    adminMfaGateDesc: 'Vui lòng thiết lập hoặc nhập mã 6 số từ ứng dụng xác thực ở mục Bảo mật phía trên.',
    goVerifyMfaBtn: 'Chuyển tới mục Bảo mật',
    openAdmin: 'Trung tâm quản trị',
    openDataImport: 'Nhập liệu & Danh bạ',
    openGovernance: 'Quản trị & Kiểm soát',
    openReadiness: 'Tình trạng sẵn sàng',
    refreshLabel: 'Làm mới',
    verifyErrorTitle: 'Không thể xác minh đầy đủ dữ liệu tổ chức và phân quyền',
    retryVerifyBtn: 'Thử xác minh lại',
    orgsUnavailableOnError: 'Đang tạm ẩn danh sách tổ chức do chưa xác minh được dữ liệu phân quyền từ máy chủ.',
  },
  en: {
    title: 'Account Center',
    subtitle: 'Manage your personal profile, organizations, verified roles, two-factor security, and sessions.',
    signInPromptTitle: 'Sign in to manage your account',
    signInPromptDesc: 'Your profile, organization roles, and security controls sync directly from the authentication system.',
    signInBtn: 'Sign in',
    personalSection: 'Personal profile',
    fullName: 'Full name',
    phone: 'Phone number',
    localeLabel: 'Preferred language',
    countryLabel: 'Country',
    timezoneLabel: 'Time zone',
    saveProfile: 'Save profile',
    profileSaved: 'Profile updated.',
    profileError: 'Unable to update profile.',
    emailLabel: 'Account email',
    emailVerified: 'Verified',
    emailUnverified: 'Unverified',
    resendVerify: 'Resend verification email',
    resendVerifySent: 'Verification link sent to your email.',
    orgsSection: 'Active organizations',
    noOrgs: 'No business organization is currently linked to this account.',
    activeLabel: 'Active',
    switchBtn: 'Switch workspace',
    rolesSection: 'Verified roles & permissions',
    personalIdentity: 'Personal identity',
    businessRole: 'Business role',
    platformAuthority: 'Platform authority',
    platformAdminYes: 'Platform administrator',
    platformAdminNo: 'Not assigned',
    noBusinessRole: 'No organization role',
    permissionsLabel: 'Assigned system permissions',
    noPermissions: 'No elevated permissions assigned.',
    securitySection: 'Security & two-factor authentication',
    mfaTitle: 'Authenticator app (TOTP)',
    mfaDesc: 'Platform administrators must verify a second factor before performing administrative actions.',
    mfaStatusAal2: 'Two-factor session verified',
    mfaStatusAal1: 'Single-factor session',
    mfaEnrolledBadge: 'TOTP enrolled',
    mfaNotEnrolledBadge: 'TOTP not enrolled',
    enrollTotpBtn: 'Set up authenticator app',
    scanQrHint: 'Scan this QR code with Google Authenticator, Authy, or Microsoft Authenticator, then enter the 6-digit code.',
    manualSecretLabel: 'Manual setup key',
    codePlaceholder: 'Enter 6-digit code',
    verifyCodeBtn: 'Verify & upgrade session',
    verifyExistingBtn: 'Verify 2FA now',
    mfaVerifiedToast: 'Two-factor authentication verified.',
    mfaVerifyError: 'Invalid or expired verification code.',
    removeFactorBtn: 'Remove',
    factorRemoved: 'Authenticator removed.',
    passwordTitle: 'Change password',
    newPasswordPlaceholder: 'New password (min 8 characters)',
    updatePasswordBtn: 'Update password',
    passwordUpdated: 'Password updated.',
    sessionSection: 'Active session & sign out',
    providerLabel: 'Sign-in method',
    assuranceLabel: 'Session assurance',
    expiresLabel: 'Session expires',
    signOutBtn: 'Sign out this device',
    signOutAllBtn: 'Sign out all devices',
    signedOutToast: 'Signed out successfully.',
    adminSection: 'Platform Administration Center',
    adminUnlockedDesc: 'Your session is fully verified. Choose an administration workspace below.',
    adminMfaGateTitle: 'Two-factor verification required',
    adminMfaGateDesc: 'Set up or verify your 6-digit authenticator code in the Security section above to unlock admin workspaces.',
    goVerifyMfaBtn: 'Go to Security section',
    openAdmin: 'Admin Center',
    openDataImport: 'Directory Import',
    openGovernance: 'Governance',
    openReadiness: 'Readiness',
    refreshLabel: 'Refresh',
    verifyErrorTitle: 'Unable to verify organization and role permissions',
    retryVerifyBtn: 'Retry verification',
    orgsUnavailableOnError: 'Organization list unavailable until server authorization verification succeeds.',
  },
  zh: {
    title: '账户中心',
    subtitle: '管理个人资料、所属组织、真实角色、双重验证与登录会话。',
    signInPromptTitle: '请登录以管理账户',
    signInPromptDesc: '您的资料、组织角色与安全设置均从认证系统实时同步。',
    signInBtn: '登录',
    personalSection: '个人资料',
    fullName: '姓名',
    phone: '电话',
    localeLabel: '首选语言',
    countryLabel: '国家/地区',
    timezoneLabel: '时区',
    saveProfile: '保存资料',
    profileSaved: '个人资料已更新。',
    profileError: '无法更新个人资料。',
    emailLabel: '账户邮箱',
    emailVerified: '已验证',
    emailUnverified: '未验证',
    resendVerify: '重发验证邮件',
    resendVerifySent: '验证链接已发送。',
    orgsSection: '已加入的组织',
    noOrgs: '此账户尚未关联任何企业组织。',
    activeLabel: '当前',
    switchBtn: '切换工作区',
    rolesSection: '真实角色与权限',
    personalIdentity: '个人身份',
    businessRole: '企业角色',
    platformAuthority: '平台管理权限',
    platformAdminYes: '平台管理员',
    platformAdminNo: '未分配',
    noBusinessRole: '无组织角色',
    permissionsLabel: '已分配权限',
    noPermissions: '无附加权限。',
    securitySection: '安全与双重验证 (MFA)',
    mfaTitle: '身份验证器应用 (TOTP)',
    mfaDesc: '平台管理员在执行管理操作前必须完成双重验证。',
    mfaStatusAal2: '已通过双重验证',
    mfaStatusAal1: '单因素会话',
    mfaEnrolledBadge: '已启用 TOTP',
    mfaNotEnrolledBadge: '未启用 TOTP',
    enrollTotpBtn: '设置身份验证器',
    scanQrHint: '使用验证器应用扫描二维码后输入 6 位验证码。',
    manualSecretLabel: '手动密钥',
    codePlaceholder: '输入 6 位验证码',
    verifyCodeBtn: '验证并升级会话',
    verifyExistingBtn: '立即验证',
    mfaVerifiedToast: '双重验证已通过。',
    mfaVerifyError: '验证码无效或已过期。',
    removeFactorBtn: '移除',
    factorRemoved: '已移除验证器。',
    passwordTitle: '修改密码',
    newPasswordPlaceholder: '新密码（至少 8 位）',
    updatePasswordBtn: '更新密码',
    passwordUpdated: '密码已更新。',
    sessionSection: '登录会话与退出',
    providerLabel: '登录方式',
    assuranceLabel: '会话等级',
    expiresLabel: '过期时间',
    signOutBtn: '退出当前设备',
    signOutAllBtn: '退出所有设备',
    signedOutToast: '已安全退出。',
    adminSection: '平台管理中心',
    adminUnlockedDesc: '您的会话已完成验证，可访问以下管理模块。',
    adminMfaGateTitle: '需要双重验证以解锁管理权限',
    adminMfaGateDesc: '请在上方安全区域完成 6 位验证码校验。',
    goVerifyMfaBtn: '前往安全设置',
    openAdmin: '管理中心',
    openDataImport: '名录导入',
    openGovernance: '治理与审核',
    openReadiness: '上线状态',
    refreshLabel: '刷新',
    verifyErrorTitle: '无法完整验证组织和角色权限',
    retryVerifyBtn: '重试验证',
    orgsUnavailableOnError: '在服务器完成权限验证前，暂时隐藏组织列表。',
  },
  ja: {
    title: 'アカウントセンター',
    subtitle: '個人プロフィール、所属組織、認証済み役割、二要素認証、セッションを管理します。',
    signInPromptTitle: 'ログインしてアカウントを管理してください',
    signInPromptDesc: 'プロフィール・役割・セキュリティ設定は認証システムから同期されます。',
    signInBtn: 'ログイン',
    personalSection: '個人プロフィール',
    fullName: '氏名',
    phone: '電話番号',
    localeLabel: '優先言語',
    countryLabel: '国',
    timezoneLabel: 'タイムゾーン',
    saveProfile: '保存する',
    profileSaved: 'プロフィールを更新しました。',
    profileError: 'プロフィールを更新できませんでした。',
    emailLabel: 'メールアドレス',
    emailVerified: '確認済み',
    emailUnverified: '未確認',
    resendVerify: '確認メールを再送',
    resendVerifySent: '確認メールを送信しました。',
    orgsSection: '所属組織',
    noOrgs: 'このアカウントに紐付く企業組織はありません。',
    activeLabel: '選択中',
    switchBtn: '切り替える',
    rolesSection: '認証済み役割と権限',
    personalIdentity: '個人ID',
    businessRole: '企業ロール',
    platformAuthority: 'プラットフォーム権限',
    platformAdminYes: 'プラットフォーム管理者',
    platformAdminNo: '未付与',
    noBusinessRole: '組織ロールなし',
    permissionsLabel: '付与されている権限',
    noPermissions: '追加権限はありません。',
    securitySection: 'セキュリティ・二要素認証 (MFA)',
    mfaTitle: '認証アプリ (TOTP)',
    mfaDesc: 'プラットフォーム管理者は管理操作前に二要素認証が必要です。',
    mfaStatusAal2: '二要素認証済み',
    mfaStatusAal1: '単一要素セッション',
    mfaEnrolledBadge: 'TOTP設定済み',
    mfaNotEnrolledBadge: 'TOTP未設定',
    enrollTotpBtn: '認証アプリを設定',
    scanQrHint: '認証アプリでQRコードを読み取り、6桁のコードを入力してください。',
    manualSecretLabel: '手動キー',
    codePlaceholder: '6桁のコード',
    verifyCodeBtn: '確認してアップグレード',
    verifyExistingBtn: '今すぐ認証',
    mfaVerifiedToast: '二要素認証を確認しました。',
    mfaVerifyError: 'コードが無効または期限切れです。',
    removeFactorBtn: '削除',
    factorRemoved: '認証デバイスを削除しました。',
    passwordTitle: 'パスワード変更',
    newPasswordPlaceholder: '新しいパスワード（8文字以上）',
    updatePasswordBtn: 'パスワード更新',
    passwordUpdated: 'パスワードを更新しました。',
    sessionSection: 'セッションとログアウト',
    providerLabel: 'ログイン方法',
    assuranceLabel: '保証レベル',
    expiresLabel: '有効期限',
    signOutBtn: 'この端末からログアウト',
    signOutAllBtn: '全端末からログアウト',
    signedOutToast: 'ログアウトしました。',
    adminSection: 'プラットフォーム管理センター',
    adminUnlockedDesc: '認証済みのため管理画面にアクセスできます。',
    adminMfaGateTitle: '管理権限には二要素認証が必要です',
    adminMfaGateDesc: '上部のセキュリティ欄で6桁コードを確認してください。',
    goVerifyMfaBtn: 'セキュリティへ移動',
    openAdmin: '管理センター',
    openDataImport: '名簿インポート',
    openGovernance: 'ガバナンス',
    openReadiness: '稼働準備状況',
    refreshLabel: '更新',
    verifyErrorTitle: '組織およびロール権限を検証できませんでした',
    retryVerifyBtn: '再検証する',
    orgsUnavailableOnError: 'サーバーによる権限検証が完了するまで組織一覧を一時的に非表示にしています。',
  },
  ko: {
    title: '계정 센터',
    subtitle: '개인 프로필, 소속 조직, 검증된 역할, 2단계 보안 및 세션을 관리합니다.',
    signInPromptTitle: '계정을 관리하려면 로그인하세요',
    signInPromptDesc: '프로필, 조직 역할 및 보안 설정이 인증 시스템과 직접 동기화됩니다.',
    signInBtn: '로그인',
    personalSection: '개인 프로필',
    fullName: '이름',
    phone: '전화번호',
    localeLabel: '선호 언어',
    countryLabel: '국가',
    timezoneLabel: '시간대',
    saveProfile: '프로필 저장',
    profileSaved: '프로필이 업데이트되었습니다.',
    profileError: '프로필을 업데이트할 수 없습니다.',
    emailLabel: '이메일',
    emailVerified: '인증됨',
    emailUnverified: '미인증',
    resendVerify: '인증 메일 재발송',
    resendVerifySent: '인증 링크가 발송되었습니다.',
    orgsSection: '소속 조직',
    noOrgs: '현재 계정에 연결된 기업 조직이 없습니다.',
    activeLabel: '활성',
    switchBtn: '전환',
    rolesSection: '검증된 역할 및 권한',
    personalIdentity: '개인 신원',
    businessRole: '비즈니스 역할',
    platformAuthority: '플랫폼 관리 권한',
    platformAdminYes: '플랫폼 관리자',
    platformAdminNo: '미지정',
    noBusinessRole: '조직 역할 없음',
    permissionsLabel: '부여된 권한',
    noPermissions: '추가 권한이 없습니다.',
    securitySection: '보안 및 2단계 인증 (MFA)',
    mfaTitle: '인증 앱 (TOTP)',
    mfaDesc: '플랫폼 관리자는 관리 작업을 수행하기 전에 2단계 인증이 필요합니다.',
    mfaStatusAal2: '2단계 인증 완료',
    mfaStatusAal1: '단일 인증 세션',
    mfaEnrolledBadge: 'TOTP 등록됨',
    mfaNotEnrolledBadge: 'TOTP 미등록',
    enrollTotpBtn: '인증 앱 설정',
    scanQrHint: '인증 앱으로 QR 코드를 스캔한 뒤 6자리 코드를 입력하세요.',
    manualSecretLabel: '수동 설정 키',
    codePlaceholder: '6자리 코드 입력',
    verifyCodeBtn: '인증 및 세션 업그레이드',
    verifyExistingBtn: '2단계 인증하기',
    mfaVerifiedToast: '2단계 인증이 완료되었습니다.',
    mfaVerifyError: '유효하지 않거나 만료된 코드입니다.',
    removeFactorBtn: '제거',
    factorRemoved: '인증 수단이 제거되었습니다.',
    passwordTitle: '비밀번호 변경',
    newPasswordPlaceholder: '새 비밀번호 (8자 이상)',
    updatePasswordBtn: '비밀번호 업데이트',
    passwordUpdated: '비밀번호가 변경되었습니다.',
    sessionSection: '세션 및 로그아웃',
    providerLabel: '로그인 방식',
    assuranceLabel: '보안 수준',
    expiresLabel: '만료 시각',
    signOutBtn: '현재 기기 로그아웃',
    signOutAllBtn: '모든 기기 로그아웃',
    signedOutToast: '로그아웃되었습니다.',
    adminSection: '플랫폼 관리 센터',
    adminUnlockedDesc: '세션이 완전히 검증되었습니다. 아래 관리 메뉴에 접근할 수 있습니다.',
    adminMfaGateTitle: '관리자 접근에는 2단계 인증이 필요합니다',
    adminMfaGateDesc: '위 보안 영역에서 6자리 인증 코드를 확인하세요.',
    goVerifyMfaBtn: '보안 영역으로 이동',
    openAdmin: '관리 센터',
    openDataImport: '디렉터리 가져오기',
    openGovernance: '거버넌스',
    openReadiness: '준비 상태',
    refreshLabel: '새로고침',
    verifyErrorTitle: '조직 및 역할 권한을 검증할 수 없습니다',
    retryVerifyBtn: '다시 검증',
    orgsUnavailableOnError: '서버 권한 검증이 완료될 때까지 조직 목록을 표시하지 않습니다.',
  },
};

function formatExpiry(expMs?: number | null): string {
  if (!expMs) return '—';
  try {
    return new Date(expMs).toLocaleString();
  } catch {
    return '—';
  }
}

export function ProductionAccountCenterView() {
  const { locale, navigate, toast } = useApp();
  const auth = useAuth();
  const c = COPY[locale] ?? COPY.vi;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [prefLocale, setPrefLocale] = useState<Locale>(locale);
  const [countryCode, setCountryCode] = useState('VN');
  const [timeZone, setTimeZone] = useState('Asia/Ho_Chi_Minh');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [updatingPwd, setUpdatingPwd] = useState(false);

  const [pendingFactor, setPendingFactor] = useState<{
    factorId: string;
    qrCode?: string;
    secret?: string;
  } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);

  useEffect(() => {
    setFullName(auth.profile?.full_name || auth.displayName || '');
    setPhone(auth.profile?.phone || '');
    setPrefLocale((auth.profile?.preferred_locale as Locale) || locale);
    setCountryCode(auth.profile?.country_code || 'VN');
    setTimeZone(auth.profile?.time_zone || 'Asia/Ho_Chi_Minh');
  }, [auth.profile, auth.displayName, locale]);

  const verifiedFactors = useMemo(
    () => auth.mfaFactors.filter((f) => f.status === 'verified'),
    [auth.mfaFactors]
  );

  const initials = useMemo(() => {
    const src = (auth.displayName || auth.user?.email || 'U').trim();
    const parts = src.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    return src.slice(0, 2).toUpperCase();
  }, [auth.displayName, auth.user?.email]);

  const jwtMeta = useMemo(() => decodeClientJwtAal(auth.session?.accessToken), [auth.session?.accessToken]);

  if (!auth.isAuthenticated) {
    return (
      <div className="max-w-[640px] mx-auto px-4 py-16">
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#EFF4FF] text-[#155EEF] flex items-center justify-center mx-auto">
            <User className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#101828]">{c.signInPromptTitle}</h1>
          <p className="text-sm text-[#475467]">{c.signInPromptDesc}</p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="h-10 px-5 bg-[#155EEF] text-white text-sm font-semibold rounded-md cursor-pointer"
          >
            {c.signInBtn}
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await auth.updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
        preferred_locale: prefLocale,
        country_code: countryCode.trim().toUpperCase().slice(0, 2) || 'VN',
        time_zone: timeZone.trim() || 'Asia/Ho_Chi_Minh',
      });
      if (res.ok) toast(c.profileSaved, 'success');
      else toast(res.message || c.profileError, 'warning');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleEnrollTotp = async () => {
    setMfaBusy(true);
    try {
      const res = await auth.enrollTotpMfa(`BIZBOX-${auth.user?.email || 'Account'}`);
      if (!res.ok || !res.factorId) {
        toast(res.message || c.mfaVerifyError, 'warning');
        return;
      }
      setPendingFactor({ factorId: res.factorId, qrCode: res.qrCode, secret: res.secret });
      setTotpCode('');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleVerifyTotp = async (factorId: string) => {
    setMfaBusy(true);
    try {
      const res = await auth.verifyTotpMfa(factorId, totpCode);
      if (!res.ok) {
        toast(res.message || c.mfaVerifyError, 'warning');
        return;
      }
      toast(c.mfaVerifiedToast, 'success');
      setPendingFactor(null);
      setTotpCode('');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleRemoveFactor = async (factorId: string) => {
    setMfaBusy(true);
    try {
      const res = await auth.unenrollMfa(factorId);
      if (!res.ok) {
        toast(res.message || c.mfaVerifyError, 'warning');
        return;
      }
      toast(c.factorRemoved, 'info');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) return;
    setUpdatingPwd(true);
    try {
      const res = await auth.updatePassword(newPassword);
      if (res.ok) {
        toast(c.passwordUpdated, 'success');
        setNewPassword('');
      } else {
        toast(res.message || c.profileError, 'warning');
      }
    } finally {
      setUpdatingPwd(false);
    }
  };

  const handleResend = async () => {
    const res = await auth.resendVerification();
    if (res.ok) toast(c.resendVerifySent, 'success');
    else toast(res.message || c.profileError, 'warning');
  };

  const handleSignOut = async (allDevices: boolean) => {
    if (allDevices) await auth.signOutEverywhere();
    else await auth.signOut();
    toast(c.signedOutToast, 'info');
    navigate('/');
  };

  const qrSrc = pendingFactor?.qrCode
    ? pendingFactor.qrCode.startsWith('data:')
      ? pendingFactor.qrCode
      : `data:image/svg+xml;utf8,${encodeURIComponent(pendingFactor.qrCode)}`
    : null;

  return (
    <div className="max-w-[1040px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      {/* Header Summary */}
      <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-full bg-[#155EEF] text-white text-lg font-bold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0 space-y-1">
            <h1 className="text-xl font-bold text-[#101828] truncate">{auth.displayName || auth.user?.email}</h1>
            <p className="text-xs text-[#475467] truncate">{auth.user?.email}</p>
            {auth.activeMembership?.organization && (
              <p className="text-xs font-medium text-[#155EEF] truncate">
                {auth.activeMembership.organization.trading_name || auth.activeMembership.organization.legal_name}
                {auth.activeMembership.organization.slug ? ` (${auth.activeMembership.organization.slug})` : ''}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium pt-0.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                  auth.isEmailVerified
                    ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]'
                    : 'bg-[#FFF4E5] border-[#FEDF89] text-[#B54708]'
                }`}
              >
                <Mail className="w-3 h-3" />
                {auth.isEmailVerified ? c.emailVerified : c.emailUnverified}
              </span>
              {auth.isPlatformAdmin && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFF4FF] border border-[#B2CCFF] text-[#155EEF]">
                  <ShieldCheck className="w-3 h-3" />
                  {`${c.platformAdminYes} (${auth.effectiveRoleCode})`}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                  auth.mfaVerifiedAal2
                    ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]'
                    : auth.isPlatformAdmin
                    ? 'bg-[#FFF4E5] border-[#FEDF89] text-[#B54708]'
                    : 'bg-[#F9FAFB] border-[#E4E7EC] text-[#475467]'
                }`}
              >
                <Smartphone className="w-3 h-3" />
                {auth.mfaVerifiedAal2 ? c.mfaStatusAal2 : c.mfaStatusAal1}
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void auth.refreshAuthState()}
          className="h-9 px-3 border border-[#D0D5DD] bg-white rounded-md text-xs font-medium text-[#344054] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-center shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {c.refreshLabel}
        </button>
      </section>

      {/* Fail-closed authorization verification error alert (never silently downgrades to individual_user) */}
      {auth.authVerificationError && (
        <section className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 text-xs">
            <h2 className="text-sm font-bold text-[#B42318] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {c.verifyErrorTitle}
            </h2>
            <p className="text-[#912018]">
              {auth.authVerificationError.message}
              {auth.authVerificationError.failingStep ? ` [${auth.authVerificationError.failingStep}]` : ''}
            </p>
            <p className="text-[11px] font-mono text-[#B42318]/80">
              {auth.authVerificationError.code} · HTTP {auth.authVerificationError.status}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void auth.refreshAuthState()}
            className="h-9 px-3.5 bg-[#B42318] text-white rounded-md text-xs font-semibold cursor-pointer shrink-0"
          >
            {c.retryVerifyBtn}
          </button>
        </section>
      )}

      {/* Admin Center Entry (only rendered for verified platform administrators) */}
      {auth.isPlatformAdmin && (
        <section
          className={`rounded-xl border p-6 space-y-4 ${
            auth.mfaVerifiedAal2
              ? 'bg-[#EFF4FF]/60 border-[#B2CCFF]'
              : 'bg-[#FFF4E5]/60 border-[#FEDF89]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
                {auth.mfaVerifiedAal2 ? (
                  <ShieldCheck className="w-5 h-5 text-[#155EEF]" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-[#B54708]" />
                )}
                {auth.mfaVerifiedAal2 ? c.adminSection : c.adminMfaGateTitle}
              </h2>
              <p className="text-xs text-[#475467]">
                {auth.mfaVerifiedAal2 ? c.adminUnlockedDesc : c.adminMfaGateDesc}
              </p>
            </div>
            {!auth.mfaVerifiedAal2 && (
              <a
                href="#security-mfa"
                className="h-9 px-4 bg-[#B54708] text-white rounded-md text-xs font-semibold inline-flex items-center"
              >
                {c.goVerifyMfaBtn}
              </a>
            )}
          </div>
          {auth.mfaVerifiedAal2 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: c.openAdmin, path: '/admin' },
                { label: c.openDataImport, path: '/data-acquisition' },
                { label: c.openGovernance, path: '/governance' },
                { label: c.openReadiness, path: '/readiness' },
              ].map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => navigate(link.path)}
                  className="h-10 px-3 bg-white border border-[#B2CCFF] hover:border-[#155EEF] rounded-md text-xs font-semibold text-[#155EEF] cursor-pointer text-left"
                >
                  {link.label}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Personal Profile */}
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
            <User className="w-4 h-4 text-[#155EEF]" />
            {c.personalSection}
          </h2>
          <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[#344054] mb-1">{c.emailLabel}</label>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  readOnly
                  value={auth.user?.email || ''}
                  className="flex-1 h-9 px-3 border border-[#E4E7EC] rounded-md bg-[#F9FAFB] text-[#667085]"
                />
                {!auth.isEmailVerified && (
                  <button
                    type="button"
                    onClick={() => void handleResend()}
                    className="h-9 px-3 border border-[#D0D5DD] rounded-md font-medium text-[#344054] cursor-pointer shrink-0"
                  >
                    {c.resendVerify}
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="block font-medium text-[#344054] mb-1">{c.fullName}</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#344054] mb-1">{c.phone}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#344054] mb-1">{c.localeLabel}</label>
                <select
                  value={prefLocale}
                  onChange={(e) => setPrefLocale(e.target.value as Locale)}
                  className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                >
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">English</option>
                  <option value="zh">中文</option>
                  <option value="ja">日本語</option>
                  <option value="ko">한국어</option>
                </select>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#344054] mb-1">{c.countryLabel}</label>
                <input
                  type="text"
                  maxLength={2}
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#344054] mb-1">{c.timezoneLabel}</label>
                <input
                  type="text"
                  value={timeZone}
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="h-9 px-4 bg-[#155EEF] text-white rounded-md font-semibold cursor-pointer disabled:opacity-60"
            >
              {c.saveProfile}
            </button>
          </form>
        </section>

        {/* Organizations & Roles */}
        <div className="space-y-6">
          <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#155EEF]" />
              {c.orgsSection}
            </h2>
            {auth.memberships.length === 0 ? (
              <p className="text-xs text-[#667085]">
                {auth.authVerificationError ? c.orgsUnavailableOnError : c.noOrgs}
              </p>
            ) : (
              <div className="space-y-2">
                {auth.memberships.map((m) => {
                  const isActive = m.org_id === auth.activeOrgId;
                  const localizedRole =
                    locale === 'vi'
                      ? m.role_name_vi || m.role_name || m.role_code
                      : m.role_name_en || m.role_name || m.role_code;
                  return (
                    <div
                      key={m.id}
                      className={`p-3 rounded-lg border flex items-center justify-between gap-3 text-xs ${
                        isActive ? 'border-[#155EEF] bg-[#EFF4FF]/40' : 'border-[#E4E7EC] bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#101828] truncate">
                          {m.organization?.trading_name || m.organization?.legal_name || m.org_id}
                        </p>
                        <p className="text-[11px] text-[#667085] truncate">
                          {localizedRole} ({m.role_code})
                          {m.organization?.slug ? ` · ${m.organization.slug}` : ''}
                        </p>
                      </div>
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#155EEF] shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {c.activeLabel}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => auth.setActiveOrgId(m.org_id)}
                          className="h-8 px-3 border border-[#D0D5DD] rounded-md text-[11px] font-medium text-[#344054] cursor-pointer shrink-0"
                        >
                          {c.switchBtn}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#155EEF]" />
              {c.rolesSection}
            </h2>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#F9FAFB] border border-[#E4E7EC] space-y-1">
                <p className="text-[11px] text-[#667085]">{c.personalIdentity}</p>
                <p className="font-semibold text-[#101828] truncate">{auth.displayName || auth.user?.email}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#F9FAFB] border border-[#E4E7EC] space-y-1">
                <p className="text-[11px] text-[#667085]">{c.businessRole}</p>
                <p className="font-semibold text-[#101828] truncate">
                  {auth.activeMembership
                    ? locale === 'vi'
                      ? auth.activeMembership.role_name_vi || auth.activeMembership.role_name || auth.activeMembership.role_code
                      : auth.activeMembership.role_name_en || auth.activeMembership.role_name || auth.activeMembership.role_code
                    : auth.authVerificationError
                    ? '—'
                    : c.noBusinessRole}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#F9FAFB] border border-[#E4E7EC] space-y-1">
                <p className="text-[11px] text-[#667085]">{c.platformAuthority}</p>
                <p className="font-semibold text-[#155EEF] truncate">
                  {auth.isPlatformAdmin
                    ? `${auth.effectiveRoleCode}${auth.mfaVerifiedAal2 ? ' · AAL2' : ' · AAL1'}`
                    : auth.authVerificationError
                    ? '—'
                    : c.platformAdminNo}
                </p>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <p className="font-medium text-[#344054]">{c.permissionsLabel}</p>
              {auth.activeRolePermissions.length === 0 ? (
                <p className="text-[11px] text-[#667085]">{c.noPermissions}</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {auth.activeRolePermissions.map((perm) => (
                    <span
                      key={perm}
                      className="px-2 py-0.5 rounded bg-[#F5F7FA] border border-[#E4E7EC] text-[11px] font-mono text-[#344054]"
                    >
                      {perm}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Security & Real TOTP MFA */}
      <section id="security-mfa" className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#155EEF]" />
              {c.securitySection}
            </h2>
            <p className="text-xs text-[#475467]">{c.mfaDesc}</p>
          </div>
          <span
            className={`px-2.5 py-1 rounded border text-[11px] font-semibold ${
              auth.mfaEnrolled
                ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]'
                : 'bg-[#FFF4E5] border-[#FEDF89] text-[#B54708]'
            }`}
          >
            {auth.mfaEnrolled ? c.mfaEnrolledBadge : c.mfaNotEnrolledBadge}
          </span>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4 text-xs">
            <h3 className="font-semibold text-[#101828]">{c.mfaTitle}</h3>

            {verifiedFactors.length > 0 && (
              <div className="space-y-2">
                {verifiedFactors.map((factor) => (
                  <div
                    key={factor.id}
                    className="p-3 rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#101828]">{factor.friendly_name || 'Authenticator'}</p>
                        <p className="text-[11px] text-[#067647]">{factor.factor_type.toUpperCase()} · {factor.status}</p>
                      </div>
                      <button
                        type="button"
                        disabled={mfaBusy}
                        onClick={() => void handleRemoveFactor(factor.id)}
                        className="h-8 px-2.5 border border-[#FECACA] text-[#B42318] rounded-md text-[11px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        {c.removeFactorBtn}
                      </button>
                    </div>
                    {!auth.mfaVerifiedAal2 && (
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={totpCode}
                          onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder={c.codePlaceholder}
                          className="flex-1 h-9 px-3 border border-[#D0D5DD] rounded-md bg-white font-mono"
                        />
                        <button
                          type="button"
                          disabled={mfaBusy || totpCode.length !== 6}
                          onClick={() => void handleVerifyTotp(factor.id)}
                          className="h-9 px-3 bg-[#155EEF] text-white rounded-md font-semibold cursor-pointer disabled:opacity-50"
                        >
                          {c.verifyExistingBtn}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {pendingFactor ? (
              <div className="p-4 rounded-lg border border-[#B2CCFF] bg-[#EFF4FF]/40 space-y-3">
                <p className="text-[#344054]">{c.scanQrHint}</p>
                {qrSrc && (
                  <img
                    src={qrSrc}
                    alt="TOTP QR Code"
                    className="w-40 h-40 bg-white border border-[#E4E7EC] rounded-lg p-2"
                  />
                )}
                {pendingFactor.secret && (
                  <div className="space-y-1">
                    <p className="text-[11px] text-[#667085]">{c.manualSecretLabel}</p>
                    <p className="font-mono text-xs bg-white border border-[#E4E7EC] rounded px-2.5 py-1.5 select-all break-all">
                      {pendingFactor.secret}
                    </p>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder={c.codePlaceholder}
                    className="flex-1 h-9 px-3 border border-[#D0D5DD] rounded-md bg-white font-mono"
                  />
                  <button
                    type="button"
                    disabled={mfaBusy || totpCode.length !== 6}
                    onClick={() => void handleVerifyTotp(pendingFactor.factorId)}
                    className="h-9 px-4 bg-[#155EEF] text-white rounded-md font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {c.verifyCodeBtn}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={mfaBusy}
                onClick={() => void handleEnrollTotp()}
                className="h-9 px-4 border border-[#155EEF] text-[#155EEF] bg-white rounded-md font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Smartphone className="w-4 h-4" />
                {c.enrollTotpBtn}
              </button>
            )}
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-3 text-xs border-t lg:border-t-0 lg:border-l border-[#E4E7EC] pt-4 lg:pt-0 lg:pl-6">
            <h3 className="font-semibold text-[#101828] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#155EEF]" />
              {c.passwordTitle}
            </h3>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={c.newPasswordPlaceholder}
              className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white"
            />
            <button
              type="submit"
              disabled={updatingPwd || newPassword.length < 8}
              className="h-9 px-4 bg-[#101828] text-white rounded-md font-semibold cursor-pointer disabled:opacity-50"
            >
              {c.updatePasswordBtn}
            </button>
          </form>
        </div>
      </section>

      {/* Active Session & Sign Out */}
      <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4 text-xs">
        <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
          <LogOut className="w-4 h-4 text-[#155EEF]" />
          {c.sessionSection}
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-[#F9FAFB] border border-[#E4E7EC]">
            <p className="text-[11px] text-[#667085]">{c.providerLabel}</p>
            <p className="font-semibold text-[#101828] uppercase">{auth.authProvider}</p>
          </div>
          <div className="p-3 rounded-lg bg-[#F9FAFB] border border-[#E4E7EC]">
            <p className="text-[11px] text-[#667085]">{c.assuranceLabel}</p>
            <p className="font-semibold text-[#101828] uppercase">{auth.aal}</p>
          </div>
          <div className="p-3 rounded-lg bg-[#F9FAFB] border border-[#E4E7EC]">
            <p className="text-[11px] text-[#667085]">{c.expiresLabel}</p>
            <p className="font-semibold text-[#101828]">{formatExpiry(auth.session?.expiresAt ?? jwtMeta.exp)}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => void handleSignOut(false)}
            className="h-9 px-4 border border-[#D0D5DD] bg-white text-[#344054] rounded-md font-semibold cursor-pointer"
          >
            {c.signOutBtn}
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut(true)}
            className="h-9 px-4 border border-[#FECACA] bg-white text-[#B42318] rounded-md font-semibold cursor-pointer"
          >
            {c.signOutAllBtn}
          </button>
        </div>
      </section>
    </div>
  );
}

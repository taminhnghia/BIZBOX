import { useMemo, useState } from 'react';
import { ArrowRight, Download, Eye, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { isDemoMode } from '../lib/runtimeMode';
import {
  ADMIN_MODULE_GROUPS_30,
  PILLAR_STATUS_LABELS,
  type AdminModuleGroupMeta,
} from '../data/v15EcosystemMeta';
import type { Locale } from '../data/types';

type AdminCat = 'all' | AdminModuleGroupMeta['category'];

const CAT_LABELS: Record<AdminCat, Record<Locale, string>> = {
  all: { vi: 'Tất cả (30)', en: 'All (30)', zh: '全部 (30)', ja: 'すべて (30)', ko: '전체 (30)' },
  users: { vi: 'Người dùng & phân quyền', en: 'Users & RBAC', zh: '用户与权限', ja: 'ユーザー・権限', ko: '사용자·권한' },
  catalog: { vi: 'Danh mục & dữ liệu', en: 'Catalog & Data', zh: '目录与数据', ja: '製品・データ', ko: '카탈로그·데이터' },
  commerce: { vi: 'Giao dịch & không gian', en: 'Commerce & Spaces', zh: '交易与空间', ja: '取引・空間', ko: '거래·공간' },
  finance: { vi: 'Tài chính & quỹ', en: 'Finance & Funds', zh: '财务与基金', ja: '財務・基金', ko: '재무·기금' },
  trust: { vi: 'Tín nhiệm & cộng đồng', en: 'Trust & Community', zh: '信用与社群', ja: '信用・地域', ko: '신뢰·커뮤니티' },
  platform: { vi: 'Nền tảng & bảo mật', en: 'Platform & Security', zh: '平台与安全', ja: '基盤・安全', ko: '플랫폼·보안' },
};

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    roleLabel: string;
    openBtn: string;
  }
> = {
  vi: {
    eyebrow: 'Trung tâm quản trị · BIZBOX 360 V22.3.1',
    title: '30 nhóm chức năng quản trị toàn hệ sinh thái',
    subtitle: 'Áp dụng phân quyền theo vai trò và phạm vi tổ chức. Mọi kiểm tra quyền quan trọng đều thực thi tại máy chủ, không chỉ ẩn nút trên giao diện.',
    roleLabel: 'Vai trò tối thiểu',
    openBtn: 'Mở mô-đun',
  },
  en: {
    eyebrow: 'Administration Center · BIZBOX 360 V22.3.1',
    title: '30 Ecosystem Administration Modules',
    subtitle: 'Enforces role-based and tenant-scoped governance with server-side authorization checks beyond UI visibility.',
    roleLabel: 'Minimum role',
    openBtn: 'Open module',
  },
  zh: {
    eyebrow: '管理中心 · BIZBOX 360 V22.3.1',
    title: '30项生态系统管理功能组',
    subtitle: '执行基于角色与租户范围的权限控制，关键操作均在服务端完成校验。',
    roleLabel: '最低权限',
    openBtn: '进入模块',
  },
  ja: {
    eyebrow: '管理センター · BIZBOX 360 V22.3.1',
    title: '30の管理機能グループ',
    subtitle: 'ロールおよび組織単位の権限制御をUIだけでなくサーバー側で厳格に検証します。',
    roleLabel: '必要ロール',
    openBtn: '開く',
  },
  ko: {
    eyebrow: '관리 센터 · BIZBOX 360 V22.3.1',
    title: '30개 통합 관리 기능 그룹',
    subtitle: '역할 및 조직 범위 기반 권한 제어를 화면 숨김이 아닌 서버 측에서 검증합니다.',
    roleLabel: '최소 역할',
    openBtn: '모듈 열기',
  },
};

export function AdminCenter30View() {
  const { locale, navigate, toast } = useApp();
  const auth = useAuth();
  const c = COPY[locale] ?? COPY.vi;
  const [cat, setCat] = useState<AdminCat>('all');
  const [previewData, setPreviewData] = useState<Record<string, unknown> | null>(null);
  const [backupDownloaded, setBackupDownloaded] = useState(false);
  const [backupAck, setBackupAck] = useState(false);
  const [confirmCode, setConfirmCode] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  const resetText: Record<Locale, { title: string; desc: string; previewBtn: string; backupBtn: string; ackLabel: string; codePlaceholder: string; execBtn: string; doneMsg: string; errMsg: string }> = {
    vi: {
      title: 'Reset Demo một lần (Khi TIM công bố chính thức)',
      desc: 'Chỉ xóa bản ghi mẫu được đánh dấu is_demo. Giữ nguyên toàn bộ dữ liệu thật, đơn hàng thật, thanh toán và master data.',
      previewBtn: 'Xem trước phạm vi xóa',
      backupBtn: 'Tải bản sao lưu JSON',
      ackLabel: 'Tôi đã sao lưu và xác nhận chỉ xóa dữ liệu mẫu đã đánh dấu.',
      codePlaceholder: 'Nhập mã xác nhận: RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: 'Xác nhận Reset Demo',
      doneMsg: 'Đã kiểm tra quyền & xác nhận sao lưu. Thực thi RPC SQL public.bizbox_execute_demo_reset để hoàn tất.',
      errMsg: 'Không thể thực hiện thao tác. Kiểm tra quyền quản trị hoặc mã xác nhận.',
    },
    en: {
      title: 'One-Time Reset Demo (TIM Official Launch)',
      desc: 'Removes only records flagged is_demo. Preserves all real users, real orders, payments, and master data.',
      previewBtn: 'Preview deletion scope',
      backupBtn: 'Download JSON backup',
      ackLabel: 'I have downloaded the backup and confirm deleting only flagged sample data.',
      codePlaceholder: 'Enter code: RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: 'Confirm Reset Demo',
      doneMsg: 'Authorization, backup ack, and confirmation verified. Ready for SQL RPC public.bizbox_execute_demo_reset.',
      errMsg: 'Action failed. Check admin permissions or confirmation code.',
    },
    zh: {
      title: '一次性重置演示数据（TIM正式发布）',
      desc: '仅删除标记为 is_demo 的示例数据，完整保留真实用户、真实订单、支付与主数据。',
      previewBtn: '预览删除范围',
      backupBtn: '下载 JSON 备份',
      ackLabel: '我已下载备份并确认仅删除已标记的示例数据。',
      codePlaceholder: '输入确认码：RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: '确认重置演示数据',
      doneMsg: '权限、备份与确认码校验通过，可执行 SQL RPC public.bizbox_execute_demo_reset。',
      errMsg: '操作失败，请检查管理员权限或确认码。',
    },
    ja: {
      title: 'デモデータ一括リセット（TIM公式公開時・1回限定）',
      desc: 'is_demo フラグ付きのサンプルのみを削除し、実データ・実注文・決済・マスタデータはすべて保持します。',
      previewBtn: '削除範囲をプレビュー',
      backupBtn: 'JSONバックアップをダウンロード',
      ackLabel: 'バックアップを保存し、サンプルデータのみ削除することを確認します。',
      codePlaceholder: '確認コード入力: RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: 'リセットを確認',
      doneMsg: '権限・バックアップ・確認コードを検証しました。SQL RPC public.bizbox_execute_demo_reset を実行できます。',
      errMsg: '操作に失敗しました。管理者権限または確認コードを確認してください。',
    },
    ko: {
      title: '데모 데이터 1회 초기화 (TIM 공식 출시 시)',
      desc: 'is_demo로 표시된 샘플만 삭제하며 실제 사용자·주문·결제 및 마스터 데이터는 모두 보존합니다.',
      previewBtn: '삭제 범위 미리보기',
      backupBtn: 'JSON 백업 다운로드',
      ackLabel: '백업을 다운로드했으며 표시된 샘플 데이터만 삭제함을 확인합니다.',
      codePlaceholder: '확인 코드 입력: RESET_DEMO_ONCE_TIM_LAUNCH',
      execBtn: '초기화 확인',
      doneMsg: '권한·백업·확인 코드 검증 완료. SQL RPC public.bizbox_execute_demo_reset 실행 준비가 되었습니다.',
      errMsg: '작업 실패. 관리자 권한 또는 확인 코드를 확인해 주세요.',
    },
  };
  const rt = resetText[locale] ?? resetText.vi;

  const getAuthHeaders = () => {
    const token = auth.getAccessToken();
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  };

  const handlePreviewReset = async () => {
    setResetBusy(true);
    try {
      const res = await fetch('/api/v1/admin/demo-reset', { headers: getAuthHeaders() });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        toast(String(data.error || rt.errMsg), 'warning');
        return;
      }
      setPreviewData(data);
    } finally {
      setResetBusy(false);
    }
  };

  const handleDownloadBackup = () => {
    if (!previewData) return;
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...previewData }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bizbox-demo-reset-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupDownloaded(true);
  };

  const handleExecuteReset = async () => {
    setResetBusy(true);
    try {
      const res = await fetch('/api/v1/admin/demo-reset', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          confirmation: confirmCode.trim(),
          backupAcknowledged: backupAck,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        toast(String(data.error || rt.errMsg), 'warning');
        return;
      }
      toast(rt.doneMsg, 'success');
    } finally {
      setResetBusy(false);
    }
  };

  const items = useMemo(
    () => (cat === 'all' ? ADMIN_MODULE_GROUPS_30 : ADMIN_MODULE_GROUPS_30.filter((m) => m.category === cat)),
    [cat]
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">{c.eyebrow}</p>
        <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#155EEF]" />
          {c.title}
        </h1>
        <p className="text-sm text-[#475467] max-w-3xl">{c.subtitle}</p>
      </section>

      {!isDemoMode() && auth.isPlatformAdmin && !auth.mfaVerifiedAal2 && (
        <section className="bg-[#FFF4E5]/70 border border-[#FEDF89] rounded-lg p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#7A2E0E] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {locale === 'vi'
                ? 'Cần xác thực hai lớp (MFA) để thực hiện thao tác quản trị'
                : locale === 'zh'
                ? '执行管理操作前需要完成双重验证 (MFA)'
                : locale === 'ja'
                ? '管理操作の実行には二要素認証 (MFA) が必要です'
                : locale === 'ko'
                ? '관리 작업을 수행하려면 2단계 인증 (MFA)이 필요합니다'
                : 'Two-factor authentication (MFA) is required for privileged admin actions'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/account')}
            className="h-9 px-4 bg-[#B54708] text-white rounded-md text-xs font-semibold cursor-pointer"
          >
            {locale === 'vi'
              ? 'Xác thực tại Tài khoản'
              : locale === 'zh'
              ? '前往账户验证'
              : locale === 'ja'
              ? 'アカウントで認証'
              : locale === 'ko'
              ? '계정에서 인증'
              : 'Verify in Account Center'}
          </button>
        </section>
      )}

      {isDemoMode() && (
        <section className="bg-[#FFF4E5]/60 border border-[#FEDF89] rounded-lg p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-sm font-bold text-[#7A2E0E] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                {rt.title}
              </h2>
              <p className="text-xs text-[#7A2E0E]/90">{rt.desc}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={resetBusy}
                onClick={() => void handlePreviewReset()}
                className="h-9 px-3 bg-white border border-[#FDB022] rounded-md text-xs font-semibold text-[#7A2E0E] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Eye className="w-3.5 h-3.5" />
                {rt.previewBtn}
              </button>
              {previewData && (
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="h-9 px-3 bg-white border border-[#155EEF] rounded-md text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {rt.backupBtn}
                </button>
              )}
            </div>
          </div>
          {previewData && (
            <div className="bg-white border border-[#E4E7EC] rounded-md p-3 space-y-3 text-xs">
              <pre className="text-[11px] text-[#344054] overflow-x-auto max-h-40 whitespace-pre-wrap">
                {JSON.stringify(previewData.scope ?? previewData, null, 2)}
              </pre>
              <label className="flex items-start gap-2 cursor-pointer text-[#344054]">
                <input
                  type="checkbox"
                  checked={backupAck}
                  onChange={(e) => setBackupAck(e.target.checked)}
                  className="mt-0.5"
                />
                <span>{rt.ackLabel}</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={confirmCode}
                  onChange={(e) => setConfirmCode(e.target.value)}
                  placeholder={rt.codePlaceholder}
                  className="flex-1 h-9 px-3 border border-[#D0D5DD] rounded-md font-mono text-xs"
                />
                <button
                  type="button"
                  disabled={resetBusy || !backupAck || !backupDownloaded || confirmCode.trim() !== 'RESET_DEMO_ONCE_TIM_LAUNCH'}
                  onClick={() => void handleExecuteReset()}
                  className="h-9 px-4 bg-[#B42318] text-white font-semibold rounded-md text-xs cursor-pointer disabled:opacity-50"
                >
                  {rt.execBtn}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="flex flex-wrap gap-1.5">
        {(['all', 'users', 'catalog', 'commerce', 'finance', 'trust', 'platform'] as AdminCat[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setCat(k)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              cat === k ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467] hover:border-[#155EEF]'
            }`}
          >
            {CAT_LABELS[k][locale]}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((m) => (
          <div key={m.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-mono text-[#667085]">{m.id}</span>
                <span className="px-2 py-0.5 rounded bg-[#F9FAFB] border border-[#E4E7EC] text-[#475467]">
                  {PILLAR_STATUS_LABELS[m.status][locale]}
                </span>
              </div>
              <h2 className="text-sm font-bold text-[#101828]">{m.name[locale]}</h2>
              <p className="text-xs text-[#475467]">{m.scope[locale]}</p>
              <p className="text-[11px] text-[#667085]">
                {c.roleLabel}: <span className="font-mono text-[#101828]">{m.requiredRole}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(m.route)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer w-fit"
            >
              {c.openBtn}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

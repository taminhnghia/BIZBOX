import { useMemo, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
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
    eyebrow: 'Trung tâm quản trị · BIZBOX 360 V19.0.0-RC.1',
    title: '30 nhóm chức năng quản trị toàn hệ sinh thái',
    subtitle: 'Áp dụng phân quyền theo vai trò và phạm vi tổ chức. Mọi kiểm tra quyền quan trọng đều thực thi tại máy chủ, không chỉ ẩn nút trên giao diện.',
    roleLabel: 'Vai trò tối thiểu',
    openBtn: 'Mở mô-đun',
  },
  en: {
    eyebrow: 'Administration Center · BIZBOX 360 V19.0.0-RC.1',
    title: '30 Ecosystem Administration Modules',
    subtitle: 'Enforces role-based and tenant-scoped governance with server-side authorization checks beyond UI visibility.',
    roleLabel: 'Minimum role',
    openBtn: 'Open module',
  },
  zh: {
    eyebrow: '管理中心 · BIZBOX 360 V19.0.0-RC.1',
    title: '30项生态系统管理功能组',
    subtitle: '执行基于角色与租户范围的权限控制，关键操作均在服务端完成校验。',
    roleLabel: '最低权限',
    openBtn: '进入模块',
  },
  ja: {
    eyebrow: '管理センター · BIZBOX 360 V19.0.0-RC.1',
    title: '30の管理機能グループ',
    subtitle: 'ロールおよび組織単位の権限制御をUIだけでなくサーバー側で厳格に検証します。',
    roleLabel: '必要ロール',
    openBtn: '開く',
  },
  ko: {
    eyebrow: '관리 센터 · BIZBOX 360 V19.0.0-RC.1',
    title: '30개 통합 관리 기능 그룹',
    subtitle: '역할 및 조직 범위 기반 권한 제어를 화면 숨김이 아닌 서버 측에서 검증합니다.',
    roleLabel: '최소 역할',
    openBtn: '모듈 열기',
  },
};

export function AdminCenter30View() {
  const { locale, navigate } = useApp();
  const c = COPY[locale] ?? COPY.vi;
  const [cat, setCat] = useState<AdminCat>('all');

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

import { useMemo, useState } from 'react';
import {
  Building2,
  Copy,
  Factory,
  Globe,
  Mail,
  MapPin,
  Package,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { QrCodeSvg } from '../components/QrCodeSvg';
import {
  V15_BUSINESSES_EXPANSION,
  V15_SUPPLIER_ROLE_LABELS,
  type V15DemoBusiness,
} from '../data/v15MasterData';
import { V14_SECTOR_LABELS } from '../data/v14CatalogExpansion';
import type { Locale } from '../data/types';

interface Props {
  slug?: string;
}

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    unverified: string;
    copyLink: string;
    copied: string;
    shareTitle: string;
    legalLabel: string;
    sectorLabel: string;
    roleLabel: string;
    capacityLabel: string;
    productsLabel: string;
    servicesLabel: string;
    branchesLabel: string;
    factoriesLabel: string;
    certsLabel: string;
    collabLabel: string;
    contactLabel: string;
    trustLabel: string;
    trustValue: string;
    rfqBtn: string;
    backList: string;
    noCerts: string;
    showing: (n: number, total: number) => string;
    loadMore: string;
    claimBtn: string;
    claimTitle: string;
    claimDesc: string;
    claimEmailLabel: string;
    claimTaxLabel: string;
    claimMethodLabel: string;
    claimMethodDomain: string;
    claimMethodDocs: string;
    claimConfirmLabel: string;
    claimSubmitBtn: string;
    claimSubmitted: string;
    claimPendingBadge: string;
  }
> = {
  vi: {
    eyebrow: 'Business 360 · Hồ sơ công khai có mã QR',
    title: 'Hồ sơ doanh nghiệp toàn diện',
    subtitle: 'Tổng hợp thông tin pháp nhân, ngành nghề, năng lực, sản phẩm, dịch vụ, chi nhánh, nhà máy, nhu cầu hợp tác và chia sẻ nhanh bằng liên kết hoặc mã QR.',
    searchPlaceholder: 'Tìm doanh nghiệp theo tên, mã, khu vực...',
    unverified: 'Dữ liệu mẫu chưa xác thực pháp nhân',
    copyLink: 'Sao chép đường dẫn',
    copied: 'Đã sao chép đường dẫn hồ sơ công khai',
    shareTitle: 'Chia sẻ hồ sơ bằng mã QR',
    legalLabel: 'Phân loại pháp nhân',
    sectorLabel: 'Ngành nghề',
    roleLabel: 'Vai trò chuỗi cung ứng',
    capacityLabel: 'Năng lực đáp ứng',
    productsLabel: 'Sản phẩm chủ lực',
    servicesLabel: 'Dịch vụ cung ứng',
    branchesLabel: 'Số chi nhánh',
    factoriesLabel: 'Số nhà máy',
    certsLabel: 'Chứng nhận tham khảo',
    collabLabel: 'Nhu cầu hợp tác',
    contactLabel: 'Liên hệ được phép công khai',
    trustLabel: 'Trạng thái tín nhiệm',
    trustValue: 'Chưa đủ bằng chứng xác minh thực tế',
    rfqBtn: 'Gửi yêu cầu báo giá',
    backList: 'Xem toàn bộ danh sách',
    noCerts: 'Chưa có chứng nhận được kiểm duyệt',
    showing: (n, t) => `Đang hiển thị ${n} / ${t} doanh nghiệp mẫu`,
    loadMore: 'Xem thêm 24 doanh nghiệp',
    claimBtn: 'Nhận quyền quản lý hồ sơ',
    claimTitle: 'Yêu cầu xác minh quyền sở hữu hồ sơ',
    claimDesc: 'Quyền quản lý chỉ được cấp sau khi quản trị viên kiểm duyệt hồ sơ pháp lý hoặc xác thực tên miền doanh nghiệp. Dữ liệu cá nhân luôn được giữ riêng tư.',
    claimEmailLabel: 'Email doanh nghiệp',
    claimTaxLabel: 'Mã số thuế / Số ĐKKD',
    claimMethodLabel: 'Phương thức xác minh',
    claimMethodDomain: 'Xác thực email theo tên miền chính thức',
    claimMethodDocs: 'Đối chiếu giấy chứng nhận đăng ký doanh nghiệp',
    claimConfirmLabel: 'Tôi xác nhận là người đại diện được ủy quyền và hiểu rằng yêu cầu sẽ ở trạng thái chờ duyệt.',
    claimSubmitBtn: 'Gửi yêu cầu xác minh',
    claimSubmitted: 'Đã ghi nhận yêu cầu nhận quyền quản lý ở trạng thái chờ kiểm duyệt.',
    claimPendingBadge: 'Đang chờ xác minh quyền sở hữu',
  },
  en: {
    eyebrow: 'Business 360 · Shareable QR Profile',
    title: 'Comprehensive Business Profiles',
    subtitle: 'Consolidated legal info, sector, capacity, products, services, branches, factories, collaboration needs, and shareable QR links.',
    searchPlaceholder: 'Search businesses by name, code, or city...',
    unverified: 'Synthetic demo record — unverified',
    copyLink: 'Copy profile link',
    copied: 'Public profile URL copied',
    shareTitle: 'Share via QR code',
    legalLabel: 'Record classification',
    sectorLabel: 'Industry sector',
    roleLabel: 'Supply chain role',
    capacityLabel: 'Fulfillment capacity',
    productsLabel: 'Core products',
    servicesLabel: 'Core services',
    branchesLabel: 'Branches',
    factoriesLabel: 'Factories',
    certsLabel: 'Reference certifications',
    collabLabel: 'Collaboration needs',
    contactLabel: 'Approved public contact',
    trustLabel: 'Trust status',
    trustValue: 'Insufficient real-world evidence',
    rfqBtn: 'Send RFQ',
    backList: 'Browse all profiles',
    noCerts: 'No verified certificates attached',
    showing: (n, t) => `Showing ${n} / ${t} demo businesses`,
    loadMore: 'Load 24 more',
    claimBtn: 'Claim profile ownership',
    claimTitle: 'Profile Ownership Verification Request',
    claimDesc: 'Ownership is granted only after administrator review of business registration records or corporate domain verification. Personal data remains private.',
    claimEmailLabel: 'Corporate email',
    claimTaxLabel: 'Tax ID / Registration number',
    claimMethodLabel: 'Verification method',
    claimMethodDomain: 'Verify via official corporate email domain',
    claimMethodDocs: 'Manual review of business registration documents',
    claimConfirmLabel: 'I confirm I am an authorized representative and understand this request remains pending review.',
    claimSubmitBtn: 'Submit verification request',
    claimSubmitted: 'Ownership claim recorded as pending verification.',
    claimPendingBadge: 'Ownership claim pending review',
  },
  zh: {
    eyebrow: 'Business 360 · 二维码公开档案',
    title: '全方位企业档案',
    subtitle: '汇总主体信息、行业、产能、产品、服务、分支、工厂、合作需求及可分享二维码链接。',
    searchPlaceholder: '按名称、编号或城市搜索...',
    unverified: '演示样本 — 未经核验',
    copyLink: '复制公开链接',
    copied: '已复制企业公开链接',
    shareTitle: '二维码分享',
    legalLabel: '档案类型',
    sectorLabel: '所属行业',
    roleLabel: '供应链角色',
    capacityLabel: '交付能力',
    productsLabel: '主营产品',
    servicesLabel: '提供服务',
    branchesLabel: '分支机构数',
    factoriesLabel: '工厂数量',
    certsLabel: '参考资质',
    collabLabel: '合作需求',
    contactLabel: '公开联系邮箱',
    trustLabel: '信用状态',
    trustValue: '实体验证凭证不足',
    rfqBtn: '发起询价',
    backList: '返回全部档案',
    noCerts: '暂无已审核证书',
    showing: (n, t) => `当前显示 ${n} / ${t} 家演示企业`,
    loadMore: '再加载24家',
    claimBtn: '申请认领档案',
    claimTitle: '企业档案所有权核验申请',
    claimDesc: '仅在管理员核验营业执照或企业域名邮箱后才会授予管理权限，个人隐私信息不会公开。',
    claimEmailLabel: '企业邮箱',
    claimTaxLabel: '税号 / 注册号',
    claimMethodLabel: '核验方式',
    claimMethodDomain: '官方企业域名邮箱验证',
    claimMethodDocs: '人工审核营业注册材料',
    claimConfirmLabel: '本人确认系授权代表，并知悉申请将处于待审核状态。',
    claimSubmitBtn: '提交核验申请',
    claimSubmitted: '已记录档案认领申请（待核验）。',
    claimPendingBadge: '所有权核验审核中',
  },
  ja: {
    eyebrow: 'Business 360 · QR共有プロフィール',
    title: '包括的企業プロフィール',
    subtitle: '法人情報・業種・供給能力・製品・サービス・拠点・工場・協業ニーズとQR共有リンクを一元表示します。',
    searchPlaceholder: '企業名・コード・地域で検索...',
    unverified: 'デモデータ — 未検証',
    copyLink: '共有リンクをコピー',
    copied: '公開プロフィールURLをコピーしました',
    shareTitle: 'QRコードで共有',
    legalLabel: 'レコード区分',
    sectorLabel: '業種',
    roleLabel: '役割区分',
    capacityLabel: '対応能力',
    productsLabel: '主な製品',
    servicesLabel: '提供サービス',
    branchesLabel: '拠点数',
    factoriesLabel: '工場数',
    certsLabel: '参考認証',
    collabLabel: '協業ニーズ',
    contactLabel: '公開連絡先',
    trustLabel: '信頼ステータス',
    trustValue: '実地証憑が不足しています',
    rfqBtn: '見積依頼を送る',
    backList: '一覧へ戻る',
    noCerts: '審査済み認証なし',
    showing: (n, t) => `${t} 社中 ${n} 社を表示中`,
    loadMore: 'さらに24社表示',
    claimBtn: 'プロフィール管理権を申請',
    claimTitle: 'プロフィール所有権の確認申請',
    claimDesc: '管理者が登記情報または法人ドメインを確認した後に管理権限が付与されます。個人情報は公開されません。',
    claimEmailLabel: '法人メールアドレス',
    claimTaxLabel: '法人番号 / 税務番号',
    claimMethodLabel: '確認方法',
    claimMethodDomain: '公式ドメインメール認証',
    claimMethodDocs: '法人登記書類の目視審査',
    claimConfirmLabel: '私は正当な権限を持つ担当者であり、申請が審査待ちになることを理解します。',
    claimSubmitBtn: '確認申請を送信',
    claimSubmitted: '所有権申請を審査待ちとして記録しました。',
    claimPendingBadge: '所有権確認の審査待ち',
  },
  ko: {
    eyebrow: 'Business 360 · QR 공유 프로필',
    title: '종합 기업 프로필',
    subtitle: '법인 정보, 업종, 역량, 상품, 서비스, 지사, 공장, 협력 수요와 QR 공유 링크를 통합 제공합니다.',
    searchPlaceholder: '기업명, 코드 또는 지역 검색...',
    unverified: '데모 데이터 — 미검증',
    copyLink: '프로필 링크 복사',
    copied: '공개 프로필 링크가 복사되었습니다',
    shareTitle: 'QR 코드로 공유',
    legalLabel: '데이터 분류',
    sectorLabel: '산업 분야',
    roleLabel: '공급망 역할',
    capacityLabel: '공급 역량',
    productsLabel: '주요 상품',
    servicesLabel: '제공 서비스',
    branchesLabel: '지사 수',
    factoriesLabel: '공장 수',
    certsLabel: '참고 인증',
    collabLabel: '협력 수요',
    contactLabel: '공개 연락처',
    trustLabel: '신뢰 상태',
    trustValue: '실제 검증 증빙 부족',
    rfqBtn: '견적 요청',
    backList: '전체 목록 보기',
    noCerts: '검증된 인증서 없음',
    showing: (n, t) => `총 ${t}개 중 ${n}개 표시 중`,
    loadMore: '24개 더 보기',
    claimBtn: '프로필 관리 권한 요청',
    claimTitle: '프로필 소유권 인증 요청',
    claimDesc: '관리자가 사업자 정보 또는 공식 도메인 이메일을 검증한 뒤에만 관리 권한이 부여되며 개인정보는 공개되지 않습니다.',
    claimEmailLabel: '기업 이메일',
    claimTaxLabel: '사업자등록번호 / 세무번호',
    claimMethodLabel: '인증 방식',
    claimMethodDomain: '공식 기업 도메인 이메일 인증',
    claimMethodDocs: '사업자등록 증빙 서류 검토',
    claimConfirmLabel: '권한이 있는 담당자임을 확인하며 요청이 검토 대기 상태가 됨을 이해합니다.',
    claimSubmitBtn: '인증 요청 제출',
    claimSubmitted: '소유권 인증 요청이 검토 대기로 접수되었습니다.',
    claimPendingBadge: '소유권 인증 검토 대기 중',
  },
};

export function Business360ProfileView({ slug }: Props) {
  const { locale, navigate, toast } = useApp();
  const { session } = useAuth();
  const accessToken = session?.accessToken ?? null;
  const c = COPY[locale] ?? COPY.vi;
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(24);
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimEmail, setClaimEmail] = useState('');
  const [claimTaxId, setClaimTaxId] = useState('');
  const [claimMethod, setClaimMethod] = useState<'domain' | 'docs'>('domain');
  const [claimConfirmed, setClaimConfirmed] = useState(false);
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimedSlugs, setClaimedSlugs] = useState<string[]>([]);

  const selected: V15DemoBusiness | undefined = useMemo(() => {
    if (!slug) return undefined;
    const clean = slug.toLowerCase();
    return V15_BUSINESSES_EXPANSION.find((b) => b.slug === clean || b.id.toLowerCase() === clean);
  }, [slug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return V15_BUSINESSES_EXPANSION;
    return V15_BUSINESSES_EXPANSION.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        V14_SECTOR_LABELS[b.sector][locale].toLowerCase().includes(q)
    );
  }, [query, locale]);

  if (selected) {
    const shareUrl = `https://bizbox-nine.vercel.app/business-360/${selected.slug}`;
    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        // Clipboard fallback ignored
      }
      toast(c.copied, 'success');
    };

    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
        <button
          type="button"
          onClick={() => navigate('/business-360')}
          className="px-3 py-1.5 text-xs font-medium bg-white border border-[#D0D5DD] rounded-md text-[#344054] hover:border-[#155EEF] cursor-pointer"
        >
          ← {c.backList}
        </button>

        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-medium bg-[#FFFAEB] text-[#B54708] border border-[#FEDF89] rounded">
              <ShieldAlert className="w-3.5 h-3.5" />
              {c.unverified}
            </span>
            <h1 className="text-2xl font-bold text-[#101828]">{selected.name}</h1>
            <p className="text-sm text-[#475467]">{selected.tagline[locale]}</p>
            <div className="flex flex-wrap gap-4 text-xs text-[#475467] pt-1">
              <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#155EEF]" />{selected.city} ({selected.country})</span>
              <span className="inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-[#155EEF]" />{V15_SUPPLIER_ROLE_LABELS[selected.supplierRole][locale]}</span>
              <span className="inline-flex items-center gap-1"><Globe className="w-3.5 h-3.5 text-[#155EEF]" />{V14_SECTOR_LABELS[selected.sector][locale]}</span>
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/rfq')}
                className="px-4 py-2 text-xs font-semibold bg-[#155EEF] text-white rounded-md hover:bg-[#1047B8] cursor-pointer"
              >
                {c.rfqBtn}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white border border-[#D0D5DD] text-[#101828] rounded-md hover:border-[#155EEF] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {c.copyLink}
              </button>
              <button
                type="button"
                onClick={() => setClaimOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#F9FAFB] border border-[#D0D5DD] text-[#344054] rounded-md hover:border-[#155EEF] cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#155EEF]" />
                {c.claimBtn}
              </button>
            </div>
            {claimedSlugs.includes(selected.slug) && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#175CD3] bg-[#EFF8FF] border border-[#B2DDFF] rounded px-3 py-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                {c.claimPendingBadge}
              </p>
            )}
          </div>

          <div className="lg:col-span-4 bg-[#F9FAFB] border border-[#E4E7EC] rounded-lg p-4 flex flex-col items-center gap-2 text-center">
            <p className="text-xs font-semibold text-[#101828]">{c.shareTitle}</p>
            <QrCodeSvg code={shareUrl} size={148} />
            <p className="text-[11px] font-mono text-[#667085] break-all">{shareUrl}</p>
          </div>
        </section>

        {claimOpen && (
          <section className="bg-white border border-[#155EEF] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#101828]">{c.claimTitle}</h2>
            <p className="text-xs text-[#475467]">{c.claimDesc}</p>
            <form
              className="grid sm:grid-cols-2 gap-3 text-xs"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!claimEmail.trim() || !claimConfirmed) return;
                setClaimBusy(true);
                setClaimError(null);
                try {
                  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
                  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
                  const resp = await fetch('/api/v1/directory/claims', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                      action: 'submit',
                      requestedCompanyName: selected.name,
                      requestedTaxId: claimTaxId.trim() || null,
                      workEmail: claimEmail.trim(),
                      claimMethod: claimMethod === 'docs' ? 'verification_doc' : 'domain_email',
                      idempotencyKey: `claim-${selected.slug}-${claimEmail.trim().toLowerCase()}`,
                    }),
                  });
                  const data = await resp.json();
                  if (!resp.ok) {
                    setClaimError(data.error || 'Không thể gửi yêu cầu xác minh.');
                    return;
                  }
                  setClaimedSlugs((prev) => (prev.includes(selected.slug) ? prev : [...prev, selected.slug]));
                  setClaimOpen(false);
                  setClaimConfirmed(false);
                  toast(
                    Array.isArray(data.warnings) && data.warnings.length > 0
                      ? `${c.claimSubmitted} (${data.warnings[0]})`
                      : c.claimSubmitted,
                    'success'
                  );
                } catch {
                  setClaimError('Lỗi kết nối khi gửi yêu cầu xác minh.');
                } finally {
                  setClaimBusy(false);
                }
              }}
            >
              {claimError && (
                <p className="sm:col-span-2 p-2.5 bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] rounded">
                  {claimError}
                </p>
              )}
              <label className="space-y-1">
                <span className="font-medium text-[#344054]">{c.claimEmailLabel}</span>
                <input
                  type="email"
                  required
                  value={claimEmail}
                  onChange={(e) => setClaimEmail(e.target.value)}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#344054]">{c.claimTaxLabel}</span>
                <input
                  type="text"
                  value={claimTaxId}
                  onChange={(e) => setClaimTaxId(e.target.value)}
                  placeholder="Tùy chọn nếu xác minh bằng giấy tờ khác"
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md font-mono"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#344054]">{c.claimMethodLabel}</span>
                <select
                  value={claimMethod}
                  onChange={(e) => setClaimMethod(e.target.value === 'docs' ? 'docs' : 'domain')}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white"
                >
                  <option value="domain">{c.claimMethodDomain}</option>
                  <option value="docs">{c.claimMethodDocs}</option>
                </select>
              </label>
              <label className="flex items-start gap-2 sm:col-span-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={claimConfirmed}
                  onChange={(e) => setClaimConfirmed(e.target.checked)}
                  className="mt-0.5"
                />
                <span className="text-[#475467]">{c.claimConfirmLabel}</span>
              </label>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={!claimConfirmed || !claimEmail.trim() || claimBusy}
                  className="px-4 py-2 text-xs font-semibold bg-[#155EEF] text-white rounded-md hover:bg-[#1047B8] disabled:opacity-50 cursor-pointer"
                >
                  {claimBusy ? '...' : c.claimSubmitBtn}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
            <p className="text-[#667085] font-medium">{c.capacityLabel}</p>
            <p className="text-[#101828] font-semibold">{selected.capacityNote[locale]}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
            <p className="text-[#667085] font-medium flex items-center gap-1"><Package className="w-3.5 h-3.5" />{c.productsLabel}</p>
            <p className="text-[#101828]">{selected.productsSummary[locale]}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
            <p className="text-[#667085] font-medium flex items-center gap-1"><Wrench className="w-3.5 h-3.5" />{c.servicesLabel}</p>
            <p className="text-[#101828]">{selected.servicesSummary[locale]}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
            <p className="text-[#667085] font-medium flex items-center gap-1"><Factory className="w-3.5 h-3.5" />{c.branchesLabel} / {c.factoriesLabel}</p>
            <p className="text-[#101828] font-mono font-semibold">{selected.branchCount} / {selected.factoryCount}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
            <p className="text-[#667085] font-medium">{c.certsLabel}</p>
            <p className="text-[#101828]">{selected.certifications.length > 0 ? selected.certifications.join(', ') : c.noCerts}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
            <p className="text-[#667085] font-medium">{c.trustLabel}</p>
            <p className="text-[#B54708] font-semibold">{c.trustValue}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1 md:col-span-2">
            <p className="text-[#667085] font-medium">{c.collabLabel}</p>
            <p className="text-[#101828]">{selected.collaborationNeeds[locale]}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
            <p className="text-[#667085] font-medium flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{c.contactLabel}</p>
            <p className="text-[#101828] font-mono">{selected.publicEmail}</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">{c.eyebrow}</p>
        <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#155EEF]" />
          {c.title}
        </h1>
        <p className="text-sm text-[#475467] max-w-3xl">{c.subtitle}</p>
      </section>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            className="w-full h-9 pl-9 pr-3 border border-[#D0D5DD] rounded-md text-xs text-[#101828]"
          />
        </div>
        <span className="text-xs text-[#667085]">{c.showing(Math.min(limit, filtered.length), filtered.length)}</span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.slice(0, limit).map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => navigate(`/business-360/${b.slug}`)}
            className="text-left bg-white border border-[#E4E7EC] rounded-lg p-4 hover:border-[#155EEF] transition space-y-2 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-mono text-[#667085]">{b.code}</span>
              <span className="px-2 py-0.5 rounded bg-[#F2F4F7] text-[#344054] font-medium">{b.country}</span>
            </div>
            <h2 className="text-sm font-bold text-[#101828]">{b.name}</h2>
            <p className="text-xs text-[#475467]">{V15_SUPPLIER_ROLE_LABELS[b.supplierRole][locale]} · {V14_SECTOR_LABELS[b.sector][locale]}</p>
            <p className="text-[11px] text-[#667085] flex items-center gap-1"><MapPin className="w-3 h-3" />{b.city}</p>
          </button>
        ))}
      </div>

      {limit < filtered.length && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setLimit((prev) => prev + 24)}
            className="px-4 py-2 text-xs font-semibold bg-white border border-[#D0D5DD] rounded-md hover:border-[#155EEF] cursor-pointer"
          >
            {c.loadMore}
          </button>
        </div>
      )}
    </div>
  );
}

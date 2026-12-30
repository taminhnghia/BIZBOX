import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  GitCompare,
  Handshake,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Store,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useEcosystem } from '../context/EcosystemContext';
import { SafeImage } from '../components/SafeImage';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { computeCompanyCompleteness } from '../lib/ecosystemEngine';
import { isDemoMode } from '../lib/runtimeMode';
import type { CompanyTemplateType } from '../data/ecosystemTypes';

const BizboxMap = lazy(() =>
  import('../components/BizboxMap').then((m) => ({ default: m.BizboxMap }))
);

export function CompanyShowroomView({ slug }: { slug: string }) {
  const { navigate, toast } = useApp();
  const {
    companies,
    contactSpheres,
    productSpheres,
    powerTeams,
    followedCompanyIds,
    savedCompanyIds,
    comparedCompanyIds,
    followCompany,
    toggleSaveCompany,
    toggleCompareCompany,
  } = useEcosystem();

  const [tab, setTab] = useState<'overview' | 'products' | 'spheres' | 'locations' | 'resources'>('overview');

  const company = useMemo(() => companies.find((c) => c.slug === slug), [companies, slug]);

  if (!company) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-16 text-center space-y-4">
        <Building2 className="w-10 h-10 text-[#667085] mx-auto" />
        <h1 className="text-xl font-bold text-[#101828]">Không tìm thấy hồ sơ doanh nghiệp</h1>
        <p className="text-sm text-[#475467]">Đường dẫn "{slug}" không tồn tại trong danh bạ DEMO.</p>
        <button
          type="button"
          onClick={() => navigate('/directory')}
          className="h-10 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer"
        >
          Quay lại Danh bạ Doanh nghiệp
        </button>
      </div>
    );
  }

  const isFollowed = followedCompanyIds.includes(company.id);
  const isSaved = savedCompanyIds.includes(company.id);
  const isCompared = comparedCompanyIds.includes(company.id);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-6 space-y-6 pb-20">
      <button
        type="button"
        onClick={() => navigate('/directory')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475467] hover:text-[#155EEF] cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Danh bạ doanh nghiệp
      </button>

      {/* Showroom Hero Header */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
        <div className="h-44 lg:h-52 bg-[#F5F7FA] relative border-b border-[#E4E7EC]">
          <SafeImage src={company.coverImage} alt={company.tradingName} fallbackLabel={company.tradingName} />
        </div>
        <div className="p-6 flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-start gap-4 min-w-0 max-w-3xl">
            <div
              className="w-16 h-16 rounded-lg text-white font-bold text-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: company.logoColor }}
            >
              {company.logoInitials}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-[#101828]">{company.tradingName}</h1>
                {company.verificationStatus === 'verified_demo' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#ECFDF3] text-[#067647] border border-[#ABEFC6] rounded">
                    <CheckCircle2 className="w-3 h-3" />
                    Xác thực DEMO
                  </span>
                )}
                {company.verificationStatus === 'awaiting_approved_assets' && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#FFF4E5] text-[#B54708] border border-[#FDB022] rounded">
                    Đang chờ tư liệu chính thức
                  </span>
                )}
              </div>
              <p className="text-xs text-[#667085]">{company.legalName} · MST: {company.taxCode}</p>
              <p className="text-sm text-[#344054] pt-1">{company.tagline}</p>
              <p className="text-[11px] text-[#667085] pt-1">
                {company.city} · Thành lập {company.establishedYear} · Nguồn: {company.provenance} · Cập nhật: {company.lastUpdated}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-center">
              <QrCodeSvg code={`BIZBOX-CO:${company.slug}`} size={72} />
              <p className="text-[10px] text-[#667085] mt-1 font-mono">QR Showroom</p>
            </div>
          </div>
        </div>

        {/* Action Strip */}
        <div className="px-6 py-4 bg-[#F5F7FA] border-t border-[#E4E7EC] flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/rfq')}
            className="h-9 px-3.5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Yêu cầu báo giá
          </button>
          <button
            type="button"
            onClick={() => navigate('/referrals')}
            className="h-9 px-3.5 bg-[#FF7500] text-white text-xs font-semibold rounded-md hover:bg-[#E06600] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Handshake className="w-3.5 h-3.5" />
            Giới thiệu khách hàng / đối tác
          </button>
          <button
            type="button"
            onClick={() => navigate('/meetings')}
            className="h-9 px-3.5 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-medium rounded-md hover:border-[#155EEF] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            Đặt lịch họp 1-1
          </button>
          {company.hasMarketplaceStorefront && company.storefrontRoute && (
            <button
              type="button"
              onClick={() => navigate(company.storefrontRoute!)}
              className="h-9 px-3.5 bg-[#101828] text-white text-xs font-medium rounded-md inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" />
              Mở gian hàng
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              followCompany(company.id);
              toast(isFollowed ? 'Đã bỏ theo dõi doanh nghiệp' : 'Đã theo dõi doanh nghiệp', 'info');
            }}
            className={`h-9 px-3 text-xs font-medium rounded-md border inline-flex items-center gap-1.5 cursor-pointer ${
              isFollowed ? 'bg-[#EFF8FF] border-[#155EEF] text-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#101828]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            {isFollowed ? 'Đang theo dõi' : 'Theo dõi'}
          </button>
          <button
            type="button"
            onClick={() => toggleSaveCompany(company.id)}
            className={`h-9 px-3 text-xs font-medium rounded-md border inline-flex items-center gap-1.5 cursor-pointer ${
              isSaved ? 'bg-[#FFF4E5] border-[#FF7500] text-[#B54708]' : 'bg-white border-[#D0D5DD] text-[#101828]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isSaved ? 'Đã lưu' : 'Lưu'}
          </button>
          <button
            type="button"
            onClick={() => toggleCompareCompany(company.id)}
            className={`h-9 px-3 text-xs font-medium rounded-md border inline-flex items-center gap-1.5 cursor-pointer ${
              isCompared ? 'bg-[#EFF8FF] border-[#155EEF] text-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#101828]'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            So sánh
          </button>
          <button
            type="button"
            onClick={() => toast(`Kênh liên hệ mẫu: ${company.representativeName} (${company.email})`, 'info')}
            className="h-9 px-3 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-medium rounded-md inline-flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Liên hệ
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {[
          { id: 'overview', label: 'Tổng quan & Business DNA' },
          { id: 'products', label: 'Sản phẩm & Năng lực' },
          { id: 'spheres', label: 'Spheres & Power Teams' },
          { id: 'locations', label: 'Bản đồ địa điểm' },
          { id: 'resources', label: 'Dự án, Tài liệu & Tuyển dụng' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
              tab === t.id ? 'bg-[#155EEF] text-white' : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#101828] mb-2">Giới thiệu doanh nghiệp</h2>
              <p className="text-sm text-[#344054] leading-relaxed">{company.description}</p>
              <p className="text-xs text-[#667085] mt-2">{company.history}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#E4E7EC] text-xs">
              <div className="p-4 bg-[#F5F7FA] rounded-lg border border-[#E4E7EC] space-y-1.5">
                <p className="font-bold text-[#101828]">Khách hàng mục tiêu (ICP)</p>
                <p className="text-[#475467]">{company.dna.idealCustomerProfile}</p>
              </div>
              <div className="p-4 bg-[#F5F7FA] rounded-lg border border-[#E4E7EC] space-y-1.5">
                <p className="font-bold text-[#101828]">Lời giới thiệu lý tưởng (Ideal Referral)</p>
                <p className="text-[#475467]">{company.dna.idealReferralProfile}</p>
              </div>
              <div className="p-4 bg-[#EFF8FF] rounded-lg border border-[#B2DDFF] space-y-1.5">
                <p className="font-bold text-[#175CD3]">Nhu cầu hợp tác hiện tại</p>
                <ul className="list-disc pl-4 text-[#101828] space-y-0.5">
                  {company.dna.currentNeeds.length > 0 ? company.dna.currentNeeds.map((n) => <li key={n}>{n}</li>) : <li>Đang cập nhật</li>}
                </ul>
              </div>
              <div className="p-4 bg-[#ECFDF3] rounded-lg border border-[#ABEFC6] space-y-1.5">
                <p className="font-bold text-[#067647]">Ưu đãi / Đề nghị hợp tác</p>
                <ul className="list-disc pl-4 text-[#101828] space-y-0.5">
                  {company.dna.currentOffers.length > 0 ? company.dna.currentOffers.map((o) => <li key={o}>{o}</li>) : <li>Liên hệ qua RFQ</li>}
                </ul>
              </div>
            </div>
          </div>
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5 text-xs">
              <h3 className="text-sm font-bold text-[#101828]">Thông tin đại diện & Minh bạch</h3>
              <p><span className="text-[#667085]">Đại diện:</span> <strong>{company.representativeName}</strong></p>
              <p><span className="text-[#667085]">Chức danh:</span> {company.representativeTitle}</p>
              <p><span className="text-[#667085]">Phạm vi phục vụ:</span> {company.dna.geographicCoverage.join(', ')}</p>
              <p><span className="text-[#667085]">Gói hiển thị:</span> <span className="font-mono">{company.paidPlanTier}</span> (tách biệt khỏi tích xác thực)</p>
              <p className="pt-2 border-t border-[#E4E7EC] text-[11px] text-[#667085]">{company.imageRightsNote}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 grid md:grid-cols-2 gap-6 text-xs">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#101828]">Sản phẩm & Dịch vụ cung ứng</h2>
            <div className="flex flex-wrap gap-2">
              {company.dna.productsServices.map((p) => (
                <span key={p} className="px-3 py-1.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded font-medium text-[#101828]">
                  {p}
                </span>
              ))}
            </div>
            {company.productionCapacity && (
              <p className="pt-3 text-[#475467]"><strong>Năng lực sản xuất:</strong> {company.productionCapacity}</p>
            )}
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#101828]">Chứng chỉ & Thị trường xuất khẩu</h2>
            <p className="text-[#475467]"><strong>Thị trường:</strong> {company.exportMarkets.join(', ') || 'Chưa công bố'}</p>
            <p className="text-[#475467]"><strong>Chứng chỉ (khai báo/DEMO):</strong> {company.certifications.join(' · ') || 'Chưa có tài liệu xác nhận'}</p>
          </div>
        </div>
      )}

      {tab === 'spheres' && (
        <div className="grid md:grid-cols-3 gap-5 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#101828]">Contact Spheres</h2>
            {company.contactSphereIds.map((sid) => {
              const s = contactSpheres.find((item) => item.id === sid);
              return (
                <div key={sid} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                  <p className="font-semibold text-[#155EEF]">{s?.code || sid} · {s?.nameVi}</p>
                  <p className="text-[#667085] mt-0.5">{s?.sharedCustomerSegment}</p>
                </div>
              );
            })}
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#101828]">Product Spheres</h2>
            {company.productSphereIds.map((pid) => {
              const p = productSpheres.find((item) => item.id === pid);
              return (
                <div key={pid} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                  <p className="font-semibold text-[#101828]">{p?.nameVi || pid}</p>
                  <p className="text-[#667085] mt-0.5">{p?.description}</p>
                </div>
              );
            })}
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#101828]">Power Teams</h2>
            {company.powerTeamIds.length === 0 && <p className="text-[#667085]">Chưa tham gia Power Team nào.</p>}
            {company.powerTeamIds.map((tid) => {
              const pt = powerTeams.find((item) => item.id === tid);
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => navigate('/power-teams')}
                  className="w-full text-left p-3 bg-[#FFF4E5] border border-[#FDB022] rounded cursor-pointer hover:border-[#FF7500]"
                >
                  <p className="font-semibold text-[#7A2E0E]">{pt?.nameVi || tid}</p>
                  <p className="text-[#667085] mt-0.5">{pt?.targetScenario}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'locations' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap gap-3">
            {company.locations.map((loc) => (
              <div key={loc.id} className="px-3 py-2 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-xs flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#155EEF]" />
                <span><strong>{loc.label}:</strong> {loc.address}</span>
              </div>
            ))}
          </div>
          <Suspense fallback={<div className="h-[360px] bg-[#F5F7FA] rounded animate-pulse" />}>
            <BizboxMap
              markers={company.locations.map((loc) => ({
                id: loc.id,
                title: `${company.tradingName} — ${loc.label}`,
                subtitle: loc.address,
                badgeText: company.logoInitials,
                category: 'supplier',
                coord: loc.coord,
                isDemoCoord: company.isDemo,
              }))}
              center={company.locations[0]?.coord}
              zoom={13}
              heightClass="h-[360px]"
            />
          </Suspense>
        </div>
      )}

      {tab === 'resources' && (
        <div className="grid md:grid-cols-3 gap-5 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#101828]">Dự án tiêu biểu</h2>
            {company.projects.length === 0 ? (
              <p className="text-[#667085]">Chưa có dự án công bố.</p>
            ) : (
              company.projects.map((p) => (
                <div key={p.title} className="p-3 bg-[#F5F7FA] rounded border border-[#E4E7EC]">
                  <p className="font-semibold text-[#101828]">{p.title} ({p.year})</p>
                  <p className="text-[#475467] mt-0.5">{p.summary}</p>
                </div>
              ))
            )}
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#101828]">Tài liệu / Catalogue</h2>
            {company.brochures.length === 0 ? (
              <p className="text-[#667085]">Chưa có tài liệu đính kèm.</p>
            ) : (
              company.brochures.map((b) => (
                <div key={b.title} className="p-3 bg-[#F5F7FA] rounded border border-[#E4E7EC] flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#101828]">{b.title}</p>
                    <p className="text-[#667085]">{b.format} · {b.sizeLabel}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#101828]">Tin tức & Tuyển dụng</h2>
            {company.news.map((n) => (
              <div key={n.title} className="p-3 bg-[#F5F7FA] rounded border border-[#E4E7EC]">
                <p className="font-semibold text-[#101828]">{n.title}</p>
                <p className="text-[#667085]">{n.date}</p>
              </div>
            ))}
            {company.jobs.map((j) => (
              <div key={j.role} className="p-3 bg-[#EFF8FF] rounded border border-[#B2DDFF]">
                <p className="font-semibold text-[#175CD3]">{j.role}</p>
                <p className="text-[#475467]">{j.location} · {j.type}</p>
              </div>
            ))}
            {company.news.length === 0 && company.jobs.length === 0 && <p className="text-[#667085]">Chưa có thông báo mới.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

const ONBOARDING_STEPS = [
  '1. Danh tính DN',
  '2. Loại hình & Ngành',
  '3. Giới thiệu & Sản phẩm',
  '4. Khách hàng mục tiêu',
  '5. Giới thiệu & Nhu cầu',
  '6. Contact Sphere',
  '7. Xác minh & Tài liệu',
  '8. Kiểm tra & Gửi duyệt',
];

export function CompanyOnboardingView() {
  const { navigate, toast } = useApp();
  const { onboardingDraft, updateOnboardingDraft, submitOnboardingDraft, contactSpheres, productSpheres } = useEcosystem();
  const completeness = computeCompanyCompleteness(onboardingDraft);

  const handleSubmit = () => {
    const res = submitOnboardingDraft();
    if (!res.ok) {
      toast(res.error || 'Không thể gửi hồ sơ', 'warning');
      return;
    }
    toast(`Đã gửi hồ sơ doanh nghiệp ${res.company?.tradingName} vào hàng đợi kiểm duyệt.`, 'success');
    if (res.company) navigate(`/company/${res.company.slug}`);
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#155EEF]">Company Onboarding · 8 bước tự động lưu nháp</p>
            <h1 className="text-2xl font-bold text-[#101828]">Đăng ký hoặc Nhận quyền quản lý Doanh nghiệp</h1>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#667085]">Độ hoàn thiện hồ sơ</p>
            <p className="text-2xl font-bold font-mono text-[#155EEF] tabular-nums">{completeness}%</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
          {ONBOARDING_STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = onboardingDraft.step === num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => updateOnboardingDraft({ step: num })}
                className={`px-2 py-2 text-[11px] font-medium rounded border cursor-pointer truncate ${
                  active ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-[#F5F7FA] text-[#475467] border-[#E4E7EC]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5 text-sm">
        {onboardingDraft.step === 1 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Tên pháp lý doanh nghiệp *</span>
              <input value={onboardingDraft.legalName} onChange={(e) => updateOnboardingDraft({ legalName: e.target.value })} placeholder="Công ty TNHH ABC..." className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Tên thương mại / Thương hiệu *</span>
              <input value={onboardingDraft.tradingName} onChange={(e) => updateOnboardingDraft({ tradingName: e.target.value })} placeholder="ABC Office Solutions" className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Mã số thuế (tùy chọn DEMO)</span>
              <input value={onboardingDraft.taxCode} onChange={(e) => updateOnboardingDraft({ taxCode: e.target.value })} placeholder="031XXXXXXX" className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md font-mono" />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Chế độ hồ sơ</span>
              <select value={onboardingDraft.claimMode} onChange={(e) => updateOnboardingDraft({ claimMode: e.target.value as 'new' | 'claim_existing' })} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md bg-white">
                <option value="new">Tạo hồ sơ doanh nghiệp mới</option>
                <option value="claim_existing">Nhận quyền quản lý hồ sơ đã tồn tại</option>
              </select>
            </label>
          </div>
        )}

        {onboardingDraft.step === 2 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Mẫu hồ sơ</span>
              <select value={onboardingDraft.templateType} onChange={(e) => updateOnboardingDraft({ templateType: e.target.value as CompanyTemplateType })} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md bg-white">
                <option value="manufacturer">Nhà sản xuất / Nhà máy</option>
                <option value="brand_owner">Chủ thương hiệu</option>
                <option value="distributor">Nhà phân phối</option>
                <option value="trading">Thương mại B2B</option>
                <option value="service_provider">Dịch vụ doanh nghiệp</option>
                <option value="technology">Công nghệ / SaaS</option>
                <option value="exporter">Xuất khẩu</option>
                <option value="professional_service">Tư vấn chuyên môn</option>
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Ngành chính</span>
              <input value={onboardingDraft.industry} onChange={(e) => updateOnboardingDraft({ industry: e.target.value })} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
            </label>
            <label className="space-y-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-[#101828]">Thành phố / Khu vực chính</span>
              <input value={onboardingDraft.city} onChange={(e) => updateOnboardingDraft({ city: e.target.value })} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
            </label>
          </div>
        )}

        {onboardingDraft.step === 3 && (
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Slogan / Tagline</span>
              <input value={onboardingDraft.tagline} onChange={(e) => updateOnboardingDraft({ tagline: e.target.value })} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Mô tả năng lực</span>
              <textarea rows={3} value={onboardingDraft.description} onChange={(e) => updateOnboardingDraft({ description: e.target.value })} className="w-full p-3 border border-[#D0D5DD] rounded-md" />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Sản phẩm / Dịch vụ (cách nhau bởi dấu phẩy)</span>
              <input value={onboardingDraft.productsServices} onChange={(e) => updateOnboardingDraft({ productsServices: e.target.value })} placeholder="Thiết kế nội thất, Thi công VP, Bảo trì M&E" className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
            </label>
          </div>
        )}

        {onboardingDraft.step === 4 && (
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#101828]">Chân dung khách hàng mục tiêu (ICP)</span>
            <textarea rows={4} value={onboardingDraft.idealCustomerProfile} onChange={(e) => updateOnboardingDraft({ idealCustomerProfile: e.target.value })} placeholder="Doanh nghiệp SME từ 20–200 nhân sự tại TP.HCM và Hà Nội..." className="w-full p-3 border border-[#D0D5DD] rounded-md" />
          </label>
        )}

        {onboardingDraft.step === 5 && (
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Lời giới thiệu lý tưởng (Ideal Referral)</span>
              <textarea rows={3} value={onboardingDraft.idealReferralProfile} onChange={(e) => updateOnboardingDraft({ idealReferralProfile: e.target.value })} className="w-full p-3 border border-[#D0D5DD] rounded-md" />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Nhu cầu hợp tác hiện tại (cách nhau bởi dấu phẩy)</span>
              <input value={onboardingDraft.currentNeeds} onChange={(e) => updateOnboardingDraft({ currentNeeds: e.target.value })} placeholder="Tìm nhà cung cấp bao bì, Tìm đại lý miền Bắc" className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
            </label>
          </div>
        )}

        {onboardingDraft.step === 6 && (
          <div className="space-y-4 text-xs">
            <div>
              <p className="font-bold text-[#101828] mb-2">Chọn Contact Sphere (Nhóm cùng tệp khách hàng)</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto p-1">
                {contactSpheres.map((s) => {
                  const selected = onboardingDraft.contactSphereIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        updateOnboardingDraft({
                          contactSphereIds: selected
                            ? onboardingDraft.contactSphereIds.filter((id) => id !== s.id)
                            : [...onboardingDraft.contactSphereIds, s.id],
                        })
                      }
                      className={`p-2.5 text-left rounded border cursor-pointer ${
                        selected ? 'bg-[#EFF8FF] border-[#155EEF] text-[#175CD3] font-semibold' : 'bg-white border-[#E4E7EC] text-[#475467]'
                      }`}
                    >
                      {s.code} · {s.nameVi}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="font-bold text-[#101828] mb-2">Chọn Product Sphere (Nhóm sản phẩm)</p>
              <div className="flex flex-wrap gap-2">
                {productSpheres.map((p) => {
                  const selected = onboardingDraft.productSphereIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        updateOnboardingDraft({
                          productSphereIds: selected
                            ? onboardingDraft.productSphereIds.filter((id) => id !== p.id)
                            : [...onboardingDraft.productSphereIds, p.id],
                        })
                      }
                      className={`px-3 py-1.5 rounded border cursor-pointer ${
                        selected ? 'bg-[#FFF4E5] border-[#FF7500] text-[#7A2E0E] font-semibold' : 'bg-white border-[#E4E7EC] text-[#475467]'
                      }`}
                    >
                      {p.nameVi}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {onboardingDraft.step === 7 && (
          <div className="space-y-4">
            <div className="p-4 bg-[#EFF8FF] border border-[#B2DDFF] rounded-lg text-xs text-[#175CD3] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                <strong>Quy tắc độc lập:</strong> Gói thuê bao trả phí không bao giờ tự động cấp huy hiệu xác minh doanh nghiệp. Mọi hồ sơ đều qua kiểm duyệt độc lập trước khi gắn tích xác thực.
              </p>
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#101828]">Mã tham chiếu tài liệu xác minh (GPKD / Ủy quyền — DEMO)</span>
              <input value={onboardingDraft.verificationDocRef} onChange={(e) => updateOnboardingDraft({ verificationDocRef: e.target.value })} placeholder="VD: DOC-GPKD-DEMO-2026" className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md font-mono" />
            </label>
          </div>
        )}

        {onboardingDraft.step === 8 && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Kiểm tra hồ sơ trước khi gửi duyệt</h2>
            <div className="grid sm:grid-cols-2 gap-3 p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg">
              <p><strong>Tên thương mại:</strong> {onboardingDraft.tradingName || '—'}</p>
              <p><strong>Tên pháp lý:</strong> {onboardingDraft.legalName || '—'}</p>
              <p><strong>Thành phố:</strong> {onboardingDraft.city}</p>
              <p><strong>Độ hoàn thiện:</strong> {completeness}%</p>
              <p><strong>Contact Spheres:</strong> {onboardingDraft.contactSphereIds.length}</p>
              <p><strong>Chế độ:</strong> {onboardingDraft.claimMode === 'claim_existing' ? 'Nhận quyền hồ sơ cũ' : 'Tạo mới'}</p>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#E4E7EC] flex items-center justify-between">
          <button
            type="button"
            disabled={onboardingDraft.step <= 1}
            onClick={() => updateOnboardingDraft({ step: Math.max(1, onboardingDraft.step - 1) })}
            className="h-10 px-4 border border-[#D0D5DD] rounded-md text-xs font-medium disabled:opacity-40 cursor-pointer"
          >
            ← Bước trước
          </button>
          {onboardingDraft.step < 8 ? (
            <button
              type="button"
              onClick={() => updateOnboardingDraft({ step: Math.min(8, onboardingDraft.step + 1) })}
              className="h-10 px-5 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] cursor-pointer"
            >
              Tiếp tục →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="h-10 px-5 bg-[#FF7500] text-white rounded-md text-xs font-semibold hover:bg-[#E06600] cursor-pointer"
            >
              Gửi hồ sơ kiểm duyệt (DEMO)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CompanyStudioView() {
  const { navigate, toast } = useApp();
  const { isPlatformAdmin, mfaVerifiedAal2, getAccessToken } = useAuth();
  const { companies, opportunities, referrals, updateCompanyProfile } = useEcosystem();
  const demo = isDemoMode();
  const [liveOrgs, setLiveOrgs] = useState<Array<{
    id: string;
    slug: string;
    tradingName: string;
    tagline: string;
    description: string;
    verificationStatus: string;
    moderationStatus: string;
    isDemo: boolean;
  }>>([]);
  const [liveError, setLiveError] = useState<string>('');
  const [selectedId, setSelectedId] = useState(companies[0]?.id || '');

  useEffect(() => {
    if (demo || !isPlatformAdmin || !mfaVerifiedAal2) return;
    let cancelled = false;
    const token = getAccessToken();
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
    fetch('/api/v1/admin/master-data?domain=organizations&pageSize=100', { headers })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP_${res.status}`);
        return (await res.json()) as { rows?: Array<Record<string, unknown>> };
      })
      .then((data) => {
        if (cancelled) return;
        const mapped = (data.rows || []).map((r) => ({
          id: String(r.id || ''),
          slug: String(r.slug || ''),
          tradingName: String(r.display_name || r.legal_name || r.slug || ''),
          tagline: String(r.tagline || ''),
          description: String(r.description || ''),
          verificationStatus: String(r.verification_status || 'pending'),
          moderationStatus: String(r.status || 'active'),
          isDemo: Boolean(r.is_demo),
        })).filter((r) => r.id);
        setLiveOrgs(mapped);
        setLiveError('');
        if (mapped[0]) setSelectedId((prev) => (mapped.some((m) => m.id === prev) ? prev : mapped[0].id));
      })
      .catch((err) => {
        if (!cancelled) setLiveError(err instanceof Error ? err.message : 'LOAD_FAILED');
      });
    return () => {
      cancelled = true;
    };
  }, [demo, isPlatformAdmin, mfaVerifiedAal2, getAccessToken]);

  const effectiveList = !demo && liveOrgs.length > 0 ? liveOrgs : companies;
  const company = effectiveList.find((c) => c.id === selectedId) || effectiveList[0];

  if (!company) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 py-6">
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-2 text-xs text-[#475467]">
          <p className="text-sm font-bold text-[#101828]">Không gian doanh nghiệp</p>
          <p>
            {liveError
              ? `Không thể tải danh sách doanh nghiệp thật (${liveError}).`
              : demo
                ? 'Chưa có doanh nghiệp mẫu nào trong bộ nhớ.'
                : 'Vui lòng đăng nhập tài khoản doanh nghiệp hoặc xác thực MFA AAL2 để xem danh sách doanh nghiệp thật từ máy chủ.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/website-factory')}
            className="h-8 px-3 rounded-md bg-[#155EEF] text-white font-semibold cursor-pointer"
          >
            Mở Nhà máy website
          </button>
        </div>
      </div>
    );
  }

  const isLocalCompany = companies.some((c) => c.id === company.id);
  const myOpps = opportunities.filter((o) => o.companyId === company.id);
  const myRefs = referrals.filter((r) => r.toCompanyId === company.id);
  const websiteFactoryUrl = `/website-factory?slug=${encodeURIComponent(company.slug)}&orgId=${encodeURIComponent(company.id)}`;

  return (
    <div className="max-w-[1360px] mx-auto px-4 py-4 space-y-4 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold text-[#155EEF]">
            Không gian doanh nghiệp · Quản trị gian hàng & cơ hội
            {demo ? ` (${effectiveList.length} mẫu DEMO)` : liveOrgs.length > 0 ? ` (${liveOrgs.length} DN từ DB)` : ''}
          </p>
          <h1 className="text-lg font-bold text-[#101828] mt-0.5">{company.tradingName}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Chọn doanh nghiệp quản trị"
            value={company.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="h-8 px-2.5 text-xs border border-[#D0D5DD] rounded-md bg-white max-w-[260px]"
          >
            {effectiveList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.tradingName}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => navigate(`/company/${company.slug}`)}
            className="h-8 px-3 bg-[#101828] text-white text-xs font-semibold rounded-md cursor-pointer"
          >
            Xem trang công khai
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Trạng thái xác minh', value: company.verificationStatus },
          { label: 'Kiểm duyệt danh bạ', value: company.moderationStatus },
          { label: 'Cơ hội đang đăng', value: String(myOpps.length) },
          { label: 'Giới thiệu nhận được', value: String(myRefs.length) },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#E4E7EC] rounded-lg px-3.5 py-2.5">
            <p className="text-[11px] text-[#667085]">{kpi.label}</p>
            <p className="text-sm font-bold font-mono text-[#101828] mt-0.5">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-bold text-[#101828]">Cập nhật nhanh gian hàng</h2>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#101828]">Khẩu hiệu ngắn</span>
            <input
              value={company.tagline}
              disabled={!isLocalCompany}
              onChange={(e) => updateCompanyProfile(company.id, { tagline: e.target.value })}
              className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded-md disabled:bg-slate-50"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#101828]">Mô tả</span>
            <textarea
              rows={3}
              value={company.description}
              disabled={!isLocalCompany}
              onChange={(e) => updateCompanyProfile(company.id, { description: e.target.value })}
              className="w-full p-2.5 border border-[#D0D5DD] rounded-md disabled:bg-slate-50"
            />
          </label>
          <button
            type="button"
            disabled={!isLocalCompany}
            onClick={() => toast(`Đã lưu cập nhật gian hàng ${company.tradingName} trong bộ nhớ cục bộ trải nghiệm.`, 'success')}
            className="h-8 px-3.5 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer disabled:opacity-45"
          >
            Lưu thay đổi
          </button>
        </div>
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2.5 text-xs">
          <h2 className="text-sm font-bold text-[#101828]">Phân quyền & liên kết nhanh</h2>
          <p className="text-[#475467]">Hỗ trợ tách biệt quyền: chủ sở hữu doanh nghiệp, quản trị nội dung, kinh doanh báo giá và thành viên nhận giới thiệu.</p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button type="button" onClick={() => navigate('/trade')} className="h-9 border border-[#E4E7EC] rounded-md font-medium hover:border-[#155EEF] cursor-pointer">Đăng cơ hội giao thương</button>
            <button type="button" onClick={() => navigate('/referrals')} className="h-9 border border-[#E4E7EC] rounded-md font-medium hover:border-[#155EEF] cursor-pointer">Quản lý giới thiệu</button>
            <button type="button" onClick={() => navigate('/company-onboarding')} className="h-9 border border-[#E4E7EC] rounded-md font-medium hover:border-[#155EEF] cursor-pointer">Đăng ký hồ sơ 8 bước</button>
            <button type="button" onClick={() => navigate('/crm')} className="h-9 border border-[#E4E7EC] rounded-md font-medium hover:border-[#155EEF] cursor-pointer">Quản trị khách hàng riêng</button>
            <button type="button" onClick={() => navigate(websiteFactoryUrl)} className="col-span-2 h-9 border border-[#155EEF]/40 bg-[#EFF8FF] text-[#155EEF] rounded-md font-semibold hover:bg-[#D1E9FF] cursor-pointer">
              Nhà máy website miễn phí & Hệ sinh thái NEXO ({company.tradingName})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


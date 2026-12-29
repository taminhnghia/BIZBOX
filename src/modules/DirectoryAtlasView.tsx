import { lazy, Suspense, useMemo, useState } from 'react';
import { ContextualHelpLink } from '../components/ContextualHelpLink';
import {
  Bookmark,
  BookOpen,
  Building2,
  CheckCircle2,
  GitCompare,
  LayoutGrid,
  List,
  MapPin,
  Network,
  Plus,
  Search,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import { SafeImage } from '../components/SafeImage';
import { buildBusinessGraph, matchCompaniesByDna } from '../lib/ecosystemEngine';
import type { CompanyTemplateType, DataProvenance } from '../data/ecosystemTypes';
import type { MapMarkerItem } from '../components/BizboxMap';
import { V14ExpandedCatalogSection } from '../components/V14ExpandedCatalogSection';
import { V22PublicDirectoryPanel } from '../components/V22PublicDirectoryPanel';

const BizboxMap = lazy(() =>
  import('../components/BizboxMap').then((m) => ({ default: m.BizboxMap }))
);

type AtlasViewMode = 'grid' | 'list' | 'map' | 'graph' | 'catalogue';

const TEMPLATE_LABELS: Record<CompanyTemplateType, string> = {
  manufacturer: 'Nhà sản xuất / Nhà máy',
  brand_owner: 'Chủ thương hiệu',
  distributor: 'Nhà phân phối',
  trading: 'Thương mại B2B',
  service_provider: 'Dịch vụ doanh nghiệp',
  technology: 'Công nghệ / SaaS',
  exporter: 'Xuất khẩu',
  professional_service: 'Tư vấn chuyên môn',
};

const PROVENANCE_LABELS: Record<DataProvenance, { label: string; cls: string }> = {
  verified: { label: 'Đã xác thực', cls: 'bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]' },
  company_declared: { label: 'DN tự khai', cls: 'bg-[#EFF8FF] text-[#175CD3] border-[#B2DDFF]' },
  suggested: { label: 'Gợi ý kết nối', cls: 'bg-[#FFF4E5] text-[#B54708] border-[#FDB022]' },
  demo: { label: 'Dữ liệu DEMO', cls: 'bg-[#F5F7FA] text-[#475467] border-[#D0D5DD]' },
};

export function DirectoryAtlasView({ mode = 'directory' }: { mode?: 'directory' | 'atlas' }) {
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

  const [viewMode, setViewMode] = useState<AtlasViewMode>(mode === 'atlas' ? 'graph' : 'grid');
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [contactSphereFilter, setContactSphereFilter] = useState('all');
  const [productSphereFilter, setProductSphereFilter] = useState('all');
  const [powerTeamFilter, setPowerTeamFilter] = useState('all');
  const [matchSourceId, setMatchSourceId] = useState<string>(companies[0]?.id || '');
  const [graphProvFilter, setGraphProvFilter] = useState<'all' | DataProvenance>('all');
  const [selectedGraphNodeId, setSelectedGraphNodeId] = useState<string | null>(null);
  const [confirmedMatchIds, setConfirmedMatchIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companies.filter((c) => {
      if (regionFilter !== 'all' && c.region !== regionFilter) return false;
      if (typeFilter !== 'all' && c.templateType !== typeFilter) return false;
      if (contactSphereFilter !== 'all' && !c.contactSphereIds.includes(contactSphereFilter)) return false;
      if (productSphereFilter !== 'all' && !c.productSphereIds.includes(productSphereFilter)) return false;
      if (powerTeamFilter !== 'all' && !c.powerTeamIds.includes(powerTeamFilter)) return false;
      if (!q) return true;
      const hay = [
        c.legalName,
        c.tradingName,
        c.tagline,
        c.city,
        ...c.dna.industries,
        ...c.dna.productsServices,
        ...c.certifications,
        ...c.exportMarkets,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [companies, query, regionFilter, typeFilter, contactSphereFilter, productSphereFilter, powerTeamFilter]);

  const mapMarkers: MapMarkerItem[] = useMemo(() => {
    return filtered.flatMap((c) =>
      c.locations.map((loc) => ({
        id: `${c.id}-${loc.id}`,
        title: c.tradingName,
        subtitle: `${loc.label} · ${loc.address}`,
        badgeText: c.logoInitials,
        category: c.templateType === 'service_provider' ? 'service' : 'supplier',
        coord: loc.coord,
        isDemoCoord: c.isDemo,
        href: `/company/${c.slug}`,
      }))
    );
  }, [filtered]);

  const graph = useMemo(
    () => buildBusinessGraph(filtered.length > 0 ? filtered : companies, contactSpheres, powerTeams),
    [filtered, companies, contactSpheres, powerTeams]
  );

  const visibleEdges = useMemo(
    () => (graphProvFilter === 'all' ? graph.edges : graph.edges.filter((e) => e.provenance === graphProvFilter)),
    [graph.edges, graphProvFilter]
  );

  const matchSource = companies.find((c) => c.id === matchSourceId) || companies[0];
  const dnaMatches = useMemo(() => {
    if (!matchSource) return [];
    return matchCompaniesByDna(matchSource, companies, contactSpheres, productSpheres).slice(0, 4);
  }, [matchSource, companies, contactSpheres, productSpheres]);

  const comparedCompanies = companies.filter((c) => comparedCompanyIds.includes(c.id));

  const renderVerificationTag = (status: string) => {
    if (status === 'awaiting_approved_assets') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium border border-[#FDB022] bg-[#FFF4E5] text-[#B54708] rounded">
          Chờ tư liệu chính thức
        </span>
      );
    }
    if (status === 'verified_demo') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium border border-[#ABEFC6] bg-[#ECFDF3] text-[#067647] rounded">
          <CheckCircle2 className="w-3 h-3" />
          Xác thực DEMO
        </span>
      );
    }
    if (status === 'pending_review') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium border border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3] rounded">
          Đang thẩm định
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium border border-[#D0D5DD] bg-[#F5F7FA] text-[#475467] rounded">
        Tự khai
      </span>
    );
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      {/* Header */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">
            {mode === 'atlas' ? 'Business Atlas & Knowledge Graph · V7.0' : 'Danh bạ Doanh nghiệp Số · V7.0'}
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">
            {mode === 'atlas'
              ? 'Bản đồ Tri thức & Chuỗi cung ứng Doanh nghiệp'
              : 'Khám phá Doanh nghiệp, Nhà máy & Đối tác B2B'}
          </h1>
          <p className="text-sm text-[#475467]">
            Hồ sơ định danh chuẩn Business DNA liên kết trực tiếp với 20 Contact Sphere, 16 Product Sphere, Power Team và gian hàng thương mại. Mọi bản ghi DEMO được gắn nhãn nguồn rõ ràng.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ContextualHelpLink screenKey="directory" />
          <button
            type="button"
            onClick={() => navigate('/company-onboarding')}
            className="h-10 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Đăng ký doanh nghiệp (8 bước)
          </button>
          <button
            type="button"
            onClick={() => navigate('/company-studio')}
            className="h-10 px-4 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded-md hover:border-[#155EEF] cursor-pointer"
          >
            Company Studio
          </button>
        </div>
      </div>

      {/* V22.1 Real DB-Paginated Public Business Directory */}
      <V22PublicDirectoryPanel />

      {/* Filter & View Switcher */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#667085] absolute left-3 top-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên DN, ngành hàng, sản phẩm, chứng chỉ..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-md focus:bg-white focus:border-[#155EEF] focus:outline-none"
            />
          </div>
          <select
            aria-label="Lọc khu vực"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="h-10 px-3 text-xs bg-white border border-[#D0D5DD] rounded-md"
          >
            <option value="all">Tất cả khu vực</option>
            <option value="Miền Nam">Miền Nam</option>
            <option value="Miền Bắc">Miền Bắc</option>
            <option value="Miền Trung">Miền Trung</option>
          </select>
          <select
            aria-label="Lọc loại hình"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-10 px-3 text-xs bg-white border border-[#D0D5DD] rounded-md"
          >
            <option value="all">Tất cả loại hình</option>
            {Object.entries(TEMPLATE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="Lọc Contact Sphere"
            value={contactSphereFilter}
            onChange={(e) => setContactSphereFilter(e.target.value)}
            className="h-10 px-3 text-xs bg-white border border-[#D0D5DD] rounded-md"
          >
            <option value="all">Tất cả Contact Sphere (20)</option>
            {contactSpheres.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} · {s.nameVi}
              </option>
            ))}
          </select>
          <select
            aria-label="Lọc Product Sphere"
            value={productSphereFilter}
            onChange={(e) => setProductSphereFilter(e.target.value)}
            className="h-10 px-3 text-xs bg-white border border-[#D0D5DD] rounded-md"
          >
            <option value="all">Tất cả Product Sphere (16)</option>
            {productSpheres.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nameVi}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E4E7EC]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475467]">
            <span className="font-semibold text-[#101828] tabular-nums">{filtered.length} doanh nghiệp</span>
            <span>·</span>
            <select
              aria-label="Lọc Power Team"
              value={powerTeamFilter}
              onChange={(e) => setPowerTeamFilter(e.target.value)}
              className="h-8 px-2 text-xs bg-[#F5F7FA] border border-[#D0D5DD] rounded"
            >
              <option value="all">Tất cả Power Team (10)</option>
              {powerTeams.map((pt) => (
                <option key={pt.id} value={pt.id}>
                  {pt.nameVi}
                </option>
              ))}
            </select>
            {(query || regionFilter !== 'all' || typeFilter !== 'all' || contactSphereFilter !== 'all' || productSphereFilter !== 'all' || powerTeamFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setRegionFilter('all');
                  setTypeFilter('all');
                  setContactSphereFilter('all');
                  setProductSphereFilter('all');
                  setPowerTeamFilter('all');
                }}
                className="text-[#155EEF] font-medium hover:underline cursor-pointer"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
            {(
              [
                { id: 'grid', label: 'Lưới', icon: LayoutGrid },
                { id: 'list', label: 'Danh sách', icon: List },
                { id: 'map', label: 'Bản đồ', icon: MapPin },
                { id: 'graph', label: 'Sơ đồ mạng lưới', icon: Network },
                { id: 'catalogue', label: 'Catalogue số', icon: BookOpen },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewMode(item.id)}
                  className={`h-8 px-2.5 text-xs font-medium rounded inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    viewMode === item.id ? 'bg-white text-[#101828] border border-[#E4E7EC]' : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area by View Mode */}
      {viewMode === 'grid' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((co) => {
            const isFollowed = followedCompanyIds.includes(co.id);
            const isSaved = savedCompanyIds.includes(co.id);
            const isCompared = comparedCompanyIds.includes(co.id);
            return (
              <article
                key={co.id}
                className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col hover:border-[#155EEF] transition-colors"
              >
                <div className="h-36 relative bg-[#F5F7FA] border-b border-[#E4E7EC]">
                  <SafeImage src={co.coverImage} alt={co.tradingName} fallbackLabel={co.tradingName} />
                  <div className="absolute top-3 left-3">{renderVerificationTag(co.verificationStatus)}</div>
                  <div
                    className="w-11 h-11 rounded-md text-white font-bold text-sm flex items-center justify-center border-2 border-white absolute -bottom-5 left-4"
                    style={{ backgroundColor: co.logoColor }}
                  >
                    {co.logoInitials}
                  </div>
                </div>
                <div className="pt-8 p-4 flex-1 flex flex-col gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-[#667085]">
                      {TEMPLATE_LABELS[co.templateType]} · {co.city}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/company/${co.slug}`)}
                      className="text-base font-bold text-[#101828] hover:text-[#155EEF] text-left cursor-pointer mt-0.5"
                    >
                      {co.tradingName}
                    </button>
                    <p className="text-xs text-[#475467] mt-1 line-clamp-2">{co.tagline}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {co.contactSphereIds.slice(0, 3).map((sid) => {
                      const sp = contactSpheres.find((s) => s.id === sid);
                      return (
                        <span key={sid} className="px-2 py-0.5 bg-[#F5F7FA] border border-[#E4E7EC] text-[#344054] rounded">
                          {sp?.code || sid}
                        </span>
                      );
                    })}
                    <span className={`px-2 py-0.5 border rounded ${PROVENANCE_LABELS[co.provenance].cls}`}>
                      {PROVENANCE_LABELS[co.provenance].label}
                    </span>
                  </div>

                  <div className="mt-auto pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/company/${co.slug}`)}
                      className="h-8 px-3 bg-[#101828] text-white text-xs font-medium rounded hover:bg-[#1D2939] cursor-pointer"
                    >
                      Xem Showroom
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          followCompany(co.id);
                          toast(isFollowed ? `Đã bỏ theo dõi ${co.tradingName}` : `Đang theo dõi ${co.tradingName}`, 'info');
                        }}
                        title="Theo dõi"
                        className={`h-8 px-2 text-xs rounded border cursor-pointer inline-flex items-center gap-1 ${
                          isFollowed ? 'border-[#155EEF] text-[#155EEF] bg-[#EFF8FF]' : 'border-[#D0D5DD] text-[#475467]'
                        }`}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveCompany(co.id)}
                        title="Lưu hồ sơ"
                        className={`h-8 px-2 text-xs rounded border cursor-pointer ${
                          isSaved ? 'border-[#FF7500] text-[#FF7500] bg-[#FFF4E5]' : 'border-[#D0D5DD] text-[#475467]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompareCompany(co.id)}
                        title="So sánh"
                        className={`h-8 px-2 text-xs rounded border cursor-pointer ${
                          isCompared ? 'border-[#155EEF] text-[#155EEF] bg-[#EFF8FF]' : 'border-[#D0D5DD] text-[#475467]'
                        }`}
                      >
                        <GitCompare className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {viewMode === 'list' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[780px]">
            <thead className="border-b border-[#E4E7EC] bg-[#F5F7FA] text-[#475467]">
              <tr>
                <th className="py-3 px-4">Doanh nghiệp</th>
                <th className="py-3 px-3">Loại hình</th>
                <th className="py-3 px-3">Khu vực</th>
                <th className="py-3 px-3">Contact Spheres</th>
                <th className="py-3 px-3">Nguồn dữ liệu</th>
                <th className="py-3 px-3">Xác minh</th>
                <th className="py-3 px-4 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {filtered.map((co) => (
                <tr key={co.id} className="hover:bg-[#F5F7FA]/60">
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => navigate(`/company/${co.slug}`)}
                      className="font-bold text-[#101828] hover:text-[#155EEF] text-left cursor-pointer"
                    >
                      {co.tradingName}
                    </button>
                    <p className="text-[11px] text-[#667085] mt-0.5 truncate max-w-xs">{co.tagline}</p>
                  </td>
                  <td className="py-3 px-3 text-[#475467]">{TEMPLATE_LABELS[co.templateType]}</td>
                  <td className="py-3 px-3 text-[#475467]">{co.city}</td>
                  <td className="py-3 px-3 font-mono text-[11px]">
                    {co.contactSphereIds.map((id) => contactSpheres.find((s) => s.id === id)?.code || id).join(', ')}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 border rounded text-[11px] ${PROVENANCE_LABELS[co.provenance].cls}`}>
                      {PROVENANCE_LABELS[co.provenance].label}
                    </span>
                  </td>
                  <td className="py-3 px-3">{renderVerificationTag(co.verificationStatus)}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => navigate(`/company/${co.slug}`)}
                      className="text-[#155EEF] font-semibold hover:underline cursor-pointer"
                    >
                      Mở hồ sơ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewMode === 'map' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475467]">
            <span>Bản đồ OpenStreetMap (tọa độ khu vực DEMO — không phải vị trí thương mại chính xác).</span>
            <span className="font-mono tabular-nums">{mapMarkers.length} điểm doanh nghiệp</span>
          </div>
          <Suspense fallback={<div className="h-[460px] bg-[#F5F7FA] rounded-lg animate-pulse" />}>
            <BizboxMap
              markers={mapMarkers}
              heightClass="h-[460px]"
              onSelect={(m) => {
                if (m.href) navigate(m.href);
              }}
              ariaLabel="Bản đồ danh bạ doanh nghiệp BIZBOX"
            />
          </Suspense>
        </div>
      )}

      {viewMode === 'graph' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#101828]">Sơ đồ Tri thức Doanh nghiệp (Business Knowledge Graph)</h2>
              <p className="text-xs text-[#475467]">
                Chạy trực tiếp trên trình duyệt (không dùng graph database trả phí). Phân biệt rõ quan hệ xác thực, tự khai, gợi ý và DEMO.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {(['all', 'demo', 'company_declared', 'suggested', 'verified'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setGraphProvFilter(p)}
                  className={`h-7 px-2.5 rounded border cursor-pointer ${
                    graphProvFilter === p ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#D0D5DD]'
                  }`}
                >
                  {p === 'all' ? 'Tất cả quan hệ' : PROVENANCE_LABELS[p].label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-9 border border-[#E4E7EC] rounded-lg bg-[#F5F7FA] p-2 overflow-hidden">
              <svg viewBox="0 0 100 100" className="w-full h-[420px]" role="img" aria-label="Biểu đồ kết nối doanh nghiệp">
                {visibleEdges.map((edge) => {
                  const from = graph.nodes.find((n) => n.id === edge.from);
                  const to = graph.nodes.find((n) => n.id === edge.to);
                  if (!from || !to) return null;
                  const stroke =
                    edge.provenance === 'suggested'
                      ? '#FF7500'
                      : edge.provenance === 'company_declared'
                      ? '#155EEF'
                      : edge.provenance === 'verified'
                      ? '#067647'
                      : '#98A2B3';
                  const dash = edge.provenance === 'suggested' ? '1.6 1.2' : undefined;
                  return (
                    <line
                      key={edge.id}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={stroke}
                      strokeWidth={0.45}
                      strokeDasharray={dash}
                      opacity={selectedGraphNodeId && selectedGraphNodeId !== edge.from && selectedGraphNodeId !== edge.to ? 0.18 : 0.85}
                    />
                  );
                })}
                {graph.nodes.map((node) => {
                  const isSel = selectedGraphNodeId === node.id;
                  const r = node.kind === 'company' ? 3.2 : node.kind === 'contact_sphere' ? 2.6 : 2.3;
                  return (
                    <g
                      key={node.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedGraphNodeId((cur) => (cur === node.id ? null : node.id))}
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isSel ? r + 0.8 : r}
                        fill={node.color}
                        stroke="#FFFFFF"
                        strokeWidth={0.6}
                      />
                      <text
                        x={node.x}
                        y={node.y + r + 2.8}
                        textAnchor="middle"
                        fontSize={2.1}
                        fill="#101828"
                        fontWeight={node.kind === 'company' ? 700 : 500}
                      >
                        {node.label.slice(0, 22)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="lg:col-span-3 space-y-3 text-xs">
              <div className="p-3 border border-[#E4E7EC] rounded-lg space-y-1.5">
                <p className="font-bold text-[#101828]">Chú giải nút</p>
                <p className="text-[#475467]">● Doanh nghiệp (nhấp để lọc cạnh)</p>
                <p className="text-[#155EEF]">● Contact Sphere (CS001–CS020)</p>
                <p className="text-[#FF7500]">● Power Team</p>
                <p className="text-[#667085] pt-1 border-t border-[#E4E7EC]">
                  Đường nét đứt cam: quan hệ bổ trợ do hệ thống gợi ý — cần con người xác nhận trước khi liên hệ.
                </p>
              </div>
              <div className="p-3 border border-[#E4E7EC] rounded-lg space-y-2 max-h-60 overflow-y-auto">
                <p className="font-bold text-[#101828]">
                  Liên kết ({visibleEdges.filter((e) => !selectedGraphNodeId || e.from === selectedGraphNodeId || e.to === selectedGraphNodeId).length})
                </p>
                {visibleEdges
                  .filter((e) => !selectedGraphNodeId || e.from === selectedGraphNodeId || e.to === selectedGraphNodeId)
                  .slice(0, 12)
                  .map((e) => {
                    const a = graph.nodes.find((n) => n.id === e.from)?.label || e.from;
                    const b = graph.nodes.find((n) => n.id === e.to)?.label || e.to;
                    return (
                      <div key={e.id} className="pb-1.5 border-b border-[#E4E7EC] last:border-0">
                        <p className="font-medium text-[#101828]">{a} → {b}</p>
                        <p className="text-[11px] text-[#667085]">
                          {e.relation} · {PROVENANCE_LABELS[e.provenance].label}
                        </p>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'catalogue' && (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((co) => (
            <div key={co.id} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <div className="flex items-start justify-between gap-4 border-b border-[#E4E7EC] pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-md text-white font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: co.logoColor }}
                  >
                    {co.logoInitials}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#101828]">{co.tradingName}</h3>
                    <p className="text-xs text-[#667085]">{co.legalName}</p>
                  </div>
                </div>
                {renderVerificationTag(co.verificationStatus)}
              </div>
              <p className="text-sm text-[#344054]">{co.description}</p>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-[#F5F7FA] rounded border border-[#E4E7EC]">
                  <p className="font-bold text-[#101828] mb-1">Sản phẩm / Dịch vụ chính</p>
                  <p className="text-[#475467]">{co.dna.productsServices.join(' · ') || 'Đang cập nhật'}</p>
                </div>
                <div className="p-3 bg-[#F5F7FA] rounded border border-[#E4E7EC]">
                  <p className="font-bold text-[#101828] mb-1">Khách hàng mục tiêu</p>
                  <p className="text-[#475467]">{co.dna.idealCustomerProfile}</p>
                </div>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-2 pt-2">
                <span className="text-[11px] text-[#667085]">Cập nhật: {co.lastUpdated} · MST: {co.taxCode}</span>
                <button
                  type="button"
                  onClick={() => navigate(`/company/${co.slug}`)}
                  className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
                >
                  Mở Showroom đầy đủ →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Deterministic AI Business DNA Matching */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF7500]" />
              Gợi ý Kết nối theo Business DNA (Có giải thích & Xác nhận con người)
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">
              Chạy bằng bộ luật minh bạch trên trình duyệt — không gọi API AI trả phí, không hiển thị phần trăm điểm giả.
            </p>
          </div>
          <select
            aria-label="Chọn doanh nghiệp nguồn để gợi ý đối tác"
            value={matchSourceId}
            onChange={(e) => setMatchSourceId(e.target.value)}
            className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                Đối tác cho: {c.tradingName}
              </option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {dnaMatches.map((m) => {
            const key = `${matchSourceId}-${m.company.id}`;
            const confirmed = confirmedMatchIds.includes(key);
            return (
              <div key={m.company.id} className="p-4 border border-[#E4E7EC] rounded-lg bg-[#F5F7FA] flex flex-col gap-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#155EEF] uppercase">{m.matchKind}</p>
                  <button
                    type="button"
                    onClick={() => navigate(`/company/${m.company.slug}`)}
                    className="text-sm font-bold text-[#101828] hover:text-[#155EEF] text-left cursor-pointer"
                  >
                    {m.company.tradingName}
                  </button>
                </div>
                <ul className="space-y-1 text-xs text-[#475467] list-disc pl-4 flex-1">
                  {m.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedMatchIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
                      toast(`Đã đánh dấu xem xét kết nối với ${m.company.tradingName} (chưa tự động gửi tin nhắn).`, 'success');
                    }}
                    className={`flex-1 h-8 text-[11px] font-semibold rounded cursor-pointer ${
                      confirmed ? 'bg-[#067647] text-white' : 'bg-[#155EEF] text-white hover:bg-[#104BC4]'
                    }`}
                  >
                    {confirmed ? 'Đã xác nhận xem xét' : 'Xác nhận kết nối'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Compare bar */}
      {comparedCompanies.length > 0 && (
        <div className="bg-[#101828] text-white rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Building2 className="w-4 h-4 text-[#FF7500]" />
            <span className="text-xs font-semibold">Đang so sánh ({comparedCompanies.length}/4):</span>
            {comparedCompanies.map((c) => (
              <span key={c.id} className="text-xs px-2 py-0.5 bg-white/10 rounded">
                {c.tradingName}
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => comparedCompanies.forEach((c) => toggleCompareCompany(c.id))}
              className="h-8 px-3 text-xs border border-white/25 rounded hover:bg-white/10 cursor-pointer"
            >
              Xóa
            </button>
            <button
              type="button"
              onClick={() => navigate('/rfq')}
              className="h-8 px-3 text-xs font-semibold bg-[#FF7500] text-white rounded hover:bg-[#E06600] cursor-pointer"
            >
              Tạo RFQ so sánh báo giá
            </button>
          </div>
        </div>
      )}
      <V14ExpandedCatalogSection mode="both" />
    </div>
  );
}

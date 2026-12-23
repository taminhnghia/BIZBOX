import { useMemo, useState } from 'react';
import { ArrowRight, Building2, Globe2, Layers, Package, Search, ShieldCheck, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDUSTRY_SECTORS } from '../data/businessUniverseTaxonomies';
import { getIndustryMetrics } from '../lib/businessUniverseEngine';
import { normalizeVietnamese } from '../lib/search';

export type IndustrySubTab = 'overview' | 'companies' | 'products' | 'services' | 'brands' | 'supply-chain';

const GROUP_LABELS: Record<string, string> = {
  all: 'Tất cả (40)',
  agriculture_food: 'Nông nghiệp & F&B',
  industrial_mfg: 'Công nghiệp & SX',
  office_tech: 'Văn phòng & CNTT',
  services_pro: 'Dịch vụ chuyên môn',
  commerce_life: 'Thương mại & Đời sống',
};

export function IndustryAtlasView({ slug, initialTab = 'overview' }: { slug?: string; initialTab?: IndustrySubTab }) {
  const { navigate, locale } = useApp();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<IndustrySubTab>(initialTab);

  const filtered = useMemo(() => {
    const q = normalizeVietnamese(query);
    return INDUSTRY_SECTORS.filter((ind) => {
      if (group !== 'all' && ind.group !== group) return false;
      if (!q) return true;
      return normalizeVietnamese(`${ind.code} ${ind.labels.vi} ${ind.labels.en} ${ind.labels.zh} ${ind.labels.ja} ${ind.subcategories.join(' ')}`).includes(q);
    });
  }, [query, group]);

  if (!slug) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 V10.1 · Industry Atlas</p>
              <h1 className="text-2xl font-bold text-[#101828] mt-1">Bản đồ 40 Ngành Kinh tế Việt Nam</h1>
              <p className="text-sm text-[#475467] mt-1">
                Phân loại thương mại đa ngôn ngữ (VI / EN / ZH / JA) với {INDUSTRY_SECTORS.reduce((s, i) => s + i.subcategories.length, 0)} phân ngành cấp 2. Mã VSIC chỉ gán khi đã đối chiếu chính thức.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button type="button" onClick={() => navigate('/insights/industries')} className="h-9 px-3 border border-[#D0D5DD] rounded-md font-semibold text-[#101828] hover:border-[#155EEF] cursor-pointer">
                Phân tích BI ngành
              </button>
              <button type="button" onClick={() => navigate('/universe')} className="h-9 px-3 bg-[#155EEF] text-white rounded-md font-semibold cursor-pointer">
                40 Master Domains
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-[#667085] absolute left-3 top-2.5" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm ngành, phân ngành (ví dụ: bao bì, coffee, HVAC, logistics)..."
                className="w-full h-9 pl-9 pr-3 text-xs border border-[#D0D5DD] rounded-md bg-[#F5F7FA] focus:bg-white focus:border-[#155EEF] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {Object.entries(GROUP_LABELS).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setGroup(k)}
                  className={`h-9 px-3 rounded-md border font-medium cursor-pointer ${
                    group === k ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#E4E7EC] hover:border-[#155EEF]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((ind) => (
            <button
              key={ind.id}
              type="button"
              onClick={() => navigate(`/industry/${ind.slug}`)}
              className="text-left bg-white border border-[#E4E7EC] rounded-lg p-5 hover:border-[#155EEF] transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-semibold text-[#155EEF]">{ind.code}</span>
                  <span className="text-[#667085]">{ind.subcategories.length} phân ngành</span>
                </div>
                <h2 className="text-sm font-bold text-[#101828]">{ind.labels[locale] || ind.labels.vi}</h2>
                <p className="text-[11px] text-[#667085]">{ind.labels.en} · {ind.labels.zh} · {ind.labels.ja}</p>
                <p className="text-xs text-[#475467] line-clamp-2">{ind.subcategories.slice(0, 4).join(' · ')}</p>
              </div>
              <span className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1">
                Khám phá ngành <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const metrics = getIndustryMetrics(slug);
  if (!metrics) {
    return (
      <div className="max-w-[960px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#101828]">404 — Không tìm thấy ngành hàng</h1>
        <p className="text-sm text-[#475467]">Mã ngành "{slug}" không tồn tại trong hệ phân loại 40 ngành BIZBOX.</p>
        <button type="button" onClick={() => navigate('/industries')} className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">
          Quay lại Industry Atlas
        </button>
      </div>
    );
  }

  const { sector } = metrics;
  const tabList: { id: IndustrySubTab; label: string; count: number; path: string }[] = [
    { id: 'overview', label: 'Tổng quan', count: sector.subcategories.length, path: `/industry/${sector.slug}` },
    { id: 'companies', label: 'Doanh nghiệp', count: metrics.companies.length, path: `/industry/${sector.slug}/companies` },
    { id: 'products', label: 'Sản phẩm', count: metrics.products.length, path: `/industry/${sector.slug}/products` },
    { id: 'services', label: 'Dịch vụ', count: metrics.services.length, path: `/industry/${sector.slug}/services` },
    { id: 'brands', label: 'Thương hiệu', count: metrics.brands.length, path: `/industry/${sector.slug}/brands` },
    { id: 'supply-chain', label: 'Chuỗi cung ứng', count: metrics.supplyChains.length, path: `/industry/${sector.slug}/supply-chain` },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono font-semibold text-[#155EEF]">{sector.code} · {sector.classification}</p>
            <h1 className="text-2xl font-bold text-[#101828]">{sector.labels.vi} — {sector.labels.en}</h1>
            <p className="text-xs text-[#667085]">{sector.labels.zh} · {sector.labels.ja} · {sector.vsicReferenceNote}</p>
          </div>
          <button type="button" onClick={() => navigate('/industries')} className="h-9 px-3 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] cursor-pointer">
            ← Tất cả 40 ngành
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
          {[
            { label: 'Phân ngành', val: sector.subcategories.length, icon: Layers },
            { label: 'Doanh nghiệp', val: metrics.companies.length, icon: Building2 },
            { label: 'Sản phẩm', val: metrics.products.length, icon: Package },
            { label: 'Dịch vụ', val: metrics.services.length, icon: Wrench },
            { label: 'Thương hiệu', val: metrics.brands.length, icon: ShieldCheck },
            { label: 'Power Teams (mẫu)', val: metrics.powerTeams.length, icon: Globe2 },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-md p-3">
                <div className="flex items-center justify-between text-[#667085]">
                  <span>{k.label}</span>
                  <Icon className="w-3.5 h-3.5 text-[#155EEF]" />
                </div>
                <p className="text-xl font-bold font-mono text-[#101828] mt-1">{k.val}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md w-fit">
          {tabList.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                navigate(t.path);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                activeTab === t.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085]'
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-5 text-xs">
          <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#101828]">Phân ngành cấp 2 ({sector.subcategories.length})</h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {sector.subcategories.map((sub) => (
                <div key={sub} className="px-3 py-2 bg-[#F5F7FA] border border-[#E4E7EC] rounded font-medium text-[#101828]">
                  {sub}
                </div>
              ))}
            </div>
            <h3 className="text-sm font-bold text-[#101828] pt-2">Mẫu cơ hội giao thương ({metrics.opportunityTemplates.length})</h3>
            <div className="space-y-1.5">
              {metrics.opportunityTemplates.slice(0, 6).map((to) => (
                <div key={to.id} className="p-2.5 border border-[#E4E7EC] rounded flex items-center justify-between gap-2">
                  <span><strong className="font-mono text-[#155EEF]">{to.code}</strong> {to.title}</span>
                  <span className="text-[11px] text-[#667085]">{to.classification}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-[#101828]">Contact Spheres & Product Spheres liên kết</h2>
              {metrics.contactSpheres.map((cs) => (
                <div key={cs.id} className="p-2.5 bg-[#F5F7FA] rounded border border-[#E4E7EC]">
                  <p className="font-semibold text-[#101828]">{cs.code} · {cs.nameVi}</p>
                  <p className="text-[11px] text-[#667085]">{cs.sharedCustomerSegment}</p>
                </div>
              ))}
              {metrics.productSpheres.slice(0, 5).map((ps) => (
                <div key={ps.id} className="px-2.5 py-1.5 border border-[#E4E7EC] rounded text-[#344054]">
                  <span className="font-mono text-[#155EEF] mr-1.5">{ps.code}</span>{ps.nameVi}
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
              <h2 className="text-sm font-bold text-[#101828]">Tri thức & Địa lý tham khảo</h2>
              {metrics.articles.length === 0 ? (
                <p className="text-[#667085]">Chưa có bài viết chuyên biệt cho ngành này.</p>
              ) : (
                metrics.articles.map((a) => (
                  <div key={a.id} className="p-2.5 border border-[#E4E7EC] rounded">
                    <p className="font-semibold text-[#101828]">{a.title}</p>
                    <p className="text-[11px] text-[#667085] mt-0.5">{a.sourceAttribution}</p>
                  </div>
                ))
              )}
              <button type="button" onClick={() => navigate('/geography')} className="text-[#155EEF] font-semibold hover:underline cursor-pointer pt-1 inline-block">
                Mở bản đồ Địa lý Doanh nghiệp VN →
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'companies' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#101828]">Doanh nghiệp khớp dữ liệu hiện có ({metrics.companies.length})</h2>
          {metrics.companies.length === 0 ? (
            <p className="text-[#667085]">Chưa có doanh nghiệp DEMO hoặc đã xác minh gắn trực tiếp vào ngành này. Có thể nhập thêm tại <button type="button" onClick={() => navigate('/admin/data/import')} className="text-[#155EEF] underline cursor-pointer">Data Studio</button>.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {metrics.companies.map((c) => (
                <button key={c.id} type="button" onClick={() => navigate(`/company/${c.slug}`)} className="text-left p-4 border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer">
                  <p className="font-bold text-[#101828]">{c.tradingName}</p>
                  <p className="text-[#667085] mt-0.5">{c.city} · {c.verificationStatus}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#101828]">Sản phẩm canonical khớp từ danh mục ({metrics.products.length})</h2>
          {metrics.products.length === 0 ? (
            <p className="text-[#667085]">Chưa có SKU thuộc ngành này trong bộ DEMO. Sử dụng mẫu MD13 để nhập hàng loạt.</p>
          ) : (
            <div className="grid md:grid-cols-3 gap-3">
              {metrics.products.map((p) => (
                <button key={p.id} type="button" onClick={() => navigate(`/product/${p.slug}`)} className="text-left p-4 border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer">
                  <p className="font-bold text-[#101828]">{p.name}</p>
                  <p className="text-[#667085] mt-0.5">{p.category} · {p.offers.length} offers</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'services' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#101828]">Dịch vụ khớp từ danh mục ({metrics.services.length})</h2>
          {metrics.services.length === 0 ? (
            <p className="text-[#667085]">Chưa có dịch vụ DEMO gắn trực tiếp ngành này.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {metrics.services.map((sv) => (
                <div key={sv.id} className="p-4 border border-[#E4E7EC] rounded">
                  <p className="font-bold text-[#101828]">{sv.name}</p>
                  <p className="text-[#667085] mt-0.5">{sv.category} · {sv.pricingMode}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'brands' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#101828]">Thương hiệu trong Bách khoa ({metrics.brands.length})</h2>
          {metrics.brands.length === 0 ? (
            <p className="text-[#667085]">Chưa có thương hiệu đã liên kết với ngành này.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {metrics.brands.map((b) => (
                <button key={b.id} type="button" onClick={() => navigate(`/brand/${b.slug}`)} className="text-left p-4 border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer">
                  <p className="font-bold text-[#101828]">{b.name} <span className="font-mono text-[#155EEF]">({b.originCountry})</span></p>
                  <p className="text-[#667085] mt-0.5">{b.classification} · Mall verified: {b.mallVerified ? 'Có' : 'Chưa'}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'supply-chain' && (
        <div className="space-y-4 text-xs">
          {metrics.supplyChains.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 text-[#667085]">Chưa có mẫu chuỗi cung ứng riêng cho ngành này. Xem toàn bộ 30 mẫu tại <button type="button" onClick={() => navigate('/templates')} className="text-[#155EEF] underline cursor-pointer">Thư viện mẫu V10.1</button>.</div>
          ) : (
            metrics.supplyChains.map((sc) => (
              <div key={sc.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#101828]">{sc.code} · {sc.nameVi}</h2>
                <div className="grid sm:grid-cols-5 gap-2">
                  {sc.stages.map((st) => (
                    <div key={st.order} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                      <p className="font-mono text-[#155EEF] font-bold">Bước {st.order}</p>
                      <p className="font-semibold text-[#101828] mt-0.5">{st.stage}</p>
                      <p className="text-[11px] text-[#667085] mt-1">{st.actorRoles.join(', ')}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

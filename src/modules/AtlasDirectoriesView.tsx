import { useMemo, useState } from 'react';
import { Database, Factory, MapPin, Network, Search, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BizboxMap } from '../components/BizboxMap';
import { MASTER_DATA_DOMAINS } from '../data/businessUniverseTaxonomies';
import {
  CONTACT_SPHERE_TEMPLATES,
  EVENT_COMMUNITY_TEMPLATES,
  POWER_TEAM_TEMPLATES_V101,
  PRODUCT_SPHERE_TEMPLATES,
  SUPPLY_CHAIN_TEMPLATES,
  TRADE_OPPORTUNITY_TEMPLATES,
} from '../data/businessUniverseTemplates';
import {
  DISTRIBUTION_RELATIONS,
  ENTREPRENEUR_DIRECTORY,
  FACTORY_ATLAS,
  VIETNAM_GEO_NODES,
} from '../data/businessUniverseEntities';
import { computeUniverseInventory } from '../lib/businessUniverseEngine';
import { normalizeVietnamese } from '../lib/search';

export type AtlasDirectoryTab = 'universe' | 'entrepreneurs' | 'factories' | 'distribution' | 'geography' | 'templates';

export function AtlasDirectoriesView({ initialTab = 'universe' }: { initialTab?: AtlasDirectoryTab }) {
  const { navigate } = useApp();
  const [query, setQuery] = useState('');
  const [templateSection, setTemplateSection] = useState<'trade' | 'events' | 'contact' | 'product' | 'power' | 'supply'>('trade');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const inventory = useMemo(() => computeUniverseInventory(), []);
  const q = normalizeVietnamese(query);

  const geoMarkers = useMemo(
    () =>
      VIETNAM_GEO_NODES.map((n) => ({
        id: n.id,
        title: n.name,
        subtitle: `${n.kind} · ${n.province} · Miền ${n.region} (tọa độ cấp khu vực)`,
        category: (n.kind === 'industrial_park' ? 'supplier' : 'space') as 'supplier' | 'space',
        coord: n.coord,
        color: n.kind === 'industrial_park' ? '#FF7500' : '#155EEF',
        priceLabel: n.classification,
      })),
    []
  );

  const templateList = useMemo(() => {
    const raw =
      templateSection === 'trade'
        ? TRADE_OPPORTUNITY_TEMPLATES.map((t) => ({ code: t.code, title: t.title, sub: `${t.category} · ${t.industrySlug}`, cls: t.classification }))
        : templateSection === 'events'
        ? EVENT_COMMUNITY_TEMPLATES.map((t) => ({ code: t.code, title: t.title, sub: `${t.kind} · ${t.capacityRange}${t.privacyNote ? ` · ${t.privacyNote}` : ''}`, cls: t.classification }))
        : templateSection === 'contact'
        ? CONTACT_SPHERE_TEMPLATES.map((t) => ({ code: t.code, title: `${t.nameVi} (${t.name})`, sub: t.sharedCustomerSegment, cls: t.classification }))
        : templateSection === 'product'
        ? PRODUCT_SPHERE_TEMPLATES.map((t) => ({ code: t.code, title: `${t.nameVi} (${t.name})`, sub: `${t.industrySlug} · ${t.rolesSupported.join(', ')}`, cls: t.classification }))
        : templateSection === 'power'
        ? POWER_TEAM_TEMPLATES_V101.map((t) => ({ code: t.code, title: `${t.nameVi} (${t.name})`, sub: `${t.requiredRoles.length} vai trò yêu cầu · mẫu`, cls: t.classification }))
        : SUPPLY_CHAIN_TEMPLATES.map((t) => ({ code: t.code, title: `${t.nameVi} (${t.name})`, sub: `${t.stages.length} công đoạn · ${t.industrySlug}`, cls: t.classification }));
    return q ? raw.filter((item) => normalizeVietnamese(`${item.code} ${item.title} ${item.sub}`).includes(q)) : raw;
  }, [templateSection, q]);

  const totalPages = Math.max(1, Math.ceil(templateList.length / pageSize));
  const pagedTemplates = templateList.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 V10.1 · Business Data Universe</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-1">
            {initialTab === 'universe' && '40 Miền Dữ liệu Chủ (MD01–MD40) & Báo cáo Thiếu hụt'}
            {initialTab === 'entrepreneurs' && 'Danh bạ Doanh nhân & Chuyên gia (Tự nguyện & Consent)'}
            {initialTab === 'factories' && 'Factory & Manufacturing Atlas'}
            {initialTab === 'distribution' && 'Distribution & Trade Atlas'}
            {initialTab === 'geography' && 'Địa lý Doanh nghiệp Việt Nam (OpenStreetMap)'}
            {initialTab === 'templates' && 'Thư viện Mẫu Hệ sinh thái, Cơ hội & Sự kiện'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'universe', label: 'MD01–40', path: '/universe' },
            { id: 'entrepreneurs', label: 'Doanh nhân', path: '/entrepreneurs' },
            { id: 'factories', label: 'Nhà máy', path: '/factories' },
            { id: 'distribution', label: 'Phân phối', path: '/distribution-atlas' },
            { id: 'geography', label: 'Địa lý VN', path: '/geography' },
            { id: 'templates', label: 'Thư viện mẫu', path: '/templates' },
          ].map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => {
                setPage(1);
                navigate(nav.path);
              }}
              className={`h-8 px-3 rounded border font-semibold cursor-pointer ${
                initialTab === nav.id ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#E4E7EC] hover:border-[#155EEF]'
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>
      </div>

      {initialTab === 'universe' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 overflow-x-auto text-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                <Database className="w-4 h-4 text-[#155EEF]" /> Tiến độ mở rộng V10.1 (Thực tế vs Mục tiêu — Không bịa số liệu)
              </h2>
              <button type="button" onClick={() => navigate('/admin/data/import')} className="h-8 px-3 bg-[#155EEF] text-white rounded font-semibold cursor-pointer">
                Mở Data Studio Import
              </button>
            </div>
            <table className="w-full text-left min-w-[780px]">
              <thead className="border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  <th className="py-2 pr-3">Miền dữ liệu</th>
                  <th className="py-2 px-3 text-right">Mục tiêu</th>
                  <th className="py-2 px-3 text-right">Thực có</th>
                  <th className="py-2 px-3 text-right">Thiếu hụt</th>
                  <th className="py-2 px-3">Phân loại</th>
                  <th className="py-2 pl-3">Ghi chú minh bạch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {inventory.rows.map((r) => (
                  <tr key={r.domainLabel}>
                    <td className="py-2 pr-3 font-semibold text-[#101828]">{r.domainLabel}</td>
                    <td className="py-2 px-3 text-right font-mono">{r.target}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-[#155EEF]">{r.actual}</td>
                    <td className={`py-2 px-3 text-right font-mono ${r.shortfall > 0 ? 'text-[#B54708]' : 'text-[#067647]'}`}>{r.shortfall}</td>
                    <td className="py-2 px-3 font-mono text-[11px]">{Object.entries(r.classificationBreakdown).map(([k, v]) => `${k}:${v}`).join(' · ')}</td>
                    <td className="py-2 pl-3 text-[#475467]">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 overflow-x-auto text-xs space-y-3">
            <h2 className="text-sm font-bold text-[#101828]">Danh mục 40 Master Data Domains (MD01–MD40)</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
              {MASTER_DATA_DOMAINS.map((md) => (
                <div key={md.id} className="p-3.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#155EEF]">{md.id}</span>
                    <span className="text-[10px] font-mono text-[#667085]">v{md.schemaVersion}</span>
                  </div>
                  <p className="font-semibold text-[#101828]">{md.nameVi}</p>
                  <p className="text-[11px] text-[#667085] truncate" title={md.canonicalRepository}>{md.canonicalRepository}</p>
                  <p className="text-[11px] text-[#475467]">{md.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {initialTab === 'entrepreneurs' && (
        <div className="grid md:grid-cols-2 gap-4 text-xs">
          {ENTREPRENEUR_DIRECTORY.filter((p) => p.consentConfirmed).map((p) => (
            <div key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-sm text-[#101828]">
                  <Users className="w-4 h-4 text-[#155EEF]" /> {p.fullName}
                </span>
                <span className="font-mono text-[10px] text-[#667085]">{p.id} · {p.classification}</span>
              </div>
              <p className="font-medium text-[#344054]">{p.title} · {p.publicAffiliations.join(' / ')}</p>
              <p className="text-[#475467]">{p.bio}</p>
              <p><strong>Chuyên môn:</strong> {p.expertise.join(', ')}</p>
              <p><strong>Khách hàng lý tưởng:</strong> {p.idealCustomer}</p>
              <p><strong>Contact Spheres:</strong> {p.contactSphereCodes.join(', ')}</p>
              <p className="text-[#667085]">Lịch gặp: {p.availability} · Không thu thập thông tin liên hệ riêng tư trái phép.</p>
            </div>
          ))}
        </div>
      )}

      {initialTab === 'factories' && (
        <div className="grid md:grid-cols-3 gap-4 text-xs">
          {FACTORY_ATLAS.map((f) => (
            <div key={f.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
              <div className="flex items-center justify-between">
                <Factory className="w-4 h-4 text-[#155EEF]" />
                <span className="font-mono text-[10px] text-[#B54708]">{f.classification}</span>
              </div>
              <h2 className="text-sm font-bold text-[#101828]">{f.name}</h2>
              <p className="text-[#667085]">{f.province}{f.industrialPark ? ` · ${f.industrialPark}` : ''}</p>
              <p><strong>Năng lực:</strong> {f.capabilities.join(', ')}</p>
              <p><strong>OEM/ODM:</strong> {f.oemOdmSupported ? 'Có hỗ trợ mẫu' : 'Chưa xác nhận'}</p>
              <p className="text-[#475467]">{f.moqNote}</p>
              <p className="text-[11px] text-[#667085] border-t border-[#E4E7EC] pt-2">{f.capacityNote}</p>
            </div>
          ))}
        </div>
      )}

      {initialTab === 'distribution' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 overflow-x-auto text-xs space-y-3">
          <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
            <Network className="w-4 h-4 text-[#155EEF]" /> Quan hệ phân phối & Tuyển đại lý (Không tự nhận ủy quyền)
          </h2>
          <table className="w-full text-left min-w-[700px]">
            <thead className="border-b border-[#E4E7EC] text-[#667085]">
              <tr>
                <th className="py-2 pr-3">Thương hiệu</th>
                <th className="py-2 px-3">Đối tác / Trạng thái</th>
                <th className="py-2 px-3">Vai trò</th>
                <th className="py-2 px-3">Lãnh thổ</th>
                <th className="py-2 px-3">Xác minh</th>
                <th className="py-2 pl-3">Ghi chú nguồn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {DISTRIBUTION_RELATIONS.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-3 font-semibold text-[#101828]">{r.brandName}</td>
                  <td className="py-2.5 px-3">{r.partnerName}</td>
                  <td className="py-2.5 px-3 font-mono">{r.partnerRole}</td>
                  <td className="py-2.5 px-3">{r.territory}</td>
                  <td className="py-2.5 px-3 font-semibold text-[#B54708]">{r.verificationStatus}</td>
                  <td className="py-2.5 pl-3 text-[#475467]">{r.sourceNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {initialTab === 'geography' && (
        <div className="space-y-5 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
            <BizboxMap markers={geoMarkers} heightClass="h-[380px]" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {VIETNAM_GEO_NODES.map((g) => (
              <div key={g.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-bold text-[#101828]">
                    <MapPin className="w-3.5 h-3.5 text-[#155EEF]" /> {g.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#667085]">{g.region}</span>
                </div>
                <p className="text-[#475467]">{g.note}</p>
                <p className="text-[11px] text-[#667085]"><strong>Tên cũ / Alias:</strong> {g.historicalAliases.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {initialTab === 'templates' && (
        <div className="space-y-4 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'trade', label: `Trade Templates (${TRADE_OPPORTUNITY_TEMPLATES.length})` },
                { id: 'events', label: `Events & Community (${EVENT_COMMUNITY_TEMPLATES.length})` },
                { id: 'contact', label: `Contact Spheres (${CONTACT_SPHERE_TEMPLATES.length})` },
                { id: 'product', label: `Product Spheres (${PRODUCT_SPHERE_TEMPLATES.length})` },
                { id: 'power', label: `Power Teams (${POWER_TEAM_TEMPLATES_V101.length})` },
                { id: 'supply', label: `Supply Chains (${SUPPLY_CHAIN_TEMPLATES.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTemplateSection(t.id as typeof templateSection);
                    setPage(1);
                  }}
                  className={`h-8 px-3 rounded border font-semibold cursor-pointer ${
                    templateSection === t.id ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white text-[#475467] border-[#E4E7EC]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-2.5" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Lọc mẫu..."
                className="w-full h-8 pl-8 pr-2 border border-[#D0D5DD] rounded"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg divide-y divide-[#E4E7EC]">
            {pagedTemplates.map((item) => (
              <div key={item.code} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-[#155EEF] mr-2">{item.code}</span>
                  <span className="font-semibold text-[#101828]">{item.title}</span>
                  <p className="text-[11px] text-[#667085] mt-0.5">{item.sub}</p>
                </div>
                <span className="font-mono text-[10px] text-[#667085]">{item.cls}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-[#667085]">
            <span>Hiển thị {pagedTemplates.length} / {templateList.length} mẫu (Trang {page}/{totalPages})</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-8 px-3 border border-[#D0D5DD] rounded disabled:opacity-40 cursor-pointer">Trước</button>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="h-8 px-3 border border-[#D0D5DD] rounded disabled:opacity-40 cursor-pointer">Sau</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Award, Globe, Search, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_ENCYCLOPEDIA, DISTRIBUTION_RELATIONS } from '../data/businessUniverseEntities';
import { INDUSTRY_SECTORS } from '../data/businessUniverseTaxonomies';
import { normalizeVietnamese } from '../lib/search';

export function BrandEncyclopediaView({
  mode = 'all',
  slug,
}: {
  mode?: 'all' | 'by-industry' | 'by-origin';
  slug?: string;
}) {
  const { navigate } = useApp();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeVietnamese(query);
    if (!q) return BRAND_ENCYCLOPEDIA;
    return BRAND_ENCYCLOPEDIA.filter((b) =>
      normalizeVietnamese(`${b.name} ${b.originCountry} ${b.ownerName} ${b.productCategories.join(' ')}`).includes(q)
    );
  }, [query]);

  if (slug) {
    const brand = BRAND_ENCYCLOPEDIA.find((b) => b.slug === slug);
    if (!brand) {
      return (
        <div className="max-w-[960px] mx-auto px-4 py-16 text-center space-y-3">
          <h1 className="text-2xl font-bold text-[#101828]">404 — Không tìm thấy thương hiệu</h1>
          <button type="button" onClick={() => navigate('/brands')} className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">
            Về Bách khoa Thương hiệu
          </button>
        </div>
      );
    }
    const relations = DISTRIBUTION_RELATIONS.filter((d) => d.brandId === brand.id);
    return (
      <div className="max-w-[1160px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-semibold text-[#155EEF]">{brand.classification} · Xuất xứ: {brand.originCountry}</p>
              <h1 className="text-2xl font-bold text-[#101828] mt-1">{brand.name}</h1>
              <p className="text-xs text-[#667085] mt-1">Chủ sở hữu: {brand.ownerName} · Vai trò: {brand.roles.join(', ')}</p>
            </div>
            <button type="button" onClick={() => navigate('/brands')} className="h-9 px-3 border border-[#D0D5DD] rounded-md text-xs font-semibold cursor-pointer">
              ← Danh sách thương hiệu
            </button>
          </div>
          {!brand.mallVerified && (
            <div className="p-3 bg-[#FFF4E5] border border-[#FDB022] rounded text-xs text-[#7A2E0E] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Chưa cấp xác thực Mall / Đại lý ủy quyền thương mại. {brand.authorizedDistributorNote}</span>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-5 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
            <h2 className="text-sm font-bold text-[#101828]">Phạm vi & Nguồn gốc dữ liệu</h2>
            <p><strong>Danh mục:</strong> {brand.productCategories.join(', ')}</p>
            <p><strong>Trạng thái tư liệu:</strong> {brand.assetStatus}</p>
            <p><strong>Nguồn:</strong> {brand.sourceNote}</p>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
            <h2 className="text-sm font-bold text-[#101828]">Quan hệ phân phối ({relations.length})</h2>
            {relations.length === 0 ? (
              <p className="text-[#667085]">Chưa ghi nhận nhà phân phối đã xác minh.</p>
            ) : (
              relations.map((r) => (
                <div key={r.id} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                  <p className="font-semibold text-[#101828]">{r.partnerName} ({r.partnerRole})</p>
                  <p className="text-[#667085]">{r.territory} · {r.verificationStatus}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 V10.1 · Brand Encyclopedia</p>
            <h1 className="text-2xl font-bold text-[#101828] mt-1">Bách khoa Thương hiệu & Phân quyền Ủy quyền</h1>
            <p className="text-sm text-[#475467] mt-1">
              Phân biệt rõ chủ sở hữu thương hiệu, nhà sản xuất, nhà nhập khẩu và nhà phân phối. Không cấp tích Mall khi chưa có xác minh thực tế.
            </p>
          </div>
          <div className="flex gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md text-xs">
            {[
              { id: 'all', label: 'Tất cả', path: '/brands' },
              { id: 'by-industry', label: 'Theo ngành', path: '/brands/by-industry' },
              { id: 'by-origin', label: 'Theo xuất xứ', path: '/brands/by-origin' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(t.path)}
                className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${mode === t.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085]'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#667085] absolute left-3 top-2.5" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm thương hiệu, quốc gia, danh mục..."
            className="w-full h-9 pl-9 pr-3 text-xs border border-[#D0D5DD] rounded-md"
          />
        </div>
      </div>

      {mode === 'by-origin' ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {Array.from(new Set(filtered.map((b) => b.originCountry))).map((origin) => (
            <div key={origin} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#155EEF]" /> {origin}
              </h2>
              {filtered.filter((b) => b.originCountry === origin).map((b) => (
                <button key={b.id} type="button" onClick={() => navigate(`/brand/${b.slug}`)} className="w-full text-left p-2.5 bg-[#F5F7FA] rounded hover:border-[#155EEF] border border-[#E4E7EC] cursor-pointer">
                  <p className="font-semibold text-[#101828]">{b.name}</p>
                  <p className="text-[#667085]">{b.classification}</p>
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : mode === 'by-industry' ? (
        <div className="grid md:grid-cols-2 gap-4 text-xs">
          {INDUSTRY_SECTORS.filter((ind) => filtered.some((b) => b.industrySlugs.includes(ind.slug))).map((ind) => (
            <div key={ind.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-[#101828]">{ind.labels.vi}</h2>
              {filtered.filter((b) => b.industrySlugs.includes(ind.slug)).map((b) => (
                <button key={b.id} type="button" onClick={() => navigate(`/brand/${b.slug}`)} className="w-full text-left p-2.5 bg-[#F5F7FA] rounded border border-[#E4E7EC] hover:border-[#155EEF] cursor-pointer">
                  <p className="font-semibold text-[#101828]">{b.name}</p>
                  <p className="text-[#667085]">{b.originCountry} · {b.classification}</p>
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {filtered.map((b) => (
            <button key={b.id} type="button" onClick={() => navigate(`/brand/${b.slug}`)} className="text-left bg-white border border-[#E4E7EC] rounded-lg p-5 hover:border-[#155EEF] space-y-2 cursor-pointer">
              <div className="flex items-center justify-between">
                <Award className="w-4 h-4 text-[#155EEF]" />
                <span className={`font-mono text-[10px] font-semibold ${b.classification === 'PENDING_VERIFICATION' ? 'text-[#B54708]' : 'text-[#475467]'}`}>
                  {b.classification}
                </span>
              </div>
              <h2 className="text-sm font-bold text-[#101828]">{b.name}</h2>
              <p className="text-[#667085]">Xuất xứ: {b.originCountry} · Vai trò: {b.roles.join(', ')}</p>
              <p className="text-[#475467] line-clamp-2">{b.authorizedDistributorNote}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

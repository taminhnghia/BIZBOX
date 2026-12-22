import { useMemo, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import { normalizeVietnamese, runUniversalSearch, type SearchHit } from '../lib/search';

export function SearchResultsView() {
  const { globalSearch, setGlobalSearch, catalog, rfqs, navigate, searchHistory, addSearchHistory } = useApp();
  const { companies, clubs, powerTeams, opportunities } = useEcosystem();
  const { events, campaigns } = useBizbox360();

  const [category, setCategory] = useState<string>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');

  const allHits = useMemo(() => {
    const q = normalizeVietnamese(globalSearch);
    const base = runUniversalSearch(globalSearch, { ...catalog, rfqs });
    if (!q) return base;

    const extras: SearchHit[] = [];
    for (const c of companies) {
      if (normalizeVietnamese(`${c.tradingName} ${c.legalName} ${c.city} ${c.dna.productsServices.join(' ')}`).includes(q)) {
        extras.push({ id: c.id, type: 'seller', typeLabel: 'Doanh nghiệp', title: c.tradingName, subtitle: `${c.city} · ${c.verificationStatus}`, path: `/company/${c.slug}` });
      }
    }
    for (const cl of clubs) {
      if (normalizeVietnamese(`${cl.name} ${cl.city}`).includes(q)) {
        extras.push({ id: cl.id, type: 'article', typeLabel: 'CLB Doanh nhân', title: cl.name, subtitle: cl.city, path: '/clubs' });
      }
    }
    for (const pt of powerTeams) {
      if (normalizeVietnamese(`${pt.name} ${pt.targetScenario}`).includes(q)) {
        extras.push({ id: pt.id, type: 'article', typeLabel: 'Power Team', title: pt.name, subtitle: pt.targetScenario, path: '/power-teams' });
      }
    }
    for (const op of opportunities) {
      if (normalizeVietnamese(`${op.title} ${op.location} ${op.summary}`).includes(q)) {
        extras.push({ id: op.id, type: 'rfq', typeLabel: 'Cơ hội Trade', title: op.title, subtitle: op.location, path: '/trade' });
      }
    }
    for (const ev of events) {
      if (normalizeVietnamese(`${ev.title} ${ev.city} ${ev.summary}`).includes(q)) {
        extras.push({ id: ev.id, type: 'article', typeLabel: 'Sự kiện', title: ev.title, subtitle: `${ev.date} · ${ev.city}`, path: `/event/${ev.slug}` });
      }
    }
    for (const cmp of campaigns) {
      if (normalizeVietnamese(`${cmp.title} ${cmp.city} ${cmp.goalSummary}`).includes(q)) {
        extras.push({ id: cmp.id, type: 'article', typeLabel: 'Chiến dịch', title: cmp.title, subtitle: `${cmp.city} · ${cmp.templateCode}`, path: '/community' });
      }
    }

    const seen = new Set<string>();
    return [...base, ...extras].filter((h) => {
      const k = `${h.typeLabel}:${h.id}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [globalSearch, catalog, rfqs, companies, clubs, powerTeams, opportunities, events, campaigns]);

  const categories = useMemo(() => Array.from(new Set(allHits.map((h) => h.typeLabel))), [allHits]);

  const filtered = allHits.filter((h) => {
    if (category !== 'all' && h.typeLabel !== category) return false;
    if (cityFilter !== 'all' && !normalizeVietnamese(h.subtitle).includes(normalizeVietnamese(cityFilter))) return false;
    return true;
  });

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 V10.0 · Universal Search V3</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-1">Tìm kiếm hợp nhất toàn hệ sinh thái</h1>
          <p className="text-sm text-[#475467]">Hỗ trợ tiếng Việt không dấu trên Sản phẩm, Dịch vụ, Doanh nghiệp, CLB, Power Teams, Cơ hội Trade, Sự kiện, Chiến dịch & Bài viết.</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (globalSearch.trim()) addSearchHistory(globalSearch);
          }}
          className="flex flex-wrap gap-2"
        >
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#667085] absolute left-3 top-3" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Ví dụ: ghe cong thai hoc, green day, ergoviet, hcm..."
              className="w-full h-10 pl-9 pr-3 border border-[#D0D5DD] rounded-md text-sm"
            />
          </div>
          <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="h-10 px-3 border border-[#D0D5DD] rounded-md text-xs bg-white">
            <option value="all">Mọi khu vực</option>
            <option value="hồ chí minh">TP. Hồ Chí Minh</option>
            <option value="hà nội">Hà Nội</option>
            <option value="đà nẵng">Đà Nẵng</option>
          </select>
          <button type="submit" className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">
            Tìm kiếm
          </button>
        </form>

        {searchHistory.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[#667085]">Gần đây:</span>
            {searchHistory.slice(0, 6).map((h) => (
              <button key={h} type="button" onClick={() => setGlobalSearch(h)} className="px-2.5 py-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer">
                {h}
              </button>
            ))}
          </div>
        )}
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 rounded border cursor-pointer ${category === 'all' ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white border-[#E4E7EC]'}`}
          >
            Tất cả ({allHits.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded border cursor-pointer ${category === cat ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white border-[#E4E7EC]'}`}
            >
              {cat} ({allHits.filter((h) => h.typeLabel === cat).length})
            </button>
          ))}
        </div>
      )}

      <div className="bg-white border border-[#E4E7EC] rounded-lg divide-y divide-[#E4E7EC]">
        {!globalSearch.trim() ? (
          <div className="p-8 text-center text-sm text-[#667085]">Nhập từ khóa ở trên để tìm kiếm trên toàn bộ hệ sinh thái BIZBOX 360.</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#667085]">
            Không tìm thấy kết quả phù hợp. Thử từ khóa ngắn hơn hoặc{' '}
            <button type="button" onClick={() => navigate('/one-request')} className="text-[#155EEF] font-semibold underline cursor-pointer">
              tạo One Request
            </button>.
          </div>
        ) : (
          filtered.map((hit) => (
            <button
              key={`${hit.typeLabel}:${hit.id}`}
              type="button"
              onClick={() => navigate(hit.path)}
              className="w-full text-left px-5 py-4 hover:bg-[#F5F7FA] flex items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <span className="text-[11px] font-semibold text-[#155EEF]">{hit.typeLabel}</span>
                <p className="text-sm font-bold text-[#101828]">{hit.title}</p>
                <p className="text-xs text-[#667085]">{hit.subtitle}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#667085] shrink-0" />
            </button>
          ))
        )}
      </div>
    </div>
  );
}

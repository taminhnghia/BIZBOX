import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Building2, CheckCircle2, ChevronLeft, ChevronRight, Globe, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  V22_PILOT_CONTACT_SPHERES,
  V22_PILOT_POWER_TEAMS,
  V22_PROVINCES,
  type V22PublicDirectoryCard,
} from '../lib/v22DirectoryTypes';

function readInitialParam(key: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  return new URLSearchParams(window.location.search).get(key) || fallback;
}

export function V22PublicDirectoryPanel() {
  const { navigate } = useApp();
  const [q, setQ] = useState(() => readInitialParam('dir_q', ''));
  const [contactSphere, setContactSphere] = useState(() => readInitialParam('dir_cs', 'all'));
  const [powerTeam, setPowerTeam] = useState(() => readInitialParam('dir_pt', 'all'));
  const [province, setProvince] = useState(() => readInitialParam('dir_prov', 'all'));
  const [verifiedOnly, setVerifiedOnly] = useState(() => readInitialParam('dir_ver', 'false') === 'true');
  const [sort, setSort] = useState<'updated_desc' | 'name_asc' | 'name_desc'>('updated_desc');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [items, setItems] = useState<V22PublicDirectoryCard[]>([]);
  const [total, setTotal] = useState(0);
  const [persistence, setPersistence] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({
      q,
      contactSphere,
      powerTeam,
      province,
      verifiedOnly: String(verifiedOnly),
      sort,
      page: String(page),
      pageSize: String(pageSize),
    });

    if (typeof window !== 'undefined') {
      const nextUrl = new URL(window.location.href);
      q ? nextUrl.searchParams.set('dir_q', q) : nextUrl.searchParams.delete('dir_q');
      contactSphere !== 'all' ? nextUrl.searchParams.set('dir_cs', contactSphere) : nextUrl.searchParams.delete('dir_cs');
      powerTeam !== 'all' ? nextUrl.searchParams.set('dir_pt', powerTeam) : nextUrl.searchParams.delete('dir_pt');
      province !== 'all' ? nextUrl.searchParams.set('dir_prov', province) : nextUrl.searchParams.delete('dir_prov');
      verifiedOnly ? nextUrl.searchParams.set('dir_ver', 'true') : nextUrl.searchParams.delete('dir_ver');
      window.history.replaceState({}, '', nextUrl.toString());
    }

    try {
      const resp = await fetch(`/api/v1/directory?${params.toString()}`);
      const data = await resp.json();
      if (!resp.ok || data.ok === false) {
        throw new Error(data.error || `API danh bạ lỗi HTTP ${resp.status}.`);
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(Number(data.total || 0));
      setPersistence(String(data.persistence || ''));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được danh bạ công khai.');
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [q, contactSphere, powerTeam, province, verifiedOnly, sort, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchDirectory();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchDirectory]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E7EC] pb-3">
        <div>
          <p className="text-[11px] font-semibold text-[#155EEF] uppercase tracking-wide">
            Danh bạ B2B toàn quốc · V22.1 (DB-Paginated)
          </p>
          <h2 className="text-base font-bold text-[#101828] mt-0.5">
            Tìm kiếm doanh nghiệp đã xác nhận công khai (Contact Sphere → Power Team)
          </h2>
          <p className="text-xs text-[#475467] mt-0.5">
            Chỉ hiển thị hồ sơ đã được chủ doanh nghiệp xác nhận và duyệt xuất bản (không hiển thị hồ sơ Pilot riêng tư chưa claim).
          </p>
        </div>
        {persistence && (
          <span className="text-[11px] font-mono px-2 py-0.5 border border-[#D0D5DD] rounded bg-[#F9FAFB] text-[#475467]">
            {persistence}
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
        <div className="lg:col-span-2 relative">
          <Search className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-3 pointer-events-none" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Tìm có dấu/không dấu: tên DN, ngành, sản phẩm..."
            className="w-full h-9 pl-8 pr-3 border border-[#D0D5DD] rounded-md bg-[#F9FAFB] focus:bg-white focus:border-[#155EEF] focus:outline-none"
          />
        </div>
        <select
          aria-label="Lọc Contact Sphere V22"
          value={contactSphere}
          onChange={(e) => {
            setPage(1);
            setContactSphere(e.target.value);
          }}
          className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
        >
          <option value="all">Tất cả Contact Sphere</option>
          {V22_PILOT_CONTACT_SPHERES.map((cs) => (
            <option key={cs.code} value={cs.code}>{cs.nameVi}</option>
          ))}
        </select>
        <select
          aria-label="Lọc Power Team V22"
          value={powerTeam}
          onChange={(e) => {
            setPage(1);
            setPowerTeam(e.target.value);
          }}
          className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
        >
          <option value="all">Tất cả Power Team</option>
          {V22_PILOT_POWER_TEAMS.map((pt) => (
            <option key={pt.code} value={pt.code}>{pt.nameVi}</option>
          ))}
        </select>
        <select
          aria-label="Lọc tỉnh thành hoặc khu vực phục vụ"
          value={province}
          onChange={(e) => {
            setPage(1);
            setProvince(e.target.value);
          }}
          className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
        >
          <option value="all">Toàn quốc / Mọi tỉnh</option>
          {V22_PROVINCES.map((p) => (
            <option key={p.code} value={p.nameVi}>{p.nameVi}</option>
          ))}
        </select>
        <select
          aria-label="Sắp xếp"
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
        >
          <option value="updated_desc">Mới cập nhật</option>
          <option value="name_asc">Tên A → Z</option>
          <option value="name_desc">Tên Z → A</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <label className="inline-flex items-center gap-1.5 text-[#344054] cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => {
              setPage(1);
              setVerifiedOnly(e.target.checked);
            }}
          />
          <span>Chỉ hiển thị hồ sơ đã xác minh</span>
        </label>
        <span className="text-[#667085] font-mono">
          {loading ? 'Đang tải...' : `${total} doanh nghiệp công khai`}
        </span>
      </div>

      {error && (
        <div className="p-3 bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] rounded text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="p-6 text-center bg-[#F9FAFB] border border-dashed border-[#D0D5DD] rounded-md text-xs text-[#475467]">
          Chưa có doanh nghiệp công khai khớp bộ lọc từ database. Hồ sơ Pilot đang ở trạng thái <strong>DRAFT_PRIVATE / UNCLAIMED</strong> sẽ chỉ xuất hiện sau khi chủ doanh nghiệp xác nhận và được Admin duyệt xuất bản.
        </div>
      )}

      {items.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {items.map((item) => (
            <article key={item.orgId} className="border border-[#E4E7EC] rounded-lg p-4 space-y-2 hover:border-[#155EEF] transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#155EEF] shrink-0" />
                  <h3 className="font-bold text-[#101828] line-clamp-1">{item.tradingName}</h3>
                </div>
                {item.isDemo ? (
                  <span className="px-1.5 py-0.5 border border-[#D0D5DD] bg-[#F9FAFB] text-[#475467] rounded text-[10px]">DEMO</span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 border border-[#ABEFC6] bg-[#ECFDF3] text-[#067647] rounded text-[10px]">
                    <CheckCircle2 className="w-3 h-3" /> Đã xác nhận
                  </span>
                )}
              </div>
              <p className="text-[#475467] line-clamp-2">{item.descriptionVi || item.legalName || 'Chưa cập nhật giới thiệu.'}</p>
              <div className="text-[11px] text-[#667085] space-y-0.5">
                <p>Khu vực: {item.province || item.city || '—'}</p>
                {item.website && (
                  <p className="inline-flex items-center gap-1 text-[#155EEF] truncate max-w-full">
                    <Globe className="w-3 h-3 shrink-0" /> {item.website}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E4E7EC]">
                <span className="text-[10px] font-mono text-[#667085]">
                  {item.contactSphereCodes.slice(0, 2).join(', ') || 'Chưa gán Sphere'}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/company/${item.slug}`)}
                  className="text-[#155EEF] font-semibold hover:underline cursor-pointer"
                >
                  Xem gian hàng →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-xs pt-2 border-t border-[#E4E7EC]">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-8 px-2.5 border border-[#D0D5DD] rounded disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Trước
          </button>
          <span className="font-mono text-[#475467]">{page} / {totalPages}</span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="h-8 px-2.5 border border-[#D0D5DD] rounded disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
          >
            Sau <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}

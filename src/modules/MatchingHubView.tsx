import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Factory,
  Filter,
  Info,
  Layers,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDUSTRY_SECTORS } from '../data/businessUniverseTaxonomies';
import { SEED_BRANDS, SEED_PRODUCTS, SEED_SELLERS } from '../data/seed';
import {
  compareProductOffersByLandedCost,
  type SupplierRoleClass,
} from '../lib/catalogScaleEngine';
import {
  runExplainableMatching,
  sanitizeAiDiscoveryOutput,
} from '../lib/matchingEngine';
import { formatVND } from '../lib/tokens';

const ROLE_OPTIONS: { value: SupplierRoleClass | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả vai trò NCC' },
  { value: 'manufacturer', label: 'Nhà sản xuất' },
  { value: 'authorized_distributor', label: 'Nhà phân phối ủy quyền' },
  { value: 'brand_owner', label: 'Chủ sở hữu thương hiệu' },
  { value: 'trading_company', label: 'Đơn vị thương mại' },
];

const ENTITY_TYPE_LABEL: Record<string, string> = {
  company: 'Doanh nghiệp',
  supplier: 'Nhà cung cấp',
  product: 'Sản phẩm',
  service: 'Dịch vụ',
  power_team: 'Power Team (Mẫu)',
  supply_chain: 'Chuỗi cung ứng (Mẫu)',
  trade_template: 'Biểu mẫu giao thương',
};

const PROVENANCE_STYLE: Record<string, string> = {
  demo: 'bg-[#F5F7FA] text-[#344054] border-[#D0D5DD]',
  owner_managed: 'bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]',
  suggested_template: 'bg-[#FFF4E5] text-[#B54708] border-[#FEDF89]',
};

const PROVENANCE_LABEL: Record<string, string> = {
  demo: 'Dữ liệu DEMO',
  owner_managed: 'Tự khai báo',
  suggested_template: 'Gợi ý mẫu',
};

const PAGE_SIZE = 8;

export function MatchingHubView() {
  const { navigate } = useApp();

  const [query, setQuery] = useState('nội thất văn phòng');
  const [industrySlug, setIndustrySlug] = useState('');
  const [city, setCity] = useState('');
  const [preferredRole, setPreferredRole] = useState<SupplierRoleClass | 'all'>('all');
  const [page, setPage] = useState(1);

  const [compareProductId, setCompareProductId] = useState(SEED_PRODUCTS[0]?.id || '');
  const [compareQty, setCompareQty] = useState(10);

  const [guardDraft, setGuardDraft] = useState(
    'ROAR Coffee Roastery đã xác thực Mall Verified và cam kết chính hãng 100%.'
  );

  const matchingResult = useMemo(
    () =>
      runExplainableMatching({
        query,
        industrySlug: industrySlug || undefined,
        city: city || undefined,
        preferredRole,
        limit: 40,
      }),
    [query, industrySlug, city, preferredRole]
  );

  const totalPages = Math.max(1, Math.ceil(matchingResult.recommendations.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRecommendations = matchingResult.recommendations.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const selectedProduct = useMemo(
    () => SEED_PRODUCTS.find((p) => p.id === compareProductId) ?? SEED_PRODUCTS[0],
    [compareProductId]
  );

  const offerComparison = useMemo(() => {
    if (!selectedProduct) return [];
    return compareProductOffersByLandedCost({
      product: selectedProduct,
      qty: compareQty,
      sellers: SEED_SELLERS,
      brands: SEED_BRANDS,
      defaultVatPercent: 8,
    });
  }, [selectedProduct, compareQty]);

  const guardResult = useMemo(() => sanitizeAiDiscoveryOutput(guardDraft), [guardDraft]);

  const resetFilters = () => {
    setQuery('');
    setIndustrySlug('');
    setCity('');
    setPreferredRole('all');
    setPage(1);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-8">
      {/* Header */}
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            BIZBOX 360 V11.0 · Market Activation & Explainable Matching
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#101828] tracking-tight">
            Trung tâm Kết nối & So sánh Tổng chi phí
          </h1>
          <p className="text-sm text-[#475467]">
            Gợi ý đối tác, sản phẩm, dịch vụ, Power Team và chuỗi cung ứng có giải thích trọng số minh bạch. Tách biệt rõ nhà sản xuất, nhà phân phối ủy quyền và đơn vị thương mại.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/governance')}
            className="h-9 px-3.5 bg-white border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
          >
            Kiểm toán & Bảo mật V11
          </button>
          <button
            type="button"
            onClick={() => navigate('/rfq')}
            className="h-9 px-4 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            Tạo yêu cầu RFQ
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Honest disclaimer */}
      <div className="bg-[#F5F7FA] border border-[#D0D5DD] rounded-lg px-4 py-3 flex items-start gap-2.5 text-xs text-[#344054]">
        <Info className="w-4 h-4 text-[#155EEF] shrink-0 mt-0.5" />
        <p>{matchingResult.disclaimer}</p>
      </div>

      {/* Filters */}
      <section aria-label="Bộ lọc kết nối" className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#101828] inline-flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#155EEF]" />
            Bộ lọc nhu cầu tìm nguồn cung & đối tác
          </h2>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-[#155EEF] hover:underline cursor-pointer"
          >
            Xóa bộ lọc
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="space-y-1">
            <span className="text-xs font-medium text-[#344054]">Từ khóa nhu cầu</span>
            <div className="relative">
              <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="VD: ghế công thái học, vệ sinh, bao bì..."
                className="w-full h-10 pl-9 pr-3 text-xs bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none"
              />
            </div>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-[#344054]">Ngành kinh tế (IND01–IND40)</span>
            <select
              value={industrySlug}
              onChange={(e) => {
                setIndustrySlug(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 text-xs bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none"
            >
              <option value="">Tất cả 40 ngành</option>
              {INDUSTRY_SECTORS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.code} — {s.labels.vi}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-[#344054]">Khu vực ưu tiên</span>
            <input
              type="text"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPage(1);
              }}
              placeholder="VD: TP.HCM, Hà Nội, Bình Dương"
              className="w-full h-10 px-3 text-xs bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-[#344054]">Vai trò nhà cung cấp</span>
            <select
              value={preferredRole}
              onChange={(e) => {
                setPreferredRole(e.target.value as SupplierRoleClass | 'all');
                setPage(1);
              }}
              className="w-full h-10 px-3 text-xs bg-[#F5F7FA] border border-[#D0D5DD] rounded-md text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Context strip */}
        {(matchingResult.matchedIndustries.length > 0 ||
          matchingResult.matchedContactSpheres.length > 0 ||
          matchingResult.matchedProductSpheres.length > 0) && (
          <div className="pt-3 border-t border-[#E4E7EC] grid md:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="font-semibold text-[#101828] mb-1.5">Ngành liên quan</p>
              <div className="flex flex-wrap gap-1.5">
                {matchingResult.matchedIndustries.map((ind) => (
                  <button
                    key={ind.code}
                    type="button"
                    onClick={() => navigate(`/industry/${ind.slug}`)}
                    className="px-2 py-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-[#344054] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
                  >
                    {ind.code}: {ind.labelVi}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold text-[#101828] mb-1.5">Contact Spheres bổ trợ</p>
              <div className="flex flex-wrap gap-1.5">
                {matchingResult.matchedContactSpheres.slice(0, 4).map((cs) => (
                  <span key={cs.code} className="px-2 py-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-[#344054]">
                    {cs.code}: {cs.name}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold text-[#101828] mb-1.5">Product Spheres liên kết</p>
              <div className="flex flex-wrap gap-1.5">
                {matchingResult.matchedProductSpheres.slice(0, 4).map((ps) => (
                  <span key={ps.code} className="px-2 py-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-[#344054]">
                    {ps.code}: {ps.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Recommendations list */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#101828]">
            Kết quả gợi ý ({matchingResult.recommendations.length})
          </h2>
          <p className="text-xs text-[#667085] tabular-nums">
            Trang {safePage} / {totalPages}
          </p>
        </div>

        {pagedRecommendations.length === 0 ? (
          <div className="bg-white border border-dashed border-[#D0D5DD] rounded-lg p-10 text-center space-y-3">
            <Layers className="w-8 h-8 text-[#98A2B3] mx-auto" />
            <p className="text-sm font-semibold text-[#101828]">Không có đề xuất khớp với bộ lọc hiện tại</p>
            <p className="text-xs text-[#667085] max-w-md mx-auto">
              Thử bỏ giới hạn vai trò nhà cung cấp, mở rộng khu vực hoặc nhập từ khóa ngắn hơn (ví dụ: &quot;ghế&quot;, &quot;giấy&quot;, &quot;nội thất&quot;, &quot;vệ sinh&quot;).
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {pagedRecommendations.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3 biz-card-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-semibold text-[#155EEF]">
                        {ENTITY_TYPE_LABEL[item.entityType] || item.entityType}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-medium ${PROVENANCE_STYLE[item.provenance]}`}
                      >
                        {PROVENANCE_LABEL[item.provenance]}
                      </span>
                      {item.supplierRoleLabel && (
                        <span className="px-1.5 py-0.5 rounded border border-[#D0D5DD] bg-white text-[#101828] text-[10px] font-medium inline-flex items-center gap-1">
                          {item.supplierRole === 'manufacturer' ? (
                            <Factory className="w-3 h-3 text-[#155EEF]" />
                          ) : (
                            <Building2 className="w-3 h-3 text-[#FF7500]" />
                          )}
                          {item.supplierRoleLabel}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#101828] leading-snug">{item.title}</h3>
                    <p className="text-xs text-[#667085]">{item.subtitle}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold font-mono tabular-nums text-[#101828]">
                      {item.score}
                      <span className="text-xs font-normal text-[#667085]">/100</span>
                    </p>
                    <p className="text-[10px] text-[#667085]">Điểm khớp</p>
                  </div>
                </div>

                {/* Weight bar (solid color, zero gradients) */}
                <div className="h-1.5 bg-[#E4E7EC] rounded overflow-hidden">
                  <div className="h-full bg-[#155EEF]" style={{ width: `${item.score}%` }} />
                </div>

                <ul className="space-y-1 text-xs text-[#344054]">
                  {item.reasons.map((r, i) => (
                    <li key={`${item.id}-${r.factor}-${i}`} className="flex items-start justify-between gap-2">
                      <span>• {r.detail}</span>
                      <span className="font-mono text-[11px] text-[#667085] shrink-0">+{r.weight}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-2 border-t border-[#E4E7EC] flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => navigate(item.routePath)}
                    className="text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Xem hồ sơ liên kết
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="Phân trang kết quả" className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium bg-white disabled:opacity-40 cursor-pointer"
            >
              Trước
            </button>
            <span className="text-xs text-[#475467] tabular-nums px-2">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium bg-white disabled:opacity-40 cursor-pointer"
            >
              Sau
            </button>
          </nav>
        )}
      </section>

      {/* Landed Cost Comparison */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#101828] inline-flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#155EEF]" />
              So sánh Tổng chi phí giao đến nơi (Landed Cost)
            </h2>
            <p className="text-xs text-[#667085] mt-1">
              Tính tự động bậc giá sỉ, VAT 8%, phí vận chuyển, MOQ và kiểm tra ủy quyền thương hiệu (loại trừ ROAR Coffee đang chờ xác minh).
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-[#344054]">Sản phẩm chuẩn</span>
              <select
                value={compareProductId}
                onChange={(e) => setCompareProductId(e.target.value)}
                className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-[#F5F7FA] text-[#101828]"
              >
                {SEED_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-[#344054]">Số lượng</span>
              <input
                type="number"
                min={1}
                max={1000}
                value={compareQty}
                onChange={(e) => setCompareQty(Math.max(1, Number(e.target.value) || 1))}
                className="h-9 w-24 px-3 text-xs border border-[#D0D5DD] rounded-md bg-[#F5F7FA] text-[#101828] tabular-nums"
              />
            </label>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E4E7EC] rounded-lg">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-[#475467] border-b border-[#E4E7EC]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Nhà cung cấp & SKU</th>
                <th className="px-4 py-2.5 font-semibold">Vai trò</th>
                <th className="px-4 py-2.5 font-semibold">Ủy quyền hãng</th>
                <th className="px-4 py-2.5 font-semibold text-right">MOQ / Tồn</th>
                <th className="px-4 py-2.5 font-semibold text-right">Đơn giá bậc</th>
                <th className="px-4 py-2.5 font-semibold text-right">VAT (8%) + Giao</th>
                <th className="px-4 py-2.5 font-semibold text-right">Tổng Landed Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {offerComparison.map((row) => (
                <tr key={row.offerId} className="hover:bg-[#F5F7FA]/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#101828]">{row.sellerName}</p>
                    <p className="text-[11px] font-mono text-[#667085]">{row.sku} · {row.channel.toUpperCase()}</p>
                  </td>
                  <td className="px-4 py-3 text-[#344054]">{row.supplierRoleLabel}</td>
                  <td className="px-4 py-3">
                    {row.brandAuthorized ? (
                      <span className="inline-flex items-center gap-1 text-[#067647] font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" /> Đã xác nhận (DEMO)
                      </span>
                    ) : (
                      <span className="text-[#667085]">Chưa/Không ủy quyền</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <span className={row.moqSatisfied ? 'text-[#067647]' : 'text-[#B54708] font-semibold'}>
                      {row.moq} / {row.stockQty}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVND(row.unitPriceAfterTierVnd)}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#475467]">
                    {formatVND(row.vatAmountVnd + row.deliveryFeeVnd)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[#101828]">
                    {formatVND(row.landedTotalVnd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* AI Discovery Honesty Guard Preview */}
      <section className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-[#FF7500] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-[#101828]">Bộ lọc kiểm soát nội dung khám phá tự động</h2>
            <p className="text-xs text-[#475467] mt-0.5">
              Chặn tự động các tuyên bố xác minh chưa có bằng chứng, gắn sai trạng thái ROAR Coffee hoặc nội dung đa cấp/cam kết lợi nhuận.
            </p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4 pt-1">
          <label className="space-y-1">
            <span className="text-xs font-medium text-[#344054]">Nội dung đầu vào cần kiểm duyệt</span>
            <textarea
              rows={3}
              value={guardDraft}
              onChange={(e) => setGuardDraft(e.target.value)}
              className="w-full p-3 text-xs bg-white border border-[#D0D5DD] rounded-md text-[#101828] focus:border-[#155EEF] focus:outline-none"
            />
          </label>
          <div className="bg-white border border-[#E4E7EC] rounded-md p-3 space-y-2 text-xs">
            <p className="font-semibold text-[#101828]">Kết quả sau kiểm soát:</p>
            <p className="text-[#344054]">{guardResult.safeText}</p>
            {guardResult.flaggedClaims.length > 0 ? (
              <ul className="space-y-1 text-[#B54708] pt-1 border-t border-[#E4E7EC]">
                {guardResult.flaggedClaims.map((f, idx) => (
                  <li key={idx}>• {f}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[#067647] pt-1 border-t border-[#E4E7EC]">
                Không phát hiện tuyên bố rủi ro chưa kiểm chứng.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

import { useState } from 'react';
import { Download, RotateCcw, Upload, Repeat, Users, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FAQ_ITEMS, USER_ROLES } from '../data/seed';
import {
  COMMERCIAL_MEMBERSHIP_REGISTRY,
  ENTERPRISE_INQUIRY_NOTE,
  recordCommercialEvent,
} from '../lib/commercialMembership';
import { JOURNAL_ARTICLES } from '../lib/search';
import { getConnectionDiagnostics } from '../lib/db/adapter';
import { isDemoMode } from '../lib/runtimeMode';
import { formatDateVN, formatVND } from '../lib/tokens';
import { ProductionAccountCenterView } from './ProductionAccountCenterView';
import { COMMERCIAL_LANDING_COPY } from './commercial/landingCopy';

export function SupplyView() {
  const { groupBuys, joinGroupBuy, recurring, toggleRecurringStatus, adjustRecurringQty, catalog, addToCart } = useApp();
  const reorderCandidates = catalog.products.filter((p) => p.isRecurringEligible);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6">
        <h1 className="text-2xl font-bold text-[#101828]">Cung ứng định kỳ, mua chung & đặt lại thông minh</h1>
        <p className="text-sm text-[#475467] mt-1">
          Lập lịch giao vật tư tiêu hao tự động, tham gia mua chung theo tòa nhà (xuất hóa đơn VAT riêng từng doanh nghiệp) và đề xuất đặt lại có phê duyệt.
        </p>
      </div>

      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <h2 className="text-base font-bold text-[#101828]">Đề xuất đặt lại thông minh (cần phê duyệt trước khi tạo đơn)</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {reorderCandidates.map((p) => {
            const offer = p.offers[0];
            return (
              <div key={p.id} className="p-4 border border-[#E4E7EC] rounded-lg space-y-2 text-xs">
                <p className="font-bold text-[#101828]">{p.name}</p>
                <p className="text-[#667085]">Gợi ý chu kỳ: 30 ngày · Số lượng đề xuất: {Math.max(5, offer.moq)} {p.unit}</p>
                <p className="font-mono font-bold text-[#155EEF]">{formatVND(offer.unitPriceVnd * Math.max(5, offer.moq))}</p>
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      offerId: offer.id,
                      productId: p.id,
                      productName: p.name,
                      sellerId: offer.sellerId,
                      sellerName: 'Nhà bán mặc định',
                      channel: offer.channel,
                      unitPriceVnd: offer.unitPriceVnd,
                      qty: Math.max(5, offer.moq),
                      moq: offer.moq,
                      deliveryFeeVnd: offer.deliveryFeeVnd,
                      invoiceIssuer: offer.invoiceIssuer,
                      warrantyProvider: offer.warrantyProvider,
                    })
                  }
                  className="h-8 px-3 bg-[#155EEF] text-white rounded font-medium cursor-pointer"
                >
                  Duyệt & Thêm vào giỏ
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-base font-bold text-[#101828] flex items-center gap-2"><Users className="w-4 h-4 text-[#155EEF]" /> Mua chung theo tòa nhà</h2>
          {groupBuys.map((gb) => {
            const pct = Math.min(100, Math.round((gb.currentUnits / gb.targetUnits) * 100));
            return (
              <div key={gb.id} className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-2 text-xs">
                <p className="font-bold text-[#101828]">{gb.title}</p>
                <p className="text-[#667085]">{gb.building} · Bạn đã đăng ký: {gb.joinedUnits} đơn vị</p>
                <div className="h-2 bg-[#E4E7EC] rounded overflow-hidden"><div className="h-full bg-[#155EEF]" style={{ width: `${pct}%` }} /></div>
                <div className="flex justify-between items-center">
                  <span className="font-mono tabular-nums">{gb.currentUnits}/{gb.targetUnits} ({pct}%)</span>
                  <button type="button" onClick={() => joinGroupBuy(gb.id, 10)} className="h-7 px-3 bg-[#101828] text-white rounded text-[11px] cursor-pointer">+10 đơn vị</button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <h2 className="text-base font-bold text-[#101828] flex items-center gap-2"><Repeat className="w-4 h-4 text-[#FF7500]" /> Hợp đồng cung ứng định kỳ</h2>
          <div className="divide-y divide-[#E4E7EC]">
            {recurring.map((r) => (
              <div key={r.id} className="py-3 text-xs space-y-2">
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold text-[#101828]">{r.title}</p>
                    <p className="text-[#667085]">{r.supplierName} · {r.cadence} · Giao kế: {r.nextDelivery}</p>
                  </div>
                  <span className="font-semibold text-[#155EEF]">{r.status}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-mono font-bold">{formatVND(r.estimatedVnd)}</span>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => adjustRecurringQty(r.id, -0.5)} className="h-7 px-2 border border-[#D0D5DD] rounded cursor-pointer">-SL</button>
                    <button type="button" onClick={() => adjustRecurringQty(r.id, 0.5)} className="h-7 px-2 border border-[#D0D5DD] rounded cursor-pointer">+SL</button>
                    <button type="button" onClick={() => toggleRecurringStatus(r.id)} className="h-7 px-3 border border-[#D0D5DD] rounded cursor-pointer">{r.status === 'active' ? 'Tạm dừng' : 'Kích hoạt'}</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PricingView() {
  const { locale, navigate } = useApp();
  const demo = isDemoMode();
  const copy = (COMMERCIAL_LANDING_COPY[locale] ?? COMMERCIAL_LANDING_COPY.vi).pricing;
  const enterprise = ENTERPRISE_INQUIRY_NOTE[locale] ?? ENTERPRISE_INQUIRY_NOTE.vi;

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.eyebrow}</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-1 text-balance">{copy.title}</h1>
          <p className="text-sm text-[#475467] mt-1.5">{copy.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/gioi-thieu')}
            className="h-10 px-4 border border-[#D0D5DD] text-xs font-semibold text-[#101828] rounded-md hover:border-[#155EEF] cursor-pointer whitespace-nowrap"
          >
            {locale === 'en' ? 'Commercial overview' : locale === 'zh' ? '产品介绍' : locale === 'ja' ? '製品紹介' : locale === 'ko' ? '서비스 소개' : 'Xem trang giới thiệu'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/entitlements')}
            className="h-10 px-4 border border-[#155EEF] text-xs font-semibold text-[#155EEF] rounded-md hover:bg-[#EFF4FF] cursor-pointer whitespace-nowrap"
          >
            {locale === 'en' ? 'Membership Center' : locale === 'zh' ? '会员中心' : locale === 'ja' ? 'メンバーシップ管理' : locale === 'ko' ? '멤버십 센터' : 'Trung tâm Thành viên'}
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {COMMERCIAL_MEMBERSHIP_REGISTRY.map((p) => (
          <article
            key={p.planId}
            className={`bg-white border rounded-xl p-5 flex flex-col ${
              p.recommended ? 'border-[#155EEF] bg-[#F8FAFF]' : 'border-[#E4E7EC]'
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-base font-bold text-[#101828]">{p.name[locale]}</h2>
              {p.recommended && <span className="text-[11px] font-semibold text-[#155EEF]">{copy.recommended}</span>}
            </div>
            <p className="text-xs text-[#475467] mt-1.5 min-h-[34px]">{p.tagline[locale]}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#101828] mt-3">
              {formatVND(p.monthlyPriceVnd)}
              <span className="text-xs font-sans font-normal text-[#667085]">{copy.perMonth}</span>
            </p>
            <p className="text-[11px] text-[#667085] mt-1">{p.priceNote[locale]}</p>
            <ul className="mt-4 space-y-2 text-xs text-[#344054] flex-1">
              {p.bullets[locale].map((line) => (
                <li key={line}>· {line}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                recordCommercialEvent('pricing_plan_selected', { planCode: p.planCode, source: 'pricing_view' }, demo);
                navigate(p.planCode === 'free' ? '/register' : '/gioi-thieu');
              }}
              className={`mt-5 h-10 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                p.recommended
                  ? 'bg-[#155EEF] text-white hover:bg-[#104BC4]'
                  : 'border border-[#D0D5DD] text-[#101828] hover:border-[#155EEF]'
              }`}
            >
              {p.ctaLabel[locale]}
            </button>
          </article>
        ))}
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-sm font-bold text-[#101828]">{enterprise.title}</h2>
          <p className="text-xs text-[#475467] mt-1">{enterprise.desc}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/gioi-thieu')}
          className="h-10 px-4 border border-[#101828] text-xs font-semibold text-[#101828] rounded-md hover:bg-[#101828] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          {enterprise.cta}
        </button>
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-x-auto">
        <table className="w-full text-xs text-left min-w-[640px]">
          <thead className="bg-[#F5F7FA] text-[#475467] border-b border-[#E4E7EC]">
            <tr>
              <th className="py-3 px-4 font-semibold">{copy.compareCols.feature}</th>
              <th className="py-3 px-4 font-semibold">{copy.compareCols.free}</th>
              <th className="py-3 px-4 font-semibold text-[#155EEF]">{copy.compareCols.starter}</th>
              <th className="py-3 px-4 font-semibold">{copy.compareCols.growth}</th>
              <th className="py-3 px-4 font-semibold">{copy.compareCols.pro}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7EC]">
            {copy.compareRows.map((row) => (
              <tr key={row.feature}>
                <td className="py-3 px-4 font-medium text-[#101828]">{row.feature}</td>
                <td className="py-3 px-4 text-[#475467] tabular-nums">{row.free}</td>
                <td className="py-3 px-4 text-[#101828] font-medium tabular-nums">{row.starter}</td>
                <td className="py-3 px-4 text-[#475467] tabular-nums">{row.growth}</td>
                <td className="py-3 px-4 text-[#475467] tabular-nums">{row.pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-[#667085]">
        {copy.policyNote} · {copy.billingNotice}
      </p>
    </div>
  );
}

export function AccountDataView() {
  if (!isDemoMode()) {
    return <ProductionAccountCenterView />;
  }
  return <DemoAccountDataView />;
}

function DemoAccountDataView() {
  const { activeOrg, activeRole, setActiveRole, exportDemoData, importDemoData, resetDemoData, toast } = useApp();
  const [importText, setImportText] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const diag = getConnectionDiagnostics();

  const handleExport = () => {
    const json = exportDemoData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bizbox-demo-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Đã xuất bản sao lưu dữ liệu DEMO (.json)', 'success');
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <h1 className="text-2xl font-bold text-[#101828]">Tài khoản, Chuyển vai trò & Quản lý dữ liệu DEMO</h1>
        <p className="text-sm text-[#475467]">{activeOrg.name} · MST {activeOrg.taxCode}</p>
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3 text-xs">
        <h2 className="text-sm font-bold text-[#101828]">Trạng thái kết nối dữ liệu (Diagnostics)</h2>
        <div className="grid sm:grid-cols-2 gap-3 bg-[#F5F7FA] p-4 rounded border border-[#E4E7EC] font-mono">
          <p>requestedMode: {diag.requestedMode}</p>
          <p>effectiveMode: {diag.effectiveMode}</p>
          <p>engine: {diag.engine}</p>
          <p>databaseConnected: {String(diag.databaseConnected)}</p>
          <p>schemaVersion: v{diag.schemaVersion}</p>
          <p>timezone: {diag.timezone}</p>
        </div>
        {diag.warning && <p className="text-[#B54708] font-medium">{diag.warning}</p>}
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3 text-xs">
        <label className="block font-bold text-[#101828]">Chuyển đổi vai trò DEMO (25 vai trò)</label>
        <select value={activeRole} onChange={(e) => setActiveRole(e.target.value as typeof activeRole)} className="w-full max-w-md h-9 px-3 border border-[#D0D5DD] rounded bg-white">
          {USER_ROLES.map((r) => <option key={r.id} value={r.id}>[{r.group}] {r.label}</option>)}
        </select>
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 text-xs">
        <h2 className="text-sm font-bold text-[#101828]">Sao lưu, Khôi phục & Đặt lại dữ liệu DEMO</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExport} className="h-9 px-4 bg-[#155EEF] text-white rounded font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Xuất JSON
          </button>
          <button type="button" onClick={() => setConfirmReset(true)} className="h-9 px-4 border border-[#FECACA] text-[#B42318] rounded font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> Đặt lại toàn bộ DEMO
          </button>
        </div>
        {confirmReset && (
          <div className="p-4 bg-[#FFF4E5] border border-[#FDB022] rounded flex flex-wrap items-center justify-between gap-3">
            <span className="font-medium text-[#7A2E0E]">Xác nhận xóa toàn bộ dữ liệu demo đã tạo trên trình duyệt?</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmReset(false)} className="h-8 px-3 border border-[#D0D5DD] bg-white rounded cursor-pointer">Hủy</button>
              <button type="button" onClick={() => { resetDemoData(); setConfirmReset(false); }} className="h-8 px-3 bg-[#B42318] text-white rounded cursor-pointer">Xác nhận đặt lại</button>
            </div>
          </div>
        )}
        <div className="space-y-2 pt-2 border-t border-[#E4E7EC]">
          <textarea rows={3} value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="Dán nội dung snapshot JSON vào đây để khôi phục..." className="w-full p-2.5 font-mono border border-[#D0D5DD] rounded bg-[#F5F7FA]" />
          <button type="button" onClick={() => { if (importText.trim()) importDemoData(importText); }} className="h-9 px-4 bg-[#101828] text-white rounded font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Nhập JSON Snapshot
          </button>
        </div>
      </div>
    </div>
  );
}

export function OrdersPageView() {
  const { orders, transitionSubOrderStatus, navigate } = useApp();
  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-6 py-8 space-y-5 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6">
        <h1 className="text-2xl font-bold text-[#101828]">Quản lý Đơn hàng (Parent & Sub-orders)</h1>
        <p className="text-sm text-[#475467] mt-1">Theo dõi đơn mẫu tách theo từng nhà bán, phê duyệt, giao hàng, đổi trả và hủy đơn con.</p>
      </div>
      {orders.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center space-y-3">
          <p className="text-sm font-semibold">Chưa có đơn hàng mẫu nào</p>
          <button type="button" onClick={() => navigate('/shopping')} className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded cursor-pointer">Khám phá sản phẩm</button>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-mono font-bold text-sm text-[#101828]">{order.id}</p>
                <p className="text-[#667085]">{formatDateVN(order.createdAt)} · {order.invoiceCompany}</p>
              </div>
              <div className="text-right">
                <p className="font-mono font-bold text-sm">{formatVND(order.totalGmvVnd + order.totalDeliveryVnd)}</p>
                <p className="text-[#667085]">Idempotency: {order.idempotencyKey}</p>
              </div>
            </div>
            <div className="divide-y divide-[#E4E7EC] border-t border-[#E4E7EC]">
              {order.subOrders.map((sub) => (
                <div key={sub.id} className="pt-3 pb-1 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#101828]">{sub.sellerName} ({sub.id})</p>
                    <p className="text-[#155EEF] font-medium">Trạng thái: {sub.status}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sub.status === 'pending_approval' && (
                      <button type="button" onClick={() => transitionSubOrderStatus(order.id, sub.id, 'confirmed')} className="h-7 px-3 bg-[#155EEF] text-white rounded cursor-pointer">Phê duyệt</button>
                    )}
                    {sub.status === 'confirmed' && (
                      <button type="button" onClick={() => transitionSubOrderStatus(order.id, sub.id, 'shipping')} className="h-7 px-3 border border-[#D0D5DD] rounded cursor-pointer">Giao hàng</button>
                    )}
                    {sub.status === 'shipping' && (
                      <button type="button" onClick={() => transitionSubOrderStatus(order.id, sub.id, 'delivered')} className="h-7 px-3 border border-[#D0D5DD] rounded cursor-pointer">Đã nhận</button>
                    )}
                    {!['cancelled', 'disputed'].includes(sub.status) && (
                      <button type="button" onClick={() => transitionSubOrderStatus(order.id, sub.id, 'cancelled')} className="h-7 px-3 text-[#B42318] border border-[#FECACA] rounded cursor-pointer">Hủy đơn con</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function BookingsPageView() {
  const { bookings, rentalOrders, viewings } = useApp();
  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-6 py-8 space-y-5 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6">
        <h1 className="text-2xl font-bold text-[#101828]">Lịch đặt Dịch vụ, Thuê thiết bị & Xem mặt bằng</h1>
      </div>
      <div className="space-y-3 text-xs">
        {bookings.map((b) => (
          <div key={b.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4">
            <p className="font-bold text-[#101828]">{b.id} · {b.providerName}</p>
            <p className="text-[#475467]">{b.services.map((s) => s.name).join(', ')} · {b.scheduledDate}</p>
          </div>
        ))}
        {rentalOrders.map((r) => (
          <div key={r.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4">
            <p className="font-bold text-[#101828]">{r.id} · {r.equipmentName}</p>
            <p className="text-[#475467]">{r.qty} bộ × {r.months} tháng · Cọc {formatVND(r.depositVnd)}</p>
          </div>
        ))}
        {viewings.map((v) => (
          <div key={v.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4">
            <p className="font-bold text-[#101828]">{v.id} · Xem mặt bằng: {v.listingTitle}</p>
            <p className="text-[#475467]">Ngày: {v.date}</p>
          </div>
        ))}
        {bookings.length + rentalOrders.length + viewings.length === 0 && (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center text-[#667085]">Chưa có lịch hẹn nào trong phiên demo.</div>
        )}
      </div>
    </div>
  );
}

export function FavoritesPageView() {
  const { favorites, recentlyViewed, catalog, toggleFavorite, navigate } = useApp();
  const favItems = catalog.products.filter((p) => favorites.includes(p.id));
  const recentItems = recentlyViewed
    .map((id) => catalog.products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <h1 className="text-2xl font-bold text-[#101828]">Sản phẩm đã lưu & Xem gần đây</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {favItems.map((p) => (
          <div key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2 text-xs">
            <p className="font-bold text-[#101828]">{p.name}</p>
            <p className="text-[#667085]">{p.category}</p>
            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => navigate(`/product/${p.slug}`)} className="text-[#155EEF] font-semibold cursor-pointer">Xem</button>
              <button type="button" onClick={() => toggleFavorite(p.id)} className="text-[#B42318] cursor-pointer">Bỏ lưu</button>
            </div>
          </div>
        ))}
      </div>
      {recentItems.length > 0 && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
          <h2 className="text-base font-bold text-[#101828]">Đã xem gần đây</h2>
          <div className="flex flex-wrap gap-2">
            {recentItems.map((p) => (
              <button key={p.id} type="button" onClick={() => navigate(`/product/${p.slug}`)} className="px-3 py-1.5 text-xs bg-[#F5F7FA] border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer">
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function MessagesPageView() {
  const { notifications, markAllNotificationsRead } = useApp();
  return (
    <div className="max-w-[900px] mx-auto px-4 lg:px-6 py-8 space-y-5 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#101828]">Tin nhắn & Thông báo hệ thống</h1>
        <button type="button" onClick={markAllNotificationsRead} className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer">Đánh dấu đã đọc</button>
      </div>
      <div className="bg-white border border-[#E4E7EC] rounded-lg divide-y divide-[#E4E7EC]">
        {notifications.map((n) => (
          <div key={n.id} className="p-4 text-xs">
            <p className="font-semibold text-[#101828]">{n.title}</p>
            <p className="text-[#667085] mt-1">{n.time}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HelpPageView() {
  const { navigate } = useApp();
  const roleLinks = [
    { label: 'Đăng ký 20 vai trò', route: '/onboarding' },
    { label: 'Trung tâm điều hành', route: '/business-hub' },
    { label: 'Business Wiki (100 bài)', route: '/wiki' },
    { label: 'Người mua & RFQ', route: '/rfq' },
    { label: 'Nhà cung cấp', route: '/seller' },
    { label: 'Contact Sphere', route: '/contact-spheres' },
    { label: 'Power Team', route: '/power-teams' },
    { label: 'Quản trị hệ thống', route: '/admin-center' },
  ];
  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <h1 className="text-2xl font-bold text-[#101828]">Trung tâm Hỗ trợ & Câu hỏi thường gặp</h1>
        <p className="text-xs text-[#475467]">
          Chọn nhanh khu vực hỗ trợ theo vai trò trên BIZBOX 360. Tài liệu hướng dẫn chuyên sâu nằm riêng tại <strong>/wiki</strong>.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {roleLinks.map((rl) => (
            <button
              key={rl.route}
              type="button"
              onClick={() => navigate(rl.route)}
              className="h-8 px-3 bg-[#F5F7FA] hover:bg-[#155EEF] hover:text-white border border-[#E4E7EC] rounded-md text-xs font-medium text-[#101828] cursor-pointer transition-colors"
            >
              {rl.label}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 divide-y divide-[#E4E7EC]">
        {FAQ_ITEMS.map((item) => (
          <div key={item.q} className="py-4 space-y-1.5">
            <h2 className="text-sm font-bold text-[#101828]">{item.q}</h2>
            <p className="text-xs text-[#475467] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function JournalPageView() {
  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6">
        <h1 className="text-2xl font-bold text-[#101828]">BIZBOX Journal — Tri thức Thu mua & Vận hành</h1>
      </div>
      <div className="space-y-4">
        {JOURNAL_ARTICLES.map((art) => (
          <article key={art.slug} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
            <p className="text-[11px] text-[#155EEF] font-medium">{art.category} · {art.date} · {art.readTime}</p>
            <h2 className="text-lg font-bold text-[#101828]">{art.title}</h2>
            <p className="text-xs font-medium text-[#475467]">{art.summary}</p>
            <p className="text-xs text-[#667085] leading-relaxed pt-1">{art.content}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function LegalPageView() {
  const { route, locale } = useApp();
  const vi = locale === 'vi';
  const showPrivacy = route.pathname !== '/terms';
  const showTerms = route.pathname !== '/privacy';
  const operator = 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG';
  const privacyTitle = vi ? 'Chính sách quyền riêng tư' : 'Privacy policy';
  const termsTitle = vi ? 'Điều khoản sử dụng' : 'Terms of service';
  const privacy = vi ? [
    ['Phạm vi', 'BIZBOX 360 do CÔNG TY CỔ PHẦN ĐẦU TƯ AG vận hành, là nền tảng kết nối và vận hành doanh nghiệp đang trong giai đoạn thử nghiệm. Chính sách này mô tả dữ liệu được xử lý khi sử dụng tài khoản và dịch vụ.'],
    ['Dữ liệu tài khoản', 'Khi đăng ký hoặc đăng nhập, hệ thống xử lý email, tên hiển thị, mã định danh tài khoản, thông tin xác thực và phiên đăng nhập. Khi bạn dùng Google, BIZBOX sử dụng thông tin định danh cơ bản do Google cung cấp để xác thực và liên kết tài khoản. BIZBOX không yêu cầu quyền đọc Gmail, Google Drive hoặc danh bạ Google trong luồng đăng nhập này.'],
    ['Dữ liệu sử dụng', 'Thông tin hồ sơ bạn cung cấp, tổ chức, vai trò, quyền truy cập, dữ liệu nghiệp vụ bạn nhập và nhật ký hoạt động cần thiết có thể được xử lý để vận hành dịch vụ, xác minh quyền truy cập, hỗ trợ người dùng và bảo vệ hệ thống. Dữ liệu Google được sử dụng cho mục đích xác thực và quản lý tài khoản, không dùng để quảng cáo.'],
    ['Nhà cung cấp dịch vụ', 'BIZBOX sử dụng Google để xác thực qua OAuth, Supabase để xác thực và lưu trữ dữ liệu ứng dụng, Vercel để vận hành website và API. Dữ liệu cần thiết được xử lý bởi các nhà cung cấp này để cung cấp dịch vụ.'],
    ['Danh bạ doanh nghiệp', 'Hồ sơ danh bạ thử nghiệm có thể đến từ nguồn thông tin doanh nghiệp công khai hoặc dữ liệu do người dùng cung cấp. Hồ sơ nhập vào mặc định ở trạng thái riêng tư, chưa được doanh nghiệp nhận quyền quản lý. Việc có tên trong danh bạ không hàm ý hợp tác hoặc xác nhận của doanh nghiệp.'],
    ['Bảo mật và lưu giữ', 'Hệ thống sử dụng xác thực, phân quyền và kiểm soát truy cập. Dữ liệu được lưu giữ theo nhu cầu vận hành, bảo mật và nghĩa vụ áp dụng. Người dùng không nên đưa mật khẩu, khóa bí mật hoặc thông tin nhạy cảm vào nội dung danh bạ.'],
    ['Quyền của người dùng', 'Bạn có thể gửi yêu cầu truy cập, sửa, xóa dữ liệu tài khoản hoặc gỡ thông tin danh bạ tới địa chỉ liên hệ bên dưới. Yêu cầu có thể cần xác minh danh tính và được xem xét theo nghĩa vụ lưu giữ áp dụng.'],
  ] : [
    ['Scope', 'BIZBOX 360 is operated by CÔNG TY CỔ PHẦN ĐẦU TƯ AG and is a business networking and operations platform currently in pilot operation. This policy describes data processed when using an account and the service.'],
    ['Account data', 'When you register or sign in, the service processes your email, display name, account identifier, authentication information and session. When you sign in with Google, BIZBOX uses basic identity information returned by Google to authenticate and link your account. This sign-in flow does not request access to Gmail, Google Drive or Google contacts.'],
    ['Service data', 'Profile information you provide, organizations, roles, access permissions, business data you submit and necessary activity logs may be processed to operate the service, verify access, support users and protect the system. Google identity data is used for authentication and account management, not advertising.'],
    ['Service providers', 'BIZBOX uses Google for OAuth authentication, Supabase for authentication and application data storage, and Vercel for hosting the website and API. These providers process information necessary to deliver the service.'],
    ['Business directory', 'Pilot directory records may come from publicly available business sources or user submissions. Imported records default to private and unclaimed. Inclusion in the directory does not imply endorsement or affiliation.'],
    ['Security and retention', 'The service uses authentication, permissions and access controls. Data is retained according to operational, security and applicable obligations. Do not submit passwords, secret keys or sensitive data in directory content.'],
    ['Your choices', 'You may request access, correction or deletion of account data, or removal of directory information, using the contact below. Requests may require identity verification and are considered subject to applicable retention obligations.'],
  ];
  const terms = vi ? [
    ['Giai đoạn thử nghiệm', 'BIZBOX 360 do CÔNG TY CỔ PHẦN ĐẦU TƯ AG vận hành và hiện đang trong giai đoạn thử nghiệm. Dữ liệu mẫu được đánh dấu; không dựa vào dữ liệu mẫu để giao dịch thực tế. Thanh toán thật, quyết toán và hóa đơn thật chưa được cung cấp trong phạm vi thử nghiệm hiện tại.'],
    ['Tài khoản và quyền hạn', 'Bảo vệ thông tin đăng nhập và phương thức xác thực. Chỉ truy cập tổ chức và dữ liệu bạn được cấp quyền; không vượt qua biện pháp bảo mật hoặc mạo danh doanh nghiệp.'],
    ['Nội dung doanh nghiệp', 'Chỉ cung cấp dữ liệu bạn được phép sử dụng. Không tải lên dữ liệu cá nhân trái phép, bí mật kinh doanh, nội dung vi phạm quyền sở hữu trí tuệ hoặc thông tin liên hệ suy đoán. Không tự nhận quyền đại diện một doanh nghiệp khi chưa được ủy quyền.'],
    ['Kiểm duyệt và cập nhật', 'Hồ sơ nhập thử nghiệm phải được kiểm tra trước khi xuất bản. Nội dung sai, lạm dụng hoặc vi phạm quyền có thể bị hạn chế hoặc gỡ bỏ. Người dùng có thể liên hệ để báo cáo và yêu cầu xem xét.'],
    ['Thông tin giao dịch', 'Kiểm tra nguồn, danh tính đối tác và điều kiện giao dịch độc lập trước khi quyết định. Việc có mặt trong danh bạ không xác nhận quan hệ đối tác hoặc bảo đảm chất lượng.'],
  ] : [
    ['Pilot operation', 'BIZBOX 360 is operated by CÔNG TY CỔ PHẦN ĐẦU TƯ AG and is currently in pilot operation. Sample data is labeled and must not be relied on for real transactions. Live payments, settlement and invoicing are not offered within the current pilot scope.'],
    ['Accounts and access', 'Protect your credentials and authentication methods. Access only authorized organizations and data; do not bypass security controls or impersonate a business.'],
    ['Business content', 'Submit only information you are authorized to use. Do not upload unauthorized personal data, trade secrets, infringing content or guessed contact details. Do not claim to represent a business without authorization.'],
    ['Review and updates', 'Imported pilot records must be reviewed before publication. Incorrect, abusive or infringing content may be restricted or removed. Users may report concerns and request review.'],
    ['Transaction information', 'Independently verify sources, counterparties and transaction conditions before making decisions. Directory inclusion does not establish a partnership or guarantee quality.'],
  ];
  const blocks = [
    ...(showPrivacy ? [{ title: privacyTitle, sections: privacy }] : []),
    ...(showTerms ? [{ title: termsTitle, sections: terms }] : []),
  ];
  return (
    <main className="max-w-[900px] mx-auto px-4 lg:px-6 py-8 space-y-5 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#155EEF]" /> {showPrivacy && showTerms ? (vi ? 'Điều khoản & Quyền riêng tư' : 'Terms & privacy') : showPrivacy ? privacyTitle : termsTitle}
        </h1>
        <p className="text-sm text-[#475467]">{vi ? 'Áp dụng cho giai đoạn vận hành thử nghiệm BIZBOX 360 · 28/12/2026.' : 'Applies to BIZBOX 360 pilot operation · 28 December 2026.'}</p>
        <nav className="flex flex-wrap gap-4 text-sm text-[#155EEF]">
          <a href="/">{vi ? 'Trang chủ BIZBOX' : 'BIZBOX home'}</a>
          <a href="/privacy">{privacyTitle}</a>
          <a href="/terms">{termsTitle}</a>
        </nav>
      </div>
      {blocks.map(block => (
        <section key={block.title} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5 text-sm text-[#475467] leading-relaxed">
          {showPrivacy && showTerms && <h2 className="text-xl font-bold text-[#101828]">{block.title}</h2>}
          {block.sections.map(([heading, body]) => (
            <div key={heading}>
              <h3 className="font-semibold text-[#101828] mb-1">{heading}</h3>
              <p>{body}</p>
            </div>
          ))}
        </section>
      ))}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 text-sm text-[#475467]">
        <h2 className="font-semibold text-[#101828] mb-2">{vi ? 'Liên hệ' : 'Contact'}</h2>
        <p>{vi ? 'Đơn vị vận hành: ' : 'Operator: '}{operator}</p>
        <p>{vi ? 'Email hỗ trợ: ' : 'Support email: '}<a href="mailto:taminhnghia.com@gmail.com" className="text-[#155EEF] underline">taminhnghia.com@gmail.com</a></p>
      </section>
    </main>
  );
}

export function NotFoundView() {
  const { route, navigate } = useApp();
  return (
    <div className="max-w-[680px] mx-auto px-4 py-24 text-center space-y-4">
      <p className="text-sm font-mono font-bold text-[#155EEF]">404</p>
      <h1 className="text-2xl font-bold text-[#101828]">Không tìm thấy trang này</h1>
      <p className="text-xs text-[#667085]">Đường dẫn <code className="font-mono">{route.pathname}</code> không tồn tại trên BIZBOX.</p>
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => navigate('/')} className="h-9 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded cursor-pointer">Về Trang chủ</button>
        <button type="button" onClick={() => navigate('/shopping')} className="h-9 px-4 border border-[#D0D5DD] text-xs font-semibold rounded cursor-pointer">Vào sàn mua sắm</button>
      </div>
    </div>
  );
}

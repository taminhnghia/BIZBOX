import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateVN, formatVND } from '../lib/tokens';
import {
  getApprovalStatusLabel,
  getOrderStatusLabel,
  getRfqModeLabel,
  getRfqStatusLabel,
} from '../lib/statusLabels';
import { getLocalizedProductCategoryName } from '../lib/demoDataI18n';
import type { Locale } from '../data/types';

const ACTIVITY_COPY: Record<
  Locale,
  {
    title: string;
    closeLabel: string;
    tabOrders: (n: number) => string;
    tabBookings: (n: number) => string;
    tabRfqs: (n: number) => string;
    tabFavs: (n: number) => string;
    emptyOrders: string;
    approvalPrefix: string;
    refCodePrefix: string;
    approve: string;
    markShipping: string;
    markDelivered: string;
    requestReturn: string;
    cancelSubOrder: string;
    schedulePrefix: string;
    rentalUnit: (qty: number, months: number) => string;
    depositPrefix: string;
    viewingLabel: string;
    emptyBookings: string;
    modePrefix: string;
    quotesCount: (n: number) => string;
    deadlinePrefix: string;
    emptyFavs: string;
    offersCount: (n: number) => string;
    removeFav: string;
  }
> = {
  vi: {
    title: 'Hoạt động và giao dịch mẫu',
    closeLabel: 'Đóng ngăn hoạt động',
    tabOrders: (n) => `Đơn hàng (${n})`,
    tabBookings: (n) => `Dịch vụ và thuê (${n})`,
    tabRfqs: (n) => `Báo giá (${n})`,
    tabFavs: (n) => `Đã lưu (${n})`,
    emptyOrders: 'Chưa có đơn hàng mẫu nào. Hãy thêm sản phẩm vào giỏ hàng để tạo đơn thử.',
    approvalPrefix: 'Phê duyệt',
    refCodePrefix: 'Mã chống trùng',
    approve: 'Phê duyệt',
    markShipping: 'Chuyển giao hàng',
    markDelivered: 'Đã nhận hàng',
    requestReturn: 'Đổi trả hoặc bảo hành',
    cancelSubOrder: 'Hủy đơn con',
    schedulePrefix: 'Lịch hẹn',
    rentalUnit: (q, m) => `${q} thiết bị × ${m} tháng`,
    depositPrefix: 'Tiền đặt cọc',
    viewingLabel: 'Xem mặt bằng',
    emptyBookings: 'Chưa có lịch đặt dịch vụ, thuê thiết bị hoặc xem mặt bằng.',
    modePrefix: 'Hình thức',
    quotesCount: (n) => `${n} báo giá`,
    deadlinePrefix: 'Hạn nhận',
    emptyFavs: 'Chưa lưu sản phẩm nào.',
    offersCount: (n) => `${n} đề xuất bán`,
    removeFav: 'Bỏ lưu',
  },
  en: {
    title: 'Activity & Demo Transactions',
    closeLabel: 'Close activity drawer',
    tabOrders: (n) => `Orders (${n})`,
    tabBookings: (n) => `Services & Rental (${n})`,
    tabRfqs: (n) => `RFQs (${n})`,
    tabFavs: (n) => `Saved (${n})`,
    emptyOrders: 'No demo orders yet. Add items to the cart to create a sample order.',
    approvalPrefix: 'Approval',
    refCodePrefix: 'Deduplication key',
    approve: 'Approve',
    markShipping: 'Mark in transit',
    markDelivered: 'Confirm delivery',
    requestReturn: 'Return / Warranty',
    cancelSubOrder: 'Cancel sub-order',
    schedulePrefix: 'Schedule',
    rentalUnit: (q, m) => `${q} unit${q === 1 ? '' : 's'} × ${m} mo`,
    depositPrefix: 'Deposit',
    viewingLabel: 'Space viewing',
    emptyBookings: 'No service bookings, rentals, or space viewings yet.',
    modePrefix: 'Mode',
    quotesCount: (n) => `${n} quote${n === 1 ? '' : 's'}`,
    deadlinePrefix: 'Deadline',
    emptyFavs: 'No saved products yet.',
    offersCount: (n) => `${n} offer${n === 1 ? '' : 's'}`,
    removeFav: 'Remove',
  },
  zh: {
    title: '活动与演示交易记录',
    closeLabel: '关闭活动面板',
    tabOrders: (n) => `订单 (${n})`,
    tabBookings: (n) => `服务与租赁 (${n})`,
    tabRfqs: (n) => `询价 (${n})`,
    tabFavs: (n) => `已收藏 (${n})`,
    emptyOrders: '暂无演示订单。请将商品加入采购车以创建测试订单。',
    approvalPrefix: '审批状态',
    refCodePrefix: '防重校验码',
    approve: '批准',
    markShipping: '转为配送中',
    markDelivered: '确认签收',
    requestReturn: '退换或保修',
    cancelSubOrder: '取消子订单',
    schedulePrefix: '预约时间',
    rentalUnit: (q, m) => `${q} 台 × ${m} 个月`,
    depositPrefix: '押金',
    viewingLabel: '预约看场',
    emptyBookings: '暂无服务预约、设备租赁或看场记录。',
    modePrefix: '模式',
    quotesCount: (n) => `${n} 份报价`,
    deadlinePrefix: '截止日期',
    emptyFavs: '暂无收藏商品。',
    offersCount: (n) => `${n} 个报价`,
    removeFav: '取消收藏',
  },
  ja: {
    title: '活動・デモ取引履歴',
    closeLabel: '履歴パネルを閉じる',
    tabOrders: (n) => `注文 (${n})`,
    tabBookings: (n) => `サービス・レンタル (${n})`,
    tabRfqs: (n) => `見積依頼 (${n})`,
    tabFavs: (n) => `保存済み (${n})`,
    emptyOrders: 'デモ注文はまだありません。カートから商品を追加してください。',
    approvalPrefix: '承認状況',
    refCodePrefix: '重複防止キー',
    approve: '承認する',
    markShipping: '配送中に更新',
    markDelivered: '受領を確認',
    requestReturn: '返品・保証相談',
    cancelSubOrder: '子注文を取消',
    schedulePrefix: '予定日',
    rentalUnit: (q, m) => `${q} 台 × ${m} か月`,
    depositPrefix: '保証金',
    viewingLabel: '内見予約',
    emptyBookings: 'サービス予約・機器レンタル・内見予定はありません。',
    modePrefix: '形式',
    quotesCount: (n) => `${n} 件の見積`,
    deadlinePrefix: '締切',
    emptyFavs: '保存済みの商品はありません。',
    offersCount: (n) => `${n} 件の出品`,
    removeFav: '解除',
  },
  ko: {
    title: '활동 및 샘플 거래 내역',
    closeLabel: '활동 창 닫기',
    tabOrders: (n) => `주문 (${n})`,
    tabBookings: (n) => `서비스·렌탈 (${n})`,
    tabRfqs: (n) => `견적 요청 (${n})`,
    tabFavs: (n) => `저장됨 (${n})`,
    emptyOrders: '샘플 주문이 없습니다. 장바구니에 상품을 담아 생성해 보세요.',
    approvalPrefix: '승인',
    refCodePrefix: '중복 방지 키',
    approve: '승인',
    markShipping: '배송 중 전환',
    markDelivered: '수령 완료',
    requestReturn: '반품 또는 보증',
    cancelSubOrder: '하위 주문 취소',
    schedulePrefix: '일정',
    rentalUnit: (q, m) => `${q}대 × ${m}개월`,
    depositPrefix: '보증금',
    viewingLabel: '공간 방문',
    emptyBookings: '서비스 예약, 장비 렌탈 또는 방문 일정이 없습니다.',
    modePrefix: '방식',
    quotesCount: (n) => `견적 ${n}건`,
    deadlinePrefix: '마감일',
    emptyFavs: '저장된 상품이 없습니다.',
    offersCount: (n) => `판매 제안 ${n}건`,
    removeFav: '저장 해제',
  },
};

export function ActivityDrawer() {
  const {
    activityOpen,
    setActivityOpen,
    orders,
    transitionSubOrderStatus,
    bookings,
    rentalOrders,
    viewings,
    rfqs,
    favorites,
    catalog,
    toggleFavorite,
    locale,
  } = useApp();

  const c = ACTIVITY_COPY[locale] ?? ACTIVITY_COPY.vi;
  const [tab, setTab] = useState<'orders' | 'bookings' | 'rfqs' | 'favs'>('orders');

  if (!activityOpen) return null;

  const favProducts = catalog.products.filter((p) => favorites.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#101828]/45" onClick={() => setActivityOpen(false)} />
      <aside className="relative z-10 w-full max-w-xl bg-white h-full flex flex-col border-l border-[#E4E7EC]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E7EC]">
          <h2 className="text-base font-semibold text-[#101828]">{c.title}</h2>
          <button
            type="button"
            aria-label={c.closeLabel}
            onClick={() => setActivityOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[#F5F7FA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-[#E4E7EC] px-5 gap-5 text-xs font-medium overflow-x-auto">
          {[
            { id: 'orders', label: c.tabOrders(orders.length) },
            { id: 'bookings', label: c.tabBookings(bookings.length + rentalOrders.length + viewings.length) },
            { id: 'rfqs', label: c.tabRfqs(rfqs.length) },
            { id: 'favs', label: c.tabFavs(favProducts.length) },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`py-3 border-b-2 whitespace-nowrap cursor-pointer ${
                tab === t.id ? 'border-[#155EEF] text-[#155EEF] font-semibold' : 'border-transparent text-[#667085]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'orders' &&
            (orders.length === 0 ? (
              <p className="text-xs text-[#667085] py-12 text-center">{c.emptyOrders}</p>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="border border-[#E4E7EC] rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#101828] font-mono">{order.id}</p>
                      <p className="text-[11px] text-[#667085]">
                        {formatDateVN(order.createdAt)} · {order.invoiceCompany}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold font-mono tabular-nums text-[#101828]">
                        {formatVND(order.totalGmvVnd + order.totalDeliveryVnd)}
                      </p>
                      <p className="text-[11px] text-[#667085]">
                        {c.approvalPrefix}: {getApprovalStatusLabel(order.approvalStatus, locale)}
                      </p>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#667085] font-mono">
                    {c.refCodePrefix}: {order.idempotencyKey}
                  </div>
                  <div className="divide-y divide-[#E4E7EC] border-t border-[#E4E7EC]">
                    {order.subOrders.map((sub) => (
                      <div key={sub.id} className="pt-3 pb-2 space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="font-medium text-[#101828]">
                            {sub.sellerName} ({sub.id})
                          </span>
                          <span className="font-semibold text-[#155EEF] whitespace-nowrap">
                            {getOrderStatusLabel(sub.status, locale)}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {sub.status === 'pending_approval' && (
                            <button
                              type="button"
                              onClick={() => transitionSubOrderStatus(order.id, sub.id, 'confirmed')}
                              className="px-2 py-1 bg-[#155EEF] text-white rounded text-[11px] cursor-pointer"
                            >
                              {c.approve}
                            </button>
                          )}
                          {sub.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => transitionSubOrderStatus(order.id, sub.id, 'shipping')}
                              className="px-2 py-1 border border-[#D0D5DD] rounded text-[11px] cursor-pointer"
                            >
                              {c.markShipping}
                            </button>
                          )}
                          {sub.status === 'shipping' && (
                            <button
                              type="button"
                              onClick={() => transitionSubOrderStatus(order.id, sub.id, 'delivered')}
                              className="px-2 py-1 border border-[#D0D5DD] rounded text-[11px] cursor-pointer"
                            >
                              {c.markDelivered}
                            </button>
                          )}
                          {!['cancelled', 'disputed'].includes(sub.status) && (
                            <>
                              <button
                                type="button"
                                onClick={() => transitionSubOrderStatus(order.id, sub.id, 'return_requested')}
                                className="px-2 py-1 border border-[#D0D5DD] rounded text-[11px] cursor-pointer"
                              >
                                {c.requestReturn}
                              </button>
                              <button
                                type="button"
                                onClick={() => transitionSubOrderStatus(order.id, sub.id, 'cancelled')}
                                className="px-2 py-1 text-[#B42318] border border-[#FECACA] rounded text-[11px] cursor-pointer"
                              >
                                {c.cancelSubOrder}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ))}

          {tab === 'bookings' && (
            <div className="space-y-3 text-xs">
              {bookings.map((b) => (
                <div key={b.id} className="p-3.5 border border-[#E4E7EC] rounded-lg space-y-1">
                  <p className="font-semibold text-[#101828]">{b.id} · {b.providerName}</p>
                  <p className="text-[#475467]">
                    {b.services.map((s) => s.name).join(', ')} · {c.schedulePrefix}: {b.scheduledDate}
                  </p>
                  <p className="font-mono tabular-nums text-[#155EEF]">{formatVND(b.totalVnd)}</p>
                </div>
              ))}
              {rentalOrders.map((r) => (
                <div key={r.id} className="p-3.5 border border-[#E4E7EC] rounded-lg space-y-1">
                  <p className="font-semibold text-[#101828]">{r.id} · {r.equipmentName}</p>
                  <p className="text-[#475467]">
                    {c.rentalUnit(r.qty, r.months)} · {c.depositPrefix} {formatVND(r.depositVnd)}
                  </p>
                </div>
              ))}
              {viewings.map((v) => (
                <div key={v.id} className="p-3.5 border border-[#E4E7EC] rounded-lg space-y-1">
                  <p className="font-semibold text-[#101828]">{v.id} · {c.viewingLabel}</p>
                  <p className="text-[#475467]">{v.listingTitle} · {v.date}</p>
                </div>
              ))}
              {bookings.length + rentalOrders.length + viewings.length === 0 && (
                <p className="text-[#667085] py-12 text-center">{c.emptyBookings}</p>
              )}
            </div>
          )}

          {tab === 'rfqs' && (
            <div className="space-y-3 text-xs">
              {rfqs.map((r) => (
                <div key={r.id} className="p-3.5 border border-[#E4E7EC] rounded-lg space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-mono font-semibold text-[#101828]">{r.id}</span>
                    <span className="text-[#155EEF] font-medium">
                      {getRfqStatusLabel(r.status, locale)}
                    </span>
                  </div>
                  <p className="font-medium text-[#101828]">{r.title}</p>
                  <p className="text-[#667085]">
                    {c.modePrefix}: {getRfqModeLabel(r.mode, locale)} · {c.quotesCount(r.quotes.length)} · {c.deadlinePrefix}: {r.deadline}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'favs' && (
            <div className="space-y-3 text-xs">
              {favProducts.length === 0 ? (
                <p className="text-[#667085] py-12 text-center">{c.emptyFavs}</p>
              ) : (
                favProducts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3 border border-[#E4E7EC] rounded-lg gap-3">
                    <div>
                      <p className="font-semibold text-[#101828]">{p.name}</p>
                      <p className="text-[#667085]">
                        {getLocalizedProductCategoryName(p.category, locale, p.category)} · {c.offersCount(p.offers.length)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(p.id)}
                      className="text-[#B42318] hover:underline cursor-pointer shrink-0"
                    >
                      {c.removeFav}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

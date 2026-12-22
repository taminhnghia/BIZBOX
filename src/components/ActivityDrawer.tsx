import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateVN, formatVND } from '../lib/tokens';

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
  } = useApp();

  const [tab, setTab] = useState<'orders' | 'bookings' | 'rfqs' | 'favs'>('orders');

  if (!activityOpen) return null;

  const favProducts = catalog.products.filter((p) => favorites.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#101828]/45" onClick={() => setActivityOpen(false)} />
      <aside className="relative z-10 w-full max-w-xl bg-white h-full flex flex-col border-l border-[#E4E7EC]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E7EC]">
          <h2 className="text-base font-semibold text-[#101828]">Hoạt động & Giao dịch (DEMO)</h2>
          <button
            type="button"
            onClick={() => setActivityOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[#F5F7FA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-[#E4E7EC] px-5 gap-5 text-xs font-medium overflow-x-auto">
          {[
            { id: 'orders', label: `Đơn hàng (${orders.length})` },
            { id: 'bookings', label: `Dịch vụ & Thuê (${bookings.length + rentalOrders.length + viewings.length})` },
            { id: 'rfqs', label: `RFQ (${rfqs.length})` },
            { id: 'favs', label: `Đã lưu (${favProducts.length})` },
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
              <p className="text-xs text-[#667085] py-12 text-center">
                Chưa có đơn hàng mẫu nào. Hãy thêm sản phẩm vào giỏ và nhấn Tạo đơn hàng mẫu.
              </p>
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
                        Duyệt: {order.approvalStatus}
                      </p>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#667085] font-mono">
                    Idempotency: {order.idempotencyKey}
                  </div>
                  <div className="divide-y divide-[#E4E7EC] border-t border-[#E4E7EC]">
                    {order.subOrders.map((sub) => (
                      <div key={sub.id} className="pt-3 pb-2 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="font-medium text-[#101828]">
                            {sub.sellerName} ({sub.id})
                          </span>
                          <span className="font-semibold text-[#155EEF]">{sub.status}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {sub.status === 'pending_approval' && (
                            <button
                              type="button"
                              onClick={() => transitionSubOrderStatus(order.id, sub.id, 'confirmed')}
                              className="px-2 py-1 bg-[#155EEF] text-white rounded text-[11px] cursor-pointer"
                            >
                              Phê duyệt
                            </button>
                          )}
                          {sub.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => transitionSubOrderStatus(order.id, sub.id, 'shipping')}
                              className="px-2 py-1 border border-[#D0D5DD] rounded text-[11px] cursor-pointer"
                            >
                              Chuyển giao hàng
                            </button>
                          )}
                          {sub.status === 'shipping' && (
                            <button
                              type="button"
                              onClick={() => transitionSubOrderStatus(order.id, sub.id, 'delivered')}
                              className="px-2 py-1 border border-[#D0D5DD] rounded text-[11px] cursor-pointer"
                            >
                              Đã nhận hàng
                            </button>
                          )}
                          {!['cancelled', 'disputed'].includes(sub.status) && (
                            <>
                              <button
                                type="button"
                                onClick={() => transitionSubOrderStatus(order.id, sub.id, 'return_requested')}
                                className="px-2 py-1 border border-[#D0D5DD] rounded text-[11px] cursor-pointer"
                              >
                                Đổi trả / Bảo hành
                              </button>
                              <button
                                type="button"
                                onClick={() => transitionSubOrderStatus(order.id, sub.id, 'cancelled')}
                                className="px-2 py-1 text-[#B42318] border border-[#FECACA] rounded text-[11px] cursor-pointer"
                              >
                                Hủy đơn con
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
                    {b.services.map((s) => s.name).join(', ')} · Lịch: {b.scheduledDate}
                  </p>
                  <p className="font-mono tabular-nums text-[#155EEF]">{formatVND(b.totalVnd)}</p>
                </div>
              ))}
              {rentalOrders.map((r) => (
                <div key={r.id} className="p-3.5 border border-[#E4E7EC] rounded-lg space-y-1">
                  <p className="font-semibold text-[#101828]">{r.id} · {r.equipmentName}</p>
                  <p className="text-[#475467]">{r.qty} thiết bị × {r.months} tháng · Cọc {formatVND(r.depositVnd)}</p>
                </div>
              ))}
              {viewings.map((v) => (
                <div key={v.id} className="p-3.5 border border-[#E4E7EC] rounded-lg space-y-1">
                  <p className="font-semibold text-[#101828]">{v.id} · Xem mặt bằng</p>
                  <p className="text-[#475467]">{v.listingTitle} · {v.date}</p>
                </div>
              ))}
              {bookings.length + rentalOrders.length + viewings.length === 0 && (
                <p className="text-[#667085] py-12 text-center">Chưa có lịch đặt dịch vụ, thuê thiết bị hoặc xem mặt bằng.</p>
              )}
            </div>
          )}

          {tab === 'rfqs' && (
            <div className="space-y-3 text-xs">
              {rfqs.map((r) => (
                <div key={r.id} className="p-3.5 border border-[#E4E7EC] rounded-lg space-y-1">
                  <div className="flex justify-between">
                    <span className="font-mono font-semibold text-[#101828]">{r.id}</span>
                    <span className="text-[#155EEF] font-medium">{r.status}</span>
                  </div>
                  <p className="font-medium text-[#101828]">{r.title}</p>
                  <p className="text-[#667085]">Chế độ: {r.mode} · {r.quotes.length} báo giá · Hạn: {r.deadline}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'favs' && (
            <div className="space-y-3 text-xs">
              {favProducts.length === 0 ? (
                <p className="text-[#667085] py-12 text-center">Chưa lưu sản phẩm nào.</p>
              ) : (
                favProducts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3 border border-[#E4E7EC] rounded-lg">
                    <div>
                      <p className="font-semibold text-[#101828]">{p.name}</p>
                      <p className="text-[#667085]">{p.category} · {p.offers.length} đề xuất bán</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(p.id)}
                      className="text-[#B42318] hover:underline cursor-pointer"
                    >
                      Bỏ lưu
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

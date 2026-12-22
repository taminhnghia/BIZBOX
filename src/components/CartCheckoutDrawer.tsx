import { useState } from 'react';
import { Minus, Plus, ShieldAlert, Trash2, X, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../lib/tokens';
import { calculateCommission, resolveCommissionPolicy } from '../lib/pricing';
import { SmartBasketPanel } from './SmartBasketPanel';

export function CartCheckoutDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    createDemoOrder,
    activeOrg,
    pricingPolicies,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<'cart' | 'optimize'>('cart');
  const [purchaseType, setPurchaseType] = useState<'business' | 'individual'>('business');
  const [invoiceCompany, setInvoiceCompany] = useState(activeOrg.name);
  const [invoiceTaxCode, setInvoiceTaxCode] = useState(activeOrg.taxCode);
  const [deliveryAddress, setDeliveryAddress] = useState(activeOrg.branches[0]?.address ?? '');
  const [scheduledDate, setScheduledDate] = useState('2027-01-10');
  const [poRef, setPoRef] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!cartOpen) return null;

  const grouped = Array.from(
    cart.reduce((map, item) => {
      const list = map.get(item.sellerId) ?? [];
      list.push(item);
      map.set(item.sellerId, list);
      return map;
    }, new Map<string, typeof cart>())
  );

  const totalGmv = cart.reduce((s, i) => s + i.unitPriceVnd * i.qty, 0);
  const totalDelivery = grouped.reduce(
    (s, [, items]) => s + Math.max(...items.map((i) => i.deliveryFeeVnd)),
    0
  );
  const totalCommission = grouped.reduce((s, [, items]) => {
    const sub = items.reduce((sum, i) => sum + i.unitPriceVnd * i.qty, 0);
    const { ratePercent } = resolveCommissionPolicy(pricingPolicies, items[0].channel);
    return s + calculateCommission(sub, ratePercent);
  }, 0);
  const estimatedVat = Math.round(totalGmv * 0.08);
  const requiresApproval = purchaseType === 'business' && totalGmv >= 20_000_000;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const fullNote = [
      purchaseType === 'individual' ? 'Mua cá nhân' : `PO: ${poRef || 'Chưa gắn'}`,
      `Giao: ${deliveryAddress}`,
      `Ngày mong muốn: ${scheduledDate}`,
      note,
    ]
      .filter(Boolean)
      .join(' | ');
    const order = await createDemoOrder(
      purchaseType === 'individual' ? 'Khách hàng cá nhân (Không VAT DN)' : invoiceCompany,
      purchaseType === 'individual' ? '' : invoiceTaxCode,
      fullNote
    );
    setSubmitting(false);
    if (order) {
      setConfirmedOrderId(order.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#101828]/45"
        onClick={() => {
          setConfirmedOrderId(null);
          setCartOpen(false);
        }}
      />
      <aside
        role="dialog"
        aria-label="Multi-seller cart"
        className="relative z-10 w-full max-w-lg bg-white h-full flex flex-col border-l border-[#E4E7EC]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E7EC]">
          <div>
            <h2 className="text-base font-semibold text-[#101828]">Giỏ hàng & Smart Basket</h2>
            <p className="text-xs text-[#667085]">
              {grouped.length} nhà bán · Tổng giá được máy chủ tính lại khi đặt đơn
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrderId(null);
              setCartOpen(false);
            }}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[#F5F7FA] text-[#475467] cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-[#E4E7EC] px-5 gap-6 text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab('cart')}
            className={`py-2.5 border-b-2 cursor-pointer ${
              tab === 'cart' ? 'border-[#155EEF] text-[#155EEF] font-semibold' : 'border-transparent text-[#667085]'
            }`}
          >
            Giỏ hàng ({cart.reduce((s, i) => s + i.qty, 0)})
          </button>
          <button
            type="button"
            onClick={() => setTab('optimize')}
            className={`py-2.5 border-b-2 cursor-pointer ${
              tab === 'optimize' ? 'border-[#155EEF] text-[#155EEF] font-semibold' : 'border-transparent text-[#667085]'
            }`}
          >
            Smart Basket
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {confirmedOrderId ? (
            <div className="p-5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#067647] mx-auto" />
              <h3 className="text-base font-semibold text-[#101828]">
                Đã tạo đơn hàng mẫu {confirmedOrderId}
              </h3>
              <p className="text-xs text-[#475467] leading-relaxed">
                Hệ thống đã tách đơn cha / đơn con, xác thực số lượng MOQ và tồn kho mà không tin tưởng tổng tiền gửi từ trình duyệt. Không phát sinh thanh toán thực tế.
              </p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrderId(null);
                    setCartOpen(false);
                    navigate('/orders');
                  }}
                  className="h-9 px-4 bg-[#155EEF] text-white text-xs font-medium rounded-md cursor-pointer"
                >
                  Xem đơn hàng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrderId(null);
                    setCartOpen(false);
                  }}
                  className="h-9 px-4 border border-[#D0D5DD] text-xs font-medium rounded-md cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          ) : tab === 'optimize' ? (
            <SmartBasketPanel />
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-[#101828]">Giỏ hàng đang trống</p>
              <p className="text-xs text-[#667085]">
                Thêm sản phẩm từ BIZBOX Mall, Factory Direct, Mua sắm hoặc Thanh lý để trải nghiệm tách đơn đa nhà bán và Smart Basket.
              </p>
            </div>
          ) : (
            <>
              {grouped.map(([sellerId, items]) => {
                const sub = items.reduce((s, i) => s + i.unitPriceVnd * i.qty, 0);
                const delivery = Math.max(...items.map((i) => i.deliveryFeeVnd));
                const { ratePercent } = resolveCommissionPolicy(pricingPolicies, items[0].channel);
                return (
                  <div key={sellerId} className="border border-[#E4E7EC] rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 bg-[#F5F7FA] border-b border-[#E4E7EC] flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#101828]">{items[0].sellerName}</span>
                      <span className="text-[#667085]">
                        {items[0].channel.toUpperCase()} · Fee {ratePercent}%
                      </span>
                    </div>
                    <div className="divide-y divide-[#E4E7EC]">
                      {items.map((item) => (
                        <div key={item.offerId} className="p-3.5 flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#101828]">{item.productName}</p>
                            <p className="text-[11px] text-[#667085] mt-0.5">
                              {item.invoiceIssuer} · MOQ {item.moq}
                            </p>
                            <p className="text-xs font-mono font-medium text-[#101828] mt-1 tabular-nums">
                              {formatVND(item.unitPriceVnd)} × {item.qty} = {formatVND(item.unitPriceVnd * item.qty)}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.offerId)}
                              className="text-[#667085] hover:text-[#B42318] cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <div className="flex items-center border border-[#D0D5DD] rounded">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.offerId, item.qty - 1)}
                                className="w-6 h-6 flex items-center justify-center hover:bg-[#F5F7FA] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-mono tabular-nums">{item.qty}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.offerId, item.qty + 1)}
                                className="w-6 h-6 flex items-center justify-center hover:bg-[#F5F7FA] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-4 py-2 bg-white border-t border-[#E4E7EC] flex justify-between text-[11px] text-[#475467]">
                      <span>Tạm tính: {formatVND(sub)}</span>
                      <span>Vận chuyển: {delivery === 0 ? 'Miễn phí' : formatVND(delivery)}</span>
                    </div>
                  </div>
                );
              })}

              {requiresApproval && (
                <div className="flex items-start gap-2.5 p-3 bg-[#FFF4E5] border border-[#FDB022] rounded-md text-xs text-[#7A2E0E]">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#B54708]" />
                  <span>
                    Đơn doanh nghiệp ≥ 20.000.000đ sẽ tự động chuyển qua trạng thái chờ Approver phê duyệt.
                  </span>
                </div>
              )}

              <form id="demo-checkout-form" onSubmit={handlePlaceOrder} className="space-y-3 pt-2 border-t border-[#E4E7EC]">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPurchaseType('business')}
                    className={`flex-1 h-8 text-xs font-medium rounded border cursor-pointer ${
                      purchaseType === 'business' ? 'bg-[#101828] text-white border-[#101828]' : 'border-[#D0D5DD] text-[#475467]'
                    }`}
                  >
                    Mua cho doanh nghiệp
                  </button>
                  <button
                    type="button"
                    onClick={() => setPurchaseType('individual')}
                    className={`flex-1 h-8 text-xs font-medium rounded border cursor-pointer ${
                      purchaseType === 'individual' ? 'bg-[#101828] text-white border-[#101828]' : 'border-[#D0D5DD] text-[#475467]'
                    }`}
                  >
                    Mua cá nhân
                  </button>
                </div>

                {purchaseType === 'business' && (
                  <>
                    <input
                      type="text"
                      value={invoiceCompany}
                      onChange={(e) => setInvoiceCompany(e.target.value)}
                      placeholder="Tên công ty xuất hóa đơn VAT"
                      className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={invoiceTaxCode}
                        onChange={(e) => setInvoiceTaxCode(e.target.value)}
                        placeholder="Mã số thuế"
                        className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md font-mono"
                      />
                      <input
                        type="text"
                        value={poRef}
                        onChange={(e) => setPoRef(e.target.value)}
                        placeholder="Mã PO nội bộ"
                        className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md font-mono"
                      />
                    </div>
                  </>
                )}

                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Địa chỉ nhận hàng (hỗ trợ đa chi nhánh)"
                  className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md"
                />
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md"
                />
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ghi chú giao hàng..."
                  className="w-full p-2.5 text-xs border border-[#D0D5DD] rounded-md"
                />
              </form>
            </>
          )}
        </div>

        {cart.length > 0 && !confirmedOrderId && tab === 'cart' && (
          <div className="border-t border-[#E4E7EC] px-5 py-4 space-y-3 bg-[#F5F7FA]">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#475467]">
                <span>Tổng GMV trước VAT</span>
                <span className="font-mono tabular-nums text-[#101828]">{formatVND(totalGmv)}</span>
              </div>
              <div className="flex justify-between text-[#475467]">
                <span>VAT ước tính (8% tham khảo)</span>
                <span className="font-mono tabular-nums text-[#101828]">{formatVND(estimatedVat)}</span>
              </div>
              <div className="flex justify-between text-[#475467]">
                <span>Phí vận chuyển dự kiến</span>
                <span className="font-mono tabular-nums text-[#101828]">{formatVND(totalDelivery)}</span>
              </div>
              <div className="flex justify-between text-[#667085] text-[11px]">
                <span>Hoa hồng nền tảng (tách khỏi GMV)</span>
                <span className="font-mono tabular-nums">{formatVND(totalCommission)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#101828] pt-1.5 border-t border-[#E4E7EC]">
                <span>Tổng thanh toán ước tính (DEMO)</span>
                <span className="font-mono tabular-nums">{formatVND(totalGmv + estimatedVat + totalDelivery)}</span>
              </div>
            </div>
            <button
              type="submit"
              form="demo-checkout-form"
              disabled={submitting}
              className="w-full h-11 bg-[#155EEF] text-white text-sm font-semibold rounded-md hover:bg-[#104BC4] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Đang xác thực & tạo đơn...' : 'Tạo đơn hàng mẫu (Không thu tiền)'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

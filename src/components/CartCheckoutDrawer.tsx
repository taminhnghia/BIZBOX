import { useState } from 'react';
import { Minus, Plus, ShieldAlert, Trash2, X, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../lib/tokens';
import { calculateCommission, resolveCommissionPolicy } from '../lib/pricing';
import { getChannelLabel } from '../lib/statusLabels';
import { SmartBasketPanel } from './SmartBasketPanel';
import type { Locale } from '../data/types';

const CART_COPY: Record<
  Locale,
  {
    dialogLabel: string;
    title: string;
    sellersCount: (n: number) => string;
    closeLabel: string;
    tabCart: (n: number) => string;
    tabOptimize: string;
    confirmedTitle: (id: string) => string;
    confirmedDesc: string;
    viewOrders: string;
    close: string;
    emptyTitle: string;
    emptyDesc: string;
    feeLabel: (rate: number) => string;
    moqLabel: (n: number) => string;
    removeLabel: string;
    subtotal: string;
    shipping: string;
    free: string;
    approvalAlert: string;
    buyBusiness: string;
    buyIndividual: string;
    individualLabel: string;
    invoiceCompanyPlaceholder: string;
    taxCodePlaceholder: string;
    poPlaceholder: string;
    addressPlaceholder: string;
    notePlaceholder: string;
    poUnset: string;
    gmvBeforeVat: string;
    estimatedVat: string;
    estimatedShipping: string;
    platformFee: string;
    estimatedTotal: string;
    submitting: string;
    submitOrder: string;
    notePrefixPo: string;
    notePrefixDeliver: string;
    notePrefixDate: string;
    noteIndividual: string;
  }
> = {
  vi: {
    dialogLabel: 'Giỏ hàng đa nhà cung cấp',
    title: 'Giỏ hàng và tối ưu đơn',
    sellersCount: (n) => `${n} nhà cung cấp · Tổng giá được máy chủ tính lại khi tạo đơn`,
    closeLabel: 'Đóng giỏ hàng',
    tabCart: (n) => `Giỏ hàng (${n})`,
    tabOptimize: 'Tối ưu giỏ hàng',
    confirmedTitle: (id) => `Đã tạo đơn hàng mẫu ${id}`,
    confirmedDesc: 'Hệ thống đã tách đơn cha và đơn con, kiểm tra số lượng đặt tối thiểu và tồn kho trên máy chủ. Không phát sinh thanh toán thực tế.',
    viewOrders: 'Xem đơn hàng',
    close: 'Đóng',
    emptyTitle: 'Giỏ hàng đang trống',
    emptyDesc: 'Thêm sản phẩm từ gian hàng chính hãng, trực tiếp nhà máy, sàn thương mại hoặc thanh lý để trải nghiệm tách đơn đa nhà bán và tối ưu giỏ hàng.',
    feeLabel: (r) => `Phí ${r}%`,
    moqLabel: (n) => `Tối thiểu ${n}`,
    removeLabel: 'Xóa sản phẩm',
    subtotal: 'Tạm tính',
    shipping: 'Vận chuyển',
    free: 'Miễn phí',
    approvalAlert: 'Đơn doanh nghiệp từ 20.000.000đ sẽ tự động chuyển sang trạng thái chờ người phê duyệt xác nhận.',
    buyBusiness: 'Mua cho doanh nghiệp',
    buyIndividual: 'Mua cá nhân',
    individualLabel: 'Khách hàng cá nhân (Không xuất hóa đơn doanh nghiệp)',
    invoiceCompanyPlaceholder: 'Tên doanh nghiệp xuất hóa đơn giá trị gia tăng',
    taxCodePlaceholder: 'Mã số thuế',
    poPlaceholder: 'Mã đơn mua nội bộ',
    addressPlaceholder: 'Địa chỉ nhận hàng (hỗ trợ nhiều chi nhánh)',
    notePlaceholder: 'Ghi chú giao hàng...',
    poUnset: 'Chưa gắn',
    gmvBeforeVat: 'Tổng giá trị hàng trước thuế',
    estimatedVat: 'Thuế giá trị gia tăng ước tính (8% tham khảo)',
    estimatedShipping: 'Phí vận chuyển dự kiến',
    platformFee: 'Hoa hồng nền tảng (tách khỏi giá trị hàng)',
    estimatedTotal: 'Tổng thanh toán ước tính (mô phỏng)',
    submitting: 'Đang xác thực và tạo đơn...',
    submitOrder: 'Tạo đơn hàng mẫu (Không thu tiền)',
    notePrefixPo: 'Mã đơn mua',
    notePrefixDeliver: 'Giao tới',
    notePrefixDate: 'Ngày mong muốn',
    noteIndividual: 'Mua cá nhân',
  },
  en: {
    dialogLabel: 'Multi-seller cart',
    title: 'Cart & Basket Optimizer',
    sellersCount: (n) => `${n} supplier${n === 1 ? '' : 's'} · Totals recalculated server-side on checkout`,
    closeLabel: 'Close cart',
    tabCart: (n) => `Cart (${n})`,
    tabOptimize: 'Smart Basket',
    confirmedTitle: (id) => `Demo order ${id} created`,
    confirmedDesc: 'Parent and split seller sub-orders were generated with server-side MOQ and inventory checks. No real payment occurred.',
    viewOrders: 'View orders',
    close: 'Close',
    emptyTitle: 'Your cart is empty',
    emptyDesc: 'Add products from Official Mall, Factory Direct, Trading Marketplace, or Clearance to try multi-seller splitting and basket optimization.',
    feeLabel: (r) => `Fee ${r}%`,
    moqLabel: (n) => `MOQ ${n}`,
    removeLabel: 'Remove item',
    subtotal: 'Subtotal',
    shipping: 'Delivery',
    free: 'Free',
    approvalAlert: 'Business orders of 20,000,000 VND or more automatically enter approver review.',
    buyBusiness: 'Business purchase',
    buyIndividual: 'Individual purchase',
    individualLabel: 'Individual customer (no corporate VAT invoice)',
    invoiceCompanyPlaceholder: 'Legal company name for VAT invoice',
    taxCodePlaceholder: 'Tax ID',
    poPlaceholder: 'Internal PO reference',
    addressPlaceholder: 'Delivery address (multi-branch supported)',
    notePlaceholder: 'Delivery notes...',
    poUnset: 'Unassigned',
    gmvBeforeVat: 'Merchandise subtotal (pre-tax)',
    estimatedVat: 'Estimated VAT (8% reference)',
    estimatedShipping: 'Estimated delivery fee',
    platformFee: 'Platform commission (separate from GMV)',
    estimatedTotal: 'Estimated total (Demo)',
    submitting: 'Validating and creating order...',
    submitOrder: 'Create demo order (no charge)',
    notePrefixPo: 'PO',
    notePrefixDeliver: 'Deliver to',
    notePrefixDate: 'Requested date',
    noteIndividual: 'Individual purchase',
  },
  zh: {
    dialogLabel: '多供应商采购车',
    title: '采购车与智能配单',
    sellersCount: (n) => `${n} 家供应商 · 提交时由服务端重新核价`,
    closeLabel: '关闭采购车',
    tabCart: (n) => `采购车 (${n})`,
    tabOptimize: '智能配单',
    confirmedTitle: (id) => `已创建演示订单 ${id}`,
    confirmedDesc: '系统已拆分为主订单与供应商子订单，并在服务端校验起订量与库存，不发生真实扣款。',
    viewOrders: '查看订单',
    close: '关闭',
    emptyTitle: '采购车为空',
    emptyDesc: '请从官方商城、工厂直供、综合贸易或清仓频道添加商品，以体验多供应商拆单与优化。',
    feeLabel: (r) => `佣金 ${r}%`,
    moqLabel: (n) => `起订 ${n}`,
    removeLabel: '移除商品',
    subtotal: '小计',
    shipping: '运费',
    free: '免运费',
    approvalAlert: '企业订单金额达到 20,000,000 越南盾时，将自动进入审批流程。',
    buyBusiness: '企业采购',
    buyIndividual: '个人采购',
    individualLabel: '个人客户（不开具企业增值税发票）',
    invoiceCompanyPlaceholder: '开票企业名称',
    taxCodePlaceholder: '税号',
    poPlaceholder: '内部采购单号',
    addressPlaceholder: '收货地址（支持多分部）',
    notePlaceholder: '配送备注...',
    poUnset: '未关联',
    gmvBeforeVat: '商品税前总额',
    estimatedVat: '预估增值税（8% 参考）',
    estimatedShipping: '预计运费',
    platformFee: '平台佣金（与交易总额分列）',
    estimatedTotal: '预估应付总额（演示）',
    submitting: '正在核验并创建订单...',
    submitOrder: '创建演示订单（不扣款）',
    notePrefixPo: '采购单号',
    notePrefixDeliver: '收货地址',
    notePrefixDate: '期望日期',
    noteIndividual: '个人采购',
  },
  ja: {
    dialogLabel: '複数サプライヤーカート',
    title: 'カートと購買最適化',
    sellersCount: (n) => `${n} 社 · 確定時にサーバー側で再計算します`,
    closeLabel: 'カートを閉じる',
    tabCart: (n) => `カート (${n})`,
    tabOptimize: '購買最適化',
    confirmedTitle: (id) => `デモ注文 ${id} を作成しました`,
    confirmedDesc: '親注文とサプライヤー別の子注文へ分割し、最小発注数量と在庫を確認しました。実決済は発生しません。',
    viewOrders: '注文を見る',
    close: '閉じる',
    emptyTitle: 'カートは空です',
    emptyDesc: '公式モール、工場直送、総合市場、クリアランスから商品を追加して分割注文を試してください。',
    feeLabel: (r) => `手数料 ${r}%`,
    moqLabel: (n) => `最小 ${n}`,
    removeLabel: '削除',
    subtotal: '小計',
    shipping: '送料',
    free: '無料',
    approvalAlert: '20,000,000 VND 以上の法人注文は自動的に承認待ちとなります。',
    buyBusiness: '法人購入',
    buyIndividual: '個人購入',
    individualLabel: '個人顧客（法人請求書なし）',
    invoiceCompanyPlaceholder: '請求書発行先の法人名',
    taxCodePlaceholder: '税番号',
    poPlaceholder: '社内発注番号',
    addressPlaceholder: '納品先住所（複数拠点対応）',
    notePlaceholder: '配送メモ...',
    poUnset: '未設定',
    gmvBeforeVat: '商品小計（税抜）',
    estimatedVat: '推定付加価値税（8% 参考）',
    estimatedShipping: '推定送料',
    platformFee: '手数料（取引総額と別計上）',
    estimatedTotal: '推定合計（デモ）',
    submitting: '検証および作成中...',
    submitOrder: 'デモ注文を作成（課金なし）',
    notePrefixPo: '発注番号',
    notePrefixDeliver: '納品先',
    notePrefixDate: '希望日',
    noteIndividual: '個人購入',
  },
  ko: {
    dialogLabel: '다중 공급업체 장바구니',
    title: '장바구니 및 구매 최적화',
    sellersCount: (n) => `공급업체 ${n}곳 · 주문 시 서버에서 금액 재계산`,
    closeLabel: '장바구니 닫기',
    tabCart: (n) => `장바구니 (${n})`,
    tabOptimize: '최적 구매 추천',
    confirmedTitle: (id) => `샘플 주문 ${id} 생성 완료`,
    confirmedDesc: '상위 주문과 공급업체별 하위 주문을 분리하고 최소 주문 수량 및 재고를 검증했습니다. 실제 결제는 발생하지 않습니다.',
    viewOrders: '주문 보기',
    close: '닫기',
    emptyTitle: '장바구니가 비어 있습니다',
    emptyDesc: '공식 몰, 공장 직거래, 종합 거래소, 재고 정리에서 상품을 담아 분리 주문을 체험해 보세요.',
    feeLabel: (r) => `수수료 ${r}%`,
    moqLabel: (n) => `최소 ${n}`,
    removeLabel: '항목 삭제',
    subtotal: '소계',
    shipping: '배송비',
    free: '무료',
    approvalAlert: '20,000,000 VND 이상 기업 주문은 자동으로 승인 대기 상태로 전환됩니다.',
    buyBusiness: '기업 구매',
    buyIndividual: '개인 구매',
    individualLabel: '개인 고객 (법인 세금계산서 미발행)',
    invoiceCompanyPlaceholder: '세금계산서 발행 기업명',
    taxCodePlaceholder: '사업자등록번호',
    poPlaceholder: '내부 발주 번호',
    addressPlaceholder: '배송 주소 (다중 지점 지원)',
    notePlaceholder: '배송 요청 사항...',
    poUnset: '미지정',
    gmvBeforeVat: '상품 금액 (부가세 별도)',
    estimatedVat: '예상 부가가치세 (8% 참고)',
    estimatedShipping: '예상 배송비',
    platformFee: '플랫폼 수수료 (거래액과 분리)',
    estimatedTotal: '예상 총액 (시뮬레이션)',
    submitting: '검증 및 주문 생성 중...',
    submitOrder: '샘플 주문 생성 (실제 결제 없음)',
    notePrefixPo: '발주번호',
    notePrefixDeliver: '배송지',
    notePrefixDate: '희망일',
    noteIndividual: '개인 구매',
  },
};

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
    locale,
  } = useApp();

  const c = CART_COPY[locale] ?? CART_COPY.vi;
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
      purchaseType === 'individual' ? c.noteIndividual : `${c.notePrefixPo}: ${poRef || c.poUnset}`,
      `${c.notePrefixDeliver}: ${deliveryAddress}`,
      `${c.notePrefixDate}: ${scheduledDate}`,
      note,
    ]
      .filter(Boolean)
      .join(' | ');
    const order = await createDemoOrder(
      purchaseType === 'individual' ? c.individualLabel : invoiceCompany,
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
        aria-label={c.dialogLabel}
        className="relative z-10 w-full max-w-lg bg-white h-full flex flex-col border-l border-[#E4E7EC]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E7EC]">
          <div>
            <h2 className="text-base font-semibold text-[#101828]">{c.title}</h2>
            <p className="text-xs text-[#667085]">{c.sellersCount(grouped.length)}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrderId(null);
              setCartOpen(false);
            }}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[#F5F7FA] text-[#475467] cursor-pointer"
            aria-label={c.closeLabel}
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
            {c.tabCart(cart.reduce((s, i) => s + i.qty, 0))}
          </button>
          <button
            type="button"
            onClick={() => setTab('optimize')}
            className={`py-2.5 border-b-2 cursor-pointer ${
              tab === 'optimize' ? 'border-[#155EEF] text-[#155EEF] font-semibold' : 'border-transparent text-[#667085]'
            }`}
          >
            {c.tabOptimize}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {confirmedOrderId ? (
            <div className="p-5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#067647] mx-auto" />
              <h3 className="text-base font-semibold text-[#101828]">
                {c.confirmedTitle(confirmedOrderId)}
              </h3>
              <p className="text-xs text-[#475467] leading-relaxed">{c.confirmedDesc}</p>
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
                  {c.viewOrders}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrderId(null);
                    setCartOpen(false);
                  }}
                  className="h-9 px-4 border border-[#D0D5DD] text-xs font-medium rounded-md cursor-pointer"
                >
                  {c.close}
                </button>
              </div>
            </div>
          ) : tab === 'optimize' ? (
            <SmartBasketPanel />
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-[#101828]">{c.emptyTitle}</p>
              <p className="text-xs text-[#667085]">{c.emptyDesc}</p>
            </div>
          ) : (
            <>
              {grouped.map(([sellerId, items]) => {
                const sub = items.reduce((s, i) => s + i.unitPriceVnd * i.qty, 0);
                const delivery = Math.max(...items.map((i) => i.deliveryFeeVnd));
                const { ratePercent } = resolveCommissionPolicy(pricingPolicies, items[0].channel);
                return (
                  <div key={sellerId} className="border border-[#E4E7EC] rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 bg-[#F5F7FA] border-b border-[#E4E7EC] flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-[#101828] truncate">{items[0].sellerName}</span>
                      <span className="text-[#667085] whitespace-nowrap">
                        {getChannelLabel(items[0].channel, locale)} · {c.feeLabel(ratePercent)}
                      </span>
                    </div>
                    <div className="divide-y divide-[#E4E7EC]">
                      {items.map((item) => (
                        <div key={item.offerId} className="p-3.5 flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#101828]">{item.productName}</p>
                            <p className="text-[11px] text-[#667085] mt-0.5">
                              {item.invoiceIssuer} · {c.moqLabel(item.moq)}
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
                              aria-label={c.removeLabel}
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
                      <span>{c.subtotal}: {formatVND(sub)}</span>
                      <span>{c.shipping}: {delivery === 0 ? c.free : formatVND(delivery)}</span>
                    </div>
                  </div>
                );
              })}

              {requiresApproval && (
                <div className="flex items-start gap-2.5 p-3 bg-[#FFF4E5] border border-[#FDB022] rounded-md text-xs text-[#7A2E0E]">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#B54708]" />
                  <span>{c.approvalAlert}</span>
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
                    {c.buyBusiness}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPurchaseType('individual')}
                    className={`flex-1 h-8 text-xs font-medium rounded border cursor-pointer ${
                      purchaseType === 'individual' ? 'bg-[#101828] text-white border-[#101828]' : 'border-[#D0D5DD] text-[#475467]'
                    }`}
                  >
                    {c.buyIndividual}
                  </button>
                </div>

                {purchaseType === 'business' && (
                  <>
                    <input
                      type="text"
                      value={invoiceCompany}
                      onChange={(e) => setInvoiceCompany(e.target.value)}
                      placeholder={c.invoiceCompanyPlaceholder}
                      className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={invoiceTaxCode}
                        onChange={(e) => setInvoiceTaxCode(e.target.value)}
                        placeholder={c.taxCodePlaceholder}
                        className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md font-mono"
                      />
                      <input
                        type="text"
                        value={poRef}
                        onChange={(e) => setPoRef(e.target.value)}
                        placeholder={c.poPlaceholder}
                        className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md font-mono"
                      />
                    </div>
                  </>
                )}

                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={c.addressPlaceholder}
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
                  placeholder={c.notePlaceholder}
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
                <span>{c.gmvBeforeVat}</span>
                <span className="font-mono tabular-nums text-[#101828]">{formatVND(totalGmv)}</span>
              </div>
              <div className="flex justify-between text-[#475467]">
                <span>{c.estimatedVat}</span>
                <span className="font-mono tabular-nums text-[#101828]">{formatVND(estimatedVat)}</span>
              </div>
              <div className="flex justify-between text-[#475467]">
                <span>{c.estimatedShipping}</span>
                <span className="font-mono tabular-nums text-[#101828]">{formatVND(totalDelivery)}</span>
              </div>
              <div className="flex justify-between text-[#667085] text-[11px]">
                <span>{c.platformFee}</span>
                <span className="font-mono tabular-nums">{formatVND(totalCommission)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#101828] pt-1.5 border-t border-[#E4E7EC]">
                <span>{c.estimatedTotal}</span>
                <span className="font-mono tabular-nums">{formatVND(totalGmv + estimatedVat + totalDelivery)}</span>
              </div>
            </div>
            <button
              type="submit"
              form="demo-checkout-form"
              disabled={submitting}
              className="w-full h-11 bg-[#155EEF] text-white text-sm font-semibold rounded-md hover:bg-[#104BC4] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? c.submitting : c.submitOrder}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

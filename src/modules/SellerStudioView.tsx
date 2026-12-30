import { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Globe,
  Package,
  Plus,
  RotateCcw,
  Store,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/seed';
import type { BusinessActivityType, CanonicalProduct, StorefrontConfig } from '../data/types';
import {
  downloadCsvFile,
  exportCatalogTemplateCsv,
  exportCatalogTemplateXlsx,
  parseSpreadsheetFile,
  validateCatalogImportRows,
  type CatalogImportRow,
} from '../lib/importExport';
import { queryProducts } from '../lib/catalogRepository';
import { slugify } from '../lib/router';
import { formatVND } from '../lib/tokens';
import { QrCodeSvg } from '../components/QrCodeSvg';

const ACTIVITIES: { id: BusinessActivityType; label: string }[] = [
  { id: 'manufacturer', label: 'Nhà sản xuất' },
  { id: 'brand_owner', label: 'Chủ thương hiệu' },
  { id: 'importer', label: 'Nhà nhập khẩu' },
  { id: 'authorized_distributor', label: 'Nhà phân phối ủy quyền' },
  { id: 'authorized_dealer', label: 'Đại lý ủy quyền' },
  { id: 'trading_company', label: 'Công ty thương mại' },
  { id: 'retailer', label: 'Nhà bán lẻ' },
  { id: 'oem_odm_factory', label: 'Xưởng OEM/ODM' },
  { id: 'service_provider', label: 'Nhà cung cấp dịch vụ' },
  { id: 'equipment_rental_provider', label: 'Cho thuê thiết bị' },
  { id: 'property_owner', label: 'Chủ mặt bằng' },
  { id: 'building_operator', label: 'Vận hành tòa nhà' },
  { id: 'broker', label: 'Môi giới' },
  { id: 'affiliate', label: 'Tiếp thị liên kết' },
];

const ONBOARDING_STEPS = [
  '1. Đăng ký cơ bản',
  '2. Hồ sơ DN',
  '3. Hoạt động KD',
  '4. Ngành hàng',
  '5. Khu vực phục vụ',
  '6. Hồ sơ xác thực',
  '7. Thiết lập gian hàng',
  '8. Danh mục ban đầu',
  '9. Kiểm tra & Gửi duyệt',
];

export function SellerStudioView() {
  const {
    activeOrg,
    sellerOnboarding,
    saveSellerOnboarding,
    storefrontConfigs,
    saveStorefrontConfig,
    dynamicCatalog,
    addCatalogProduct,
    attachOfferToExistingProduct,
    setCatalogProductStatus,
    bulkUpdateProductStatus,
    orders,
    bookings,
    rfqs,
    toast,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<'dashboard' | 'onboarding' | 'products' | 'import' | 'storefront'>('dashboard');
  const [obStep, setObStep] = useState<number>(sellerOnboarding.currentStep || 1);
  const [obDraft, setObDraft] = useState(sellerOnboarding);

  // Product / Offer management state
  const [prodSearch, setProdSearch] = useState('');
  const [prodStatusFilter, setProdStatusFilter] = useState<'all' | 'approved' | 'pending_review' | 'draft' | 'archived'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [newProdName, setNewProdName] = useState('');
  const [newProdSku, setNewProdSku] = useState('');
  const [newProdCat, setNewProdCat] = useState(PRODUCT_CATEGORIES[0]);
  const [newProdChannel, setNewProdChannel] = useState<'mall' | 'factory' | 'trading' | 'clearance'>('trading');
  const [newProdPrice, setNewProdPrice] = useState(1_500_000);
  const [newProdMoq, setNewProdMoq] = useState(1);
  const [newProdStock, setNewProdStock] = useState(50);
  const [attachProductId, setAttachProductId] = useState(dynamicCatalog.products[0]?.id || '');

  // Import CSV/XLSX state
  const [importRows, setImportRows] = useState<CatalogImportRow[]>([]);
  const [importFileName, setImportFileName] = useState('');
  const [importError, setImportError] = useState('');

  // Storefront Builder state
  const initialSf: StorefrontConfig = storefrontConfigs[0] ?? {
    id: `sf-${activeOrg.id}`,
    sellerId: 'sel-ergo-official',
    slug: slugify(activeOrg.name),
    storeName: activeOrg.name,
    tagline: 'Đối tác cung ứng B2B tại BIZBOX',
    about: 'Cung cấp sản phẩm và dịch vụ doanh nghiệp có xuất hóa đơn GTGT đầy đủ (dữ liệu DEMO).',
    locations: activeOrg.city,
    openingHours: '08:00 – 17:30 (T2–T6)',
    contactEmail: 'sales-demo@bizbox.example',
    contactPhone: '1900 0000 (DEMO)',
    deliveryPolicy: 'Giao hàng nội thành 24–72 giờ',
    warrantyPolicy: 'Bảo hành theo chính sách từng SKU',
    credentials: ['GPKD chờ thẩm định (DEMO)'],
    featuredProductIds: [],
    promotionBanner: '',
    publicationStatus: 'draft',
    updatedAt: new Date().toISOString(),
  };
  const [sf, setSf] = useState<StorefrontConfig>(initialSf);

  const prodQuery = useMemo(
    () =>
      queryProducts(dynamicCatalog.products, {
        search: prodSearch,
        status: prodStatusFilter,
        pageSize: 20,
      }),
    [dynamicCatalog.products, prodSearch, prodStatusFilter]
  );

  // Dashboard KPIs strictly computed from actual demo records
  const totalGmv = orders.reduce((s, o) => s + o.totalGmvVnd, 0);
  const totalFees = orders.reduce((s, o) => s + o.totalCommissionVnd, 0);
  const lowStockCount = dynamicCatalog.products.reduce(
    (cnt, p) => cnt + p.offers.filter((o) => o.stockQty <= 20).length,
    0
  );
  const pendingReviewCount = dynamicCatalog.products.filter((p) => p.status === 'pending_review').length;
  const openRfqs = rfqs.filter((r) => r.status === 'open').length;

  const existingSkus = useMemo(() => {
    const s = new Set<string>();
    dynamicCatalog.products.forEach((p) => p.offers.forEach((o) => s.add(o.sku.toUpperCase())));
    return s;
  }, [dynamicCatalog.products]);

  const updateObField = <K extends keyof typeof obDraft>(key: K, val: (typeof obDraft)[K]) => {
    const next = { ...obDraft, [key]: val, currentStep: obStep };
    setObDraft(next);
    saveSellerOnboarding(next);
  };

  const toggleActivity = (id: BusinessActivityType) => {
    const exists = obDraft.activities.includes(id);
    const next = exists ? obDraft.activities.filter((a) => a !== id) : [...obDraft.activities, id];
    updateObField('activities', next);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdSku.trim()) {
      toast('Vui lòng nhập đầy đủ tên sản phẩm và mã SKU.', 'warning');
      return;
    }
    if (existingSkus.has(newProdSku.trim().toUpperCase())) {
      toast(`Mã SKU "${newProdSku}" đã tồn tại. Hãy dùng chức năng Gắn chào bán (Offer) hoặc đổi SKU khác.`, 'warning');
      return;
    }
    const id = `prod-local-${Date.now()}`;
    const offerId = `off-local-${Date.now()}`;
    const prod: CanonicalProduct = {
      id,
      slug: `${slugify(newProdName)}-${Date.now().toString().slice(-4)}`,
      name: newProdName.trim(),
      category: newProdCat,
      brandId: dynamicCatalog.brands[0].id,
      manufacturerId: dynamicCatalog.manufacturers[0].id,
      unit: 'Cái',
      shortSpec: 'Sản phẩm tạo từ không gian nhà cung cấp (mô phỏng — chờ quản trị duyệt hiển thị)',
      visualTone: '#155EEF',
      tags: ['seller-studio', newProdChannel],
      offers: [
        {
          id: offerId,
          productId: id,
          sellerId: dynamicCatalog.sellers[0].id,
          channel: newProdChannel,
          sku: newProdSku.trim().toUpperCase(),
          unitPriceVnd: Math.max(1000, newProdPrice),
          tiers: [{ minQty: newProdMoq, unitPriceVnd: Math.max(1000, newProdPrice) }],
          moq: Math.max(1, newProdMoq),
          stockQty: Math.max(0, newProdStock),
          fulfillmentParty: activeOrg.name,
          invoiceIssuer: activeOrg.name,
          warrantyProvider: 'Bảo hành theo nhà bán (DEMO)',
          warrantyMonths: 12,
          deliveryFeeVnd: 80_000,
          estimatedDeliveryDays: '2–4 ngày',
          returnPolicy: 'Đổi trả 7 ngày nếu lỗi NSX',
        },
      ],
    };
    addCatalogProduct(prod, 'pending_review');
    setNewProdName('');
    setNewProdSku('');
  };

  const handleAttachOffer = () => {
    if (!attachProductId || !newProdSku.trim()) {
      toast('Chọn sản phẩm chuẩn và nhập mã SKU mới để gắn chào bán.', 'warning');
      return;
    }
    if (existingSkus.has(newProdSku.trim().toUpperCase())) {
      toast(`SKU "${newProdSku}" đã tồn tại.`, 'warning');
      return;
    }
    attachOfferToExistingProduct(attachProductId, {
      id: `off-local-${Date.now()}`,
      productId: attachProductId,
      sellerId: dynamicCatalog.sellers[0].id,
      channel: newProdChannel,
      sku: newProdSku.trim().toUpperCase(),
      unitPriceVnd: Math.max(1000, newProdPrice),
      tiers: [{ minQty: newProdMoq, unitPriceVnd: Math.max(1000, newProdPrice) }],
      moq: Math.max(1, newProdMoq),
      stockQty: Math.max(0, newProdStock),
      fulfillmentParty: activeOrg.name,
      invoiceIssuer: activeOrg.name,
      warrantyProvider: activeOrg.name,
      warrantyMonths: 12,
      deliveryFeeVnd: 50_000,
      estimatedDeliveryDays: '1–3 ngày',
      returnPolicy: 'Đổi trả 7 ngày (DEMO)',
    });
    setNewProdSku('');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportFileName(file.name);
    try {
      const { records } = await parseSpreadsheetFile(file);
      const validated = validateCatalogImportRows(
        records,
        {
          sku: 'sku',
          name: 'name',
          category: 'category',
          channel: 'channel',
          unitPriceVnd: 'unitPriceVnd',
          moq: 'moq',
          stockQty: 'stockQty',
          unit: 'unit',
          spec: 'spec',
        },
        existingSkus
      );
      setImportRows(validated);
      if (validated.length === 0) {
        setImportError('Tệp không có dữ liệu hợp lệ. Hãy dùng đúng cột mẫu (sku, name, category, channel, unitPriceVnd, moq, stockQty, unit, spec).');
      }
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Không thể đọc tệp.');
      setImportRows([]);
    }
  };

  const handleConfirmImport = () => {
    const validRows = importRows.filter((r) => r.errors.length === 0);
    if (validRows.length === 0) {
      toast('Không có dòng hợp lệ để nhập.', 'warning');
      return;
    }
    validRows.forEach((row, i) => {
      const id = `prod-local-imp-${Date.now()}-${i}`;
      addCatalogProduct(
        {
          id,
          slug: `${slugify(row.name)}-${row.sku.toLowerCase()}`,
          name: row.name,
          category: row.category,
          brandId: dynamicCatalog.brands[0].id,
          manufacturerId: dynamicCatalog.manufacturers[0].id,
          unit: row.unit,
          shortSpec: row.spec || 'Nhập từ CSV/XLSX (DEMO)',
          visualTone: '#155EEF',
          tags: ['imported', row.channel],
          offers: [
            {
              id: `off-local-imp-${Date.now()}-${i}`,
              productId: id,
              sellerId: dynamicCatalog.sellers[0].id,
              channel: row.channel,
              sku: row.sku.toUpperCase(),
              unitPriceVnd: row.unitPriceVnd,
              tiers: [{ minQty: row.moq, unitPriceVnd: row.unitPriceVnd }],
              moq: row.moq,
              stockQty: row.stockQty,
              fulfillmentParty: activeOrg.name,
              invoiceIssuer: activeOrg.name,
              warrantyProvider: activeOrg.name,
              warrantyMonths: 12,
              deliveryFeeVnd: 60_000,
              estimatedDeliveryDays: '2–5 ngày',
              returnPolicy: 'Đổi trả theo quy định nhà bán',
            },
          ],
        },
        'pending_review'
      );
    });
    setImportRows([]);
    setImportFileName('');
    toast(`Đã tạo ${validRows.length} bản nháp chờ duyệt tại Trung tâm quản trị.`, 'success');
    setTab('products');
  };

  const handleExportCatalog = () => {
    downloadCsvFile(
      'bizbox-catalog-export.csv',
      ['productId', 'name', 'category', 'status', 'sku', 'channel', 'unitPriceVnd', 'moq', 'stockQty'],
      dynamicCatalog.products.flatMap((p) =>
        p.offers.map((o) => [p.id, p.name, p.category, p.status || 'approved', o.sku, o.channel, o.unitPriceVnd, o.moq, o.stockQty])
      )
    );
  };

  const obProgress = Math.round(((obStep) / 9) * 100);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      {/* Studio header */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wider">Không gian nhà cung cấp</p>
          <h1 className="text-2xl font-bold text-[#101828]">Không gian Vận hành Nhà cung cấp & Thương hiệu</h1>
          <p className="text-xs text-[#475467]">
            Tổ chức hiện tại: <strong>{activeOrg.name}</strong> · Mọi thay đổi sản phẩm và gian hàng đi qua quy trình kiểm duyệt mô phỏng.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'dashboard', label: 'Tổng quan chỉ số', icon: TrendingUp },
            { id: 'onboarding', label: `Thiết lập gian hàng (${obProgress}%)`, icon: CheckCircle2 },
            { id: 'products', label: 'Sản phẩm & Chào bán', icon: Package },
            { id: 'import', label: 'Nhập tệp bảng', icon: FileSpreadsheet },
            { id: 'storefront', label: 'Thiết kế gian hàng', icon: Store },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`h-9 px-3.5 text-xs font-semibold rounded-md border inline-flex items-center gap-1.5 cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#101828] text-white border-[#101828]'
                    : 'bg-white text-[#475467] border-[#D0D5DD] hover:border-[#155EEF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => navigate('/website-factory')}
            className="h-9 px-3.5 text-xs font-semibold rounded-md border border-[#155EEF]/40 bg-[#EFF8FF] text-[#155EEF] inline-flex items-center gap-1.5 hover:bg-[#D1E9FF] cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            Website Factory (0đ)
          </button>
        </div>
      </div>

      {/* TAB 1: DASHBOARD KPI */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Tổng GMV đơn mẫu (Org)', value: formatVND(totalGmv), note: `${orders.length} đơn hàng` },
              { label: 'Phí nền tảng ước tính', value: formatVND(totalFees), note: 'Tách biệt GMV & Doanh thu sàn' },
              { label: 'Sản phẩm chờ duyệt', value: `${pendingReviewCount}`, note: `Tổng ${dynamicCatalog.products.length} sản phẩm chuẩn` },
              { label: 'Cảnh báo tồn kho thấp (≤20)', value: `${lowStockCount} offer`, note: `${openRfqs} cơ hội RFQ đang mở · ${bookings.length} lịch dịch vụ` },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
                <p className="text-xs text-[#667085]">{k.label}</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#101828] mt-1">{k.value}</p>
                <p className="text-[11px] text-[#667085] mt-1">{k.note}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#101828]">Hồ sơ Onboarding & Trạng thái</h2>
              <p className="text-xs text-[#475467]">
                Doanh nghiệp: <strong>{obDraft.companyName || 'Chưa cập nhật'}</strong> · Trạng thái: <strong className="text-[#155EEF]">{obDraft.status}</strong>
              </p>
              <div className="w-full h-2 bg-[#E4E7EC] rounded overflow-hidden">
                <div className="h-full bg-[#155EEF]" style={{ width: `${obProgress}%` }} />
              </div>
              <p className="text-[11px] text-[#667085]">Đã chọn {obDraft.activities.length} hoạt động kinh doanh · Lưu tự động {new Date(obDraft.savedAt).toLocaleString('vi-VN')}</p>
              <button
                type="button"
                onClick={() => setTab('onboarding')}
                className="h-8 px-3 bg-[#155EEF] text-white text-xs font-semibold rounded cursor-pointer"
              >
                Tiếp tục Onboarding 9 bước
              </button>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#101828]">Trạng thái Gian hàng & Đối soát mô phỏng</h2>
              <p className="text-xs text-[#475467]">
                Gian hàng: <strong>{sf.storeName}</strong> · Xuất bản: <strong>{sf.publicationStatus}</strong>
              </p>
              <p className="text-xs text-[#475467]">
                Số tiền quyết toán dự kiến (Settlement simulation):{' '}
                <strong className="font-mono tabular-nums text-[#067647]">{formatVND(Math.max(0, totalGmv - totalFees))}</strong>
              </p>
              <p className="text-[11px] text-[#667085]">
                Không thực hiện chuyển tiền hoặc thu phí thật trong chế độ trải nghiệm.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 9-STEP ONBOARDING */}
      {tab === 'onboarding' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-3 bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
            {ONBOARDING_STEPS.map((label, idx) => {
              const stepNum = idx + 1;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setObStep(stepNum)}
                  className={`w-full text-left px-3 py-2 text-xs rounded font-medium cursor-pointer ${
                    obStep === stepNum
                      ? 'bg-[#155EEF] text-white'
                      : stepNum < obStep
                      ? 'bg-[#F5F7FA] text-[#067647]'
                      : 'text-[#475467] hover:bg-[#F5F7FA]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </aside>

          <section className="lg:col-span-9 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
              <h2 className="text-base font-bold text-[#101828]">{ONBOARDING_STEPS[obStep - 1]}</h2>
              <span className="text-xs font-mono text-[#155EEF]">Autosave · Bước {obStep}/9</span>
            </div>

            {obStep === 1 && (
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Tên người đại diện / liên hệ</span>
                  <input value={obDraft.contactName} onChange={(e) => updateObField('contactName', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Email doanh nghiệp (synthetic)</span>
                  <input value={obDraft.email} onChange={(e) => updateObField('email', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Số điện thoại (synthetic)</span>
                  <input value={obDraft.phone} onChange={(e) => updateObField('phone', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
              </div>
            )}

            {obStep === 2 && (
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Tên pháp nhân công ty</span>
                  <input value={obDraft.companyName} onChange={(e) => updateObField('companyName', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Mã số thuế (synthetic)</span>
                  <input value={obDraft.taxCode} onChange={(e) => updateObField('taxCode', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
                </label>
                <label className="space-y-1 block sm:col-span-2">
                  <span className="text-[#475467] font-medium">Địa chỉ trụ sở / kho hàng</span>
                  <input value={obDraft.address} onChange={(e) => updateObField('address', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
                <label className="space-y-1 block sm:col-span-2">
                  <span className="text-[#475467] font-medium">Giới thiệu năng lực</span>
                  <textarea rows={3} value={obDraft.description} onChange={(e) => updateObField('description', e.target.value)} className="w-full p-3 border border-[#D0D5DD] rounded" />
                </label>
              </div>
            )}

            {obStep === 3 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {ACTIVITIES.map((act) => {
                  const checked = obDraft.activities.includes(act.id);
                  return (
                    <label key={act.id} className={`flex items-center gap-2 p-2.5 border rounded cursor-pointer ${checked ? 'border-[#155EEF] bg-[#155EEF]/5' : 'border-[#E4E7EC]'}`}>
                      <input type="checkbox" checked={checked} onChange={() => toggleActivity(act.id)} />
                      <span>{act.label}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {obStep === 4 && (
              <div className="flex flex-wrap gap-2 text-xs">
                {PRODUCT_CATEGORIES.map((cat) => {
                  const active = obDraft.categories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        updateObField(
                          'categories',
                          active ? obDraft.categories.filter((c) => c !== cat) : [...obDraft.categories, cat]
                        )
                      }
                      className={`px-3 py-1.5 border rounded cursor-pointer ${active ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'border-[#D0D5DD] text-[#475467]'}`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {obStep === 5 && (
              <div className="text-xs space-y-2">
                <label className="block text-[#475467] font-medium">Khu vực giao hàng / cung ứng dịch vụ</label>
                <input value={obDraft.serviceAreas} onChange={(e) => updateObField('serviceAreas', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </div>
            )}

            {obStep === 6 && (
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Mã hồ sơ GPKD (DEMO — không tải giấy tờ thật)</span>
                  <input value={obDraft.verificationDocRef} onChange={(e) => updateObField('verificationDocRef', e.target.value)} placeholder="VD: DEMO-GPKD-2026-01" className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Mã ủy quyền thương hiệu (nếu xin vào Mall)</span>
                  <input value={obDraft.brandAuthRef} onChange={(e) => updateObField('brandAuthRef', e.target.value)} placeholder="VD: DEMO-AUTH-EV-01" className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
                </label>
                <p className="sm:col-span-2 text-[11px] text-[#B54708]">
                  Lưu ý: Mua gói thuê bao trả phí KHÔNG tự động cấp tích xác thực Mall. Hồ sơ phải qua Admin duyệt độc lập.
                </p>
              </div>
            )}

            {obStep === 7 && (
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Tên gian hàng</span>
                  <input value={obDraft.storeName} onChange={(e) => updateObField('storeName', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Khẩu hiệu ngắn</span>
                  <input value={obDraft.storeTagline} onChange={(e) => updateObField('storeTagline', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Chính sách giao hàng</span>
                  <input value={obDraft.deliveryPolicy} onChange={(e) => updateObField('deliveryPolicy', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[#475467] font-medium">Chính sách bảo hành</span>
                  <input value={obDraft.warrantyPolicy} onChange={(e) => updateObField('warrantyPolicy', e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
              </div>
            )}

            {obStep === 8 && (
              <div className="space-y-3 text-xs text-[#475467]">
                <p>Bạn có thể tạo sản phẩm thủ công hoặc tải danh mục hàng loạt bằng CSV / Excel (.xlsx).</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setTab('products')} className="h-9 px-3 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
                    Mở quản lý sản phẩm
                  </button>
                  <button type="button" onClick={() => setTab('import')} className="h-9 px-3 border border-[#D0D5DD] text-[#101828] font-semibold rounded cursor-pointer">
                    Import danh mục CSV/XLSX
                  </button>
                </div>
              </div>
            )}

            {obStep === 9 && (
              <div className="space-y-3 text-xs">
                <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-1.5">
                  <p><strong>Pháp nhân:</strong> {obDraft.companyName || '—'} · MST: {obDraft.taxCode || '—'}</p>
                  <p><strong>Hoạt động KD:</strong> {obDraft.activities.join(', ') || '—'}</p>
                  <p><strong>Danh mục:</strong> {obDraft.categories.join(', ') || '—'}</p>
                  <p><strong>Gian hàng:</strong> {obDraft.storeName || '—'}</p>
                  <p><strong>Trạng thái hiện tại:</strong> <strong className="text-[#155EEF]">{obDraft.status}</strong></p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!obDraft.companyName.trim()) {
                      toast('Vui lòng điền Tên pháp nhân tại Bước 2 trước khi gửi duyệt.', 'warning');
                      setObStep(2);
                      return;
                    }
                    const next = { ...obDraft, status: 'pending_review' as const, currentStep: 9 };
                    setObDraft(next);
                    saveSellerOnboarding(next);
                  }}
                  className="h-9 px-5 bg-[#067647] text-white text-xs font-semibold rounded cursor-pointer"
                >
                  Nộp hồ sơ nhà cung cấp chờ duyệt (DEMO)
                </button>
              </div>
            )}

            <div className="flex justify-between pt-4 border-t border-[#E4E7EC]">
              <button
                type="button"
                disabled={obStep === 1}
                onClick={() => setObStep((s) => Math.max(1, s - 1))}
                className="h-9 px-4 border border-[#D0D5DD] rounded text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={obStep === 9}
                onClick={() => setObStep((s) => Math.min(9, s + 1))}
                className="h-9 px-4 bg-[#101828] text-white rounded text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Bước tiếp theo
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: DYNAMIC PRODUCT & OFFER MANAGEMENT */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-5">
            <form onSubmit={handleCreateProduct} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#155EEF]" /> Tạo sản phẩm chuẩn mới (chờ duyệt)
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <input value={newProdName} onChange={(e) => setNewProdName(e.target.value)} placeholder="Tên sản phẩm *" className="h-9 px-3 border border-[#D0D5DD] rounded sm:col-span-2" />
                <input value={newProdSku} onChange={(e) => setNewProdSku(e.target.value)} placeholder="Mã SKU duy nhất *" className="h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
                <select value={newProdCat} onChange={(e) => setNewProdCat(e.target.value)} className="h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                  {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={newProdChannel} onChange={(e) => setNewProdChannel(e.target.value as typeof newProdChannel)} className="h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                  <option value="trading">Sàn thương mại tổng hợp</option>
                  <option value="mall">Gian hàng chính hãng</option>
                  <option value="factory">Trực tiếp nhà máy</option>
                  <option value="clearance">Thanh lý tuần hoàn</option>
                </select>
                <input type="number" value={newProdPrice} onChange={(e) => setNewProdPrice(Number(e.target.value))} placeholder="Giá (VND)" className="h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
                <input type="number" min={1} value={newProdMoq} onChange={(e) => setNewProdMoq(Number(e.target.value))} placeholder="Số lượng đặt tối thiểu" className="h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
                <input type="number" min={0} value={newProdStock} onChange={(e) => setNewProdStock(Number(e.target.value))} placeholder="Tồn kho" className="h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
              </div>
              <button type="submit" className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
                Tạo sản phẩm nháp chờ duyệt
              </button>
            </form>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#101828]">Gắn chào bán vào sản phẩm chuẩn có sẵn</h2>
              <p className="text-[#667085]">Tránh tạo sản phẩm trùng lặp — cùng một mẫu sản phẩm chuẩn có thể có nhiều nhà bán cạnh tranh.</p>
              <select value={attachProductId} onChange={(e) => setAttachProductId(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                {dynamicCatalog.products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.offers.length} chào bán)</option>)}
              </select>
              <p className="text-[11px] text-[#667085]">Dùng mã SKU, kênh, giá, số lượng tối thiểu và tồn kho từ biểu mẫu bên trái để gắn chào bán.</p>
              <button type="button" onClick={handleAttachOffer} className="h-9 px-4 bg-[#101828] text-white font-semibold rounded cursor-pointer">
                Gắn chào bán mới vào sản phẩm đã chọn
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <input value={prodSearch} onChange={(e) => setProdSearch(e.target.value)} placeholder="Tìm tên hoặc SKU..." className="h-8 px-3 text-xs border border-[#D0D5DD] rounded" />
                <select value={prodStatusFilter} onChange={(e) => setProdStatusFilter(e.target.value as typeof prodStatusFilter)} className="h-8 px-2 text-xs border border-[#D0D5DD] rounded bg-white">
                  <option value="all">Tất cả (trừ lưu trữ)</option>
                  <option value="approved">Đã duyệt hiển thị</option>
                  <option value="pending_review">Chờ duyệt</option>
                  <option value="draft">Nháp</option>
                  <option value="archived">Đã lưu trữ</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedIds.length > 0 && (
                  <>
                    <button type="button" onClick={() => { bulkUpdateProductStatus(selectedIds, 'archived'); setSelectedIds([]); }} className="h-8 px-2.5 border border-[#D0D5DD] text-xs rounded cursor-pointer">
                      Lưu trữ ({selectedIds.length})
                    </button>
                    <button type="button" onClick={() => { bulkUpdateProductStatus(selectedIds, 'approved'); setSelectedIds([]); }} className="h-8 px-2.5 bg-[#067647] text-white text-xs rounded cursor-pointer">
                      Duyệt DEMO ({selectedIds.length})
                    </button>
                  </>
                )}
                <button type="button" onClick={handleExportCatalog} className="h-8 px-3 border border-[#D0D5DD] text-xs font-medium rounded inline-flex items-center gap-1 cursor-pointer">
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[700px]">
                <thead className="border-b border-[#E4E7EC] text-[#667085]">
                  <tr>
                    <th className="py-2 w-8"><span className="sr-only">Chọn</span></th>
                    <th className="py-2 pr-3">Sản phẩm chuẩn</th>
                    <th className="py-2 px-3">Danh mục</th>
                    <th className="py-2 px-3 text-center">Offers</th>
                    <th className="py-2 px-3">Trạng thái</th>
                    <th className="py-2 pl-3 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {prodQuery.items.map((p) => {
                    const st = p.status || 'approved';
                    const checked = selectedIds.includes(p.id);
                    return (
                      <tr key={p.id}>
                        <td className="py-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedIds((prev) =>
                                checked ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                              )
                            }
                          />
                        </td>
                        <td className="py-2.5 pr-3 font-medium text-[#101828]">{p.name}</td>
                        <td className="py-2.5 px-3 text-[#475467]">{p.category}</td>
                        <td className="py-2.5 px-3 text-center font-mono">{p.offers.length}</td>
                        <td className="py-2.5 px-3">
                          <span className={`font-semibold ${st === 'approved' ? 'text-[#067647]' : st === 'archived' ? 'text-[#667085]' : 'text-[#B54708]'}`}>
                            {st}
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 text-right space-x-2">
                          {st !== 'archived' ? (
                            <button type="button" onClick={() => setCatalogProductStatus(p.id, 'archived')} className="text-[#475467] hover:text-[#101828] inline-flex items-center gap-1 cursor-pointer">
                              <Archive className="w-3.5 h-3.5" /> Lưu trữ
                            </button>
                          ) : (
                            <button type="button" onClick={() => setCatalogProductStatus(p.id, 'approved')} className="text-[#155EEF] inline-flex items-center gap-1 cursor-pointer">
                              <RotateCcw className="w-3.5 h-3.5" /> Khôi phục
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CSV & XLSX CATALOG IMPORT */}
      {tab === 'import' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#101828]">Nhập danh mục hàng loạt (CSV RFC-4180 & Excel .xlsx)</h2>
              <p className="text-[#667085] mt-0.5">
                Hỗ trợ dấu ngoặc kép, dấu phẩy trong ô, UTF-8 BOM, ký tự tiếng Việt, kiểm tra trùng lặp SKU, giá và MOQ trước khi tạo bản nháp.
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={exportCatalogTemplateCsv} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium inline-flex items-center gap-1 cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Mẫu CSV
              </button>
              <button type="button" onClick={exportCatalogTemplateXlsx} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium inline-flex items-center gap-1 cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Mẫu XLSX
              </button>
            </div>
          </div>

          <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[#D0D5DD] rounded-lg bg-[#F5F7FA] hover:border-[#155EEF] cursor-pointer">
            <Upload className="w-6 h-6 text-[#155EEF] mb-2" />
            <span className="font-semibold text-[#101828]">{importFileName || 'Chọn tệp .csv hoặc .xlsx để phân tích'}</span>
            <input type="file" accept=".csv,.xlsx,.xls,.txt" onChange={handleImportFile} className="sr-only" />
          </label>

          {importError && <p className="text-[#B42318] font-medium">{importError}</p>}

          {importRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-[#101828]">
                  Xem trước {importRows.length} dòng · {importRows.filter((r) => r.errors.length === 0).length} hợp lệ ·{' '}
                  {importRows.filter((r) => r.errors.length > 0).length} có lỗi
                </p>
                <button type="button" onClick={handleConfirmImport} className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
                  Xác nhận tạo bản nháp chờ duyệt
                </button>
              </div>
              <div className="overflow-x-auto border border-[#E4E7EC] rounded">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#667085]">
                    <tr>
                      <th className="p-2">Dòng</th>
                      <th className="p-2">SKU</th>
                      <th className="p-2">Tên sản phẩm</th>
                      <th className="p-2 text-right">Giá (VND)</th>
                      <th className="p-2 text-right">MOQ / Tồn</th>
                      <th className="p-2">Kiểm tra</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {importRows.map((r) => (
                      <tr key={r.rowIndex}>
                        <td className="p-2 font-mono">{r.rowIndex}</td>
                        <td className="p-2 font-mono">{r.sku || '—'}</td>
                        <td className="p-2">{r.name || '—'}</td>
                        <td className="p-2 text-right font-mono">{formatVND(r.unitPriceVnd)}</td>
                        <td className="p-2 text-right font-mono">{r.moq} / {r.stockQty}</td>
                        <td className={`p-2 font-medium ${r.errors.length ? 'text-[#B42318]' : 'text-[#067647]'}`}>
                          {r.errors.length ? r.errors.join('; ') : 'Hợp lệ'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: STOREFRONT BUILDER */}
      {tab === 'storefront' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Cấu hình gian hàng</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-[#475467]">Tên gian hàng</span>
                <input value={sf.storeName} onChange={(e) => setSf({ ...sf, storeName: e.target.value, slug: slugify(e.target.value) })} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#475467]">Đường dẫn URL (/supplier/:slug)</span>
                <input value={sf.slug} onChange={(e) => setSf({ ...sf, slug: slugify(e.target.value) })} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
              </label>
              <label className="space-y-1 block sm:col-span-2">
                <span className="text-[#475467]">Khẩu hiệu</span>
                <input value={sf.tagline} onChange={(e) => setSf({ ...sf, tagline: e.target.value })} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </label>
              <label className="space-y-1 block sm:col-span-2">
                <span className="text-[#475467]">Giới thiệu thương hiệu</span>
                <textarea rows={3} value={sf.about} onChange={(e) => setSf({ ...sf, about: e.target.value })} className="w-full p-3 border border-[#D0D5DD] rounded" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#475467]">Địa điểm & Chi nhánh</span>
                <input value={sf.locations} onChange={(e) => setSf({ ...sf, locations: e.target.value })} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#475467]">Giờ làm việc</span>
                <input value={sf.openingHours} onChange={(e) => setSf({ ...sf, openingHours: e.target.value })} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#475467]">Chính sách giao hàng</span>
                <input value={sf.deliveryPolicy} onChange={(e) => setSf({ ...sf, deliveryPolicy: e.target.value })} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#475467]">Chính sách bảo hành</span>
                <input value={sf.warrantyPolicy} onChange={(e) => setSf({ ...sf, warrantyPolicy: e.target.value })} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </label>
              <label className="space-y-1 block sm:col-span-2">
                <span className="text-[#475467]">Thông điệp khuyến mãi</span>
                <input value={sf.promotionBanner} onChange={(e) => setSf({ ...sf, promotionBanner: e.target.value })} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </label>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="button" onClick={() => { const next = { ...sf, publicationStatus: 'draft' as const }; setSf(next); saveStorefrontConfig(next); }} className="h-9 px-4 border border-[#D0D5DD] rounded font-semibold cursor-pointer">
                Lưu bản nháp
              </button>
              <button type="button" onClick={() => { const next = { ...sf, publicationStatus: 'pending_review' as const }; setSf(next); saveStorefrontConfig(next); }} className="h-9 px-4 bg-[#155EEF] text-white rounded font-semibold cursor-pointer">
                Gửi duyệt xuất bản gian hàng
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#101828]">Xem trước Gian hàng & QR chia sẻ</h2>
            <div className="border border-[#E4E7EC] rounded-lg overflow-hidden">
              <div className="bg-[#101828] text-white p-5 space-y-1">
                <p className="text-[11px] text-[#FF7500] font-semibold uppercase">{sf.publicationStatus}</p>
                <h3 className="text-lg font-bold">{sf.storeName}</h3>
                <p className="text-xs text-white/75">{sf.tagline}</p>
              </div>
              {sf.promotionBanner && (
                <div className="bg-[#FFF4E5] border-b border-[#FDB022] px-4 py-2 text-[11px] font-medium text-[#7A2E0E]">
                  {sf.promotionBanner}
                </div>
              )}
              <div className="p-4 space-y-2 text-xs text-[#475467]">
                <p>{sf.about}</p>
                <p><strong>Địa điểm:</strong> {sf.locations} · <strong>Giờ mở cửa:</strong> {sf.openingHours}</p>
                <p><strong>Giao hàng:</strong> {sf.deliveryPolicy}</p>
                <p><strong>Bảo hành:</strong> {sf.warrantyPolicy}</p>
                <div className="pt-3 flex items-center gap-3 border-t border-[#E4E7EC]">
                  <QrCodeSvg code={`${window.location.origin}/supplier/${sf.slug}`} size={64} />
                  <div className="text-[11px]">
                    <p className="font-semibold text-[#101828]">Đường dẫn gian hàng</p>
                    <p className="font-mono text-[#155EEF] break-all">/supplier/{sf.slug}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

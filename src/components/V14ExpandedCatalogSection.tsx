import { useMemo, useState } from 'react';
import { Building2, MapPin, Package, Search, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../lib/tokens';
import {
  V14_BUSINESS_TYPE_LABELS,
  V14_CHANNEL_LABELS,
  V14_EXPANDED_BUSINESSES,
  V14_EXPANDED_PRODUCTS,
  V14_SECTOR_LABELS,
  getLocalizedText5,
  type V14Channel,
  type V14SectorKey,
} from '../data/v14CatalogExpansion';
import type { Locale } from '../data/types';

interface Props {
  mode: 'products' | 'businesses' | 'both';
  defaultChannel?: V14Channel;
}

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    titleProducts: string;
    titleBusinesses: string;
    titleBoth: string;
    demoNote: string;
    tabProducts: string;
    tabBusinesses: string;
    searchPlaceholder: string;
    allSectors: string;
    allChannels: string;
    allCorridors: string;
    corridorVn: string;
    corridorKr: string;
    corridorJp: string;
    corridorCn: string;
    moqLabel: string;
    leadLabel: string;
    daysUnit: string;
    warrantyLabel: string;
    monthsUnit: string;
    noWarranty: string;
    slaLabel: string;
    hoursUnit: string;
    unverifiedLabel: string;
    rfqBtn: string;
    rfqToast: string;
    emptyState: string;
    countProducts: (n: number) => string;
    countBusinesses: (n: number) => string;
    showMore: string;
    showLess: string;
  }
> = {
  vi: {
    eyebrow: 'Kho dữ liệu mở rộng phiên bản 14.0 · Dữ liệu trải nghiệm',
    titleProducts: 'Danh mục sản phẩm doanh nghiệp mở rộng',
    titleBusinesses: 'Mạng lưới doanh nghiệp và nhà cung cấp dịch vụ mở rộng',
    titleBoth: 'Sản phẩm và doanh nghiệp dịch vụ mở rộng toàn hệ sinh thái',
    demoNote: 'Toàn bộ bản ghi dưới đây là dữ liệu mẫu phục vụ trải nghiệm tìm kiếm, lọc và tạo yêu cầu báo giá. Không đại diện cho doanh nghiệp đã xác thực hay báo giá thương mại thực tế.',
    tabProducts: 'Sản phẩm',
    tabBusinesses: 'Doanh nghiệp và dịch vụ',
    searchPlaceholder: 'Tìm theo tên, mã, khu vực hoặc ngành nghề...',
    allSectors: 'Tất cả ngành hàng',
    allChannels: 'Tất cả kênh giao dịch',
    allCorridors: 'Tất cả hành lang',
    corridorVn: 'Nội địa Việt Nam',
    corridorKr: 'Việt Nam – Hàn Quốc',
    corridorJp: 'Việt Nam – Nhật Bản',
    corridorCn: 'Việt Nam – Trung Quốc',
    moqLabel: 'Tối thiểu',
    leadLabel: 'Giao hàng',
    daysUnit: 'ngày',
    warrantyLabel: 'Bảo hành',
    monthsUnit: 'tháng',
    noWarranty: 'Không áp dụng',
    slaLabel: 'Phản hồi',
    hoursUnit: 'giờ',
    unverifiedLabel: 'Dữ liệu mẫu chưa xác thực',
    rfqBtn: 'Gửi yêu cầu báo giá',
    rfqToast: 'Đã chuyển tới biểu mẫu yêu cầu báo giá (chế độ trải nghiệm)',
    emptyState: 'Không có bản ghi phù hợp với bộ lọc hiện tại.',
    countProducts: (n) => `${n} sản phẩm mẫu`,
    countBusinesses: (n) => `${n} doanh nghiệp mẫu`,
    showMore: 'Xem tất cả',
    showLess: 'Thu gọn',
  },
  en: {
    eyebrow: 'V14.0 Expanded Dataset · Demo records',
    titleProducts: 'Expanded B2B product catalog',
    titleBusinesses: 'Expanded businesses & service providers',
    titleBoth: 'Expanded products & service providers',
    demoNote: 'All records below are synthetic demo entries for browsing, filtering, and sample quote requests. They do not represent verified companies or live commercial pricing.',
    tabProducts: 'Products',
    tabBusinesses: 'Businesses & services',
    searchPlaceholder: 'Search by name, code, city, or sector...',
    allSectors: 'All sectors',
    allChannels: 'All channels',
    allCorridors: 'All corridors',
    corridorVn: 'Domestic Vietnam',
    corridorKr: 'Vietnam – Korea',
    corridorJp: 'Vietnam – Japan',
    corridorCn: 'Vietnam – China',
    moqLabel: 'Minimum',
    leadLabel: 'Lead time',
    daysUnit: 'days',
    warrantyLabel: 'Warranty',
    monthsUnit: 'months',
    noWarranty: 'N/A',
    slaLabel: 'Response',
    hoursUnit: 'hrs',
    unverifiedLabel: 'Unverified demo record',
    rfqBtn: 'Request quote',
    rfqToast: 'Opened sample quote request form (demo mode)',
    emptyState: 'No records match the current filters.',
    countProducts: (n) => `${n} demo products`,
    countBusinesses: (n) => `${n} demo businesses`,
    showMore: 'Show all',
    showLess: 'Collapse',
  },
  zh: {
    eyebrow: '14.0 扩展数据 · 体验记录',
    titleProducts: '扩展企业产品目录',
    titleBusinesses: '扩展企业与服务商名录',
    titleBoth: '扩展产品与服务商总览',
    demoNote: '以下全部记录均为体验演示数据，仅用于检索、筛选与模拟询价，不代表已核验企业或真实商业报价。',
    tabProducts: '产品目录',
    tabBusinesses: '企业与服务',
    searchPlaceholder: '按名称、编号、城市或行业搜索...',
    allSectors: '全部行业',
    allChannels: '全部交易渠道',
    allCorridors: '全部通道',
    corridorVn: '越南境内',
    corridorKr: '越韩通道',
    corridorJp: '越日通道',
    corridorCn: '越中通道',
    moqLabel: '起订量',
    leadLabel: '交期',
    daysUnit: '天',
    warrantyLabel: '质保',
    monthsUnit: '个月',
    noWarranty: '不适用',
    slaLabel: '响应',
    hoursUnit: '小时',
    unverifiedLabel: '未核验体验数据',
    rfqBtn: '发起询价',
    rfqToast: '已跳转至体验询价表单',
    emptyState: '没有符合当前筛选条件的记录。',
    countProducts: (n) => `${n} 款体验产品`,
    countBusinesses: (n) => `${n} 家体验企业`,
    showMore: '查看全部',
    showLess: '收起',
  },
  ja: {
    eyebrow: '14.0 拡張データ・体験レコード',
    titleProducts: '拡張法人製品カタログ',
    titleBusinesses: '拡張企業・サービス事業者一覧',
    titleBoth: '拡張製品・サービス事業者一覧',
    demoNote: '以下のデータはすべて検索・絞り込み・見積体験用のサンプルです。実在の確認済み企業や実際の取引価格を示すものではありません。',
    tabProducts: '製品',
    tabBusinesses: '企業・サービス',
    searchPlaceholder: '名称・コード・都市・業種で検索...',
    allSectors: 'すべての業種',
    allChannels: 'すべての取引形態',
    allCorridors: 'すべての地域回廊',
    corridorVn: 'ベトナム国内',
    corridorKr: 'ベトナム・韓国',
    corridorJp: 'ベトナム・日本',
    corridorCn: 'ベトナム・中国',
    moqLabel: '最小数量',
    leadLabel: '納期',
    daysUnit: '日',
    warrantyLabel: '保証',
    monthsUnit: 'か月',
    noWarranty: '対象外',
    slaLabel: '応答目安',
    hoursUnit: '時間',
    unverifiedLabel: '未確認サンプル',
    rfqBtn: '見積を依頼',
    rfqToast: '体験用の見積依頼フォームへ移動しました',
    emptyState: '条件に一致するデータがありません。',
    countProducts: (n) => `サンプル製品 ${n} 件`,
    countBusinesses: (n) => `サンプル企業 ${n} 社`,
    showMore: 'すべて表示',
    showLess: '折りたたむ',
  },
  ko: {
    eyebrow: '14.0 확장 데이터 · 체험 레코드',
    titleProducts: '확장 기업 제품 카탈로그',
    titleBusinesses: '확장 기업 및 서비스 공급사',
    titleBoth: '확장 제품 및 서비스 공급사',
    demoNote: '아래 모든 항목은 검색·필터·견적 요청 체험을 위한 샘플 데이터이며, 실제 인증 기업이나 확정 거래 가격이 아닙니다.',
    tabProducts: '제품',
    tabBusinesses: '기업 및 서비스',
    searchPlaceholder: '이름, 코드, 지역 또는 업종 검색...',
    allSectors: '전체 업종',
    allChannels: '전체 채널',
    allCorridors: '전체 회랑',
    corridorVn: '베트남 내수',
    corridorKr: '베트남–한국',
    corridorJp: '베트남–일본',
    corridorCn: '베트남–중국',
    moqLabel: '최소 수량',
    leadLabel: '납기',
    daysUnit: '일',
    warrantyLabel: '보증',
    monthsUnit: '개월',
    noWarranty: '미적용',
    slaLabel: '응답',
    hoursUnit: '시간',
    unverifiedLabel: '미인증 샘플',
    rfqBtn: '견적 요청',
    rfqToast: '체험용 견적 요청 양식으로 이동했습니다',
    emptyState: '조건에 맞는 항목이 없습니다.',
    countProducts: (n) => `샘플 제품 ${n}건`,
    countBusinesses: (n) => `샘플 기업 ${n}곳`,
    showMore: '전체 보기',
    showLess: '접기',
  },
};

export function V14ExpandedCatalogSection({ mode, defaultChannel }: Props) {
  const { locale, navigate, toast } = useApp();
  const c = COPY[locale] ?? COPY.vi;

  const [tab, setTab] = useState<'products' | 'businesses'>(mode === 'businesses' ? 'businesses' : 'products');
  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<'all' | V14SectorKey>('all');
  const [channelFilter, setChannelFilter] = useState<'all' | V14Channel>(defaultChannel ?? 'all');
  const [corridorFilter, setCorridorFilter] = useState<'all' | 'domestic_vn' | 'vn_kr' | 'vn_jp' | 'vn_cn'>('all');
  const [expanded, setExpanded] = useState(false);

  const sectorKeys = useMemo(() => Object.keys(V14_SECTOR_LABELS) as V14SectorKey[], []);
  const channelKeys = useMemo(() => Object.keys(V14_CHANNEL_LABELS) as V14Channel[], []);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return V14_EXPANDED_PRODUCTS.filter((p) => {
      if (sectorFilter !== 'all' && p.sector !== sectorFilter) return false;
      if (channelFilter !== 'all' && p.channel !== channelFilter) return false;
      if (!q) return true;
      return (
        getLocalizedText5(p.name, locale).toLowerCase().includes(q) ||
        getLocalizedText5(p.summary, locale).toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        getLocalizedText5(V14_SECTOR_LABELS[p.sector], locale).toLowerCase().includes(q)
      );
    });
  }, [query, sectorFilter, channelFilter, locale]);

  const filteredBusinesses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return V14_EXPANDED_BUSINESSES.filter((b) => {
      if (sectorFilter !== 'all' && b.sector !== sectorFilter) return false;
      if (corridorFilter !== 'all' && b.corridor !== corridorFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        getLocalizedText5(b.tagline, locale).toLowerCase().includes(q) ||
        getLocalizedText5(b.primaryService, locale).toLowerCase().includes(q) ||
        getLocalizedText5(V14_SECTOR_LABELS[b.sector], locale).toLowerCase().includes(q)
      );
    });
  }, [query, sectorFilter, corridorFilter, locale]);

  const activeTab = mode === 'both' ? tab : mode;
  const visibleProducts = expanded ? filteredProducts : filteredProducts.slice(0, 12);
  const visibleBusinesses = expanded ? filteredBusinesses : filteredBusinesses.slice(0, 12);

  const heading =
    mode === 'products' ? c.titleProducts : mode === 'businesses' ? c.titleBusinesses : c.titleBoth;

  return (
    <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5 mt-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E4E7EC] pb-4">
        <div className="space-y-1 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">{c.eyebrow}</p>
          <h2 className="text-xl font-bold text-[#101828]">{heading}</h2>
          <p className="text-xs text-[#475467] flex items-start gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[#B54708] shrink-0 mt-0.5" />
            <span>{c.demoNote}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-[#475467] tabular-nums">
            {activeTab === 'products'
              ? c.countProducts(filteredProducts.length)
              : c.countBusinesses(filteredBusinesses.length)}
          </span>
          {mode === 'both' && (
            <div className="flex gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
              <button
                type="button"
                onClick={() => {
                  setTab('products');
                  setExpanded(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer inline-flex items-center gap-1.5 ${
                  tab === 'products' ? 'bg-white text-[#101828]' : 'text-[#667085]'
                }`}
              >
                <Package className="w-3.5 h-3.5" /> {c.tabProducts}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('businesses');
                  setExpanded(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer inline-flex items-center gap-1.5 ${
                  tab === 'businesses' ? 'bg-white text-[#101828]' : 'text-[#667085]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" /> {c.tabBusinesses}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="relative sm:col-span-2">
          <Search className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            className="w-full h-9 pl-9 pr-3 border border-[#D0D5DD] rounded-md text-xs focus:outline-none focus:border-[#155EEF]"
          />
        </div>

        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value as 'all' | V14SectorKey)}
          className="h-9 px-3 border border-[#D0D5DD] rounded-md text-xs bg-white focus:outline-none focus:border-[#155EEF]"
        >
          <option value="all">{c.allSectors}</option>
          {sectorKeys.map((k) => (
            <option key={k} value={k}>
              {getLocalizedText5(V14_SECTOR_LABELS[k], locale)}
            </option>
          ))}
        </select>

        {activeTab === 'products' ? (
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value as 'all' | V14Channel)}
            className="h-9 px-3 border border-[#D0D5DD] rounded-md text-xs bg-white focus:outline-none focus:border-[#155EEF]"
          >
            <option value="all">{c.allChannels}</option>
            {channelKeys.map((ch) => (
              <option key={ch} value={ch}>
                {getLocalizedText5(V14_CHANNEL_LABELS[ch], locale)}
              </option>
            ))}
          </select>
        ) : (
          <select
            value={corridorFilter}
            onChange={(e) =>
              setCorridorFilter(e.target.value as 'all' | 'domestic_vn' | 'vn_kr' | 'vn_jp' | 'vn_cn')
            }
            className="h-9 px-3 border border-[#D0D5DD] rounded-md text-xs bg-white focus:outline-none focus:border-[#155EEF]"
          >
            <option value="all">{c.allCorridors}</option>
            <option value="domestic_vn">{c.corridorVn}</option>
            <option value="vn_kr">{c.corridorKr}</option>
            <option value="vn_jp">{c.corridorJp}</option>
            <option value="vn_cn">{c.corridorCn}</option>
          </select>
        )}
      </div>

      {/* Content */}
      {activeTab === 'products' ? (
        visibleProducts.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#667085]">{c.emptyState}</p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {visibleProducts.map((p) => (
                <article
                  key={p.id}
                  className="border border-[#E4E7EC] rounded-lg p-4 flex flex-col justify-between gap-3 bg-[#FCFDFF] hover:border-[#155EEF] transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#667085]">
                      <span className="font-mono">{p.sku}</span>
                      <span className="font-semibold text-[#155EEF]">
                        {getLocalizedText5(V14_CHANNEL_LABELS[p.channel], locale)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#101828] leading-snug">
                      {getLocalizedText5(p.name, locale)}
                    </h3>
                    <p className="text-[#475467] leading-relaxed">
                      {getLocalizedText5(p.summary, locale)}
                    </p>
                    <p className="text-[11px] text-[#667085] flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>
                        {p.region} · {getLocalizedText5(V14_SECTOR_LABELS[p.sector], locale)}
                      </span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E4E7EC] space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-base font-bold font-mono tabular-nums text-[#101828]">
                        {formatVND(p.unitPriceVnd)}
                      </span>
                      <span className="text-[11px] text-[#667085]">
                        / {getLocalizedText5(p.unit, locale)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] text-[#475467]">
                      <span>
                        {c.moqLabel}: <strong className="tabular-nums">{p.moq}</strong>
                      </span>
                      <span>
                        {c.leadLabel}: <strong className="tabular-nums">{p.leadTimeDays} {c.daysUnit}</strong>
                      </span>
                      <span className="truncate">
                        {c.warrantyLabel}:{' '}
                        <strong>
                          {p.warrantyMonths > 0 ? `${p.warrantyMonths} ${c.monthsUnit}` : c.noWarranty}
                        </strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        toast(c.rfqToast, 'info');
                        navigate('/rfq');
                      }}
                      className="w-full h-8 text-xs font-semibold border border-[#155EEF] text-[#155EEF] rounded hover:bg-[#EFF8FF] cursor-pointer"
                    >
                      {c.rfqBtn}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {filteredProducts.length > 12 && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="h-9 px-5 text-xs font-semibold border border-[#D0D5DD] rounded-md text-[#101828] hover:border-[#155EEF] cursor-pointer"
                >
                  {expanded ? c.showLess : `${c.showMore} (${filteredProducts.length})`}
                </button>
              </div>
            )}
          </>
        )
      ) : visibleBusinesses.length === 0 ? (
        <p className="py-10 text-center text-xs text-[#667085]">{c.emptyState}</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {visibleBusinesses.map((b) => (
              <article
                key={b.id}
                className="border border-[#E4E7EC] rounded-lg p-4 flex flex-col justify-between gap-3 bg-[#FCFDFF] hover:border-[#155EEF] transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#667085]">
                    <span className="font-mono">{b.code}</span>
                    <span className="font-semibold text-[#B54708]">{c.unverifiedLabel}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#101828] leading-snug">{b.name}</h3>
                  <p className="text-[11px] font-medium text-[#155EEF]">
                    {getLocalizedText5(V14_BUSINESS_TYPE_LABELS[b.businessType], locale)} ·{' '}
                    {getLocalizedText5(V14_SECTOR_LABELS[b.sector], locale)}
                  </p>
                  <p className="text-[#475467] leading-relaxed">
                    {getLocalizedText5(b.tagline, locale)}
                  </p>
                  <p className="text-[#344054] text-[11px]">
                    {getLocalizedText5(b.primaryService, locale)}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E4E7EC] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#667085]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" /> {b.city} ({b.country})
                    </span>
                    <span className="tabular-nums">
                      {c.slaLabel}: <strong>{b.slaHours} {c.hoursUnit}</strong>
                    </span>
                  </div>
                  <p className="text-[11px] text-[#475467]">
                    {getLocalizedText5(b.pricingNote, locale)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      toast(c.rfqToast, 'info');
                      navigate('/rfq');
                    }}
                    className="w-full h-8 text-xs font-semibold bg-[#101828] text-white rounded hover:bg-[#1D2939] cursor-pointer"
                  >
                    {c.rfqBtn}
                  </button>
                </div>
              </article>
            ))}
          </div>
          {filteredBusinesses.length > 12 && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="h-9 px-5 text-xs font-semibold border border-[#D0D5DD] rounded-md text-[#101828] hover:border-[#155EEF] cursor-pointer"
              >
                {expanded ? c.showLess : `${c.showMore} (${filteredBusinesses.length})`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

import { lazy, Suspense, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, FileText, MapPin, Plus, Presentation, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import type { TradeLifecycleStatus, TradeOpportunityType } from '../data/ecosystemTypes';

const BizboxMap = lazy(() =>
  import('../components/BizboxMap').then((m) => ({ default: m.BizboxMap }))
);

const OPPORTUNITY_TYPE_LABELS: Record<TradeOpportunityType, string> = {
  buying_lead: 'Buying Lead (Cần mua)',
  selling_lead: 'Selling Lead (Chào bán)',
  supplier_search: 'Tìm nhà cung cấp',
  distributor_recruitment: 'Tuyển nhà phân phối',
  dealer_recruitment: 'Tuyển đại lý',
  oem: 'Gia công OEM',
  odm: 'Thiết kế ODM',
  private_label: 'Nhãn hàng riêng',
  import: 'Nhập khẩu',
  export: 'Xuất khẩu',
  partnership: 'Hợp tác chiến lược',
  private_tender: 'Mời thầu kín',
  rfq: 'Yêu cầu báo giá',
  project_cooperation: 'Hợp tác dự án',
  recurring_supply: 'Cung ứng định kỳ',
  logistics_cooperation: 'Hợp tác hậu cần & vận chuyển',
  stock_clearance: 'Thanh lý tồn kho doanh nghiệp',
};

const LIFECYCLE_STAGES: TradeLifecycleStatus[] = [
  'draft',
  'published',
  'responses',
  'shortlist',
  'negotiation',
  'agreement',
  'closed',
];

export function TradeEventsView({ initialTab = 'trade' }: { initialTab?: 'trade' | 'events' | 'exhibitions' }) {
  const { navigate, toast } = useApp();
  const {
    companies,
    opportunities,
    events,
    exhibitions,
    registeredEventIds,
    addOpportunity,
    applyOpportunity,
    advanceOpportunityStatus,
    registerEvent,
  } = useEcosystem();

  const [tab, setTab] = useState<'trade' | 'events' | 'exhibitions'>(initialTab);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [createOpen, setCreateOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<TradeOpportunityType>('supplier_search');
  const [newCompanyId, setNewCompanyId] = useState(companies[0]?.id || '');
  const [newBudget, setNewBudget] = useState('');
  const [newLocation, setNewLocation] = useState('TP. Hồ Chí Minh');
  const [newSummary, setNewSummary] = useState('');

  const filteredOpps = useMemo(
    () => (typeFilter === 'all' ? opportunities : opportunities.filter((o) => o.type === typeFilter)),
    [opportunities, typeFilter]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) {
      toast('Vui lòng nhập tiêu đề và mô tả ngắn cho cơ hội giao thương.', 'warning');
      return;
    }
    const created = addOpportunity({
      title: newTitle,
      type: newType,
      companyId: newCompanyId,
      budgetOrVolumeNote: newBudget || 'Thỏa thuận theo báo giá',
      location: newLocation,
      deadline: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
      summary: newSummary,
      requirements: ['Hóa đơn VAT', 'Năng lực giao hàng đúng tiến độ'],
    });
    toast(`Đã đăng cơ hội giao thương "${created.title}" (DEMO).`, 'success');
    setNewTitle('');
    setNewBudget('');
    setNewSummary('');
    setCreateOpen(false);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX Trade Center · V7.0</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Trung tâm Giao thương, Sự kiện & Triển lãm số</h1>
          <p className="text-sm text-[#475467]">
            Hỗ trợ 17 loại cơ hội giao thương với vòng đời 7 bước, sự kiện kết nối trên bản đồ OpenStreetMap và gian hàng triển lãm liên kết trực tiếp hồ sơ doanh nghiệp gốc.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="h-10 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Đăng cơ hội mới
          </button>
          <button
            type="button"
            onClick={() => navigate('/rfq')}
            className="h-10 px-4 bg-white border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded-md cursor-pointer"
          >
            Chuyển sang RFQ
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {[
          { id: 'trade', label: `Cơ hội giao thương (${opportunities.length})` },
          { id: 'events', label: `Sự kiện & Hội thảo (${events.length})` },
          { id: 'exhibitions', label: `Triển lãm số (${exhibitions.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              tab === t.id ? 'bg-[#101828] text-white' : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'trade' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E4E7EC] rounded-lg p-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#101828]">Lọc 17 loại cơ hội:</span>
              <select
                aria-label="Lọc loại cơ hội giao thương"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-9 px-3 border border-[#D0D5DD] rounded-md bg-white text-xs"
              >
                <option value="all">Tất cả ({opportunities.length})</option>
                {Object.entries(OPPORTUNITY_TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-[#667085]">
              Vòng đời: draft → published → responses → shortlist → negotiation → agreement → closed
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOpps.map((opp) => {
              const stageIdx = LIFECYCLE_STAGES.indexOf(opp.status);
              const nextStage = LIFECYCLE_STAGES[Math.min(LIFECYCLE_STAGES.length - 1, stageIdx + 1)];
              return (
                <article key={opp.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#EFF8FF] text-[#175CD3] border border-[#B2DDFF] rounded">
                      {OPPORTUNITY_TYPE_LABELS[opp.type]}
                    </span>
                    <span className="text-[11px] font-mono text-[#667085]">{opp.status}</span>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#101828]">{opp.title}</h2>
                    <p className="text-xs text-[#667085] mt-0.5">
                      {opp.companyName} · {opp.location} · Hạn: {opp.deadline}
                    </p>
                  </div>
                  <p className="text-xs text-[#475467] flex-1">{opp.summary}</p>
                  <div className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-xs space-y-1">
                    <p><strong>Quy mô / Ngân sách:</strong> {opp.budgetOrVolumeNote}</p>
                    <p><strong>Phản hồi đã nhận:</strong> <span className="font-mono">{opp.responseCount}</span> · Bảo vệ liên hệ: {opp.contactProtected ? 'Bật' : 'Tắt'}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        applyOpportunity(opp.id);
                        toast(`Đã gửi phản hồi quan tâm cho "${opp.title}" (DEMO).`, 'success');
                      }}
                      className="flex-1 h-8 px-3 bg-[#155EEF] text-white text-xs font-semibold rounded hover:bg-[#104BC4] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Phản hồi
                    </button>
                    {opp.status !== 'closed' && (
                      <button
                        type="button"
                        onClick={() => {
                          advanceOpportunityStatus(opp.id, nextStage);
                          toast(`Cập nhật trạng thái cơ hội → ${nextStage}`, 'info');
                        }}
                        className="h-8 px-2.5 border border-[#D0D5DD] text-[#101828] text-[11px] font-medium rounded hover:border-[#155EEF] cursor-pointer"
                      >
                        → {nextStage}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate('/rfq')}
                      className="h-8 px-2.5 border border-[#D0D5DD] text-[#475467] text-[11px] font-medium rounded inline-flex items-center gap-1 cursor-pointer"
                      title="Chuyển thành RFQ"
                    >
                      <FileText className="w-3 h-3" />
                      RFQ
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {events.map((evt) => {
              const registered = registeredEventIds.includes(evt.id);
              return (
                <article key={evt.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-[#FF7500] uppercase">
                        Sự kiện DEMO · {evt.kind}
                      </span>
                      <h2 className="text-lg font-bold text-[#101828] mt-0.5">{evt.title}</h2>
                    </div>
                    <span className="text-xs font-mono text-[#475467]">
                      {evt.registeredCount}/{evt.capacity}
                    </span>
                  </div>
                  <p className="text-xs text-[#475467]">{evt.summary}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-[#344054]">
                    <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#155EEF]" /> {evt.date} · {evt.timeRange}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#155EEF]" /> {evt.location}</span>
                  </div>
                  <div className="pt-2 border-t border-[#E4E7EC] flex items-center justify-between gap-3">
                    <span className="text-[11px] text-[#667085]">Đơn vị tổ chức: {evt.organizer}</span>
                    <button
                      type="button"
                      onClick={() => {
                        registerEvent(evt.id);
                        toast(registered ? 'Đã hủy đăng ký sự kiện DEMO' : `Đã đăng ký tham dự "${evt.title}" (DEMO)`, 'success');
                      }}
                      className={`h-9 px-4 text-xs font-semibold rounded-md cursor-pointer inline-flex items-center gap-1.5 ${
                        registered ? 'bg-[#067647] text-white' : 'bg-[#155EEF] text-white hover:bg-[#104BC4]'
                      }`}
                    >
                      {registered && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {registered ? 'Đã đăng ký' : 'Đăng ký tham dự'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3 h-fit">
            <h3 className="text-sm font-bold text-[#101828]">Địa điểm sự kiện trên bản đồ</h3>
            <Suspense fallback={<div className="h-[360px] bg-[#F5F7FA] rounded animate-pulse" />}>
              <BizboxMap
                markers={events.map((e) => ({
                  id: e.id,
                  title: e.title,
                  subtitle: `${e.date} · ${e.location}`,
                  badgeText: 'EV',
                  category: 'instant',
                  coord: e.coord,
                  isDemoCoord: e.isDemoEvent,
                }))}
                heightClass="h-[360px]"
              />
            </Suspense>
          </div>
        </div>
      )}

      {tab === 'exhibitions' && (
        <div className="space-y-6">
          {exhibitions.map((exh) => (
            <div key={exh.id} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E7EC] pb-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#155EEF]">
                    <Presentation className="w-4 h-4" /> Triển lãm số (DEMO) · {exh.period}
                  </span>
                  <h2 className="text-xl font-bold text-[#101828] mt-1">{exh.title}</h2>
                  <p className="text-sm text-[#475467] mt-1">{exh.summary}</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {exh.booths.map((booth) => {
                  const co = companies.find((c) => c.id === booth.companyId);
                  if (!co) return null;
                  return (
                    <div key={booth.boothCode} className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#FF7500]">Booth {booth.boothCode}</span>
                        <span className="text-[10px] text-[#667085]">{co.city}</span>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#101828]">{co.tradingName}</h3>
                        <p className="text-xs text-[#475467] mt-1">{booth.highlight}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/company/${co.slug}`)}
                        className="mt-auto h-8 px-3 bg-[#101828] text-white text-xs font-medium rounded cursor-pointer"
                      >
                        Tham quan Showroom →
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Opportunity Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#101828]/50" onClick={() => setCreateOpen(false)} />
          <form onSubmit={handleCreate} className="relative z-10 w-full max-w-lg bg-white border border-[#E4E7EC] rounded-lg shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#101828]">Đăng cơ hội giao thương mới (DEMO)</h2>
              <button type="button" onClick={() => setCreateOpen(false)} className="text-[#667085] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-semibold">Tiêu đề *</span>
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="VD: Tìm nhà cung cấp bao bì carton cho xuất khẩu" className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
            </label>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold">Loại cơ hội</span>
                <select value={newType} onChange={(e) => setNewType(e.target.value as TradeOpportunityType)} className="w-full h-10 px-2 border border-[#D0D5DD] rounded-md bg-white">
                  {Object.entries(OPPORTUNITY_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Doanh nghiệp đăng</span>
                <select value={newCompanyId} onChange={(e) => setNewCompanyId(e.target.value)} className="w-full h-10 px-2 border border-[#D0D5DD] rounded-md bg-white">
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.tradingName}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold">Ngân sách / Số lượng</span>
                <input value={newBudget} onChange={(e) => setNewBudget(e.target.value)} placeholder="VD: 100–200 triệu đ" className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Địa điểm</span>
                <input value={newLocation} onChange={(e) => setNewLocation(e.target.value)} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md" />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-semibold">Mô tả chi tiết *</span>
              <textarea rows={3} value={newSummary} onChange={(e) => setNewSummary(e.target.value)} className="w-full p-3 border border-[#D0D5DD] rounded-md" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="h-9 px-4 border border-[#D0D5DD] rounded text-xs cursor-pointer">Hủy</button>
              <button type="submit" className="h-9 px-4 bg-[#155EEF] text-white rounded text-xs font-semibold cursor-pointer">Đăng cơ hội</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

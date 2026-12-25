import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  HeartHandshake,
  Leaf,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import { CAMPAIGN_TEMPLATES_30, COMMUNITY_CALENDAR_2027, CONTRIBUTION_TYPES } from '../data/bizbox360Seed';
import { generateCsrReportCsv } from '../lib/bizbox360Engine';
import type { ContributionStatus } from '../data/bizbox360Types';

const BizboxMap = lazy(() =>
  import('../components/BizboxMap').then((m) => ({ default: m.BizboxMap }))
);

export type CommunityTab = 'overview' | 'campaigns' | 'templates' | 'volunteer' | 'contributions' | 'passport' | 'calendar' | 'reports';

export function CommunityImpactView({ initialTab = 'overview' }: { initialTab?: CommunityTab }) {
  const { navigate, toast, activeOrg } = useApp();
  const {
    campaigns,
    volunteerShifts,
    contributions,
    achievements,
    createCampaignFromTemplate,
    registerVolunteerShift,
    confirmVolunteerHours,
    addContribution,
    advanceContributionStatus,
  } = useBizbox360();

  const [tab, setTab] = useState<CommunityTab>(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Contribution quick pledge form
  const [conCode, setConCode] = useState('CON05');
  const [conCampaignId, setConCampaignId] = useState(campaigns[0]?.id || '');
  const [conName, setConName] = useState(activeOrg.name);
  const [conDesc, setConDesc] = useState('');
  const [conQty, setConQty] = useState('5 bộ bàn ghế');
  const [conEvidence, setConEvidence] = useState('BIEN-BAN-DEMO');

  const totalHoursConfirmed = volunteerShifts.reduce(
    (s, sh) => s + sh.assignedVolunteers.reduce((a, v) => a + v.confirmedHours, 0),
    0
  );

  const handleExportCsv = () => {
    const csv = generateCsrReportCsv(contributions, totalHoursConfirmed, campaigns.length);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bizbox-csr-voluntary-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Đã xuất báo cáo CSR nội bộ (CSV UTF-8) — không phải chứng nhận ESG kiểm toán.', 'success');
  };

  const handleAddContribution = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addContribution({
      code: conCode,
      campaignId: conCampaignId,
      contributorType: 'company',
      contributorId: activeOrg.id,
      contributorName: conName || activeOrg.name,
      description: conDesc,
      quantityLabel: conQty,
      estimatedValueVnd: 0,
      isInKind: conCode !== 'CON01',
      evidenceRef: conEvidence,
    });
    if (!res.ok) {
      toast(res.error || 'Không thể ghi nhận đóng góp', 'warning');
      return;
    }
    toast(`Đã ghi nhận cam kết đóng góp ${res.contribution?.code} (đã đồng bộ sang Interlink Engine).`, 'success');
    setConDesc('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-semibold text-[#067647] uppercase tracking-wide">BIZBOX Tác động cộng đồng · Doanh nghiệp · Con người · Xã hội</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Tác động cộng đồng, tình nguyện, đóng góp & hộ chiếu tác động</h1>
          <p className="text-sm text-[#475467]">
            Gồm 30 mẫu chiến dịch (IMP01–IMP30), 15 loại đóng góp (CON01–CON15) và báo cáo trách nhiệm xã hội tự nguyện. Hoạt động gây quỹ bên ngoài hiện <strong>đã khóa</strong> trong chế độ trải nghiệm.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="h-10 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Xuất báo cáo CSR (CSV)
        </button>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {[
          { id: 'overview', label: 'Tổng quan & Bản đồ' },
          { id: 'campaigns', label: `Chiến dịch (${campaigns.length})` },
          { id: 'templates', label: '30 Mẫu (IMP01–30)' },
          { id: 'volunteer', label: 'Tình nguyện' },
          { id: 'contributions', label: `Đóng góp CON01–15 (${contributions.length})` },
          { id: 'passport', label: 'Impact Passport' },
          { id: 'calendar', label: 'Lịch 2027' },
          { id: 'reports', label: 'Báo cáo CSR' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as CommunityTab)}
            className={`px-3 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              tab === item.id ? 'bg-[#067647] text-white' : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              { label: 'Chiến dịch đang mở/lên lịch', value: String(campaigns.length), note: 'Gắn kết Unified Event Engine' },
              { label: 'Giờ tình nguyện xác nhận', value: `${totalHoursConfirmed}h`, note: 'Dữ liệu DEMO' },
              { label: 'Đóng góp đã ghi nhận', value: String(contributions.length), note: 'Chống ghi trùng tự động' },
              { label: 'Gây quỹ bên ngoài', value: 'Đang tắt', note: 'LIVE_DONATIONS = false' },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
                <p className="text-[#667085]">{k.label}</p>
                <p className="text-2xl font-bold font-mono text-[#101828] mt-1">{k.value}</p>
                <p className="text-[11px] text-[#667085] mt-1">{k.note}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2">
              <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#067647]" /> Bản đồ Cộng đồng (OpenStreetMap · Tọa độ DEMO)
              </h2>
              <Suspense fallback={<div className="h-[340px] bg-[#F5F7FA] rounded animate-pulse" />}>
                <BizboxMap
                  markers={campaigns.map((c) => ({
                    id: c.id,
                    title: c.title,
                    subtitle: `${c.templateCode} · ${c.city}`,
                    badgeText: c.templateCode,
                    category: 'service',
                    coord: c.coord,
                    isDemoCoord: true,
                  }))}
                  heightClass="h-[340px]"
                />
              </Suspense>
            </div>
            <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-[#FF7500]" /> Chợ Nhu cầu Nguồn lực (Resource Needs)
              </h2>
              {campaigns.map((c) => (
                <div key={c.id} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-1.5">
                  <p className="font-bold text-[#101828]">{c.title}</p>
                  <ul className="list-disc pl-4 text-[#475467]">
                    {c.resourceNeeds.map((n) => <li key={n}>{n}</li>)}
                  </ul>
                  <button type="button" onClick={() => { setConCampaignId(c.id); setTab('contributions'); }} className="text-[#155EEF] font-semibold hover:underline cursor-pointer">
                    Cam kết hỗ trợ →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'campaigns' && (
        <div className="grid md:grid-cols-2 gap-5">
          {campaigns.map((c) => (
            <article key={c.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 bg-[#ECFDF3] border border-[#ABEFC6] text-[#067647] font-mono font-bold rounded">{c.templateCode}</span>
                <span className="font-mono text-[#667085]">{c.status}</span>
              </div>
              <h2 className="text-lg font-bold text-[#101828]">{c.title}</h2>
              <p className="text-[#475467]">{c.goalSummary}</p>
              <p className="text-[11px] text-[#B54708] bg-[#FFF4E5] border border-[#FDB022] p-2 rounded">{c.safetyAndAuthNote}</p>
              <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-[#E4E7EC]">
                <span className="text-[#667085]">{c.city} · {c.startDate}</span>
                <button type="button" onClick={() => navigate('/interlink')} className="text-[#155EEF] font-semibold hover:underline cursor-pointer">Xem liên kết Interlink →</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CAMPAIGN_TEMPLATES_30.map((tpl) => (
            <div key={tpl.code} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#067647]">{tpl.code}</span>
                <span className="text-[11px] text-[#667085]">{tpl.theme}</span>
              </div>
              <h3 className="text-sm font-bold text-[#101828]">{tpl.nameVi}</h3>
              <p className="text-[#475467] flex-1">{tpl.summary}</p>
              <button
                type="button"
                onClick={() => {
                  const created = createCampaignFromTemplate({
                    templateCode: tpl.code,
                    title: `${tpl.nameVi} — Phiên DEMO`,
                    city: 'TP. Hồ Chí Minh',
                    startDate: '2027-05-15',
                    organizer: 'CLB Doanh nghiệp DEMO',
                    goalSummary: tpl.summary,
                    resourceNeeds: ['Tình nguyện viên điều phối', 'Hỗ trợ nước uống'],
                  });
                  toast(`Đã khởi tạo chiến dịch từ mẫu ${created.templateCode}.`, 'success');
                  setTab('campaigns');
                }}
                className="mt-2 h-8 border border-[#D0D5DD] rounded font-semibold hover:border-[#067647] hover:text-[#067647] cursor-pointer"
              >
                Tạo từ mẫu {tpl.code}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'volunteer' && (
        <div className="grid md:grid-cols-2 gap-5">
          {volunteerShifts.map((sh) => (
            <div key={sh.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#067647] inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Ca trực tình nguyện</span>
                <span className="font-mono text-[#667085]">{sh.assignedVolunteers.length}/{sh.requiredVolunteers}</span>
              </div>
              <h2 className="text-base font-bold text-[#101828]">{sh.title}</h2>
              <p className="text-[#667085]">{sh.date} · {sh.timeRange} · Điều phối: {sh.coordinator}</p>
              <div className="space-y-1.5">
                {sh.assignedVolunteers.map((v) => (
                  <div key={v.memberId} className="p-2.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded flex items-center justify-between gap-2">
                    <span><strong>{v.name}</strong> · {v.status} ({v.confirmedHours}h)</span>
                    {v.status !== 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => {
                          confirmVolunteerHours(sh.id, v.memberId, 2);
                          toast(`Đã xác nhận 2h tình nguyện cho ${v.name} (đã cộng điểm ghi nhận DEMO).`, 'success');
                        }}
                        className="h-7 px-2.5 bg-[#067647] text-white rounded text-[11px] cursor-pointer"
                      >
                        Xác nhận 2h
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = registerVolunteerShift(sh.id, 'mem-hang', 'Trần Thu Hằng', 'co-anphat');
                  toast(res.ok ? 'Đã đăng ký ca tình nguyện tự nguyện.' : res.error || 'Đã đăng ký', res.ok ? 'success' : 'warning');
                }}
                className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer"
              >
                Đăng ký ca trực (DEMO)
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'contributions' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddContribution} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
            <h2 className="text-base font-bold text-[#101828]">Cam kết đóng góp (CON01–CON15)</h2>
            <select value={conCode} onChange={(e) => setConCode(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
              {CONTRIBUTION_TYPES.map((ct) => <option key={ct.code} value={ct.code}>{ct.code} · {ct.nameVi}</option>)}
            </select>
            <select value={conCampaignId} onChange={(e) => setConCampaignId(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
              {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <input value={conName} onChange={(e) => setConName(e.target.value)} placeholder="Đơn vị đóng góp" className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
            <input value={conQty} onChange={(e) => setConQty(e.target.value)} placeholder="Số lượng / quy mô" className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
            <textarea rows={2} value={conDesc} onChange={(e) => setConDesc(e.target.value)} placeholder="Mô tả chi tiết đóng góp *" className="w-full p-2.5 border border-[#D0D5DD] rounded" />
            <input value={conEvidence} onChange={(e) => setConEvidence(e.target.value)} placeholder="Mã biên nhận / chứng cứ" className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
            <button type="submit" className="w-full h-10 bg-[#067647] text-white font-semibold rounded-md cursor-pointer">Ghi nhận đóng góp</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {contributions.map((c) => (
              <div key={c.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#067647]">{c.code} · {c.id}</span>
                  <span className="font-mono text-[#667085]">{c.status}</span>
                </div>
                <p className="text-sm font-bold text-[#101828]">{c.contributorName} → {c.campaignTitle}</p>
                <p className="text-[#475467]">{c.description} ({c.quantityLabel})</p>
                <p className="text-[11px] text-[#667085]">Chứng cứ: <span className="font-mono">{c.evidenceRef}</span> · Bên nhận xác nhận: {c.recipientConfirmed ? 'Có' : 'Chưa'}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(['delivered', 'verified', 'utilized'] as ContributionStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        advanceContributionStatus(c.id, st, st === 'verified');
                        toast(`Cập nhật ${c.id} → ${st}`, 'info');
                      }}
                      className={`h-7 px-2.5 rounded border text-[11px] cursor-pointer ${c.status === st ? 'bg-[#067647] text-white border-[#067647]' : 'bg-white border-[#D0D5DD]'}`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'passport' && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 text-xs">
            <div className="flex items-center gap-2 text-[#067647] font-bold">
              <Leaf className="w-4 h-4" /> Impact Passport — Không bao gồm dữ liệu y tế
            </div>
            <h2 className="text-xl font-bold text-[#101828]">ErgoViet Pro & Thành viên</h2>
            <p className="text-[#475467]">Tổng hợp chứng nhận cộng đồng, giờ tình nguyện đã xác nhận và các đóng góp không bị trùng lặp.</p>
            <div className="space-y-2">
              {achievements.map((a) => (
                <div key={a.id} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#101828]">{a.title}</p>
                    <p className="text-[11px] text-[#667085]">{a.ownerName} · {a.certificateCode}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-[#067647]" />
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#101828] flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-[#155EEF]" /> Nguyên tắc bảo mật Impact Passport</h3>
            <ul className="list-disc pl-4 text-[#475467] space-y-1.5">
              <li>Không hiển thị nhóm máu, hồ sơ khám sàng lọc hoặc dữ liệu bệnh lý.</li>
              <li>Không tiết lộ thông tin cá nhân của trẻ em hoặc người thụ hưởng yếu thế.</li>
              <li>Mỗi chứng nhận đều gắn mã bằng chứng và có thể chuyển chế độ công khai/riêng tư.</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'calendar' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMMUNITY_CALENDAR_2027.map((m) => (
            <div key={m.month} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#155EEF] inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {m.monthLabel}</span>
                <span className="font-mono text-[10px] text-[#667085]">{m.themeCode}</span>
              </div>
              <p className="text-sm font-bold text-[#101828]">{m.themeName}</p>
              <p className="text-[#475467]">{m.focus}</p>
              <p className="text-[10px] text-[#667085]">Đề xuất chủ đề (chưa phải sự kiện đã xác nhận)</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 text-xs">
          <h2 className="text-base font-bold text-[#101828]">Báo cáo CSR & Tác động Nội bộ (Tự nguyện · DEMO)</h2>
          <p className="text-[#475467]">
            Tài liệu xuất ra phục vụ theo dõi nội bộ doanh nghiệp — <strong>không thay thế báo cáo ESG đã được kiểm toán độc lập</strong> và không tuyên bố tuân thủ pháp lý chưa xác minh.
          </p>
          <button type="button" onClick={handleExportCsv} className="h-10 px-5 bg-[#101828] text-white font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer">
            <Download className="w-4 h-4" /> Tải CSV báo cáo tác động nội bộ
          </button>
        </div>
      )}
    </div>
  );
}

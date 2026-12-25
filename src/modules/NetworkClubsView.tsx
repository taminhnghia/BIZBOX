import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  Handshake,
  Lock,
  Plus,
  QrCode,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { calculateReferralSettlement, generateVCard } from '../lib/ecosystemEngine';
import { formatVND } from '../lib/tokens';
import type { CrmRecord, ReferralMode, ReferralStatus, ReferralType } from '../data/ecosystemTypes';

export type NetworkTab = 'cards' | 'clubs' | 'referrals' | 'meetings' | 'crm' | 'academy';

const REFERRAL_TYPES: { id: ReferralType; label: string }[] = [
  { id: 'customer', label: 'Khách hàng mới' },
  { id: 'supplier', label: 'Nhà cung cấp' },
  { id: 'distributor', label: 'Nhà phân phối' },
  { id: 'dealer', label: 'Đại lý' },
  { id: 'service', label: 'Dịch vụ doanh nghiệp' },
  { id: 'project', label: 'Dự án / Fit-out' },
  { id: 'property', label: 'Mặt bằng / Văn phòng' },
  { id: 'recruitment', label: 'Nhân sự' },
  { id: 'manufacturing', label: 'Gia công sản xuất' },
  { id: 'import_export', label: 'Xuất nhập khẩu' },
  { id: 'strategic_partnership', label: 'Hợp tác chiến lược' },
  { id: 'cross_industry', label: 'Chéo ngành' },
];

const ACADEMY_ARTICLES = [
  { title: 'Cách viết 60 giây giới thiệu doanh nghiệp rõ nhu cầu', readTime: '4 phút', summary: 'Tập trung vào chân dung khách hàng mục tiêu, vấn đề cụ thể và lời giới thiệu lý tưởng.' },
  { title: 'Nguyên tắc Consent trong Referral B2B', readTime: '3 phút', summary: 'Luôn xin phép bên được giới thiệu trước khi chia sẻ thông tin liên hệ để bảo vệ uy tín cả hai phía.' },
  { title: 'Phân biệt Relationship Referral và Commercial Referral', readTime: '5 phút', summary: 'Khi nào nên giữ giới thiệu ở chế độ quan hệ và khi nào cần thỏa thuận phí minh bạch một cấp.' },
];

export function NetworkClubsView({ initialTab = 'cards' }: { initialTab?: NetworkTab }) {
  const { navigate, toast } = useApp();
  const {
    companies,
    members,
    clubs,
    referrals,
    meetings,
    crmRecords,
    toggleClubJoin,
    toggleMemberPhonePrivacy,
    addReferral,
    advanceReferralStatus,
    updateReferralRefund,
    toggleMeetingCheckIn,
    updateMeetingNotes,
    addCrmRecord,
    updateCrmStage,
  } = useEcosystem();

  const [tab, setTab] = useState<NetworkTab>(initialTab);

  // Referral Form State
  const [refMode, setRefMode] = useState<ReferralMode>('commercial');
  const [refType, setRefType] = useState<ReferralType>('customer');
  const [fromMemberId, setFromMemberId] = useState(members[0]?.id || '');
  const [toCompanyId, setToCompanyId] = useState(companies[0]?.id || '');
  const [prospectLabel, setProspectLabel] = useState('');
  const [prospectIndustry, setProspectIndustry] = useState('Office & Workplace');
  const [refDesc, setRefDesc] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [estimatedValue, setEstimatedValue] = useState(80000000);
  const [ratePercent, setRatePercent] = useState(5);
  const [capVnd, setCapVnd] = useState(15000000);

  // CRM Quick Add State
  const [crmContact, setCrmContact] = useState('');
  const [crmCompany, setCrmCompany] = useState('');
  const [crmValue, setCrmValue] = useState(50000000);
  const [crmTask, setCrmTask] = useState('');

  const handleDownloadVCard = (memberId: string) => {
    const m = members.find((x) => x.id === memberId);
    if (!m) return;
    const co = companies.find((c) => c.id === m.primaryCompanyId);
    const vcf = generateVCard(m, co);
    const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${m.fullName.toLowerCase().replace(/\s+/g, '-')}.vcf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(`Đã tải danh thiếp số vCard của ${m.fullName}`, 'success');
  };

  const handleSubmitReferral = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addReferral({
      mode: refMode,
      type: refType,
      fromMemberId,
      toCompanyId,
      prospectLabel,
      prospectIndustry,
      description: refDesc || 'Giới thiệu cơ hội B2B qua mạng lưới BIZBOX DEMO.',
      consentConfirmed,
      consentNote: 'Người giới thiệu xác nhận đã nhận sự đồng ý trước khi gửi.',
      estimatedValueVnd: estimatedValue,
      compensation:
        refMode === 'commercial'
          ? {
              model: 'percentage',
              ratePercent,
              fixedFeeVnd: 0,
              capVnd,
              platformFeePercent: 10,
              refundAdjustmentVnd: 0,
            }
          : undefined,
    });
    if (!res.ok) {
      toast(res.error || 'Không thể gửi giới thiệu', 'warning');
      return;
    }
    toast(`Đã gửi giới thiệu ${res.referral?.id} (${refMode}).`, 'success');
    setProspectLabel('');
    setRefDesc('');
    setConsentConfirmed(false);
  };

  const handleAddCrm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crmContact.trim() || !crmCompany.trim()) return;
    addCrmRecord({
      contactName: crmContact,
      companyName: crmCompany,
      relationship: 'prospect',
      stage: 'new',
      estimatedValueVnd: crmValue,
      nextTask: crmTask || 'Gọi xác nhận nhu cầu',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      notes: 'Tạo trong CRM riêng tư DEMO.',
    });
    setCrmContact('');
    setCrmCompany('');
    setCrmTask('');
    toast('Đã thêm đầu mối vào CRM riêng tư (không chia sẻ ra cộng đồng).', 'success');
  };

  const performanceStats = useMemo(() => {
    const estimated = referrals.reduce((s, r) => s + r.estimatedValueVnd, 0);
    const confirmed = referrals.reduce((s, r) => s + r.confirmedValueVnd, 0);
    const wonCount = referrals.filter((r) => r.status === 'won').length;
    return { total: referrals.length, wonCount, estimated, confirmed };
  }, [referrals]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1.5">
        <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX Business Network · V7.0</p>
        <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Mạng lưới Doanh nhân, Danh thiếp số, CLB & Referral Engine</h1>
        <p className="text-sm text-[#475467]">
          Tách biệt rõ Relationship Referral và Commercial Referral một cấp (không đa cấp / không MLM). Dữ liệu CRM của từng doanh nghiệp luôn riêng tư.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {(
          [
            { id: 'cards', label: 'Danh thiếp số', icon: QrCode },
            { id: 'clubs', label: `CLB (${clubs.length})`, icon: Users },
            { id: 'referrals', label: `Referral Engine (${referrals.length})`, icon: Handshake },
            { id: 'meetings', label: `Cuộc họp (${meetings.length})`, icon: Calendar },
            { id: 'crm', label: `CRM riêng tư (${crmRecords.length})`, icon: Lock },
            { id: 'academy', label: 'Hiệu quả & Academy', icon: Award },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
                tab === item.id ? 'bg-[#155EEF] text-white' : 'text-[#475467] hover:text-[#101828]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'cards' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {members.map((m) => {
            const primaryCo = companies.find((c) => c.id === m.primaryCompanyId);
            const representedCos = companies.filter((c) => m.companyIds.includes(c.id));
            return (
              <div key={m.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg text-white font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: m.avatarColor }}
                    >
                      {m.avatarInitials}
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#101828]">{m.fullName}</h2>
                      <p className="text-xs text-[#667085]">{m.title}</p>
                      <p className="text-[11px] font-medium text-[#155EEF]">{m.city}</p>
                    </div>
                  </div>
                  <QrCodeSvg code={`BIZBOX-CARD:${m.referralCode}`} size={64} />
                </div>

                <div className="space-y-1.5 text-xs text-[#475467]">
                  <p>{m.bio}</p>
                  <p>
                    <strong>Đại diện:</strong>{' '}
                    {representedCos.map((c, idx) => (
                      <span key={c.id}>
                        {idx > 0 ? ', ' : ''}
                        <button type="button" onClick={() => navigate(`/company/${c.slug}`)} className="text-[#155EEF] hover:underline cursor-pointer">
                          {c.tradingName}
                        </button>
                      </span>
                    ))}
                  </p>
                  <p><strong>Cần kết nối:</strong> {m.idealReferrals}</p>
                  <p><strong>Lịch gặp:</strong> {m.meetingAvailability}</p>
                  <p><strong>Điện thoại:</strong> {m.sharePhonePublic ? m.phoneMasked : 'Đã ẩn (chế độ riêng tư)'}</p>
                </div>

                <div className="mt-auto pt-3 border-t border-[#E4E7EC] flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadVCard(m.id)}
                    className="flex-1 h-8 px-3 bg-[#101828] text-white text-xs font-medium rounded inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Tải vCard (.vcf)
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMemberPhonePrivacy(m.id)}
                    className="h-8 px-2.5 border border-[#D0D5DD] text-[11px] rounded text-[#475467] cursor-pointer"
                  >
                    {m.sharePhonePublic ? 'Ẩn SĐT' : 'Hiện SĐT'}
                  </button>
                  {primaryCo && (
                    <button
                      type="button"
                      onClick={() => {
                        setFromMemberId(m.id);
                        setTab('referrals');
                      }}
                      className="h-8 px-2.5 border border-[#155EEF] text-[#155EEF] text-[11px] font-semibold rounded cursor-pointer"
                    >
                      Giới thiệu
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'clubs' && (
        <div className="grid md:grid-cols-3 gap-5">
          {clubs.map((cl) => (
            <div key={cl.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#F5F7FA] border border-[#E4E7EC] rounded text-[#344054]">
                  {cl.type} · {cl.city}
                </span>
                <span className="text-xs font-mono text-[#475467]">{cl.memberCount} tv</span>
              </div>
              <h2 className="text-base font-bold text-[#101828]">{cl.name}</h2>
              <p className="text-xs text-[#475467] flex-1">{cl.rulesSummary}</p>
              <div className="p-3 bg-[#F5F7FA] rounded border border-[#E4E7EC] text-[11px] space-y-1">
                <p><strong>Lịch họp:</strong> {cl.schedule}</p>
                <p><strong>Điều phối:</strong> {cl.leadership}</p>
                <p><strong>Độc quyền ngành hàng:</strong> {cl.categoryExclusivity ? 'Áp dụng cấp CLB' : 'Không áp dụng'}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  toggleClubJoin(cl.id);
                  toast(cl.joined ? `Đã rời ${cl.name}` : `Đã tham gia ${cl.name} (DEMO)`, 'success');
                }}
                className={`h-9 text-xs font-semibold rounded-md cursor-pointer ${
                  cl.joined ? 'bg-[#067647] text-white' : 'bg-[#155EEF] text-white hover:bg-[#104BC4]'
                }`}
              >
                {cl.joined ? 'Đã tham gia' : 'Tham gia CLB'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'referrals' && (
        <div className="space-y-6">
          <div className="p-4 bg-[#FFF4E5] border border-[#FDB022] rounded-lg text-xs text-[#7A2E0E] flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              <strong>Chính sách tuân thủ (không đa cấp / chế độ trải nghiệm):</strong> BIZBOX chỉ hỗ trợ hoa hồng giới thiệu <strong>một cấp trực tiếp</strong> gắn với giao dịch thực. Không trả thưởng tuyển tuyến dưới. Không thực hiện thanh toán hay giải ngân tiền thật trong chế độ trải nghiệm; mọi kích hoạt thương mại cần thẩm định pháp lý riêng.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Form gửi giới thiệu */}
            <form onSubmit={handleSubmitReferral} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4 text-xs">
              <h2 className="text-base font-bold text-[#101828]">Tạo lời giới thiệu mới</h2>
              <div className="grid grid-cols-2 gap-2">
                {(['relationship', 'commercial'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setRefMode(mode)}
                    className={`h-9 rounded border font-semibold cursor-pointer ${
                      refMode === mode ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#D0D5DD]'
                    }`}
                  >
                    {mode === 'relationship' ? 'Quan hệ (0 phí)' : 'Thương mại (1 cấp)'}
                  </button>
                ))}
              </div>
              <label className="block space-y-1">
                <span className="font-semibold">Loại giới thiệu (12 loại)</span>
                <select value={refType} onChange={(e) => setRefType(e.target.value as ReferralType)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                  {REFERRAL_TYPES.map((rt) => <option key={rt.id} value={rt.id}>{rt.label}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">Người giới thiệu</span>
                  <select value={fromMemberId} onChange={(e) => setFromMemberId(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                    {members.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">DN nhận cơ hội</span>
                  <select value={toCompanyId} onChange={(e) => setToCompanyId(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                    {companies.map((c) => <option key={c.id} value={c.id}>{c.tradingName}</option>)}
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold">Nhãn khách hàng / cơ hội * (kiểm tra trùng tự động)</span>
                <input value={prospectLabel} onChange={(e) => setProspectLabel(e.target.value)} placeholder="VD: Công ty Công nghệ Sao Việt (mở VP mới)" className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">Ngành</span>
                  <input value={prospectIndustry} onChange={(e) => setProspectIndustry(e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Giá trị ước tính (VND)</span>
                  <input type="number" min={0} value={estimatedValue} onChange={(e) => setEstimatedValue(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
                </label>
              </div>
              {refMode === 'commercial' && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                  <label className="space-y-1">
                    <span className="font-semibold">Tỷ lệ hoa hồng 1 cấp (%)</span>
                    <input type="number" min={0} max={25} value={ratePercent} onChange={(e) => setRatePercent(Number(e.target.value))} className="w-full h-8 px-2 border border-[#D0D5DD] rounded bg-white font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Trần tối đa (VND)</span>
                    <input type="number" min={0} value={capVnd} onChange={(e) => setCapVnd(Number(e.target.value))} className="w-full h-8 px-2 border border-[#D0D5DD] rounded bg-white font-mono" />
                  </label>
                </div>
              )}
              <label className="block space-y-1">
                <span className="font-semibold">Bối cảnh nhu cầu</span>
                <textarea rows={2} value={refDesc} onChange={(e) => setRefDesc(e.target.value)} className="w-full p-2.5 border border-[#D0D5DD] rounded" />
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={consentConfirmed} onChange={(e) => setConsentConfirmed(e.target.checked)} className="mt-0.5 accent-[#155EEF]" />
                <span>Tôi xác nhận đã có sự đồng ý (consent) của khách hàng/đối tác trước khi chia sẻ thông tin cơ hội.</span>
              </label>
              <button type="submit" className="w-full h-10 bg-[#155EEF] text-white font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer">
                Gửi lời giới thiệu
              </button>
            </form>

            {/* Danh sách referrals + tính toán đối soát minh bạch */}
            <div className="lg:col-span-7 space-y-4">
              {referrals.map((r) => {
                const breakdown =
                  r.mode === 'commercial' && r.compensation
                    ? calculateReferralSettlement(r.confirmedValueVnd || r.estimatedValueVnd, r.compensation)
                    : null;
                return (
                  <article key={r.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-[#101828]">{r.id}</span>
                          <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${r.mode === 'commercial' ? 'bg-[#FFF4E5] border-[#FDB022] text-[#B54708]' : 'bg-[#EFF8FF] border-[#B2DDFF] text-[#175CD3]'}`}>
                            {r.mode}
                          </span>
                          <span className="font-mono text-[#667085]">{r.status}</span>
                        </div>
                        <h3 className="text-sm font-bold text-[#101828] mt-1">{r.prospectLabel}</h3>
                        <p className="text-[#667085]">{r.fromName} → <strong>{r.toCompanyName}</strong></p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-[11px] text-[#667085]">Ước tính: {formatVND(r.estimatedValueVnd)}</p>
                        <p className="text-sm font-bold text-[#067647]">Xác nhận: {formatVND(r.confirmedValueVnd)}</p>
                      </div>
                    </div>

                    <p className="text-[#475467]">{r.description}</p>

                    {breakdown && r.compensation && (
                      <div className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#101828]">Mô phỏng đối soát 1 cấp (isMlmAllowed: false)</span>
                          <span className="text-[11px] text-[#667085]">Trần: {formatVND(r.compensation.capVnd)}</span>
                        </div>
                        <div className="grid sm:grid-cols-3 gap-2 font-mono tabular-nums">
                          <div>Phí GT sau trần: <strong>{formatVND(breakdown.cappedReferrerFeeVnd)}</strong></div>
                          <div>Phí dịch vụ sàn: <strong>{formatVND(breakdown.platformServiceFeeVnd)}</strong></div>
                          <div className="text-[#155EEF]">Thực nhận GT: <strong>{formatVND(breakdown.netReferrerSettlementVnd)}</strong></div>
                        </div>
                        <label className="block pt-1">
                          <span className="text-[11px] text-[#475467]">Mô phỏng hoàn trả / điều chỉnh giảm doanh số (clawback): <strong className="font-mono">{formatVND(r.compensation.refundAdjustmentVnd)}</strong></span>
                          <input
                            type="range"
                            min={0}
                            max={r.confirmedValueVnd || r.estimatedValueVnd}
                            step={5000000}
                            value={r.compensation.refundAdjustmentVnd}
                            onChange={(e) => updateReferralRefund(r.id, Number(e.target.value))}
                            className="w-full accent-[#FF7500]"
                          />
                        </label>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {(['accepted', 'meeting', 'won', 'closed'] as ReferralStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            advanceReferralStatus(r.id, st, st === 'won' ? r.estimatedValueVnd : undefined);
                            toast(`Đã chuyển trạng thái ${r.id} → ${st}`, 'info');
                          }}
                          className={`h-7 px-2.5 rounded border text-[11px] font-medium cursor-pointer ${
                            r.status === st ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#D0D5DD]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'meetings' && (
        <div className="grid md:grid-cols-2 gap-5">
          {meetings.map((mtg) => (
            <div key={mtg.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4 text-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-[#155EEF] uppercase">{mtg.kind}</span>
                  <h2 className="text-base font-bold text-[#101828] mt-0.5">{mtg.title}</h2>
                  <p className="text-[#667085]">{mtg.date} · {mtg.time} · {mtg.location}</p>
                </div>
                <QrCodeSvg code={`BIZBOX-MTG:${mtg.id}`} size={60} />
              </div>
              <div className="p-3 bg-[#EFF8FF] border border-[#B2DDFF] rounded">
                <p className="font-bold text-[#175CD3]">Bài giới thiệu 60 giây:</p>
                <p className="text-[#101828] mt-0.5">{mtg.intro60sPitch}</p>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold">Ghi chú cuộc họp</span>
                <input
                  value={mtg.notes}
                  onChange={(e) => updateMeetingNotes(mtg.id, e.target.value, mtg.followUpAction)}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold">Hành động tiếp theo</span>
                <input
                  value={mtg.followUpAction}
                  onChange={(e) => updateMeetingNotes(mtg.id, mtg.notes, e.target.value)}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  toggleMeetingCheckIn(mtg.id);
                  toast(mtg.checkedIn ? 'Đã hủy check-in QR' : 'Check-in QR thành công (DEMO)', 'success');
                }}
                className={`h-9 px-4 rounded font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                  mtg.checkedIn ? 'bg-[#067647] text-white' : 'bg-[#155EEF] text-white'
                }`}
              >
                {mtg.checkedIn && <CheckCircle2 className="w-3.5 h-3.5" />}
                {mtg.checkedIn ? 'Đã check-in' : 'Check-in bằng QR'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'crm' && (
        <div className="space-y-5">
          <div className="p-3.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg text-xs text-[#475467] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#155EEF] shrink-0" />
            CRM riêng tư của tài khoản doanh nghiệp — dữ liệu chỉ lưu cục bộ trong trình duyệt DEMO và không hiển thị công khai trên Danh bạ.
          </div>

          <form onSubmit={handleAddCrm} className="bg-white border border-[#E4E7EC] rounded-lg p-4 grid sm:grid-cols-5 gap-3 text-xs">
            <input value={crmContact} onChange={(e) => setCrmContact(e.target.value)} placeholder="Tên liên hệ *" className="h-9 px-3 border border-[#D0D5DD] rounded" />
            <input value={crmCompany} onChange={(e) => setCrmCompany(e.target.value)} placeholder="Công ty *" className="h-9 px-3 border border-[#D0D5DD] rounded" />
            <input type="number" value={crmValue} onChange={(e) => setCrmValue(Number(e.target.value))} placeholder="Giá trị dự kiến" className="h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
            <input value={crmTask} onChange={(e) => setCrmTask(e.target.value)} placeholder="Nhiệm vụ tiếp theo" className="h-9 px-3 border border-[#D0D5DD] rounded" />
            <button type="submit" className="h-9 bg-[#155EEF] text-white font-semibold rounded inline-flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Thêm CRM
            </button>
          </form>

          <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[700px]">
              <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
                <tr>
                  <th className="py-3 px-4">Liên hệ / Công ty</th>
                  <th className="py-3 px-3">Quan hệ</th>
                  <th className="py-3 px-3">Giá trị dự kiến</th>
                  <th className="py-3 px-3">Nhiệm vụ tiếp</th>
                  <th className="py-3 px-4">Giai đoạn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {crmRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td className="py-3 px-4">
                      <p className="font-bold text-[#101828]">{rec.contactName}</p>
                      <p className="text-[#667085]">{rec.companyName}</p>
                    </td>
                    <td className="py-3 px-3 text-[#475467]">{rec.relationship}</td>
                    <td className="py-3 px-3 font-mono tabular-nums">{formatVND(rec.estimatedValueVnd)}</td>
                    <td className="py-3 px-3 text-[#475467]">{rec.nextTask} ({rec.dueDate})</td>
                    <td className="py-3 px-4">
                      <select
                        value={rec.stage}
                        onChange={(e) => updateCrmStage(rec.id, e.target.value as CrmRecord['stage'])}
                        className="h-8 px-2 border border-[#D0D5DD] rounded bg-white text-xs"
                      >
                        {(['new', 'qualified', 'proposal', 'negotiating', 'won', 'retained'] as const).map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'academy' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Tổng lượt giới thiệu', value: String(performanceStats.total), note: 'Dữ liệu phiên DEMO' },
              { label: 'Giao dịch thành công', value: String(performanceStats.wonCount), note: 'Trạng thái won' },
              { label: 'Giá trị ước tính (Pipeline)', value: formatVND(performanceStats.estimated), note: 'Chưa xác nhận' },
              { label: 'Giá trị đã xác nhận', value: formatVND(performanceStats.confirmed), note: 'Tách biệt khỏi ước tính' },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
                <p className="text-xs text-[#667085]">{kpi.label}</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#101828] mt-1">{kpi.value}</p>
                <p className="text-[11px] text-[#667085] mt-1">{kpi.note}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {ACADEMY_ARTICLES.map((art) => (
              <article key={art.title} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#155EEF]">
                  <BookOpen className="w-3.5 h-3.5" /> BIZBOX Academy · {art.readTime}
                </span>
                <h3 className="text-base font-bold text-[#101828]">{art.title}</h3>
                <p className="text-xs text-[#475467]">{art.summary}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

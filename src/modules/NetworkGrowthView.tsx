import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Compass,
  Handshake,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildNetworkDashboardsSnapshot,
  detectDuplicateNetworkReferral,
  NETWORK_GROUP_DIMENSIONS,
  NETWORK_GROUP_LABELS,
  recommendNetworkPartners,
  REFERRAL_LIFECYCLE_STAGES,
  transitionReferralStage,
  type NetworkGroupDimension,
  type NetworkReferralRecord,
  type ReferralLifecycleStage,
} from '../lib/networkGrowthEngine';
import { SEED_COMPANIES, SEED_NETWORK_MEMBERS } from '../data/ecosystemSeed';

type NetworkTab =
  | 'my_network'
  | 'spheres'
  | 'power_teams'
  | 'referrals'
  | 'meetings'
  | 'opportunities'
  | 'contributions'
  | 'recommended';

export function NetworkGrowthView() {
  const { locale, activeOrg, navigate, toast } = useApp();
  const base = useMemo(() => buildNetworkDashboardsSnapshot(activeOrg.id), [activeOrg.id]);

  const [tab, setTab] = useState<NetworkTab>('recommended');
  const [groupDim, setGroupDim] = useState<NetworkGroupDimension>('industry');
  const [matchQuery, setMatchQuery] = useState('');
  const [matchCity, setMatchCity] = useState('');
  const [referrals, setReferrals] = useState<NetworkReferralRecord[]>(base.initialReferrals);
  const [prospectInput, setProspectInput] = useState('');
  const [targetCompanyId, setTargetCompanyId] = useState(SEED_COMPANIES[0].id);

  const recommendations = useMemo(
    () =>
      recommendNetworkPartners({
        query: matchQuery,
        preferredCity: matchCity,
        limit: 12,
      }),
    [matchQuery, matchCity]
  );

  const handleCreateReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prospectInput.trim()) {
      toast('Vui lòng nhập tên nhu cầu / khách hàng tiềm năng.', 'warning');
      return;
    }
    const dup = detectDuplicateNetworkReferral(referrals, {
      toCompanyId: targetCompanyId,
      prospectLabel: prospectInput,
    });
    if (dup) {
      toast(`Phát hiện lời giới thiệu trùng với ${dup.id}.`, 'warning');
      return;
    }
    const target = SEED_COMPANIES.find((c) => c.id === targetCompanyId) ?? SEED_COMPANIES[0];
    const rec: NetworkReferralRecord = {
      id: `REF-${Date.now()}`,
      orgId: activeOrg.id,
      fromMemberId: SEED_NETWORK_MEMBERS[0]?.id || 'mem-demo',
      fromMemberName: SEED_NETWORK_MEMBERS[0]?.fullName || 'Thành viên DEMO',
      toCompanyId: target.id,
      toCompanyName: target.tradingName,
      prospectLabel: prospectInput.trim(),
      stage: 'created',
      consentObtained: false,
      isMlmAllowed: false,
      autoRewardEnabled: false,
      isDemo: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setReferrals((prev) => [rec, ...prev]);
    setProspectInput('');
    toast('Đã tạo lời giới thiệu 1 cấp (cần xác nhận đồng thuận trước khi chấp nhận).', 'success');
  };

  const handleAdvanceReferral = (r: NetworkReferralRecord) => {
    const idx = REFERRAL_LIFECYCLE_STAGES.indexOf(r.stage);
    let next: ReferralLifecycleStage | null = null;
    if (r.stage === 'negotiation') next = 'outcome_won';
    else if (r.stage === 'outcome_won') next = 'verified_contribution';
    else if (idx >= 0 && idx < REFERRAL_LIFECYCLE_STAGES.length - 1) {
      next = REFERRAL_LIFECYCLE_STAGES[idx + 1];
    }
    if (!next) return;
    const res = transitionReferralStage({
      referral: r,
      to: next,
      consentConfirmed: next === 'consent_obtained',
      meetingDate: next === 'meeting_scheduled' ? '2027-01-20' : undefined,
      evidenceRef: next === 'verified_contribution' ? 'EV-CON-DEMO-01' : undefined,
    });
    if (!res.ok || !res.referral) {
      toast(res.error || 'Không thể chuyển trạng thái.', 'warning');
      return;
    }
    setReferrals((prev) => prev.map((x) => (x.id === r.id ? res.referral! : x)));
    toast(`Đã chuyển ${r.id} sang trạng thái ${next}.`, 'success');
  };

  const verifiedContributions = referrals.filter((r) => r.stage === 'verified_contribution');

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">
            BIZBOX 360 V12.1 · Business Network Growth Engine (Phase 206–210)
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">
            Mạng lưới kết nối, giới thiệu 1 cấp & đối tác có giải thích
          </h1>
          <p className="text-sm text-[#475467]">
            Không MLM, không hoa hồng tuyển người, không tự động trả thưởng tài chính. Điểm tín nhiệm Business Trust giữ nguyên giá trị gốc từ bằng chứng (không tự bịa điểm).
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button type="button" onClick={() => navigate('/super-id')} className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] cursor-pointer">
            Business Super ID
          </button>
          <button type="button" onClick={() => navigate('/atlas')} className="h-9 px-3.5 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] cursor-pointer">
            Business Atlas
          </button>
        </div>
      </header>

      {/* 8 networking group dimensions */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[#667085] mr-1">Nhóm kết nối (8 chiều):</span>
        {NETWORK_GROUP_DIMENSIONS.map((dim) => (
          <button
            key={dim}
            type="button"
            onClick={() => setGroupDim(dim)}
            className={`h-8 px-3 rounded text-xs font-medium cursor-pointer border ${
              groupDim === dim
                ? 'bg-[#101828] text-white border-[#101828]'
                : 'bg-[#F5F7FA] text-[#344054] border-[#E4E7EC] hover:border-[#155EEF]'
            }`}
          >
            {NETWORK_GROUP_LABELS[dim][locale]}
          </button>
        ))}
      </section>

      {/* 8 Networking Dashboard Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-[#E4E7EC] rounded-lg">
        {[
          { id: 'recommended' as NetworkTab, label: 'Đề xuất kết nối', icon: Compass },
          { id: 'my_network' as NetworkTab, label: 'Mạng lưới của tôi', icon: Users },
          { id: 'spheres' as NetworkTab, label: 'Contact Spheres', icon: ShieldCheck },
          { id: 'power_teams' as NetworkTab, label: 'Power Teams', icon: Briefcase },
          { id: 'referrals' as NetworkTab, label: 'Lời giới thiệu', icon: Handshake },
          { id: 'meetings' as NetworkTab, label: 'Cuộc họp', icon: Calendar },
          { id: 'opportunities' as NetworkTab, label: 'Cơ hội', icon: ArrowRight },
          { id: 'contributions' as NetworkTab, label: 'Đóng góp', icon: Award },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-10 px-3.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                tab === item.id
                  ? 'bg-[#155EEF] text-white'
                  : 'text-[#475467] hover:bg-[#F5F7FA] hover:text-[#101828]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'recommended' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-wrap gap-3">
            <input
              type="search"
              value={matchQuery}
              onChange={(e) => setMatchQuery(e.target.value)}
              placeholder="Tìm theo năng lực, sản phẩm hoặc ngành..."
              className="flex-1 min-w-[220px] h-10 px-3 text-xs border border-[#D0D5DD] rounded-md"
            />
            <input
              type="text"
              value={matchCity}
              onChange={(e) => setMatchCity(e.target.value)}
              placeholder="Khu vực (VD: TP. Hồ Chí Minh)"
              className="w-56 h-10 px-3 text-xs border border-[#D0D5DD] rounded-md"
            />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((rec) => (
              <article key={rec.companyId} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/company/${rec.companySlug}`)}
                    className="text-left text-sm font-bold text-[#101828] hover:text-[#155EEF] cursor-pointer"
                  >
                    {rec.companyName}
                  </button>
                  <span className="font-mono text-xs font-bold text-[#155EEF]">{rec.score}/100</span>
                </div>
                <p className="text-[11px] text-[#667085]">
                  {rec.city} · Trust:{' '}
                  <span className="font-mono font-semibold text-[#101828]">
                    {rec.trustScore === null ? 'Chưa đủ bằng chứng' : `${rec.trustScore}/100`}
                  </span>
                </p>
                <ul className="space-y-1 text-[11px] text-[#475467]">
                  {rec.factors.map((f, idx) => (
                    <li key={idx}>• {f.reason}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'my_network' && (
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SEED_NETWORK_MEMBERS.map((m) => (
            <div key={m.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1">
              <p className="text-sm font-bold text-[#101828]">{m.fullName}</p>
              <p className="text-xs text-[#475467]">{m.title}</p>
              <p className="text-[11px] text-[#667085]">Thành viên danh bạ DEMO</p>
            </div>
          ))}
        </section>
      )}

      {tab === 'spheres' && (
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {base.contactSpheres.map((cs) => (
            <div key={cs.code} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
              <p className="text-[10px] font-mono text-[#155EEF]">{cs.code}</p>
              <p className="text-xs font-bold text-[#101828]">{cs.name}</p>
              <p className="text-[11px] text-[#667085]">{cs.complementaryCategories.slice(0, 3).join(' · ')}</p>
            </div>
          ))}
        </section>
      )}

      {tab === 'power_teams' && (
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {base.powerTeams.map((pt) => (
            <div key={pt.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5">
              <p className="text-sm font-bold text-[#101828]">{pt.nameVi || pt.name}</p>
              <p className="text-xs text-[#475467]">{pt.targetScenario}</p>
              <p className="text-[11px] text-[#667085]">{pt.sharedSegment}</p>
            </div>
          ))}
        </section>
      )}

      {tab === 'referrals' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateReferral} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#101828]">Tạo lời giới thiệu (1 cấp, có đồng thuận)</h2>
            <select value={targetCompanyId} onChange={(e) => setTargetCompanyId(e.target.value)} className="w-full h-10 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white">
              {SEED_COMPANIES.map((c) => (
                <option key={c.id} value={c.id}>{c.tradingName}</option>
              ))}
            </select>
            <input type="text" value={prospectInput} onChange={(e) => setProspectInput(e.target.value)} placeholder="Tên dự án / nhu cầu khách hàng" className="w-full h-10 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            <button type="submit" className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">
              Tạo lời giới thiệu (DEMO)
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#101828]">Danh sách giới thiệu ({referrals.length})</h2>
            <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-md">
              {referrals.map((r) => (
                <div key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-[#101828]">{r.prospectLabel}</p>
                    <p className="text-[#667085]">Tới: {r.toCompanyName} · consent: {String(r.consentObtained)}</p>
                    <p className="font-mono text-[#155EEF] mt-0.5">stage: {r.stage}</p>
                  </div>
                  {r.stage !== 'verified_contribution' && r.stage !== 'outcome_lost' && (
                    <button type="button" onClick={() => handleAdvanceReferral(r)} className="h-8 px-3 bg-[#101828] text-white rounded text-xs font-semibold cursor-pointer">
                      Chuyển bước kế tiếp
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'meetings' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
          {base.initialMeetings.map((m) => (
            <div key={m.id} className="p-4 border border-[#E4E7EC] rounded-md flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-[#101828]">{m.title}</p>
                <p className="text-[#667085]">{m.partnerName} · {m.format}</p>
              </div>
              <span className="font-mono text-[#155EEF]">{m.date}</span>
            </div>
          ))}
        </section>
      )}

      {tab === 'opportunities' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
          {base.initialOpportunities.map((o) => (
            <div key={o.id} className="p-4 border border-[#E4E7EC] rounded-md space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#101828]">{o.title}</span>
                <span className="font-mono text-[#155EEF]">{o.stage}</span>
              </div>
              {o.disclaimer && <p className="text-[11px] text-[#B54708]">{o.disclaimer}</p>}
            </div>
          ))}
        </section>
      )}

      {tab === 'contributions' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 text-xs">
          {verifiedContributions.length === 0 ? (
            <p className="text-[#667085]">Chưa có đóng góp nào hoàn tất đủ vòng đời xác minh (verified_contribution). Hoàn tất một lời giới thiệu ở tab "Lời giới thiệu" để ghi nhận.</p>
          ) : (
            <div className="space-y-2">
              {verifiedContributions.map((c) => (
                <div key={c.id} className="p-3 bg-[#ECFDF3] border border-[#ABEFC6] rounded text-[#067647]">
                  <span className="font-mono font-semibold">{c.id}</span> · {c.prospectLabel} · bằng chứng: {c.evidenceRef}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

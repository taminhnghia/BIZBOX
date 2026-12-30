import { useEffect, useMemo, useState } from 'react';
import { Briefcase, Building2, CheckCircle2, FileText, Layers, Network, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import { getEffectiveRuntimeMode } from '../lib/runtimeMode';
import { ContextualHelpLink } from '../components/ContextualHelpLink';

import {
  V22_PILOT_CONTACT_SPHERES,
  V22_PILOT_POWER_TEAMS,
} from '../lib/v22DirectoryTypes';

export type SpheresTab = 'contact' | 'product' | 'power_teams' | 'solutions';

interface LiveTaxonomyItem {
  code: string;
  name_vi?: string;
  name_en?: string;
  description?: string | null;
  sphere_codes?: string[];
  is_demo?: boolean;
}

export function SpheresPowerTeamsView({ initialTab = 'contact' }: { initialTab?: SpheresTab }) {
  const { navigate, toast } = useApp();
  const {
    companies,
    contactSpheres,
    productSpheres,
    powerTeams,
    toggleCompanySphereMembership,
  } = useEcosystem();

  const runtimeMode = getEffectiveRuntimeMode();
  const isDemoMode = runtimeMode === 'DEMO_MODE';
  const [liveSpheres, setLiveSpheres] = useState<LiveTaxonomyItem[] | null>(null);
  const [livePowerTeams, setLivePowerTeams] = useState<LiveTaxonomyItem[] | null>(null);
  const [liveStatus, setLiveStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');
  const [liveError, setLiveError] = useState('');

  useEffect(() => {
    if (isDemoMode) return;
    let cancelled = false;
    setLiveStatus('loading');
    fetch('/api/v1/directory?view=taxonomy')
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          throw new Error(json?.error || `HTTP ${res.status}`);
        }
        if (cancelled) return;
        setLiveSpheres(Array.isArray(json.contactSpheres) ? json.contactSpheres : []);
        setLivePowerTeams(Array.isArray(json.powerTeams) ? json.powerTeams : []);
        setLiveStatus('loaded');
      })
      .catch((err) => {
        if (cancelled) return;
        setLiveStatus('error');
        setLiveError(err instanceof Error ? err.message : 'Unable to load taxonomy');
      });
    return () => {
      cancelled = true;
    };
  }, [isDemoMode]);

  const [tab, setTab] = useState<SpheresTab>(initialTab);
  const [activeCompanyId, setActiveCompanyId] = useState(companies[0]?.id || '');
  const [selectedPowerTeamId, setSelectedPowerTeamId] = useState(powerTeams[0]?.id || '');
  const [quoteScopeNote, setQuoteScopeNote] = useState('Mở văn phòng 50 nhân sự — cần phối hợp bàn ghế, nội thất module, vệ sinh và IT.');

  const activeCompany = companies.find((c) => c.id === activeCompanyId) || companies[0];
  const selectedPt = useMemo(
    () => powerTeams.find((pt) => pt.id === selectedPowerTeamId) || powerTeams[0],
    [powerTeams, selectedPowerTeamId]
  );

  const displayPilotSpheres =
    !isDemoMode && liveStatus === 'loaded' && liveSpheres && liveSpheres.length > 0
      ? liveSpheres.map((s) => ({
          code: s.code,
          nameVi: s.name_vi || s.name_en || s.code,
        }))
      : V22_PILOT_CONTACT_SPHERES.map((cs) => ({ code: cs.code, nameVi: cs.nameVi }));

  const displayPilotPowerTeams =
    !isDemoMode && liveStatus === 'loaded' && livePowerTeams && livePowerTeams.length > 0
      ? livePowerTeams.map((pt) => ({
          code: pt.code,
          nameVi: pt.name_vi || pt.name_en || pt.code,
          sphereCodes: Array.isArray(pt.sphere_codes) ? pt.sphere_codes : [],
        }))
      : V22_PILOT_POWER_TEAMS.map((pt) => ({
          code: pt.code,
          nameVi: pt.nameVi,
          sphereCodes: [...pt.sphereCodes],
        }));

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">
              Contact Spheres · Power Teams · V26.0
            </p>
            <ContextualHelpLink screenKey="power_teams" />
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">
            Cấu trúc Hệ sinh thái Bổ trợ & Đội ngũ Giải pháp Toàn quốc
          </h1>
          <p className="text-sm text-[#475467]">
            Mô hình nhiều-nhiều không chia theo Chapter: một doanh nghiệp có thể tham gia nhiều Contact Sphere, Power Team và ngành nghề. Hai doanh nghiệp cùng nhóm không mặc nhiên là đối tác đã ký kết.
          </p>
        </div>
        <select
          aria-label="Chọn doanh nghiệp thao tác"
          value={activeCompanyId}
          onChange={(e) => setActiveCompanyId(e.target.value)}
          className="h-10 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white"
        >
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              Thao tác với: {c.tradingName}
            </option>
          ))}
        </select>
      </div>

      {!isDemoMode && (
        <div
          className={`rounded-lg border px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 ${
            liveStatus === 'error'
              ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]'
              : 'bg-[#EFF8FF] border-[#B2DDFF] text-[#175CD3]'
          }`}
        >
          <span>
            {liveStatus === 'loading' && 'Đang tải danh mục Contact Sphere & Power Team từ Supabase...'}
            {liveStatus === 'loaded' &&
              `Nguồn thực tế Supabase: ${liveSpheres?.length ?? 0} Contact Sphere · ${livePowerTeams?.length ?? 0} Power Team. Các thẻ tương tác bên dưới đang hiển thị bản đồ trải nghiệm cục bộ — quản trị bản ghi thật tại Trung tâm Quản trị V26.0.`}
            {liveStatus === 'error' &&
              `Không thể tải danh mục từ Supabase (${liveError}). Hệ thống không tự động trộn dữ liệu mẫu thành dữ liệu thật.`}
          </span>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="font-semibold underline cursor-pointer shrink-0"
          >
            Mở Quản trị V26.0
          </button>
        </div>
      )}

      {/* V26.0 Pilot Taxonomy (Contact Spheres & Power Teams — additive, non-BNI) */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#101828]">
            Danh mục chuẩn hóa V26.0 ({displayPilotSpheres.length} Contact Sphere · {displayPilotPowerTeams.length} Power Team)
          </h2>
          <span className="text-[11px] text-[#667085]">
            {!isDemoMode && liveStatus === 'loaded'
              ? 'Đồng bộ từ Supabase (không gán BNI · không khóa theo Chapter)'
              : 'Taxonomy chuẩn hóa (không gán BNI · không khóa theo Chapter)'}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {displayPilotSpheres.map((cs) => {
            const linkedPts = displayPilotPowerTeams.filter((pt) => pt.sphereCodes.includes(cs.code));
            return (
              <div key={cs.code} className="border border-[#E4E7EC] rounded-md p-3 bg-[#F9FAFB] space-y-1.5">
                <p className="font-mono text-[11px] font-semibold text-[#155EEF]">{cs.code}</p>
                <p className="font-bold text-[#101828]">{cs.nameVi}</p>
                <ul className="space-y-0.5 text-[11px] text-[#475467]">
                  {linkedPts.map((pt) => (
                    <li key={pt.code}>• {pt.nameVi}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {[
          { id: 'contact', label: `Contact Spheres (${contactSpheres.length})`, icon: Network },
          { id: 'product', label: `Product Spheres (${productSpheres.length})`, icon: Layers },
          { id: 'power_teams', label: `Power Teams (${powerTeams.length})`, icon: Users },
          { id: 'solutions', label: 'Chợ Giải pháp Phối hợp', icon: Briefcase },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as SpheresTab)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
                tab === item.id ? 'bg-[#101828] text-white' : 'text-[#475467] hover:text-[#101828]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'contact' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {contactSpheres.map((s) => {
            const members = companies.filter((c) => c.contactSphereIds.includes(s.id));
            const joined = activeCompany ? activeCompany.contactSphereIds.includes(s.id) : false;
            return (
              <div key={s.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col gap-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#155EEF]">{s.code}</span>
                  <span className="text-[11px] text-[#667085]">{members.length} DN</span>
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#101828]">{s.nameVi}</h2>
                  <p className="text-[11px] text-[#667085]">{s.name}</p>
                </div>
                <p className="text-[#475467] flex-1">{s.sharedCustomerSegment}</p>
                {s.capabilityGaps.length > 0 && (
                  <p className="text-[11px] text-[#B54708] bg-[#FFF4E5] border border-[#FDB022] rounded px-2 py-1">
                    Còn thiếu: {s.capabilityGaps.join(', ')}
                  </p>
                )}
                {members.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {members.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => navigate(`/company/${m.slug}`)}
                        className="px-2 py-0.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-[11px] hover:border-[#155EEF] cursor-pointer"
                      >
                        {m.tradingName}
                      </button>
                    ))}
                  </div>
                )}
                {activeCompany && (
                  <button
                    type="button"
                    onClick={() => {
                      toggleCompanySphereMembership(activeCompany.id, s.id);
                      toast(
                        joined
                          ? `Đã rời ${s.code} (${activeCompany.tradingName})`
                          : `Đã thêm ${activeCompany.tradingName} vào ${s.code}`,
                        'info'
                      );
                    }}
                    className={`mt-auto h-8 rounded font-semibold cursor-pointer ${
                      joined ? 'bg-[#ECFDF3] text-[#067647] border border-[#ABEFC6]' : 'bg-[#F5F7FA] text-[#101828] border border-[#D0D5DD] hover:border-[#155EEF]'
                    }`}
                  >
                    {joined ? 'Đang tham gia ✓' : '+ Tham gia Sphere'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'product' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {productSpheres.map((ps) => {
            const members = companies.filter((c) => c.productSphereIds.includes(ps.id));
            return (
              <div key={ps.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col gap-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#FF7500]">Cạnh tranh mở</span>
                  <span className="font-mono text-[#667085]">{members.length} NCC</span>
                </div>
                <h2 className="text-sm font-bold text-[#101828]">{ps.nameVi}</h2>
                <p className="text-[#475467] flex-1">{ps.description}</p>
                <p className="text-[11px] text-[#667085]">Vai trò: {ps.rolesSupported.join(' · ')}</p>
                {members.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {members.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => navigate(`/company/${m.slug}`)}
                        className="px-2 py-0.5 bg-[#EFF8FF] border border-[#B2DDFF] text-[#175CD3] rounded text-[11px] cursor-pointer"
                      >
                        {m.tradingName}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'power_teams' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {powerTeams.map((pt) => {
              const openGaps = pt.roles.filter((r) => r.status === 'open_gap').length;
              const active = pt.id === selectedPt?.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setSelectedPowerTeamId(pt.id)}
                  className={`w-full text-left p-4 rounded-lg border cursor-pointer transition-colors ${
                    active ? 'bg-[#EFF8FF] border-[#155EEF]' : 'bg-white border-[#E4E7EC] hover:border-[#155EEF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#101828]">{pt.nameVi}</span>
                    <span className="text-[11px] font-mono text-[#667085]">
                      {openGaps > 0 ? `Thiếu ${openGaps} vai trò` : 'Đủ đội hình'}
                    </span>
                  </div>
                  <p className="text-xs text-[#475467] mt-0.5">{pt.targetScenario}</p>
                </button>
              );
            })}
          </div>

          {selectedPt && (
            <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5 h-fit">
              <div>
                <p className="text-xs font-semibold text-[#FF7500]">{selectedPt.name} · Power Team</p>
                <h2 className="text-xl font-bold text-[#101828] mt-0.5">{selectedPt.nameVi}</h2>
                <p className="text-sm text-[#475467] mt-1">{selectedPt.solutionPackageSummary}</p>
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-bold text-[#101828]">Cấu trúc vai trò trong đội:</p>
                {selectedPt.roles.map((r) => {
                  const co = companies.find((c) => c.id === r.companyId);
                  return (
                    <div key={r.roleName} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#101828]">{r.roleName}</p>
                        {co ? (
                          <button type="button" onClick={() => navigate(`/company/${co.slug}`)} className="text-[#155EEF] hover:underline cursor-pointer">
                            {co.tradingName} ({co.city})
                          </button>
                        ) : (
                          <span className="text-[#B54708]">Đang tìm đối tác phù hợp</span>
                        )}
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${r.status === 'filled' ? 'bg-[#ECFDF3] text-[#067647]' : 'bg-[#FFF4E5] text-[#B54708]'}`}>
                        {r.status === 'filled' ? 'Đã có DN' : 'Chỗ trống'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Coordinated Quotation Builder */}
              <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg space-y-3 text-xs">
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 text-[#155EEF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#101828]">Trình tạo Yêu cầu Báo giá Phối hợp (Coordinated Quotation)</p>
                    <p className="text-[#667085] mt-0.5">
                      Tuân thủ chống ấn định giá: mỗi doanh nghiệp thành viên gửi báo giá và xuất hóa đơn độc lập theo pháp nhân riêng.
                    </p>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={quoteScopeNote}
                  onChange={(e) => setQuoteScopeNote(e.target.value)}
                  className="w-full p-2.5 border border-[#D0D5DD] rounded bg-white"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toast(`Đã tạo gói yêu cầu báo giá phối hợp gửi đến các thành viên ${selectedPt.nameVi} (báo giá tách riêng từng doanh nghiệp).`, 'success');
                      navigate('/rfq');
                    }}
                    className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer"
                  >
                    Gửi yêu cầu báo giá phối hợp →
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/project-room')}
                    className="h-9 px-4 bg-white border border-[#D0D5DD] text-[#101828] font-medium rounded cursor-pointer"
                  >
                    Mở không gian dự án
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'solutions' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {powerTeams.slice(0, 6).map((pt) => (
            <div key={pt.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#155EEF] font-semibold">
                <Building2 className="w-4 h-4" /> Gói giải pháp phối hợp
              </div>
              <h2 className="text-base font-bold text-[#101828]">{pt.nameVi}</h2>
              <p className="text-[#475467] flex-1">{pt.solutionPackageSummary}</p>
              <div className="text-[11px] text-[#667085] space-y-1 pt-2 border-t border-[#E4E7EC]">
                <p className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-[#067647]" /> Thời gian dự kiến: {pt.estimatedLeadTimeNote}</p>
                <p>Phân khúc: {pt.sharedSegment}</p>
                <p>Hóa đơn: Xuất độc lập theo từng nhà cung cấp</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedPowerTeamId(pt.id);
                  setTab('power_teams');
                }}
                className="h-9 bg-[#101828] text-white font-semibold rounded cursor-pointer"
              >
                Xem cấu trúc đội & Tạo RFQ
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

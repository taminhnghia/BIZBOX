import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  GitFork,
  MapPin,
  Plus,
  QrCode,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { queryInterlinks } from '../lib/bizbox360Engine';
import type { EventRegistrationType, UnifiedEventKind } from '../data/bizbox360Types';

const BizboxMap = lazy(() =>
  import('../components/BizboxMap').then((m) => ({ default: m.BizboxMap }))
);

export type EventsTab = 'list' | 'calendar' | 'map' | 'studio' | 'mega_day' | 'awards' | 'analytics';

export function EventsHubView({ initialTab = 'list', slug }: { initialTab?: EventsTab; slug?: string }) {
  const { navigate, toast, activeOrg, activeRole } = useApp();
  const {
    events,
    eventRegistrations,
    awards,
    interlinks,
    createEvent,
    registerForEvent,
    cancelEventRegistration,
    checkInRegistration,
    pledgeSponsorship,
    submitAwardNomination,
  } = useBizbox360();

  const [tab, setTab] = useState<EventsTab>(initialTab);
  const [selectedEventId, setSelectedEventId] = useState<string>(
    () => (slug ? events.find((e) => e.slug === slug)?.id || '' : events[0]?.id || '')
  );

  // V10 Phase 102 Fix: Sync tab & selected event when route props change
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (slug) {
      const matched = events.find((e) => e.slug === slug);
      setSelectedEventId(matched ? matched.id : '');
    } else if (!selectedEventId && events[0]) {
      setSelectedEventId(events[0].id);
    }
  }, [slug, events, selectedEventId]);

  // Registration form state — V10 uses stable participantId & group participantCount
  const [regParticipantId, setRegParticipantId] = useState('per-minhtuan');
  const [regName, setRegName] = useState('');
  const [regCount, setRegCount] = useState(1);
  const [regType, setRegType] = useState<EventRegistrationType>('individual');
  const [regConsent, setRegConsent] = useState(false);

  // Studio create form
  const [newTitle, setNewTitle] = useState('');
  const [newKind, setNewKind] = useState<UnifiedEventKind>('networking');
  const [newDate, setNewDate] = useState('2027-07-15');
  const [newCity, setNewCity] = useState('TP. Hồ Chí Minh');
  const [newCap, setNewCap] = useState(100);
  const [newSummary, setNewSummary] = useState('');

  // Award nomination form
  const [nomCategory, setNomCategory] = useState('Business for Good');
  const [nomName, setNomName] = useState(activeOrg.name);
  const [nomEvidence, setNomEvidence] = useState('');
  const [nomConflict, setNomConflict] = useState(false);

  // V10 Phase 102 Fix: Do NOT silently fall back to events[0] for unknown slug
  const unknownSlug = Boolean(slug && !events.some((e) => e.slug === slug));

  const selectedEvent = useMemo(
    () => (slug ? events.find((e) => e.slug === slug) : events.find((e) => e.id === selectedEventId) || events[0]),
    [events, slug, selectedEventId]
  );

  const eventInterlinks = useMemo(() => {
    if (!selectedEvent) return [];
    return queryInterlinks(interlinks, 'event', selectedEvent.id, {
      viewerType: activeRole === 'platform_admin' || activeRole === 'super_admin' ? 'admin' : 'member',
      viewerOrgId: activeOrg.id,
    }).all;
  }, [interlinks, selectedEvent, activeRole, activeOrg.id]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    const stableId = regParticipantId.trim() || `${activeOrg.id}-${Date.now().toString(36)}`;
    const res = registerForEvent({
      eventId: selectedEvent.id,
      participantId: stableId,
      participantKey: stableId,
      participantName: regName,
      participantCount: regCount,
      registrationType: regType,
      companyId: regType === 'company' || regType === 'employee' || regType === 'sponsor' ? activeOrg.id : undefined,
      consentConfirmed: regConsent,
    });
    if (!res.ok) {
      toast(res.error || 'Không thể đăng ký', 'warning');
      return;
    }
    toast(
      `Đăng ký ${res.registration?.status === 'waitlisted' ? 'danh sách chờ' : 'thành công'} (x${res.registration?.participantCount || 1})${res.registration?.bibNumber ? ` · BIB ${res.registration.bibNumber}` : ''}`,
      'success'
    );
    setRegName('');
    setRegCount(1);
    setRegConsent(false);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const ev = createEvent({
      title: newTitle,
      kind: newKind,
      format: 'hybrid',
      date: newDate,
      timeRange: '08:30 – 11:30',
      venue: `Địa điểm khu vực ${newCity} (DEMO)`,
      city: newCity,
      capacity: newCap,
      organizer: 'Organizer Studio DEMO',
      summary: newSummary || 'Sự kiện được tạo từ Event Organizer Studio (DEMO).',
    });
    setSelectedEventId(ev.id);
    setTab('list');
    setNewTitle('');
    setNewSummary('');
    toast(`Đã xuất bản sự kiện "${ev.title}" (DEMO).`, 'success');
  };

  const totalRegs = events.reduce((s, e) => s + e.registeredCount, 0);
  const totalCap = events.reduce((s, e) => s + e.capacity, 0);
  const megaDayEvent = events.find((e) => e.kind === 'mega_day') || events[0];

  if (unknownSlug) {
    return (
      <div className="max-w-[760px] mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-xs font-mono font-bold text-[#FF7500]">404 · EVENT NOT FOUND</p>
        <h1 className="text-2xl font-bold text-[#101828]">Không tìm thấy sự kiện "{slug}"</h1>
        <p className="text-sm text-[#475467]">Sự kiện có thể đã đổi đường dẫn hoặc chưa được xuất bản trong hệ thống Canonical Event Engine.</p>
        <button type="button" onClick={() => navigate('/events')} className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">
          Quay lại danh sách sự kiện
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 Unified Event Engine · V10.0</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Sự kiện Doanh nghiệp, Thể thao, Mega Day & Giải thưởng</h1>
          <p className="text-sm text-[#475467]">
            Một thực thể sự kiện duy nhất cho giao thương, triển lãm, hội thảo, chạy bộ, thể thao, gia đình và hiến máu. Không lưu trữ hồ sơ y tế, không cá cược và không bán giải thưởng.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/community')}
          className="h-10 px-4 bg-[#067647] text-white text-xs font-semibold rounded-md cursor-pointer"
        >
          Mở Community Impact Hub →
        </button>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {[
          { id: 'list', label: `Tất cả sự kiện (${events.length})` },
          { id: 'calendar', label: 'Lịch sự kiện' },
          { id: 'map', label: 'Bản đồ' },
          { id: 'studio', label: 'Organizer Studio' },
          { id: 'mega_day', label: 'Mega Day 2027' },
          { id: 'awards', label: `Giải thưởng (${awards.length})` },
          { id: 'analytics', label: 'Phân tích' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as EventsTab)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              tab === item.id ? 'bg-[#101828] text-white' : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'list' && selectedEvent && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {events.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedEventId(ev.id)}
                className={`w-full text-left p-4 rounded-lg border cursor-pointer transition-colors ${
                  selectedEvent.id === ev.id ? 'bg-[#EFF8FF] border-[#155EEF]' : 'bg-white border-[#E4E7EC] hover:border-[#155EEF]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[#FF7500] uppercase">{ev.kind} · {ev.format}</span>
                  <span className="font-mono text-[#667085]">{ev.registeredCount}/{ev.capacity}</span>
                </div>
                <h2 className="text-sm font-bold text-[#101828] mt-1">{ev.title}</h2>
                <p className="text-xs text-[#667085] mt-0.5">{ev.date} · {ev.city}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E7EC] pb-4">
              <div>
                <span className="px-2 py-0.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded font-mono text-[11px]">
                  {selectedEvent.status} · DEMO EVENT
                </span>
                <h2 className="text-xl font-bold text-[#101828] mt-1.5">{selectedEvent.title}</h2>
                <p className="text-[#475467] mt-1 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#155EEF]" /> {selectedEvent.date} · {selectedEvent.timeRange}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#155EEF]" /> {selectedEvent.venue}</span>
                </p>
              </div>
              <QrCodeSvg code={`BIZBOX-EVT:${selectedEvent.slug}`} size={64} />
            </div>

            <p className="text-sm text-[#344054]">{selectedEvent.summary}</p>

            {selectedEvent.privacyNote && (
              <div className="p-3.5 bg-[#FFF4E5] border border-[#FDB022] rounded text-[#7A2E0E] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span><strong>Bảo mật & Đạo đức:</strong> {selectedEvent.privacyNote}</span>
              </div>
            )}

            {selectedEvent.routeNote && (
              <div className="p-3 bg-[#EFF8FF] border border-[#B2DDFF] rounded text-[#175CD3]">
                {selectedEvent.routeNote}
              </div>
            )}

            {selectedEvent.raceCategories && (
              <div className="flex flex-wrap gap-2">
                {selectedEvent.raceCategories.map((cat) => (
                  <span key={cat} className="px-2.5 py-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded font-semibold">{cat}</span>
                ))}
              </div>
            )}

            {selectedEvent.sportsFixtures && (
              <div className="space-y-1.5">
                <p className="font-bold text-[#101828]">Lịch thi đấu giao hữu (không cá cược):</p>
                {selectedEvent.sportsFixtures.map((fx) => (
                  <div key={fx.match} className="p-2.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded flex justify-between">
                    <span>{fx.match}</span>
                    <span className="font-mono text-[#667085]">{fx.time} · {fx.court}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Sponsorship Slots */}
            {selectedEvent.sponsorshipSlots.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E4E7EC]">
                <p className="font-bold text-[#101828]">Cơ hội Tài trợ (Hiển thị nhãn Sponsored minh bạch)</p>
                {selectedEvent.sponsorshipSlots.map((sl) => (
                  <div key={sl.id} className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#101828]">{sl.title} <span className="font-mono text-[10px] text-[#667085]">({sl.status})</span></p>
                      <p className="text-[11px] text-[#475467]">{sl.deliverables}{sl.sponsorName ? ` · Đơn vị: ${sl.sponsorName}` : ''}</p>
                    </div>
                    {sl.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => {
                          pledgeSponsorship(selectedEvent.id, sl.id, activeOrg.id, activeOrg.name);
                          toast(`Đã ghi nhận cam kết tài trợ DEMO cho ${activeOrg.name} (đã đồng bộ sang Interlink Engine).`, 'success');
                        }}
                        className="h-8 px-3 bg-[#FF7500] text-white font-semibold rounded cursor-pointer"
                      >
                        Đăng ký tài trợ
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 8-type Registration Form — V10 stable participant ID & group capacity */}
            <form onSubmit={handleRegister} className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg space-y-3">
              <p className="font-bold text-[#101828] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#155EEF]" /> Đăng ký tham dự (Theo ID ổn định · Hỗ trợ nhóm)
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={regParticipantId}
                  onChange={(e) => setRegParticipantId(e.target.value)}
                  placeholder="Mã định danh (Person/Org ID) *"
                  className="h-9 px-3 border border-[#D0D5DD] rounded bg-white font-mono"
                />
                <input
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Tên hiển thị (cho phép trùng tên khác ID) *"
                  className="h-9 px-3 border border-[#D0D5DD] rounded bg-white"
                />
                <select
                  value={regType}
                  onChange={(e) => setRegType(e.target.value as EventRegistrationType)}
                  className="h-9 px-2 border border-[#D0D5DD] rounded bg-white"
                >
                  {(['individual', 'company', 'team', 'employee', 'family', 'volunteer', 'exhibitor', 'sponsor'] as const).map((rt) => (
                    <option key={rt} value={rt}>{rt}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={regCount}
                  onChange={(e) => setRegCount(Math.max(1, Number(e.target.value) || 1))}
                  placeholder="Số người tham dự"
                  className="h-9 px-3 border border-[#D0D5DD] rounded bg-white font-mono"
                />
              </div>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={regConsent} onChange={(e) => setRegConsent(e.target.checked)} className="mt-0.5 accent-[#155EEF]" />
                <span>Tôi đồng ý quy định tham dự, an toàn và bảo mật của sự kiện DEMO (Tổ chức: {activeOrg.name}).</span>
              </label>
              <button type="submit" className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
                Xác nhận đăng ký
              </button>
            </form>

            {/* Registrations Check-in & Waitlist Cancel/Promote */}
            <div className="space-y-1.5">
              <p className="font-bold text-[#101828] flex items-center gap-1.5"><QrCode className="w-4 h-4 text-[#155EEF]" /> Danh sách Check-in & Hủy/Nâng hạng chờ</p>
              {eventRegistrations.filter((r) => r.eventId === selectedEvent.id).length === 0 ? (
                <p className="text-[#667085]">Chưa có lượt đăng ký mới trong phiên này.</p>
              ) : (
                eventRegistrations
                  .filter((r) => r.eventId === selectedEvent.id)
                  .map((r) => (
                    <div key={r.id} className="p-2.5 border border-[#E4E7EC] rounded flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>{r.participantName}</strong>{' '}
                        <span className="font-mono text-[10px] text-[#667085]">({r.participantId || r.participantKey})</span> · {r.registrationType} x{r.participantCount || 1}
                        {r.bibNumber ? ` · BIB ${r.bibNumber}` : ''} · <strong className="uppercase text-[10px]">{r.status}</strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        {r.status === 'checked_in' ? (
                          <span className="text-[#067647] font-semibold inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Đã check-in</span>
                        ) : r.status === 'confirmed' ? (
                          <button type="button" onClick={() => checkInRegistration(r.id)} className="h-7 px-2.5 bg-[#101828] text-white rounded text-[11px] cursor-pointer">Check-in QR</button>
                        ) : null}
                        {r.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = cancelEventRegistration(r.id);
                              toast(res.promotedId ? `Đã hủy và tự động nâng hạng chờ (${res.promotedId}).` : 'Đã hủy đăng ký.', 'info');
                            }}
                            className="h-7 px-2 border border-[#D0D5DD] text-[#B42318] rounded text-[11px] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" /> Hủy
                          </button>
                        )}
                      </div>
                    </div>
                  ))
              )}
            </div>

            {/* Contextual Interlink Panel (Phase 106) */}
            <div className="space-y-1.5 pt-2 border-t border-[#E4E7EC]">
              <p className="font-bold text-[#101828] flex items-center gap-1.5">
                <GitFork className="w-3.5 h-3.5 text-[#155EEF]" /> Liên kết hệ sinh thái được phép xem ({eventInterlinks.length})
              </p>
              {eventInterlinks.length === 0 ? (
                <p className="text-[#667085]">Chưa có liên kết công khai/thành viên cho sự kiện này.</p>
              ) : (
                <div className="space-y-1">
                  {eventInterlinks.slice(0, 5).map((il) => (
                    <div key={il.id} className="px-2.5 py-1.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded flex justify-between gap-2 text-[11px]">
                      <span>{il.sourceLabel} → {il.targetLabel}</span>
                      <span className="font-mono text-[#155EEF]">{il.relationType}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'calendar' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[640px]">
            <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
              <tr>
                <th className="py-3 px-4">Ngày</th>
                <th className="py-3 px-3">Sự kiện</th>
                <th className="py-3 px-3">Loại</th>
                <th className="py-3 px-3">Địa điểm</th>
                <th className="py-3 px-4 text-right">Đăng ký</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {[...events].sort((a, b) => a.date.localeCompare(b.date)).map((ev) => (
                <tr key={ev.id} className="hover:bg-[#F5F7FA]/60">
                  <td className="py-3 px-4 font-mono whitespace-nowrap">{ev.date}</td>
                  <td className="py-3 px-3 font-bold text-[#101828]">{ev.title}</td>
                  <td className="py-3 px-3 text-[#155EEF]">{ev.kind}</td>
                  <td className="py-3 px-3 text-[#475467]">{ev.city}</td>
                  <td className="py-3 px-4 text-right font-mono">{ev.registeredCount}/{ev.capacity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'map' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
          <p className="text-xs text-[#475467]">Bản đồ OpenStreetMap (tọa độ khu vực DEMO — không phải lộ trình/địa điểm thương mại đã cấp phép).</p>
          <Suspense fallback={<div className="h-[420px] bg-[#F5F7FA] rounded animate-pulse" />}>
            <BizboxMap
              markers={events.map((e) => ({
                id: e.id,
                title: e.title,
                subtitle: `${e.date} · ${e.venue}`,
                badgeText: 'EV',
                category: e.kind === 'mega_day' ? 'instant' : 'service',
                coord: e.coord,
                isDemoCoord: true,
              }))}
              heightClass="h-[420px]"
            />
          </Suspense>
        </div>
      )}

      {tab === 'studio' && (
        <form onSubmit={handleCreateEvent} className="max-w-xl bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4 text-xs">
          <h2 className="text-base font-bold text-[#101828] flex items-center gap-2"><Plus className="w-4 h-4 text-[#155EEF]" /> Event Organizer Studio</h2>
          <label className="block space-y-1"><span className="font-semibold">Tên sự kiện *</span><input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-semibold">Loại sự kiện</span>
              <select value={newKind} onChange={(e) => setNewKind(e.target.value as UnifiedEventKind)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                {(['networking', 'trade_fair', 'exhibition', 'workshop', 'seminar', 'sports', 'marathon', 'environment', 'blood_donation', 'family', 'culture', 'charity'] as const).map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1"><span className="font-semibold">Ngày tổ chức</span><input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1"><span className="font-semibold">Thành phố</span><input value={newCity} onChange={(e) => setNewCity(e.target.value)} className="w-full h-9 px-3 border border-[#D0D5DD] rounded" /></label>
            <label className="space-y-1"><span className="font-semibold">Sức chứa</span><input type="number" value={newCap} onChange={(e) => setNewCap(Number(e.target.value))} className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" /></label>
          </div>
          <label className="block space-y-1"><span className="font-semibold">Mô tả</span><textarea rows={3} value={newSummary} onChange={(e) => setNewSummary(e.target.value)} className="w-full p-2.5 border border-[#D0D5DD] rounded" /></label>
          <button type="submit" className="h-10 px-5 bg-[#155EEF] text-white font-semibold rounded-md cursor-pointer">Xuất bản sự kiện DEMO</button>
        </form>
      )}

      {tab === 'mega_day' && megaDayEvent && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E7EC] pb-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7500]"><Sparkles className="w-4 h-4" /> Sự kiện thường niên hợp nhất (DEMO)</span>
              <h2 className="text-2xl font-bold text-[#101828] mt-1">{megaDayEvent.title}</h2>
              <p className="text-sm text-[#475467] mt-1">{megaDayEvent.summary}</p>
            </div>
            <button type="button" onClick={() => { setSelectedEventId(megaDayEvent.id); setTab('list'); }} className="h-10 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">Đăng ký ngay</button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              { label: 'Triển lãm số', desc: 'Tái sử dụng hồ sơ doanh nghiệp canonical', path: '/exhibitions' },
              { label: 'Power Teams', desc: 'Trình diễn giải pháp liên ngành', path: '/power-teams' },
              { label: 'Cộng đồng', desc: 'Gắn kết chiến dịch Green Day & Run for Good', path: '/community' },
              { label: 'Vinh danh', desc: 'Giải thưởng minh bạch dựa trên chứng cứ', path: '/impact-awards' },
            ].map((b) => (
              <button key={b.label} type="button" onClick={() => navigate(b.path)} className="text-left p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg hover:border-[#155EEF] cursor-pointer">
                <p className="font-bold text-[#101828] text-sm">{b.label}</p>
                <p className="text-[#475467] mt-1">{b.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'awards' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = submitAwardNomination({
                domain: 'social_impact',
                category: nomCategory,
                nomineeId: activeOrg.id,
                nomineeName: nomName,
                nominatorName: `Đại diện ${activeOrg.name}`,
                evidenceSummary: nomEvidence || 'Hồ sơ đóng góp đã xác minh DEMO.',
                conflictDeclared: nomConflict,
              });
              toast(res.ok ? 'Đã gửi đề cử giải thưởng minh bạch.' : res.error || 'Lỗi', res.ok ? 'success' : 'warning');
              setNomEvidence('');
              setNomConflict(false);
            }}
            className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs"
          >
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2"><Trophy className="w-4 h-4 text-[#FF7500]" /> Đề cử Giải thưởng (Không mua bán giải)</h2>
            <select value={nomCategory} onChange={(e) => setNomCategory(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
              {['Business for Good', 'Entrepreneur for Good', 'Green Business', 'Volunteer Champion', 'Community Leadership', 'Social Innovation', 'Impact Power Team', 'Impact Club of the Year', 'Sustainable Partner', 'Lifetime Impact'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input value={nomName} onChange={(e) => setNomName(e.target.value)} placeholder="Tên đơn vị/cá nhân được đề cử" className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
            <textarea rows={2} value={nomEvidence} onChange={(e) => setNomEvidence(e.target.value)} placeholder="Tóm tắt bằng chứng xác minh..." className="w-full p-2.5 border border-[#D0D5DD] rounded" />
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={nomConflict} onChange={(e) => setNomConflict(e.target.checked)} className="mt-0.5 accent-[#155EEF]" />
              <span>Xác nhận khai báo xung đột lợi ích (Conflict of Interest).</span>
            </label>
            <button type="submit" className="w-full h-9 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">Gửi đề cử</button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {awards.map((a) => (
              <div key={a.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-bold text-[#155EEF]"><Award className="w-3.5 h-3.5" /> {a.category}</span>
                  <span className="font-mono text-[#667085]">{a.status}</span>
                </div>
                <p className="text-sm font-bold text-[#101828]">{a.nomineeName}</p>
                <p className="text-[#475467]">{a.evidenceSummary}</p>
                <p className="text-[11px] text-[#067647]">Đã xác nhận: Không phải giải thưởng trả phí (isPaidAward: false)</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'analytics' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {[
            { label: 'Tổng sự kiện DEMO', value: String(events.length) },
            { label: 'Tổng lượt đăng ký mẫu', value: String(totalRegs) },
            { label: 'Tỷ lệ lấp đầy sức chứa', value: `${totalCap > 0 ? Math.round((totalRegs / totalCap) * 100) : 0}%` },
            { label: 'Đề cử giải thưởng', value: String(awards.length) },
          ].map((k) => (
            <div key={k.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-[#667085]">{k.label}</p>
              <p className="text-2xl font-bold font-mono text-[#101828] mt-1">{k.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

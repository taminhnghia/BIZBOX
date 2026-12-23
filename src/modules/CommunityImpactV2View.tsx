import { useState } from 'react';
import { CalendarDays, HeartHandshake, QrCode, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { V122_TEXT } from '../lib/v122I18n';
import {
  COMMUNITY_EVENT_TYPE_LABELS,
  DEMO_COMMUNITY_EVENTS_V2,
  registerForEventV2,
  verifyQrCheckin,
  type CommunityEventV2,
} from '../lib/communityEventsV2Engine';

type Tab = 'events' | 'calendar' | 'roles' | 'compliance';

export function CommunityImpactV2View() {
  const { locale, toast } = useApp();
  const tx = V122_TEXT[locale].community;
  const cx = V122_TEXT[locale].common;
  const demoNotice = V122_TEXT[locale].demoNotice;

  const [tab, setTab] = useState<Tab>('events');
  const [events, setEvents] = useState<CommunityEventV2[]>(DEMO_COMMUNITY_EVENTS_V2);

  const handleRegister = (id: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== id) return ev;
        const res = registerForEventV2(ev);
        toast(`${res.status}: ${ev.title}`, 'success');
        return res.event;
      })
    );
  };

  const handleCheckin = (id: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== id) return ev;
        const res = verifyQrCheckin(ev, ev.qrCheckinSecretTag);
        if (res.ok && res.event) {
          toast(`${tx.checkinAction}: ${ev.id}`, 'success');
          return res.event;
        }
        return ev;
      })
    );
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#FF7500] inline-flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4" />
            BIZBOX 360 V12.2
          </p>
          <h1 className="text-2xl font-bold text-[#101828]">{tx.title}</h1>
          <p className="text-sm text-[#475467]">{tx.subtitle}</p>
        </div>
        <p className="text-xs text-[#667085]">{demoNotice}</p>
      </header>

      <div className="flex flex-wrap gap-2 border-b border-[#E4E7EC] pb-3">
        {(
          [
            ['events', tx.tabEvents],
            ['calendar', tx.tabCalendar],
            ['roles', tx.tabRoles],
            ['compliance', tx.tabCompliance],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`h-9 px-4 rounded-md text-xs font-semibold cursor-pointer ${
              tab === id ? 'bg-[#155EEF] text-white' : 'bg-white border border-[#D0D5DD] text-[#344054]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'events' && (
        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((ev) => (
            <article key={ev.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-[#155EEF]">{COMMUNITY_EVENT_TYPE_LABELS[ev.type][locale]}</p>
                <h2 className="text-sm font-bold text-[#101828]">{ev.title}</h2>
                <p className="text-xs text-[#667085] inline-flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {ev.date} · {ev.city}
                </p>
                <p className="text-xs text-[#344054] tabular-nums">
                  {tx.capacityLabel}: {ev.registeredCount}/{ev.capacity} · {cx.qrCountLabel}: {ev.checkedInCount}
                </p>
                {ev.type === 'blood_donation' && (
                  <p className="text-[11px] p-2 rounded bg-[#FFF4E5] border border-[#FDB022] text-[#7A2E0E]">
                    {tx.bloodGuardNotice}
                  </p>
                )}
                {ev.routeStatus === 'demo_route_not_official' && (
                  <p className="text-[11px] p-2 rounded bg-[#F5F7FA] border border-[#E4E7EC] text-[#475467]">
                    {tx.outdoorDemoNotice}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E4E7EC]">
                <button type="button" onClick={() => handleRegister(ev.id)} className="h-8 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">
                  {tx.registerAction}
                </button>
                <button type="button" onClick={() => handleCheckin(ev.id)} className="h-8 bg-[#101828] text-white text-xs font-semibold rounded-md inline-flex items-center justify-center gap-1 cursor-pointer">
                  <QrCode className="w-3.5 h-3.5" />
                  {tx.checkinAction}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'calendar' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg divide-y divide-[#E4E7EC]">
          {[...events].sort((a, b) => a.date.localeCompare(b.date)).map((ev) => (
            <div key={ev.id} className="p-4 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono font-semibold text-[#155EEF] w-24 shrink-0">{ev.date}</span>
                <span className="font-semibold text-[#101828]">{ev.title}</span>
              </div>
              <span className="text-[#667085] shrink-0">{ev.city} · {cx.eventStages[ev.stage] || ev.stage}</span>
            </div>
          ))}
        </section>
      )}

      {tab === 'roles' && (
        <section className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {(['organizer', 'sponsor', 'participant', 'volunteer', 'partner'] as const).map((r) => (
            <div key={r} className="bg-white border border-[#E4E7EC] rounded-lg p-5 text-center space-y-1">
              <p className="text-sm font-bold text-[#101828]">{tx.roles[r]}</p>
            </div>
          ))}
        </section>
      )}

      {tab === 'compliance' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3 text-xs text-[#344054]">
          <p className="font-bold text-[#101828] inline-flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#FF7500]" />
            {tx.tabCompliance}
          </p>
          <p>• {tx.bloodGuardNotice}</p>
          <p>• {tx.outdoorDemoNotice}</p>
          <p>• {tx.noAutoRewardNotice}</p>
        </section>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Building2, CalendarCheck, CheckCircle2, AlertTriangle, ShieldAlert, Users, Plug } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { V122_TEXT } from '../lib/v122I18n';
import {
  approveBrokerCommission,
  calculateRentalEstimate,
  createSpaceBookingAtomic,
  DEMO_OFFICE_SPACES,
  disputeBrokerCommission,
  INITIAL_DEMO_BOOKINGS,
  OFFICE_CATEGORY_LABELS,
  OFFICE_SPACE_CATEGORIES,
  type OfficeSpaceCategory,
  type RentalBillingUnit,
  type SpaceBookingRecord,
} from '../lib/officeSpaceEngine';
import { formatVND } from '../lib/tokens';

type Tab = 'spaces' | 'bookings' | 'dashboards' | 'connectors';

export function OfficeSpaceEngineView() {
  const { locale, activeOrg, toast } = useApp();
  const tx = V122_TEXT[locale].office;
  const cx = V122_TEXT[locale].common;
  const demoNotice = V122_TEXT[locale].demoNotice;

  const [tab, setTab] = useState<Tab>('spaces');
  const [catFilter, setCatFilter] = useState<'all' | OfficeSpaceCategory>('all');
  const [billingUnit, setBillingUnit] = useState<RentalBillingUnit>('monthly');
  const [bookings, setBookings] = useState<SpaceBookingRecord[]>(INITIAL_DEMO_BOOKINGS);
  const [startDate, setStartDate] = useState('2027-03-01');
  const [endDate, setEndDate] = useState('2027-03-31');

  const filteredSpaces = useMemo(
    () =>
      catFilter === 'all'
        ? DEMO_OFFICE_SPACES
        : DEMO_OFFICE_SPACES.filter((s) => s.category === catFilter),
    [catFilter]
  );

  const handleBookSample = (spaceId: string) => {
    const space = DEMO_OFFICE_SPACES.find((s) => s.id === spaceId);
    if (!space) return;
    const res = createSpaceBookingAtomic(bookings, space, {
      id: `BKG-${Date.now().toString().slice(-5)}`,
      tenantOrgId: activeOrg.id,
      billingUnit,
      startIso: startDate,
      endIso: endDate,
      unitsCount: 1,
      brokerId: 'brk-demo-sample',
      brokerName: tx.dashboardRoles.broker,
    });
    if (!res.ok || !res.booking) {
      toast(res.error || 'Conflict', 'warning');
      return;
    }
    setBookings((prev) => [res.booking!, ...prev]);
    toast(`${tx.bookSample}: ${res.booking.id}`, 'success');
    setTab('bookings');
  };

  const handleApproveComm = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;
    const res = approveBrokerCommission(target, 'checker-finance', 'maker-broker');
    if (!res.ok || !res.booking) {
      toast(res.error || 'Blocked', 'warning');
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? res.booking! : b)));
    toast(tx.approveCommission, 'success');
  };

  const handleDisputeComm = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? disputeBrokerCommission(b) : b))
    );
    toast(tx.disputeCommission, 'warning');
  };

  const billingLabels: Record<RentalBillingUnit, string> = {
    hourly: tx.billingHourly,
    daily: tx.billingDaily,
    monthly: tx.billingMonthly,
    yearly: tx.billingYearly,
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              BIZBOX 360 V12.2
            </p>
            <h1 className="text-2xl font-bold text-[#101828]">{tx.title}</h1>
            <p className="text-sm text-[#475467]">{tx.subtitle}</p>
          </div>
          <div className="text-xs bg-[#FFF4E5] border border-[#FDB022] text-[#7A2E0E] rounded-md px-3.5 py-2.5 max-w-sm">
            {tx.paymentDisabledNote}
          </div>
        </div>
        <p className="text-xs text-[#667085]">{demoNotice}</p>
      </header>

      <div className="flex flex-wrap items-center gap-2 border-b border-[#E4E7EC] pb-3">
        {(
          [
            ['spaces', tx.tabSpaces],
            ['bookings', tx.tabBookings],
            ['dashboards', tx.tabDashboards],
            ['connectors', tx.tabConnectors],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`h-9 px-4 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
              tab === id
                ? 'bg-[#155EEF] text-white'
                : 'bg-white border border-[#D0D5DD] text-[#344054] hover:border-[#155EEF]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'spaces' && (
        <section className="space-y-4">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'all' | OfficeSpaceCategory)}
              className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
            >
              <option value="all">{tx.allCategories} ({DEMO_OFFICE_SPACES.length})</option>
              {OFFICE_SPACE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{OFFICE_CATEGORY_LABELS[c][locale]}</option>
              ))}
            </select>
            <select
              value={billingUnit}
              onChange={(e) => setBillingUnit(e.target.value as RentalBillingUnit)}
              className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
            >
              {(['hourly', 'daily', 'monthly', 'yearly'] as RentalBillingUnit[]).map((u) => (
                <option key={u} value={u}>{billingLabels[u]}</option>
              ))}
            </select>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSpaces.map((sp) => {
              const est = calculateRentalEstimate(sp, billingUnit, 1);
              return (
                <article key={sp.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-[#155EEF]">
                      {OFFICE_CATEGORY_LABELS[sp.category][locale]}
                    </p>
                    <h2 className="text-sm font-bold text-[#101828]">{sp.title}</h2>
                    <p className="text-xs text-[#667085]">{sp.district}, {sp.city}</p>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-[#475467] pt-1">
                      <span>{tx.areaLabel}: <strong>{sp.areaM2} m²</strong></span>
                      <span>{tx.capacityLabel}: <strong>{sp.capacityPersons}</strong></span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {sp.facilities.slice(0, 3).map((f) => (
                        <span key={f} className="text-[10px] px-2 py-0.5 rounded bg-[#F5F7FA] border border-[#E4E7EC] text-[#344054]">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#E4E7EC] space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#667085]">{tx.totalEstimateLabel} ({billingLabels[billingUnit]})</span>
                      <span className="font-bold text-[#101828] tabular-nums">{formatVND(est.baseRentVnd)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[#667085]">
                      <span>{tx.depositLabel}</span>
                      <span className="tabular-nums">{formatVND(est.depositVnd)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBookSample(sp.id)}
                      className="w-full h-9 mt-1 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
                    >
                      {tx.bookSample}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'bookings' && (
        <section className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#101828]">{b.id}</span>
                  <span className="px-2 py-0.5 rounded bg-[#F5F7FA] border border-[#E4E7EC] text-[#344054] font-medium">
                    {cx.rentalStages[b.stage] || b.stage}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#EFF4FF] text-[#155EEF] font-medium">
                    {tx.brokerStatus[b.brokerStatus]}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#101828]">{b.spaceTitle}</p>
                <p className="text-xs text-[#667085] inline-flex items-center gap-1.5">
                  <CalendarCheck className="w-3.5 h-3.5" />
                  {b.startIso} → {b.endIso} · {formatVND(b.estimatedTotalVnd)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleApproveComm(b.id)}
                  className="h-8 px-3 bg-[#101828] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {tx.approveCommission}
                </button>
                <button
                  type="button"
                  onClick={() => handleDisputeComm(b.id)}
                  className="h-8 px-3 bg-white border border-[#F04438] text-[#B42318] text-xs font-semibold rounded-md inline-flex items-center gap-1 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {tx.disputeCommission}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === 'dashboards' && (
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {([
            [tx.dashboardRoles.landlord, DEMO_OFFICE_SPACES.length],
            [tx.dashboardRoles.operator, 4],
            [tx.dashboardRoles.tenant, bookings.length],
            [tx.dashboardRoles.broker, bookings.filter((b) => b.brokerStatus !== 'none').length],
          ] as [string, number][]).map(([roleLabel, count]) => (
            <div key={roleLabel} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
              <Users className="w-4 h-4 text-[#155EEF]" />
              <p className="text-sm font-bold text-[#101828]">{roleLabel}</p>
              <p className="text-2xl font-bold text-[#101828] tabular-nums">{count}</p>
            </div>
          ))}
        </section>
      )}

      {tab === 'connectors' && (
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {['NESTRA', 'NESTRA Pro', 'NTrip', 'NTrip Pro'].map((name) => (
            <div key={name} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
              <Plug className="w-4 h-4 text-[#FF7500]" />
              <h3 className="text-sm font-bold text-[#101828]">{name}</h3>
              <p className="text-xs text-[#667085]">{tx.connectorNote}</p>
              <p className="text-[11px] font-semibold text-[#7A2E0E] inline-flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                {cx.notConnected}
              </p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

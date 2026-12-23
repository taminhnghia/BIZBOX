import { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Lock, Scale } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { V122_TEXT } from '../lib/v122I18n';
import {
  approveFundLedgerEntry,
  computeSimulatedAllocationAmounts,
  DEFAULT_ILLUSTRATIVE_ALLOCATION,
  DEMO_REVENUE_ENTRIES_V2,
  FUND_LEDGER_LABELS,
  INITIAL_DEMO_FUND_LEDGERS,
  REVENUE_STREAM_LABELS,
  summarizeSimulatedRevenue,
  validateAllocationScenario,
  type FundAllocationScenario,
  type SimulatedFundLedgerEntry,
} from '../lib/revenueFundV2Engine';
import { formatVND } from '../lib/tokens';

type Tab = 'revenue' | 'funds' | 'ledgers' | 'approvals';

export function RevenueFundV2View() {
  const { locale, toast } = useApp();
  const tx = V122_TEXT[locale].finance;
  const demoNotice = V122_TEXT[locale].demoNotice;

  const [tab, setTab] = useState<Tab>('revenue');
  const [scenario, setScenario] = useState<FundAllocationScenario>(DEFAULT_ILLUSTRATIVE_ALLOCATION);
  const [ledgers, setLedgers] = useState<SimulatedFundLedgerEntry[]>(INITIAL_DEMO_FUND_LEDGERS);

  const summary = useMemo(() => summarizeSimulatedRevenue(DEMO_REVENUE_ENTRIES_V2), []);
  const allocCheck = useMemo(() => validateAllocationScenario(scenario), [scenario]);
  const allocAmounts = useMemo(
    () => (allocCheck.valid ? computeSimulatedAllocationAmounts(summary.netRevenueVnd, scenario) : null),
    [allocCheck.valid, summary.netRevenueVnd, scenario]
  );

  const handleApproveLedger = (id: string) => {
    const entry = ledgers.find((l) => l.id === id);
    if (!entry) return;
    const res = approveFundLedgerEntry(entry, 'independent-finance-checker');
    if (!res.ok || !res.entry) {
      toast(res.error || 'Blocked', 'warning');
      return;
    }
    setLedgers((prev) => prev.map((l) => (l.id === id ? res.entry! : l)));
    toast(tx.approveAllocation, 'success');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" />
              BIZBOX 360 V12.2
            </p>
            <h1 className="text-2xl font-bold text-[#101828]">{tx.title}</h1>
            <p className="text-sm text-[#475467]">{tx.subtitle}</p>
          </div>
          <div className="text-xs bg-[#FFF4E5] border border-[#FDB022] text-[#7A2E0E] rounded-md px-3.5 py-2.5 max-w-sm space-y-1">
            <p className="font-semibold">{tx.simulationBanner}</p>
            <p>{tx.noMlmNotice}</p>
          </div>
        </div>
        <p className="text-xs text-[#667085]">{demoNotice} · {tx.noRealMoneyNotice}</p>
      </header>

      <div className="flex flex-wrap gap-2 border-b border-[#E4E7EC] pb-3">
        {(
          [
            ['revenue', tx.tabRevenue],
            ['funds', tx.tabFunds],
            ['ledgers', tx.tabLedgers],
            ['approvals', tx.tabApprovals],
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

      {tab === 'revenue' && (
        <section className="space-y-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              [tx.grossRevenue, formatVND(summary.grossRevenueVnd)],
              [tx.netRevenue, formatVND(summary.netRevenueVnd)],
              [tx.grossMargin, `${summary.grossMarginPct}%`],
              [tx.estProfit, formatVND(summary.estimatedProfitVnd)],
            ].map(([label, val]) => (
              <div key={label} className="bg-white border border-[#E4E7EC] rounded-lg p-4">
                <p className="text-xs text-[#667085]">{label}</p>
                <p className="text-xl font-bold text-[#101828] tabular-nums mt-1">{val}</p>
              </div>
            ))}
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">{tx.tabRevenue}</th>
                  <th className="p-3">{tx.grossRevenue}</th>
                  <th className="p-3">{tx.refunds}</th>
                  <th className="p-3">{tx.operatingCosts}</th>
                  <th className="p-3">{tx.contributionMargin}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {DEMO_REVENUE_ENTRIES_V2.map((r, i) => (
                  <tr key={r.id}>
                    <td className="p-3 tabular-nums text-[#667085]">{i + 1}</td>
                    <td className="p-3 font-semibold text-[#101828]">{REVENUE_STREAM_LABELS[r.stream][locale]}</td>
                    <td className="p-3 tabular-nums">{formatVND(r.grossVnd)}</td>
                    <td className="p-3 tabular-nums">{formatVND(r.refundsVnd)}</td>
                    <td className="p-3 tabular-nums">{formatVND(r.operatingCostVnd)}</td>
                    <td className="p-3 tabular-nums font-semibold text-[#155EEF]">{formatVND(r.grossVnd - r.refundsVnd - r.directCostVnd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'funds' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {([
              'operatingActivitiesPct',
              'platformDevelopmentPct',
              'reserveFundPct',
              'recognitionRewardsPct',
              'communityCsrPct',
              'unallocatedSurplusPct',
            ] as (keyof FundAllocationScenario)[]).map((key) => (
              <label key={key} className="space-y-1 text-xs">
                <span className="font-semibold text-[#344054]">{tx.allocationBuckets[key]} (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={scenario[key]}
                  onChange={(e) => setScenario((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md tabular-nums"
                />
              </label>
            ))}
          </div>
          <div className={`p-3 rounded-md border text-xs font-semibold flex items-center gap-2 ${
            allocCheck.valid ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]' : 'bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]'
          }`}>
            <Scale className="w-4 h-4" />
            {tx.allocationTotal}: {allocCheck.totalPct}% {!allocCheck.valid && `— ${tx.allocationMustBe100}`}
          </div>
          {allocAmounts && (
            <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
              {Object.entries(allocAmounts).filter(([k]) => k !== 'reconciledExact').map(([k, v]) => (
                <div key={k} className="p-3 rounded border border-[#E4E7EC] bg-[#F5F7FA]">
                  <p className="text-[#667085]">{tx.allocationAmountKeys[k as keyof typeof tx.allocationAmountKeys] || k}</p>
                  <p className="font-bold text-[#101828] tabular-nums mt-0.5">{formatVND(Number(v))}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {(tab === 'ledgers' || tab === 'approvals') && (
        <section className="grid md:grid-cols-2 gap-4">
          {ledgers.map((l) => (
            <div key={l.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[#667085]">{l.id}</span>
                <span className="font-semibold text-[#155EEF]">{tx.ledgerStatus[l.status]}</span>
              </div>
              <h3 className="text-sm font-bold text-[#101828]">{FUND_LEDGER_LABELS[l.ledgerId][locale]}</h3>
              <p className="text-lg font-bold text-[#101828] tabular-nums">{formatVND(l.amountVnd)}</p>
              <p className="text-[11px] text-[#667085] inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                {l.evidenceRef} · {l.period}
              </p>
              {l.status === 'draft' && (
                <button
                  type="button"
                  onClick={() => handleApproveLedger(l.id)}
                  className="mt-2 h-8 px-3 bg-[#101828] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {tx.approveAllocation}
                </button>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

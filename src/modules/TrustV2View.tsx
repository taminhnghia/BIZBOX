import { useState } from 'react';
import { ShieldCheck, AlertCircle, Scale } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { V122_TEXT } from '../lib/v122I18n';
import {
  DEMO_TRUST_V2_PROFILES,
  INITIAL_DEMO_APPEALS,
  INITIAL_DEMO_REVIEWS,
  moderateTrustAppeal,
  submitVerifiedReview,
  TRUST_DIMENSION_LABELS,
  type TrustAppealRecord,
  type TrustV2Dimension,
  type VerifiedReviewRecord,
} from '../lib/trustV2Engine';

type Tab = 'business' | 'representative' | 'reviews' | 'appeals';

export function TrustV2View() {
  const { locale, activeOrg, toast } = useApp();
  const tx = V122_TEXT[locale].trust;
  const cx = V122_TEXT[locale].common;
  const demoNotice = V122_TEXT[locale].demoNotice;

  const [tab, setTab] = useState<Tab>('business');
  const [reviews, setReviews] = useState<VerifiedReviewRecord[]>(INITIAL_DEMO_REVIEWS);
  const [appeals, setAppeals] = useState<TrustAppealRecord[]>(INITIAL_DEMO_APPEALS);
  const [txRef, setTxRef] = useState('PO-DEMO-2026-205');
  const [dim, setDim] = useState<TrustV2Dimension>('product_service_quality');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [conflict, setConflict] = useState(false);
  const [conflictNote, setConflictNote] = useState('');

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitVerifiedReview(reviews, {
      targetProfileId: 'trv2-biz-ergoviet',
      reviewerOrgId: activeOrg.id,
      reviewerLabel: activeOrg.name,
      transactionRef: txRef,
      dimension: dim,
      rating,
      comment,
      conflictOfInterest: conflict,
      conflictNote,
    });
    if (!res.ok || !res.review) {
      toast(res.error || 'Error', 'warning');
      return;
    }
    setReviews((prev) => [res.review!, ...prev]);
    setComment('');
    toast(tx.submitReview, 'success');
  };

  const handleModerate = (id: string, decision: 'accepted_correction' | 'rejected') => {
    const target = appeals.find((a) => a.id === id);
    if (!target) return;
    const res = moderateTrustAppeal(target, 'independent-moderator', decision);
    if (!res.ok || !res.appeal) {
      toast(res.error || 'Blocked', 'warning');
      return;
    }
    setAppeals((prev) => prev.map((a) => (a.id === id ? res.appeal! : a)));
    toast(cx.appealStatuses[decision], 'info');
  };

  const profiles = DEMO_TRUST_V2_PROFILES.filter((p) =>
    tab === 'representative' ? p.entityType === 'representative' : p.entityType === 'business'
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              BIZBOX 360 V12.2
            </p>
            <h1 className="text-2xl font-bold text-[#101828]">{tx.title}</h1>
            <p className="text-sm text-[#475467]">{tx.subtitle}</p>
          </div>
          <div className="text-xs bg-[#F5F7FA] border border-[#E4E7EC] rounded-md px-3.5 py-2.5 max-w-sm text-[#344054] space-y-1">
            <p className="font-semibold">{tx.separateCommercialNote}</p>
            <p>{tx.noPurchaseGuarantee}</p>
          </div>
        </div>
        <p className="text-xs text-[#667085]">{demoNotice}</p>
      </header>

      <div className="flex flex-wrap gap-2 border-b border-[#E4E7EC] pb-3">
        {(
          [
            ['business', tx.tabBusiness],
            ['representative', tx.tabRepresentative],
            ['reviews', tx.tabReviews],
            ['appeals', tx.tabAppeals],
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

      {(tab === 'business' || tab === 'representative') && (
        <section className="space-y-5">
          {profiles.map((p) => (
            <article key={p.id} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#101828]">{p.entityName}</h2>
                  <p className="text-xs text-[#667085]">
                    {tx.versionLabel}: {p.calculationVersion} · {tx.updatedLabel}: {p.lastUpdated}
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded border border-[#E4E7EC] bg-[#F5F7FA]">
                    <p className="text-[#667085]">{tx.commercialGroup}</p>
                    <p className="font-bold text-[#101828] tabular-nums">{p.commercialScore ?? tx.insufficientEvidence}</p>
                  </div>
                  <div className="p-2.5 rounded border border-[#E4E7EC] bg-[#F5F7FA]">
                    <p className="text-[#667085]">{tx.communityGroup}</p>
                    <p className="font-bold text-[#101828] tabular-nums">{p.communityScore ?? tx.insufficientEvidence}</p>
                  </div>
                  <div className="p-2.5 rounded border border-[#E4E7EC] bg-[#F5F7FA]">
                    <p className="text-[#667085]">{tx.coverageLabel}</p>
                    <p className="font-bold text-[#155EEF] tabular-nums">{p.evidenceCoveragePct}%</p>
                  </div>
                  <div className="p-2.5 rounded border border-[#E4E7EC] bg-[#F5F7FA]">
                    <p className="text-[#667085]">{tx.confidenceLabel}</p>
                    <p className="font-bold text-[#101828]">{cx.confidenceLevels[p.confidenceLevel]}</p>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {p.dimensions.map((d) => (
                  <div key={d.dimension} className="p-3 rounded-md border border-[#E4E7EC] bg-white space-y-1">
                    <p className="text-[11px] font-medium text-[#475467]">{TRUST_DIMENSION_LABELS[d.dimension][locale]}</p>
                    <p className={`text-sm font-bold tabular-nums ${d.score === null ? 'text-[#667085]' : 'text-[#101828]'}`}>
                      {d.score ?? tx.insufficientEvidence}
                    </p>
                    <p className="text-[10px] text-[#667085]">{cx.evidenceCountLabel}: {d.evidenceCount}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'reviews' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleSubmitReview} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
            <h2 className="text-base font-bold text-[#101828]">{tx.submitReview}</h2>
            <input type="text" value={txRef} onChange={(e) => setTxRef(e.target.value)} className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            <select value={dim} onChange={(e) => setDim(e.target.value as TrustV2Dimension)} className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white">
              {Object.entries(TRUST_DIMENSION_LABELS).map(([k, labels]) => (
                <option key={k} value={k}>{labels[locale]}</option>
              ))}
            </select>
            <input type="number" min={1} max={5} value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} className="w-full p-3 text-xs border border-[#D0D5DD] rounded-md" />
            <label className="flex items-center gap-2 text-xs text-[#344054]">
              <input type="checkbox" checked={conflict} onChange={(e) => setConflict(e.target.checked)} />
              {tx.conflictDisclosed}
            </label>
            {conflict && (
              <input type="text" value={conflictNote} onChange={(e) => setConflictNote(e.target.value)} placeholder={tx.conflictDisclosed} className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            )}
            <button type="submit" className="w-full h-9 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">
              {tx.submitReview}
            </button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#101828]">{TRUST_DIMENSION_LABELS[r.dimension][locale]} · {r.rating}/5</span>
                  <span className="font-mono text-[11px] text-[#667085]">{r.transactionRef}</span>
                </div>
                <p className="text-xs text-[#475467]">{r.comment}</p>
                <p className="text-[11px] text-[#155EEF]">{cx.moderationStatuses[r.moderationStatus]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'appeals' && (
        <section className="space-y-3">
          {appeals.map((a) => (
            <div key={a.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-mono font-bold text-[#101828] inline-flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-[#155EEF]" />
                  {a.id} · {TRUST_DIMENSION_LABELS[a.dimension][locale]} · {cx.appealStatuses[a.status]}
                </p>
                <p className="text-xs text-[#475467]">{a.reason}</p>
                {!a.evidenceRef && (
                  <p className="text-[11px] text-[#7A2E0E] inline-flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {tx.insufficientEvidence}
                  </p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button type="button" onClick={() => handleModerate(a.id, 'accepted_correction')} className="h-8 px-3 bg-[#101828] text-white text-xs font-semibold rounded-md cursor-pointer">
                  {cx.acceptCorrection}
                </button>
                <button type="button" onClick={() => handleModerate(a.id, 'rejected')} className="h-8 px-3 bg-white border border-[#D0D5DD] text-[#344054] text-xs font-semibold rounded-md cursor-pointer">
                  {cx.rejectAppeal}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

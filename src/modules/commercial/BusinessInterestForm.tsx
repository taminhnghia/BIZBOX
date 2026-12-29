import { useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle, RotateCcw, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isDemoMode } from '../../lib/runtimeMode';
import { recordCommercialEvent } from '../../lib/commercialMembership';
import type { LandingLocaleCopy } from './landingCopy';

interface BusinessInterestFormProps {
  copy: LandingLocaleCopy['form'];
  selectedPlan: string;
  onPlanChange: (plan: string) => void;
}

interface FieldErrors {
  contactName?: string;
  companyName?: string;
  workEmail?: string;
  submit?: string;
}

export function BusinessInterestForm({ copy, selectedPlan, onPlanChange }: BusinessInterestFormProps) {
  const { locale, toast } = useApp();
  const demo = isDemoMode();

  const [contactName, setContactName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [primaryRole, setPrimaryRole] = useState('both');
  const [cityRegion, setCityRegion] = useState('');
  const [note, setNote] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false); // strictly unchecked by default
  const [websiteTrap, setWebsiteTrap] = useState(''); // honeypot anti-spam
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submittedState, setSubmittedState] = useState<{ simulated: boolean; refId: string } | null>(null);

  const markStarted = () => {
    if (!started) {
      setStarted(true);
      recordCommercialEvent('interest_form_started', { plan: selectedPlan }, demo);
    }
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (contactName.trim().length < 2) next.contactName = copy.errRequired;
    if (companyName.trim().length < 2) next.companyName = copy.errRequired;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(workEmail.trim());
    if (!emailOk) next.workEmail = copy.errEmail;
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    try {
      const idempotencyKey = `bbx-int-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      const res = await fetch('/api/v1/ecosystem/interest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          contactName: contactName.trim(),
          companyName: companyName.trim(),
          workEmail: workEmail.trim(),
          phone: phone.trim() || undefined,
          primaryRole,
          interestedPlanCode: selectedPlan,
          cityRegion: cityRegion.trim() || undefined,
          note: note.trim() || undefined,
          marketingOptIn,
          locale,
          sourceRoute: typeof window !== 'undefined' ? window.location.pathname : '/gioi-thieu',
          companyWebsite: websiteTrap,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        simulated?: boolean;
        referenceId?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setErrors({ submit: data.error || copy.errSubmit });
        recordCommercialEvent('interest_form_failed', { status: res.status, plan: selectedPlan }, demo);
        return;
      }

      setSubmittedState({
        simulated: Boolean(data.simulated),
        refId: data.referenceId || idempotencyKey,
      });
      recordCommercialEvent('interest_form_submitted', { plan: selectedPlan, simulated: Boolean(data.simulated) }, demo);
      toast(copy.successTitle, 'success');
    } catch {
      setErrors({ submit: copy.errSubmit });
      recordCommercialEvent('interest_form_failed', { reason: 'network_error', plan: selectedPlan }, demo);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedState(null);
    setContactName('');
    setCompanyName('');
    setWorkEmail('');
    setPhone('');
    setCityRegion('');
    setNote('');
    setMarketingOptIn(false);
    setErrors({});
  };

  if (submittedState) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-white border border-[#E4E7EC] rounded-xl p-6 sm:p-8 text-center space-y-4"
      >
        <div className="w-12 h-12 rounded-full bg-[#ECFDF3] text-[#067647] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-[#101828]">{copy.successTitle}</h3>
        <p className="text-sm text-[#475467] max-w-md mx-auto leading-relaxed">
          {submittedState.simulated ? copy.successDemo : copy.successLive}
        </p>
        <p className="text-xs font-mono text-[#667085] tabular-nums">Ref: {submittedState.refId}</p>
        <button
          type="button"
          onClick={resetForm}
          className="h-11 px-5 text-xs font-semibold border border-[#D0D5DD] rounded-md text-[#101828] hover:border-[#155EEF] cursor-pointer whitespace-nowrap"
        >
          {copy.resetBtn}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      onFocus={markStarted}
      noValidate
      className="bg-white border border-[#E4E7EC] rounded-xl p-6 sm:p-8 space-y-5"
    >
      {/* Hidden honeypot for bots */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="bbx-company-website">Website</label>
        <input
          id="bbx-company-website"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteTrap}
          onChange={(e) => setWebsiteTrap(e.target.value)}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="bbx-int-name" className="block text-xs font-semibold text-[#101828]">
            {copy.contactName}
          </label>
          <input
            id="bbx-int-name"
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            aria-invalid={Boolean(errors.contactName)}
            className={`w-full h-11 px-3 text-sm bg-white border rounded-md text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25 ${
              errors.contactName ? 'border-[#D92D20]' : 'border-[#D0D5DD] focus:border-[#155EEF]'
            }`}
          />
          {errors.contactName && (
            <p role="alert" className="text-xs text-[#B42318]">
              {errors.contactName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bbx-int-company" className="block text-xs font-semibold text-[#101828]">
            {copy.companyName}
          </label>
          <input
            id="bbx-int-company"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            aria-invalid={Boolean(errors.companyName)}
            className={`w-full h-11 px-3 text-sm bg-white border rounded-md text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25 ${
              errors.companyName ? 'border-[#D92D20]' : 'border-[#D0D5DD] focus:border-[#155EEF]'
            }`}
          />
          {errors.companyName && (
            <p role="alert" className="text-xs text-[#B42318]">
              {errors.companyName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bbx-int-email" className="block text-xs font-semibold text-[#101828]">
            {copy.workEmail}
          </label>
          <input
            id="bbx-int-email"
            type="email"
            required
            value={workEmail}
            onChange={(e) => setWorkEmail(e.target.value)}
            aria-invalid={Boolean(errors.workEmail)}
            className={`w-full h-11 px-3 text-sm bg-white border rounded-md text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25 ${
              errors.workEmail ? 'border-[#D92D20]' : 'border-[#D0D5DD] focus:border-[#155EEF]'
            }`}
          />
          {errors.workEmail && (
            <p role="alert" className="text-xs text-[#B42318]">
              {errors.workEmail}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bbx-int-phone" className="block text-xs font-semibold text-[#101828]">
            {copy.phone}
          </label>
          <input
            id="bbx-int-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-[#D0D5DD] rounded-md text-[#101828] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bbx-int-role" className="block text-xs font-semibold text-[#101828]">
            {copy.primaryRole}
          </label>
          <select
            id="bbx-int-role"
            value={primaryRole}
            onChange={(e) => setPrimaryRole(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-[#D0D5DD] rounded-md text-[#101828] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25"
          >
            {copy.roles.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bbx-int-plan" className="block text-xs font-semibold text-[#101828]">
            {copy.interestedPlan}
          </label>
          <select
            id="bbx-int-plan"
            value={selectedPlan}
            onChange={(e) => onPlanChange(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-[#D0D5DD] rounded-md text-[#101828] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25"
          >
            {copy.plans.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="bbx-int-city" className="block text-xs font-semibold text-[#101828]">
            {copy.cityRegion}
          </label>
          <input
            id="bbx-int-city"
            type="text"
            value={cityRegion}
            onChange={(e) => setCityRegion(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-[#D0D5DD] rounded-md text-[#101828] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="bbx-int-note" className="block text-xs font-semibold text-[#101828]">
            {copy.note}
          </label>
          <input
            id="bbx-int-note"
            type="text"
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-white border border-[#D0D5DD] rounded-md text-[#101828] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/25"
          />
        </div>
      </div>

      <div className="pt-2 border-t border-[#E4E7EC]">
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={marketingOptIn}
            onChange={(e) => setMarketingOptIn(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#D0D5DD] accent-[#155EEF]"
          />
          <span className="text-xs text-[#344054] leading-relaxed">
            {copy.marketingOptIn}
            <span className="block text-[11px] text-[#667085] mt-0.5">{copy.marketingHint}</span>
          </span>
        </label>
      </div>

      {errors.submit && (
        <div role="alert" className="flex items-center gap-2 p-3 rounded-lg bg-[#FEF3F2] border border-[#FECACA] text-xs text-[#B42318]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errors.submit}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-[11px] text-[#667085] max-w-md">{copy.privacyNote}</p>
        <button
          type="submit"
          disabled={submitting}
          className="h-11 px-6 bg-[#155EEF] text-white text-sm font-semibold rounded-md hover:bg-[#104BC4] disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          {errors.submit ? <RotateCcw className="w-4 h-4" /> : <Send className="w-4 h-4" />}
          {submitting ? copy.submitting : errors.submit ? copy.retry : copy.submit}
        </button>
      </div>
    </form>
  );
}

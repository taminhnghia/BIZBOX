import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  FileUp,
  Info,
  MapPin,
  Save,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { isDemoMode } from '../../lib/runtimeMode';
import { V24_I18N } from '../../lib/v24I18n';
import {
  UNIVERSAL_ONBOARDING_FORMS_20,
  detectOnboardingDuplicates,
  getOnboardingFormBySlug,
  validateOnboardingSubmission,
  validateVerificationDocumentMeta,
  type OnboardingCategory,
  type OnboardingDocType,
  type OnboardingFormDef,
  type OnboardingWorkflowStatus,
} from '../../lib/v24OnboardingEngine';

interface DraftRecord {
  id: string;
  formId: string;
  formSlug: string;
  applicantEmail: string;
  legalName: string;
  brandName: string;
  taxId: string;
  provinceCode: string;
  businessSlug: string;
  isClaimRequest: boolean;
  claimTargetOrgId: string;
  payload: Record<string, string | number>;
  docs: Array<{ filename: string; docType: OnboardingDocType; sizeBytes: number; mimeType: string }>;
  workflowStatus: OnboardingWorkflowStatus;
  verificationProvenance: 'self_declared' | 'checked' | 'verified';
  updatedAt: string;
  isDemo: boolean;
}

const DEMO_DRAFTS_KEY = 'bizbox_v24_onboarding_drafts_demo';

const CATEGORY_ORDER: OnboardingCategory[] = [
  'account',
  'commerce',
  'supply',
  'space_rental',
  'ecosystem',
];

const DOC_LABELS: Record<OnboardingDocType, string> = {
  business_license: 'GPKD / ĐKKD',
  tax_certificate: 'Chứng nhận MST',
  brand_authorization: 'Ủy quyền thương hiệu',
  representative_id: 'Định danh người đại diện',
  quality_certificate: 'Chứng nhận chất lượng / VSATTP',
  capability_profile: 'Hồ sơ năng lực',
  other_supporting: 'Tài liệu bổ sung',
};

function readDemoDrafts(): DraftRecord[] {
  if (!isDemoMode() || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DEMO_DRAFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as DraftRecord[]) : [];
  } catch {
    return [];
  }
}

function writeDemoDrafts(rows: DraftRecord[]) {
  if (!isDemoMode() || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEMO_DRAFTS_KEY, JSON.stringify(rows.slice(0, 50)));
  } catch {
    // Ignore storage quota errors in sandbox
  }
}

export function UniversalOnboardingView({ formSlug }: { formSlug?: string }) {
  const { locale, navigate, toast } = useApp();
  const auth = useAuth();
  const tx = V24_I18N[locale] ?? V24_I18N.vi;
  const demo = isDemoMode();

  const [category, setCategory] = useState<OnboardingCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [activeForm, setActiveForm] = useState<OnboardingFormDef | null>(() =>
    formSlug ? getOnboardingFormBySlug(formSlug) ?? null : null
  );
  const [step, setStep] = useState(0);
  const [records, setRecords] = useState<DraftRecord[]>(() => readDemoDrafts());
  const [busy, setBusy] = useState(false);

  // Form state
  const [applicantEmail, setApplicantEmail] = useState(auth.user?.email || '');
  const [legalName, setLegalName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [provinceCode, setProvinceCode] = useState('HCMC');
  const [businessSlug, setBusinessSlug] = useState('');
  const [isClaimRequest, setIsClaimRequest] = useState(false);
  const [claimTargetOrgId, setClaimTargetOrgId] = useState('');
  const [payload, setPayload] = useState<Record<string, string | number>>({});
  const [docs, setDocs] = useState<DraftRecord['docs']>([]);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [docError, setDocError] = useState<string | null>(null);

  useEffect(() => {
    if (formSlug) {
      setActiveForm(getOnboardingFormBySlug(formSlug) ?? null);
      setStep(0);
    }
  }, [formSlug]);

  useEffect(() => {
    if (auth.user?.email && !applicantEmail) {
      setApplicantEmail(auth.user.email);
    }
  }, [auth.user?.email, applicantEmail]);

  useEffect(() => {
    if (demo || !auth.isAuthenticated || !auth.session?.accessToken) return;
    let cancelled = false;
    (async () => {
      try {
        const resp = await fetch('/api/v1/onboarding', {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${auth.session!.accessToken}` },
        });
        if (!resp.ok) {
          if (!cancelled) setFormErrors([`HTTP ${resp.status}: Unable to load onboarding applications.`]);
          return;
        }
        const json = (await resp.json()) as {
          applications?: Array<Record<string, unknown>>;
        };
        if (cancelled || !Array.isArray(json.applications)) return;
        setRecords(
          json.applications.map((r) => ({
            id: String(r.id),
            formId: String(r.formId),
            formSlug: String(r.formSlug),
            applicantEmail: String(r.applicantEmail || ''),
            legalName: String(r.legalName || ''),
            brandName: String(r.brandName || ''),
            taxId: String(r.normalizedTaxId || ''),
            provinceCode: String(r.provinceCode || ''),
            businessSlug: String(r.businessSlug || ''),
            isClaimRequest: Boolean(r.isClaimRequest),
            claimTargetOrgId: String(r.claimTargetOrgId || ''),
            payload: (r.payload && typeof r.payload === 'object' ? r.payload : {}) as Record<string, string | number>,
            docs: [],
            workflowStatus: String(r.workflowStatus || 'draft') as OnboardingWorkflowStatus,
            verificationProvenance: String(r.verificationProvenance || 'self_declared') as DraftRecord['verificationProvenance'],
            updatedAt: String(r.updatedAt || ''),
            isDemo: Boolean(r.isDemo),
          }))
        );
      } catch {
        if (!cancelled) setFormErrors(['Network error loading onboarding applications.']);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [demo, auth.isAuthenticated, auth.session?.accessToken]);

  const categoryLabels: Record<OnboardingCategory, string> = {
    account: tx.catAccount,
    commerce: tx.catCommerce,
    supply: tx.catSupply,
    space_rental: tx.catSpaceRental,
    ecosystem: tx.catEcosystem,
  };

  const filteredForms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return UNIVERSAL_ONBOARDING_FORMS_20.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (!q) return true;
      return (
        f.title[locale].toLowerCase().includes(q) ||
        f.summary[locale].toLowerCase().includes(q) ||
        f.slug.toLowerCase().includes(q) ||
        f.formId.toLowerCase().includes(q)
      );
    });
  }, [category, search, locale]);

  const duplicateCheck = useMemo(() => {
    return detectOnboardingDuplicates(
      records.map((r) => ({
        id: r.id,
        normalizedTaxId: r.taxId || null,
        applicantEmail: r.applicantEmail || null,
        businessSlug: r.businessSlug || null,
      })),
      {
        normalizedTaxId: taxId || null,
        applicantEmail: applicantEmail || null,
        businessSlug: businessSlug || null,
      }
    );
  }, [records, taxId, applicantEmail, businessSlug]);

  const openForm = (form: OnboardingFormDef) => {
    setActiveForm(form);
    setStep(0);
    setFormErrors([]);
    setDocError(null);
    setPayload({});
    setDocs([]);
    navigate(`/onboarding/${form.slug}`);
  };

  const resumeRecord = (rec: DraftRecord) => {
    const form = getOnboardingFormBySlug(rec.formSlug) ?? getOnboardingFormBySlug(rec.formId);
    if (!form) return;
    setActiveForm(form);
    setApplicantEmail(rec.applicantEmail);
    setLegalName(rec.legalName);
    setBrandName(rec.brandName);
    setTaxId(rec.taxId);
    setProvinceCode(rec.provinceCode);
    setBusinessSlug(rec.businessSlug);
    setIsClaimRequest(rec.isClaimRequest);
    setClaimTargetOrgId(rec.claimTargetOrgId);
    setPayload(rec.payload);
    setDocs(rec.docs);
    setStep(0);
  };

  const handleAttachDocMeta = (docType: OnboardingDocType, file: File | null) => {
    setDocError(null);
    if (!file || !activeForm) return;
    const metaCheck = validateVerificationDocumentMeta({
      applicationId: 'draft-preview',
      storageBucket: 'private-verification-docs',
      storagePath: `onboarding/${activeForm.formId.toLowerCase()}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`,
      documentType: docType,
      originalFilename: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
    });
    if (!metaCheck.ok) {
      setDocError(metaCheck.errors.join(', '));
      return;
    }
    setDocs((prev) => [
      ...prev.filter((d) => d.docType !== docType),
      { filename: file.name, docType, sizeBytes: file.size, mimeType: file.type },
    ]);
  };

  const persist = async (submitMode: 'draft' | 'submit') => {
    if (!activeForm) return;
    setFormErrors([]);
    const check = validateOnboardingSubmission(
      {
        formId: activeForm.formId,
        applicantEmail,
        legalName,
        brandName,
        taxId,
        provinceCode,
        businessSlug,
        isClaimRequest,
        claimTargetOrgId,
        locale,
        payload,
      },
      submitMode
    );
    if (!check.ok || !check.sanitized) {
      setFormErrors(check.errors);
      return;
    }

    setBusy(true);
    try {
      const reqHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      if (!demo && auth.session?.accessToken) {
        reqHeaders.Authorization = `Bearer ${auth.session.accessToken}`;
      }
      const resp = await fetch('/api/v1/onboarding', {
        method: 'POST',
        headers: reqHeaders,
        body: JSON.stringify({
          ...check.sanitized,
          taxId: check.sanitized.normalizedTaxId || '',
          submitMode,
        }),
      });
      const json = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        application?: { id?: string; workflowStatus?: OnboardingWorkflowStatus; updatedAt?: string };
      };
      if (!resp.ok || !json.ok) {
        if (!demo) {
          setFormErrors([json.error || `HTTP ${resp.status}`]);
          return;
        }
      }

      const newRec: DraftRecord = {
        id: json.application?.id || `local-${Date.now()}`,
        formId: activeForm.formId,
        formSlug: activeForm.slug,
        applicantEmail: check.sanitized.applicantEmail,
        legalName: check.sanitized.legalName,
        brandName: check.sanitized.brandName,
        taxId: check.sanitized.normalizedTaxId || '',
        provinceCode: check.sanitized.provinceCode,
        businessSlug: check.sanitized.businessSlug || '',
        isClaimRequest: check.sanitized.isClaimRequest,
        claimTargetOrgId: check.sanitized.claimTargetOrgId || '',
        payload: check.sanitized.payload,
        docs,
        workflowStatus: submitMode === 'submit' ? 'submitted' : 'draft',
        verificationProvenance: 'self_declared',
        updatedAt: json.application?.updatedAt || new Date().toISOString(),
        isDemo: demo,
      };
      const next = [newRec, ...records.filter((r) => r.id !== newRec.id)];
      setRecords(next);
      if (demo) writeDemoDrafts(next);
      toast(submitMode === 'submit' ? tx.submittedToast : tx.draftSavedToast, 'success');
      if (submitMode === 'submit') {
        setActiveForm(null);
        navigate('/onboarding');
      }
    } finally {
      setBusy(false);
    }
  };

  const steps = [tx.stepAccount, tx.stepIdentity, tx.stepSpecifics, tx.stepDocs, tx.stepReview];

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-7 space-y-6 pb-20">
      <header className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">{tx.onboardingEyebrow}</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">{tx.onboardingTitle}</h1>
          <p className="text-sm text-[#475467]">{tx.onboardingSubtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/business-hub')}
            className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] cursor-pointer"
          >
            Business Hub
          </button>
          <button
            type="button"
            onClick={() => navigate('/wiki/getting-started')}
            className="h-9 px-3.5 bg-[#101828] text-white rounded-md text-xs font-semibold hover:bg-[#1D2939] cursor-pointer"
          >
            Wiki
          </button>
        </div>
      </header>

      <div className="bg-[#EFF8FF] border border-[#B2DDFF] rounded-lg px-4 py-3 text-xs text-[#175CD3] flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{tx.nonPrivilegeNotice}</span>
      </div>

      {!activeForm ? (
        <>
          <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`h-8 px-3 rounded-md text-xs font-medium border cursor-pointer ${
                  category === 'all'
                    ? 'bg-[#101828] text-white border-[#101828]'
                    : 'bg-white text-[#475467] border-[#D0D5DD] hover:border-[#155EEF]'
                }`}
              >
                {tx.allCategories}
              </button>
              {CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`h-8 px-3 rounded-md text-xs font-medium border cursor-pointer ${
                    category === cat
                      ? 'bg-[#155EEF] text-white border-[#155EEF]'
                      : 'bg-white text-[#475467] border-[#D0D5DD] hover:border-[#155EEF]'
                  }`}
                >
                  {categoryLabels[cat]}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tx.searchPlaceholder}
                className="w-full h-9 pl-9 pr-3 bg-white border border-[#D0D5DD] rounded-md text-xs text-[#101828] focus:outline-none focus:border-[#155EEF]"
              />
            </div>
          </section>

          <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredForms.map((form) => (
              <article
                key={form.formId}
                className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-col justify-between gap-3 hover:border-[#155EEF] transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[#155EEF]">{form.formId}</span>
                    <span className="text-[#667085]">{categoryLabels[form.category]}</span>
                  </div>
                  <h2 className="text-sm font-bold text-[#101828]">{form.title[locale]}</h2>
                  <p className="text-xs text-[#475467] leading-relaxed">{form.summary[locale]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openForm(form)}
                  className="h-9 px-3 bg-[#F5F7FA] hover:bg-[#155EEF] hover:text-white text-[#101828] border border-[#E4E7EC] rounded-md text-xs font-semibold inline-flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>{tx.startForm}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            ))}
          </section>

          <section className="bg-white border border-[#E4E7EC] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#155EEF]" />
                {tx.trackerTitle}
              </h2>
              <span className="text-xs font-mono text-[#667085]">{records.length}</span>
            </div>
            {records.length === 0 ? (
              <p className="text-xs text-[#667085]">{tx.trackerEmpty}</p>
            ) : (
              <div className="divide-y divide-[#E4E7EC]">
                {records.map((rec) => (
                  <div key={rec.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#101828]">
                        {rec.formId} · {rec.legalName || rec.applicantEmail}
                        {rec.isDemo && <span className="ml-2 text-[10px] font-mono text-[#B54708]">[DEMO]</span>}
                      </p>
                      <p className="text-[#667085]">
                        {rec.workflowStatus} ·{' '}
                        {rec.verificationProvenance === 'verified'
                          ? tx.statusVerified
                          : rec.verificationProvenance === 'checked'
                          ? tx.statusChecked
                          : tx.statusSelfDeclared}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => resumeRecord(rec)}
                      className="h-8 px-3 border border-[#D0D5DD] rounded text-xs font-medium text-[#155EEF] hover:border-[#155EEF] cursor-pointer"
                    >
                      {tx.resumeDraft}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] pb-4">
            <div>
              <button
                type="button"
                onClick={() => {
                  setActiveForm(null);
                  navigate('/onboarding');
                }}
                className="text-xs text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {tx.backToForms}
              </button>
              <h2 className="text-xl font-bold text-[#101828]">
                {activeForm.formId} · {activeForm.title[locale]}
              </h2>
              <p className="text-xs text-[#475467] mt-0.5">{activeForm.summary[locale]}</p>
            </div>
            <span className="text-xs font-medium text-[#667085]">{tx.statusSelfDeclared}</span>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-5 gap-2" aria-label="Onboarding steps">
            {steps.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className={`px-3 py-2 rounded-md text-left text-xs border cursor-pointer ${
                  step === idx
                    ? 'bg-[#EFF4FF] border-[#155EEF] text-[#155EEF] font-semibold'
                    : idx < step
                    ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]'
                    : 'bg-[#F9FAFB] border-[#E4E7EC] text-[#667085]'
                }`}
              >
                <span className="font-mono mr-1">{idx + 1}.</span>
                {label}
              </button>
            ))}
          </nav>

          {duplicateCheck.hasDuplicate && (
            <div className="bg-[#FFFAEB] border border-[#FEDF89] rounded-lg px-4 py-3 text-xs text-[#B54708] flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{tx.duplicateWarning}</span>
            </div>
          )}

          {formErrors.length > 0 && (
            <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-lg px-4 py-3 text-xs text-[#B42318]">
              {formErrors.join(' · ')}
            </div>
          )}

          {step === 0 && (
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-[#344054]">Email *</span>
                <input
                  type="email"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#344054]">{tx.stepAccount}</span>
                <input
                  type="text"
                  readOnly
                  value={`${activeForm.formId} — ${activeForm.title[locale]}`}
                  className="w-full h-10 px-3 bg-[#F9FAFB] border border-[#E4E7EC] rounded-md text-[#475467]"
                />
              </label>
            </div>
          )}

          {step === 1 && (
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-[#344054] flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Tên doanh nghiệp {activeForm.formId !== 'OB01' ? '*' : ''}
                </span>
                <input
                  type="text"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#344054]">Tên thương hiệu</span>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#344054]">Mã số thuế</span>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#344054] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Tỉnh / Thành phố
                </span>
                <input
                  type="text"
                  value={provinceCode}
                  onChange={(e) => setProvinceCode(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-[#344054]">Đường dẫn showroom dự kiến (slug)</span>
                <input
                  type="text"
                  value={businessSlug}
                  onChange={(e) => setBusinessSlug(e.target.value)}
                  placeholder="vd: cong-ty-abc"
                  className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md font-mono"
                />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              {activeForm.dynamicFields.map((field) => (
                <label key={field.key} className={`space-y-1 ${field.type === 'textarea' ? 'sm:col-span-2' : ''}`}>
                  <span className="font-semibold text-[#344054]">
                    {field.label[locale]} {field.required ? '*' : ''}
                  </span>
                  {field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      value={String(payload[field.key] ?? '')}
                      onChange={(e) => setPayload((p) => ({ ...p, [field.key]: e.target.value }))}
                      className="w-full px-3 py-2 border border-[#D0D5DD] rounded-md"
                    />
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      value={String(payload[field.key] ?? '')}
                      onChange={(e) =>
                        setPayload((p) => ({
                          ...p,
                          [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#D0D5DD] rounded-md"
                    />
                  )}
                </label>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 text-xs">
              <div className="bg-[#F9FAFB] border border-[#E4E7EC] rounded-lg p-4 space-y-2">
                <label className="flex items-center gap-2 font-semibold text-[#101828] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isClaimRequest}
                    onChange={(e) => setIsClaimRequest(e.target.checked)}
                  />
                  {tx.claimToggle}
                </label>
                {isClaimRequest && (
                  <div className="space-y-1 pt-1">
                    <p className="text-[#667085]">{tx.claimHint}</p>
                    <input
                      type="text"
                      value={claimTargetOrgId}
                      onChange={(e) => setClaimTargetOrgId(e.target.value)}
                      placeholder="vd: roar-coffee-roastery"
                      className="w-full h-10 px-3 bg-white border border-[#D0D5DD] rounded-md font-mono"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-[#475467] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#155EEF]" />
                  {tx.privateDocNotice}
                </p>
                {docError && (
                  <p className="text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded px-3 py-2">{docError}</p>
                )}
                <div className="grid sm:grid-cols-2 gap-3">
                  {(activeForm.requiredDocs.length > 0 ? activeForm.requiredDocs : ['other_supporting' as OnboardingDocType]).map(
                    (docType) => {
                      const attached = docs.find((d) => d.docType === docType);
                      return (
                        <label
                          key={docType}
                          className="border border-dashed border-[#D0D5DD] rounded-lg p-3 flex items-center justify-between gap-2 cursor-pointer hover:border-[#155EEF]"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <p className="font-semibold text-[#101828]">{DOC_LABELS[docType]}</p>
                            <p className="text-[11px] text-[#667085] truncate">
                              {attached ? `${attached.filename} (${Math.round(attached.sizeBytes / 1024)} KB)` : 'PDF / PNG / JPG / WEBP ≤ 10 MB'}
                            </p>
                          </div>
                          <FileUp className="w-4 h-4 text-[#155EEF] shrink-0" />
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.webp"
                            className="sr-only"
                            onChange={(e) => handleAttachDocMeta(docType, e.target.files?.[0] ?? null)}
                          />
                        </label>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3 text-xs bg-[#F9FAFB] border border-[#E4E7EC] rounded-lg p-4">
              <div className="flex items-center gap-2 text-[#067647] font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                {activeForm.formId} · {activeForm.title[locale]} ({tx.statusSelfDeclared})
              </div>
              <dl className="grid sm:grid-cols-2 gap-2 text-[#344054]">
                <div><dt className="text-[#667085]">Email</dt><dd className="font-medium">{applicantEmail || '—'}</dd></div>
                <div><dt className="text-[#667085]">Tên doanh nghiệp</dt><dd className="font-medium">{legalName || '—'}</dd></div>
                <div><dt className="text-[#667085]">Mã số thuế</dt><dd className="font-mono">{taxId || '—'}</dd></div>
                <div><dt className="text-[#667085]">Tài liệu đính kèm</dt><dd className="font-medium">{docs.length}</dd></div>
              </dl>
              <p className="text-[11px] text-[#667085] pt-1">{tx.nonPrivilegeNotice}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E4E7EC]">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#344054] disabled:opacity-40 cursor-pointer"
            >
              {tx.prevStep}
            </button>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void persist('draft')}
                className="h-9 px-3.5 border border-[#155EEF] text-[#155EEF] rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" /> {tx.saveDraft}
              </button>
              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  className="h-9 px-4 bg-[#101828] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {tx.nextStep} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void persist('submit')}
                  className="h-9 px-4 bg-[#155EEF] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" /> {tx.submitApplication}
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

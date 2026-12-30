import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  History,
  Inbox,
  LayoutTemplate,
  Link2,
  Monitor,
  Palette,
  QrCode,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Smartphone,
  Store,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { isDemoMode } from '../../lib/runtimeMode';
import { QrCodeSvg } from '../../components/QrCodeSvg';
import { getV26Text } from '../../lib/v26I18n';
import {
  ALLOWED_SAFE_FONTS,
  FREE_WEBSITE_PLAN_ENTITLEMENT,
  V26_CUSTOMER_ZERO_TENANTS,
  WEBSITE_TEMPLATES_12,
  getNexoEcosystemV26Contracts,
  sanitizeHexColor,
  type WebsiteCmsContent,
  type WebsitePublicationStatus,
  type WebsiteRevisionEntry,
  type WebsiteSafeFont,
  type WebsiteSectionKey,
  type WebsiteTemplateId,
} from '../../lib/v26WebsiteFactoryEngine';

interface WebsiteFactoryBuilderViewProps {
  initialSlug?: string;
}

interface WebsiteRecord {
  id: string;
  orgId: string;
  slug: string;
  planCode: string;
  templateId: WebsiteTemplateId;
  publicationStatus: WebsitePublicationStatus;
  orgApproved: boolean;
  currentRevision: number;
  monthlyViews: number;
  publicProfile: {
    displayName: string;
    verifiedBadge: boolean;
    provinceName: string;
    storefrontSlug: string;
  };
  cmsContent: WebsiteCmsContent;
  revisions: WebsiteRevisionEntry[];
  isTestFixture: boolean;
  updatedAt: string;
}

interface DomainRecord {
  id: string;
  websiteId: string;
  orgId: string;
  domainName: string;
  verificationToken: string;
  verificationStatus: string;
  liveActivationEnabled: boolean;
}

interface LeadRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  senderCompany: string;
  message: string;
  createdAt: string;
}

interface NexoConnRecord {
  connectorId: string;
  externalId: string;
  connectionState: string;
  consentGranted: boolean;
  consentScopes: string[];
  liveSyncEnabled: boolean;
}

type BuilderTab =
  | 'overview'
  | 'templates'
  | 'editor'
  | 'branding'
  | 'domains'
  | 'seo'
  | 'revisions'
  | 'leads'
  | 'nexo';

export function WebsiteFactoryBuilderView({ initialSlug }: WebsiteFactoryBuilderViewProps) {
  const { locale, navigate } = useApp();
  const { getAccessToken } = useAuth();
  const demo = isDemoMode();
  const t = getV26Text(locale);
  const contracts = getNexoEcosystemV26Contracts();

  const [activeTab, setActiveTab] = useState<BuilderTab>('overview');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedOrgId, setSelectedOrgId] = useState<string>(V26_CUSTOMER_ZERO_TENANTS[0].orgId);
  const [websites, setWebsites] = useState<WebsiteRecord[]>([]);
  const [domains, setDomains] = useState<DomainRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [nexoConns, setNexoConns] = useState<NexoConnRecord[]>([]);
  const [serverOrgApproved, setServerOrgApproved] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Editable draft form
  const [draftTemplateId, setDraftTemplateId] = useState<WebsiteTemplateId>('corporate');
  const [draftCms, setDraftCms] = useState<WebsiteCmsContent | null>(null);
  const [newDomainInput, setNewDomainInput] = useState('');
  const [nexoExternalIds, setNexoExternalIds] = useState<Record<string, string>>({});

  function getAuthHeaders(withJson = false): Record<string, string> {
    const headers: Record<string, string> = {};
    if (withJson) headers['Content-Type'] = 'application/json';
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }

  async function loadAll(targetOrgId: string) {
    setLoading(true);
    try {
      const headers = getAuthHeaders(false);
      const [wRes, dRes, lRes, nRes] = await Promise.all([
        fetch(`/api/v1/websites?orgId=${encodeURIComponent(targetOrgId)}`, { headers }),
        fetch(`/api/v1/websites/domains?orgId=${encodeURIComponent(targetOrgId)}`, { headers }),
        fetch(`/api/v1/websites/leads?orgId=${encodeURIComponent(targetOrgId)}`, { headers }),
        fetch(`/api/v1/nexo/connections?orgId=${encodeURIComponent(targetOrgId)}`, { headers }),
      ]);
      const wData = (await wRes.json()) as {
        websites?: WebsiteRecord[];
        serverOrgApproved?: boolean;
      };
      const dData = (await dRes.json()) as { domains?: DomainRecord[] };
      const lData = (await lRes.json()) as { leads?: LeadRecord[] };
      const nData = (await nRes.json()) as { connections?: NexoConnRecord[] };
      const list = wData.websites ?? [];
      setWebsites(list);
      setServerOrgApproved(typeof wData.serverOrgApproved === 'boolean' ? wData.serverOrgApproved : null);
      setDomains(dData.domains ?? []);
      setLeads(lData.leads ?? []);
      const conns = nData.connections ?? [];
      setNexoConns(conns);
      const extMap: Record<string, string> = {};
      for (const c of conns) extMap[c.connectorId] = c.externalId || '';
      setNexoExternalIds(extMap);
      if (list[0]) {
        setDraftTemplateId(list[0].templateId);
        setDraftCms(JSON.parse(JSON.stringify(list[0].cmsContent)) as WebsiteCmsContent);
      } else {
        setDraftCms(null);
      }
    } catch {
      setFeedback({ ok: false, text: 'NETWORK_ERROR' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialSlug) {
      const matched = V26_CUSTOMER_ZERO_TENANTS.find((tn) => tn.slug === initialSlug);
      if (matched) setSelectedOrgId(matched.orgId);
    }
  }, [initialSlug]);

  useEffect(() => {
    void loadAll(selectedOrgId);
  }, [selectedOrgId]);

  const activeSite = websites[0] ?? null;
  const activeTenant = V26_CUSTOMER_ZERO_TENANTS.find((tn) => tn.orgId === selectedOrgId) ?? V26_CUSTOMER_ZERO_TENANTS[0];
  const publicUrl =
    typeof window !== 'undefined' && activeSite
      ? `${window.location.origin}/site/${activeSite.slug}`
      : activeSite
        ? `https://bizboxvietnam.com/site/${activeSite.slug}`
        : '';

  async function handleSaveDraft(note = 'Updated via Website Builder') {
    if (!activeSite || !draftCms) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/websites', {
        method: 'PATCH',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          websiteId: activeSite.id,
          actorOrgId: selectedOrgId,
          action: 'save_draft',
          templateId: draftTemplateId,
          cmsContent: draftCms,
          note,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; website?: WebsiteRecord; error?: string };
      if (!res.ok || !data.ok || !data.website) {
        setFeedback({ ok: false, text: data.error || 'SAVE_FAILED' });
      } else {
        setWebsites([data.website]);
        setDraftCms(JSON.parse(JSON.stringify(data.website.cmsContent)) as WebsiteCmsContent);
        setFeedback({ ok: true, text: t.messages.savedOk });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusAction(action: 'publish' | 'unpublish') {
    if (!activeSite) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/websites', {
        method: 'PATCH',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          websiteId: activeSite.id,
          actorOrgId: selectedOrgId,
          action,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; website?: WebsiteRecord; error?: string };
      if (!res.ok || !data.ok || !data.website) {
        setFeedback({ ok: false, text: data.error || 'ACTION_FAILED' });
      } else {
        setWebsites([data.website]);
        setFeedback({
          ok: true,
          text: action === 'publish' ? t.messages.publishedOk : t.messages.unpublishedOk,
        });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleRollback(revisionNumber: number) {
    if (!activeSite) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/websites', {
        method: 'PATCH',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          websiteId: activeSite.id,
          actorOrgId: selectedOrgId,
          action: 'rollback',
          revisionNumber,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; website?: WebsiteRecord; error?: string };
      if (!res.ok || !data.ok || !data.website) {
        setFeedback({ ok: false, text: data.error || 'ROLLBACK_FAILED' });
      } else {
        setWebsites([data.website]);
        setDraftTemplateId(data.website.templateId);
        setDraftCms(JSON.parse(JSON.stringify(data.website.cmsContent)) as WebsiteCmsContent);
        setFeedback({ ok: true, text: t.messages.rollbackOk });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleRegisterDomain() {
    if (!activeSite || !newDomainInput.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/websites/domains', {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          websiteId: activeSite.id,
          domainName: newDomainInput.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; domain?: DomainRecord; error?: string };
      if (!res.ok || !data.ok || !data.domain) {
        setFeedback({ ok: false, text: data.error || 'DOMAIN_FAILED' });
      } else {
        setDomains((prev) => [data.domain!, ...prev]);
        setNewDomainInput('');
        setFeedback({ ok: true, text: t.messages.domainTokenNote });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleNexoConsent(connectorId: string, nextConsent: boolean, scopes: string[]) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/nexo/connections', {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          orgId: selectedOrgId,
          connectorId,
          externalId: nexoExternalIds[connectorId] || '',
          consentGranted: nextConsent,
          consentScopes: scopes,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; connection?: NexoConnRecord; error?: string };
      if (!res.ok || !data.ok || !data.connection) {
        setFeedback({ ok: false, text: data.error || 'NEXO_UPDATE_FAILED' });
      } else {
        setNexoConns((prev) => {
          const rest = prev.filter((c) => c.connectorId !== connectorId);
          return [data.connection!, ...rest];
        });
        setFeedback({ ok: true, text: t.messages.nexoHonestNotice });
      }
    } finally {
      setBusy(false);
    }
  }

  function toggleSection(sec: WebsiteSectionKey) {
    if (!draftCms) return;
    const exists = draftCms.enabledSections.includes(sec);
    const next = exists
      ? draftCms.enabledSections.filter((s) => s !== sec)
      : [...draftCms.enabledSections, sec];
    setDraftCms({ ...draftCms, enabledSections: next.length > 0 ? next : ['home', 'contact'] });
  }

  function handleCopyUrl() {
    if (!publicUrl || typeof navigator === 'undefined') return;
    void navigator.clipboard?.writeText(publicUrl);
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1800);
  }

  const tabs: Array<{ id: BuilderTab; label: string; icon: typeof Globe }> = [
    { id: 'overview', label: t.tabs.overview, icon: Globe },
    { id: 'templates', label: t.tabs.templates, icon: LayoutTemplate },
    { id: 'editor', label: t.tabs.editor, icon: Save },
    { id: 'branding', label: t.tabs.branding, icon: Palette },
    { id: 'domains', label: t.tabs.domains, icon: Link2 },
    { id: 'seo', label: t.tabs.seo, icon: Search },
    { id: 'revisions', label: t.tabs.revisions, icon: History },
    { id: 'leads', label: t.tabs.leads, icon: Inbox },
    { id: 'nexo', label: t.tabs.nexo, icon: ShieldCheck },
  ];

  const statusTone =
    activeSite?.publicationStatus === 'published'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : activeSite?.publicationStatus === 'suspended'
        ? 'bg-rose-50 text-rose-800 border-rose-200'
        : 'bg-amber-50 text-amber-800 border-amber-200';

  const previewPrimary = sanitizeHexColor(draftCms?.branding.primaryColor, '#0F172A');
  const previewAccent = sanitizeHexColor(draftCms?.branding.accentColor, '#0284C7');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#155EEF] bg-[#EFF8FF] border border-[#B2DDFF] px-2.5 py-1 rounded-md">
              <Globe className="w-3.5 h-3.5" />
              {t.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#101828]">{t.pageTitle}</h1>
            <p className="text-sm text-[#475467]">{t.pageSubtitle}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 max-w-sm space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-900">{t.freePlanTitle}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
                {t.freePlanBadge}
              </span>
            </div>
            <p className="text-[11px] text-emerald-800 leading-relaxed">{t.freePlanDesc}</p>
            <p className="text-[11px] font-semibold text-emerald-900">{t.noCardRequired}</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-4 border-t border-[#E4E7EC]">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-semibold text-[#344054]">{t.selectTenant}:</label>
            <select
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#101828]"
            >
              {V26_CUSTOMER_ZERO_TENANTS.map((tn) => (
                <option key={tn.orgId} value={tn.orgId}>
                  {tn.displayName}
                </option>
              ))}
            </select>
            {activeSite && (
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded border ${statusTone}`}>
                {t.status[activeSite.publicationStatus]}
              </span>
            )}
            {serverOrgApproved !== null && (
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded border ${
                  serverOrgApproved
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                {serverOrgApproved ? t.v261.serverApprovedBadge : t.v261.serverUnapprovedBadge}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || !activeSite}
              onClick={() => void handleSaveDraft()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D0D5DD] bg-white text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {t.actions.saveDraft}
            </button>
            {activeSite?.publicationStatus === 'published' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleStatusAction('unpublish')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {t.actions.unpublish}
              </button>
            ) : (
              <button
                type="button"
                disabled={busy || !activeSite}
                onClick={() => void handleStatusAction('publish')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#155EEF] hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {t.actions.publish}
              </button>
            )}
            {activeSite && (
              <>
                <button
                  type="button"
                  onClick={() => navigate(`/site/${activeSite.slug}?preview=1`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D0D5DD] bg-white hover:bg-slate-50 text-xs font-semibold text-[#101828] cursor-pointer"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  {t.v261.previewDraft}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/site/${activeSite.slug}`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#101828] hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t.preview.openPublic}
                </button>
              </>
            )}
          </div>
        </div>

        <div
          className={`rounded-lg px-3 py-2 text-[11px] flex items-center gap-2 border ${
            demo
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <ShieldCheck className={`w-4 h-4 shrink-0 ${demo ? 'text-amber-700' : 'text-sky-700'}`} />
          <span>
            {demo ? `${t.demoBanner} • ${activeTenant.fixtureDisclaimer}` : t.v261.supabasePersistenceBanner}
          </span>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2 border ${
            feedback.ok
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : 'bg-rose-50 text-rose-900 border-rose-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tabItem) => {
          const Icon = tabItem.icon;
          const active = activeTab === tabItem.id;
          return (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => setActiveTab(tabItem.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#101828] text-white border-[#101828]'
                  : 'bg-white text-[#344054] border-[#E4E7EC] hover:border-[#155EEF]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tabItem.label}
            </button>
          );
        })}
      </div>

      {loading || !activeSite || !draftCms ? (
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-12 text-center">
          <div className="w-7 h-7 rounded-full border-2 border-[#155EEF] border-t-transparent animate-spin mx-auto" />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Editor Panel */}
          <div className="xl:col-span-7 space-y-6">
            {activeTab === 'overview' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-[#E4E7EC] p-3">
                    <p className="text-[11px] text-[#475467]">{t.fields.slug}</p>
                    <p className="text-xs font-bold text-[#101828] truncate mt-1">/site/{activeSite.slug}</p>
                  </div>
                  <div className="rounded-xl border border-[#E4E7EC] p-3">
                    <p className="text-[11px] text-[#475467]">{t.adminTab.quotasTitle}</p>
                    <p className="text-xs font-bold text-[#101828] mt-1">
                      1 / {FREE_WEBSITE_PLAN_ENTITLEMENT.maxWebsitesPerApprovedOrg} • {FREE_WEBSITE_PLAN_ENTITLEMENT.maxStorageMb}MB
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E4E7EC] p-3">
                    <p className="text-[11px] text-[#475467]">{t.tabs.revisions}</p>
                    <p className="text-xs font-bold text-[#101828] mt-1">#{activeSite.currentRevision}</p>
                  </div>
                  <div className="rounded-xl border border-[#E4E7EC] p-3">
                    <p className="text-[11px] text-[#475467]">{t.tabs.leads}</p>
                    <p className="text-xs font-bold text-[#101828] mt-1">{leads.length}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedUrl ? t.actions.copied : t.actions.copyUrl}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/company/${activeSite.publicProfile.storefrontSlug}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5" />
                    {t.preview.openStorefront}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/business-360')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    {t.preview.openBusiness360}
                  </button>
                </div>

                <div className="rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] p-4 flex items-center gap-4">
                  <QrCodeSvg code={publicUrl} size={88} />
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[#101828]">{t.preview.qrTitle}</h3>
                    <p className="text-xs text-[#475467]">{t.preview.qrHint}</p>
                    <p className="text-[11px] font-mono text-slate-600 break-all">{publicUrl}</p>
                  </div>
                </div>
                <p className="text-xs text-[#475467]">{t.messages.privateKycExcluded}</p>
              </div>
            )}

            {activeTab === 'templates' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-4">
                <h2 className="text-base font-bold text-[#101828]">{t.tabs.templates}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {WEBSITE_TEMPLATES_12.map((tpl) => {
                    const selected = draftTemplateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setDraftTemplateId(tpl.id);
                          setDraftCms({
                            ...draftCms,
                            branding: {
                              ...draftCms.branding,
                              primaryColor: tpl.primaryColor,
                              accentColor: tpl.accentColor,
                              fontFamily: tpl.defaultFont,
                            },
                            enabledSections: [...tpl.defaultSections],
                          });
                        }}
                        className={`text-left rounded-xl border overflow-hidden transition-all cursor-pointer ${
                          selected
                            ? 'border-[#155EEF] ring-2 ring-[#155EEF]/20 bg-[#F8FAFC]'
                            : 'border-[#E4E7EC] hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className={`h-14 bg-gradient-to-r ${tpl.previewAccentClass} p-2.5 flex items-end justify-between`}>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">
                            {tpl.layoutStyle}
                          </span>
                          {selected && <CheckCircle2 className="w-4 h-4 text-white" />}
                        </div>
                        <div className="p-3 space-y-1">
                          <h3 className="text-xs font-bold text-[#101828]">{tpl.label[locale]}</h3>
                          <p className="text-[11px] text-[#475467] leading-snug">{tpl.description[locale]}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'editor' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-4">
                <p className="text-[11px] text-[#475467] bg-slate-50 border border-[#E4E7EC] rounded-lg p-2.5">
                  {t.messages.safeContentNote}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#344054]">{t.fields.siteTitle}</label>
                    <input
                      type="text"
                      value={draftCms.siteTitle}
                      onChange={(e) => setDraftCms({ ...draftCms, siteTitle: e.target.value })}
                      className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#344054]">{t.fields.tagline}</label>
                    <input
                      type="text"
                      value={draftCms.tagline}
                      onChange={(e) => setDraftCms({ ...draftCms, tagline: e.target.value })}
                      className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.heroHeadline}</label>
                  <input
                    type="text"
                    value={draftCms.heroHeadline}
                    onChange={(e) => setDraftCms({ ...draftCms, heroHeadline: e.target.value })}
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.heroSubheadline}</label>
                  <input
                    type="text"
                    value={draftCms.heroSubheadline}
                    onChange={(e) => setDraftCms({ ...draftCms, heroSubheadline: e.target.value })}
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.aboutSummary}</label>
                  <textarea
                    rows={4}
                    value={draftCms.aboutSummary}
                    onChange={(e) => setDraftCms({ ...draftCms, aboutSummary: e.target.value })}
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E4E7EC]">
                  <input
                    type="text"
                    placeholder={t.fields.phone}
                    value={draftCms.contact.phone}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, contact: { ...draftCms.contact, phone: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder={t.fields.zalo}
                    value={draftCms.contact.zalo}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, contact: { ...draftCms.contact, zalo: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    placeholder={t.fields.facebook}
                    value={draftCms.contact.facebookUrl}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, contact: { ...draftCms.contact, facebookUrl: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    placeholder={t.fields.email}
                    value={draftCms.contact.email}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, contact: { ...draftCms.contact, email: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder={t.fields.address}
                  value={draftCms.contact.address}
                  onChange={(e) =>
                    setDraftCms({ ...draftCms, contact: { ...draftCms.contact, address: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                />
                <div className="pt-2 border-t border-[#E4E7EC] space-y-2">
                  <p className="text-xs font-semibold text-[#344054]">Sections</p>
                  <div className="flex flex-wrap gap-2">
                    {(['home', 'about', 'products', 'catalogue', 'gallery', 'projects', 'news', 'recruitment', 'contact'] as WebsiteSectionKey[]).map(
                      (sec) => {
                        const on = draftCms.enabledSections.includes(sec);
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => toggleSection(sec)}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                              on
                                ? 'bg-[#101828] text-white border-[#101828]'
                                : 'bg-white text-[#475467] border-[#D0D5DD]'
                            }`}
                          >
                            {t.sections[sec]}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'branding' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#344054]">{t.fields.primaryColor}</label>
                    <input
                      type="color"
                      value={previewPrimary}
                      onChange={(e) =>
                        setDraftCms({ ...draftCms, branding: { ...draftCms.branding, primaryColor: e.target.value } })
                      }
                      className="h-10 w-full rounded border border-[#D0D5DD] cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#344054]">{t.fields.accentColor}</label>
                    <input
                      type="color"
                      value={previewAccent}
                      onChange={(e) =>
                        setDraftCms({ ...draftCms, branding: { ...draftCms.branding, accentColor: e.target.value } })
                      }
                      className="h-10 w-full rounded border border-[#D0D5DD] cursor-pointer"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.fontFamily}</label>
                  <select
                    value={draftCms.branding.fontFamily}
                    onChange={(e) =>
                      setDraftCms({
                        ...draftCms,
                        branding: { ...draftCms.branding, fontFamily: e.target.value as WebsiteSafeFont },
                      })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm bg-white"
                  >
                    {ALLOWED_SAFE_FONTS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.logoUrl}</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={draftCms.branding.logoUrl}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, branding: { ...draftCms.branding, logoUrl: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.bannerUrl}</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={draftCms.branding.bannerUrl}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, branding: { ...draftCms.branding, bannerUrl: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            {activeTab === 'domains' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-4">
                <p className="text-xs text-[#475467] bg-slate-50 border border-[#E4E7EC] rounded-lg p-3">
                  {t.messages.domainTokenNote}
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder={t.fields.customDomain}
                    value={newDomainInput}
                    onChange={(e) => setNewDomainInput(e.target.value)}
                    className="flex-1 rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRegisterDomain()}
                    className="px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    {t.actions.addDomain}
                  </button>
                </div>
                <div className="space-y-2.5">
                  {domains.map((d) => (
                    <div key={d.id} className="rounded-xl border border-[#E4E7EC] p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#101828]">{d.domainName}</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          {t.status.pending_verification}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#475467]">{t.fields.dnsTxtHint}</p>
                      <code className="block text-[11px] bg-slate-100 px-2.5 py-1.5 rounded font-mono break-all text-slate-800">
                        {d.verificationToken}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-4">
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                  {t.messages.draftNoindexWarning}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.seoTitle}</label>
                  <input
                    type="text"
                    maxLength={70}
                    value={draftCms.seo.metaTitle}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, seo: { ...draftCms.seo, metaTitle: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.seoDescription}</label>
                  <textarea
                    rows={3}
                    maxLength={180}
                    value={draftCms.seo.metaDescription}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, seo: { ...draftCms.seo, metaDescription: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm"
                  />
                </div>
                <div className="text-xs text-[#475467]">
                  Canonical: <code className="font-mono text-[#101828]">/site/{activeSite.slug}</code> • Dynamic sitemap:{' '}
                  <a href="/api/v1/websites/sitemap" target="_blank" rel="noopener noreferrer" className="text-[#155EEF] underline">
                    /api/v1/websites/sitemap
                  </a>
                </div>
              </div>
            )}

            {activeTab === 'revisions' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-3">
                {activeSite.revisions.length === 0 ? (
                  <p className="text-sm text-[#475467]">{t.messages.noRevisionsYet}</p>
                ) : (
                  activeSite.revisions.map((rev) => (
                    <div
                      key={rev.revisionNumber}
                      className="rounded-xl border border-[#E4E7EC] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#101828]">
                          Revision #{rev.revisionNumber} • {rev.templateId}
                        </p>
                        <p className="text-xs text-[#475467]">{rev.note}</p>
                        <p className="text-[11px] text-slate-400">{new Date(rev.savedAt).toLocaleString()}</p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleRollback(rev.revisionNumber)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {t.actions.rollback}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'leads' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-3">
                {leads.length === 0 ? (
                  <p className="text-sm text-[#475467]">{t.messages.noLeadsYet}</p>
                ) : (
                  leads.map((l) => (
                    <div key={l.id} className="rounded-xl border border-[#E4E7EC] p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#101828]">
                          {l.senderName} {l.senderCompany ? `(${l.senderCompany})` : ''}
                        </span>
                        <span className="text-[11px] text-slate-500">{new Date(l.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-[#475467]">
                        {l.senderEmail} {l.senderPhone ? `• ${l.senderPhone}` : ''}
                      </p>
                      <p className="text-xs text-[#101828] pt-1">{l.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'nexo' && (
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-6">
                <div className="rounded-lg bg-slate-50 border border-[#E4E7EC] p-3 text-xs text-[#344054]">
                  {t.messages.nexoHonestNotice}
                </div>

                {/* Shared Public vs Excluded Private/KYC Data Boundary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                    <h3 className="text-xs font-bold text-emerald-900">{t.v261.sharedPublicTitle}</h3>
                    <ul className="space-y-1 text-[11px] text-emerald-900 list-disc pl-4">
                      {t.v261.sharedPublicItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-2">
                    <h3 className="text-xs font-bold text-rose-900">{t.v261.excludedPrivateTitle}</h3>
                    <ul className="space-y-1 text-[11px] text-rose-900 list-disc pl-4">
                      {t.v261.excludedPrivateItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 4 Priority NEXO Integrations */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#101828]">{t.v261.priorityNexoTitle}</h3>
                    <p className="text-xs text-[#475467]">{t.v261.priorityNexoSubtitle}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {contracts
                      .filter((c) => ['nexo-one', 'nexo-erp', 'vinaoffice', 'socivi'].includes(c.connectorId))
                      .map((contract) => {
                        const conn = nexoConns.find((c) => c.connectorId === contract.connectorId);
                        const state = conn?.connectionState ?? contract.defaultState;
                        return (
                          <div
                            key={contract.connectorId}
                            className="rounded-xl border border-[#B2DDFF] bg-[#F8FAFC] p-4 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h4 className="text-sm font-bold text-[#101828]">{contract.name}</h4>
                                <p className="text-[11px] text-[#475467]">
                                  {contract.apiContractVersion} • {contract.webhookHeader}
                                </p>
                              </div>
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-200/80 text-slate-800 border border-slate-300">
                                {state === 'disabled' ? t.status.disabled : t.status.not_configured}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {contract.consentScopes.map((scope) => (
                                <span
                                  key={scope}
                                  className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-[#E4E7EC] text-[#475467]"
                                >
                                  {scope}
                                </span>
                              ))}
                            </div>
                            <div className="flex flex-col gap-2">
                              <input
                                type="text"
                                placeholder={t.fields.externalId}
                                value={nexoExternalIds[contract.connectorId] ?? ''}
                                onChange={(e) =>
                                  setNexoExternalIds((prev) => ({ ...prev, [contract.connectorId]: e.target.value }))
                                }
                                className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs"
                              />
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handleToggleNexoConsent(
                                    contract.connectorId,
                                    !(conn?.consentGranted),
                                    contract.consentScopes
                                  )
                                }
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                                  conn?.consentGranted
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-white text-[#101828] border-[#D0D5DD]'
                                }`}
                              >
                                {conn?.consentGranted ? t.v261.consentOn : t.v261.consentOff}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Remaining 4 Ecosystem Contracts */}
                <div className="space-y-3 pt-2 border-t border-[#E4E7EC]">
                  <h3 className="text-sm font-bold text-[#101828]">{t.v261.otherNexoTitle}</h3>
                  {contracts
                    .filter((c) => !['nexo-one', 'nexo-erp', 'vinaoffice', 'socivi'].includes(c.connectorId))
                    .map((contract) => {
                      const conn = nexoConns.find((c) => c.connectorId === contract.connectorId);
                      const state = conn?.connectionState ?? contract.defaultState;
                      return (
                        <div key={contract.connectorId} className="rounded-xl border border-[#E4E7EC] p-4 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-bold text-[#101828]">{contract.name}</h4>
                              <p className="text-[11px] text-[#475467]">
                                {contract.apiContractVersion} • {contract.webhookHeader} • liveSync=false
                              </p>
                            </div>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {state === 'disabled' ? t.status.disabled : t.status.not_configured}
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                            <input
                              type="text"
                              placeholder={t.fields.externalId}
                              value={nexoExternalIds[contract.connectorId] ?? ''}
                              onChange={(e) =>
                                setNexoExternalIds((prev) => ({ ...prev, [contract.connectorId]: e.target.value }))
                              }
                              className="flex-1 rounded-lg border border-[#D0D5DD] px-3 py-1.5 text-xs"
                            />
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void handleToggleNexoConsent(
                                  contract.connectorId,
                                  !(conn?.consentGranted),
                                  contract.consentScopes
                                )
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                                conn?.consentGranted
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : 'bg-white text-[#101828] border-[#D0D5DD]'
                              }`}
                            >
                              {conn?.consentGranted ? t.v261.consentOn : t.v261.consentOff}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* Right Live Preview Panel */}
          <div className="xl:col-span-5 space-y-3 xl:sticky xl:top-20">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#475467]">{t.preview.title}</span>
              <div className="inline-flex rounded-lg border border-[#D0D5DD] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`px-2.5 py-1 text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                    previewMode === 'desktop' ? 'bg-[#101828] text-white' : 'text-[#475467]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  {t.preview.desktop}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`px-2.5 py-1 text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                    previewMode === 'mobile' ? 'bg-[#101828] text-white' : 'text-[#475467]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  {t.preview.mobile}
                </button>
              </div>
            </div>

            <div
              className={`rounded-2xl border border-[#D0D5DD] bg-[#F8FAFC] overflow-hidden shadow-sm mx-auto transition-all ${
                previewMode === 'mobile' ? 'max-w-[340px]' : 'w-full'
              }`}
            >
              <div className="px-3 py-2 bg-slate-100 border-b border-[#E4E7EC] flex items-center gap-2 text-[11px] text-slate-500">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate font-mono">/site/{activeSite.slug}</span>
              </div>
              <div className="p-5 text-white space-y-2" style={{ backgroundColor: previewPrimary }}>
                <p className="text-[10px] uppercase tracking-wider text-white/75">{draftTemplateId}</p>
                <h3 className="text-lg font-bold leading-tight">{draftCms.heroHeadline || draftCms.siteTitle}</h3>
                <p className="text-xs text-white/85 leading-relaxed">{draftCms.heroSubheadline || draftCms.tagline}</p>
                <div className="pt-2 flex flex-wrap gap-1.5">
                  <span
                    className="px-2.5 py-1 rounded text-[10px] font-bold text-white"
                    style={{ backgroundColor: previewAccent }}
                  >
                    {t.cta.callNow}
                  </span>
                  <span className="px-2.5 py-1 rounded text-[10px] font-semibold bg-white/15 text-white">
                    {t.cta.sendRfq}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-3 bg-white">
                <div>
                  <h4 className="text-xs font-bold text-[#101828]">{t.sections.about}</h4>
                  <p className="text-[11px] text-[#475467] leading-relaxed mt-1 line-clamp-4">{draftCms.aboutSummary}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E4E7EC]">
                  {draftCms.enabledSections.map((sec) => (
                    <span
                      key={sec}
                      className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium"
                    >
                      {t.sections[sec]}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

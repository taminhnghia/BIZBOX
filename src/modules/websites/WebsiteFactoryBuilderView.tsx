import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  History,
  Inbox,
  LayoutTemplate,
  Link2,
  Lock,
  Monitor,
  Palette,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Store,
  Upload,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { isDemoMode } from '../../lib/runtimeMode';
import { QrCodeSvg } from '../../components/QrCodeSvg';
import { getV26Text } from '../../lib/v26I18n';
import {
  CompactPageHeader,
  StatusIndicator,
  WorkspaceTabs,
  type StatusTone,
} from '../../components/workspace';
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
import type { Locale } from '../../data/types';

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
  isDemo?: boolean;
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

interface OrgOption {
  orgId: string;
  slug: string;
  displayName: string;
  classification: 'REAL' | 'DEMO' | 'TEST_FIXTURE';
  provinceName?: string;
  approved?: boolean;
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

type DiagnosticKind =
  | 'auth_required'
  | 'mfa_required'
  | 'permission_denied'
  | 'not_eligible'
  | 'config_required'
  | 'server_error'
  | 'network_error';

interface LoadDiagnostic {
  kind: DiagnosticKind;
  status: number | null;
  code: string;
  endpoint: string;
}

const REQUEST_TIMEOUT_MS = 12_000;

const L_WF = (
  locale: Locale,
  vi: string,
  en: string,
  zh: string,
  ja: string,
  ko: string
): string => ({ vi, en, zh, ja, ko }[locale] || vi);

function readUrlSelection(): { slug: string; orgId: string } {
  if (typeof window === 'undefined') return { slug: '', orgId: '' };
  const params = new URLSearchParams(window.location.search);
  return {
    slug: (params.get('slug') || '').trim().toLowerCase(),
    orgId: (params.get('orgId') || '').trim(),
  };
}

function classifyFailure(status: number | null, code: string, endpoint: string): LoadDiagnostic {
  const upper = (code || '').toUpperCase();
  if (status === 401 || upper.includes('AUTHENTICATION_REQUIRED')) {
    return { kind: 'auth_required', status, code: code || 'AUTHENTICATION_REQUIRED', endpoint };
  }
  if (
    status === 403 &&
    (upper.includes('MFA') || upper.includes('AAL2') || upper.includes('STEP_UP'))
  ) {
    return { kind: 'mfa_required', status, code: code || 'MFA_AAL2_REQUIRED', endpoint };
  }
  if (status === 403 && upper.includes('ORG_NOT_APPROVED')) {
    return { kind: 'not_eligible', status, code: code || 'ORG_NOT_APPROVED', endpoint };
  }
  if (status === 403) {
    return { kind: 'permission_denied', status, code: code || 'TENANT_ISOLATION_DENIED', endpoint };
  }
  if (
    status === 503 ||
    upper.includes('SUPABASE') ||
    upper.includes('CONFIG') ||
    upper.includes('SCHEMA') ||
    upper.includes('DB_ERROR')
  ) {
    return { kind: 'config_required', status, code: code || 'SERVICE_UNAVAILABLE', endpoint };
  }
  if (status !== null && status >= 500) {
    return { kind: 'server_error', status, code: code || `HTTP_${status}`, endpoint };
  }
  return { kind: 'network_error', status, code: code || 'NETWORK_ERROR', endpoint };
}

async function fetchJsonWithTimeout(
  url: string,
  init: RequestInit = {}
): Promise<{
  ok: boolean;
  status: number | null;
  data: Record<string, unknown> | null;
  errorCode: string;
}> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    let data: Record<string, unknown> | null = null;
    try {
      const parsed = await res.json();
      if (parsed && typeof parsed === 'object') data = parsed as Record<string, unknown>;
    } catch {
      data = null;
    }
    if (!res.ok) {
      const errStr =
        (data && typeof data.error === 'string' && data.error) ||
        (data && typeof data.message === 'string' && data.message) ||
        `HTTP_${res.status}`;
      return { ok: false, status: res.status, data, errorCode: errStr };
    }
    return { ok: true, status: res.status, data, errorCode: '' };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      status: null,
      data: null,
      errorCode: isAbort ? 'REQUEST_TIMEOUT' : 'FETCH_FAILED',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

function cleanDisplayName(raw: string): string {
  return raw.replace(/\s*\(Test Fixture\)\s*$/i, '').trim();
}

function slugFromText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function classificationBadgeLabel(cls: OrgOption['classification'], locale: Locale): string {
  if (cls === 'REAL') return L_WF(locale, 'THẬT', 'REAL', '真实', '本番', '실제');
  if (cls === 'DEMO') return 'DEMO';
  return L_WF(locale, 'MẪU KIỂM THỬ', 'TEST FIXTURE', '测试夹具', 'テスト用', '테스트용');
}

function classificationTone(cls: OrgOption['classification']): StatusTone {
  if (cls === 'REAL') return 'success';
  if (cls === 'DEMO') return 'warning';
  return 'info';
}

export function WebsiteFactoryBuilderView({ initialSlug }: WebsiteFactoryBuilderViewProps) {
  const { locale, navigate } = useApp();
  const {
    isAuthenticated,
    isPlatformAdmin,
    mfaVerifiedAal2,
    activeOrgId,
    memberships,
    getAccessToken,
  } = useAuth();
  const demo = isDemoMode();
  const t = getV26Text(locale);
  const contracts = getNexoEcosystemV26Contracts();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const urlSelection = useMemo(() => readUrlSelection(), []);
  const requestedSlug = (initialSlug || urlSelection.slug || '').trim().toLowerCase();
  const requestedOrgId = urlSelection.orgId;

  const [orgOptions, setOrgOptions] = useState<OrgOption[]>(() =>
    demo
      ? V26_CUSTOMER_ZERO_TENANTS.map((tn) => ({
          orgId: tn.orgId,
          slug: tn.slug,
          displayName: cleanDisplayName(tn.displayName),
          classification: 'TEST_FIXTURE',
          provinceName: tn.provinceName,
          approved: true,
        }))
      : []
  );
  const [orgsLoading, setOrgsLoading] = useState<boolean>(!demo);
  const [selectedOrgId, setSelectedOrgId] = useState<string>(() => {
    if (demo) {
      if (requestedSlug) {
        const bySlug = V26_CUSTOMER_ZERO_TENANTS.find(
          (tn) => tn.slug === requestedSlug || tn.slug.includes(requestedSlug) || requestedSlug.includes(tn.slug)
        );
        if (bySlug) return bySlug.orgId;
      }
      if (requestedOrgId) {
        const byOrg = V26_CUSTOMER_ZERO_TENANTS.find((tn) => tn.orgId === requestedOrgId);
        if (byOrg) return byOrg.orgId;
      }
      return V26_CUSTOMER_ZERO_TENANTS[0].orgId;
    }
    return requestedOrgId || activeOrgId || '';
  });

  const [activeTab, setActiveTab] = useState<BuilderTab>('overview');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [websites, setWebsites] = useState<WebsiteRecord[]>([]);
  const [domains, setDomains] = useState<DomainRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [nexoConns, setNexoConns] = useState<NexoConnRecord[]>([]);
  const [serverOrgApproved, setServerOrgApproved] = useState<boolean | null>(null);
  const [partialWarnings, setPartialWarnings] = useState<string[]>([]);
  const [loadDiagnostic, setLoadDiagnostic] = useState<LoadDiagnostic | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [busy, setBusy] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  // Editable draft form
  const [draftTemplateId, setDraftTemplateId] = useState<WebsiteTemplateId>('corporate');
  const [draftCms, setDraftCms] = useState<WebsiteCmsContent | null>(null);
  const [newDomainInput, setNewDomainInput] = useState('');
  const [nexoExternalIds, setNexoExternalIds] = useState<Record<string, string>>({});

  // Provision draft form (for authorized eligible org with 0 websites)
  const [provisionSlug, setProvisionSlug] = useState('');
  const [provisionTemplateId, setProvisionTemplateId] = useState<WebsiteTemplateId>('corporate');

  const getAuthHeaders = useCallback(
    (withJson = false): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (withJson) headers['Content-Type'] = 'application/json';
      const token = getAccessToken();
      if (token) headers.Authorization = `Bearer ${token}`;
      return headers;
    },
    [getAccessToken]
  );

  // Load authorized organization list in non-DEMO mode (never falls back to fake test fixture UUIDs!)
  useEffect(() => {
    if (demo) {
      setOrgsLoading(false);
      return;
    }

    let cancelled = false;
    async function loadAuthorizedOrgs() {
      setOrgsLoading(true);
      if (!isAuthenticated) {
        if (!cancelled) {
          setOrgOptions([]);
          setSelectedOrgId('');
          setOrgsLoading(false);
          setLoading(false);
          setLoadDiagnostic({
            kind: 'auth_required',
            status: 401,
            code: 'AUTHENTICATION_REQUIRED',
            endpoint: '/api/v1/websites',
          });
        }
        return;
      }

      const opts: OrgOption[] = [];
      const seen = new Set<string>();

      for (const m of memberships) {
        const oid = m.org_id;
        if (oid && !seen.has(oid)) {
          seen.add(oid);
          const name = m.organization?.trading_name || m.organization?.legal_name || oid.slice(0, 8);
          opts.push({
            orgId: oid,
            slug: m.organization?.slug || slugFromText(name),
            displayName: name,
            classification: 'REAL',
          });
        }
      }

      if (activeOrgId && !seen.has(activeOrgId)) {
        seen.add(activeOrgId);
        opts.push({
          orgId: activeOrgId,
          slug: '',
          displayName: activeOrgId,
          classification: 'REAL',
        });
      }

      // Platform admin with MFA AAL2 can browse all real DB organizations via existing authorized endpoint
      if (isPlatformAdmin && mfaVerifiedAal2) {
        const res = await fetchJsonWithTimeout(
          '/api/v1/admin/master-data?domain=organizations&pageSize=100',
          { headers: getAuthHeaders(false) }
        );
        if (res.ok && res.data && Array.isArray(res.data.rows)) {
          for (const raw of res.data.rows as Array<Record<string, unknown>>) {
            const oid = String(raw.id || '').trim();
            if (!oid || seen.has(oid)) continue;
            seen.add(oid);
            const name = String(raw.display_name || raw.legal_name || raw.slug || oid.slice(0, 8));
            const isDemoRow = Boolean(raw.is_demo);
            opts.push({
              orgId: oid,
              slug: String(raw.slug || slugFromText(name)).toLowerCase(),
              displayName: name,
              classification: isDemoRow ? 'DEMO' : 'REAL',
              provinceName: typeof raw.province_name === 'string' ? raw.province_name : '',
              approved: raw.verification_status === 'verified' || raw.status === 'approved',
            });
          }
        }
      }

      if (cancelled) return;
      setOrgOptions(opts);
      setOrgsLoading(false);

      // Resolve requested slug / orgId cleanly — NEVER silently substitute AG when ROAR was requested
      if (requestedOrgId && opts.some((o) => o.orgId === requestedOrgId)) {
        setSelectedOrgId(requestedOrgId);
      } else if (requestedSlug) {
        const exact = opts.find((o) => o.slug === requestedSlug);
        const partial = opts.find(
          (o) =>
            o.slug &&
            (o.slug.includes(requestedSlug) ||
              requestedSlug.includes(o.slug) ||
              slugFromText(o.displayName).includes(requestedSlug))
        );
        if (exact) setSelectedOrgId(exact.orgId);
        else if (partial) setSelectedOrgId(partial.orgId);
        else if (requestedOrgId && isPlatformAdmin && mfaVerifiedAal2) setSelectedOrgId(requestedOrgId);
        else if (opts[0]) setSelectedOrgId(opts[0].orgId);
        else setSelectedOrgId('');
      } else if (activeOrgId && opts.some((o) => o.orgId === activeOrgId)) {
        setSelectedOrgId(activeOrgId);
      } else if (opts[0]) {
        setSelectedOrgId(opts[0].orgId);
      } else {
        setSelectedOrgId('');
      }
    }

    void loadAuthorizedOrgs();
    return () => {
      cancelled = true;
    };
  }, [
    demo,
    isAuthenticated,
    isPlatformAdmin,
    mfaVerifiedAal2,
    activeOrgId,
    memberships,
    requestedOrgId,
    requestedSlug,
    getAuthHeaders,
  ]);

  const loadAll = useCallback(
    async (targetOrgId: string) => {
      if (!demo && !isAuthenticated) {
        setLoading(false);
        setLoadDiagnostic({
          kind: 'auth_required',
          status: 401,
          code: 'AUTHENTICATION_REQUIRED',
          endpoint: '/api/v1/websites',
        });
        return;
      }

      setLoading(true);
      setLoadDiagnostic(null);
      setPartialWarnings([]);
      setFeedback(null);

      // In non-DEMO mode, omitting orgId lets the server scope strictly to session.orgId
      const query = targetOrgId ? `?orgId=${encodeURIComponent(targetOrgId)}` : '';
      const headers = getAuthHeaders(false);

      const [wRes, dRes, lRes, nRes] = await Promise.all([
        fetchJsonWithTimeout(`/api/v1/websites${query}`, { headers }),
        fetchJsonWithTimeout(`/api/v1/websites/domains${query}`, { headers }),
        fetchJsonWithTimeout(`/api/v1/websites/leads${query}`, { headers }),
        fetchJsonWithTimeout(`/api/v1/nexo/connections${query}`, { headers }),
      ]);

      if (!mountedRef.current) return;

      if (!wRes.ok) {
        setWebsites([]);
        setDraftCms(null);
        setServerOrgApproved(null);
        setLoadDiagnostic(classifyFailure(wRes.status, wRes.errorCode, `/api/v1/websites${query}`));
        setLoading(false);
        return;
      }

      const wData = wRes.data || {};
      const list = Array.isArray(wData.websites) ? (wData.websites as WebsiteRecord[]) : [];
      setWebsites(list);
      setServerOrgApproved(
        typeof wData.serverOrgApproved === 'boolean' ? wData.serverOrgApproved : null
      );

      const warnings: string[] = [];
      if (dRes.ok && dRes.data && Array.isArray(dRes.data.domains)) {
        setDomains(dRes.data.domains as DomainRecord[]);
      } else {
        setDomains([]);
        warnings.push(`/api/v1/websites/domains (${dRes.status ?? 'NET'}: ${dRes.errorCode})`);
      }

      if (lRes.ok && lRes.data && Array.isArray(lRes.data.leads)) {
        setLeads(lRes.data.leads as LeadRecord[]);
      } else {
        setLeads([]);
        warnings.push(`/api/v1/websites/leads (${lRes.status ?? 'NET'}: ${lRes.errorCode})`);
      }

      if (nRes.ok && nRes.data && Array.isArray(nRes.data.connections)) {
        const conns = nRes.data.connections as NexoConnRecord[];
        setNexoConns(conns);
        const extMap: Record<string, string> = {};
        for (const c of conns) extMap[c.connectorId] = c.externalId || '';
        setNexoExternalIds(extMap);
      } else {
        setNexoConns([]);
        warnings.push(`/api/v1/nexo/connections (${nRes.status ?? 'NET'}: ${nRes.errorCode})`);
      }
      setPartialWarnings(warnings);

      if (list[0]) {
        setDraftTemplateId(list[0].templateId);
        setDraftCms(JSON.parse(JSON.stringify(list[0].cmsContent)) as WebsiteCmsContent);
      } else {
        setDraftCms(null);
      }

      setLoading(false);
    },
    [demo, isAuthenticated, getAuthHeaders]
  );

  useEffect(() => {
    if (orgsLoading) return;
    if (!demo && !isAuthenticated) {
      setLoading(false);
      return;
    }
    void loadAll(selectedOrgId);
  }, [orgsLoading, demo, isAuthenticated, selectedOrgId, loadAll]);

  const activeSite = websites[0] ?? null;
  const activeOrgOption = useMemo(
    () => orgOptions.find((o) => o.orgId === selectedOrgId) ?? orgOptions[0] ?? null,
    [orgOptions, selectedOrgId]
  );

  useEffect(() => {
    if (activeOrgOption && !provisionSlug) {
      setProvisionSlug(activeOrgOption.slug || slugFromText(activeOrgOption.displayName) || '');
    }
  }, [activeOrgOption, provisionSlug]);

  const publicUrl =
    typeof window !== 'undefined' && activeSite
      ? `${window.location.origin}/site/${activeSite.slug}`
      : activeSite
        ? `https://bizbox-nine.vercel.app/site/${activeSite.slug}`
        : '';

  async function handleProvisionDraft() {
    const cleanSlug = slugFromText(provisionSlug || activeOrgOption?.slug || '');
    if (!cleanSlug) {
      setFeedback({
        ok: false,
        text: L_WF(
          locale,
          'Vui lòng nhập đường dẫn website hợp lệ (chữ thường, số, dấu gạch ngang).',
          'Please enter a valid website slug (lowercase letters, numbers, hyphens).',
          '请输入有效的网站路径标识。',
          '有効なウェブサイトスラッグを入力してください。',
          '유효한 웹사이트 슬러그를 입력하세요.'
        ),
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    const res = await fetchJsonWithTimeout('/api/v1/websites', {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        orgId: selectedOrgId || undefined,
        slug: cleanSlug,
        templateId: provisionTemplateId,
        displayName: activeOrgOption?.displayName || cleanSlug,
        provinceName: activeOrgOption?.provinceName || '',
        orgApproved: demo ? true : undefined,
        idempotencyKey: `wf-init-${selectedOrgId || cleanSlug}-${Date.now().toString(36)}`,
      }),
    });
    setBusy(false);
    if (!res.ok || !res.data?.website) {
      setFeedback({
        ok: false,
        text: `${res.errorCode || 'PROVISION_FAILED'}${res.status ? ` (HTTP ${res.status})` : ''}`,
      });
      return;
    }
    const created = res.data.website as WebsiteRecord;
    setWebsites([created]);
    setDraftTemplateId(created.templateId);
    setDraftCms(JSON.parse(JSON.stringify(created.cmsContent)) as WebsiteCmsContent);
    setFeedback({ ok: true, text: t.provisionedDraftNotice });
  }

  async function handleSaveDraft(note = 'Updated via Website Builder') {
    if (!activeSite || !draftCms) return;
    setBusy(true);
    setFeedback(null);
    const res = await fetchJsonWithTimeout('/api/v1/websites', {
      method: 'PATCH',
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        websiteId: activeSite.id,
        actorOrgId: selectedOrgId || activeSite.orgId,
        action: 'save_draft',
        templateId: draftTemplateId,
        cmsContent: draftCms,
        note,
      }),
    });
    setBusy(false);
    if (!res.ok || !res.data?.website) {
      setFeedback({
        ok: false,
        text: `${res.errorCode || 'SAVE_FAILED'}${res.status ? ` (HTTP ${res.status})` : ''}`,
      });
    } else {
      const updated = res.data.website as WebsiteRecord;
      setWebsites([updated]);
      setDraftCms(JSON.parse(JSON.stringify(updated.cmsContent)) as WebsiteCmsContent);
      setFeedback({ ok: true, text: t.messages.savedOk });
    }
  }

  async function handleStatusAction(action: 'publish' | 'unpublish') {
    if (!activeSite) return;
    setBusy(true);
    setFeedback(null);
    const res = await fetchJsonWithTimeout('/api/v1/websites', {
      method: 'PATCH',
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        websiteId: activeSite.id,
        actorOrgId: selectedOrgId || activeSite.orgId,
        action,
      }),
    });
    setBusy(false);
    if (!res.ok || !res.data?.website) {
      setFeedback({
        ok: false,
        text: `${res.errorCode || 'ACTION_FAILED'}${res.status ? ` (HTTP ${res.status})` : ''}`,
      });
    } else {
      setWebsites([res.data.website as WebsiteRecord]);
      setFeedback({
        ok: true,
        text: action === 'publish' ? t.messages.publishedOk : t.messages.unpublishedOk,
      });
    }
  }

  async function handleRollback(revisionNumber: number) {
    if (!activeSite) return;
    setBusy(true);
    setFeedback(null);
    const res = await fetchJsonWithTimeout('/api/v1/websites', {
      method: 'PATCH',
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        websiteId: activeSite.id,
        actorOrgId: selectedOrgId || activeSite.orgId,
        action: 'rollback',
        revisionNumber,
      }),
    });
    setBusy(false);
    if (!res.ok || !res.data?.website) {
      setFeedback({
        ok: false,
        text: `${res.errorCode || 'ROLLBACK_FAILED'}${res.status ? ` (HTTP ${res.status})` : ''}`,
      });
    } else {
      const updated = res.data.website as WebsiteRecord;
      setWebsites([updated]);
      setDraftTemplateId(updated.templateId);
      setDraftCms(JSON.parse(JSON.stringify(updated.cmsContent)) as WebsiteCmsContent);
      setFeedback({ ok: true, text: t.messages.rollbackOk });
    }
  }

  async function handleRegisterDomain() {
    if (!activeSite || !newDomainInput.trim()) return;
    setBusy(true);
    setFeedback(null);
    const res = await fetchJsonWithTimeout('/api/v1/websites/domains', {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        websiteId: activeSite.id,
        domainName: newDomainInput.trim(),
      }),
    });
    setBusy(false);
    if (!res.ok || !res.data?.domain) {
      setFeedback({
        ok: false,
        text: `${res.errorCode || 'DOMAIN_FAILED'}${res.status ? ` (HTTP ${res.status})` : ''}`,
      });
    } else {
      setDomains((prev) => [res.data!.domain as DomainRecord, ...prev]);
      setNewDomainInput('');
      setFeedback({ ok: true, text: t.messages.domainTokenNote });
    }
  }

  async function handleToggleNexoConsent(
    connectorId: string,
    nextConsent: boolean,
    scopes: string[]
  ) {
    setBusy(true);
    setFeedback(null);
    const res = await fetchJsonWithTimeout('/api/v1/nexo/connections', {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        orgId: selectedOrgId || activeSite?.orgId || undefined,
        connectorId,
        externalId: nexoExternalIds[connectorId] || '',
        consentGranted: nextConsent,
        consentScopes: scopes,
      }),
    });
    setBusy(false);
    if (!res.ok || !res.data?.connection) {
      setFeedback({
        ok: false,
        text: `${res.errorCode || 'NEXO_UPDATE_FAILED'}${res.status ? ` (HTTP ${res.status})` : ''}`,
      });
    } else {
      const conn = res.data.connection as NexoConnRecord;
      setNexoConns((prev) => [conn, ...prev.filter((c) => c.connectorId !== connectorId)]);
      setFeedback({ ok: true, text: t.messages.nexoHonestNotice });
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

  const tabs = [
    { id: 'overview', label: t.tabs.overview, icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'templates', label: t.tabs.templates, icon: <LayoutTemplate className="w-3.5 h-3.5" /> },
    { id: 'editor', label: t.tabs.editor, icon: <Save className="w-3.5 h-3.5" /> },
    { id: 'branding', label: t.tabs.branding, icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'domains', label: t.tabs.domains, icon: <Link2 className="w-3.5 h-3.5" />, count: domains.length || undefined },
    { id: 'seo', label: t.tabs.seo, icon: <Search className="w-3.5 h-3.5" /> },
    { id: 'revisions', label: t.tabs.revisions, icon: <History className="w-3.5 h-3.5" />, count: activeSite?.revisions?.length || undefined },
    { id: 'leads', label: t.tabs.leads, icon: <Inbox className="w-3.5 h-3.5" />, count: leads.length || undefined },
    { id: 'nexo', label: t.tabs.nexo, icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  ];

  const siteStatusTone: StatusTone =
    activeSite?.publicationStatus === 'published'
      ? 'success'
      : activeSite?.publicationStatus === 'suspended'
        ? 'danger'
        : 'warning';

  const previewPrimary = sanitizeHexColor(draftCms?.branding.primaryColor, '#0F172A');
  const previewAccent = sanitizeHexColor(draftCms?.branding.accentColor, '#0284C7');

  const saveDisabledReason = busy
    ? L_WF(locale, 'Đang xử lý yêu cầu...', 'Request in progress...', '请求处理中...', '処理中...', '처리 중...')
    : !activeSite
      ? L_WF(
          locale,
          'Chưa có website nháp cho doanh nghiệp đang chọn.',
          'No draft website exists yet for the selected enterprise.',
          '当前企业尚无草稿网站。',
          '選択中の企業に下書きサイトがありません。',
          '선택한 기업에 초안 웹사이트가 없습니다.'
        )
      : undefined;

  const publishDisabledReason = busy
    ? saveDisabledReason
    : !activeSite
      ? saveDisabledReason
      : serverOrgApproved === false
        ? L_WF(
            locale,
            'Doanh nghiệp chưa được duyệt xác minh trên máy chủ (cấm tự động xuất bản).',
            'Enterprise is not server-verified yet (auto-publish blocked).',
            '企业尚未通过服务端核验（禁止自动发布）。',
            '企業はサーバー検証未完了です（自動公開不可）。',
            '기업이 서버 검증되지 않았습니다 (자동 게시 차단).'
          )
        : undefined;

  function renderDiagnosticCard(diag: LoadDiagnostic) {
    const meta: Record<
      DiagnosticKind,
      { title: string; desc: string; tone: string; icon: typeof AlertTriangle; showAccountBtn?: boolean }
    > = {
      auth_required: {
        title: L_WF(locale, 'Cần đăng nhập để quản lý website', 'Sign-in required', '需要登录', 'ログインが必要です', '로그인이 필요합니다'),
        desc: L_WF(
          locale,
          'Nhà máy website chỉ cho phép tài khoản đã xác thực truy cập đúng doanh nghiệp của mình.',
          'Website Factory requires an authenticated session scoped to your organization.',
          '建站工厂仅允许已登录用户访问所属企业。',
          'ウェブサイトファクトリーは認証済みユーザーのみ利用可能です。',
          '웹사이트 팩토리는 인증된 사용자만 이용할 수 있습니다.'
        ),
        tone: 'border-amber-200 bg-amber-50/70 text-amber-950',
        icon: Lock,
        showAccountBtn: true,
      },
      mfa_required: {
        title: L_WF(locale, 'Yêu cầu xác thực 2 bước (MFA AAL2)', 'MFA AAL2 verification required', '需要 MFA AAL2 双因素验证', 'MFA AAL2 認証が必要です', 'MFA AAL2 인증이 필요합니다'),
        desc: L_WF(
          locale,
          'Truy cập chéo doanh nghiệp dành cho quản trị viên bắt buộc phiên xác thực hai bước AAL2.',
          'Cross-tenant admin access requires an active MFA AAL2 session.',
          '跨企业管理操作需要有效的 MFA AAL2 会话。',
          '企業横断の管理操作には有効な MFA AAL2 セッションが必要です。',
          '교차 기업 관리 작업에는 유효한 MFA AAL2 세션이 필요합니다.'
        ),
        tone: 'border-amber-200 bg-amber-50/70 text-amber-950',
        icon: ShieldAlert,
        showAccountBtn: true,
      },
      permission_denied: {
        title: L_WF(locale, 'Không có quyền truy cập doanh nghiệp này', 'Permission denied', '无权访问该企业', 'この企業へのアクセス権限がありません', '이 기업에 대한 권한이 없습니다'),
        desc: L_WF(
          locale,
          'Cô lập dữ liệu đa doanh nghiệp đã chặn truy cập trái phép. Vui lòng chọn doanh nghiệp thuộc quyền của bạn.',
          'Tenant isolation blocked unauthorized access. Select an enterprise you belong to.',
          '多租户隔离已阻止未授权访问。请选择您所属的企业。',
          'テナント分離によりアクセスが拒否されました。所属企業を選択してください。',
          '테넌트 격리로 인해 접근이 차단되었습니다. 소속 기업을 선택하세요.'
        ),
        tone: 'border-rose-200 bg-rose-50/70 text-rose-950',
        icon: ShieldAlert,
      },
      not_eligible: {
        title: L_WF(locale, 'Doanh nghiệp chưa đủ điều kiện tạo website', 'Enterprise not yet eligible', '企业尚未满足建站条件', '企業はまだ作成条件を満たしていません', '기업이 아직 생성 요건을 충족하지 않았습니다'),
        desc: L_WF(
          locale,
          'Hồ sơ doanh nghiệp cần được phê duyệt xác minh trước khi khởi tạo hoặc xuất bản website.',
          'Business verification approval is required before provisioning or publishing.',
          '需先通过企业核验审批，方可创建或发布网站。',
          '作成・公開前に企業認証の承認が必要です。',
          '생성 및 게시 전에 기업 검증 승인이 필요합니다.'
        ),
        tone: 'border-amber-200 bg-amber-50/70 text-amber-950',
        icon: AlertTriangle,
      },
      config_required: {
        title: L_WF(locale, 'Dịch vụ dữ liệu tạm gián đoạn hoặc chưa cấu hình', 'Data service unavailable', '数据服务暂不可用或未配置', 'データサービスが利用できません', '데이터 서비스를 사용할 수 없습니다'),
        desc: L_WF(
          locale,
          'Máy chủ không thể đọc cơ sở dữ liệu Supabase lúc này. Dữ liệu giả KHÔNG được hiển thị thay thế.',
          'The backend cannot reach Supabase storage right now. No demo fallback is shown.',
          '后端当前无法连接 Supabase 存储，不显示演示数据回退。',
          '現在 Supabase に接続できません。デモデータへのフォールバックは行いません。',
          '현재 Supabase에 연결할 수 없습니다. 데모 폴백을 표시하지 않습니다.'
        ),
        tone: 'border-orange-200 bg-orange-50/70 text-orange-950',
        icon: AlertTriangle,
      },
      server_error: {
        title: L_WF(locale, 'Lỗi máy chủ', 'Server error', '服务器错误', 'サーバーエラー', '서버 오류'),
        desc: L_WF(
          locale,
          'Yêu cầu gặp lỗi phía máy chủ. Vui lòng thử lại hoặc kiểm tra nhật ký hệ thống.',
          'The request encountered a server error. Please retry or check server logs.',
          '请求遇到服务器错误，请重试或检查日志。',
          'サーバーエラーが発生しました。再試行してください。',
          '서버 오류가 발생했습니다. 다시 시도하세요.'
        ),
        tone: 'border-rose-200 bg-rose-50/70 text-rose-950',
        icon: AlertTriangle,
      },
      network_error: {
        title: L_WF(locale, 'Không thể kết nối máy chủ API', 'Network error', '网络连接失败', 'ネットワークエラー', '네트워크 오류'),
        desc: L_WF(
          locale,
          'Không nhận được phản hồi từ API trong thời gian cho phép. Nhấn Thử lại để kiểm tra lại.',
          'No response received from the API before timeout. Click Retry to test again.',
          'API 在超时前未返回响应，请点击重试。',
          'API がタイムアウトしました。再試行してください。',
          'API 응답 시간이 초과되었습니다. 다시 시도하세요.'
        ),
        tone: 'border-rose-200 bg-rose-50/70 text-rose-950',
        icon: WifiOff,
      },
    };
    const info = meta[diag.kind];
    const Icon = info.icon;
    return (
      <div
        role="alert"
        data-testid="wf-diagnostic-card"
        data-diagnostic-kind={diag.kind}
        className={`rounded-xl border p-5 space-y-3 ${info.tone}`}
      >
        <div className="flex items-start gap-3">
          <Icon className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <h2 className="text-sm font-bold">{info.title}</h2>
            <p className="text-xs leading-relaxed opacity-90">{info.desc}</p>
            <p className="text-[11px] font-mono opacity-80 break-all">
              {diag.status ? `HTTP ${diag.status} · ` : ''}
              {diag.code} · {diag.endpoint}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => void loadAll(selectedOrgId)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#101828] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {L_WF(locale, 'Thử lại', 'Retry', '重试', '再試行', '다시 시도')}
          </button>
          {info.showAccountBtn && (
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#D0D5DD] bg-white text-[#101828] text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              {L_WF(locale, 'Mở Trung tâm tài khoản', 'Open Account Center', '前往账户中心', 'アカウントセンター', '계정 센터 열기')}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-3 space-y-3 pb-20">
      <CompactPageHeader
        meta={<span>{demo ? `${t.badge} · DEMO` : t.badge}</span>}
        title={t.pageTitle}
        description={`${t.freePlanBadge} · ${t.noCardRequired}`}
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={busy || !activeSite}
              title={saveDisabledReason}
              onClick={() => void handleSaveDraft()}
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-[#D0D5DD] bg-white text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Save className="w-3.5 h-3.5" />
              {t.actions.saveDraft}
            </button>
            {activeSite?.publicationStatus === 'published' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleStatusAction('unpublish')}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-amber-600 hover:bg-amber-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-45"
              >
                {t.actions.unpublish}
              </button>
            ) : (
              <button
                type="button"
                disabled={busy || !activeSite || serverOrgApproved === false}
                title={publishDisabledReason}
                onClick={() => void handleStatusAction('publish')}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#155EEF] hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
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
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-[#D0D5DD] bg-white hover:bg-slate-50 text-xs font-semibold text-[#101828] cursor-pointer"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  {t.v261.previewDraft}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/site/${activeSite.slug}`)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#101828] hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t.preview.openPublic}
                </button>
              </>
            )}
          </div>
        }
      />

      {/* Compact single-row tenant & status bar */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <label htmlFor="wf-org-select" className="text-[11px] font-semibold text-[#475467] shrink-0">
            {L_WF(locale, 'Doanh nghiệp', 'Enterprise', '企业', '企業', '기업')}:
          </label>
          {orgOptions.length > 0 ? (
            <select
              id="wf-org-select"
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              className="h-8 max-w-[260px] rounded-md border border-[#D0D5DD] bg-white px-2 text-xs font-medium text-[#101828]"
            >
              {orgOptions.map((opt) => (
                <option key={opt.orgId} value={opt.orgId}>
                  {opt.displayName} [{classificationBadgeLabel(opt.classification, locale)}]
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-[#667085]">
              {orgsLoading
                ? L_WF(locale, 'Đang kiểm tra quyền doanh nghiệp...', 'Loading organizations...', '正在加载企业...', '企業を読み込み中...', '기업 불러오는 중...')
                : L_WF(locale, 'Chưa có doanh nghiệp được cấp quyền', 'No authorized enterprise loaded', '无已授权企业', '権限のある企業がありません', '권한 있는 기업 없음')}
            </span>
          )}
          {activeOrgOption && (
            <StatusIndicator
              tone={classificationTone(activeOrgOption.classification)}
              label={classificationBadgeLabel(activeOrgOption.classification, locale)}
            />
          )}
          {activeSite && (
            <StatusIndicator
              tone={siteStatusTone}
              label={t.status[activeSite.publicationStatus]}
            />
          )}
          {serverOrgApproved !== null && (
            <StatusIndicator
              tone={serverOrgApproved ? 'success' : 'danger'}
              label={serverOrgApproved ? t.v261.serverApprovedBadge : t.v261.serverUnapprovedBadge}
            />
          )}
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#475467]">
          <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${demo ? 'text-amber-600' : 'text-sky-600'}`} />
          <span className="truncate max-w-[360px]">
            {demo ? t.demoBanner : t.v261.supabasePersistenceBanner}
          </span>
        </div>
      </div>

      {partialWarnings.length > 0 && (
        <div className="rounded-lg px-3 py-2 text-[11px] border border-amber-200 bg-amber-50 text-amber-900 flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>
            {L_WF(
              locale,
              'Một số API phụ chưa tải được:',
              'Some secondary endpoints failed:',
              '部分辅助接口加载失败：',
              '一部サブ API の取得に失敗:',
              '일부 보조 API 로드 실패:'
            )}{' '}
            {partialWarnings.join(' · ')}
          </span>
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-2 border ${
            feedback.ok
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : 'bg-rose-50 text-rose-900 border-rose-200'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <WorkspaceTabs
        items={tabs}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as BuilderTab)}
      />

      {/* Explicit state handling — NO infinite spinner when !activeSite */}
      {loading || orgsLoading ? (
        <div
          data-testid="wf-loading-state"
          className="rounded-xl border border-[#E4E7EC] bg-white p-8 text-center space-y-2"
        >
          <div className="w-6 h-6 rounded-full border-2 border-[#155EEF] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-[#475467]">
            {L_WF(locale, 'Đang tải dữ liệu website từ máy chủ...', 'Loading website workspace...', '正在加载网站工作台...', 'ウェブサイトを読み込み中...', '웹사이트 작업공간 불러오는 중...')}
          </p>
        </div>
      ) : loadDiagnostic ? (
        renderDiagnosticCard(loadDiagnostic)
      ) : !activeSite || !draftCms ? (
        <div
          data-testid="wf-empty-state"
          className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[#101828]">
                {L_WF(
                  locale,
                  'Chưa có website nháp cho doanh nghiệp này',
                  'No draft website provisioned yet',
                  '该企业尚未创建草稿网站',
                  'この企業の下書きサイトはまだありません',
                  '이 기업의 초안 웹사이트가 아직 없습니다'
                )}
              </h2>
              <p className="text-xs text-[#475467]">
                {serverOrgApproved === false
                  ? t.unapprovedBlockedNotice
                  : t.freePlanDesc}
              </p>
            </div>
            <StatusIndicator
              tone={serverOrgApproved === false ? 'danger' : 'info'}
              label={
                serverOrgApproved === false
                  ? t.v261.serverUnapprovedBadge
                  : L_WF(locale, 'Sẵn sàng khởi tạo nháp', 'Ready to initialize draft', '可初始化草稿', '下書き作成可能', '초안 생성 가능')
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-2xl">
            <input
              type="text"
              value={provisionSlug}
              onChange={(e) => setProvisionSlug(e.target.value)}
              placeholder="slug-doanh-nghiep"
              className="h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs font-mono"
            />
            <select
              value={provisionTemplateId}
              onChange={(e) => setProvisionTemplateId(e.target.value as WebsiteTemplateId)}
              className="h-9 rounded-md border border-[#D0D5DD] bg-white px-2.5 text-xs"
            >
              {WEBSITE_TEMPLATES_12.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.label[locale]}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busy || (!demo && serverOrgApproved === false)}
              onClick={() => void handleProvisionDraft()}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-md bg-[#155EEF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              {busy ? t.provisioning : t.provisionBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left Editor Panel */}
          <div className="xl:col-span-7 space-y-4">
            {activeTab === 'overview' && (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-lg border border-[#E4E7EC] p-2.5">
                    <p className="text-[11px] text-[#475467]">{t.fields.slug}</p>
                    <p className="text-xs font-bold text-[#101828] truncate mt-0.5">/site/{activeSite.slug}</p>
                  </div>
                  <div className="rounded-lg border border-[#E4E7EC] p-2.5">
                    <p className="text-[11px] text-[#475467]">{t.adminTab.quotasTitle}</p>
                    <p className="text-xs font-bold text-[#101828] mt-0.5">
                      1 / {FREE_WEBSITE_PLAN_ENTITLEMENT.maxWebsitesPerApprovedOrg} • {FREE_WEBSITE_PLAN_ENTITLEMENT.maxStorageMb}MB
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E4E7EC] p-2.5">
                    <p className="text-[11px] text-[#475467]">{t.tabs.revisions}</p>
                    <p className="text-xs font-bold text-[#101828] mt-0.5">#{activeSite.currentRevision}</p>
                  </div>
                  <div className="rounded-lg border border-[#E4E7EC] p-2.5">
                    <p className="text-[11px] text-[#475467]">{t.tabs.leads}</p>
                    <p className="text-xs font-bold text-[#101828] mt-0.5">{leads.length}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[#D0D5DD] text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedUrl ? t.actions.copied : t.actions.copyUrl}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/company/${activeSite.publicProfile.storefrontSlug}`)}
                    className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[#D0D5DD] text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5" />
                    {t.preview.openStorefront}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/business-360')}
                    className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[#D0D5DD] text-xs font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    {t.preview.openBusiness360}
                  </button>
                </div>

                <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-3 flex items-center gap-3">
                  <QrCodeSvg code={publicUrl} size={76} />
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-xs font-bold text-[#101828]">{t.preview.qrTitle}</h3>
                    <p className="text-[11px] text-[#475467]">{t.preview.qrHint}</p>
                    <p className="text-[11px] font-mono text-slate-600 break-all">{publicUrl}</p>
                  </div>
                </div>
                <p className="text-[11px] text-[#475467]">{t.messages.privateKycExcluded}</p>
              </div>
            )}

            {activeTab === 'templates' && (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-3">
                <h2 className="text-sm font-bold text-[#101828]">{t.tabs.templates}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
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
                        className={`text-left rounded-lg border overflow-hidden transition-all cursor-pointer ${
                          selected
                            ? 'border-[#155EEF] ring-2 ring-[#155EEF]/20 bg-[#F8FAFC]'
                            : 'border-[#E4E7EC] hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className={`h-11 bg-gradient-to-r ${tpl.previewAccentClass} p-2 flex items-end justify-between`}>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">
                            {tpl.layoutStyle}
                          </span>
                          {selected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <div className="p-2.5 space-y-0.5">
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
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-3">
                <p className="text-[11px] text-[#475467] bg-slate-50 border border-[#E4E7EC] rounded-md p-2">
                  {t.messages.safeContentNote}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#344054]">{t.fields.siteTitle}</label>
                    <input
                      type="text"
                      value={draftCms.siteTitle}
                      onChange={(e) => setDraftCms({ ...draftCms, siteTitle: e.target.value })}
                      className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#344054]">{t.fields.tagline}</label>
                    <input
                      type="text"
                      value={draftCms.tagline}
                      onChange={(e) => setDraftCms({ ...draftCms, tagline: e.target.value })}
                      className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.heroHeadline}</label>
                  <input
                    type="text"
                    value={draftCms.heroHeadline}
                    onChange={(e) => setDraftCms({ ...draftCms, heroHeadline: e.target.value })}
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.heroSubheadline}</label>
                  <input
                    type="text"
                    value={draftCms.heroSubheadline}
                    onChange={(e) => setDraftCms({ ...draftCms, heroSubheadline: e.target.value })}
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#344054]">{t.fields.aboutSummary}</label>
                  <textarea
                    rows={3}
                    value={draftCms.aboutSummary}
                    onChange={(e) => setDraftCms({ ...draftCms, aboutSummary: e.target.value })}
                    className="w-full rounded-md border border-[#D0D5DD] px-2.5 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#E4E7EC]">
                  <input
                    type="text"
                    placeholder={t.fields.phone}
                    value={draftCms.contact.phone}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, contact: { ...draftCms.contact, phone: e.target.value } })
                    }
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder={t.fields.zalo}
                    value={draftCms.contact.zalo}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, contact: { ...draftCms.contact, zalo: e.target.value } })
                    }
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                  />
                  <input
                    type="url"
                    placeholder={t.fields.facebook}
                    value={draftCms.contact.facebookUrl}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, contact: { ...draftCms.contact, facebookUrl: e.target.value } })
                    }
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                  />
                  <input
                    type="email"
                    placeholder={t.fields.email}
                    value={draftCms.contact.email}
                    onChange={(e) =>
                      setDraftCms({ ...draftCms, contact: { ...draftCms.contact, email: e.target.value } })
                    }
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                  />
                </div>
                <input
                  type="text"
                  placeholder={t.fields.address}
                  value={draftCms.contact.address}
                  onChange={(e) =>
                    setDraftCms({ ...draftCms, contact: { ...draftCms.contact, address: e.target.value } })
                  }
                  className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                />
                <div className="pt-2 border-t border-[#E4E7EC] space-y-1.5">
                  <p className="text-xs font-semibold text-[#344054]">
                    {L_WF(locale, 'Mục hiển thị', 'Sections', '页面模块', '表示セクション', '표시 섹션')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['home', 'about', 'products', 'catalogue', 'gallery', 'projects', 'news', 'recruitment', 'contact'] as WebsiteSectionKey[]).map(
                      (sec) => {
                        const on = draftCms.enabledSections.includes(sec);
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => toggleSection(sec)}
                            className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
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
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#344054]">{t.fields.primaryColor}</label>
                    <input
                      type="color"
                      value={previewPrimary}
                      onChange={(e) =>
                        setDraftCms({ ...draftCms, branding: { ...draftCms.branding, primaryColor: e.target.value } })
                      }
                      className="h-9 w-full rounded border border-[#D0D5DD] cursor-pointer"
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
                      className="h-9 w-full rounded border border-[#D0D5DD] cursor-pointer"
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
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs bg-white"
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
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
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
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                  />
                </div>
              </div>
            )}

            {activeTab === 'domains' && (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-3">
                <p className="text-xs text-[#475467] bg-slate-50 border border-[#E4E7EC] rounded-md p-2.5">
                  {t.messages.domainTokenNote}
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder={t.fields.customDomain}
                    value={newDomainInput}
                    onChange={(e) => setNewDomainInput(e.target.value)}
                    className="flex-1 h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRegisterDomain()}
                    className="h-9 px-3 rounded-md bg-[#101828] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    {t.actions.addDomain}
                  </button>
                </div>
                <div className="space-y-2">
                  {domains.map((d) => (
                    <div key={d.id} className="rounded-lg border border-[#E4E7EC] p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#101828]">{d.domainName}</span>
                        <StatusIndicator tone="warning" label={t.status.pending_verification} />
                      </div>
                      <p className="text-[11px] text-[#475467]">{t.fields.dnsTxtHint}</p>
                      <code className="block text-[11px] bg-slate-100 px-2 py-1 rounded font-mono break-all text-slate-800">
                        {d.verificationToken}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-3">
                <div className="rounded-md bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900">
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
                    className="w-full h-9 rounded-md border border-[#D0D5DD] px-2.5 text-xs"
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
                    className="w-full rounded-md border border-[#D0D5DD] px-2.5 py-2 text-xs"
                  />
                </div>
                <div className="text-xs text-[#475467]">
                  Canonical: <code className="font-mono text-[#101828]">/site/{activeSite.slug}</code> • Sitemap:{' '}
                  <a
                    href="/api/v1/websites/sitemap"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#155EEF] underline"
                  >
                    /api/v1/websites/sitemap
                  </a>
                </div>
              </div>
            )}

            {activeTab === 'revisions' && (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-2.5">
                {activeSite.revisions.length === 0 ? (
                  <p className="text-xs text-[#475467]">{t.messages.noRevisionsYet}</p>
                ) : (
                  activeSite.revisions.map((rev) => (
                    <div
                      key={rev.revisionNumber}
                      className="rounded-lg border border-[#E4E7EC] p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#101828]">
                          #{rev.revisionNumber} • {rev.templateId}
                        </p>
                        <p className="text-[11px] text-[#475467]">{rev.note}</p>
                        <p className="text-[10px] text-slate-400">{new Date(rev.savedAt).toLocaleString()}</p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleRollback(rev.revisionNumber)}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#D0D5DD] text-[11px] font-semibold text-[#101828] hover:bg-slate-50 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3 h-3" />
                        {t.actions.rollback}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'leads' && (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-2.5">
                {leads.length === 0 ? (
                  <p className="text-xs text-[#475467]">{t.messages.noLeadsYet}</p>
                ) : (
                  leads.map((l) => (
                    <div key={l.id} className="rounded-lg border border-[#E4E7EC] p-3 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#101828]">
                          {l.senderName} {l.senderCompany ? `(${l.senderCompany})` : ''}
                        </span>
                        <span className="text-[10px] text-slate-500">{new Date(l.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-[11px] text-[#475467]">
                        {l.senderEmail} {l.senderPhone ? `• ${l.senderPhone}` : ''}
                      </p>
                      <p className="text-xs text-[#101828] pt-0.5">{l.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'nexo' && (
              <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 space-y-4">
                <div className="rounded-md bg-slate-50 border border-[#E4E7EC] p-2.5 text-xs text-[#344054]">
                  {t.messages.nexoHonestNotice}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 space-y-1.5">
                    <h3 className="text-xs font-bold text-emerald-900">{t.v261.sharedPublicTitle}</h3>
                    <ul className="space-y-0.5 text-[11px] text-emerald-900 list-disc pl-4">
                      {t.v261.sharedPublicItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3 space-y-1.5">
                    <h3 className="text-xs font-bold text-rose-900">{t.v261.excludedPrivateTitle}</h3>
                    <ul className="space-y-0.5 text-[11px] text-rose-900 list-disc pl-4">
                      {t.v261.excludedPrivateItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {contracts.map((contract) => {
                    const conn = nexoConns.find((c) => c.connectorId === contract.connectorId);
                    const state = conn?.connectionState ?? contract.defaultState;
                    return (
                      <div
                        key={contract.connectorId}
                        className="rounded-lg border border-[#E4E7EC] bg-[#F8FAFC] p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-[#101828] truncate">{contract.name}</h4>
                            <p className="text-[10px] text-[#475467]">
                              {contract.apiContractVersion} • liveSync=false
                            </p>
                          </div>
                          <StatusIndicator
                            tone="neutral"
                            label={state === 'disabled' ? t.status.disabled : t.status.not_configured}
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <input
                            type="text"
                            placeholder={t.fields.externalId}
                            value={nexoExternalIds[contract.connectorId] ?? ''}
                            onChange={(e) =>
                              setNexoExternalIds((prev) => ({
                                ...prev,
                                [contract.connectorId]: e.target.value,
                              }))
                            }
                            className="w-full h-8 rounded-md border border-[#D0D5DD] bg-white px-2 text-xs"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void handleToggleNexoConsent(
                                contract.connectorId,
                                !conn?.consentGranted,
                                contract.consentScopes
                              )
                            }
                            className={`h-7 px-2.5 rounded-md text-[11px] font-semibold border cursor-pointer ${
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
          <div className="xl:col-span-5 space-y-2.5 xl:sticky xl:top-16">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#475467]">
                {t.preview.title}
              </span>
              <div className="inline-flex rounded-md border border-[#D0D5DD] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`px-2 py-1 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                    previewMode === 'desktop' ? 'bg-[#101828] text-white' : 'text-[#475467]'
                  }`}
                >
                  <Monitor className="w-3 h-3" />
                  {t.preview.desktop}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`px-2 py-1 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                    previewMode === 'mobile' ? 'bg-[#101828] text-white' : 'text-[#475467]'
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  {t.preview.mobile}
                </button>
              </div>
            </div>

            <div
              className={`rounded-xl border border-[#D0D5DD] bg-[#F8FAFC] overflow-hidden shadow-sm mx-auto transition-all ${
                previewMode === 'mobile' ? 'max-w-[340px]' : 'w-full'
              }`}
            >
              <div className="px-3 py-1.5 bg-slate-100 border-b border-[#E4E7EC] flex items-center gap-2 text-[11px] text-slate-500">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate font-mono">/site/{activeSite.slug}</span>
              </div>
              <div className="p-4 text-white space-y-1.5" style={{ backgroundColor: previewPrimary }}>
                <p className="text-[10px] uppercase tracking-wider text-white/75">{draftTemplateId}</p>
                <h3 className="text-base font-bold leading-tight">{draftCms.heroHeadline || draftCms.siteTitle}</h3>
                <p className="text-xs text-white/85 leading-relaxed">{draftCms.heroSubheadline || draftCms.tagline}</p>
                <div className="pt-1.5 flex flex-wrap gap-1.5">
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                    style={{ backgroundColor: previewAccent }}
                  >
                    {t.cta.callNow}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/15 text-white">
                    {t.cta.sendRfq}
                  </span>
                </div>
              </div>
              <div className="p-3.5 space-y-2.5 bg-white">
                <div>
                  <h4 className="text-xs font-bold text-[#101828]">{t.sections.about}</h4>
                  <p className="text-[11px] text-[#475467] leading-relaxed mt-0.5 line-clamp-4">
                    {draftCms.aboutSummary}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1 pt-2 border-t border-[#E4E7EC]">
                  {draftCms.enabledSections.map((sec) => (
                    <span
                      key={sec}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium"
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

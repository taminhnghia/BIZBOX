import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Send,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { QrCodeSvg } from '../../components/QrCodeSvg';
import { getV26Text } from '../../lib/v26I18n';
import {
  sanitizeHexColor,
  sanitizeSafeUrl,
  type UnifiedPublicSiteProjection,
  type WebsiteCmsItem,
} from '../../lib/v26WebsiteFactoryEngine';

interface PublicBusinessWebsiteViewProps {
  slug?: string;
}

interface PublicSiteResponse {
  ok: boolean;
  simulated?: boolean;
  preview?: boolean;
  website?: UnifiedPublicSiteProjection & { id: string; updatedAt?: string; publishedAt?: string | null };
  error?: string;
}

function SectionItemsGrid({ items, accentHex }: { items: WebsiteCmsItem[]; accentHex: string }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item) => {
        const safeImg = sanitizeSafeUrl(item.imageUrl);
        return (
          <div
            key={item.id}
            className="rounded-xl border border-[#E4E7EC] bg-white overflow-hidden shadow-xs hover:shadow-sm transition-shadow"
          >
            {safeImg && (
              <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                <img src={safeImg} alt={item.title} className="w-full h-full object-cover" loading="lazy" />
              </div>
            )}
            <div className="p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                {item.category && (
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                  >
                    {item.category}
                  </span>
                )}
                {item.dateLabel && <span className="text-[11px] text-slate-500">{item.dateLabel}</span>}
              </div>
              <h3 className="text-sm font-semibold text-[#101828]">{item.title}</h3>
              {item.summary && <p className="text-xs text-[#475467] leading-relaxed">{item.summary}</p>}
              {item.priceLabel && (
                <p className="text-xs font-bold pt-1" style={{ color: accentHex }}>
                  {item.priceLabel}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PublicBusinessWebsiteView({ slug }: PublicBusinessWebsiteViewProps) {
  const { locale, navigate } = useApp();
  const { getAccessToken } = useAuth();
  const t = getV26Text(locale);
  const safeSlug = (slug || '').trim().toLowerCase();
  const isPreviewRequested =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('preview') === '1' ||
      new URLSearchParams(window.location.search).get('preview') === 'true');

  const [loading, setLoading] = useState(true);
  const [site, setSite] = useState<(UnifiedPublicSiteProjection & { id: string }) | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isSimulated, setIsSimulated] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(isPreviewRequested);

  // Lead / RFQ state
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadMessage, setLeadMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [websiteHp, setWebsiteHp] = useState(''); // Honeypot trap
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadStatusMsg, setLeadStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!safeSlug) {
        setErrorCode('WEBSITE_NOT_FOUND');
        setLoading(false);
        return;
      }
      setLoading(true);
      setErrorCode(null);
      try {
        const token = getAccessToken();
        const headers: Record<string, string> = {};
        if (isPreviewRequested && token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const query = isPreviewRequested
          ? `/api/v1/websites?slug=${encodeURIComponent(safeSlug)}&preview=1`
          : `/api/v1/websites?slug=${encodeURIComponent(safeSlug)}`;
        const res = await fetch(query, { headers });
        const data = (await res.json()) as PublicSiteResponse;
        if (!active) return;
        if (!res.ok || !data.ok || !data.website) {
          setErrorCode(data.error || 'WEBSITE_NOT_FOUND');
          setSite(null);
        } else {
          setSite(data.website);
          setIsSimulated(Boolean(data.simulated));
          setIsPreviewMode(Boolean(data.preview || isPreviewRequested));
        }
      } catch {
        if (!active) return;
        setErrorCode('NETWORK_ERROR');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [safeSlug, isPreviewRequested, getAccessToken]);

  // Dynamic robots meta & document title (draft/unpublished strictly noindex)
  useEffect(() => {
    if (!site) return;
    const prevTitle = document.title;
    document.title = site.cmsContent.seo.metaTitle || site.cmsContent.siteTitle;
    let robotsEl = document.querySelector('meta[name="robots"]');
    const createdRobots = !robotsEl;
    if (!robotsEl) {
      robotsEl = document.createElement('meta');
      robotsEl.setAttribute('name', 'robots');
      document.head.appendChild(robotsEl);
    }
    const prevRobots = robotsEl.getAttribute('content') || '';
    robotsEl.setAttribute(
      'content',
      isPreviewMode || site.publicationStatus !== 'published' ? 'noindex,nofollow' : site.robotsMeta
    );

    return () => {
      document.title = prevTitle;
      if (createdRobots && robotsEl) {
        robotsEl.remove();
      } else if (robotsEl) {
        robotsEl.setAttribute('content', prevRobots || 'noindex,nofollow');
      }
    };
  }, [site]);

  async function handleLeadSubmit(e: FormEvent) {
    e.preventDefault();
    setLeadStatusMsg(null);
    if (!consent) {
      setLeadStatusMsg({ ok: false, text: t.messages.leadConsentRequired });
      return;
    }
    if (!site) return;
    setLeadSubmitting(true);
    try {
      const res = await fetch('/api/v1/websites/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: site.slug,
          senderName: leadName,
          senderEmail: leadEmail,
          senderPhone: leadPhone,
          senderCompany: leadCompany,
          message: leadMessage,
          consentGranted: consent,
          websiteHp,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setLeadStatusMsg({ ok: false, text: data.error || 'SUBMIT_FAILED' });
      } else {
        setLeadStatusMsg({ ok: true, text: t.messages.leadSentOk });
        setLeadName('');
        setLeadEmail('');
        setLeadPhone('');
        setLeadCompany('');
        setLeadMessage('');
        setConsent(false);
      }
    } catch {
      setLeadStatusMsg({ ok: false, text: 'NETWORK_ERROR' });
    } finally {
      setLeadSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-8">
        <div className="w-8 h-8 rounded-full border-2 border-[#155EEF] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (errorCode || !site) {
    const authPreviewMsg =
      errorCode === 'AUTHENTICATION_REQUIRED' || errorCode === 'FORBIDDEN' || errorCode === 'TENANT_ISOLATION_DENIED'
        ? t.v261.authRequiredForPreview
        : t.messages.siteNotFoundDesc;
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <Globe className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#101828]">{t.messages.siteNotFoundTitle}</h1>
        <p className="text-sm text-[#475467]">{authPreviewMsg}</p>
        <button
          type="button"
          onClick={() => navigate('/website-factory')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#101828] text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.actions.backToFactory}
        </button>
      </div>
    );
  }

  const primaryHex = sanitizeHexColor(site.cmsContent.branding.primaryColor, '#0F172A');
  const accentHex = sanitizeHexColor(site.cmsContent.branding.accentColor, '#0284C7');
  const logoUrl = sanitizeSafeUrl(site.cmsContent.branding.logoUrl);
  const bannerUrl = sanitizeSafeUrl(site.cmsContent.branding.bannerUrl);
  const facebookUrl = sanitizeSafeUrl(site.cmsContent.contact.facebookUrl);
  const zaloRaw = site.cmsContent.contact.zalo.trim();
  const zaloHref = zaloRaw.startsWith('https://')
    ? sanitizeSafeUrl(zaloRaw)
    : zaloRaw.replace(/[^0-9+]/g, '')
      ? `https://zalo.me/${zaloRaw.replace(/[^0-9]/g, '')}`
      : '';
  const phoneHref = site.cmsContent.contact.phone.replace(/[^0-9+]/g, '')
    ? `tel:${site.cmsContent.contact.phone.replace(/[^0-9+]/g, '')}`
    : '';
  const enabledSet = new Set(site.cmsContent.enabledSections);
  const siteUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/site/${site.slug}` : `https://bizboxvietnam.com/site/${site.slug}`;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Draft / Test fixture notice banner */}
      {(site.publicationStatus !== 'published' || site.isTestFixture || isSimulated) && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
            <div className="flex items-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                {isPreviewMode || site.publicationStatus !== 'published'
                  ? `${t.v261.previewBannerNote} • ${t.messages.draftNoindexWarning}`
                  : t.testFixtureNotice}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/website-builder/${site.slug}`)}
              className="underline font-semibold hover:text-amber-950 cursor-pointer"
            >
              {t.actions.backToFactory}
            </button>
          </div>
        </div>
      )}

      {/* Hero Header */}
      <header className="text-white" style={{ backgroundColor: primaryHex }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  <img src={logoUrl} alt={site.cmsContent.siteTitle} className="w-12 h-12 rounded-xl object-cover bg-white p-1" />
                ) : (
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
                    style={{ backgroundColor: accentHex }}
                  >
                    <Building2 className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium uppercase tracking-wider text-white/80">
                      {site.publicBusinessProfile.provinceName || 'Vietnam'}
                    </span>
                    {site.publicBusinessProfile.verifiedBadge && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-100 text-[11px] font-semibold">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{site.cmsContent.heroHeadline || site.cmsContent.siteTitle}</h1>
                </div>
              </div>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                {site.cmsContent.heroSubheadline || site.cmsContent.tagline}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {phoneHref && (
                  <a
                    href={phoneHref}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white"
                    style={{ backgroundColor: accentHex }}
                  >
                    <Phone className="w-4 h-4" />
                    {t.cta.callNow}
                  </a>
                )}
                {zaloHref && (
                  <a
                    href={zaloHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-sm font-semibold text-white"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t.cta.chatZalo}
                  </a>
                )}
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-sm font-semibold text-white"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {t.cta.visitFacebook}
                  </a>
                )}
                <a
                  href="#contact-rfq"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-[#101828] text-sm font-semibold hover:bg-slate-100"
                >
                  <Send className="w-4 h-4" />
                  {t.cta.sendRfq}
                </a>
                <button
                  type="button"
                  onClick={() => navigate(site.publicBusinessProfile.storefrontPath)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/30 hover:bg-white/10 text-sm font-medium text-white cursor-pointer"
                >
                  <Store className="w-4 h-4" />
                  {t.cta.viewStorefront}
                </button>
              </div>
            </div>

            {bannerUrl ? (
              <div className="w-full md:w-80 aspect-[16/10] rounded-2xl overflow-hidden border border-white/20 shrink-0">
                <img src={bannerUrl} alt={site.cmsContent.siteTitle} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-4 text-[#101828] flex flex-col items-center gap-2 shrink-0 self-start">
                <QrCodeSvg code={siteUrl} size={112} />
                <div className="text-[11px] font-semibold flex items-center gap-1 text-[#344054]">
                  <QrCode className="w-3.5 h-3.5" />
                  {t.preview.qrTitle}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {enabledSet.has('about') && (
          <section className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-2">
            <h2 className="text-lg font-bold text-[#101828]">{t.sections.about}</h2>
            <p className="text-sm text-[#475467] leading-relaxed whitespace-pre-line">{site.cmsContent.aboutSummary}</p>
            <p className="text-[11px] text-slate-500 pt-2">{t.messages.privateKycExcluded}</p>
          </section>
        )}

        {enabledSet.has('products') && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#101828]">{t.sections.products}</h2>
              <button
                type="button"
                onClick={() => navigate(site.publicBusinessProfile.storefrontPath)}
                className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
              >
                {t.cta.viewStorefront} →
              </button>
            </div>
            {site.cmsContent.products.length > 0 ? (
              <SectionItemsGrid items={site.cmsContent.products} accentHex={accentHex} />
            ) : (
              <div className="rounded-xl border border-dashed border-[#D0D5DD] bg-white p-6 text-sm text-[#475467]">
                {t.messages.emptyProductsNote}
              </div>
            )}
          </section>
        )}

        {enabledSet.has('catalogue') && site.cmsContent.catalogueItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#101828]">{t.sections.catalogue}</h2>
            <SectionItemsGrid items={site.cmsContent.catalogueItems} accentHex={accentHex} />
          </section>
        )}

        {enabledSet.has('gallery') && site.cmsContent.galleryItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#101828]">{t.sections.gallery}</h2>
            <SectionItemsGrid items={site.cmsContent.galleryItems} accentHex={accentHex} />
          </section>
        )}

        {enabledSet.has('projects') && site.cmsContent.projects.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#101828]">{t.sections.projects}</h2>
            <SectionItemsGrid items={site.cmsContent.projects} accentHex={accentHex} />
          </section>
        )}

        {enabledSet.has('news') && site.cmsContent.newsItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#101828]">{t.sections.news}</h2>
            <SectionItemsGrid items={site.cmsContent.newsItems} accentHex={accentHex} />
          </section>
        )}

        {enabledSet.has('recruitment') && site.cmsContent.recruitmentItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#101828]">{t.sections.recruitment}</h2>
            <SectionItemsGrid items={site.cmsContent.recruitmentItems} accentHex={accentHex} />
          </section>
        )}

        {/* Contact & RFQ Lead Form */}
        <section id="contact-rfq" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#101828]">{t.sections.contact}</h2>
            <div className="space-y-3 text-sm text-[#344054]">
              {site.cmsContent.contact.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <span>{site.cmsContent.contact.address}</span>
                </div>
              )}
              {site.cmsContent.contact.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{site.cmsContent.contact.phone}</span>
                </div>
              )}
              {site.cmsContent.contact.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{site.cmsContent.contact.email}</span>
                </div>
              )}
            </div>
            <div className="pt-4 border-t border-[#E4E7EC] flex items-center gap-4">
              <QrCodeSvg code={siteUrl} size={84} />
              <div className="text-xs text-[#475467] space-y-1">
                <p className="font-semibold text-[#101828]">{t.preview.qrTitle}</p>
                <p>{t.preview.qrHint}</p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleLeadSubmit}
            className="lg:col-span-7 rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-[#101828]">{t.actions.submitLead}</h3>
            {/* Hidden honeypot field against spam bots */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHp}
              onChange={(e) => setWebsiteHp(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder={t.fields.leadName}
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
              />
              <input
                type="text"
                placeholder={t.fields.leadCompany}
                value={leadCompany}
                onChange={(e) => setLeadCompany(e.target.value)}
                className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
              />
              <input
                type="email"
                placeholder={t.fields.leadEmail}
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
              />
              <input
                type="tel"
                placeholder={t.fields.leadPhone}
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder={t.fields.leadMessage}
              value={leadMessage}
              onChange={(e) => setLeadMessage(e.target.value)}
              className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
            />
            <label className="flex items-start gap-2 text-xs text-[#475467] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 rounded border-[#D0D5DD]"
              />
              <span>{t.fields.leadConsent}</span>
            </label>
            {leadStatusMsg && (
              <div
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  leadStatusMsg.ok
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {leadStatusMsg.text}
              </div>
            )}
            <button
              type="submit"
              disabled={leadSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: accentHex }}
            >
              <Send className="w-4 h-4" />
              {t.actions.submitLead}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

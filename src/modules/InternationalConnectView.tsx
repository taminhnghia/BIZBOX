import { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Globe2,
  MapPin,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { I18N_MESSAGES, LOCALE_METADATA } from '../lib/i18nEngine';
import {
  CORRIDOR_META,
  DEMO_BILATERAL_EVENTS,
  DEMO_GLOBAL_COMPANIES,
  buildBilingualInquiryPreview,
  filterGlobalCompanies,
  type CorridorCode,
  type GlobalCompanyProfile,
  type InquiryPurpose,
} from '../lib/vnKoreaConnectEngine';
import type { Locale } from '../data/types';

interface Props {
  initialTab?: 'vn_korea' | 'directory' | 'events';
}

export function InternationalConnectView({ initialTab = 'vn_korea' }: Props) {
  const { locale, toast, logAudit } = useApp();
  const tx = I18N_MESSAGES[locale];
  const [activeTab, setActiveTab] = useState<'vn_korea' | 'directory' | 'events'>(initialTab);
  const [query, setQuery] = useState('');
  const [countryCode, setCountryCode] = useState<string>('all');
  const [corridor, setCorridor] = useState<CorridorCode | 'all'>(initialTab === 'vn_korea' ? 'VN-KR' : 'all');
  const [businessType, setBusinessType] = useState<string>('all');
  const [verificationStatus, setVerificationStatus] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<Locale | 'all'>('all');
  const [manufacturingOnly, setManufacturingOnly] = useState(false);
  const [distributionOnly, setDistributionOnly] = useState(false);
  const [importExportOnly, setImportExportOnly] = useState(false);

  // Bilingual inquiry composer state
  const [selectedCompany, setSelectedCompany] = useState<GlobalCompanyProfile | null>(DEMO_GLOBAL_COMPANIES[0]);
  const [purpose, setPurpose] = useState<InquiryPurpose>('vn_seeking_kr_supplier');
  const [targetLang, setTargetLang] = useState<Locale>(locale === 'ko' ? 'vi' : 'ko');
  const [message, setMessage] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [sentCount, setSentCount] = useState(0);

  const filtered = useMemo(
    () =>
      filterGlobalCompanies(DEMO_GLOBAL_COMPANIES, {
        query,
        countryCode,
        corridor: activeTab === 'vn_korea' ? 'VN-KR' : corridor,
        businessType,
        verificationStatus,
        language: langFilter,
        manufacturingOnly,
        distributionOnly,
        importExportOnly,
      }),
    [
      query,
      countryCode,
      corridor,
      activeTab,
      businessType,
      verificationStatus,
      langFilter,
      manufacturingOnly,
      distributionOnly,
      importExportOnly,
    ]
  );

  const previewText = useMemo(
    () =>
      selectedCompany
        ? buildBilingualInquiryPreview(message, locale, targetLang, selectedCompany.name)
        : '',
    [message, locale, targetLang, selectedCompany]
  );

  const statusBadge = (status: GlobalCompanyProfile['verificationStatus']) => {
    if (status === 'verified_demo') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#ECFDF3] text-[#067647] border border-[#ABEFC6]">
          <ShieldCheck className="w-3 h-3" />
          {tx.suppliers.verifiedEvidence} ({tx.common.demoBadge})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#FFFAEB] text-[#B54708] border border-[#FEDF89]">
        <ShieldAlert className="w-3 h-3" />
        {status === 'insufficient_evidence' ? tx.trust.insufficientEvidence : tx.suppliers.pendingVerification}
      </span>
    );
  };

  const handleSendInquiry = () => {
    if (!selectedCompany) return;
    if (!message.trim()) {
      toast(tx.validation.requiredField, 'warning');
      return;
    }
    if (!confirmed) {
      toast(tx.validation.confirmRequired, 'warning');
      return;
    }
    setSentCount((c) => c + 1);
    logAudit('vn_korea:inquiry_demo', selectedCompany.id, `${purpose} (${locale}->${targetLang})`);
    toast(`${tx.trade.bilingualInquiry} — ${tx.common.demoBadge}`, 'success');
    setMessage('');
    setConfirmed(false);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-6 space-y-6">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 lg:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#155EEF]">
              <Globe2 className="w-4 h-4" />
              <span>🇻🇳 ⇄ 🇰🇷</span>
              <span>· {tx.common.demoMode}</span>
            </div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#101828]">
              {activeTab === 'directory' ? tx.directory.globalTitle : tx.trade.vnKoreaTitle}
            </h1>
            <p className="text-sm text-[#475467] max-w-3xl">{tx.trade.vnKoreaSubtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {(['vn_korea', 'directory', 'events'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-[#155EEF] text-white border-[#155EEF]'
                    : 'bg-white text-[#344054] border-[#D0D5DD] hover:border-[#155EEF]'
                }`}
              >
                {tab === 'vn_korea'
                  ? tx.navigation.vnKorea
                  : tab === 'directory'
                  ? tx.navigation.globalDirectory
                  : tx.events.eventsTitle}
              </button>
            ))}
          </div>
        </div>

        {/* Extensible corridor strip */}
        <div className="mt-4 pt-4 border-t border-[#E4E7EC] flex flex-wrap gap-2">
          {(Object.keys(CORRIDOR_META) as CorridorCode[]).map((code) => {
            const meta = CORRIDOR_META[code];
            return (
              <span
                key={code}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                  meta.active
                    ? 'bg-[#EFF4FF] border-[#B2DDFF] text-[#155EEF]'
                    : 'bg-[#F9FAFB] border-[#E4E7EC] text-[#667085]'
                }`}
              >
                <span>{meta.flags}</span>
                <span>{meta.label[locale]}</span>
              </span>
            );
          })}
        </div>
      </div>

      {activeTab === 'events' ? (
        <div className="grid md:grid-cols-2 gap-4">
          {DEMO_BILATERAL_EVENTS.map((ev) => (
            <div key={ev.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-[#667085]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#155EEF]" />
                  {ev.date}
                </span>
                <span>{CORRIDOR_META[ev.corridor].flags}</span>
              </div>
              <h2 className="text-sm font-semibold text-[#101828]">{ev.title[locale]}</h2>
              <div className="flex items-center justify-between text-xs text-[#475467]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {ev.city}
                </span>
                <span className="text-[#B54708]">{tx.common.demoBadge}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* Filters + Directory Results */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`${tx.directory.globalTitle}...`}
                  className="w-full h-9 pl-9 pr-3 text-xs bg-[#F9FAFB] border border-[#D0D5DD] rounded-md focus:outline-none focus:border-[#155EEF]"
                />
              </div>

              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
                  aria-label={tx.common.country}
                >
                  <option value="all">{tx.common.country}: {tx.common.viewAll}</option>
                  <option value="VN">VN</option>
                  <option value="KR">KR</option>
                  <option value="JP">JP</option>
                  <option value="CN">CN</option>
                </select>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
                  aria-label={tx.suppliers.supplier}
                >
                  <option value="all">{tx.suppliers.supplier}: {tx.common.viewAll}</option>
                  <option value="manufacturer">{tx.manufacturers.manufacturer}</option>
                  <option value="distributor">{tx.suppliers.distributor}</option>
                  <option value="oem_odm">{tx.manufacturers.oemOdm}</option>
                  <option value="industrial_park">{tx.office.industrialSpace}</option>
                </select>
                <select
                  value={verificationStatus}
                  onChange={(e) => setVerificationStatus(e.target.value)}
                  className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
                  aria-label={tx.trust.businessTrust}
                >
                  <option value="all">{tx.trust.businessTrust}: {tx.common.viewAll}</option>
                  <option value="verified_demo">{tx.suppliers.verifiedEvidence}</option>
                  <option value="pending_verification">{tx.suppliers.pendingVerification}</option>
                  <option value="insufficient_evidence">{tx.trust.insufficientEvidence}</option>
                </select>
                <select
                  value={langFilter}
                  onChange={(e) => setLangFilter(e.target.value as Locale | 'all')}
                  className="h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
                  aria-label={tx.common.language}
                >
                  <option value="all">{tx.common.language}: {tx.common.viewAll}</option>
                  {(['vi', 'en', 'zh', 'ja', 'ko'] as Locale[]).map((l) => (
                    <option key={l} value={l}>{LOCALE_METADATA[l].fullLabel}</option>
                  ))}
                </select>
              </div>

              {activeTab === 'directory' && (
                <div className="flex flex-wrap gap-3 text-xs text-[#344054]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={manufacturingOnly} onChange={(e) => setManufacturingOnly(e.target.checked)} />
                    {tx.manufacturers.manufacturer}
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={distributionOnly} onChange={(e) => setDistributionOnly(e.target.checked)} />
                    {tx.suppliers.distributor}
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={importExportOnly} onChange={(e) => setImportExportOnly(e.target.checked)} />
                    {tx.trade.exportInquiry}
                  </label>
                  <select
                    value={corridor}
                    onChange={(e) => setCorridor(e.target.value as CorridorCode | 'all')}
                    className="h-7 px-2 border border-[#D0D5DD] rounded bg-white text-[11px]"
                  >
                    <option value="all">{tx.common.viewAll}</option>
                    <option value="VN-KR">VN-KR</option>
                    <option value="VN-JP">VN-JP</option>
                    <option value="VN-CN">VN-CN</option>
                  </select>
                </div>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="bg-white border border-[#E4E7EC] rounded-lg p-8 text-center text-sm text-[#667085]">
                {tx.common.empty}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((company) => {
                  const selected = selectedCompany?.id === company.id;
                  return (
                    <article
                      key={company.id}
                      className={`bg-white border rounded-lg p-4 lg:p-5 transition ${
                        selected ? 'border-[#155EEF] ring-1 ring-[#155EEF]/20' : 'border-[#E4E7EC]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Building2 className="w-4 h-4 text-[#155EEF] shrink-0" />
                            <h2 className="text-sm font-bold text-[#101828]">
                              {company.nameLocal?.[locale] || company.name}
                            </h2>
                            <span className="text-[11px] font-medium text-[#475467]">
                              {company.countryCode} · {company.city}
                            </span>
                          </div>
                          {company.industrialZone && (
                            <p className="text-[11px] text-[#667085]">{company.industrialZone}</p>
                          )}
                        </div>
                        {statusBadge(company.verificationStatus)}
                      </div>

                      <p className="mt-2 text-xs text-[#344054] leading-relaxed">{company.summary[locale]}</p>

                      <div className="mt-3 pt-3 border-t border-[#F2F4F7] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap gap-1.5">
                          {company.opportunities[locale].map((opp, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-[#F5F7FA] text-[#344054] border border-[#E4E7EC]">
                              {opp}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedCompany(company)}
                          className="px-3 py-1.5 rounded-md bg-[#155EEF] hover:bg-[#104BC4] text-white font-semibold cursor-pointer"
                        >
                          {tx.trade.bilingualInquiry}
                        </button>
                      </div>
                      <p className="mt-2 text-[11px] text-[#667085]">{company.trustNote[locale]}</p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bilingual Inquiry Composer */}
          <aside className="lg:col-span-4 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4 lg:sticky lg:top-24">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[#101828] flex items-center gap-2">
                <Send className="w-4 h-4 text-[#FF7500]" />
                {tx.trade.bilingualInquiry}
              </h2>
              <p className="text-[11px] text-[#667085]">{tx.directory.consentProtected}</p>
            </div>

            {selectedCompany && (
              <div className="p-3 rounded-md bg-[#F9FAFB] border border-[#E4E7EC] text-xs space-y-1">
                <div className="font-semibold text-[#101828]">
                  {selectedCompany.nameLocal?.[locale] || selectedCompany.name}
                </div>
                <div className="text-[#475467]">
                  {selectedCompany.consentPublicContact ? selectedCompany.contactPlaceholder : tx.directory.consentProtected}
                </div>
              </div>
            )}

            <div className="space-y-2.5 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-[#344054]">{tx.trade.tradeCenter}</span>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as InquiryPurpose)}
                  className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
                >
                  <option value="vn_seeking_kr_supplier">{tx.trade.vnSeekingKr}</option>
                  <option value="kr_seeking_vn_distributor">{tx.trade.krSeekingVn}</option>
                  <option value="oem_odm_partnership">{tx.trade.oemOpportunity}</option>
                  <option value="import_export">{tx.trade.exportInquiry}</option>
                  <option value="industrial_space">{tx.office.industrialSpace}</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-[#344054]">{tx.common.language}</span>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value as Locale)}
                  className="w-full h-9 px-2.5 border border-[#D0D5DD] rounded-md bg-white"
                >
                  {(['vi', 'en', 'zh', 'ja', 'ko'] as Locale[]).map((l) => (
                    <option key={l} value={l}>{LOCALE_METADATA[l].fullLabel}</option>
                  ))}
                </select>
              </label>

              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`${tx.trade.bilingualInquiry}...`}
                className="w-full p-2.5 border border-[#D0D5DD] rounded-md focus:outline-none focus:border-[#155EEF]"
              />

              {previewText && (
                <div className="p-2.5 rounded-md bg-[#EFF4FF] border border-[#B2DDFF] text-[11px] text-[#101828] leading-relaxed">
                  {previewText}
                </div>
              )}

              <label className="flex items-start gap-2 text-[11px] text-[#475467] cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5"
                />
                <span>{tx.trade.sendInquiryConfirm}</span>
              </label>

              <button
                type="button"
                onClick={handleSendInquiry}
                className="w-full h-9 rounded-md bg-[#FF7500] hover:bg-[#E06600] text-white font-semibold cursor-pointer"
              >
                {tx.procurement.submitRfq} ({tx.common.demoBadge})
              </button>

              {sentCount > 0 && (
                <div className="flex items-center gap-1.5 text-[11px] text-[#067647] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{tx.notifications.newInquiry} ({sentCount})</span>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

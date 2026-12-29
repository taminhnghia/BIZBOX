import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  Factory,
  FileSpreadsheet,
  Globe2,
  Layers,
  Network,
  Package,
  Printer,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Store,
  Wrench,
} from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { LOCAL_ASSET_PATHS } from '../../data/mediaRegistry';
import {
  COMMERCIAL_FAQ_12,
  COMMERCIAL_MEMBERSHIP_REGISTRY,
  ENTERPRISE_INQUIRY_NOTE,
  recordCommercialEvent,
  type CommercialPlanCode,
} from '../../lib/commercialMembership';
import {
  TIM_ECOSYSTEM_APPS,
  getEcosystemReadinessLabel,
} from '../../lib/timEcosystemRegistry';
import { isDemoMode } from '../../lib/runtimeMode';
import { formatVND } from '../../lib/tokens';
import type { Locale } from '../../data/types';
import type { LandingLocaleCopy } from './landingCopy';

const CATEGORY_ICONS: Record<string, typeof Store> = {
  'cat-mall': Store,
  'cat-factory': Factory,
  'cat-shopping': ShoppingBag,
  'cat-services': Wrench,
  'cat-space': Building2,
  'cat-rental': Printer,
  'cat-setup': Layers,
  'cat-rfq': FileSpreadsheet,
  'cat-clearance': Recycle,
  'cat-directory': Globe2,
  'cat-spheres': Network,
  'cat-tools': Calculator,
};

export function CommercialSections({
  copy,
  locale,
  navigate,
  onSelectPlanForForm,
}: {
  copy: LandingLocaleCopy;
  locale: Locale;
  navigate: (path: string) => void;
  onSelectPlanForForm: (planCode: string) => void;
}) {
  const demo = isDemoMode();
  const [openFaqId, setOpenFaqId] = useState<string | null>(COMMERCIAL_FAQ_12[0].id);

  const priorityApps = TIM_ECOSYSTEM_APPS.filter((a) => a.group === 'priority');
  const expansionApps = TIM_ECOSYSTEM_APPS.filter((a) => a.group === 'expansion');
  const enterprise = ENTERPRISE_INQUIRY_NOTE[locale] ?? ENTERPRISE_INQUIRY_NOTE.vi;

  return (
    <>
      {/* 2. Business Problems */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.problems.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-2 text-balance">{copy.problems.title}</h2>
          <p className="text-sm text-[#475467] mt-2 leading-relaxed">{copy.problems.subtitle}</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {copy.problems.items.map((item, idx) => (
            <div key={item.title} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col">
              <span className="text-xs font-mono font-semibold text-[#155EEF] tabular-nums">0{idx + 1}</span>
              <h3 className="text-sm font-bold text-[#101828] mt-2">{item.title}</h3>
              <p className="text-xs text-[#475467] mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Buyer / Supplier Solutions */}
      <section className="bg-white border-y border-[#E4E7EC]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.solutions.eyebrow}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-2 text-balance">{copy.solutions.title}</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-xl p-6 sm:p-8 flex flex-col">
              <p className="text-xs font-semibold text-[#155EEF]">{copy.solutions.buyerSubtitle}</p>
              <h3 className="text-xl font-bold text-[#101828] mt-1">{copy.solutions.buyerTitle}</h3>
              <ul className="mt-5 space-y-3 text-sm text-[#344054] flex-1">
                {copy.solutions.buyerPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#155EEF] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate('/one-request')}
                className="mt-6 h-11 px-5 self-start bg-[#101828] text-white text-xs font-semibold rounded-md hover:bg-[#1D2939] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                {copy.solutions.buyerCta}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-xl p-6 sm:p-8 flex flex-col">
              <p className="text-xs font-semibold text-[#FF7500]">{copy.solutions.supplierSubtitle}</p>
              <h3 className="text-xl font-bold text-[#101828] mt-1">{copy.solutions.supplierTitle}</h3>
              <ul className="mt-5 space-y-3 text-sm text-[#344054] flex-1">
                {copy.solutions.supplierPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#155EEF] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate('/company-onboarding')}
                className="mt-6 h-11 px-5 self-start bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                {copy.solutions.supplierCta}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 12 Business Category Grid */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.categories.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-2 text-balance">{copy.categories.title}</h2>
          <p className="text-sm text-[#475467] mt-2">{copy.categories.subtitle}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {copy.categories.items.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || Package;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  recordCommercialEvent('category_grid_clicked', { categoryId: cat.id, route: cat.route }, demo);
                  navigate(cat.route);
                }}
                className="text-left bg-white border border-[#E4E7EC] rounded-lg p-4 sm:p-5 hover:border-[#155EEF] transition-colors flex flex-col cursor-pointer group"
              >
                <Icon className="w-5 h-5 text-[#155EEF]" strokeWidth={1.75} />
                <h3 className="text-sm font-bold text-[#101828] mt-3 group-hover:text-[#155EEF]">{cat.label}</h3>
                <p className="text-xs text-[#667085] mt-1 leading-relaxed flex-1">{cat.desc}</p>
                <span className="mt-3 text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1">
                  {copy.categories.cta}
                  <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Directory & Showroom Showcase */}
      <section className="bg-white border-y border-[#E4E7EC]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.directory.eyebrow}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] text-balance">{copy.directory.title}</h2>
            <p className="text-sm text-[#475467] leading-relaxed">{copy.directory.subtitle}</p>
            <div className="divide-y divide-[#E4E7EC] border-y border-[#E4E7EC]">
              {copy.directory.points.map((pt) => (
                <div key={pt.title} className="py-3.5">
                  <h3 className="text-sm font-bold text-[#101828]">{pt.title}</h3>
                  <p className="text-xs text-[#475467] mt-1 leading-relaxed">{pt.desc}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('/directory')}
                className="h-11 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer whitespace-nowrap"
              >
                {copy.directory.ctaPrimary}
              </button>
              <button
                type="button"
                onClick={() => navigate('/company-onboarding')}
                className="h-11 px-5 border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded-md hover:border-[#155EEF] cursor-pointer whitespace-nowrap"
              >
                {copy.directory.ctaSecondary}
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 space-y-2">
            <div className="rounded-xl overflow-hidden border border-[#E4E7EC] bg-[#F5F7FA] aspect-[4/3]">
              <SafeImage
                src={LOCAL_ASSET_PATHS.officeDesks}
                alt={copy.directory.imageCaption}
                fallbackLabel="BIZBOX Showroom"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-[11px] text-[#667085]">{copy.directory.imageCaption}</p>
          </div>
        </div>
      </section>

      {/* 6. Contact Sphere & Power Team */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.network.eyebrow}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] text-balance">{copy.network.title}</h2>
            <p className="text-sm text-[#475467] leading-relaxed">{copy.network.subtitle}</p>
            <p className="text-xs text-[#667085] pt-2 leading-relaxed">{copy.network.disclosure}</p>
            <button
              type="button"
              onClick={() => navigate('/power-teams')}
              className="mt-2 h-11 px-5 border border-[#101828] text-[#101828] text-xs font-semibold rounded-md hover:bg-[#101828] hover:text-white transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {copy.network.cta}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-2">
              <Network className="w-5 h-5 text-[#155EEF]" />
              <h3 className="text-base font-bold text-[#101828]">{copy.network.sphereTitle}</h3>
              <p className="text-xs text-[#475467] leading-relaxed">{copy.network.sphereDesc}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#FF7500]" />
              <h3 className="text-base font-bold text-[#101828]">{copy.network.teamTitle}</h3>
              <p className="text-xs text-[#475467] leading-relaxed">{copy.network.teamDesc}</p>
            </div>
            <div className="sm:col-span-2 rounded-xl overflow-hidden border border-[#E4E7EC] aspect-[16/7] bg-[#F5F7FA]">
              <SafeImage
                src={LOCAL_ASSET_PATHS.coworkingSpace}
                alt="B2B meeting space"
                fallbackLabel="Power Team"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. 6-Step Membership Journey */}
      <section className="bg-white border-y border-[#E4E7EC]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.journey.eyebrow}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-2 text-balance">{copy.journey.title}</h2>
            <p className="text-sm text-[#475467] mt-2">{copy.journey.subtitle}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {copy.journey.steps.map((s) => (
              <div key={s.title} className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-5">
                <h3 className="text-sm font-bold text-[#101828]">{s.title}</h3>
                <p className="text-xs text-[#475467] mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TIM Ecosystem Membership Diagram & Registry */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.ecosystem.eyebrow}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-2 text-balance">{copy.ecosystem.title}</h2>
            <p className="text-sm text-[#475467] mt-2 leading-relaxed">{copy.ecosystem.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('/entitlements')}
              className="h-10 px-4 border border-[#155EEF] text-[#155EEF] text-xs font-semibold rounded-md hover:bg-[#EFF4FF] cursor-pointer whitespace-nowrap"
            >
              {copy.ecosystem.centerCta}
            </button>
          </div>
        </div>

        {/* 4-Layer Architecture Diagram */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {copy.ecosystem.diagramLayers.map((layer) => (
            <div key={layer.label} className="bg-[#101828] text-white rounded-lg p-4 space-y-1.5">
              <p className="text-xs font-bold">{layer.label}</p>
              <p className="text-[11px] text-white/75 leading-relaxed">{layer.desc}</p>
            </div>
          ))}
        </div>

        {/* Priority Apps */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[#101828]">{copy.ecosystem.priorityHeading}</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {priorityApps.map((app) => (
              <div
                key={app.appId}
                className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#101828]">{app.name}</h4>
                    <span className="text-[11px] font-medium text-[#475467]">
                      {app.category[locale]}
                    </span>
                  </div>
                  <p className="text-xs text-[#475467] leading-relaxed">{app.summary[locale]}</p>
                </div>
                <div className="pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-2 text-[11px]">
                  <span className={app.liveConnected ? 'font-semibold text-[#155EEF]' : 'text-[#667085]'}>
                    {getEcosystemReadinessLabel(app.readinessStatus, locale)}
                  </span>
                  {!app.liveConnected && (
                    <button
                      type="button"
                      onClick={() => {
                        recordCommercialEvent('ecosystem_app_clicked', { appId: app.appId }, demo);
                        onSelectPlanForForm('starter');
                      }}
                      className="font-semibold text-[#155EEF] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {copy.ecosystem.registerAppCta}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expansion Apps */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[#101828]">{copy.ecosystem.expansionHeading}</h3>
          <div className="bg-white border border-[#E4E7EC] rounded-lg divide-y divide-[#E4E7EC]">
            {expansionApps.map((app) => (
              <div key={app.appId} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="font-bold text-[#101828]">{app.name}</span>
                  <span className="text-[#667085]"> · {app.category[locale]}</span>
                  <p className="text-[11px] text-[#667085] mt-0.5">{app.summary[locale]}</p>
                </div>
                <span className="text-[11px] font-medium text-[#475467] whitespace-nowrap">
                  {getEcosystemReadinessLabel(app.readinessStatus, locale)}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#667085]">{copy.ecosystem.honestyNote}</p>
        </div>
      </section>

      {/* 9. Official 4-Tier Pricing */}
      <section id="pricing-v23" className="bg-white border-y border-[#E4E7EC]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.pricing.eyebrow}</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-2 text-balance">{copy.pricing.title}</h2>
              <p className="text-sm text-[#475467] mt-2">{copy.pricing.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/pricing')}
              className="h-10 px-4 border border-[#D0D5DD] text-xs font-semibold text-[#101828] rounded-md hover:border-[#155EEF] cursor-pointer whitespace-nowrap"
            >
              {copy.pricing.fullPricingCta}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COMMERCIAL_MEMBERSHIP_REGISTRY.map((plan) => {
              const handlePlanAction = () => {
                recordCommercialEvent('pricing_plan_selected', { planCode: plan.planCode }, demo);
                if (plan.planCode === ('free' as CommercialPlanCode)) {
                  recordCommercialEvent('register_navigation_clicked', { source: 'pricing_free' }, demo);
                  navigate('/register');
                } else {
                  onSelectPlanForForm(plan.planCode);
                }
              };
              return (
                <article
                  key={plan.planId}
                  className={`rounded-xl border p-5 sm:p-6 flex flex-col ${
                    plan.recommended ? 'border-[#155EEF] bg-[#F8FAFF]' : 'border-[#E4E7EC] bg-white'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-[#101828]">{plan.name[locale]}</h3>
                    {plan.recommended && (
                      <span className="text-[11px] font-semibold text-[#155EEF]">{copy.pricing.recommended}</span>
                    )}
                  </div>
                  <p className="text-xs text-[#475467] mt-1.5 min-h-[34px]">{plan.tagline[locale]}</p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-[#101828] mt-4">
                    {formatVND(plan.monthlyPriceVnd)}
                    <span className="text-xs font-sans font-normal text-[#667085]">{copy.pricing.perMonth}</span>
                  </p>
                  <p className="text-[11px] text-[#667085] mt-1">{plan.priceNote[locale]}</p>

                  <ul className="mt-5 space-y-2.5 text-xs text-[#344054] flex-1">
                    {plan.bullets[locale].map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0 mt-0.5" />
                        <span className="leading-snug">{b}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={handlePlanAction}
                    className={`mt-6 h-11 px-4 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      plan.recommended
                        ? 'bg-[#155EEF] text-white hover:bg-[#104BC4]'
                        : 'bg-white border border-[#D0D5DD] text-[#101828] hover:border-[#155EEF]'
                    }`}
                  >
                    {plan.ctaLabel[locale]}
                  </button>
                </article>
              );
            })}
          </div>

          {/* Enterprise quote-only note (NOT a 5th mandatory plan) */}
          <div className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h3 className="text-sm font-bold text-[#101828]">{enterprise.title}</h3>
              <p className="text-xs text-[#475467] mt-1">{enterprise.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectPlanForForm('enterprise_inquiry')}
              className="h-10 px-4 border border-[#101828] text-[#101828] text-xs font-semibold rounded-md hover:bg-[#101828] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {enterprise.cta}
            </button>
          </div>

          {/* Comparison Table */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[#101828]">{copy.pricing.compareTitle}</h3>
            <div className="overflow-x-auto border border-[#E4E7EC] rounded-lg">
              <table className="w-full text-xs text-left min-w-[640px]">
                <thead className="bg-[#F5F7FA] text-[#475467] border-b border-[#E4E7EC]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">{copy.pricing.compareCols.feature}</th>
                    <th className="py-3 px-4 font-semibold">{copy.pricing.compareCols.free}</th>
                    <th className="py-3 px-4 font-semibold text-[#155EEF]">{copy.pricing.compareCols.starter}</th>
                    <th className="py-3 px-4 font-semibold">{copy.pricing.compareCols.growth}</th>
                    <th className="py-3 px-4 font-semibold">{copy.pricing.compareCols.pro}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC] bg-white">
                  {copy.pricing.compareRows.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3 px-4 font-medium text-[#101828]">{row.feature}</td>
                      <td className="py-3 px-4 text-[#475467] tabular-nums">{row.free}</td>
                      <td className="py-3 px-4 text-[#101828] font-medium tabular-nums">{row.starter}</td>
                      <td className="py-3 px-4 text-[#475467] tabular-nums">{row.growth}</td>
                      <td className="py-3 px-4 text-[#475467] tabular-nums">{row.pro}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[#667085]">
              {copy.pricing.policyNote} · {copy.pricing.billingNotice}
            </p>
          </div>
        </div>
      </section>

      {/* 10. 12-Item Accessible FAQ Accordion */}
      <section className="max-w-[960px] mx-auto px-4 lg:px-6 py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.faq.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-2 text-balance">{copy.faq.title}</h2>
          <p className="text-sm text-[#475467] mt-2">{copy.faq.subtitle}</p>
        </div>
        <div className="bg-white border border-[#E4E7EC] rounded-xl divide-y divide-[#E4E7EC]">
          {COMMERCIAL_FAQ_12.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => {
                    const next = isOpen ? null : item.id;
                    setOpenFaqId(next);
                    if (next) recordCommercialEvent('faq_opened', { faqId: item.id }, demo);
                  }}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#101828]">{item.question[locale]}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#667085] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="px-5 pb-4 text-xs sm:text-sm text-[#475467] leading-relaxed"
                  >
                    {item.answer[locale]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

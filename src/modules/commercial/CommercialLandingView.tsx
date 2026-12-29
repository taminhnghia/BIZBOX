import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { V23_HERO_ASSETS } from '../../data/mediaRegistry';
import { recordCommercialEvent } from '../../lib/commercialMembership';
import { isDemoMode } from '../../lib/runtimeMode';
import { COMMERCIAL_LANDING_COPY } from './landingCopy';
import { CommercialSections } from './CommercialSections';
import { BusinessInterestForm } from './BusinessInterestForm';

export function CommercialLandingView() {
  const { locale, navigate } = useApp();
  const demo = isDemoMode();
  const copy = COMMERCIAL_LANDING_COPY[locale] ?? COMMERCIAL_LANDING_COPY.vi;
  const [selectedPlan, setSelectedPlan] = useState<string>('starter');
  const [heroImgFailed, setHeroImgFailed] = useState<'desktop' | 'mobile' | null>(null);

  const wikiLinkLabel =
    locale === 'en'
      ? 'Explore Business Wiki'
      : locale === 'zh'
      ? '浏览企业百科与帮助中心'
      : locale === 'ja'
      ? 'ビジネスWikiを見る'
      : locale === 'ko'
      ? '비즈니스 위키 보기'
      : 'Khám phá Wiki hướng dẫn';

  useEffect(() => {
    recordCommercialEvent('commercial_landing_viewed', { locale }, demo);
  }, [locale, demo]);

  const scrollToForm = (planCode?: string) => {
    if (planCode) setSelectedPlan(planCode);
    const el = document.getElementById('interest-form-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const desktopAsset = V23_HERO_ASSETS.commercialDesktop;
  const mobileAsset = V23_HERO_ASSETS.commercialMobile;

  return (
    <div className="bg-[#F5F7FA] text-[#101828] pb-20">
      {/* 1. Dedicated Full-Bleed Editorial B2B Hero (Desktop 1920x720 & Mobile 1080x1350) */}
      <section className="relative bg-white border-b border-[#E4E7EC] overflow-hidden">
        {/* Desktop background banner */}
        <div className="hidden lg:block relative w-full min-h-[460px] max-h-[600px] aspect-[1920/720]">
          <img
            src={heroImgFailed === 'desktop' ? desktopAsset.rollbackPath : desktopAsset.path}
            alt={desktopAsset.alt[locale] ?? desktopAsset.alt.vi}
            width={desktopAsset.width}
            height={desktopAsset.height}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            onError={() => setHeroImgFailed('desktop')}
            className="absolute inset-0 w-full h-full object-cover object-[75%_25%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-white/10"
          />
          <div className="relative z-10 h-full max-w-[1360px] mx-auto px-6 py-12 flex items-center">
            <div className="max-w-[660px] space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.hero.eyebrow}</p>
              <h1 className="text-[42px] font-bold tracking-[-0.025em] leading-[1.12] text-[#101828] text-balance">
                {copy.hero.title}
              </h1>
              <p className="text-base text-[#344054] leading-relaxed max-w-xl">{copy.hero.subtitle}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    recordCommercialEvent('hero_primary_cta_clicked', { target: '/register' }, demo);
                    recordCommercialEvent('register_navigation_clicked', { source: 'hero' }, demo);
                    navigate('/register');
                  }}
                  className="h-12 px-6 bg-[#155EEF] text-white text-sm font-semibold rounded-md hover:bg-[#104BC4] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {copy.hero.primaryCta}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    recordCommercialEvent('hero_secondary_cta_clicked', { target: '/company-onboarding' }, demo);
                    navigate('/company-onboarding');
                  }}
                  className="h-12 px-5 bg-white/90 border border-[#101828] text-[#101828] text-sm font-semibold rounded-md hover:bg-[#101828] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.hero.secondaryCta}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/wiki')}
                  className="h-12 px-4 text-sm font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  {wikiLinkLabel}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#475467] pt-1">
                <span>{copy.hero.reassurance}</span>
                <button
                  type="button"
                  onClick={() => {
                    const pricingEl = document.getElementById('pricing-v23');
                    if (pricingEl) pricingEl.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="font-semibold text-[#101828] underline decoration-[#155EEF] underline-offset-4 cursor-pointer"
                >
                  {copy.hero.previewTitle}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet dedicated portrait hero (1080x1350) */}
        <div className="lg:hidden relative w-full bg-white">
          <div className="relative w-full aspect-[4/5] max-h-[680px] overflow-hidden">
            <img
              src={heroImgFailed === 'mobile' ? mobileAsset.rollbackPath : mobileAsset.path}
              alt={mobileAsset.alt[locale] ?? mobileAsset.alt.vi}
              width={mobileAsset.width}
              height={mobileAsset.height}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              onError={() => setHeroImgFailed('mobile')}
              className="w-full h-full object-cover object-bottom"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-white via-white/90 to-transparent"
            />
            <div className="absolute inset-x-0 top-0 p-5 sm:p-8 space-y-3.5 max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.hero.eyebrow}</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] leading-[1.16] text-[#101828] text-balance">
                {copy.hero.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">{copy.hero.subtitle}</p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    recordCommercialEvent('hero_primary_cta_clicked', { target: '/register' }, demo);
                    navigate('/register');
                  }}
                  className="h-10 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copy.hero.primaryCta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/company-onboarding')}
                  className="h-10 px-4 bg-white border border-[#101828] text-[#101828] text-xs font-semibold rounded-md hover:bg-[#101828] hover:text-white cursor-pointer whitespace-nowrap"
                >
                  {copy.hero.secondaryCta}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/wiki')}
                  className="h-10 px-2 text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {wikiLinkLabel}
                </button>
              </div>
            </div>
          </div>
          <div className="px-5 py-3 bg-[#F5F7FA] border-t border-[#E4E7EC] flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-[#101828] tabular-nums">{copy.hero.previewTitle}</span>
            <button
              type="button"
              onClick={() => {
                const pricingEl = document.getElementById('pricing-v23');
                if (pricingEl) pricingEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="font-semibold text-[#155EEF] hover:underline whitespace-nowrap cursor-pointer"
            >
              {copy.pricing.fullPricingCta}
            </button>
          </div>
        </div>
      </section>

      {/* Sections 2–10 */}
      <CommercialSections
        copy={copy}
        locale={locale}
        navigate={navigate}
        onSelectPlanForForm={(planCode) => scrollToForm(planCode)}
      />

      {/* 11. Business Interest Form */}
      <section id="interest-form-section" className="bg-white border-y border-[#E4E7EC] scroll-mt-24">
        <div className="max-w-[960px] mx-auto px-4 lg:px-6 py-14 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{copy.form.eyebrow}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-2 text-balance">{copy.form.title}</h2>
            <p className="text-sm text-[#475467] mt-2">{copy.form.subtitle}</p>
          </div>
          <BusinessInterestForm
            copy={copy.form}
            selectedPlan={selectedPlan}
            onPlanChange={setSelectedPlan}
          />
        </div>
      </section>

      {/* 12. Final CTA */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 pt-14">
        <div className="bg-[#101828] text-white rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-balance">{copy.finalCta.title}</h2>
            <p className="text-sm text-white/75 leading-relaxed">{copy.finalCta.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                recordCommercialEvent('register_navigation_clicked', { source: 'final_cta' }, demo);
                navigate('/register');
              }}
              className="h-12 px-6 bg-[#155EEF] text-white text-sm font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer whitespace-nowrap"
            >
              {copy.finalCta.primary}
            </button>
            <button
              type="button"
              onClick={() => navigate('/company-onboarding')}
              className="h-12 px-5 bg-white text-[#101828] text-sm font-semibold rounded-md hover:bg-[#F5F7FA] cursor-pointer whitespace-nowrap"
            >
              {copy.finalCta.secondary}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="h-12 px-4 text-sm font-semibold text-white/90 hover:text-white underline cursor-pointer whitespace-nowrap"
            >
              {copy.finalCta.tertiary}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

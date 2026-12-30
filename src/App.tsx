import { lazy, Suspense } from 'react';
import { X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { EcosystemProvider } from './context/EcosystemContext';
import { Bizbox360Provider } from './context/Bizbox360Context';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppHeader, MobileBottomNav } from './components/NavigationShell';
import { Breadcrumbs } from './components/Breadcrumbs';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ActivityDrawer } from './components/ActivityDrawer';
import { SiteFooter } from './components/SiteFooter';
import { ErrorBoundary } from './components/ErrorBoundary';
import { isDemoMode } from './lib/runtimeMode';
import { HomeView } from './modules/HomeView';

// Route-level code splitting for heavy modules
const CatalogView = lazy(() =>
  import('./modules/CatalogView').then((m) => ({ default: m.CatalogView }))
);
const ServicesView = lazy(() =>
  import('./modules/ServicesView').then((m) => ({ default: m.ServicesView }))
);
const SpaceView = lazy(() =>
  import('./modules/SpaceView').then((m) => ({ default: m.SpaceView }))
);
const RentalView = lazy(() =>
  import('./modules/RentalView').then((m) => ({ default: m.RentalView }))
);
const SetupView = lazy(() =>
  import('./modules/SetupView').then((m) => ({ default: m.SetupView }))
);
const RfqProcurementView = lazy(() =>
  import('./modules/RfqProcurementView').then((m) => ({ default: m.RfqProcurementView }))
);
const PartnerView = lazy(() =>
  import('./modules/PartnerView').then((m) => ({ default: m.PartnerView }))
);
const BusinessCenterView = lazy(() =>
  import('./modules/BusinessCenterView').then((m) => ({ default: m.BusinessCenterView }))
);
const AiHubView = lazy(() =>
  import('./modules/AiHubView').then((m) => ({ default: m.AiHubView }))
);
const AdminView = lazy(() =>
  import('./modules/AdminView').then((m) => ({ default: m.AdminView }))
);
const ToolsCenterView = lazy(() =>
  import('./modules/ToolsCenterView').then((m) => ({ default: m.ToolsCenterView }))
);

const ProductDetailView = lazy(() =>
  import('./modules/DetailViews').then((m) => ({ default: m.ProductDetailView }))
);
const BrandStorefrontView = lazy(() =>
  import('./modules/DetailViews').then((m) => ({ default: m.BrandStorefrontView }))
);
const FactorySupplierStorefrontView = lazy(() =>
  import('./modules/DetailViews').then((m) => ({ default: m.FactorySupplierStorefrontView }))
);
const GeneralSupplierStorefrontView = lazy(() =>
  import('./modules/DetailViews').then((m) => ({ default: m.GeneralSupplierStorefrontView }))
);
const ServiceDetailView = lazy(() =>
  import('./modules/DetailViews').then((m) => ({ default: m.ServiceDetailView }))
);
const SpaceDetailView = lazy(() =>
  import('./modules/DetailViews').then((m) => ({ default: m.SpaceDetailView }))
);
const RentalDetailView = lazy(() =>
  import('./modules/DetailViews').then((m) => ({ default: m.RentalDetailView }))
);

const SupplyView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.SupplyView }))
);
const PricingView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.PricingView }))
);
const AccountDataView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.AccountDataView }))
);
const OrdersPageView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.OrdersPageView }))
);
const BookingsPageView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.BookingsPageView }))
);
const FavoritesPageView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.FavoritesPageView }))
);
const MessagesPageView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.MessagesPageView }))
);
const HelpPageView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.HelpPageView }))
);
const JournalPageView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.JournalPageView }))
);
const LegalPageView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.LegalPageView }))
);
const NotFoundView = lazy(() =>
  import('./modules/SecondaryViews').then((m) => ({ default: m.NotFoundView }))
);

const SellerStudioView = lazy(() =>
  import('./modules/SellerStudioView').then((m) => ({ default: m.SellerStudioView }))
);
const BuyerStudioView = lazy(() =>
  import('./modules/BuyerStudioView').then((m) => ({ default: m.BuyerStudioView }))
);
const BrandCenterView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.BrandCenterView }))
);
const DistributionMarketplaceView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.DistributionMarketplaceView }))
);
const BuildingMarketplaceView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.BuildingMarketplaceView }))
);
const ProjectRoomView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.ProjectRoomView }))
);
const DemandExchangeView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.DemandExchangeView }))
);
const FoundingPartnerView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.FoundingPartnerView }))
);
const SegmentSolutionsView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.SegmentSolutionsView }))
);
const AffiliateCenterView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.AffiliateCenterView }))
);
const AdvertisingCenterView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.AdvertisingCenterView }))
);
const DemoTourView = lazy(() =>
  import('./modules/EcosystemCentersView').then((m) => ({ default: m.DemoTourView }))
);
const NearMeView = lazy(() =>
  import('./modules/NearMeView').then((m) => ({ default: m.NearMeView }))
);
const OneRequestView = lazy(() =>
  import('./modules/OneRequestView').then((m) => ({ default: m.OneRequestView }))
);
const DirectoryAtlasView = lazy(() =>
  import('./modules/DirectoryAtlasView').then((m) => ({ default: m.DirectoryAtlasView }))
);
const CompanyShowroomView = lazy(() =>
  import('./modules/CompanyShowroomView').then((m) => ({ default: m.CompanyShowroomView }))
);
const CompanyOnboardingView = lazy(() =>
  import('./modules/CompanyShowroomView').then((m) => ({ default: m.CompanyOnboardingView }))
);
const CompanyStudioView = lazy(() =>
  import('./modules/CompanyShowroomView').then((m) => ({ default: m.CompanyStudioView }))
);
const TradeEventsView = lazy(() =>
  import('./modules/TradeEventsView').then((m) => ({ default: m.TradeEventsView }))
);
const NetworkClubsView = lazy(() =>
  import('./modules/NetworkClubsView').then((m) => ({ default: m.NetworkClubsView }))
);
const SpheresPowerTeamsView = lazy(() =>
  import('./modules/SpheresPowerTeamsView').then((m) => ({ default: m.SpheresPowerTeamsView }))
);
const TrustCenterView = lazy(() =>
  import('./modules/TrustCenterView').then((m) => ({ default: m.TrustCenterView }))
);
const RewardsCenterView = lazy(() =>
  import('./modules/RewardsCenterView').then((m) => ({ default: m.RewardsCenterView }))
);
const FundCenterView = lazy(() =>
  import('./modules/FundCenterView').then((m) => ({ default: m.FundCenterView }))
);
const EventsHubView = lazy(() =>
  import('./modules/EventsHubView').then((m) => ({ default: m.EventsHubView }))
);
const CommunityImpactView = lazy(() =>
  import('./modules/CommunityImpactView').then((m) => ({ default: m.CommunityImpactView }))
);
const InterlinkExplorerView = lazy(() =>
  import('./modules/InterlinkExplorerView').then((m) => ({ default: m.InterlinkExplorerView }))
);
const InboxActivityView = lazy(() =>
  import('./modules/InboxActivityView').then((m) => ({ default: m.InboxActivityView }))
);
const CommandCenterView = lazy(() =>
  import('./modules/CommandCenterView').then((m) => ({ default: m.CommandCenterView }))
);
const SearchResultsView = lazy(() =>
  import('./modules/SearchResultsView').then((m) => ({ default: m.SearchResultsView }))
);
const IntegrationsEntitlementsView = lazy(() =>
  import('./modules/IntegrationsEntitlementsView').then((m) => ({ default: m.IntegrationsEntitlementsView }))
);
const IndustryAtlasView = lazy(() =>
  import('./modules/IndustryAtlasView').then((m) => ({ default: m.IndustryAtlasView }))
);
const BrandEncyclopediaView = lazy(() =>
  import('./modules/BrandEncyclopediaView').then((m) => ({ default: m.BrandEncyclopediaView }))
);
const AtlasDirectoriesView = lazy(() =>
  import('./modules/AtlasDirectoriesView').then((m) => ({ default: m.AtlasDirectoriesView }))
);
const AdminDataStudioView = lazy(() =>
  import('./modules/AdminDataStudioView').then((m) => ({ default: m.AdminDataStudioView }))
);
const BusinessInsightsView = lazy(() =>
  import('./modules/BusinessInsightsView').then((m) => ({ default: m.BusinessInsightsView }))
);
const MatchingHubView = lazy(() =>
  import('./modules/MatchingHubView').then((m) => ({ default: m.MatchingHubView }))
);
const GovernanceSecurityView = lazy(() =>
  import('./modules/GovernanceSecurityView').then((m) => ({ default: m.GovernanceSecurityView }))
);
const SuperIdOnboardingView = lazy(() =>
  import('./modules/SuperIdOnboardingView').then((m) => ({ default: m.SuperIdOnboardingView }))
);
const ReadinessConsoleView = lazy(() =>
  import('./modules/ReadinessConsoleView').then((m) => ({ default: m.ReadinessConsoleView }))
);
const B2BCommerceView = lazy(() =>
  import('./modules/B2BCommerceView').then((m) => ({ default: m.B2BCommerceView }))
);
const DataAcquisitionView = lazy(() =>
  import('./modules/DataAcquisitionView').then((m) => ({ default: m.DataAcquisitionView }))
);
const NetworkGrowthView = lazy(() =>
  import('./modules/NetworkGrowthView').then((m) => ({ default: m.NetworkGrowthView }))
);
const OfficeSpaceEngineView = lazy(() =>
  import('./modules/OfficeSpaceEngineView').then((m) => ({ default: m.OfficeSpaceEngineView }))
);
const TrustV2View = lazy(() =>
  import('./modules/TrustV2View').then((m) => ({ default: m.TrustV2View }))
);
const CommunityImpactV2View = lazy(() =>
  import('./modules/CommunityImpactV2View').then((m) => ({ default: m.CommunityImpactV2View }))
);
const RevenueFundV2View = lazy(() =>
  import('./modules/RevenueFundV2View').then((m) => ({ default: m.RevenueFundV2View }))
);
const InternationalConnectView = lazy(() =>
  import('./modules/InternationalConnectView').then((m) => ({ default: m.InternationalConnectView }))
);
const IntegrationControlCenterView = lazy(() =>
  import('./modules/IntegrationControlCenterView').then((m) => ({ default: m.IntegrationControlCenterView }))
);
const AuthPortalView = lazy(() =>
  import('./modules/AuthPortalView').then((m) => ({ default: m.AuthPortalView }))
);
const PillarsHubView = lazy(() =>
  import('./modules/PillarsHubView').then((m) => ({ default: m.PillarsHubView }))
);
const Business360ProfileView = lazy(() =>
  import('./modules/Business360ProfileView').then((m) => ({ default: m.Business360ProfileView }))
);
const AdminCenter30View = lazy(() =>
  import('./modules/AdminCenter30View').then((m) => ({ default: m.AdminCenter30View }))
);
const SmartWorkflowsView = lazy(() =>
  import('./modules/SmartWorkflowsView').then((m) => ({ default: m.SmartWorkflowsView }))
);
const CommercialLandingView = lazy(() =>
  import('./modules/commercial/CommercialLandingView').then((m) => ({ default: m.CommercialLandingView }))
);
const BusinessWikiView = lazy(() =>
  import('./modules/wiki/BusinessWikiView').then((m) => ({ default: m.BusinessWikiView }))
);
const UniversalOnboardingView = lazy(() =>
  import('./modules/onboarding/UniversalOnboardingView').then((m) => ({ default: m.UniversalOnboardingView }))
);
const BusinessCommandHubView = lazy(() =>
  import('./modules/activation/BusinessCommandHubView').then((m) => ({ default: m.BusinessCommandHubView }))
);
const WebsiteFactoryBuilderView = lazy(() =>
  import('./modules/websites/WebsiteFactoryBuilderView').then((m) => ({ default: m.WebsiteFactoryBuilderView }))
);
const PublicBusinessWebsiteView = lazy(() =>
  import('./modules/websites/PublicBusinessWebsiteView').then((m) => ({ default: m.PublicBusinessWebsiteView }))
);

function RouteSkeleton() {
  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6" aria-busy="true" aria-label="Đang tải trang">
      <div className="h-24 bg-white border border-[#E4E7EC] rounded-lg animate-pulse" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-64 bg-white border border-[#E4E7EC] rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  );
}

function ToastStack() {
  const { toasts, dismissToast, locale } = useApp();
  if (toasts.length === 0) return null;
  const dismissLabel =
    locale === 'en'
      ? 'Dismiss notification'
      : locale === 'zh'
      ? '关闭通知'
      : locale === 'ja'
      ? '通知を閉じる'
      : locale === 'ko'
      ? '알림 닫기'
      : 'Đóng thông báo';

  return (
    <div className="fixed bottom-18 lg:bottom-5 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`flex items-start justify-between gap-3 px-4 py-3 rounded-lg border text-xs font-medium shadow-md ${
            t.tone === 'warning'
              ? 'bg-[#FFF4E5] border-[#FDB022] text-[#7A2E0E]'
              : t.tone === 'info'
              ? 'bg-[#101828] border-[#101828] text-white'
              : 'bg-white border-[#155EEF] text-[#101828]'
          }`}
        >
          <span>{t.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
            aria-label={dismissLabel}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

function WorkspaceShell() {
  const { route } = useApp();

  const renderView = () => {
    switch (route.name) {
      case 'home':
        return <HomeView />;
      case 'mall':
        return <CatalogView mode="mall" />;
      case 'mall_brand':
        return <BrandStorefrontView brandSlug={route.param || ''} />;
      case 'factory':
        return <CatalogView mode="factory" />;
      case 'factory_supplier':
        return <FactorySupplierStorefrontView supplierSlug={route.param || ''} />;
      case 'shopping':
        return <CatalogView mode="shopping" />;
      case 'category':
        return <CatalogView mode="shopping" categorySlug={route.param} />;
      case 'product':
        return <ProductDetailView slug={route.param || ''} />;
      case 'supplier':
        return <GeneralSupplierStorefrontView supplierSlug={route.param || ''} />;
      case 'clearance':
        return <CatalogView mode="clearance" />;
      case 'services':
        return <ServicesView />;
      case 'service_detail':
        return <ServiceDetailView slug={route.param || ''} />;
      case 'space':
        return <SpaceView />;
      case 'space_detail':
        return <SpaceDetailView slug={route.param || ''} />;
      case 'rental':
        return <RentalView />;
      case 'rental_detail':
        return <RentalDetailView slug={route.param || ''} />;
      case 'setup':
        return <SetupView />;
      case 'supply':
        return <SupplyView />;
      case 'rfq':
        return <RfqProcurementView />;
      case 'demand':
        return <DemandExchangeView />;
      case 'seller':
        return <ProtectedRoute workspace="seller"><SellerStudioView /></ProtectedRoute>;
      case 'buyer':
        return <ProtectedRoute workspace="buyer"><BuyerStudioView /></ProtectedRoute>;
      case 'brands':
        return <BrandEncyclopediaView mode="all" />;
      case 'brands_by_industry':
        return <BrandEncyclopediaView mode="by-industry" />;
      case 'brands_by_origin':
        return <BrandEncyclopediaView mode="by-origin" />;
      case 'brand_detail':
        return <BrandEncyclopediaView slug={route.param || ''} />;
      case 'brand_center':
        return <BrandCenterView />;
      case 'distribution':
        return <DistributionMarketplaceView />;
      case 'founding_partner':
        return <ProtectedRoute workspace="account"><FoundingPartnerView /></ProtectedRoute>;
      case 'building':
        return <BuildingMarketplaceView />;
      case 'project_room':
        return <ProtectedRoute workspace="buyer"><ProjectRoomView /></ProtectedRoute>;
      case 'affiliate':
        return <ProtectedRoute workspace="affiliate"><AffiliateCenterView /></ProtectedRoute>;
      case 'ads':
        return <ProtectedRoute workspace="ads"><AdvertisingCenterView /></ProtectedRoute>;
      case 'solutions':
        return <SegmentSolutionsView segment={route.param || 'startups'} />;
      case 'demo_tour':
        return <DemoTourView />;
      case 'partner':
        return <ProtectedRoute workspace="account"><PartnerView /></ProtectedRoute>;
      case 'business':
        return <ProtectedRoute workspace="buyer"><BusinessCenterView /></ProtectedRoute>;
      case 'tools':
        return <ToolsCenterView />;
      case 'tool_detail':
        return <ToolsCenterView toolSlug={route.param} />;
      case 'ai':
        return <AiHubView />;
      case 'pricing':
        return <PricingView />;
      case 'account':
        return <ProtectedRoute workspace="account"><AccountDataView /></ProtectedRoute>;
      case 'orders':
        return <ProtectedRoute workspace="orders"><OrdersPageView /></ProtectedRoute>;
      case 'bookings':
        return <ProtectedRoute workspace="bookings"><BookingsPageView /></ProtectedRoute>;
      case 'favorites':
        return <ProtectedRoute workspace="account"><FavoritesPageView /></ProtectedRoute>;
      case 'messages':
        return <ProtectedRoute workspace="messages"><MessagesPageView /></ProtectedRoute>;
      case 'admin':
        return <ProtectedRoute workspace="admin">{isDemoMode() ? <AdminView /> : <AdminCenter30View />}</ProtectedRoute>;
      case 'about':
        return <CommercialLandingView />;
      case 'wiki':
        return <BusinessWikiView />;
      case 'wiki_category':
        return <BusinessWikiView categoryId={route.param} />;
      case 'wiki_article':
        return <BusinessWikiView categoryId={route.param} articleSlug={route.subParam} />;
      case 'help':
        return <HelpPageView />;
      case 'onboarding':
        return <UniversalOnboardingView />;
      case 'onboarding_form':
        return <UniversalOnboardingView formSlug={route.param} />;
      case 'business_hub':
        return <ProtectedRoute workspace="account"><BusinessCommandHubView /></ProtectedRoute>;
      case 'website_factory':
        return <ProtectedRoute workspace="account"><WebsiteFactoryBuilderView /></ProtectedRoute>;
      case 'website_builder':
        return <ProtectedRoute workspace="account"><WebsiteFactoryBuilderView initialSlug={route.param} /></ProtectedRoute>;
      case 'public_website':
        return <PublicBusinessWebsiteView slug={route.param} />;
      case 'journal':
        return <JournalPageView />;
      case 'legal':
        return <LegalPageView />;
      case 'near_me':
        return <NearMeView />;
      case 'one_request':
        return <OneRequestView />;
      case 'directory':
        return <DirectoryAtlasView mode="directory" />;
      case 'atlas':
        return <DirectoryAtlasView mode="atlas" />;
      case 'company':
        return <CompanyShowroomView slug={route.param || ''} />;
      case 'company_onboarding':
        return <ProtectedRoute workspace="company_studio"><CompanyOnboardingView /></ProtectedRoute>;
      case 'company_studio':
        return <ProtectedRoute workspace="company_studio"><CompanyStudioView /></ProtectedRoute>;
      case 'trade':
        return <TradeEventsView initialTab="trade" />;
      case 'events':
        return <EventsHubView initialTab="list" />;
      case 'event_detail':
        return <EventsHubView initialTab="list" slug={route.param} />;
      case 'events_calendar':
        return <EventsHubView initialTab="calendar" />;
      case 'events_map':
        return <EventsHubView initialTab="map" />;
      case 'event_studio':
        return <EventsHubView initialTab="studio" />;
      case 'mega_day':
        return <EventsHubView initialTab="mega_day" />;
      case 'awards':
      case 'impact_awards':
        return <EventsHubView initialTab="awards" />;
      case 'trust':
        return <TrustCenterView initialTab="overview" />;
      case 'trust_business':
        return <TrustCenterView initialTab="BTI" />;
      case 'trust_entrepreneur':
        return <TrustCenterView initialTab="ETI" />;
      case 'trust_community':
        return <TrustCenterView initialTab="CTI" />;
      case 'trust_verification':
        return <TrustCenterView initialTab="verification" />;
      case 'trust_appeals':
        return <TrustCenterView initialTab="appeals" />;
      case 'rewards':
        return <RewardsCenterView initialTab="overview" />;
      case 'rewards_history':
        return <RewardsCenterView initialTab="history" />;
      case 'rewards_catalog':
        return <RewardsCenterView initialTab="catalog" />;
      case 'rewards_achievements':
        return <RewardsCenterView initialTab="achievements" />;
      case 'fund':
      case 'fund_budgets':
        return <FundCenterView initialTab="budgets" />;
      case 'fund_allocations':
        return <FundCenterView initialTab="allocations" />;
      case 'fund_proposals':
        return <FundCenterView initialTab="proposals" />;
      case 'fund_reports':
        return <FundCenterView initialTab="reports" />;
      case 'community':
      case 'impact':
        return <CommunityImpactView initialTab="overview" />;
      case 'campaigns':
      case 'campaign_detail':
        return <CommunityImpactView initialTab="campaigns" />;
      case 'volunteer':
        return <CommunityImpactView initialTab="volunteer" />;
      case 'contributions':
        return <CommunityImpactView initialTab="contributions" />;
      case 'impact_passport':
        return <CommunityImpactView initialTab="passport" />;
      case 'impact_reports':
      case 'csr_report':
        return <CommunityImpactView initialTab="reports" />;
      case 'interlink':
        return <InterlinkExplorerView />;
      case 'inbox':
        return <ProtectedRoute workspace="inbox"><InboxActivityView initialTab="inbox" /></ProtectedRoute>;
      case 'activity':
        return <ProtectedRoute workspace="inbox"><InboxActivityView initialTab="activity" /></ProtectedRoute>;
      case 'tasks':
        return <ProtectedRoute workspace="inbox"><InboxActivityView initialTab="tasks" /></ProtectedRoute>;
      case 'approvals':
        return <ProtectedRoute workspace="buyer"><InboxActivityView initialTab="approvals" /></ProtectedRoute>;
      case 'notifications':
        return <ProtectedRoute workspace="inbox"><InboxActivityView initialTab="notifications" /></ProtectedRoute>;
      case 'command_center':
        return <ProtectedRoute workspace="command_center"><CommandCenterView /></ProtectedRoute>;
      case 'search':
        return <SearchResultsView />;
      case 'integrations':
        return <ProtectedRoute workspace="integrations"><IntegrationsEntitlementsView initialTab="integrations" /></ProtectedRoute>;
      case 'entitlements':
        return <ProtectedRoute workspace="integrations"><IntegrationsEntitlementsView initialTab="entitlements" /></ProtectedRoute>;
      case 'exhibitions':
        return <TradeEventsView initialTab="exhibitions" />;
      case 'network':
      case 'cards':
        return <NetworkClubsView initialTab="cards" />;
      case 'clubs':
        return <NetworkClubsView initialTab="clubs" />;
      case 'referrals':
        return <NetworkClubsView initialTab="referrals" />;
      case 'meetings':
        return <NetworkClubsView initialTab="meetings" />;
      case 'crm':
        return <ProtectedRoute workspace="crm"><NetworkClubsView initialTab="crm" /></ProtectedRoute>;
      case 'contact_spheres':
        return <SpheresPowerTeamsView initialTab="contact" />;
      case 'product_spheres':
        return <SpheresPowerTeamsView initialTab="product" />;
      case 'power_teams':
        return <SpheresPowerTeamsView initialTab="power_teams" />;
      case 'solutions_marketplace':
        return <SpheresPowerTeamsView initialTab="solutions" />;
      case 'industries':
        return <IndustryAtlasView />;
      case 'industry_detail':
        return <IndustryAtlasView slug={route.param || ''} initialTab="overview" />;
      case 'industry_companies':
        return <IndustryAtlasView slug={route.param || ''} initialTab="companies" />;
      case 'industry_products':
        return <IndustryAtlasView slug={route.param || ''} initialTab="products" />;
      case 'industry_services':
        return <IndustryAtlasView slug={route.param || ''} initialTab="services" />;
      case 'industry_brands':
        return <IndustryAtlasView slug={route.param || ''} initialTab="brands" />;
      case 'industry_supply_chain':
        return <IndustryAtlasView slug={route.param || ''} initialTab="supply-chain" />;
      case 'universe':
        return <AtlasDirectoriesView initialTab="universe" />;
      case 'entrepreneurs':
        return <AtlasDirectoriesView initialTab="entrepreneurs" />;
      case 'factories':
        return <AtlasDirectoriesView initialTab="factories" />;
      case 'distribution_atlas':
        return <AtlasDirectoriesView initialTab="distribution" />;
      case 'geography':
        return <AtlasDirectoriesView initialTab="geography" />;
      case 'templates':
        return <AtlasDirectoriesView initialTab="templates" />;
      case 'admin_data':
        return <ProtectedRoute workspace="admin_data"><AdminDataStudioView initialTab="overview" /></ProtectedRoute>;
      case 'admin_data_import':
        return <ProtectedRoute workspace="admin_data"><AdminDataStudioView initialTab="import" /></ProtectedRoute>;
      case 'admin_data_quality':
        return <ProtectedRoute workspace="admin_data"><AdminDataStudioView initialTab="quality" /></ProtectedRoute>;
      case 'admin_data_sources':
        return <ProtectedRoute workspace="admin_data"><AdminDataStudioView initialTab="sources" /></ProtectedRoute>;
      case 'admin_data_review':
        return <ProtectedRoute workspace="admin_data"><AdminDataStudioView initialTab="review" /></ProtectedRoute>;
      case 'insights':
        return <BusinessInsightsView initialTab="overview" />;
      case 'insights_industries':
        return <BusinessInsightsView initialTab="industries" />;
      case 'insights_geography':
        return <BusinessInsightsView initialTab="geography" />;
      case 'insights_products':
        return <BusinessInsightsView initialTab="products" />;
      case 'insights_supply_chains':
        return <BusinessInsightsView initialTab="supply-chains" />;
      case 'matching':
        return <MatchingHubView />;
      case 'governance':
        return <ProtectedRoute workspace="governance"><GovernanceSecurityView /></ProtectedRoute>;
      case 'super_id':
        return <ProtectedRoute workspace="account"><SuperIdOnboardingView /></ProtectedRoute>;
      case 'readiness':
        return <ProtectedRoute workspace="readiness"><ReadinessConsoleView /></ProtectedRoute>;
      case 'commerce':
        return <B2BCommerceView />;
      case 'data_acquisition':
        return <ProtectedRoute workspace="admin_data"><DataAcquisitionView /></ProtectedRoute>;
      case 'network_growth':
        return <NetworkGrowthView />;
      case 'office_space':
        return <OfficeSpaceEngineView />;
      case 'trust_v2':
        return <TrustV2View />;
      case 'community_events':
        return <CommunityImpactV2View />;
      case 'revenue_fund':
        return <ProtectedRoute workspace="revenue_fund"><RevenueFundV2View /></ProtectedRoute>;
      case 'vn_korea':
        return <InternationalConnectView initialTab="vn_korea" />;
      case 'global_directory':
        return <InternationalConnectView initialTab="directory" />;
      case 'integration_control':
        return <ProtectedRoute workspace="integrations"><IntegrationControlCenterView /></ProtectedRoute>;
      case 'login':
        return <AuthPortalView initialMode="login" />;
      case 'register':
        return <AuthPortalView initialMode="register" />;
      case 'forgot_password':
        return <AuthPortalView initialMode="forgot" />;
      case 'auth_callback':
        return <AuthPortalView initialMode="callback" />;
      case 'pillars':
        return <PillarsHubView />;
      case 'business_360':
        return <Business360ProfileView />;
      case 'business_360_detail':
        return <Business360ProfileView slug={route.param} />;
      case 'admin_center':
        return <ProtectedRoute workspace="admin"><AdminCenter30View /></ProtectedRoute>;
      case 'workflows':
        return <SmartWorkflowsView />;
      case 'not_found':
      default:
        return <NotFoundView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#101828]">
      <AppHeader />
      <Breadcrumbs />
      <main className="flex-1">
        <ErrorBoundary>
          <Suspense fallback={<RouteSkeleton />}>{renderView()}</Suspense>
        </ErrorBoundary>
      </main>
      <SiteFooter />
      <MobileBottomNav />
      <CartCheckoutDrawer />
      <ActivityDrawer />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <EcosystemProvider>
          <Bizbox360Provider>
            <WorkspaceShell />
          </Bizbox360Provider>
        </EcosystemProvider>
      </AppProvider>
    </AuthProvider>
  );
}

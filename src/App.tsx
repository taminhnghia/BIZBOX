import { X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { AppHeader, MobileBottomNav } from './components/NavigationShell';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ActivityDrawer } from './components/ActivityDrawer';
import { SiteFooter } from './components/SiteFooter';
import { HomeView } from './modules/HomeView';
import { CatalogView } from './modules/CatalogView';
import { ServicesView } from './modules/ServicesView';
import { SpaceView } from './modules/SpaceView';
import { RentalView } from './modules/RentalView';
import { SetupView } from './modules/SetupView';
import { RfqProcurementView } from './modules/RfqProcurementView';
import { PartnerView } from './modules/PartnerView';
import { BusinessCenterView } from './modules/BusinessCenterView';
import { AiHubView } from './modules/AiHubView';
import { AdminView } from './modules/AdminView';

function ToastStack() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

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
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

function WorkspaceShell() {
  const { activeNav } = useApp();

  const renderView = () => {
    switch (activeNav) {
      case 'mall':
        return <CatalogView mode="mall" />;
      case 'factory':
        return <CatalogView mode="factory" />;
      case 'shopping':
        return <CatalogView mode="shopping" />;
      case 'clearance':
        return <CatalogView mode="clearance" />;
      case 'services':
        return <ServicesView />;
      case 'space':
        return <SpaceView />;
      case 'rental':
        return <RentalView />;
      case 'setup':
        return <SetupView />;
      case 'rfq':
        return <RfqProcurementView />;
      case 'partner':
        return <PartnerView />;
      case 'business':
        return <BusinessCenterView />;
      case 'ai':
        return <AiHubView />;
      case 'admin':
        return <AdminView />;
      case 'home':
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#101828]">
      <AppHeader />
      <main className="flex-1">{renderView()}</main>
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
    <AppProvider>
      <WorkspaceShell />
    </AppProvider>
  );
}

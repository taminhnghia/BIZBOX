import { ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRouteMeta } from '../lib/router';
import { I18N_MESSAGES } from '../lib/i18nEngine';

export function Breadcrumbs() {
  const { route, navigate, locale } = useApp();
  if (route.name === 'home') return null;

  const meta = getRouteMeta(route, locale);
  const ariaLabel = I18N_MESSAGES[locale]?.navigation.breadcrumbs || 'Breadcrumb';
  return (
    <nav aria-label={ariaLabel} className="bg-white border-b border-[#E4E7EC]">
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 h-10 flex items-center gap-1.5 text-xs text-[#667085] overflow-x-auto no-scrollbar">
        {meta.breadcrumbs.map((crumb, idx) => {
          const isLast = idx === meta.breadcrumbs.length - 1;
          return (
            <span key={crumb.path + idx} className="inline-flex items-center gap-1.5 shrink-0">
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#D0D5DD]" />}
              {isLast ? (
                <span className="font-medium text-[#101828] truncate max-w-[240px]">{crumb.label}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate(crumb.path)}
                  className="hover:text-[#155EEF] cursor-pointer whitespace-nowrap"
                >
                  {crumb.label}
                </button>
              )}
            </span>
          );
        })}
      </div>
    </nav>
  );
}

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';

export interface CompactAppShellProps {
  sidebar?: ReactNode;
  header?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function CompactAppShell({
  sidebar,
  header,
  children,
  className = '',
}: CompactAppShellProps) {
  return (
    <div
      className={`min-h-[calc(100vh-var(--biz-chrome-h))] lg:h-[calc(100vh-var(--biz-chrome-h))] w-full flex flex-col lg:flex-row bg-[#F5F7FA] text-[#101828] overflow-x-clip ${className}`}
    >
      {sidebar}
      <div className="flex-1 min-w-0 flex flex-col lg:min-h-0">
        {header}
        <main className="flex-1 min-w-0 lg:overflow-y-auto compact-scroll">
          {children}
        </main>
      </div>
    </div>
  );
}

export interface CompactHeaderProps {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  onOpenMobileMenu?: () => void;
  mobileMenuLabel?: string;
  className?: string;
}

export function CompactHeader({
  left,
  center,
  right,
  onOpenMobileMenu,
  mobileMenuLabel = 'Menu',
  className = '',
}: CompactHeaderProps) {
  return (
    <header
      className={`sticky top-0 z-20 shrink-0 min-h-[48px] bg-white border-b border-[#E4E7EC] px-3 lg:px-4 py-1.5 flex items-center justify-between gap-2 ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={mobileMenuLabel}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 -ml-1.5 rounded-md text-[#344054] hover:bg-[#F5F7FA] cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        {left}
      </div>
      {center && (
        <div className="hidden xl:flex items-center gap-2 min-w-0">
          {center}
        </div>
      )}
      <div className="flex items-center gap-2 shrink-0">
        {right}
      </div>
    </header>
  );
}

export interface SidebarNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  route?: string;
  tabId?: string;
  badge?: string | number;
  disabled?: boolean;
}

export interface SidebarNavGroup {
  id: string;
  label: string;
  items: SidebarNavItem[];
  defaultOpen?: boolean;
}

export interface CollapsibleSidebarProps {
  title: string;
  subtitle?: string;
  groups: SidebarNavGroup[];
  activeId: string;
  onSelect: (item: SidebarNavItem) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  footer?: ReactNode;
  collapseLabel?: string;
  expandLabel?: string;
  closeLabel?: string;
}

export function CollapsibleSidebar({
  title,
  subtitle,
  groups,
  activeId,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  footer,
  collapseLabel = 'Thu gọn',
  expandLabel = 'Mở rộng',
  closeLabel = 'Đóng menu',
}: CollapsibleSidebarProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const g of groups) {
      init[g.id] = g.defaultOpen !== false;
    }
    return init;
  });

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderNavContent = (isCollapsed: boolean) => (
    <div className="flex flex-col h-full bg-white">
      <div
        className={`h-12 px-3 border-b border-[#E4E7EC] flex items-center shrink-0 ${
          isCollapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        {!isCollapsed && (
          <div className="min-w-0 pr-2">
            <p className="text-xs font-bold text-[#101828] truncate">{title}</p>
            {subtitle && (
              <p className="text-[11px] text-[#667085] truncate">{subtitle}</p>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? expandLabel : collapseLabel}
          title={isCollapsed ? expandLabel : collapseLabel}
          className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-md border border-[#E4E7EC] text-[#475467] hover:bg-[#F5F7FA] hover:text-[#101828] cursor-pointer shrink-0"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={closeLabel}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#475467] hover:bg-[#F5F7FA] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav
        aria-label={title}
        className="flex-1 overflow-y-auto compact-scroll py-2 px-2 space-y-2"
      >
        {groups.map((group) => {
          const isOpen = openGroups[group.id] !== false;
          const groupHasActive = group.items.some((it) => it.id === activeId);
          return (
            <div key={group.id} className="space-y-0.5">
              {!isCollapsed ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isOpen}
                  className="w-full px-2 py-1.5 flex items-center justify-between text-[11px] font-semibold text-[#667085] hover:text-[#101828] rounded cursor-pointer"
                >
                  <span className={`truncate ${groupHasActive ? 'text-[#155EEF]' : ''}`}>
                    {group.label}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                      isOpen ? '' : '-rotate-90'
                    }`}
                  />
                </button>
              ) : (
                <div className="h-px bg-[#E4E7EC] my-1.5 mx-1" aria-hidden="true" />
              )}

              {(isCollapsed || isOpen) && (
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = item.id === activeId;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          disabled={item.disabled}
                          title={isCollapsed ? `${group.label} · ${item.label}` : item.label}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => {
                            onSelect(item);
                            onCloseMobile();
                          }}
                          className={`w-full min-h-[38px] lg:min-h-[34px] px-2.5 rounded-md flex items-center gap-2 text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                            isCollapsed ? 'justify-center px-0' : 'justify-between'
                          } ${
                            active
                              ? 'bg-[#EFF4FF] text-[#155EEF] font-semibold border border-[#B2CCFF]'
                              : 'text-[#344054] hover:bg-[#F5F7FA] hover:text-[#101828] border border-transparent'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            {item.icon && (
                              <span className="shrink-0 w-4 h-4 flex items-center justify-center">
                                {item.icon}
                              </span>
                            )}
                            {!isCollapsed && (
                              <span className="truncate whitespace-nowrap">
                                {item.label}
                              </span>
                            )}
                          </span>
                          {!isCollapsed && item.badge !== undefined && (
                            <span
                              className={`text-[11px] font-mono tabular-nums shrink-0 ${
                                active ? 'text-[#155EEF]' : 'text-[#667085]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {footer && (
        <div className="shrink-0 border-t border-[#E4E7EC] p-2.5 text-[11px] text-[#475467]">
          {footer}
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[#E4E7EC] bg-white transition-[width] duration-150 ${
          collapsed ? 'w-[60px]' : 'w-[244px]'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#101828]/40 cursor-pointer"
          />
          <div className="relative z-10 w-[min(85vw,290px)] max-w-full h-full border-r border-[#E4E7EC] bg-white pb-safe">
            {renderNavContent(false)}
          </div>
        </div>
      )}
    </>
  );
}

export interface CompactPageHeaderProps {
  title: string;
  meta?: ReactNode;
  description?: string;
  actions?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function CompactPageHeader({
  title,
  meta,
  description,
  actions,
  icon,
  className = '',
}: CompactPageHeaderProps) {
  return (
    <header
      className={`bg-white border border-[#E4E7EC] rounded-lg px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 ${className}`}
    >
      <div className="min-w-0 space-y-0.5">
        {meta && (
          <div className="text-[11px] font-medium text-[#475467] flex flex-wrap items-center gap-1.5">
            {meta}
          </div>
        )}
        <h1 className="text-lg sm:text-xl font-bold text-[#101828] tracking-tight flex items-center gap-2 min-w-0">
          {icon && <span className="shrink-0 text-[#155EEF]">{icon}</span>}
          <span className="truncate">{title}</span>
        </h1>
        {description && (
          <p className="text-xs text-[#667085] leading-snug max-w-3xl">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </header>
  );
}

export interface CompactKpiCardProps {
  label: string;
  value: string | number;
  detail?: string;
  tone?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  icon?: ReactNode;
  onClick?: () => void;
}

export function CompactKpiCard({
  label,
  value,
  detail,
  tone = 'default',
  icon,
  onClick,
}: CompactKpiCardProps) {
  const valueTone =
    tone === 'primary'
      ? 'text-[#155EEF]'
      : tone === 'success'
      ? 'text-[#067647]'
      : tone === 'warning'
      ? 'text-[#B54708]'
      : tone === 'danger'
      ? 'text-[#B42318]'
      : 'text-[#101828]';

  const content = (
    <div className="flex flex-col gap-0.5 text-left min-w-0 w-full">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[#667085] truncate">
          {label}
        </span>
        {icon && <span className="text-[#667085] shrink-0">{icon}</span>}
      </div>
      <p
        className={`text-xl font-bold font-mono tabular-nums tracking-tight leading-tight ${valueTone}`}
      >
        {value}
      </p>
      {detail && (
        <p className="text-[11px] text-[#475467] truncate">{detail}</p>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full bg-white border border-[#E4E7EC] rounded-lg px-3.5 py-2.5 hover:border-[#155EEF] transition-colors cursor-pointer"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-lg px-3.5 py-2.5">
      {content}
    </div>
  );
}

export interface WorkspaceTabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number | string;
  icon?: ReactNode;
}

export interface WorkspaceTabsProps<T extends string = string> {
  items: WorkspaceTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function WorkspaceTabs<T extends string = string>({
  items,
  activeId,
  onChange,
  ariaLabel = 'Workspace sections',
  className = '',
}: WorkspaceTabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (idx + dir + items.length) % items.length;
    refs.current[nextIdx]?.focus();
    onChange(items[nextIdx].id);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex items-center gap-1 border-b border-[#E4E7EC] bg-white rounded-t-lg px-2 overflow-x-auto no-scrollbar ${className}`}
    >
      {items.map((tab, idx) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`min-h-[44px] lg:min-h-[38px] px-3 inline-flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              active
                ? 'border-[#155EEF] text-[#155EEF] font-semibold'
                : 'border-transparent text-[#475467] hover:text-[#101828]'
            }`}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className="font-mono tabular-nums text-[11px] text-[#667085]">
                ({tab.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

import { useEffect, type ReactNode } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Search,
  ShieldOff,
  X,
  XCircle,
} from 'lucide-react';

export type StatusTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'pending'
  | 'blocked';

export interface StatusIndicatorProps {
  label: string;
  tone?: StatusTone;
  mono?: boolean;
  className?: string;
}

export function StatusIndicator({
  label,
  tone = 'neutral',
  mono = false,
  className = '',
}: StatusIndicatorProps) {
  const toneClass =
    tone === 'success'
      ? 'text-[#067647]'
      : tone === 'warning' || tone === 'pending'
      ? 'text-[#B54708]'
      : tone === 'danger' || tone === 'blocked'
      ? 'text-[#B42318]'
      : tone === 'info'
      ? 'text-[#155EEF]'
      : 'text-[#475467]';

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
      ? AlertTriangle
      : tone === 'pending'
      ? Clock
      : tone === 'danger'
      ? XCircle
      : tone === 'blocked'
      ? ShieldOff
      : Info;

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap ${toneClass} ${
        mono ? 'font-mono tabular-nums' : ''
      } ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export interface LoadingSkeletonProps {
  rows?: number;
  columns?: number;
  label?: string;
}

export function LoadingSkeleton({
  rows = 5,
  columns = 4,
  label = 'Loading',
}: LoadingSkeletonProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className="bg-white border border-[#E4E7EC] rounded-lg p-3 space-y-2.5"
    >
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((__, cIdx) => (
            <div key={cIdx} className="h-4 rounded biz-skeleton" />
          ))}
        </div>
      ))}
    </div>
  );
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  tone?: 'default' | 'error' | 'warning';
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  tone = 'default',
}: EmptyStateProps) {
  const titleColor =
    tone === 'error'
      ? 'text-[#B42318]'
      : tone === 'warning'
      ? 'text-[#B54708]'
      : 'text-[#101828]';

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-lg px-4 py-8 flex flex-col items-center justify-center text-center gap-2">
      {icon && <div className={`${titleColor}`}>{icon}</div>}
      <p className={`text-sm font-semibold ${titleColor}`}>{title}</p>
      {description && (
        <p className="text-xs text-[#667085] max-w-md leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  onSearchSubmit?: () => void;
  filters?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Tìm kiếm...',
  onSearchSubmit,
  filters,
  actions,
  className = '',
}: FilterBarProps) {
  return (
    <div
      className={`bg-white border border-[#E4E7EC] rounded-lg px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
        {onSearchChange !== undefined && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit?.();
            }}
            className="relative flex-1 min-w-[180px] max-w-sm"
          >
            <Search className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchValue ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-11 lg:h-8 pl-8 pr-2.5 text-xs bg-[#F8FAFC] border border-[#D0D5DD] rounded-md text-[#101828] placeholder:text-[#667085] focus:bg-white focus:border-[#155EEF] focus:outline-none"
            />
          </form>
        )}
        {filters}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  mobileCard?: (row: T) => ReactNode;
  loading?: boolean;
  empty?: ReactNode;
  maxHeightClass?: string;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (nextPage: number) => void;
  paginationLabel?: string;
  className?: string;
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  onRowClick,
  mobileCard,
  loading = false,
  empty,
  maxHeightClass = 'max-h-[520px]',
  page,
  pageSize,
  total,
  onPageChange,
  paginationLabel,
  className = '',
}: DataTableProps<T>) {
  if (loading) {
    return <LoadingSkeleton rows={5} columns={Math.min(columns.length, 5)} />;
  }

  if (rows.length === 0) {
    return empty ? <>{empty}</> : <EmptyState title="Không có dữ liệu" />;
  }

  const totalPages =
    typeof total === 'number' && typeof pageSize === 'number' && pageSize > 0
      ? Math.max(1, Math.ceil(total / pageSize))
      : 1;
  const showPager = typeof page === 'number' && onPageChange && totalPages > 1;

  return (
    <div
      className={`bg-white border border-[#E4E7EC] rounded-lg overflow-hidden ${className}`}
    >
      {mobileCard && (
        <div className="md:hidden divide-y divide-[#E4E7EC]">
          {rows.map((row) => (
            <div key={getRowKey(row)} className="p-3">
              {mobileCard(row)}
            </div>
          ))}
        </div>
      )}

      <div
        className={`${mobileCard ? 'hidden md:block' : 'block'} overflow-auto compact-scroll ${maxHeightClass}`}
      >
        <table className="w-full text-xs text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-[#F8FAFC] text-[#475467] border-b border-[#E4E7EC]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-3 py-2 font-semibold whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  } ${col.className ?? ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7EC]">
            {rows.map((row) => (
              <tr
                key={getRowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={
                  onRowClick
                    ? 'hover:bg-[#F8FAFC] cursor-pointer transition-colors'
                    : 'hover:bg-[#F8FAFC]/60'
                }
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-3 py-2 align-middle ${
                      col.align === 'right'
                        ? 'text-right tabular-nums'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    } ${col.className ?? ''}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(showPager || paginationLabel) && (
        <div className="px-3 py-2 bg-[#F8FAFC] border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475467]">
          <span className="tabular-nums">
            {paginationLabel ??
              (typeof total === 'number'
                ? `${rows.length} / ${total}`
                : `${rows.length}`)}
          </span>
          {showPager && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                aria-label="Previous page"
                className="min-w-[36px] min-h-[36px] lg:min-w-[28px] lg:min-h-[28px] inline-flex items-center justify-center rounded border border-[#D0D5DD] bg-white text-[#344054] hover:border-[#155EEF] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono tabular-nums px-1.5">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                aria-label="Next page"
                className="min-w-[36px] min-h-[36px] lg:min-w-[28px] lg:min-h-[28px] inline-flex items-center justify-center rounded border border-[#D0D5DD] bg-white text-[#344054] hover:border-[#155EEF] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  children: ReactNode;
  closeLabel?: string;
  widthClass?: string;
}

export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  footer,
  children,
  closeLabel = 'Đóng',
  widthClass = 'sm:max-w-[540px]',
}: DetailDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="fixed inset-0 bg-[#101828]/40 cursor-pointer"
      />
      <div
        className={`relative z-10 w-full ${widthClass} max-h-[90vh] sm:max-h-full sm:h-full bg-white border-t sm:border-t-0 sm:border-l border-[#E4E7EC] rounded-t-xl sm:rounded-none flex flex-col pb-safe`}
      >
        <div className="shrink-0 px-4 py-3 border-b border-[#E4E7EC] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#101828] truncate">{title}</h2>
            {subtitle && (
              <p className="text-xs text-[#667085] truncate mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="w-10 h-10 sm:w-8 sm:h-8 -mr-1.5 inline-flex items-center justify-center rounded-md text-[#475467] hover:bg-[#F5F7FA] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto compact-scroll p-4 space-y-4 text-xs">
          {children}
        </div>
        {footer && (
          <div className="shrink-0 px-4 py-3 border-t border-[#E4E7EC] bg-[#F8FAFC] flex flex-wrap items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export interface ResponsiveFormProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  onSubmit?: () => void;
  className?: string;
}

export function ResponsiveForm({
  children,
  columns = 2,
  onSubmit,
  className = '',
}: ResponsiveFormProps) {
  const gridCls =
    columns === 1
      ? 'grid-cols-1'
      : columns === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className={`grid ${gridCls} gap-3 ${className}`}
    >
      {children}
    </form>
  );
}

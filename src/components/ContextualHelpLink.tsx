import { BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getContextualHelp } from '../lib/wikiContent';

export function ContextualHelpLink({
  screenKey,
  className = '',
}: {
  screenKey: string;
  className?: string;
}) {
  const { locale, navigate } = useApp();
  const mapping = getContextualHelp(screenKey);
  if (!mapping) return null;

  return (
    <button
      type="button"
      onClick={() => navigate(`/wiki/${mapping.categoryId}/${mapping.slug}`)}
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#155EEF] hover:underline cursor-pointer whitespace-nowrap ${className}`}
    >
      <BookOpen className="w-3.5 h-3.5 shrink-0" />
      <span>{mapping.label[locale] ?? mapping.label.vi}</span>
    </button>
  );
}

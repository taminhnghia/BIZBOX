import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  GitCompareArrows,
  Globe,
  History,
  Megaphone,
  Printer,
  RotateCcw,
  Search,
  Share2,
  ShoppingCart,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QrCodeSvg } from '../components/QrCodeSvg';
import {
  ALL_TOOLS,
  TOOL_CATEGORIES,
  TOOL_CATEGORY_LABELS,
  TOOL_NEED_LABELS,
  TOOLS_UI_COPY,
  clearToolHistory,
  clearToolScenarios,
  decodeToolShareParams,
  encodeToolShareParams,
  exportToolResultCsv,
  exportToolResultJson,
  formatToolCopyText,
  getInitialToolValues,
  getToolByIdOrSlug,
  getToolNeeds,
  loadFavoriteTools,
  loadRecentToolIds,
  loadToolHistory,
  loadToolScenarios,
  recordRecentTool,
  runTool,
  saveToolHistoryEntry,
  saveToolScenario,
  toggleFavoriteTool,
  type ToolCategoryId,
  type ToolDefinition,
  type ToolHistoryEntry,
  type ToolNeedId,
  type ToolScenarioSnapshot,
} from '../lib/toolsEngine';

interface ToolsCenterViewProps {
  toolSlug?: string;
}

const NEED_IDS: ToolNeedId[] = ['launch', 'pricing', 'sourcing', 'workspace', 'growth', 'global'];

function CategoryIcon({ id, className }: { id: ToolCategoryId; className?: string }) {
  switch (id) {
    case 'finance':
      return <Calculator className={className} />;
    case 'procurement':
      return <ShoppingCart className={className} />;
    case 'office':
      return <Building2 className={className} />;
    case 'hr':
      return <Users className={className} />;
    case 'marketing':
      return <Megaphone className={className} />;
    case 'trade':
      return <Globe className={className} />;
    default:
      return <Briefcase className={className} />;
  }
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ToolsCenterView({ toolSlug }: ToolsCenterViewProps) {
  const { locale, navigate, toast } = useApp();
  const c = TOOLS_UI_COPY[locale] ?? TOOLS_UI_COPY.vi;

  const activeTool: ToolDefinition | undefined = useMemo(
    () => getToolByIdOrSlug(toolSlug),
    [toolSlug]
  );

  const [selectedCat, setSelectedCat] = useState<'all' | 'favorites' | ToolCategoryId>('all');
  const [selectedNeed, setSelectedNeed] = useState<'all' | ToolNeedId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [history, setHistory] = useState<ToolHistoryEntry[]>(() => loadToolHistory());
  const [favorites, setFavorites] = useState<string[]>(() => loadFavoriteTools());
  const [recentIds, setRecentIds] = useState<string[]>(() => loadRecentToolIds());
  const [scenarios, setScenarios] = useState<ToolScenarioSnapshot[]>(() =>
    activeTool ? loadToolScenarios(activeTool.id) : []
  );

  const [values, setValues] = useState<Record<string, number | string>>(() => {
    if (!activeTool) return {};
    if (typeof window !== 'undefined') {
      const encoded = new URLSearchParams(window.location.search).get('v');
      const decoded = decodeToolShareParams(encoded, activeTool);
      if (decoded) return decoded;
    }
    return getInitialToolValues(activeTool);
  });

  useEffect(() => {
    if (!activeTool) return;
    let initial = getInitialToolValues(activeTool);
    if (typeof window !== 'undefined') {
      const encoded = new URLSearchParams(window.location.search).get('v');
      const decoded = decodeToolShareParams(encoded, activeTool);
      if (decoded) initial = decoded;
    }
    setValues(initial);
    setRecentIds(recordRecentTool(activeTool.id));
    setScenarios(loadToolScenarios(activeTool.id));
  }, [activeTool?.id]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_TOOLS.filter((t) => {
      if (selectedCat === 'favorites' && !favorites.includes(t.id)) return false;
      if (selectedCat !== 'all' && selectedCat !== 'favorites' && t.category !== selectedCat) return false;
      if (selectedNeed !== 'all' && !getToolNeeds(t).includes(selectedNeed)) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.title[locale].toLowerCase().includes(q) ||
        t.shortDesc[locale].toLowerCase().includes(q)
      );
    });
  }, [selectedCat, selectedNeed, searchQuery, favorites, locale]);

  const recentTools = useMemo(
    () => recentIds.map((id) => ALL_TOOLS.find((t) => t.id === id)).filter((x): x is ToolDefinition => Boolean(x)),
    [recentIds]
  );

  const result = useMemo(
    () => (activeTool ? runTool(activeTool, values, locale) : null),
    [activeTool, values, locale]
  );

  const handleToggleFavorite = (toolId: string) => {
    setFavorites(toggleFavoriteTool(toolId));
  };

  const handleCopy = async () => {
    if (!activeTool || !result) return;
    const text = formatToolCopyText(activeTool, result, locale);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    toast(c.copiedToast, 'success');
  };

  const handleShare = async () => {
    if (!activeTool || typeof window === 'undefined') return;
    const encoded = encodeToolShareParams(values);
    const shareUrl = `${window.location.origin}/tools/${activeTool.slug}${encoded ? `?v=${encoded}` : ''}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback ignored
    }
    toast(c.sharedToast, 'success');
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const handleExportCsv = () => {
    if (!activeTool || !result) return;
    const csv = exportToolResultCsv(activeTool, result, locale);
    triggerDownload(`bizbox-${activeTool.id.toLowerCase()}.csv`, csv, 'text/csv;charset=utf-8');
  };

  const handleExportJson = () => {
    if (!activeTool || !result) return;
    const json = exportToolResultJson(activeTool, values, result, locale);
    triggerDownload(`bizbox-${activeTool.id.toLowerCase()}.json`, json, 'application/json;charset=utf-8');
  };

  const handleSaveHistory = () => {
    if (!activeTool || !result || !result.valid) return;
    const entry: ToolHistoryEntry = {
      id: `${activeTool.id}-${Date.now()}`,
      toolId: activeTool.id,
      toolSlug: activeTool.slug,
      title: activeTool.title[locale],
      locale,
      inputs: { ...values },
      summary: result.summary[locale],
      createdAt: new Date().toISOString(),
      savedScope: 'local_demo',
    };
    setHistory(saveToolHistoryEntry(entry));
    toast(c.savedHistoryToast, 'success');
  };

  const handlePinScenario = () => {
    if (!activeTool || !result || !result.valid) return;
    const snap: ToolScenarioSnapshot = {
      id: `${activeTool.id}-s-${Date.now()}`,
      toolId: activeTool.id,
      label: `${c.scenarioLabel} ${scenarios.length + 1}`,
      inputs: { ...values },
      rows: result.rows.map((r) => ({ key: r.key, value: r.value })),
      summary: result.summary[locale],
      createdAt: new Date().toISOString(),
    };
    setScenarios(saveToolScenario(snap));
  };

  const handleClearScenarios = () => {
    if (!activeTool) return;
    clearToolScenarios(activeTool.id);
    setScenarios([]);
  };

  const handleClearHistory = () => {
    clearToolHistory();
    setHistory([]);
  };

  // Dedicated tool page (/tools/:id-or-slug)
  if (activeTool && result) {
    const isFav = favorites.includes(activeTool.id);
    const related = activeTool.relatedIds
      .map((rid) => ALL_TOOLS.find((t) => t.id === rid))
      .filter((x): x is ToolDefinition => Boolean(x));

    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={() => navigate('/tools')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#D0D5DD] rounded-md text-[#344054] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {c.backToHub}
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleToggleFavorite(activeTool.id)}
              aria-pressed={isFav}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                isFav
                  ? 'bg-[#FFFAEB] border-[#F79009] text-[#B54708]'
                  : 'bg-white border-[#D0D5DD] text-[#344054] hover:border-[#155EEF]'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-[#F79009] text-[#F79009]' : ''}`} />
              {isFav ? c.favoriteRemove : c.favoriteAdd}
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475467]">
              <CategoryIcon id={activeTool.category} className="w-3.5 h-3.5 text-[#155EEF]" />
              {TOOL_CATEGORY_LABELS[activeTool.category][locale]} · <span className="font-mono font-semibold text-[#101828]">{activeTool.id}</span>
            </span>
          </div>
        </div>

        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
          <h1 className="text-2xl font-bold text-[#101828]">{activeTool.title[locale]}</h1>
          <p className="text-sm text-[#475467]">{activeTool.shortDesc[locale]}</p>
        </section>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Inputs Panel */}
          <section className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#101828]">{c.inputsTitle}</h2>
              <button
                type="button"
                onClick={() => setValues({ ...activeTool.sampleValues })}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#155EEF] hover:underline cursor-pointer print:hidden"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {c.loadSample}
              </button>
            </div>

            <div className="space-y-3">
              {activeTool.inputs.map((field) => (
                <label key={field.key} className="block space-y-1 text-xs">
                  <span className="flex items-center justify-between gap-2 text-[#344054] font-medium">
                    <span>{field.label[locale]}</span>
                    {field.unit && <span className="text-[#667085] font-normal">{field.unit[locale]}</span>}
                  </span>
                  {field.type === 'select' && field.options ? (
                    <select
                      value={String(values[field.key] ?? field.defaultValue)}
                      onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white text-[#101828]"
                    >
                      {field.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label[locale]}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      rows={4}
                      value={String(values[field.key] ?? field.defaultValue)}
                      onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      className="w-full px-3 py-2 border border-[#D0D5DD] rounded-md text-[#101828] text-xs"
                    />
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={String(values[field.key] ?? field.defaultValue)}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [field.key]: field.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value,
                        }))
                      }
                      className={`w-full h-9 px-3 border border-[#D0D5DD] rounded-md text-[#101828] ${
                        field.type === 'number' ? 'font-mono tabular-nums' : ''
                      }`}
                    />
                  )}
                </label>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E4E7EC] space-y-1.5 text-xs text-[#475467]">
              <p className="font-semibold text-[#101828]">{c.guideTitle}</p>
              <p>{activeTool.guide[locale]}</p>
              <p className="text-[11px] text-[#667085]">
                <span className="font-medium text-[#344054]">{c.formulaLabel}:</span>{' '}
                <code className="bg-[#F2F4F7] px-1.5 py-0.5 rounded font-mono">{activeTool.formula}</code>
              </p>
            </div>
          </section>

          {/* Results Panel */}
          <section className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#101828]">{c.resultsTitle}</h2>
                <div className="flex flex-wrap gap-1.5 print:hidden">
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!result.valid}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F5F7FA] border border-[#D0D5DD] rounded hover:border-[#155EEF] disabled:opacity-50 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {c.copyBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    disabled={!result.valid}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F5F7FA] border border-[#D0D5DD] rounded hover:border-[#155EEF] disabled:opacity-50 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {c.shareBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    disabled={!result.valid}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F5F7FA] border border-[#D0D5DD] rounded hover:border-[#155EEF] disabled:opacity-50 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    {c.printBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={!result.valid}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F5F7FA] border border-[#D0D5DD] rounded hover:border-[#155EEF] disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {c.exportCsvBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    disabled={!result.valid}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F5F7FA] border border-[#D0D5DD] rounded hover:border-[#155EEF] disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {c.exportJsonBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handlePinScenario}
                    disabled={!result.valid}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-[#155EEF] text-[#155EEF] rounded hover:bg-[#EFF8FF] disabled:opacity-50 cursor-pointer"
                  >
                    <GitCompareArrows className="w-3.5 h-3.5" />
                    {c.compareAddBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveHistory}
                    disabled={!result.valid}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#155EEF] text-white border border-[#155EEF] rounded hover:bg-[#1047B8] disabled:opacity-50 cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {c.saveHistoryBtn}
                  </button>
                </div>
              </div>

              {!result.valid ? (
                <div role="alert" className="p-4 bg-[#FEF3F2] border border-[#FECDCA] rounded-md text-xs text-[#B42318] space-y-1">
                  {result.errors.map((err, i) => (
                    <p key={i}>{err[locale]}</p>
                  ))}
                </div>
              ) : (
                <>
                  <div className="p-4 bg-[#EFF8FF] border border-[#B2DDFF] rounded-md flex items-start gap-2.5 text-sm font-medium text-[#175CD3]">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{result.summary[locale]}</span>
                  </div>

                  {result.rows.length > 0 && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {result.rows.map((r) => (
                        <div
                          key={r.key}
                          className={`p-3.5 rounded-md border ${
                            r.highlight
                              ? 'bg-[#F5F8FF] border-[#155EEF]'
                              : 'bg-[#F9FAFB] border-[#E4E7EC]'
                          }`}
                        >
                          <p className="text-[11px] text-[#667085]">{r.label[locale]}</p>
                          <p
                            className={`text-base font-bold font-mono tabular-nums mt-1 ${
                              r.highlight ? 'text-[#155EEF]' : 'text-[#101828]'
                            }`}
                          >
                            {r.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {result.table && (
                    <div className="overflow-x-auto border border-[#E4E7EC] rounded-md">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#F9FAFB] text-[#475467] border-b border-[#E4E7EC]">
                          <tr>
                            {result.table.headers.map((h, idx) => (
                              <th key={idx} className="px-3 py-2 font-semibold whitespace-nowrap">
                                {h[locale]}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E7EC]">
                          {result.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-3 py-2 text-[#101828]">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {result.qrPayload && (
                    <div className="p-4 bg-[#F9FAFB] border border-[#E4E7EC] rounded-md inline-flex flex-col items-center gap-2">
                      <QrCodeSvg code={result.qrPayload} size={148} />
                      <span className="text-[11px] font-mono text-[#475467] max-w-xs break-all text-center">
                        {result.qrPayload}
                      </span>
                    </div>
                  )}

                  {result.generatedText && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#344054]">{c.generatedLabel}</p>
                      <pre className="p-4 bg-[#101828] text-[#F2F4F7] rounded-md text-xs overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">
                        {result.generatedText}
                      </pre>
                    </div>
                  )}
                </>
              )}

              {(result.disclaimer || activeTool.disclaimer) && (
                <p className="p-3 bg-[#FFFAEB] border border-[#FEDF89] rounded-md text-[11px] text-[#B54708]">
                  {(result.disclaimer ?? activeTool.disclaimer)?.[locale]}
                </p>
              )}
            </div>

            {/* Scenario Comparison Panel */}
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                    <GitCompareArrows className="w-4 h-4 text-[#155EEF]" />
                    {c.compareTitle}
                  </h3>
                  <p className="text-xs text-[#667085]">{c.compareSubtitle}</p>
                </div>
                {scenarios.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearScenarios}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-[#B42318] border border-[#FECDCA] rounded hover:bg-[#FEF3F2] cursor-pointer print:hidden"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {c.compareClearBtn}
                  </button>
                )}
              </div>
              {scenarios.length === 0 ? (
                <p className="text-xs text-[#667085]">{c.compareEmpty}</p>
              ) : (
                <div className="overflow-x-auto border border-[#E4E7EC] rounded-md">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F9FAFB] border-b border-[#E4E7EC]">
                      <tr>
                        <th className="px-3 py-2 text-[#475467] font-semibold">{c.resultsTitle}</th>
                        {scenarios.map((s) => (
                          <th key={s.id} className="px-3 py-2 text-[#101828] font-semibold whitespace-nowrap">
                            {s.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC]">
                      {result.rows.map((r) => (
                        <tr key={r.key}>
                          <td className="px-3 py-2 text-[#475467] font-medium">{r.label[locale]}</td>
                          {scenarios.map((s) => {
                            const match = s.rows.find((x) => x.key === r.key);
                            return (
                              <td key={s.id} className="px-3 py-2 font-mono tabular-nums text-[#101828]">
                                {match ? match.value : '—'}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Tools-to-Commerce Handoff */}
            {activeTool.commerceLinks.length > 0 && (
              <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 print:hidden">
                <div>
                  <h3 className="text-sm font-bold text-[#101828]">{c.commerceTitle}</h3>
                  <p className="text-xs text-[#667085]">{c.commerceSubtitle}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeTool.commerceLinks.map((lnk) => (
                    <button
                      key={lnk.path + lnk.label.en}
                      type="button"
                      onClick={() => navigate(lnk.path)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#101828] text-white rounded-md hover:bg-[#155EEF] cursor-pointer"
                    >
                      {lnk.label[locale]}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Related tools */}
            {related.length > 0 && (
              <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 print:hidden">
                <h3 className="text-sm font-bold text-[#101828]">{c.relatedTitle}</h3>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {related.map((rt) => (
                    <button
                      key={rt.id}
                      type="button"
                      onClick={() => navigate(`/tools/${rt.slug}`)}
                      className="text-left p-3 border border-[#E4E7EC] rounded-md hover:border-[#155EEF] transition cursor-pointer"
                    >
                      <p className="text-[11px] font-mono text-[#667085]">{rt.id}</p>
                      <p className="text-xs font-semibold text-[#101828] mt-0.5">{rt.title[locale]}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // Hub view (/tools)
  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">{c.eyebrow}</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#155EEF]" />
            {c.title}
          </h1>
          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded bg-[#EFF8FF] text-[#175CD3] border border-[#B2DDFF]">
            {c.countLabel(filteredTools.length)}
          </span>
        </div>
        <p className="text-sm text-[#475467] max-w-3xl">{c.subtitle}</p>
        <p className="text-[11px] text-[#667085]">{c.noLoginNote}</p>
      </section>

      {recentTools.length > 0 && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2">
          <p className="text-xs font-semibold text-[#344054] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#155EEF]" />
            {c.recentToolsTitle}
          </p>
          <div className="flex flex-wrap gap-2">
            {recentTools.slice(0, 6).map((rt) => (
              <button
                key={rt.id}
                type="button"
                onClick={() => navigate(`/tools/${rt.slug}`)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-[#F9FAFB] border border-[#E4E7EC] rounded-md text-[#101828] hover:border-[#155EEF] cursor-pointer"
              >
                <span className="font-mono text-[10px] text-[#667085]">{rt.id}</span>
                <span>{rt.title[locale]}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            aria-label={c.searchPlaceholder}
            className="w-full h-9 pl-9 pr-3 border border-[#D0D5DD] rounded-md text-xs text-[#101828]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              selectedCat === 'all'
                ? 'bg-[#155EEF] text-white border-[#155EEF]'
                : 'bg-white border-[#D0D5DD] text-[#475467] hover:border-[#155EEF]'
            }`}
          >
            {c.allCategories}
          </button>
          <button
            type="button"
            onClick={() => setSelectedCat('favorites')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              selectedCat === 'favorites'
                ? 'bg-[#F79009] text-white border-[#F79009]'
                : 'bg-white border-[#D0D5DD] text-[#475467] hover:border-[#F79009]'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            {c.favoritesTab} ({favorites.length})
          </button>
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                selectedCat === cat
                  ? 'bg-[#155EEF] text-white border-[#155EEF]'
                  : 'bg-white border-[#D0D5DD] text-[#475467] hover:border-[#155EEF]'
              }`}
            >
              <CategoryIcon id={cat} className="w-3.5 h-3.5" />
              {TOOL_CATEGORY_LABELS[cat][locale]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#F2F4F7]">
          <span className="text-[11px] font-medium text-[#667085] mr-1">{c.needFilterLabel}:</span>
          <button
            type="button"
            onClick={() => setSelectedNeed('all')}
            className={`px-2.5 py-1 text-[11px] rounded border cursor-pointer ${
              selectedNeed === 'all' ? 'bg-[#101828] text-white border-[#101828]' : 'bg-[#F9FAFB] border-[#E4E7EC] text-[#475467]'
            }`}
          >
            {c.allNeeds}
          </button>
          {NEED_IDS.map((nid) => (
            <button
              key={nid}
              type="button"
              onClick={() => setSelectedNeed(nid)}
              className={`px-2.5 py-1 text-[11px] rounded border cursor-pointer ${
                selectedNeed === nid ? 'bg-[#101828] text-white border-[#101828]' : 'bg-[#F9FAFB] border-[#E4E7EC] text-[#475467]'
              }`}
            >
              {TOOL_NEED_LABELS[nid][locale]}
            </button>
          ))}
        </div>
      </div>

      {filteredTools.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-10 text-center text-sm text-[#667085]">
          {c.emptySearch}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((tool) => {
            const isFav = favorites.includes(tool.id);
            return (
              <div
                key={tool.id}
                className="bg-white border border-[#E4E7EC] rounded-lg p-4 hover:border-[#155EEF] hover:shadow-xs transition flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475467]">
                      <CategoryIcon id={tool.category} className="w-3.5 h-3.5 text-[#155EEF]" />
                      {TOOL_CATEGORY_LABELS[tool.category][locale]}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono text-[#667085]">{tool.id}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(tool.id)}
                        aria-label={isFav ? c.favoriteRemove : c.favoriteAdd}
                        aria-pressed={isFav}
                        className="p-1 rounded hover:bg-[#F2F4F7] cursor-pointer"
                      >
                        <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-[#F79009] text-[#F79009]' : 'text-[#98A2B3]'}`} />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/tools/${tool.slug}`)}
                    className="text-left w-full cursor-pointer"
                  >
                    <h2 className="text-sm font-bold text-[#101828] hover:text-[#155EEF]">{tool.title[locale]}</h2>
                    <p className="text-xs text-[#475467] line-clamp-2 mt-1">{tool.shortDesc[locale]}</p>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/tools/${tool.slug}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#155EEF] hover:underline w-fit cursor-pointer"
                >
                  {c.openTool}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* History */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
              <History className="w-4 h-4 text-[#155EEF]" />
              {c.historyTitle}
            </h2>
            <p className="text-[11px] text-[#667085]">{c.historyNote}</p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-[#B42318] border border-[#FECDCA] rounded hover:bg-[#FEF3F2] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {c.clearHistoryBtn}
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-[#667085]">{c.historyEmpty}</p>
        ) : (
          <div className="divide-y divide-[#E4E7EC]">
            {history.slice(0, 8).map((item) => (
              <div key={item.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => navigate(`/tools/${item.toolSlug}`)}
                  className="text-left hover:text-[#155EEF] cursor-pointer"
                >
                  <span className="font-mono text-[#667085] mr-1.5">{item.toolId}</span>
                  <span className="font-semibold text-[#101828]">{item.title}</span>
                  <span className="text-[#475467] ml-2">{item.summary}</span>
                </button>
                <span className="text-[11px] text-[#667085] font-mono">
                  {item.createdAt.slice(0, 16).replace('T', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

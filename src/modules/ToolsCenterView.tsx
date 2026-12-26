import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  Copy,
  Download,
  Globe,
  History,
  Megaphone,
  RotateCcw,
  Search,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QrCodeSvg } from '../components/QrCodeSvg';
import {
  ALL_TOOLS,
  TOOL_CATEGORIES,
  TOOL_CATEGORY_LABELS,
  TOOLS_UI_COPY,
  clearToolHistory,
  exportToolResultCsv,
  exportToolResultJson,
  formatToolCopyText,
  getInitialToolValues,
  getToolByIdOrSlug,
  loadToolHistory,
  runTool,
  saveToolHistoryEntry,
  type ToolCategoryId,
  type ToolDefinition,
  type ToolHistoryEntry,
} from '../lib/toolsEngine';

interface ToolsCenterViewProps {
  toolSlug?: string;
}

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

  const [selectedCat, setSelectedCat] = useState<'all' | ToolCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [history, setHistory] = useState<ToolHistoryEntry[]>(() => loadToolHistory());

  const [values, setValues] = useState<Record<string, number | string>>(() =>
    activeTool ? getInitialToolValues(activeTool) : {}
  );

  useEffect(() => {
    if (activeTool) {
      setValues(getInitialToolValues(activeTool));
    }
  }, [activeTool?.id]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_TOOLS.filter((t) => {
      if (selectedCat !== 'all' && t.category !== selectedCat) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.title[locale].toLowerCase().includes(q) ||
        t.shortDesc[locale].toLowerCase().includes(q)
      );
    });
  }, [selectedCat, searchQuery, locale]);

  const result = useMemo(
    () => (activeTool ? runTool(activeTool, values, locale) : null),
    [activeTool, values, locale]
  );

  const handleCopy = async () => {
    if (!activeTool || !result) return;
    const text = formatToolCopyText(activeTool, result, locale);
    try {
      await navigator.clipboard.writeText(text);
      toast(c.copiedToast, 'success');
    } catch {
      toast(c.copiedToast, 'info');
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

  const handleClearHistory = () => {
    clearToolHistory();
    setHistory([]);
  };

  // Dedicated tool page (/tools/:id-or-slug)
  if (activeTool && result) {
    const related = activeTool.relatedIds
      .map((rid) => ALL_TOOLS.find((t) => t.id === rid))
      .filter((x): x is ToolDefinition => Boolean(x));

    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/tools')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#D0D5DD] rounded-md text-[#344054] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {c.backToHub}
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475467]">
            <CategoryIcon id={activeTool.category} className="w-3.5 h-3.5 text-[#155EEF]" />
            {TOOL_CATEGORY_LABELS[activeTool.category][locale]} · <span className="font-mono font-semibold text-[#101828]">{activeTool.id}</span>
          </span>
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
                className="inline-flex items-center gap-1 text-xs font-medium text-[#155EEF] hover:underline cursor-pointer"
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
                <div className="flex flex-wrap gap-1.5">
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
                <div className="p-4 bg-[#FEF3F2] border border-[#FECDCA] rounded-md text-xs text-[#B42318] space-y-1">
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
                      <QrCodeSvg code={result.qrPayload} size={136} />
                      <span className="text-[11px] font-mono text-[#475467] max-w-xs truncate">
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

            {/* Tools-to-Commerce Handoff */}
            {activeTool.commerceLinks.length > 0 && (
              <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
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
              <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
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
      </section>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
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
      </div>

      {filteredTools.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-10 text-center text-sm text-[#667085]">
          {c.emptySearch}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => navigate(`/tools/${tool.slug}`)}
              className="text-left bg-white border border-[#E4E7EC] rounded-lg p-4 hover:border-[#155EEF] hover:shadow-xs transition flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475467]">
                    <CategoryIcon id={tool.category} className="w-3.5 h-3.5 text-[#155EEF]" />
                    {TOOL_CATEGORY_LABELS[tool.category][locale]}
                  </span>
                  <span className="text-[11px] font-mono text-[#667085]">{tool.id}</span>
                </div>
                <h2 className="text-sm font-bold text-[#101828]">{tool.title[locale]}</h2>
                <p className="text-xs text-[#475467] line-clamp-2">{tool.shortDesc[locale]}</p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#155EEF]">
                {c.openTool}
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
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

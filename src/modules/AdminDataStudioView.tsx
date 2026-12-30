import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Download, FileSpreadsheet, RefreshCw, RotateCcw, ShieldAlert, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { isDemoMode } from '../lib/runtimeMode';
import { MASTER_DATA_DOMAINS } from '../data/businessUniverseTaxonomies';
import { MEDIA_PROVENANCE_REGISTRY } from '../data/businessUniverseEntities';
import type { ImportBatchRecord, MasterDomainId } from '../data/businessUniverseTypes';
import { parseCsv, rowsToObjects } from '../lib/importExport';
import { parseXlsxBytes } from '../lib/xlsxCodec';
import { V22PilotImportPanel } from '../components/V22PilotImportPanel';
import {
  computeUniverseInventory,
  generateMasterDataTemplateCsv,
  validateBulkImportRecords,
  type BulkValidationResult,
} from '../lib/businessUniverseEngine';

export type DataStudioTab = 'overview' | 'import' | 'quality' | 'sources' | 'review';

interface LiveBatchRow {
  id: string;
  batchCode: string;
  fileName: string;
  sourceType: string;
  totalRows: number;
  newRows: number;
  reviewRows: number;
  rejectedRows: number;
  importedRows: number;
  status: string;
  createdAt: string;
}

interface LiveStats {
  organizationsTotal: number;
  organizationsReal: number;
  organizationsDemo: number;
  productsTotal: number;
  servicesTotal: number;
  importBatchesTotal: number;
  importBatchesPreview: number;
  claimsPending: number;
}

export function AdminDataStudioView({ initialTab = 'overview' }: { initialTab?: DataStudioTab }) {
  const { navigate, toast } = useApp();
  const auth = useAuth();
  const demo = isDemoMode();

  const [selectedDomain, setSelectedDomain] = useState<MasterDomainId>('MD04');
  const [validation, setValidation] = useState<BulkValidationResult | null>(null);
  const [demoBatches, setDemoBatches] = useState<ImportBatchRecord[]>([]);
  const [liveBatches, setLiveBatches] = useState<LiveBatchRow[]>([]);
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const inventory = useMemo(() => computeUniverseInventory(), []);
  const importableDomains = MASTER_DATA_DOMAINS.filter((d) => d.importable);

  const getHeaders = useCallback(() => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = auth.getAccessToken();
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }, [auth]);

  const loadLiveStudioData = useCallback(async () => {
    if (demo) {
      setLiveStats(null);
      setLiveBatches([]);
      setLiveError(null);
      return;
    }
    setBusy(true);
    setLiveError(null);
    try {
      const [ovRes, batchRes] = await Promise.all([
        fetch('/api/v1/admin/overview', { headers: getHeaders() }),
        fetch('/api/v1/admin/directory-import', { headers: getHeaders() }),
      ]);
      const ovJson = (await ovRes.json().catch(() => ({}))) as { ok?: boolean; stats?: LiveStats; error?: string; code?: string };
      const bJson = (await batchRes.json().catch(() => ({}))) as { ok?: boolean; batches?: LiveBatchRow[]; error?: string; code?: string };
      if (!ovRes.ok || !ovJson.ok) {
        setLiveError(`${ovJson.code || `HTTP_${ovRes.status}`}: ${ovJson.error || 'Không thể tải số liệu thực.'}`);
      } else {
        setLiveStats(ovJson.stats ?? null);
      }
      if (batchRes.ok && bJson.ok && Array.isArray(bJson.batches)) {
        setLiveBatches(bJson.batches);
      }
    } catch {
      setLiveError('Không thể kết nối máy chủ để tải dữ liệu Master Data Studio.');
    } finally {
      setBusy(false);
    }
  }, [demo, getHeaders]);

  useEffect(() => {
    void loadLiveStudioData();
  }, [loadLiveStudioData]);

  const handleDownloadTemplate = (domainId: MasterDomainId) => {
    const csv = generateMasterDataTemplateCsv(domainId);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bizbox-${domainId.toLowerCase()}-template.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(`Đã tải mẫu CSV an toàn cho ${domainId}.`, 'success');
  };

  const handleFile = async (file: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast('Tệp vượt giới hạn 5 MB.', 'warning');
      return;
    }
    setFileName(file.name);
    const lower = file.name.toLowerCase();
    let rows: Record<string, string>[] = [];

    try {
      if (lower.endsWith('.xlsx')) {
        const buf = new Uint8Array(await file.arrayBuffer());
        const wb = parseXlsxBytes(buf);
        const first = wb.sheets[0];
        rows = first ? first.records : [];
      } else if (lower.endsWith('.json')) {
        const text = await file.text();
        const parsed = JSON.parse(text);
        rows = Array.isArray(parsed) ? parsed : [];
      } else if (lower.endsWith('.tsv')) {
        const text = await file.text();
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length >= 2) {
          const headers = lines[0].split('\t').map((h) => h.trim());
          rows = lines.slice(1).map((line) => {
            const cells = line.split('\t');
            const obj: Record<string, string> = {};
            headers.forEach((h, i) => {
              if (h && h !== '__proto__' && h !== 'constructor' && h !== 'prototype') {
                obj[h] = (cells[i] || '').trim();
              }
            });
            return obj;
          });
        }
      } else {
        const text = await file.text();
        const table = parseCsv(text);
        rows = rowsToObjects(table).records;
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Không thể đọc tệp bảng tính.', 'warning');
      return;
    }

    const res = validateBulkImportRecords(selectedDomain, rows);
    setValidation(res);

    if (demo) {
      const batch: ImportBatchRecord = {
        id: `batch-${Date.now().toString(36)}`,
        domainId: selectedDomain,
        fileName: file.name,
        importedAt: new Date().toISOString().slice(0, 10),
        totalRows: res.totalRows,
        acceptedRows: res.validRows.length,
        rejectedRows: res.errors.length,
        status: 'pending_review',
        sourceNote: 'Cần người duyệt trước khi xuất bản.',
        aiAssisted: false,
      };
      setDemoBatches((prev) => [batch, ...prev]);
    }

    toast(`Đã kiểm tra khô ${res.totalRows} dòng: ${res.validRows.length} hợp lệ, ${res.errors.length} lỗi.`, 'info');
  };

  const handleLiveRollback = async (batchId: string) => {
    const res = await fetch('/api/v1/admin/directory-import', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ action: 'rollback', batchId, note: 'Master Data Studio V26.2 safe rollback' }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; deletedOrgsCount?: number };
    if (!res.ok || !data.ok) {
      toast(data.error || `Rollback thất bại (HTTP ${res.status}).`, 'warning');
      return;
    }
    toast(`Đã rollback lô an toàn (${data.deletedOrgsCount ?? 0} bản ghi nháp đã gỡ).`, 'success');
    void loadLiveStudioData();
  };

  const pendingCount = demo
    ? demoBatches.filter((b) => b.status === 'pending_review').length
    : liveBatches.filter((b) => b.status === 'PREVIEW').length;

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 V26.2 · Xưởng Dữ liệu Chuẩn</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-1">Quản trị Dữ liệu Chủ (MD01–MD40), Nhập hàng loạt & Nguồn gốc</h1>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'overview', label: 'Tổng quan', path: '/admin/data' },
            { id: 'import', label: 'Import / Templates', path: '/admin/data/import' },
            { id: 'quality', label: 'Chất lượng', path: '/admin/data/quality' },
            { id: 'sources', label: 'Nguồn & Media', path: '/admin/data/sources' },
            { id: 'review', label: `Chờ duyệt (${pendingCount})`, path: '/admin/data/review' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => navigate(t.path)}
              className={`h-8 px-3 rounded border font-semibold cursor-pointer ${
                initialTab === t.id ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#E4E7EC]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {!demo && liveError && (
        <div className="p-4 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] text-xs text-[#B42318] flex items-center justify-between gap-3">
          <span>{liveError}</span>
          <button type="button" onClick={() => void loadLiveStudioData()} className="h-8 px-3 bg-[#B42318] text-white rounded font-semibold cursor-pointer shrink-0">
            Thử lại
          </button>
        </div>
      )}

      {initialTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-[#667085]">Master Data Domains</p>
              <p className="text-2xl font-bold font-mono text-[#101828] mt-1">{MASTER_DATA_DOMAINS.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-[#667085]">Miền hỗ trợ Import</p>
              <p className="text-2xl font-bold font-mono text-[#155EEF] mt-1">{importableDomains.length}</p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-[#667085]">{demo ? 'Tài sản Media có truy nguồn' : 'Doanh nghiệp thực / mẫu (DB)'}</p>
              <p className="text-2xl font-bold font-mono text-[#101828] mt-1">
                {demo
                  ? MEDIA_PROVENANCE_REGISTRY.length
                  : liveStats
                  ? `${liveStats.organizationsReal} / ${liveStats.organizationsDemo}`
                  : '—'}
              </p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5">
              <p className="text-[#667085]">{demo ? 'Lô nhập phiên DEMO' : 'Lô nhập lưu trên DB'}</p>
              <p className="text-2xl font-bold font-mono text-[#155EEF] mt-1">
                {demo ? demoBatches.length : liveStats ? liveStats.importBatchesTotal : '—'}
              </p>
            </div>
          </div>
          {!demo && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="h-9 px-4 bg-[#101828] text-white rounded-md text-xs font-semibold cursor-pointer"
              >
                Mở Trung tâm Điều hành Quản trị (CRUD thực) →
              </button>
            </div>
          )}
        </div>
      )}

      {initialTab === 'import' && (
        <div className="space-y-5 text-xs">
          <V22PilotImportPanel />
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="font-semibold text-[#101828]">Chọn miền dữ liệu (MD01–MD40):</label>
                <select value={selectedDomain} onChange={(e) => setSelectedDomain(e.target.value as MasterDomainId)} className="h-9 px-3 border border-[#D0D5DD] rounded-md bg-white">
                  {importableDomains.map((d) => (
                    <option key={d.id} value={d.id}>{d.id} — {d.nameVi}</option>
                  ))}
                </select>
              </div>
              <button type="button" onClick={() => handleDownloadTemplate(selectedDomain)} className="h-9 px-3.5 border border-[#D0D5DD] rounded-md font-semibold inline-flex items-center gap-1.5 hover:border-[#155EEF] cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Tải mẫu CSV ({selectedDomain})
              </button>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".csv,.tsv,.xlsx,.json,text/csv,text/tab-separated-values,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0] ?? null);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full py-8 border-2 border-dashed border-[#D0D5DD] hover:border-[#155EEF] rounded-lg bg-[#F5F7FA] flex flex-col items-center gap-2 cursor-pointer"
            >
              <Upload className="w-5 h-5 text-[#155EEF]" />
              <span className="font-bold text-[#101828]">Tải tệp CSV, TSV, XLSX hoặc JSON (tối đa 5 MB, 500 dòng/lô)</span>
              <span className="text-[#667085]">Chạy Dry-run tự động: kiểm tra trường bắt buộc, trùng khóa, an toàn macro/XML và nguồn gốc dữ liệu.</span>
            </button>
          </div>

          {validation && (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-[#155EEF]" /> Kết quả Dry-run: {fileName}
              </h2>
              <p>Tổng dòng: <strong>{validation.totalRows}</strong> · Hợp lệ: <strong className="text-[#067647]">{validation.validRows.length}</strong> · Lỗi: <strong className="text-[#B42318]">{validation.errors.length}</strong></p>
              {validation.errors.length > 0 && (
                <ul className="space-y-1">
                  {validation.errors.slice(0, 10).map((err, i) => (
                    <li key={i} className="px-3 py-1.5 bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] rounded">
                      Dòng {err.rowIndex}: {err.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {initialTab === 'quality' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs overflow-x-auto">
          <h2 className="text-sm font-bold text-[#101828]">Báo cáo Chất lượng & Thiếu hụt theo Cấu trúc MD01–MD40</h2>
          <table className="w-full text-left min-w-[680px]">
            <thead className="border-b border-[#E4E7EC] text-[#667085]">
              <tr>
                <th className="py-2 pr-3">Miền</th>
                <th className="py-2 px-3 text-right">Mục tiêu</th>
                <th className="py-2 px-3 text-right">Cấu trúc sẵn có</th>
                <th className="py-2 px-3 text-right">Độ phủ</th>
                <th className="py-2 pl-3">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {inventory.rows.map((r) => (
                <tr key={r.domainLabel}>
                  <td className="py-2 pr-3 font-semibold text-[#101828]">{r.domainLabel}</td>
                  <td className="py-2 px-3 text-right font-mono">{r.target}</td>
                  <td className="py-2 px-3 text-right font-mono">{r.actual}</td>
                  <td className="py-2 px-3 text-right font-mono">{Math.min(100, Math.round((r.actual / Math.max(1, r.target)) * 100))}%</td>
                  <td className="py-2 pl-3 text-[#475467]">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {initialTab === 'sources' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs overflow-x-auto">
          <h2 className="text-sm font-bold text-[#101828]">Sổ đăng ký Media & Nguồn gốc Dữ liệu</h2>
          <table className="w-full text-left min-w-[760px]">
            <thead className="border-b border-[#E4E7EC] text-[#667085]">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 px-3">Tiêu đề</th>
                <th className="py-2 px-3">Loại nguồn</th>
                <th className="py-2 px-3">Chủ sở hữu</th>
                <th className="py-2 px-3">Giấy phép</th>
                <th className="py-2 pl-3">Giới hạn sử dụng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {MEDIA_PROVENANCE_REGISTRY.map((m) => (
                <tr key={m.id}>
                  <td className="py-2 pr-3 font-mono font-semibold text-[#155EEF]">{m.id}</td>
                  <td className="py-2 px-3 font-medium text-[#101828]">{m.title}</td>
                  <td className="py-2 px-3 font-mono">{m.sourceKind}</td>
                  <td className="py-2 px-3">{m.owner}</td>
                  <td className="py-2 px-3">{m.license}</td>
                  <td className="py-2 pl-3 text-[#475467]">{m.restrictions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {initialTab === 'review' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="p-3 bg-[#FFF4E5] border border-[#FDB022] rounded text-[#7A2E0E] flex items-center gap-2 flex-1">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Mọi hồ sơ nhập mới mặc định ở trạng thái riêng tư / chờ duyệt — tuyệt đối không tự động công khai hoặc gửi email liên hệ.</span>
            </div>
            {!demo && (
              <button type="button" onClick={() => void loadLiveStudioData()} className="h-9 px-3 border border-[#D0D5DD] rounded font-medium inline-flex items-center gap-1 cursor-pointer">
                <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                Làm mới
              </button>
            )}
          </div>

          {!demo ? (
            liveBatches.length === 0 ? (
              <p className="text-[#667085] py-4">Chưa có lô nhập nào trên Supabase. Tải tệp Master Data Pilot tại tab Import.</p>
            ) : (
              liveBatches.map((b) => (
                <div key={b.id} className="p-4 border border-[#E4E7EC] rounded flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-[#101828] font-mono">{b.batchCode} · {b.fileName}</p>
                    <p className="text-[#667085]">
                      {b.sourceType.toUpperCase()} · Tổng {b.totalRows} · Mới {b.newRows} · Chờ rà {b.reviewRows} · Đã nhập {b.importedRows} · Trạng thái: <strong>{b.status}</strong>
                    </p>
                  </div>
                  {b.status !== 'ROLLED_BACK' && (
                    <button
                      type="button"
                      onClick={() => void handleLiveRollback(b.id)}
                      className="h-8 px-3 border border-[#FECACA] text-[#B42318] rounded font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Rollback lô
                    </button>
                  )}
                </div>
              ))
            )
          ) : demoBatches.length === 0 ? (
            <p className="text-[#667085] py-4">Chưa có lô dữ liệu nào trong phiên này. Tải lên tại tab Import.</p>
          ) : (
            demoBatches.map((b) => (
              <div key={b.id} className="p-4 border border-[#E4E7EC] rounded flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-[#101828]">{b.domainId} · {b.fileName}</p>
                  <p className="text-[#667085]">{b.importedAt} · Hợp lệ {b.acceptedRows}/{b.totalRows} · Trạng thái: <strong>{b.status}</strong></p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDemoBatches((prev) => prev.map((x) => (x.id === b.id ? { ...x, status: 'approved' } : x)))}
                    className="h-8 px-3 bg-[#067647] text-white rounded font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Duyệt
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoBatches((prev) => prev.map((x) => (x.id === b.id ? { ...x, status: 'rolled_back' } : x)))}
                    className="h-8 px-3 border border-[#FECACA] text-[#B42318] rounded font-semibold cursor-pointer"
                  >
                    Rollback
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

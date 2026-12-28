import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { downloadXlsxWorkbook, parseSpreadsheetWorkbook } from '../lib/importExport';
import {
  PILOT_23_FIELDS,
  type V22ClaimRequest,
  type V22ImportBatch,
  type V22ImportSourceType,
  type V22OrganizationRecord,
} from '../lib/v22DirectoryTypes';
import { buildSyntheticPilot20TestFixture } from '../lib/v22DirectoryEngine';

function makeAuthHeaders(token: string | null): Record<string, string> {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

const PERSISTENCE_BADGE: Record<string, { label: string; cls: string }> = {
  supabase_rest: {
    label: 'DB thật (Supabase Atomic RPC)',
    cls: 'bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]',
  },
  in_memory_demo_sandbox: {
    label: 'Bộ nhớ thử nghiệm (không lưu bền vững)',
    cls: 'bg-[#FFF4E5] text-[#B54708] border-[#FDB022]',
  },
  unconfigured_fail_closed: {
    label: 'Chưa cấu hình DB (Fail-Closed 503)',
    cls: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  },
};

export function V22PilotImportPanel() {
  const { toast } = useApp();
  const { session } = useAuth();
  const accessToken = session?.accessToken ?? null;

  const [persistence, setPersistence] = useState<string>('');
  const [sourceType, setSourceType] = useState<V22ImportSourceType>('xlsx');
  const [fileName, setFileName] = useState('');
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [rawSheets, setRawSheets] = useState<Record<string, { headers: string[]; records: Record<string, string>[] }>>({});
  const [qcRecords, setQcRecords] = useState<Record<string, string>[]>([]);
  const [previewBatch, setPreviewBatch] = useState<V22ImportBatch | null>(null);
  const [rightsAttested, setRightsAttested] = useState(false);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Array<Omit<V22ImportBatch, 'rows'> & { rowCount?: number }>>([]);
  const [privateOrgs, setPrivateOrgs] = useState<V22OrganizationRecord[]>([]);
  const [claims, setClaims] = useState<V22ClaimRequest[]>([]);
  const [subTab, setSubTab] = useState<'wizard' | 'batches' | 'private' | 'claims'>('wizard');
  const [statusError, setStatusError] = useState<string | null>(null);

  const loadAdminState = async () => {
    setStatusError(null);
    try {
      const headers = makeAuthHeaders(accessToken);
      const [bRes, oRes, cRes] = await Promise.all([
        fetch('/api/v1/admin/directory-import', { headers }),
        fetch('/api/v1/directory?view=admin-private', { headers }),
        fetch('/api/v1/directory/claims', { headers }),
      ]);
      const errors: string[] = [];

      if (bRes.ok) {
        const d = await bRes.json();
        setPersistence(String(d.persistence || ''));
        setHistory(Array.isArray(d.batches) ? d.batches : []);
      } else {
        const errBody = await bRes.json().catch(() => ({}));
        errors.push(
          bRes.status === 401 || bRes.status === 403
            ? 'Cần quyền Platform Admin hoặc Data Steward để xem lô nhập và hồ sơ riêng tư.'
            : String(errBody.error || `Import API lỗi HTTP ${bRes.status}.`)
        );
      }
      if (oRes.ok) {
        const d = await oRes.json();
        if (d.persistence) setPersistence(String(d.persistence));
        setPrivateOrgs(Array.isArray(d.orgs) ? d.orgs : []);
      } else if (oRes.status !== 401 && oRes.status !== 403) {
        const errBody = await oRes.json().catch(() => ({}));
        errors.push(String(errBody.error || `Directory API lỗi HTTP ${oRes.status}.`));
      }
      if (cRes.ok) {
        const d = await cRes.json();
        setClaims(Array.isArray(d.claims) ? d.claims : []);
      }
      if (errors.length > 0) setStatusError(errors[0]);
    } catch {
      setStatusError('Không thể kết nối API quản trị V22.1.');
    }
  };

  useEffect(() => {
    void loadAdminState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const reloadBatchById = async (batchId: string) => {
    setBusy(true);
    setStatusError(null);
    try {
      const resp = await fetch(`/api/v1/admin/directory-import?batchId=${encodeURIComponent(batchId)}`, {
        headers: makeAuthHeaders(accessToken),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `Không tải được batch HTTP ${resp.status}.`);
      if (data.persistence) setPersistence(String(data.persistence));
      setPreviewBatch(data.batch);
      setSubTab('wizard');
      toast(`Đã tải lại lô ${data.batch.batchCode} từ persistence backend.`, 'info');
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Lỗi tải lại lô preview.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadRealXlsxTemplate = () => {
    const sample = buildSyntheticPilot20TestFixture().slice(0, 2);
    const rows = sample.map((rec) => PILOT_23_FIELDS.map((f) => rec[f] || ''));
    downloadXlsxWorkbook('bizbox-v22-pilot-23-fields-template', [
      {
        name: '01_Doanh nghiệp',
        headers: [...PILOT_23_FIELDS],
        rows,
      },
      {
        name: '02_Quy trình QC',
        headers: ['step', 'requirement', 'status', 'note'],
        rows: [
          ['QC-01', 'Kiểm tra đủ 23 trường dữ liệu (synthetic_test_only mẫu)', 'PASS', 'Không gán nhãn BNI'],
          ['QC-02', 'MST và SĐT giữ dạng chuỗi TEXT (bảo toàn số 0 đầu)', 'PASS', ''],
          ['QC-03', 'Nhập ở trạng thái SOURCE_CHECKED / UNCLAIMED / DRAFT_PRIVATE', 'PASS', 'Không tự xuất bản'],
          ['QC-04', 'Không nhập logo/ảnh bản quyền hoặc PII trái phép', 'PENDING', 'Chờ admin xác nhận'],
        ],
      },
    ]);
    toast('Đã xuất tệp Excel (.xlsx thật, 2 sheet) mẫu 23 trường.', 'success');
  };

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setStatusError('Tệp vượt quá giới hạn an toàn 5 MB.');
      return;
    }
    setBusy(true);
    setStatusError(null);
    setPreviewBatch(null);
    setRightsAttested(false);
    try {
      const wb = await parseSpreadsheetWorkbook(file);
      const map: Record<string, { headers: string[]; records: Record<string, string>[] }> = {};
      for (const s of wb.sheets) {
        map[s.name] = { headers: s.headers, records: s.records };
      }
      setFileName(file.name);
      setSheetNames(wb.sheetNames);
      setRawSheets(map);
      const bizSheet =
        wb.sheets.find((s) => /01_doanh|doanh nghiệp|companies/i.test(s.name)) || wb.sheets[0];
      const qcSheet = wb.sheets.find((s) => /02_quy|qc/i.test(s.name));
      setSelectedSheet(bizSheet?.name || '');
      setQcRecords(qcSheet ? qcSheet.records : []);
      if (file.name.toLowerCase().endsWith('.xlsx')) setSourceType('xlsx');
      else if (file.name.toLowerCase().endsWith('.csv')) setSourceType('csv');
      else if (file.name.toLowerCase().endsWith('.tsv')) setSourceType('tsv');
      toast(
        `Đã đọc ${wb.sheets.length} sheet (${bizSheet?.records.length || 0} dòng dữ liệu)${wb.macroIgnored ? ' — đã bỏ qua macro.' : '.'}`,
        'info'
      );
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Không đọc được tệp bảng tính.');
    } finally {
      setBusy(false);
    }
  };

  const runPreview = async () => {
    const active = rawSheets[selectedSheet];
    if (!active || active.records.length === 0) {
      toast('Vui lòng tải tệp hợp lệ hoặc nạp mẫu kiểm thử trước.', 'warning');
      return;
    }
    setBusy(true);
    setStatusError(null);
    try {
      const resp = await fetch('/api/v1/admin/directory-import', {
        method: 'POST',
        headers: makeAuthHeaders(accessToken),
        body: JSON.stringify({
          action: 'preview',
          fileName: fileName || 'pilot-import.xlsx',
          sourceType,
          sheetName: selectedSheet,
          records: active.records,
          qcRecords,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || data.ok === false) throw new Error(data.error || 'Preview thất bại.');
      if (data.persistence) setPersistence(String(data.persistence));
      setPreviewBatch(data.batch);
      toast(`Dry-run xong: ${data.batch.newRows} mới, ${data.batch.reviewRows} cần rà soát, ${data.batch.rejectedRows} lỗi.`, 'info');
      await loadAdminState();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Lỗi preview backend.');
    } finally {
      setBusy(false);
    }
  };

  const loadSyntheticDemoTest = () => {
    const fixture = buildSyntheticPilot20TestFixture();
    setFileName('synthetic_test_only_20_rows.xlsx');
    setSourceType('xlsx');
    setSheetNames(['01_Doanh nghiệp', '02_Quy trình QC']);
    setSelectedSheet('01_Doanh nghiệp');
    setRawSheets({
      '01_Doanh nghiệp': { headers: [...PILOT_23_FIELDS], records: fixture },
    });
    setQcRecords([
      { step: 'QC-01', requirement: '20 dòng fixture tổng hợp (synthetic_test_only)', status: 'PASS' },
      { step: 'QC-02', requirement: '8 có MST, 12 MST NULL, 2 email NULL, giữ số 0 đầu', status: 'PASS' },
      { step: 'QC-03', requirement: 'Mặc định SOURCE_CHECKED / UNCLAIMED / DRAFT_PRIVATE', status: 'PASS' },
    ]);
    setPreviewBatch(null);
    toast('Đã nạp fixture kiểm thử tổng hợp (KHÔNG phải dữ liệu thật của Mr. Dot).', 'info');
  };

  const handleResolveConflict = async (rowNumber: number, decision: 'skip' | 'create_separate' | 'reject') => {
    if (!previewBatch) return;
    setBusy(true);
    setStatusError(null);
    try {
      const resp = await fetch('/api/v1/admin/directory-import', {
        method: 'POST',
        headers: makeAuthHeaders(accessToken),
        body: JSON.stringify({
          action: 'resolve',
          batchId: previewBatch.id,
          rowNumber,
          decision,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || data.ok === false) throw new Error(data.error || 'Không cập nhật được quyết định.');
      await reloadBatchById(previewBatch.id);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Lỗi xử lý xung đột.');
    } finally {
      setBusy(false);
    }
  };

  const commitBatch = async () => {
    if (!previewBatch || !rightsAttested) return;
    setBusy(true);
    setStatusError(null);
    try {
      const resp = await fetch('/api/v1/admin/directory-import', {
        method: 'POST',
        headers: makeAuthHeaders(accessToken),
        body: JSON.stringify({
          action: 'commit',
          batchId: previewBatch.id,
          rightsAttested: true,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || data.ok === false) throw new Error(data.error || 'Commit thất bại.');
      if (data.batch) setPreviewBatch(data.batch);
      toast(
        `Commit hoàn tất: thêm ${data.insertedCount}, cập nhật ${data.updatedCount}, bỏ qua trùng ${data.skippedDuplicateCount}, giữ rà soát ${data.reviewHeldCount}.`,
        'success'
      );
      await loadAdminState();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Lỗi commit.');
    } finally {
      setBusy(false);
    }
  };

  const handleRollbackBatch = async (batchId: string, batchCode: string) => {
    setBusy(true);
    setStatusError(null);
    try {
      const resp = await fetch('/api/v1/admin/directory-import', {
        method: 'POST',
        headers: makeAuthHeaders(accessToken),
        body: JSON.stringify({
          action: 'rollback',
          batchId,
          note: `Admin rollback from Data Studio UI (${batchCode})`,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || data.ok === false) throw new Error(data.error || 'Rollback thất bại.');
      toast(
        `Đã rollback lô ${batchCode}: xóa ${data.deletedOrgsCount} bản ghi draft chưa claim, bảo vệ ${data.protectedOrgsCount} bản ghi đã xác nhận.`,
        'success'
      );
      if (previewBatch?.id === batchId) {
        setPreviewBatch({ ...previewBatch, status: 'ROLLED_BACK' });
      }
      await loadAdminState();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Lỗi rollback.');
    } finally {
      setBusy(false);
    }
  };

  const decideClaim = async (
    claimId: string,
    decision: 'APPROVED' | 'REJECTED' | 'DISPUTED' | 'NEEDS_INFORMATION' | 'REVOKED'
  ) => {
    setBusy(true);
    setStatusError(null);
    try {
      const resp = await fetch('/api/v1/directory/claims', {
        method: 'POST',
        headers: makeAuthHeaders(accessToken),
        body: JSON.stringify({ action: 'decision', claimId, decision }),
      });
      const data = await resp.json();
      if (!resp.ok || data.ok === false) throw new Error(data.error || 'Không duyệt được claim.');
      toast(`Đã cập nhật trạng thái claim → ${decision}.`, 'success');
      await loadAdminState();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Lỗi duyệt claim.');
    } finally {
      setBusy(false);
    }
  };

  const adminPublishOrg = async (orgId: string, directoryStatus: 'PUBLISHED' | 'HIDDEN') => {
    setBusy(true);
    setStatusError(null);
    try {
      const resp = await fetch('/api/v1/directory/claims', {
        method: 'PATCH',
        headers: makeAuthHeaders(accessToken),
        body: JSON.stringify({ orgId, directoryStatus }),
      });
      const data = await resp.json();
      if (!resp.ok || data.ok === false) throw new Error(data.error || 'Không đổi được trạng thái xuất bản.');
      toast(`Đã chuyển trạng thái gian hàng → ${directoryStatus}.`, 'success');
      await loadAdminState();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Lỗi xuất bản gian hàng.');
    } finally {
      setBusy(false);
    }
  };

  const badge = PERSISTENCE_BADGE[persistence] || null;

  return (
    <section className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E7EC] pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold text-[#155EEF] uppercase tracking-wide">
              BIZBOX V22.1 · Admin Data Studio 2.0
            </p>
            {badge && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium border rounded ${badge.cls}`}>
                <Database className="w-3 h-3" /> {badge.label}
              </span>
            )}
          </div>
          <h2 className="text-base font-bold text-[#101828] mt-1">
            Import Danh bạ 23 trường (XLSX thật / CSV / Google Sheet export / VinaSheet)
          </h2>
          <p className="text-[#475467] mt-0.5">
            Mặc định nhập ở trạng thái <strong>SOURCE_CHECKED / UNCLAIMED / DRAFT_PRIVATE</strong>. Không gán BNI, không tự xuất bản, không lưu logo bản quyền.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'wizard', label: 'Import Wizard' },
            { id: 'batches', label: `Lịch sử lô (${history.length})` },
            { id: 'private', label: `Hồ sơ Private (${privateOrgs.length})` },
            { id: 'claims', label: `Duyệt Claim (${claims.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`h-8 px-3 rounded border font-semibold cursor-pointer ${
                subTab === t.id ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#D0D5DD]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {statusError && (
        <div className="p-3 bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] rounded flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{statusError}</span>
        </div>
      )}

      {subTab === 'wizard' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F9FAFB] border border-[#E4E7EC] rounded-md p-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="font-semibold text-[#344054]">Nguồn:</label>
              <select
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value as V22ImportSourceType)}
                className="h-8 px-2.5 border border-[#D0D5DD] rounded bg-white"
              >
                <option value="xlsx">Excel thật (.xlsx)</option>
                <option value="google_sheet_export">Google Sheet (export .xlsx / .csv)</option>
                <option value="csv">CSV UTF-8 (.csv)</option>
                <option value="vinasheet_xlsx">VinaSheet (.xlsx cùng contract)</option>
                <option value="vinasheet_csv">VinaSheet (.csv cùng contract)</option>
              </select>
              <span className="text-[11px] text-[#667085]">
                (VinaSheet API trực tiếp chỉ bật khi xác minh endpoint &amp; quyền)
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadRealXlsxTemplate}
                className="h-8 px-3 border border-[#D0D5DD] rounded bg-white font-semibold inline-flex items-center gap-1.5 hover:border-[#155EEF] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Tải mẫu .xlsx (2 sheet)
              </button>
              <button
                type="button"
                onClick={loadSyntheticDemoTest}
                className="h-8 px-3 border border-[#D0D5DD] rounded bg-white font-semibold text-[#344054] hover:border-[#155EEF] cursor-pointer"
              >
                Nạp 20 dòng synthetic_test_only
              </button>
            </div>
          </div>

          <label className="w-full py-6 border-2 border-dashed border-[#D0D5DD] hover:border-[#155EEF] rounded-lg bg-[#F5F7FA] flex flex-col items-center gap-1.5 cursor-pointer">
            <Upload className="w-5 h-5 text-[#155EEF]" />
            <span className="font-bold text-[#101828]">
              {fileName || 'Chọn tệp .xlsx (ECMA-376), .csv (UTF-8), .tsv hoặc .json'}
            </span>
            <span className="text-[#667085]">
              Tự đọc 01_Doanh nghiệp &amp; 02_Quy trình QC · Bảo toàn số 0 đầu SĐT/MST · Chặn macro &amp; formula injection
            </span>
            <input
              type="file"
              accept=".xlsx,.csv,.tsv,.json"
              className="sr-only"
              onChange={(e) => {
                void handleFileUpload(e.target.files?.[0] ?? null);
                e.target.value = '';
              }}
            />
          </label>

          {sheetNames.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#344054]">Sheet dữ liệu:</span>
                <select
                  value={selectedSheet}
                  onChange={(e) => setSelectedSheet(e.target.value)}
                  className="h-8 px-2.5 border border-[#D0D5DD] rounded bg-white"
                >
                  {sheetNames.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <span className="text-[#667085]">
                  ({rawSheets[selectedSheet]?.records.length || 0} dòng)
                </span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={runPreview}
                className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded-md hover:bg-[#1047B8] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Chạy Dry-Run Preview &amp; Dedupe
              </button>
            </div>
          )}

          {previewBatch && (
            <div className="space-y-3 border border-[#E4E7EC] rounded-lg p-4 bg-[#F9FAFB]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-[#101828]">
                  Mã lô: <span className="font-mono text-[#155EEF]">{previewBatch.batchCode}</span> · Trạng thái: {previewBatch.status}
                </h3>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => reloadBatchById(previewBatch.id)}
                    className="text-[#475467] font-semibold inline-flex items-center gap-1 hover:text-[#101828] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Tải lại từ DB
                  </button>
                  <a
                    href={`/api/v1/admin/directory-import?batchId=${encodeURIComponent(previewBatch.id)}&format=errors.csv`}
                    className="text-[#155EEF] font-semibold inline-flex items-center gap-1 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" /> Xuất lỗi CSV
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
                {[
                  { label: 'Tổng dòng', val: previewBatch.totalRows, cls: 'text-[#101828]' },
                  { label: 'NEW', val: previewBatch.newRows, cls: 'text-[#067647]' },
                  { label: 'UNCHANGED', val: previewBatch.unchangedRows, cls: 'text-[#475467]' },
                  { label: 'UPDATE_META', val: previewBatch.updateMetadataRows, cls: 'text-[#155EEF]' },
                  { label: 'REVIEW', val: previewBatch.reviewRows, cls: 'text-[#B54708]' },
                  { label: 'REJECTED', val: previewBatch.rejectedRows, cls: 'text-[#B42318]' },
                ].map((s) => (
                  <div key={s.label} className="bg-white border border-[#E4E7EC] rounded p-2">
                    <p className="text-[11px] text-[#667085]">{s.label}</p>
                    <p className={`text-lg font-bold font-mono ${s.cls}`}>{s.val}</p>
                  </div>
                ))}
              </div>

              {previewBatch.qcChecklist && previewBatch.qcChecklist.length > 0 && (
                <div className="bg-white border border-[#E4E7EC] rounded p-3 space-y-1">
                  <p className="font-semibold text-[#101828]">Checklist từ tab 02_Quy trình QC ({previewBatch.qcChecklist.length} mục)</p>
                  <ul className="space-y-0.5 text-[#475467]">
                    {previewBatch.qcChecklist.map((qc, i) => (
                      <li key={i} className="flex items-center justify-between gap-2">
                        <span><strong className="font-mono">{qc.step}</strong> · {qc.requirement}</span>
                        <span className="font-semibold text-[#101828]">{qc.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="overflow-x-auto bg-white border border-[#E4E7EC] rounded">
                <table className="w-full text-left min-w-[780px]">
                  <thead className="border-b border-[#E4E7EC] text-[#667085] bg-[#F9FAFB]">
                    <tr>
                      <th className="py-2 px-2">Dòng</th>
                      <th className="py-2 px-2">bizbox_id</th>
                      <th className="py-2 px-2">Doanh nghiệp</th>
                      <th className="py-2 px-2">MST</th>
                      <th className="py-2 px-2">SĐT (TEXT)</th>
                      <th className="py-2 px-2">Trạng thái</th>
                      <th className="py-2 px-2">Xử lý / Ghi chú</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {previewBatch.rows.slice(0, 25).map((r) => (
                      <tr key={r.rowNumber}>
                        <td className="py-2 px-2 font-mono">{r.rowNumber}</td>
                        <td className="py-2 px-2 font-mono">{r.externalId || '—'}</td>
                        <td className="py-2 px-2 font-medium text-[#101828]">{r.normalized.company_name}</td>
                        <td className="py-2 px-2 font-mono">{r.normalized.tax_id ?? 'NULL'}</td>
                        <td className="py-2 px-2 font-mono">{r.normalized.business_phone ?? 'NULL'}</td>
                        <td className="py-2 px-2 font-semibold">{r.rowStatus}</td>
                        <td className="py-2 px-2">
                          {r.rowStatus === 'REVIEW' && !r.resolvedDecision ? (
                            <div className="flex flex-wrap gap-1">
                              <button type="button" onClick={() => handleResolveConflict(r.rowNumber, 'skip')} className="px-2 py-0.5 border border-[#D0D5DD] rounded bg-white cursor-pointer">Bỏ qua</button>
                              <button type="button" onClick={() => handleResolveConflict(r.rowNumber, 'create_separate')} className="px-2 py-0.5 border border-[#155EEF] text-[#155EEF] rounded bg-white cursor-pointer">Tạo tách</button>
                            </div>
                          ) : r.errors.length > 0 ? (
                            <span className="text-[#B54708]">{r.errors[0].message}</span>
                          ) : (
                            <span className="text-[#067647]">{r.resolvedDecision || 'Hợp lệ'}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {previewBatch.status === 'PREVIEW' && (
                <div className="space-y-3 pt-2 border-t border-[#E4E7EC]">
                  <label className="flex items-start gap-2 cursor-pointer text-[#344054]">
                    <input
                      type="checkbox"
                      checked={rightsAttested}
                      onChange={(e) => setRightsAttested(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      Tôi xác nhận lô dữ liệu này không chứa logo/ảnh/catalog bản quyền, danh bạ BNI, dữ liệu cá nhân trái phép hoặc SĐT/email phỏng đoán. Tất cả bản ghi sẽ lưu dạng <strong>DRAFT_PRIVATE / UNCLAIMED</strong>.
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={!rightsAttested || busy}
                    onClick={commitBatch}
                    className="h-9 px-4 bg-[#067647] text-white font-semibold rounded-md disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Xác nhận Import (Atomic DB Transaction)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subTab === 'batches' && (
        <div className="overflow-x-auto">
          <div className="flex justify-end mb-2">
            <button type="button" onClick={loadAdminState} className="h-8 px-3 border border-[#D0D5DD] rounded inline-flex items-center gap-1 cursor-pointer">
              <RefreshCw className="w-3.5 h-3.5" /> Làm mới
            </button>
          </div>
          {history.length === 0 ? (
            <p className="text-[#667085] py-4">Chưa có lô import nào được lưu.</p>
          ) : (
            <table className="w-full text-left min-w-[740px]">
              <thead className="border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  <th className="py-2 pr-2">Batch</th>
                  <th className="py-2 px-2">File</th>
                  <th className="py-2 px-2">Tổng</th>
                  <th className="py-2 px-2">Đã nhập</th>
                  <th className="py-2 px-2">Trạng thái</th>
                  <th className="py-2 px-2">Thời gian</th>
                  <th className="py-2 pl-2">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {history.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2 pr-2 font-mono font-semibold text-[#155EEF]">{b.batchCode}</td>
                    <td className="py-2 px-2">{b.fileName}</td>
                    <td className="py-2 px-2 font-mono">{b.totalRows}</td>
                    <td className="py-2 px-2 font-mono">{b.importedRows}</td>
                    <td className="py-2 px-2 font-semibold">{b.status}</td>
                    <td className="py-2 px-2 text-[#667085]">{b.createdAt.slice(0, 19).replace('T', ' ')}</td>
                    <td className="py-2 pl-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => reloadBatchById(b.id)}
                        className="px-2 py-0.5 border border-[#D0D5DD] rounded bg-white hover:border-[#155EEF] cursor-pointer"
                      >
                        Mở
                      </button>
                      {(b.status === 'COMMITTED' || b.status === 'PARTIAL') && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleRollbackBatch(b.id, b.batchCode)}
                          className="px-2 py-0.5 border border-[#FECDCA] text-[#B42318] rounded bg-[#FEF3F2] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Rollback lô
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {subTab === 'private' && (
        <div className="space-y-3 overflow-x-auto">
          <p className="text-[#475467] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#B54708]" /> Chỉ Admin/Steward thấy hồ sơ <strong>SOURCE_CHECKED_PRIVATE / UNCLAIMED / DRAFT_PRIVATE</strong>. Không xuất hiện trên public search, sitemap hay bản đồ.
          </p>
          {privateOrgs.length === 0 ? (
            <p className="text-[#667085] py-4">Chưa có hồ sơ private nào được nạp.</p>
          ) : (
            <table className="w-full text-left min-w-[780px]">
              <thead className="border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  <th className="py-2 pr-2">ID</th>
                  <th className="py-2 px-2">Doanh nghiệp</th>
                  <th className="py-2 px-2">Phân loại</th>
                  <th className="py-2 px-2">Kiểm tra</th>
                  <th className="py-2 px-2">Claim</th>
                  <th className="py-2 px-2">Xuất bản</th>
                  <th className="py-2 pl-2">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {privateOrgs.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2 pr-2 font-mono">{o.externalId || o.id.slice(0, 8)}</td>
                    <td className="py-2 px-2 font-medium text-[#101828]">{o.tradingName}</td>
                    <td className="py-2 px-2 font-mono">{o.dataClassification}</td>
                    <td className="py-2 px-2">{o.dataCheckStatus}</td>
                    <td className="py-2 px-2">{o.claimStatus}</td>
                    <td className="py-2 px-2 font-semibold">{o.directoryStatus}</td>
                    <td className="py-2 pl-2">
                      {o.claimStatus === 'CLAIMED' ? (
                        <button
                          type="button"
                          onClick={() => adminPublishOrg(o.id, o.directoryStatus === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED')}
                          className="px-2 py-1 border border-[#155EEF] text-[#155EEF] rounded cursor-pointer"
                        >
                          {o.directoryStatus === 'PUBLISHED' ? 'Ẩn gian hàng' : 'Duyệt xuất bản'}
                        </button>
                      ) : (
                        <span className="text-[#667085]">Chờ claim</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {subTab === 'claims' && (
        <div className="space-y-2 overflow-x-auto">
          {claims.length === 0 ? (
            <p className="text-[#667085] py-4">Chưa có yêu cầu nhận quyền quản lý doanh nghiệp nào.</p>
          ) : (
            <table className="w-full text-left min-w-[780px]">
              <thead className="border-b border-[#E4E7EC] text-[#667085]">
                <tr>
                  <th className="py-2 pr-2">Doanh nghiệp</th>
                  <th className="py-2 px-2">Email công việc</th>
                  <th className="py-2 px-2">Phương thức</th>
                  <th className="py-2 px-2">Trạng thái</th>
                  <th className="py-2 pl-2">Duyệt / Kiểm soát</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {claims.map((cl) => (
                  <tr key={cl.id}>
                    <td className="py-2 pr-2 font-medium text-[#101828]">{cl.requestedCompanyName}</td>
                    <td className="py-2 px-2 font-mono">{cl.workEmail} {cl.isFreeEmailDomain && <span className="text-[#B54708]">(miễn phí)</span>}</td>
                    <td className="py-2 px-2">{cl.claimMethod}</td>
                    <td className="py-2 px-2 font-semibold">{cl.status}</td>
                    <td className="py-2 pl-2 flex flex-wrap gap-1">
                      <button type="button" onClick={() => decideClaim(cl.id, 'APPROVED')} className="px-2 py-1 border border-[#067647] text-[#067647] rounded inline-flex items-center gap-1 cursor-pointer">
                        <ShieldCheck className="w-3 h-3" /> Duyệt
                      </button>
                      <button type="button" onClick={() => decideClaim(cl.id, 'NEEDS_INFORMATION')} className="px-2 py-1 border border-[#D0D5DD] text-[#475467] rounded cursor-pointer">
                        Bổ sung
                      </button>
                      <button type="button" onClick={() => decideClaim(cl.id, 'DISPUTED')} className="px-2 py-1 border border-[#FDB022] text-[#B54708] rounded cursor-pointer">
                        Tranh chấp
                      </button>
                      <button type="button" onClick={() => decideClaim(cl.id, 'REJECTED')} className="px-2 py-1 border border-[#B42318] text-[#B42318] rounded cursor-pointer">
                        Từ chối
                      </button>
                      {cl.status === 'APPROVED' && (
                        <button type="button" onClick={() => decideClaim(cl.id, 'REVOKED')} className="px-2 py-1 border border-[#B42318] bg-[#FEF3F2] text-[#B42318] rounded cursor-pointer">
                          Thu hồi
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}

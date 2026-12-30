import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  RefreshCw,
  Scale,
  Server,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BIZBOX_DB_COMPAT_VERSION,
  BIZBOX_MIGRATIONS_COUNT,
  BIZBOX_RELEASE_LABEL,
  BIZBOX_UI_RELEASE_LABEL,
} from '../lib/releaseInfo';

interface PricingDriftItem {
  offerId: string;
  issue: string;
  serverValue?: number;
  seedValue?: number;
}

interface PricingParityPayload {
  engineVersion: string;
  mode: string;
  sourceOfTruth: string;
  totalSeedOffers: number;
  totalServerOffers: number;
  driftCount: number;
  inSync: boolean;
  drifts: PricingDriftItem[];
}

interface DbProbeInfo {
  status: string;
  latencyMs: number | null;
  probeMethod: string;
  checks: {
    selectOne: boolean;
    v14Organizations: boolean;
    v22PublicDirectory: boolean;
    v22ImportBatches: boolean;
    v22_1SearchRpc: boolean;
  };
  errorCode: string | null;
  checkedAt: string;
}

interface ReadinessPayload {
  status?: string;
  readyForProduction?: boolean;
  version: string;
  coreVersion?: string;
  releaseLabel?: string;
  commitSha?: string | null;
  migrationsCount?: number;
  mode: string;
  envValid: boolean;
  allowDemoFallback: boolean;
  databaseConfigured: boolean;
  databaseConnected?: boolean;
  schemaReady?: boolean;
  authSigningConfigured: boolean;
  dbProbe?: DbProbeInfo;
  missingRequired: string[];
  warnings: string[];
  blockers?: string[];
  durability: string;
  pricingParity: PricingParityPayload;
  featureFlags: Record<string, boolean>;
  timestamp: string;
}

export function ReadinessConsoleView() {
  const { navigate } = useApp();
  const [readiness, setReadiness] = useState<ReadinessPayload | null>(null);
  const [httpStatus, setHttpStatus] = useState<number | null>(null);
  const [parity, setParity] = useState<PricingParityPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async (fresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const readinessUrl = fresh ? '/api/v1/readiness?fresh=1' : '/api/v1/readiness';
      const [rResp, pResp] = await Promise.all([
        fetch(readinessUrl, { cache: 'no-store' }),
        fetch('/api/v1/pricing/parity', { cache: 'no-store' }),
      ]);
      setHttpStatus(rResp.status);
      // Accept both HTTP 200 and HTTP 503 structured readiness diagnostics without hiding blockers
      const rJson = await rResp.json().catch(() => null);
      if (rJson && typeof rJson === 'object' && 'mode' in rJson) {
        setReadiness(rJson as ReadinessPayload);
      } else {
        throw new Error(`Không thể đọc phản hồi kiểm tra sẵn sàng (HTTP ${rResp.status}).`);
      }
      if (pResp.ok) {
        const pJson = await pResp.json().catch(() => null);
        if (pJson) setParity(pJson as PricingParityPayload);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData(false);
  }, []);

  const blockers = [...new Set(readiness?.blockers ?? [])];
  const flagEntries = readiness ? Object.entries(readiness.featureFlags) : [];
  const enabledFlagCount = flagEntries.filter(([, v]) => v).length;
  const dbConnected = readiness?.databaseConnected === true;
  const schemaReady = readiness?.schemaReady === true;

  const schemaRows = readiness?.dbProbe
    ? [
        { label: 'Truy vấn kiểm tra kết nối (SELECT 1)', ok: readiness.dbProbe.checks.selectOne },
        { label: 'Bảng tổ chức nền tảng (v14_organizations)', ok: readiness.dbProbe.checks.v14Organizations },
        { label: 'Danh bạ công khai (v22_public_business_directory)', ok: readiness.dbProbe.checks.v22PublicDirectory },
        { label: 'Lô nhập dữ liệu (v22_import_batches)', ok: readiness.dbProbe.checks.v22ImportBatches },
        { label: 'Hàm tìm kiếm công khai (v22_1_search_public_directory)', ok: readiness.dbProbe.checks.v22_1SearchRpc },
      ]
    : [];

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">
            BIZBOX 360 {BIZBOX_UI_RELEASE_LABEL} · Tương thích DB/RPC {BIZBOX_DB_COMPAT_VERSION} ({BIZBOX_RELEASE_LABEL}) · Kiểm tra sẵn sàng vận hành
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">
            Kiểm tra môi trường, kết nối PostgreSQL thật và đối soát giá gốc
          </h1>
          <p className="text-sm text-[#475467]">
            Phân biệt rõ trạng thái đã cấu hình biến môi trường, kết nối truy vấn thật tới cơ sở dữ liệu và độ đầy đủ cấu trúc bảng/hàm — không bao giờ lộ khóa bí mật.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadData(true)}
            className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Kiểm tra lại trực tiếp
          </button>
          <button
            type="button"
            onClick={() => navigate('/integration-control')}
            className="h-9 px-3.5 border border-[#155EEF] text-[#155EEF] rounded-md text-xs font-semibold hover:bg-[#EFF8FF] cursor-pointer"
          >
            Kiểm soát tích hợp
          </button>
          <button
            type="button"
            onClick={() => navigate('/super-id')}
            className="h-9 px-3.5 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] cursor-pointer"
          >
            Định danh hợp nhất
          </button>
        </div>
      </header>

      {error && (
        <div className="p-4 bg-[#FEF3F2] border border-[#FECDCA] rounded-lg text-xs text-[#B42318]">
          {error}
        </div>
      )}

      {readiness && (
        <>
          <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#667085]">
                <span>Chế độ & Phiên bản</span>
                <Server className="w-4 h-4 text-[#155EEF]" />
              </div>
              <p className="text-lg font-bold font-mono text-[#101828]">{readiness.mode}</p>
              <p className="text-[11px] text-[#475467]">
                Phiên bản: <span className="font-mono font-semibold">{readiness.version}</span>
                {httpStatus !== null && ` · HTTP ${httpStatus}`}
              </p>
              <p className="text-[11px] text-[#667085] font-mono truncate">
                Commit: {readiness.commitSha ? readiness.commitSha.slice(0, 12) : 'Chưa cung cấp'}
              </p>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#667085]">
                <span>Kết nối cơ sở dữ liệu thật</span>
                {dbConnected ? (
                  <CheckCircle2 className="w-4 h-4 text-[#067647]" />
                ) : (
                  <XCircle className="w-4 h-4 text-[#B42318]" />
                )}
              </div>
              <p className="text-lg font-bold text-[#101828]">
                {dbConnected ? 'Đã kết nối thật' : 'Chưa kết nối'}
              </p>
              <p className="text-[11px] text-[#475467]">
                Cấu hình: {readiness.databaseConfigured ? 'Đã cấu hình' : 'Chưa cấu hình'}
                {readiness.dbProbe?.latencyMs !== null && readiness.dbProbe?.latencyMs !== undefined
                  ? ` · ${readiness.dbProbe.latencyMs} ms`
                  : ''}
              </p>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#667085]">
                <span>Cấu trúc bảng & Hàm SQL</span>
                {schemaReady ? (
                  <CheckCircle2 className="w-4 h-4 text-[#067647]" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#B54708]" />
                )}
              </div>
              <p className="text-lg font-bold text-[#101828]">
                {schemaReady ? 'Đầy đủ cấu trúc' : 'Chưa đủ / Chưa xác minh'}
              </p>
              <p className="text-[11px] font-mono text-[#475467] truncate">
                {readiness.durability} · {readiness.migrationsCount ?? BIZBOX_MIGRATIONS_COUNT} bản di trú
              </p>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#667085]">
                <span>Đối soát giá gốc</span>
                <Scale className="w-4 h-4 text-[#155EEF]" />
              </div>
              <p className="text-lg font-bold text-[#101828]">
                {readiness.pricingParity.inSync
                  ? 'Khớp 100%'
                  : `${readiness.pricingParity.driftCount} điểm lệch`}
              </p>
              <p className="text-[11px] text-[#475467]">
                Dữ liệu gốc: {readiness.pricingParity.totalSeedOffers} · Máy chủ: {readiness.pricingParity.totalServerOffers}
              </p>
            </div>
          </section>

          {schemaRows.length > 0 && (
            <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#155EEF]" />
                  Chi tiết phép kiểm tra cơ sở dữ liệu trực tiếp
                </h2>
                <span className="text-xs font-mono text-[#667085]">
                  {readiness.dbProbe?.probeMethod}
                  {readiness.dbProbe?.errorCode ? ` · ${readiness.dbProbe.errorCode}` : ''}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {schemaRows.map((row) => (
                  <div
                    key={row.label}
                    className="px-3.5 py-2.5 border border-[#E4E7EC] rounded-md bg-[#F5F7FA] flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-[#344054]">{row.label}</span>
                    <span className={`font-semibold shrink-0 ${row.ok ? 'text-[#067647]' : 'text-[#B42318]'}`}>
                      {row.ok ? 'Đạt' : 'Chưa đạt'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {blockers.length > 0 && (
            <section className="bg-[#FFFAEB] border border-[#FEDF89] rounded-lg p-5 space-y-2">
              <h2 className="text-sm font-bold text-[#B54708]">
                Các điều kiện chưa đạt để vận hành chính thức ({blockers.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                {blockers.map((b) => (
                  <span
                    key={b}
                    className="px-2.5 py-1 rounded bg-white border border-[#FEDF89] font-mono text-[11px] font-semibold text-[#B54708]"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#155EEF]" />
                Cờ tính năng thương mại ({enabledFlagCount}/{flagEntries.length} đang bật)
              </h2>
              <span className="text-xs text-[#667085]">
                Mặc định toàn bộ {flagEntries.length} cờ đều khóa tắt trong chế độ trải nghiệm
              </span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {flagEntries.map(([key, enabled]) => (
                <div
                  key={key}
                  className="px-3.5 py-2.5 border border-[#E4E7EC] rounded-md bg-[#F5F7FA] flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-mono text-[#344054] truncate">{key}</span>
                  <span
                    className={`font-mono font-semibold shrink-0 ${
                      enabled ? 'text-[#B54708]' : 'text-[#067647]'
                    }`}
                  >
                    {enabled ? 'true' : 'false'}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {readiness.warnings.length > 0 && (
            <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2.5">
              <h2 className="text-sm font-bold text-[#101828]">Ghi chú môi trường</h2>
              <ul className="space-y-1.5 text-xs text-[#475467]">
                {readiness.warnings.map((w, idx) => (
                  <li key={idx} className="p-2.5 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
                    {w}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {parity && (
            <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#101828]">
                    Báo cáo đối soát giá gốc máy chủ
                  </h2>
                  <p className="text-xs text-[#667085]">
                    Bộ tính giá: <span className="font-mono">{parity.engineVersion}</span> · Nguồn: <span className="font-mono">{parity.sourceOfTruth}</span>
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    parity.inSync ? 'text-[#067647]' : 'text-[#B54708]'
                  }`}
                >
                  {parity.inSync ? 'Không có sai lệch' : `Phát hiện ${parity.drifts.length} chênh lệch`}
                </span>
              </div>

              {parity.drifts.length > 0 && (
                <div className="overflow-x-auto border border-[#E4E7EC] rounded-md">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F7FA] text-[#475467] border-b border-[#E4E7EC]">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Mã chào giá</th>
                        <th className="px-3 py-2 font-semibold">Loại sai lệch</th>
                        <th className="px-3 py-2 font-semibold">Giá dữ liệu gốc</th>
                        <th className="px-3 py-2 font-semibold">Giá máy chủ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC]">
                      {parity.drifts.map((d, idx) => (
                        <tr key={`${d.offerId}-${d.issue}-${idx}`}>
                          <td className="px-3 py-2 font-mono">{d.offerId}</td>
                          <td className="px-3 py-2 font-mono">{d.issue}</td>
                          <td className="px-3 py-2 font-mono tabular-nums">{d.seedValue ?? '—'}</td>
                          <td className="px-3 py-2 font-mono tabular-nums">{d.serverValue ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}


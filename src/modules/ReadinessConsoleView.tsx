import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  RefreshCw,
  Scale,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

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

interface ReadinessPayload {
  version: string;
  mode: string;
  envValid: boolean;
  allowDemoFallback: boolean;
  databaseConfigured: boolean;
  authSigningConfigured: boolean;
  missingRequired: string[];
  warnings: string[];
  durability: string;
  pricingParity: PricingParityPayload;
  featureFlags: Record<string, boolean>;
  timestamp: string;
}

export function ReadinessConsoleView() {
  const { navigate } = useApp();
  const [readiness, setReadiness] = useState<ReadinessPayload | null>(null);
  const [parity, setParity] = useState<PricingParityPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [rResp, pResp] = await Promise.all([
        fetch('/api/v1/readiness'),
        fetch('/api/v1/pricing/parity'),
      ]);
      if (!rResp.ok || !pResp.ok) {
        throw new Error('Không thể tải trạng thái readiness từ API.');
      }
      const [rJson, pJson] = await Promise.all([rResp.json(), pResp.json()]);
      setReadiness(rJson);
      setParity(pJson);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lỗi kết nối API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const flagEntries = readiness ? Object.entries(readiness.featureFlags) : [];
  const enabledFlagCount = flagEntries.filter(([, v]) => v).length;

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">
            BIZBOX 360 V14.0 · Bảng kiểm tra sẵn sàng vận hành và đối soát
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">
            Kiểm tra môi trường, độ bền dữ liệu và đối soát giá gốc
          </h1>
          <p className="text-sm text-[#475467]">
            Hiển thị kết quả trực tiếp từ máy chủ giao diện lập trình (không lộ khóa bí mật), trạng thái 13 cờ tính năng thương mại và đối soát giá giữa giao diện với nguồn tính giá máy chủ.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadData()}
            className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Tải lại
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
                <span>Chế độ vận hành</span>
                <Server className="w-4 h-4 text-[#155EEF]" />
              </div>
              <p className="text-lg font-bold font-mono text-[#101828]">{readiness.mode}</p>
              <p className="text-[11px] text-[#475467]">
                Phiên bản: {readiness.version} · Fallback demo: {readiness.allowDemoFallback ? 'Bật' : 'Tắt'}
              </p>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#667085]">
                <span>Tính hợp lệ môi trường</span>
                {readiness.envValid ? (
                  <CheckCircle2 className="w-4 h-4 text-[#067647]" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#B54708]" />
                )}
              </div>
              <p className="text-lg font-bold text-[#101828]">
                {readiness.envValid ? 'Đạt kiểm tra' : 'Cần bổ sung cấu hình'}
              </p>
              <p className="text-[11px] text-[#475467]">
                {readiness.missingRequired.length} thiếu · {readiness.warnings.length} cảnh báo
              </p>
            </div>

            <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#667085]">
                <span>Kho lưu trữ dữ liệu</span>
                <Database className="w-4 h-4 text-[#155EEF]" />
              </div>
              <p className="text-lg font-bold text-[#101828]">
                {readiness.durability === 'postgres_durable' ? 'PostgreSQL bền vững' : 'Bộ nhớ mô phỏng'}
              </p>
              <p className="text-[11px] font-mono text-[#475467] truncate">
                {readiness.durability}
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

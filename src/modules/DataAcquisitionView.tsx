import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileWarning,
  Globe2,
  History,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildDataUniverseV2Snapshot,
  detectQueueDuplicates,
  INITIAL_ACQUISITION_QUEUE,
  INITIAL_CHANGE_HISTORY,
  validateRealWorldRecord,
  type AcquisitionRecordDraft,
  type DataChangeHistoryEntry,
} from '../lib/dataUniverseV2Engine';
import type { MasterDomainId } from '../data/businessUniverseTypes';

type AcquisitionTab = 'overview' | 'queue' | 'industries' | 'geography' | 'sources' | 'history';

export function DataAcquisitionView() {
  const { navigate, toast } = useApp();
  const snapshot = useMemo(() => buildDataUniverseV2Snapshot(), []);

  const [tab, setTab] = useState<AcquisitionTab>('overview');
  const [queue, setQueue] = useState<AcquisitionRecordDraft[]>(INITIAL_ACQUISITION_QUEUE);
  const [history, setHistory] = useState<DataChangeHistoryEntry[]>(INITIAL_CHANGE_HISTORY);
  const [reviewerActor, setReviewerActor] = useState('steward-checker');

  // New intake draft form
  const [draftId, setDraftId] = useState('');
  const [draftDomain, setDraftDomain] = useState<MasterDomainId>('MD04');
  const [draftName, setDraftName] = useState('');
  const [draftTax, setDraftTax] = useState('');
  const [draftSource, setDraftSource] = useState('');
  const [draftOwner, setDraftOwner] = useState('data-ops');

  const queueDups = useMemo(() => detectQueueDuplicates(queue), [queue]);

  const handleAddIntake = (e: React.FormEvent) => {
    e.preventDefault();
    const rec: AcquisitionRecordDraft = {
      id: draftId.trim() || `ACQ-${Date.now()}`,
      domainId: draftDomain,
      name: draftName.trim(),
      taxCode: draftTax.trim() || undefined,
      sourceRef: draftSource.trim(),
      verificationStatus: 'PENDING_VERIFICATION',
      dataOwner: draftOwner.trim(),
      lastVerifiedDate: '',
      qualityStatus: 'needs_review',
      publicationPermission: 'internal_only',
      submittedBy: 'steward-maker',
    };
    const check = validateRealWorldRecord(rec);
    if (!check.valid) {
      toast(check.errors[0], 'warning');
      return;
    }
    setQueue((prev) => [rec, ...prev]);
    setHistory((prev) => [
      {
        id: `CHG-${Date.now()}`,
        recordId: rec.id,
        domainId: rec.domainId,
        action: 'imported',
        actor: rec.submittedBy,
        note: `Thêm vào hàng đợi nhập (điểm đầy đủ ${check.completenessScore}%).`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
    setDraftId('');
    setDraftName('');
    setDraftTax('');
    setDraftSource('');
    toast(`Đã thêm ${rec.id} vào hàng đợi kiểm duyệt (chưa xuất bản công khai).`, 'success');
  };

  const handleReviewRecord = (rec: AcquisitionRecordDraft, decision: 'approve' | 'reject') => {
    if (decision === 'approve') {
      const candidate: AcquisitionRecordDraft = {
        ...rec,
        verificationStatus: 'VERIFIED',
        lastVerifiedDate: new Date().toISOString().slice(0, 10),
        qualityStatus: 'approved',
        reviewerId: reviewerActor,
      };
      const check = validateRealWorldRecord(candidate);
      if (!check.valid) {
        toast(check.errors[0], 'warning');
        return;
      }
      setQueue((prev) => prev.map((item) => (item.id === rec.id ? candidate : item)));
      setHistory((prev) => [
        {
          id: `CHG-${Date.now()}`,
          recordId: rec.id,
          domainId: rec.domainId,
          action: 'approved',
          actor: reviewerActor,
          note: 'Đã duyệt kiểm tra hai cấp hợp lệ (mô phỏng cục bộ trong chế độ trải nghiệm).',
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
      toast(`Đã duyệt ${rec.id} trong phiên trải nghiệm.`, 'success');
    } else {
      setQueue((prev) =>
        prev.map((item) =>
          item.id === rec.id ? { ...item, qualityStatus: 'rejected' } : item
        )
      );
      setHistory((prev) => [
        {
          id: `CHG-${Date.now()}`,
          recordId: rec.id,
          domainId: rec.domainId,
          action: 'rejected',
          actor: reviewerActor,
          note: 'Từ chối duyệt — cần bổ sung bằng chứng nguồn gốc hoặc quyền ảnh.',
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
      toast(`Đã từ chối ${rec.id}.`, 'info');
    }
  };

  const coverageCards = [
    { label: 'Doanh nghiệp (MD04)', actual: snapshot.productCoverage.companiesActual, target: snapshot.productCoverage.companiesTarget },
    { label: 'Doanh nhân (MD05)', actual: snapshot.productCoverage.entrepreneursActual, target: snapshot.productCoverage.entrepreneursTarget },
    { label: 'Thương hiệu (MD06)', actual: snapshot.productCoverage.brandsActual, target: snapshot.productCoverage.brandsTarget },
    { label: 'Nhà máy (MD08)', actual: snapshot.productCoverage.factoriesActual, target: snapshot.productCoverage.factoriesTarget },
    { label: 'Sản phẩm chuẩn (MD13)', actual: snapshot.productCoverage.canonicalProductsActual, target: snapshot.productCoverage.canonicalProductsTarget },
    { label: 'Dịch vụ DN (MD19)', actual: snapshot.productCoverage.servicesActual, target: snapshot.productCoverage.servicesTarget },
    { label: 'Văn phòng / Mặt bằng (MD21)', actual: snapshot.productCoverage.spacesActual, target: snapshot.productCoverage.spacesTarget },
    { label: 'Bài viết tri thức (MD39)', actual: snapshot.productCoverage.knowledgeActual, target: snapshot.productCoverage.knowledgeTarget },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">
            BIZBOX 360 V12.1 · Business Data Universe 2.0 (Phase 201–205)
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">
            Trung tâm thu thập, kiểm định & bao phủ dữ liệu MD01–MD40
          </h1>
          <p className="text-sm text-[#475467]">
            Tách biệt minh bạch giữa DEMO, PUBLIC_REFERENCE, PENDING_VERIFICATION và VERIFIED. Không dùng dữ liệu mô phỏng để tuyên bố độ phủ thị trường thật.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/admin/data')}
            className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] cursor-pointer"
          >
            Admin Data Studio
          </button>
          <button
            type="button"
            onClick={() => navigate('/industries')}
            className="h-9 px-3.5 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] cursor-pointer"
          >
            Industry Atlas
          </button>
        </div>
      </header>

      {/* Classification separation strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'DEMO (Mô phỏng)', value: snapshot.classificationSummary.DEMO, tone: 'text-[#475467]' },
          { label: 'PUBLIC_REFERENCE', value: snapshot.classificationSummary.PUBLIC_REFERENCE, tone: 'text-[#155EEF]' },
          { label: 'PENDING_VERIFICATION', value: snapshot.classificationSummary.PENDING_VERIFICATION, tone: 'text-[#B54708]' },
          { label: 'VERIFIED (Đã kiểm chứng)', value: snapshot.classificationSummary.VERIFIED, tone: 'text-[#067647]' },
        ].map((c) => (
          <div key={c.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
            <p className="text-xs text-[#667085]">{c.label}</p>
            <p className={`text-2xl font-bold font-mono tabular-nums mt-1 ${c.tone}`}>{c.value}</p>
          </div>
        ))}
      </section>

      {/* Tab strip */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-[#E4E7EC] rounded-lg">
        {[
          { id: 'overview' as AcquisitionTab, label: 'Mục tiêu vs Thực tế', icon: Database },
          { id: 'queue' as AcquisitionTab, label: 'Hàng đợi & Duyệt Maker-Checker', icon: ShieldCheck },
          { id: 'industries' as AcquisitionTab, label: 'Độ phủ 27 ngành trọng tâm', icon: Layers },
          { id: 'geography' as AcquisitionTab, label: 'Địa lý hành chính VN', icon: Globe2 },
          { id: 'sources' as AcquisitionTab, label: 'Nguồn & Backlog', icon: FileWarning },
          { id: 'history' as AcquisitionTab, label: 'Lịch sử thay đổi', icon: History },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-10 px-3.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                tab === item.id
                  ? 'bg-[#155EEF] text-white'
                  : 'text-[#475467] hover:bg-[#F5F7FA] hover:text-[#101828]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'overview' && (
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {coverageCards.map((card) => {
            const pct = Math.min(100, Math.round((card.actual / card.target) * 100));
            return (
              <div key={card.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5">
                <p className="text-xs font-semibold text-[#101828]">{card.label}</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#101828]">
                  {card.actual} <span className="text-xs font-normal text-[#667085]">/ {card.target}</span>
                </p>
                <div className="h-1.5 bg-[#E4E7EC] rounded overflow-hidden">
                  <div className="h-full bg-[#155EEF]" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-[11px] text-[#667085]">
                  Còn thiếu {Math.max(0, card.target - card.actual)} hồ sơ xác minh thật
                </p>
              </div>
            );
          })}
        </section>
      )}

      {tab === 'queue' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddIntake} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#101828]">Thêm hồ sơ vào hàng đợi kiểm định</h2>
            <input type="text" value={draftId} onChange={(e) => setDraftId(e.target.value)} placeholder="Mã ID duy nhất (VD: COMP-REAL-001)" className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            <div className="grid grid-cols-2 gap-3">
              <select value={draftDomain} onChange={(e) => setDraftDomain(e.target.value as MasterDomainId)} className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white">
                <option value="MD04">MD04 · Doanh nghiệp</option>
                <option value="MD05">MD05 · Doanh nhân</option>
                <option value="MD06">MD06 · Thương hiệu</option>
                <option value="MD08">MD08 · Nhà máy</option>
                <option value="MD13">MD13 · Sản phẩm</option>
              </select>
              <input type="text" value={draftTax} onChange={(e) => setDraftTax(e.target.value)} placeholder="Mã số thuế (nếu có)" className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            </div>
            <input type="text" value={draftName} onChange={(e) => setDraftName(e.target.value)} placeholder="Tên thực thể *" className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            <input type="text" value={draftSource} onChange={(e) => setDraftSource(e.target.value)} placeholder="URL nguồn hoặc mã tài liệu xác minh *" className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            <input type="text" value={draftOwner} onChange={(e) => setDraftOwner(e.target.value)} placeholder="Người phụ trách dữ liệu *" className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md" />
            <button type="submit" className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md cursor-pointer">
              Kiểm tra & Đưa vào hàng đợi
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#101828]">Hàng đợi duyệt ({queue.length})</h2>
              <label className="text-xs flex items-center gap-2">
                <span className="text-[#667085]">Người duyệt:</span>
                <select value={reviewerActor} onChange={(e) => setReviewerActor(e.target.value)} className="h-8 px-2 border border-[#D0D5DD] rounded bg-white text-xs">
                  <option value="steward-maker">steward-maker (người gửi)</option>
                  <option value="steward-checker">steward-checker (độc lập)</option>
                </select>
              </label>
            </div>
            {queueDups.length > 0 && (
              <div className="p-3 bg-[#FFF4E5] border border-[#FDB022] rounded-md text-xs text-[#7A2E0E] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Phát hiện {queueDups.length} cụm bản ghi nghi trùng lặp (ID / MST / tên chuẩn hóa).
              </div>
            )}
            <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-md">
              {queue.map((rec) => {
                const val = validateRealWorldRecord(rec);
                return (
                  <div key={rec.id} className="p-4 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#101828]">{rec.name}</p>
                        <p className="text-[11px] font-mono text-[#667085]">
                          {rec.id} · {rec.domainId} · {rec.verificationStatus} · đủ {val.completenessScore}%
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleReviewRecord(rec, 'approve')} className="h-8 px-3 bg-[#067647] text-white text-xs font-semibold rounded cursor-pointer">
                          Duyệt
                        </button>
                        <button type="button" onClick={() => handleReviewRecord(rec, 'reject')} className="h-8 px-3 border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded cursor-pointer">
                          Từ chối
                        </button>
                      </div>
                    </div>
                    {val.errors.length > 0 && (
                      <p className="text-[11px] text-[#B42318]">Thiếu điều kiện duyệt: {val.errors.join(' · ')}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {tab === 'industries' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Ngành ưu tiên (27 nhóm)</th>
                  <th className="px-4 py-2.5 font-semibold">Mã IND</th>
                  <th className="px-4 py-2.5 font-semibold">DN (DEMO)</th>
                  <th className="px-4 py-2.5 font-semibold">Sản phẩm</th>
                  <th className="px-4 py-2.5 font-semibold">Dịch vụ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {snapshot.industryCoverage.map((row) => (
                  <tr key={row.labelEn}>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/industry/${row.sectorSlug}`)}
                        className="font-semibold text-[#101828] hover:text-[#155EEF] cursor-pointer"
                      >
                        {row.labelVi}
                      </button>
                      <span className="ml-2 text-[11px] text-[#667085]">{row.labelEn}</span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[#155EEF]">{row.sectorCode}</td>
                    <td className="px-4 py-2.5 tabular-nums">{row.actualCompanies}</td>
                    <td className="px-4 py-2.5 tabular-nums">{row.actualProducts}</td>
                    <td className="px-4 py-2.5 tabular-nums">{row.actualServices}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'geography' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#101828]">Địa lý hành chính Việt Nam (phiên bản hóa)</h2>
            <p className="text-xs text-[#475467]">{snapshot.geographyCoverage.note}</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {snapshot.geographyCoverage.regionBreakdown.map((r) => (
              <div key={r.region} className="p-4 border border-[#E4E7EC] rounded-md bg-[#F5F7FA]">
                <p className="text-xs text-[#667085]">{r.region}</p>
                <p className="text-xl font-bold font-mono text-[#101828] mt-1">{r.nodes} nút khu vực</p>
              </div>
            ))}
          </div>
          <p className="text-xs font-mono text-[#667085]">
            version: {snapshot.geographyCoverage.version} · status: {snapshot.geographyCoverage.officialSourceStatus} · progress: {snapshot.geographyCoverage.currentAreaNodes}/{snapshot.geographyCoverage.targetProvinces} tỉnh/TP
          </p>
        </section>
      )}

      {tab === 'sources' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#101828]">Quản lý nguồn dữ liệu</h2>
            {snapshot.dataSources.map((src) => (
              <div key={src.id} className="p-3.5 border border-[#E4E7EC] rounded-md bg-[#F5F7FA] text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#101828]">{src.name}</span>
                  <span className="font-mono text-[10px] text-[#155EEF]">{src.classification}</span>
                </div>
                <p className="text-[#475467]">{src.verificationNote}</p>
              </div>
            ))}
          </section>
          <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#101828]">Hàng chờ xác minh (Backlog)</h2>
            <p className="text-xs text-[#475467]">
              ROAR Coffee Roastery: <span className="font-mono font-semibold text-[#B54708]">{snapshot.roarCoffeeStatus}</span>
            </p>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {snapshot.verificationBacklog.map((item) => (
                <div key={item.id} className="p-3 border border-[#E4E7EC] rounded text-xs">
                  <p className="font-semibold text-[#101828]">{item.label} ({item.domainId})</p>
                  <p className="text-[11px] text-[#667085] mt-0.5">{item.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'history' && (
        <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
          <h2 className="text-base font-bold text-[#101828]">Lịch sử thay đổi bản ghi</h2>
          <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-md">
            {history.map((h) => (
              <div key={h.id} className="p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-[#155EEF]">{h.recordId}</span>
                  <span className="mx-2 text-[#D0D5DD]">|</span>
                  <span className="font-semibold text-[#101828]">{h.action}</span>
                  <p className="text-[#475467] mt-0.5">{h.note}</p>
                </div>
                <div className="text-right text-[11px] text-[#667085]">
                  <div>{h.actor}</div>
                  <div>{h.timestamp.slice(0, 10)}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#067647] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Mọi bản ghi thử nghiệm được cô lập trong bộ nhớ trình duyệt và không thay đổi dữ liệu thật.
          </p>
        </section>
      )}
    </div>
  );
}

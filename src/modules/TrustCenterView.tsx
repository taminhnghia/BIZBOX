import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileCheck2, Scale, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import type { TrustIndexType } from '../data/bizbox360Types';

export type TrustTab = 'overview' | 'BTI' | 'ETI' | 'CTI' | 'SII' | 'appeals' | 'verification';

export function TrustCenterView({ initialTab = 'overview' }: { initialTab?: TrustTab }) {
  const { toast } = useApp();
  const { trustRecords, trustAppeals, submitTrustAppeal, resolveTrustAppeal } = useBizbox360();
  const [tab, setTab] = useState<TrustTab>(initialTab);
  const [appealRecordId, setAppealRecordId] = useState(trustRecords[0]?.id || '');
  const [appealReason, setAppealReason] = useState('');
  const [appealEvidence, setAppealEvidence] = useState('');

  const displayedRecords = useMemo(() => {
    if (tab === 'overview' || tab === 'appeals' || tab === 'verification') return trustRecords;
    return trustRecords.filter((r) => r.indexType === tab);
  }, [trustRecords, tab]);

  const handleAppealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitTrustAppeal({
      trustRecordId: appealRecordId,
      submittedBy: 'Đại diện DN (DEMO)',
      reason: appealReason,
      evidenceRef: appealEvidence,
    });
    if (!res.ok) {
      toast(res.error || 'Không thể gửi đề nghị rà soát', 'warning');
      return;
    }
    toast('Đã ghi nhận hồ sơ kháng nghị Trust (có Audit Trail DEMO).', 'success');
    setAppealReason('');
    setAppealEvidence('');
  };

  const INDEX_META: Record<TrustIndexType, { label: string; desc: string; cls: string }> = {
    BTI: { label: 'Business Trust Index', desc: 'Định danh, giao dịch, SLA, khiếu nại. Loại trừ gói trả phí.', cls: 'text-[#155EEF] bg-[#EFF8FF] border-[#B2DDFF]' },
    ETI: { label: 'Entrepreneur Trust Index', desc: 'Giới thiệu có consent, họp và cam kết nghề nghiệp.', cls: 'text-[#101828] bg-[#F5F7FA] border-[#D0D5DD]' },
    CTI: { label: 'Community Trust Index', desc: 'Tham gia CLB, Spheres & Power Teams đã xác minh.', cls: 'text-[#067647] bg-[#ECFDF3] border-[#ABEFC6]' },
    SII: { label: 'Social Impact Index (0–1000)', desc: 'Tách biệt hoàn toàn với thương mại & không tính y tế/hiến máu.', cls: 'text-[#B54708] bg-[#FFF4E5] border-[#FDB022]' },
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 Trust Center · V9.0</p>
        <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Trung tâm Tín nhiệm & Minh bạch Bằng chứng</h1>
        <p className="text-sm text-[#475467] max-w-3xl">
          Bốn chỉ số BTI, ETI, CTI và SII hoàn toàn độc lập. Không bao giờ lấy tiền mua gói thuê bao hay tài trợ để tăng điểm tín nhiệm; trường hợp thiếu bằng chứng hiển thị rõ trạng thái <strong>insufficient_evidence</strong> thay vì bịa điểm.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {(
          [
            { id: 'overview', label: 'Tổng quan (4 chỉ số)' },
            { id: 'BTI', label: 'Business (BTI)' },
            { id: 'ETI', label: 'Entrepreneur (ETI)' },
            { id: 'CTI', label: 'Community (CTI)' },
            { id: 'SII', label: 'Social Impact (SII)' },
            { id: 'verification', label: 'Phương pháp luận' },
            { id: 'appeals', label: `Khiếu nại (${trustAppeals.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              tab === item.id ? 'bg-[#101828] text-white' : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'verification' && (
        <div className="grid md:grid-cols-2 gap-5 text-xs">
          {(['BTI', 'ETI', 'CTI', 'SII'] as TrustIndexType[]).map((key) => (
            <div key={key} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2">
              <span className={`inline-block px-2 py-0.5 rounded border font-bold ${INDEX_META[key].cls}`}>{key}</span>
              <h2 className="text-base font-bold text-[#101828]">{INDEX_META[key].label}</h2>
              <p className="text-[#475467]">{INDEX_META[key].desc}</p>
              <ul className="list-disc pl-4 text-[#475467] space-y-1 pt-1">
                <li>Kèm phiên bản phương pháp luận, ngày tính, cỡ mẫu (sample size) và độ tin cậy.</li>
                <li>Loại trừ gói thuê bao trả phí, tài trợ và ngân sách quảng cáo.</li>
                <li>Loại trừ hoàn toàn thông tin y tế, nhóm máu và hiến máu khỏi tiêu chí chấm điểm.</li>
              </ul>
            </div>
          ))}
        </div>
      )}

      {tab === 'appeals' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleAppealSubmit} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#155EEF]" />
              Gửi đề nghị rà soát / Kháng nghị điểm Trust
            </h2>
            <label className="block space-y-1">
              <span className="font-semibold">Bản ghi Trust cần rà soát</span>
              <select value={appealRecordId} onChange={(e) => setAppealRecordId(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                {trustRecords.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    [{tr.indexType}] {tr.entityName} ({tr.score === null ? 'Thiếu chứng cứ' : `${tr.score}/${tr.maxScore}`})
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-semibold">Lý do & Nội dung đề nghị *</span>
              <textarea rows={3} value={appealReason} onChange={(e) => setAppealReason(e.target.value)} placeholder="Mô tả sai sót hoặc bằng chứng cần bổ sung..." className="w-full p-2.5 border border-[#D0D5DD] rounded" />
            </label>
            <label className="block space-y-1">
              <span className="font-semibold">Mã tham chiếu chứng cứ (DEMO)</span>
              <input value={appealEvidence} onChange={(e) => setAppealEvidence(e.target.value)} placeholder="VD: POD-2026-889" className="w-full h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
            </label>
            <button type="submit" className="w-full h-10 bg-[#155EEF] text-white font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer">
              Gửi kháng nghị
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {trustAppeals.map((apl) => (
              <div key={apl.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-[#101828]">{apl.id}</span> ·{' '}
                    <span className="font-semibold text-[#155EEF]">{apl.indexType}</span> · {apl.entityName}
                  </div>
                  <span className="px-2 py-0.5 bg-[#F5F7FA] border border-[#D0D5DD] rounded font-mono">{apl.status}</span>
                </div>
                <p className="text-[#344054]">{apl.reason}</p>
                <p className="text-[#667085]">Chứng cứ: <span className="font-mono">{apl.evidenceRef}</span> · Ngày: {apl.createdAt}</p>
                {apl.resolutionNote && (
                  <div className="p-3 bg-[#ECFDF3] border border-[#ABEFC6] rounded text-[#067647]">
                    <strong>Kết luận:</strong> {apl.resolutionNote}
                  </div>
                )}
                {(apl.status === 'submitted' || apl.status === 'under_review') && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        resolveTrustAppeal(apl.id, 'resolved_adjusted', 'Chấp nhận chứng cứ bổ sung và ghi nhận nhật ký điều chỉnh (DEMO).');
                        toast(`Đã xử lý kháng nghị ${apl.id}: điều chỉnh`, 'success');
                      }}
                      className="h-8 px-3 bg-[#067647] text-white font-semibold rounded cursor-pointer"
                    >
                      Chấp nhận điều chỉnh (Admin DEMO)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resolveTrustAppeal(apl.id, 'resolved_upheld', 'Giữ nguyên kết quả do chứng cứ chưa đủ thay đổi điểm.');
                        toast(`Đã xử lý kháng nghị ${apl.id}: giữ nguyên`, 'info');
                      }}
                      className="h-8 px-3 border border-[#D0D5DD] text-[#475467] font-semibold rounded cursor-pointer"
                    >
                      Giữ nguyên
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab !== 'verification' && tab !== 'appeals' && (
        <div className="grid md:grid-cols-2 gap-5">
          {displayedRecords.map((tr) => (
            <article key={tr.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-4 text-xs">
              <div className="flex items-start justify-between gap-3 border-b border-[#E4E7EC] pb-3">
                <div>
                  <span className={`inline-block px-2 py-0.5 rounded border font-bold ${INDEX_META[tr.indexType].cls}`}>{tr.indexType}</span>
                  <h2 className="text-lg font-bold text-[#101828] mt-1">{tr.entityName}</h2>
                  <p className="text-[#667085]">
                    {tr.methodologyVersion} · Cỡ mẫu: <span className="font-mono">{tr.sampleSize}</span> · Độ tin cậy: <strong>{tr.confidence}</strong>
                  </p>
                </div>
                <div className="text-right">
                  {tr.score === null ? (
                    <div className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#FFF4E5] border border-[#FDB022] text-[#B54708] rounded font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Chưa đủ bằng chứng
                    </div>
                  ) : (
                    <div>
                      <p className="text-2xl font-bold font-mono tabular-nums text-[#101828]">
                        {tr.score}<span className="text-xs font-normal text-[#667085]">/{tr.maxScore}</span>
                      </p>
                      <p className="text-[11px] text-[#067647]">{tr.status}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {tr.indicators.map((ind) => (
                  <div key={ind.key} className="p-2.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-[#101828]">{ind.label}</span>
                      <span className="font-mono tabular-nums">{ind.value}/{ind.maxValue}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[#667085]">
                      <span className="inline-flex items-center gap-1">
                        {ind.verified ? <CheckCircle2 className="w-3 h-3 text-[#067647]" /> : <FileCheck2 className="w-3 h-3" />}
                        {ind.evidenceNote}
                      </span>
                      <span>{ind.evidenceCount} chứng cứ</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E4E7EC] text-[11px] text-[#667085]">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#155EEF]" />
                  Không tính gói trả phí & dữ liệu y tế
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppealRecordId(tr.id);
                    setTab('appeals');
                  }}
                  className="text-[#155EEF] font-semibold hover:underline cursor-pointer"
                >
                  Đề nghị rà soát →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

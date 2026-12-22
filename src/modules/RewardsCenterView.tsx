import { useState } from 'react';
import { Award, Eye, EyeOff, Gift, History, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import { computeRewardsBalance } from '../lib/bizbox360Engine';

export type RewardsTab = 'overview' | 'history' | 'catalog' | 'achievements';

export function RewardsCenterView({ initialTab = 'overview' }: { initialTab?: RewardsTab }) {
  const { toast } = useApp();
  const { rewardsLedger, rewardCatalog, achievements, simulateRewardRedeem, toggleAchievementVisibility } = useBizbox360();
  const [tab, setTab] = useState<RewardsTab>(initialTab);
  const [activeOwnerId, setActiveOwnerId] = useState('mem-quan');

  const owners = [
    { id: 'mem-quan', name: 'Nguyễn Minh Quân (Thành viên)' },
    { id: 'co-anphat', name: 'An Phát Modular Factory (DN)' },
  ];
  const currentOwner = owners.find((o) => o.id === activeOwnerId) || owners[0];
  const balance = computeRewardsBalance(rewardsLedger, currentOwner.id);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-semibold text-[#FF7500] uppercase tracking-wide">BIZBOX 360 Rewards & Recognition · DEMO</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Sổ cái Điểm Ghi nhận & Huy hiệu Xác minh</h1>
          <p className="text-sm text-[#475467]">
            Điểm thưởng chỉ là điểm ghi nhận mô phỏng <strong>không chuyển nhượng, không quy đổi tiền mặt, không đa cấp/MLM</strong>. Thành tích thương mại và thành tích cộng đồng luôn tách biệt.
          </p>
        </div>
        <div className="text-right space-y-1">
          <select
            aria-label="Chọn chủ sở hữu sổ điểm"
            value={activeOwnerId}
            onChange={(e) => setActiveOwnerId(e.target.value)}
            className="h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white"
          >
            {owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#155EEF]">{balance} điểm DEMO</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#E4E7EC] rounded-lg w-fit">
        {[
          { id: 'overview', label: 'Tổng quan & Quy tắc' },
          { id: 'history', label: `Lịch sử sổ cái (${rewardsLedger.length})`, icon: History },
          { id: 'catalog', label: `Đổi ưu đãi mô phỏng (${rewardCatalog.length})`, icon: Gift },
          { id: 'achievements', label: `Huy hiệu & Chứng nhận (${achievements.length})`, icon: Award },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as RewardsTab)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              tab === item.id ? 'bg-[#101828] text-white' : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {(tab === 'overview' || tab === 'catalog') && (
        <div className="grid md:grid-cols-3 gap-5">
          {rewardCatalog.map((item) => (
            <div key={item.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 bg-[#FFF4E5] border border-[#FDB022] text-[#B54708] rounded font-semibold">Mô phỏng</span>
                <span className="font-mono font-bold text-[#155EEF]">{item.pointsCost} điểm</span>
              </div>
              <h2 className="text-base font-bold text-[#101828]">{item.title}</h2>
              <p className="text-[#475467] flex-1">{item.description}</p>
              <p className="text-[11px] text-[#667085]">Đối tác: {item.partnerName} · {item.eligibilityRule}</p>
              <button
                type="button"
                onClick={() => {
                  const res = simulateRewardRedeem(item.id, currentOwner.id, currentOwner.name);
                  toast(res.ok ? `Đã mô phỏng đổi "${item.title}" (không phát hành tiền thật).` : res.error || 'Không đủ điểm', res.ok ? 'success' : 'warning');
                }}
                className="h-9 bg-[#155EEF] text-white font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
              >
                Mô phỏng đổi ưu đãi
              </button>
            </div>
          ))}
        </div>
      )}

      {(tab === 'overview' || tab === 'history') && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[680px]">
            <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
              <tr>
                <th className="py-3 px-4">Ngày</th>
                <th className="py-3 px-3">Chủ sở hữu</th>
                <th className="py-3 px-3">Hạng mục</th>
                <th className="py-3 px-3">Nội dung & Chứng cứ</th>
                <th className="py-3 px-3 text-right">Điểm</th>
                <th className="py-3 px-4">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC]">
              {rewardsLedger.map((e) => (
                <tr key={e.id}>
                  <td className="py-3 px-4 font-mono whitespace-nowrap">{e.createdAt}</td>
                  <td className="py-3 px-3 font-semibold text-[#101828]">{e.ownerName}</td>
                  <td className="py-3 px-3 text-[#475467]">{e.category}</td>
                  <td className="py-3 px-3">
                    <p>{e.reason}</p>
                    <p className="text-[11px] font-mono text-[#667085]">{e.evidenceRef}</p>
                  </td>
                  <td className={`py-3 px-3 text-right font-mono font-bold tabular-nums ${e.points >= 0 ? 'text-[#067647]' : 'text-[#B42318]'}`}>
                    {e.points >= 0 ? `+${e.points}` : e.points}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px]">{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(tab === 'overview' || tab === 'achievements') && (
        <div className="grid md:grid-cols-2 gap-5">
          {achievements.map((ach) => (
            <div key={ach.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className={`px-2 py-0.5 rounded border font-semibold ${ach.domain === 'community' ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]' : 'bg-[#EFF8FF] border-[#B2DDFF] text-[#175CD3]'}`}>
                  {ach.domain === 'community' ? 'Thành tích Cộng đồng' : 'Thành tích Thương mại'}
                </span>
                <button
                  type="button"
                  onClick={() => toggleAchievementVisibility(ach.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 border border-[#D0D5DD] rounded text-[11px] cursor-pointer"
                >
                  {ach.isPublic ? <Eye className="w-3.5 h-3.5 text-[#155EEF]" /> : <EyeOff className="w-3.5 h-3.5 text-[#667085]" />}
                  {ach.isPublic ? 'Công khai' : 'Riêng tư'}
                </button>
              </div>
              <h3 className="text-base font-bold text-[#101828]">{ach.title}</h3>
              <p className="text-[#475467]">{ach.description}</p>
              <p className="text-[11px] text-[#667085] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#067647]" />
                Chủ sở hữu: <strong>{ach.ownerName}</strong> · Mã chứng nhận: <span className="font-mono">{ach.certificateCode}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { GitFork, List, Network, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import { queryInterlinks } from '../lib/bizbox360Engine';
import type { InterlinkEntityType } from '../data/bizbox360Types';

export function InterlinkExplorerView() {
  const { toast } = useApp();
  const { interlinks, addInterlink } = useBizbox360();
  const [view, setView] = useState<'graph' | 'list'>('graph');
  const [filterType, setFilterType] = useState<'all' | InterlinkEntityType>('all');
  const [selectedNodeKey, setSelectedNodeKey] = useState<string>('company:co-ergoviet');

  const [newSrcLabel, setNewSrcLabel] = useState('ErgoViet Pro');
  const [newTgtLabel, setNewTgtLabel] = useState('Green Day 2027');
  const [newRel, setNewRel] = useState('SUPPORTS_CAMPAIGN');
  const [consent, setConsent] = useState(false);

  const uniqueNodes = useMemo(() => {
    const map = new Map<string, { key: string; type: InterlinkEntityType; id: string; label: string }>();
    interlinks.forEach((il) => {
      map.set(`${il.sourceType}:${il.sourceId}`, { key: `${il.sourceType}:${il.sourceId}`, type: il.sourceType, id: il.sourceId, label: il.sourceLabel });
      map.set(`${il.targetType}:${il.targetId}`, { key: `${il.targetType}:${il.targetId}`, type: il.targetType, id: il.targetId, label: il.targetLabel });
    });
    return Array.from(map.values());
  }, [interlinks]);

  const positionedNodes = useMemo(() => {
    return uniqueNodes.map((n, idx) => {
      const angle = (idx / Math.max(1, uniqueNodes.length)) * Math.PI * 2;
      return {
        ...n,
        x: 50 + Math.cos(angle) * 34,
        y: 50 + Math.sin(angle) * 34,
      };
    });
  }, [uniqueNodes]);

  const selectedObj = uniqueNodes.find((n) => n.key === selectedNodeKey);
  const queryRes = useMemo(() => {
    if (!selectedObj) return { outgoing: [], incoming: [], all: [] };
    return queryInterlinks(interlinks, selectedObj.type, selectedObj.id);
  }, [interlinks, selectedObj]);

  const filteredLinks = useMemo(() => {
    if (filterType === 'all') return interlinks;
    return interlinks.filter((il) => il.sourceType === filterType || il.targetType === filterType);
  }, [interlinks, filterType]);

  const COLOR_MAP: Partial<Record<InterlinkEntityType, string>> = {
    company: '#155EEF',
    member: '#101828',
    club: '#067647',
    power_team: '#FF7500',
    event: '#B54708',
    campaign: '#067647',
    fund: '#175CD3',
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 Interlink Engine · Phase 96</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Trình khám phá Liên kết Thực thể (Forward & Reverse)</h1>
          <p className="text-sm text-[#475467]">
            Một nguồn dữ liệu duy nhất liên kết Doanh nghiệp, Thành viên, CLB, Power Team, Sự kiện, Chiến dịch, Nhà tài trợ, Đóng góp và Quỹ — chống trùng lặp giá trị và bảo toàn dấu vết chứng cứ.
          </p>
        </div>
        <div className="flex gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
          <button type="button" onClick={() => setView('graph')} className={`px-3 py-1.5 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer ${view === 'graph' ? 'bg-white text-[#101828]' : 'text-[#667085]'}`}>
            <Network className="w-3.5 h-3.5" /> Đồ thị
          </button>
          <button type="button" onClick={() => setView('list')} className={`px-3 py-1.5 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer ${view === 'list' ? 'bg-white text-[#101828]' : 'text-[#667085]'}`}>
            <List className="w-3.5 h-3.5" /> Danh sách
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
          {view === 'graph' ? (
            <svg viewBox="0 0 100 100" className="w-full h-[420px] bg-[#F5F7FA] rounded-lg border border-[#E4E7EC]" role="img" aria-label="BIZBOX Interlink Graph">
              {filteredLinks.map((il) => {
                const src = positionedNodes.find((n) => n.key === `${il.sourceType}:${il.sourceId}`);
                const tgt = positionedNodes.find((n) => n.key === `${il.targetType}:${il.targetId}`);
                if (!src || !tgt) return null;
                const highlight = src.key === selectedNodeKey || tgt.key === selectedNodeKey;
                return (
                  <line
                    key={il.id}
                    x1={src.x}
                    y1={src.y}
                    x2={tgt.x}
                    y2={tgt.y}
                    stroke={highlight ? '#155EEF' : '#98A2B3'}
                    strokeWidth={highlight ? 0.6 : 0.3}
                    opacity={highlight ? 0.95 : 0.35}
                  />
                );
              })}
              {positionedNodes.map((n) => {
                const active = n.key === selectedNodeKey;
                return (
                  <g key={n.key} className="cursor-pointer" onClick={() => setSelectedNodeKey(n.key)}>
                    <circle cx={n.x} cy={n.y} r={active ? 3.8 : 2.8} fill={COLOR_MAP[n.type] || '#344054'} stroke="#FFFFFF" strokeWidth={0.6} />
                    <text x={n.x} y={n.y + 5.6} textAnchor="middle" fontSize={2.1} fill="#101828" fontWeight={active ? 700 : 500}>
                      {n.label.slice(0, 20)}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[600px]">
                <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
                  <tr>
                    <th className="py-2.5 px-3">Nguồn</th>
                    <th className="py-2.5 px-3">Quan hệ</th>
                    <th className="py-2.5 px-3">Đích</th>
                    <th className="py-2.5 px-3">Chứng cứ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {filteredLinks.map((il) => (
                    <tr key={il.id}>
                      <td className="py-2.5 px-3 font-semibold text-[#101828]">{il.sourceLabel} <span className="text-[10px] text-[#667085]">({il.sourceType})</span></td>
                      <td className="py-2.5 px-3 font-mono text-[#155EEF]">{il.relationType}</td>
                      <td className="py-2.5 px-3">{il.targetLabel} <span className="text-[10px] text-[#667085]">({il.targetType})</span></td>
                      <td className="py-2.5 px-3 font-mono text-[#667085]">{il.evidenceRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
            <label className="block space-y-1">
              <span className="font-bold text-[#101828]">Lọc loại thực thể</span>
              <select value={filterType} onChange={(e) => setFilterType(e.target.value as 'all' | InterlinkEntityType)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded bg-white">
                <option value="all">Tất cả ({interlinks.length} liên kết)</option>
                {(['company', 'member', 'club', 'power_team', 'event', 'campaign', 'fund'] as const).map((tp) => (
                  <option key={tp} value={tp}>{tp}</option>
                ))}
              </select>
            </label>
            <div className="pt-2 border-t border-[#E4E7EC] space-y-2">
              <p className="font-bold text-[#101828] flex items-center gap-1.5"><GitFork className="w-3.5 h-3.5 text-[#155EEF]" /> {selectedObj?.label || 'Chọn nút'}</p>
              <p className="text-[#667085]">Xuôi ({queryRes.outgoing.length}) · Ngược ({queryRes.incoming.length})</p>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {queryRes.all.map((il) => (
                  <div key={il.id} className="p-2 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                    <p className="font-medium text-[#101828]">{il.sourceLabel} → {il.targetLabel}</p>
                    <p className="text-[11px] font-mono text-[#667085]">{il.relationType} · {il.evidenceRef}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = addInterlink({
                sourceType: 'company',
                sourceId: 'co-ergoviet',
                sourceLabel: newSrcLabel,
                targetType: 'campaign',
                targetId: 'cmp-green-day',
                targetLabel: newTgtLabel,
                relationType: newRel,
                role: 'Linked Partner',
                evidenceRef: 'manual-demo',
                consent,
              });
              toast(res.ok ? 'Đã thêm liên kết Interlink mới.' : res.error || 'Không thể thêm', res.ok ? 'success' : 'warning');
              setConsent(false);
            }}
            className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2.5"
          >
            <p className="font-bold text-[#101828] flex items-center gap-1"><Plus className="w-3.5 h-3.5 text-[#155EEF]" /> Tạo liên kết kiểm chứng</p>
            <input value={newSrcLabel} onChange={(e) => setNewSrcLabel(e.target.value)} className="w-full h-8 px-2.5 border border-[#D0D5DD] rounded" />
            <input value={newRel} onChange={(e) => setNewRel(e.target.value)} className="w-full h-8 px-2.5 border border-[#D0D5DD] rounded font-mono" />
            <input value={newTgtLabel} onChange={(e) => setNewTgtLabel(e.target.value)} className="w-full h-8 px-2.5 border border-[#D0D5DD] rounded" />
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#155EEF]" />
              <span>Xác nhận consent chia sẻ liên kết.</span>
            </label>
            <button type="submit" className="w-full h-8 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">Thêm liên kết</button>
          </form>
        </div>
      </div>
    </div>
  );
}

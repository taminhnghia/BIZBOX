import { useMemo, useState } from 'react';
import { GitFork, List, Network, Plus, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import { useBizbox360 } from '../context/Bizbox360Context';
import { canViewInterlink, queryInterlinks } from '../lib/bizbox360Engine';
import type { InterlinkEntityType } from '../data/bizbox360Types';

interface CanonicalOption {
  key: string;
  type: InterlinkEntityType;
  id: string;
  label: string;
}

export function InterlinkExplorerView() {
  const { toast, activeOrg, activeRole } = useApp();
  const { companies, clubs, powerTeams } = useEcosystem();
  const { interlinks, events, campaigns, addInterlink } = useBizbox360();

  const [view, setView] = useState<'graph' | 'list'>('graph');
  const [filterType, setFilterType] = useState<'all' | InterlinkEntityType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [visibilityMode, setVisibilityMode] = useState<'public' | 'member' | 'admin'>(
    activeRole === 'platform_admin' || activeRole === 'super_admin' ? 'admin' : 'member'
  );
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Build validated canonical entity selector options (no free-text IDs / orphans)
  const entityOptions = useMemo<CanonicalOption[]>(() => {
    const opts: CanonicalOption[] = [];
    companies.forEach((c) => opts.push({ key: `company:${c.id}`, type: 'company', id: c.id, label: c.tradingName }));
    clubs.forEach((cl) => opts.push({ key: `club:${cl.id}`, type: 'club', id: cl.id, label: cl.name }));
    powerTeams.forEach((pt) => opts.push({ key: `power_team:${pt.id}`, type: 'power_team', id: pt.id, label: pt.name }));
    events.forEach((ev) => opts.push({ key: `event:${ev.id}`, type: 'event', id: ev.id, label: ev.title }));
    campaigns.forEach((cp) => opts.push({ key: `campaign:${cp.id}`, type: 'campaign', id: cp.id, label: cp.title }));
    // Include existing referenced nodes so seeded graph stays fully valid
    const seen = new Set(opts.map((o) => o.key));
    interlinks.forEach((il) => {
      const sk = `${il.sourceType}:${il.sourceId}`;
      const tk = `${il.targetType}:${il.targetId}`;
      if (!seen.has(sk)) {
        seen.add(sk);
        opts.push({ key: sk, type: il.sourceType, id: il.sourceId, label: il.sourceLabel });
      }
      if (!seen.has(tk)) {
        seen.add(tk);
        opts.push({ key: tk, type: il.targetType, id: il.targetId, label: il.targetLabel });
      }
    });
    return opts;
  }, [companies, clubs, powerTeams, events, campaigns, interlinks]);

  const knownKeys = useMemo(() => new Set(entityOptions.map((o) => o.key)), [entityOptions]);

  const [selectedNodeKey, setSelectedNodeKey] = useState<string>(() => entityOptions[0]?.key || '');
  const [srcKey, setSrcKey] = useState<string>(() => `company:${companies[0]?.id || ''}`);
  const [tgtKey, setTgtKey] = useState<string>(() => `campaign:${campaigns[0]?.id || ''}`);
  const [newRel, setNewRel] = useState('SUPPORTS_CAMPAIGN');
  const [newVis, setNewVis] = useState<'public' | 'members' | 'private'>('public');
  const [consent, setConsent] = useState(false);

  const visibleLinks = useMemo(
    () =>
      interlinks.filter((il) =>
        canViewInterlink(il, { viewerType: visibilityMode, viewerOrgId: activeOrg.id, requireConsent: true })
      ),
    [interlinks, visibilityMode, activeOrg.id]
  );

  const filteredLinks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return visibleLinks.filter((il) => {
      if (filterType !== 'all' && il.sourceType !== filterType && il.targetType !== filterType) return false;
      if (q && !`${il.sourceLabel} ${il.targetLabel} ${il.relationType} ${il.evidenceRef}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [visibleLinks, filterType, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredLinks.length / pageSize));
  const pagedLinks = filteredLinks.slice((page - 1) * pageSize, page * pageSize);

  const uniqueNodes = useMemo(() => {
    const map = new Map<string, { key: string; type: InterlinkEntityType; id: string; label: string }>();
    filteredLinks.forEach((il) => {
      map.set(`${il.sourceType}:${il.sourceId}`, { key: `${il.sourceType}:${il.sourceId}`, type: il.sourceType, id: il.sourceId, label: il.sourceLabel });
      map.set(`${il.targetType}:${il.targetId}`, { key: `${il.targetType}:${il.targetId}`, type: il.targetType, id: il.targetId, label: il.targetLabel });
    });
    return Array.from(map.values());
  }, [filteredLinks]);

  const positionedNodes = useMemo(() => {
    return uniqueNodes.map((n, idx) => {
      const angle = (idx / Math.max(1, uniqueNodes.length)) * Math.PI * 2;
      return { ...n, x: 50 + Math.cos(angle) * 34, y: 50 + Math.sin(angle) * 34 };
    });
  }, [uniqueNodes]);

  const selectedObj = uniqueNodes.find((n) => n.key === selectedNodeKey) || uniqueNodes[0];
  const queryRes = useMemo(() => {
    if (!selectedObj) return { outgoing: [], incoming: [], all: [] };
    return queryInterlinks(visibleLinks, selectedObj.type, selectedObj.id, {
      viewerType: visibilityMode,
      viewerOrgId: activeOrg.id,
      requireConsent: true,
    });
  }, [visibleLinks, selectedObj, visibilityMode, activeOrg.id]);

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
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 Interlink Engine V2 · Phase 106</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">Trình khám phá Liên kết Thực thể (Permission-Aware)</h1>
          <p className="text-sm text-[#475467]">
            Xác thực tham chiếu thực thể chuẩn (chống orphan ID), tôn trọng consent/visibility và ẩn hoàn toàn bản ghi riêng tư khỏi đồ thị công khai.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Góc nhìn quyền truy cập"
            value={visibilityMode}
            onChange={(e) => setVisibilityMode(e.target.value as 'public' | 'member' | 'admin')}
            className="h-9 px-2.5 text-xs border border-[#D0D5DD] rounded bg-white"
          >
            <option value="public">Quyền xem: Public</option>
            <option value="member">Quyền xem: Member</option>
            <option value="admin">Quyền xem: Admin</option>
          </select>
          <div className="flex gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
            <button type="button" onClick={() => setView('graph')} className={`px-3 py-1.5 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer ${view === 'graph' ? 'bg-white text-[#101828]' : 'text-[#667085]'}`}>
              <Network className="w-3.5 h-3.5" /> Đồ thị
            </button>
            <button type="button" onClick={() => setView('list')} className={`px-3 py-1.5 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer ${view === 'list' ? 'bg-white text-[#101828]' : 'text-[#667085]'}`}>
              <List className="w-3.5 h-3.5" /> Danh sách
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-2.5" />
              <input
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm theo tên thực thể, quan hệ, chứng cứ..."
                className="w-full h-8 pl-8 pr-2.5 border border-[#D0D5DD] rounded"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value as 'all' | InterlinkEntityType);
                setPage(1);
              }}
              className="h-8 px-2 border border-[#D0D5DD] rounded bg-white"
            >
              <option value="all">Tất cả ({visibleLinks.length} liên kết)</option>
              {(['company', 'member', 'club', 'power_team', 'event', 'campaign', 'fund'] as const).map((tp) => (
                <option key={tp} value={tp}>{tp}</option>
              ))}
            </select>
          </div>

          {view === 'graph' ? (
            <svg viewBox="0 0 100 100" className="w-full h-[420px] bg-[#F5F7FA] rounded-lg border border-[#E4E7EC]" role="img" aria-label="BIZBOX Interlink Graph">
              {filteredLinks.map((il) => {
                const src = positionedNodes.find((n) => n.key === `${il.sourceType}:${il.sourceId}`);
                const tgt = positionedNodes.find((n) => n.key === `${il.targetType}:${il.targetId}`);
                if (!src || !tgt) return null;
                const highlight = selectedObj && (src.key === selectedObj.key || tgt.key === selectedObj.key);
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
                const active = selectedObj?.key === n.key;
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
            <div className="space-y-3">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left min-w-[600px]">
                  <thead className="bg-[#F5F7FA] border-b border-[#E4E7EC] text-[#475467]">
                    <tr>
                      <th className="py-2.5 px-3">Nguồn</th>
                      <th className="py-2.5 px-3">Quan hệ</th>
                      <th className="py-2.5 px-3">Đích</th>
                      <th className="py-2.5 px-3">Hiển thị</th>
                      <th className="py-2.5 px-3">Chứng cứ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {pagedLinks.map((il) => (
                      <tr key={il.id}>
                        <td className="py-2.5 px-3 font-semibold text-[#101828]">{il.sourceLabel} <span className="text-[10px] text-[#667085]">({il.sourceType})</span></td>
                        <td className="py-2.5 px-3 font-mono text-[#155EEF]">{il.relationType}</td>
                        <td className="py-2.5 px-3">{il.targetLabel} <span className="text-[10px] text-[#667085]">({il.targetType})</span></td>
                        <td className="py-2.5 px-3 font-mono">{il.visibility}</td>
                        <td className="py-2.5 px-3 font-mono text-[#667085]">{il.evidenceRef}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between text-xs text-[#667085]">
                <span>Trang {page}/{totalPages} ({filteredLinks.length} liên kết)</span>
                <div className="flex gap-1.5">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2.5 py-1 border border-[#D0D5DD] rounded disabled:opacity-40 cursor-pointer">Trước</button>
                  <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-2.5 py-1 border border-[#D0D5DD] rounded disabled:opacity-40 cursor-pointer">Sau</button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4 text-xs">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2">
            <p className="font-bold text-[#101828] flex items-center gap-1.5"><GitFork className="w-3.5 h-3.5 text-[#155EEF]" /> {selectedObj?.label || 'Chọn nút'}</p>
            <p className="text-[#667085]">Xuôi ({queryRes.outgoing.length}) · Ngược ({queryRes.incoming.length})</p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {queryRes.all.map((il) => (
                <div key={il.id} className="p-2 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
                  <p className="font-medium text-[#101828]">{il.sourceLabel} → {il.targetLabel}</p>
                  <p className="text-[11px] font-mono text-[#667085]">{il.relationType} · {il.visibility} · {il.evidenceRef}</p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const src = entityOptions.find((o) => o.key === srcKey);
              const tgt = entityOptions.find((o) => o.key === tgtKey);
              if (!src || !tgt) {
                toast('Vui lòng chọn thực thể nguồn và đích hợp lệ.', 'warning');
                return;
              }
              const res = addInterlink({
                sourceType: src.type,
                sourceId: src.id,
                sourceLabel: src.label,
                targetType: tgt.type,
                targetId: tgt.id,
                targetLabel: tgt.label,
                relationType: newRel.trim() || 'LINKED_TO',
                role: 'Validated Reference',
                evidenceRef: `ref-${Date.now().toString(36)}`,
                consent,
                visibility: newVis,
                ownerOrgId: activeOrg.id,
                knownKeys,
              });
              toast(res.ok ? 'Đã thêm liên kết Interlink hợp lệ.' : res.error || 'Không thể thêm', res.ok ? 'success' : 'warning');
              setConsent(false);
            }}
            className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2.5"
          >
            <p className="font-bold text-[#101828] flex items-center gap-1"><Plus className="w-3.5 h-3.5 text-[#155EEF]" /> Tạo liên kết (Selector chuẩn)</p>
            <select value={srcKey} onChange={(e) => setSrcKey(e.target.value)} className="w-full h-8 px-2 border border-[#D0D5DD] rounded bg-white">
              {entityOptions.map((o) => (
                <option key={o.key} value={o.key}>[{o.type}] {o.label}</option>
              ))}
            </select>
            <input value={newRel} onChange={(e) => setNewRel(e.target.value)} placeholder="Loại quan hệ" className="w-full h-8 px-2.5 border border-[#D0D5DD] rounded font-mono" />
            <select value={tgtKey} onChange={(e) => setTgtKey(e.target.value)} className="w-full h-8 px-2 border border-[#D0D5DD] rounded bg-white">
              {entityOptions.map((o) => (
                <option key={o.key} value={o.key}>[{o.type}] {o.label}</option>
              ))}
            </select>
            <select value={newVis} onChange={(e) => setNewVis(e.target.value as 'public' | 'members' | 'private')} className="w-full h-8 px-2 border border-[#D0D5DD] rounded bg-white">
              <option value="public">Visibility: Public</option>
              <option value="members">Visibility: Members</option>
              <option value="private">Visibility: Private (Org only)</option>
            </select>
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#155EEF]" />
              <span>Xác nhận consent chia sẻ liên kết ({activeOrg.name}).</span>
            </label>
            <button type="submit" className="w-full h-8 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">Thêm liên kết kiểm chứng</button>
          </form>
        </div>
      </div>
    </div>
  );
}

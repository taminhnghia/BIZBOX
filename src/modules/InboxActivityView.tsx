import { useMemo, useState } from 'react';
import {
  Archive,
  Bell,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  Inbox,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import { useBizbox360 } from '../context/Bizbox360Context';

export type InboxTab = 'inbox' | 'activity' | 'tasks' | 'approvals' | 'notifications';

interface UnifiedInboxItem {
  id: string;
  bucket: 'message' | 'rfq' | 'referral' | 'opportunity' | 'event' | 'approval' | 'campaign' | 'notification';
  priority: 'high' | 'normal' | 'low';
  title: string;
  detail: string;
  date: string;
  targetPath: string;
  unread: boolean;
}

export function InboxActivityView({ initialTab = 'inbox' }: { initialTab?: InboxTab }) {
  const { navigate, rfqs, notifications, orders, activeOrg } = useApp();
  const { referrals, opportunities, meetings } = useEcosystem();
  const { fundProposals, trustAppeals, events, campaigns, auditEvents } = useBizbox360();

  const [tab, setTab] = useState<InboxTab>(initialTab);
  const [filterBucket, setFilterBucket] = useState<string>('all');
  const [archivedIds, setArchivedIds] = useState<Set<string>>(() => new Set());
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());

  const items = useMemo<UnifiedInboxItem[]>(() => {
    const map = new Map<string, UnifiedInboxItem>();
    const add = (item: UnifiedInboxItem) => {
      if (!map.has(item.id)) map.set(item.id, item);
    };

    for (const fp of fundProposals.filter((f) => f.status === 'submitted')) {
      add({
        id: `apr-fund-${fp.id}`,
        bucket: 'approval',
        priority: 'high',
        title: `Chờ duyệt quỹ ${fp.fundId}: ${fp.title}`,
        detail: `Đề xuất ${fp.amountVnd.toLocaleString('vi-VN')} đ bởi ${fp.requesterName} (Maker-Checker)`,
        date: fp.createdAt,
        targetPath: '/fund/proposals',
        unread: true,
      });
    }
    for (const ta of trustAppeals.filter((a) => a.status === 'submitted' || a.status === 'under_review')) {
      add({
        id: `apr-trust-${ta.id}`,
        bucket: 'approval',
        priority: 'high',
        title: `Khiếu nại Trust (${ta.indexType}): ${ta.entityName}`,
        detail: ta.reason,
        date: ta.createdAt,
        targetPath: '/trust/appeals',
        unread: true,
      });
    }
    for (const r of rfqs.slice(0, 5)) {
      add({
        id: `rfq-${r.id}`,
        bucket: 'rfq',
        priority: 'normal',
        title: `RFQ: ${r.title}`,
        detail: `${r.itemSummary} · ${r.mode.toUpperCase()}`,
        date: r.deadline || '2026-12-22',
        targetPath: '/rfq',
        unread: false,
      });
    }
    for (const ref of referrals.slice(0, 4)) {
      add({
        id: `ref-${ref.id}`,
        bucket: 'referral',
        priority: 'normal',
        title: `Referral: ${ref.prospectLabel}`,
        detail: `Trạng thái ${ref.status} · Chỉ 1 cấp (không MLM)`,
        date: ref.createdAt,
        targetPath: '/referrals',
        unread: false,
      });
    }
    for (const op of opportunities.slice(0, 3)) {
      add({
        id: `opp-${op.id}`,
        bucket: 'opportunity',
        priority: 'low',
        title: `Cơ hội: ${op.title}`,
        detail: `${op.location} · ${op.status}`,
        date: op.deadline,
        targetPath: '/trade',
        unread: false,
      });
    }
    for (const ev of events.slice(0, 3)) {
      add({
        id: `evt-${ev.id}`,
        bucket: 'event',
        priority: 'low',
        title: `Sự kiện: ${ev.title}`,
        detail: `${ev.date} · ${ev.registeredCount}/${ev.capacity} đã đăng ký`,
        date: ev.date,
        targetPath: `/event/${ev.slug}`,
        unread: false,
      });
    }
    for (const c of campaigns.slice(0, 2)) {
      add({
        id: `cmp-${c.id}`,
        bucket: 'campaign',
        priority: 'low',
        title: `Chiến dịch: ${c.title}`,
        detail: `${c.city} · ${c.status}`,
        date: c.startDate,
        targetPath: '/community',
        unread: false,
      });
    }
    for (const n of notifications) {
      add({
        id: `notif-${n.id}`,
        bucket: 'notification',
        priority: n.read ? 'low' : 'normal',
        title: n.title,
        detail: `Thông báo hệ thống · ${activeOrg.name}`,
        date: n.time,
        targetPath: '/messages',
        unread: !n.read,
      });
    }
    for (const m of meetings.slice(0, 2)) {
      add({
        id: `mtg-${m.id}`,
        bucket: 'event',
        priority: 'normal',
        title: `Cuộc họp: ${m.title}`,
        detail: `${m.date} · ${m.location}`,
        date: m.date,
        targetPath: '/meetings',
        unread: false,
      });
    }
    for (const o of orders.slice(0, 2)) {
      add({
        id: `ord-${o.id}`,
        bucket: 'message',
        priority: 'normal',
        title: `Đơn hàng ${o.id}`,
        detail: `${o.totalGmvVnd.toLocaleString('vi-VN')} đ · ${o.approvalStatus}`,
        date: o.createdAt,
        targetPath: '/orders',
        unread: false,
      });
    }

    return Array.from(map.values());
  }, [fundProposals, trustAppeals, rfqs, referrals, opportunities, events, campaigns, notifications, meetings, orders, activeOrg.name]);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (archivedIds.has(item.id)) return false;
      if (tab === 'approvals') return item.bucket === 'approval';
      if (tab === 'tasks') return item.bucket === 'approval' || item.bucket === 'rfq' || item.bucket === 'referral';
      if (tab === 'notifications') return item.bucket === 'notification';
      if (filterBucket !== 'all' && item.bucket !== filterBucket) return false;
      return true;
    });
  }, [items, archivedIds, tab, filterBucket]);

  const unreadCount = items.filter((i) => !archivedIds.has(i.id) && i.unread && !readIds.has(i.id)).length;
  const approvalCount = items.filter((i) => !archivedIds.has(i.id) && i.bucket === 'approval').length;

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 V10.0 · Unified Business Inbox</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-1">Hộp thư, Phê duyệt & Hoạt động Hợp nhất</h1>
          <p className="text-sm text-[#475467] mt-1">
            Tổng hợp không trùng lặp cho <strong>{activeOrg.name}</strong> — {unreadCount} mục chưa đọc · {approvalCount} chờ phê duyệt.
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
          {[
            { id: 'inbox', label: 'Inbox', icon: Inbox },
            { id: 'approvals', label: `Approvals (${approvalCount})`, icon: ClipboardCheck },
            { id: 'tasks', label: 'Tasks', icon: CheckSquare },
            { id: 'activity', label: 'Activity', icon: Calendar },
            { id: 'notifications', label: 'Notifications', icon: Bell },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as InboxTab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded inline-flex items-center gap-1 cursor-pointer ${
                  tab === t.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'activity' ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-[#101828] mb-2">Dòng sự kiện kiểm toán (Audit & Activity Stream)</h2>
          {auditEvents.slice(0, 20).map((ev) => (
            <div key={ev.id} className="p-3 border border-[#E4E7EC] rounded flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] text-[#155EEF] font-semibold mr-2">{ev.domain}:{ev.action}</span>
                <span className="text-[#101828]">{ev.detail}</span>
              </div>
              <span className="text-[#667085] font-mono">{ev.at}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {tab === 'inbox' && (
            <div className="flex flex-wrap gap-2 text-xs">
              {['all', 'approval', 'rfq', 'referral', 'opportunity', 'event', 'campaign', 'notification'].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setFilterBucket(b)}
                  className={`px-3 py-1.5 rounded border cursor-pointer font-medium ${
                    filterBucket === b ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#E4E7EC] hover:border-[#155EEF]'
                  }`}
                >
                  {b === 'all' ? 'Tất cả' : b}
                </button>
              ))}
            </div>
          )}

          <div className="bg-white border border-[#E4E7EC] rounded-lg divide-y divide-[#E4E7EC]">
            {visibleItems.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#667085]">Không có mục nào trong bộ lọc hiện tại.</div>
            ) : (
              visibleItems.map((item) => {
                const isUnread = item.unread && !readIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-4 flex flex-wrap items-center justify-between gap-3 text-xs ${
                      isUnread ? 'bg-[#EFF8FF]/60' : 'bg-white'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {item.priority === 'high' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#B42318]">
                            <ShieldAlert className="w-3 h-3" /> Ưu tiên cao
                          </span>
                        )}
                        <span className="font-mono text-[10px] uppercase text-[#155EEF] font-semibold">{item.bucket}</span>
                        <span className="text-[#667085] font-mono text-[10px]">{item.date}</span>
                      </div>
                      <p className={`text-sm ${isUnread ? 'font-bold text-[#101828]' : 'font-semibold text-[#344054]'}`}>{item.title}</p>
                      <p className="text-[#475467]">{item.detail}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setReadIds((prev) => new Set(prev).add(item.id));
                          navigate(item.targetPath);
                        }}
                        className="h-8 px-3 bg-[#155EEF] text-white font-semibold rounded inline-flex items-center gap-1 cursor-pointer"
                      >
                        Mở <ArrowRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setArchivedIds((prev) => new Set(prev).add(item.id))}
                        className="h-8 px-2.5 border border-[#D0D5DD] text-[#475467] rounded hover:border-[#101828] cursor-pointer"
                        title="Lưu trữ"
                        aria-label="Lưu trữ"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

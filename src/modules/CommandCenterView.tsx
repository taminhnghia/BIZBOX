import { useState } from 'react';
import {
  Activity,
  Briefcase,
  Building2,
  Calendar,
  HeartHandshake,
  LayoutDashboard,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEcosystem } from '../context/EcosystemContext';
import { useBizbox360 } from '../context/Bizbox360Context';

type DashboardRole =
  | 'business_owner'
  | 'procurement'
  | 'seller'
  | 'manufacturer'
  | 'service_provider'
  | 'club_leader'
  | 'event_organizer'
  | 'community_manager'
  | 'platform_admin';

const ROLE_LABELS: Record<DashboardRole, string> = {
  business_owner: 'Chủ doanh nghiệp',
  procurement: 'Quản lý mua hàng',
  seller: 'Nhà bán hàng',
  manufacturer: 'Nhà sản xuất',
  service_provider: 'Nhà cung cấp dịch vụ',
  club_leader: 'Ban điều hành CLB',
  event_organizer: 'Nhà tổ chức sự kiện',
  community_manager: 'Quản lý cộng đồng',
  platform_admin: 'Quản trị nền tảng',
};

export function CommandCenterView() {
  const { navigate, activeOrg, orders, rfqs, dynamicCatalog } = useApp();
  const { referrals, opportunities, clubs, meetings } = useEcosystem();
  const { events, campaigns, contributions, fundProposals, trustAppeals, interlinks } = useBizbox360();

  const [roleView, setRoleView] = useState<DashboardRole>('business_owner');
  const [widgets, setWidgets] = useState({
    pipeline: true,
    procurement: true,
    network: true,
    events: true,
    community: true,
  });

  const toggleWidget = (key: keyof typeof widgets) =>
    setWidgets((prev) => ({ ...prev, [key]: !prev[key] }));

  const totalOrderValue = orders.reduce((s, o) => s + o.totalGmvVnd, 0);
  const pendingApprovals = fundProposals.filter((f) => f.status === 'submitted').length + trustAppeals.filter((t) => t.status === 'submitted').length;

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 · Trung tâm điều hành doanh nghiệp</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-1">Bảng điều khiển hợp nhất — {activeOrg.name}</h1>
          <p className="text-sm text-[#475467] mt-1">
            Số liệu được tính trực tiếp từ trạng thái trải nghiệm cục bộ. Không bịa chỉ số vận hành trực tuyến.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            aria-label="Chọn góc nhìn vai trò"
            value={roleView}
            onChange={(e) => setRoleView(e.target.value as DashboardRole)}
            className="h-9 px-3 border border-[#D0D5DD] rounded-md bg-white font-semibold text-[#101828]"
          >
            {(Object.keys(ROLE_LABELS) as DashboardRole[]).map((r) => (
              <option key={r} value={r}>
                Góc nhìn: {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => navigate('/inbox')}
            className="h-9 px-3.5 bg-[#155EEF] text-white font-semibold rounded-md cursor-pointer"
          >
            Mở Hộp thư doanh nghiệp ({pendingApprovals})
          </button>
        </div>
      </div>

      {/* Configurable widgets bar */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg px-4 py-3 flex flex-wrap items-center gap-3 text-xs">
        <span className="font-semibold text-[#101828] inline-flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#155EEF]" /> Tùy chỉnh khối hiển thị:
        </span>
        {(
          [
            ['pipeline', 'Cơ hội & Danh mục'],
            ['procurement', 'Thu mua'],
            ['network', 'Mạng lưới'],
            ['events', 'Sự kiện'],
            ['community', 'Cộng đồng'],
          ] as [keyof typeof widgets, string][]
        ).map(([k, lbl]) => (
          <label key={k} className="inline-flex items-center gap-1.5 cursor-pointer text-[#475467]">
            <input type="checkbox" checked={widgets[k]} onChange={() => toggleWidget(k)} className="accent-[#155EEF]" />
            <span>{lbl}</span>
          </label>
        ))}
      </div>

      {/* Top KPI Row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {[
          { label: 'Giá trị đơn DEMO', value: `${totalOrderValue.toLocaleString('vi-VN')} đ`, path: '/orders', icon: Briefcase },
          { label: 'RFQ & Cơ hội mở', value: `${rfqs.length + opportunities.length}`, path: '/trade', icon: Activity },
          { label: 'Chờ phê duyệt', value: `${pendingApprovals}`, path: '/approvals', icon: LayoutDashboard },
          { label: 'Liên kết Interlink', value: `${interlinks.length}`, path: '/interlink', icon: Users },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => navigate(kpi.path)}
              className="text-left bg-white border border-[#E4E7EC] rounded-lg p-5 hover:border-[#155EEF] cursor-pointer"
            >
              <div className="flex items-center justify-between text-[#667085]">
                <span>{kpi.label}</span>
                <Icon className="w-4 h-4 text-[#155EEF]" />
              </div>
              <p className="text-2xl font-bold font-mono text-[#101828] mt-1.5">{kpi.value}</p>
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-5 text-xs">
        {widgets.pipeline && (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#155EEF]" /> Cơ hội kinh doanh & Danh mục ({ROLE_LABELS[roleView]})
            </h2>
            <p className="text-[#475467]">
              Sản phẩm đang quản lý: <strong>{dynamicCatalog.products.length}</strong> · Cơ hội giao thương: <strong>{opportunities.length}</strong> · Giới thiệu một cấp: <strong>{referrals.length}</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => navigate('/seller')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Không gian nhà cung cấp</button>
              <button type="button" onClick={() => navigate('/trade')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Trung tâm giao thương</button>
              <button type="button" onClick={() => navigate('/entitlements')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Gói & Quyền lợi</button>
            </div>
          </div>
        )}

        {widgets.procurement && (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#101828]">Thu mua & Đơn hàng</h2>
            <p className="text-[#475467]">
              Tổng số yêu cầu báo giá: <strong>{rfqs.length}</strong> · Đơn hàng mẫu của tổ chức: <strong>{orders.length}</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => navigate('/buyer')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Không gian thu mua</button>
              <button type="button" onClick={() => navigate('/one-request')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Một yêu cầu</button>
              <button type="button" onClick={() => navigate('/search')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Tìm kiếm toàn hệ thống</button>
            </div>
          </div>
        )}

        {widgets.network && (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#101828]">Mạng lưới, Câu lạc bộ & Cuộc họp</h2>
            <p className="text-[#475467]">
              Câu lạc bộ doanh nhân: <strong>{clubs.length}</strong> · Cuộc họp đã lên lịch: <strong>{meetings.length}</strong> · Giới thiệu: <strong>{referrals.length}</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => navigate('/clubs')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Câu lạc bộ doanh nhân</button>
              <button type="button" onClick={() => navigate('/trust')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Trung tâm tín nhiệm</button>
              <button type="button" onClick={() => navigate('/integrations')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Cổng tích hợp</button>
            </div>
          </div>
        )}

        {(widgets.events || widgets.community) && (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#FF7500]" />
              <HeartHandshake className="w-4 h-4 text-[#067647]" /> Sự kiện & Cộng đồng
            </h2>
            <p className="text-[#475467]">
              Sự kiện hợp nhất: <strong>{events.length}</strong> · Chiến dịch cộng đồng: <strong>{campaigns.length}</strong> · Đóng góp CON01–15: <strong>{contributions.length}</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => navigate('/events')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Sự kiện</button>
              <button type="button" onClick={() => navigate('/community')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Tác động cộng đồng</button>
              <button type="button" onClick={() => navigate('/admin')} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium hover:border-[#155EEF] cursor-pointer">Trung tâm quản trị</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

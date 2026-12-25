import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildBusinessInsights, computeUniverseInventory } from '../lib/businessUniverseEngine';

export type InsightsTab = 'overview' | 'industries' | 'geography' | 'products' | 'supply-chains';

export function BusinessInsightsView({ initialTab = 'overview' }: { initialTab?: InsightsTab }) {
  const { navigate } = useApp();
  const insights = useMemo(() => buildBusinessInsights(), []);
  const inventory = useMemo(() => computeUniverseInventory(), []);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#155EEF] uppercase tracking-wide">BIZBOX 360 V10.1 · Business Data Intelligence</p>
            <h1 className="text-2xl font-bold text-[#101828] mt-1">Khám phá Độ phủ Dữ liệu & Hệ sinh thái</h1>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'overview', label: 'Tổng quan', path: '/insights' },
              { id: 'industries', label: 'Ngành hàng', path: '/insights/industries' },
              { id: 'geography', label: 'Địa lý', path: '/insights/geography' },
              { id: 'products', label: 'Sản phẩm', path: '/insights/products' },
              { id: 'supply-chains', label: 'Chuỗi cung ứng', path: '/insights/supply-chains' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(t.path)}
                className={`h-8 px-3 rounded border font-semibold cursor-pointer ${
                  initialTab === t.id ? 'bg-[#101828] text-white border-[#101828]' : 'bg-white text-[#475467] border-[#E4E7EC]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-xs text-[#475467] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-[#155EEF] shrink-0" />
          <span>{insights.disclaimer} Ngày báo cáo: <strong>{insights.reportingDate}</strong>.</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
        {[
          { label: 'Ngành kinh tế', val: insights.totals.industries },
          { label: 'Doanh nghiệp (mẫu)', val: insights.totals.companiesDemo },
          { label: 'Thương hiệu', val: insights.totals.brands },
          { label: 'Vai trò đội nhóm còn trống', val: insights.powerTeamRoleCoverage.openGapRoles },
          { label: 'Tư liệu hình ảnh có nguồn', val: insights.totals.mediaRecords },
        ].map((k) => (
          <div key={k.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
            <p className="text-[#667085]">{k.label}</p>
            <p className="text-2xl font-bold font-mono text-[#101828] mt-1">{k.val}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {(initialTab === 'overview' || initialTab === 'industries') && (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6">
            <h2 className="text-sm font-bold text-[#101828] mb-4">Phân bổ 40 Ngành theo Khối kinh tế</h2>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={insights.byGroup}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="group" tick={{ fontSize: 11, fill: '#475467' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475467' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Số ngành" fill="#155EEF" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {(initialTab === 'overview' || initialTab === 'geography') && (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6">
            <h2 className="text-sm font-bold text-[#101828] mb-4">Điểm Địa lý Doanh nghiệp / KCN theo Vùng</h2>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={insights.geoByRegion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="region" tick={{ fontSize: 12, fill: '#475467' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#475467' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Điểm tham khảo" fill="#FF7500" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {(initialTab === 'products' || initialTab === 'supply-chains' || initialTab === 'overview') && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 overflow-x-auto text-xs space-y-3">
          <h2 className="text-sm font-bold text-[#101828]">Tổng hợp Độ phủ & Khoảng trống Dữ liệu (Dataset Coverage)</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {inventory.rows.map((r) => (
              <div key={r.domainLabel} className="p-3.5 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md space-y-1">
                <p className="font-semibold text-[#101828]">{r.domainLabel}</p>
                <p className="font-mono text-[#155EEF] font-bold">{r.actual} / {r.target}</p>
                <p className="text-[11px] text-[#667085]">{r.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

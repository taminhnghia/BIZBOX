import { useState } from 'react';
import { Building2, QrCode, Repeat, Users, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../lib/tokens';
import { QrCodeSvg } from '../components/QrCodeSvg';

export function BusinessCenterView() {
  const {
    activeOrg,
    assets,
    addAsset,
    groupBuys,
    joinGroupBuy,
    recurring,
    toggleRecurringStatus,
    adjustRecurringQty,
  } = useApp();

  const [tab, setTab] = useState<'org' | 'assets' | 'twin' | 'supply'>('org');
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetCat, setNewAssetCat] = useState('Computers');
  const [newAssetLoc, setNewAssetLoc] = useState(activeOrg.branches[0]?.name ?? 'Trụ sở chính');
  const [newAssetVal, setNewAssetVal] = useState(18_500_000);

  const handleAddAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetName.trim()) return;
    addAsset({
      code: `NV-NEW-${Math.floor(1000 + Math.random() * 8999)}`,
      name: newAssetName.trim(),
      category: newAssetCat,
      location: newAssetLoc,
      branchId: activeOrg.branches[0]?.id ?? 'br-hcm',
      assignedTo: 'Dùng chung',
      purchaseDate: '2026-12-22',
      warrantyUntil: '2028-12-22',
      nextMaintenance: '2027-06-22',
      valueVnd: newAssetVal,
      condition: 'Tốt',
    });
    setNewAssetName('');
  };

  const totalHeadcount = activeOrg.branches.reduce((s, b) => s + b.headcount, 0);
  const totalArea = activeOrg.branches.reduce((s, b) => s + b.areaM2, 0);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#155EEF]">{activeOrg.type} · MST {activeOrg.taxCode}</p>
          <h1 className="text-2xl font-bold text-[#101828] mt-0.5">{activeOrg.name}</h1>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
          {[
            { id: 'org', label: 'Tổ chức & Chi nhánh' },
            { id: 'assets', label: 'Tài sản & Mã QR' },
            { id: 'twin', label: 'Office Digital Twin' },
            { id: 'supply', label: 'Mua chung & Định kỳ' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                tab === t.id ? 'bg-white text-[#101828] shadow-xs' : 'text-[#667085]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'org' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#155EEF]" />
              Chi nhánh & Địa điểm hoạt động
            </h2>
            <div className="divide-y divide-[#E4E7EC]">
              {activeOrg.branches.map((br) => (
                <div key={br.id} className="py-3.5 flex flex-wrap justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#101828]">{br.name}</p>
                    <p className="text-[#667085] mt-0.5">{br.address}</p>
                  </div>
                  <div className="text-right font-mono tabular-nums text-[#475467]">
                    <p>{br.headcount} nhân sự</p>
                    <p>{br.areaM2} m²</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828]">Phòng ban & Trung tâm Chi phí</h2>
            <ul className="divide-y divide-[#E4E7EC] text-xs">
              {activeOrg.departments.map((dept, i) => (
                <li key={dept} className="py-2.5 flex justify-between">
                  <span className="font-medium text-[#101828]">{dept}</span>
                  <span className="font-mono text-[#667085]">CC-0{i + 1}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === 'assets' && (
        <div className="space-y-6">
          <form onSubmit={handleAddAsset} className="bg-white border border-[#E4E7EC] rounded-lg p-5 grid sm:grid-cols-5 gap-3 items-end text-xs">
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#101828] mb-1">Tên tài sản mới</label>
              <input
                type="text"
                required
                value={newAssetName}
                onChange={(e) => setNewAssetName(e.target.value)}
                placeholder="VD: Màn hình Dell 27 inch 4K"
                className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium text-[#101828] mb-1">Nhóm</label>
              <select value={newAssetCat} onChange={(e) => setNewAssetCat(e.target.value)} className="w-full h-9 px-2 border border-[#D0D5DD] rounded-md bg-white">
                <option>Computers</option>
                <option>Office Furniture</option>
                <option>Air Conditioning</option>
                <option>Printers</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#101828] mb-1">Giá trị (VND)</label>
              <input
                type="number"
                value={newAssetVal}
                onChange={(e) => setNewAssetVal(Number(e.target.value) || 0)}
                className="w-full h-9 px-2 border border-[#D0D5DD] rounded-md font-mono"
              />
            </div>
            <button type="submit" className="h-9 bg-[#155EEF] text-white font-semibold rounded-md inline-flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Đăng ký
            </button>
          </form>

          <div className="grid md:grid-cols-2 gap-4">
            {assets.map((ast) => (
              <div key={ast.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex gap-4 items-start">
                <div className="shrink-0 text-center">
                  <QrCodeSvg code={ast.code} size={74} />
                  <p className="text-[10px] font-mono text-[#667085] mt-1">{ast.code}</p>
                </div>
                <div className="min-w-0 flex-1 space-y-1 text-xs">
                  <div className="flex justify-between gap-2">
                    <h3 className="font-bold text-[#101828]">{ast.name}</h3>
                    <span className={`font-semibold shrink-0 ${ast.condition === 'Cần bảo trì' ? 'text-[#B54708]' : ast.condition === 'Chờ thanh lý' ? 'text-[#B42318]' : 'text-[#067647]'}`}>
                      {ast.condition}
                    </span>
                  </div>
                  <p className="text-[#475467]">{ast.category} · {ast.location}</p>
                  <p className="text-[#667085]">Người giữ: {ast.assignedTo}</p>
                  <p className="text-[#667085]">BH đến: {ast.warrantyUntil} · Bảo trì kế: {ast.nextMaintenance}</p>
                  <p className="font-mono tabular-nums font-semibold text-[#101828] pt-1">{formatVND(ast.valueVnd)}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#667085] flex items-center gap-1">
            <QrCode className="w-3.5 h-3.5" /> Nhãn QR vector SVG được sinh xác định (deterministic) phục vụ kiểm kê nội bộ trong môi trường DEMO.
          </p>
        </div>
      )}

      {tab === 'twin' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Tổng diện tích văn phòng', value: `${totalArea} m²`, note: `${activeOrg.branches.length} địa điểm` },
              { label: 'Tổng nhân sự', value: String(totalHeadcount), note: `${(totalArea / Math.max(1, totalHeadcount)).toFixed(1)} m²/nhân sự` },
              { label: 'Tổng tài sản ghi nhận', value: String(assets.length), note: formatVND(assets.reduce((s, a) => s + a.valueVnd, 0)) },
              { label: 'Tài sản cần hành động', value: String(assets.filter((a) => a.condition !== 'Tốt').length), note: 'Bảo trì hoặc thanh lý' },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
                <p className="text-xs text-[#667085]">{k.label}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#101828] mt-1">{k.value}</p>
                <p className="text-[11px] text-[#667085] mt-1">{k.note}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#101828]">Khuyến nghị vận hành từ hồ sơ Digital Twin</h2>
            <ul className="divide-y divide-[#E4E7EC] text-xs text-[#475467]">
              <li className="py-3">
                <strong className="text-[#101828]">Lịch bảo trì sắp đến hạn:</strong> Điều hòa âm trần Daikin #2 cần kiểm tra gas & vệ sinh trước 12/01/2027.
              </li>
              <li className="py-3">
                <strong className="text-[#101828]">Cơ hội thu hồi vốn:</strong> Máy in Ricoh SP 3710 tại Chi nhánh Hà Nội đã hết bảo hành — đề xuất đăng lên Chợ thanh lý tuần hoàn.
              </li>
              <li className="py-3">
                <strong className="text-[#101828]">Tối ưu tiêu hao:</strong> Gộp giấy in A4 và cà phê ROAR sang chương trình Mua chung theo tòa nhà để tiết kiệm 14–19% đơn giá.
              </li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'supply' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#155EEF]" />
              Mua chung theo tòa nhà
            </h2>
            {groupBuys.map((gb) => {
              const pct = Math.min(100, Math.round((gb.currentUnits / gb.targetUnits) * 100));
              return (
                <div key={gb.id} className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-2 text-xs">
                  <p className="font-bold text-[#101828]">{gb.title}</p>
                  <p className="text-[#667085]">{gb.building} · Bạn đã đăng ký: {gb.joinedUnits} đơn vị</p>
                  <div className="h-2 bg-[#E4E7EC] rounded overflow-hidden">
                    <div className="h-full bg-[#155EEF]" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-mono tabular-nums">{gb.currentUnits}/{gb.targetUnits} ({pct}%)</span>
                    <button
                      type="button"
                      onClick={() => joinGroupBuy(gb.id, 10)}
                      className="h-7 px-3 bg-[#101828] text-white rounded text-[11px] font-medium cursor-pointer"
                    >
                      +10 đơn vị
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
              <Repeat className="w-4 h-4 text-[#FF7500]" />
              Hợp đồng cung ứng định kỳ
            </h2>
            <div className="divide-y divide-[#E4E7EC]">
              {recurring.map((r) => (
                <div key={r.id} className="py-3.5 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#101828]">{r.title}</p>
                      <p className="text-[#667085]">{r.supplierName} · {r.cadence} · Giao kế: {r.nextDelivery}</p>
                    </div>
                    <span className={`font-semibold ${r.status === 'active' ? 'text-[#067647]' : 'text-[#B54708]'}`}>
                      {r.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono tabular-nums font-bold">
                      {formatVND(r.estimatedVnd)} (×{r.qtyMultiplier})
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustRecurringQty(r.id, -0.5)}
                        className="h-7 px-2 border border-[#D0D5DD] rounded cursor-pointer"
                      >
                        -SL
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustRecurringQty(r.id, 0.5)}
                        className="h-7 px-2 border border-[#D0D5DD] rounded cursor-pointer"
                      >
                        +SL
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleRecurringStatus(r.id)}
                        className="h-7 px-3 border border-[#D0D5DD] rounded font-medium cursor-pointer"
                      >
                        {r.status === 'active' ? 'Tạm dừng' : 'Kích hoạt'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

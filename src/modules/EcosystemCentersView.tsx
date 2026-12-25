import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Megaphone,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CUSTOMER_SEGMENTS, DEMO_SCENARIOS } from '../data/seedV3';
import { slugify } from '../lib/router';
import { formatVND } from '../lib/tokens';

// 15.1 Brand Center (/brands)
export function BrandCenterView() {
  const { catalog, navigate, toast } = useApp();
  const [reportBrand, setReportBrand] = useState('');
  const [reportNote, setReportNote] = useState('');

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportBrand.trim() || !reportNote.trim()) return;
    toast(`Đã ghi nhận báo cáo nghi vấn hàng giả cho "${reportBrand}" (DEMO — chuyển đội Kiểm duyệt).`, 'info');
    setReportBrand('');
    setReportNote('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1.5">
        <p className="text-xs font-semibold text-[#155EEF] uppercase">Trung tâm thương hiệu</p>
        <h1 className="text-2xl font-bold text-[#101828]">Trung tâm Quản trị Thương hiệu & Hồ sơ Ủy quyền</h1>
        <p className="text-sm text-[#475467]">
          Huy hiệu xác thực gian hàng chính hãng luôn tách biệt hoàn toàn với gói thuê bao trả phí và ngân sách quảng cáo.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {catalog.brands.map((b) => (
          <div key={b.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-bold text-[#101828]">{b.name}</h2>
              {b.isOfficialVerified && <ShieldCheck className="w-4 h-4 text-[#067647] shrink-0" />}
            </div>
            <p className="text-[#475467]">Xuất xứ: {b.country}</p>
            <p className="text-[#475467]">Hồ sơ ủy quyền: <span className="font-mono">{b.docRef || 'Chưa nộp'}</span></p>
            <p className="text-[#667085]">Phạm vi: {b.authorizationScope || 'Đang thẩm định'} · Hết hạn: {b.authorizationExpiry || '—'}</p>
            <button
              type="button"
              onClick={() => navigate(`/mall/${slugify(b.name)}`)}
              className="mt-2 h-8 px-3 border border-[#155EEF] text-[#155EEF] font-semibold rounded hover:bg-[#155EEF]/5 cursor-pointer"
            >
              Mở Gian hàng chính hãng
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleReport} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3 text-xs max-w-2xl">
        <h2 className="text-sm font-bold text-[#101828]">Báo cáo nghi vấn hàng giả / vi phạm ủy quyền (DEMO)</h2>
        <input value={reportBrand} onChange={(e) => setReportBrand(e.target.value)} placeholder="Tên thương hiệu hoặc URL sản phẩm" className="w-full h-9 px-3 border border-[#D0D5DD] rounded" />
        <textarea rows={2} value={reportNote} onChange={(e) => setReportNote(e.target.value)} placeholder="Mô tả dấu hiệu nghi vấn..." className="w-full p-3 border border-[#D0D5DD] rounded" />
        <button type="submit" className="h-9 px-4 bg-[#101828] text-white font-semibold rounded cursor-pointer">
          Gửi báo cáo kiểm duyệt
        </button>
      </form>
    </div>
  );
}

// 15.5 Distribution Marketplace (/distribution)
export function DistributionMarketplaceView() {
  const { distributionOpps, applyDistributionOpp } = useApp();
  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1">
        <p className="text-xs font-semibold text-[#155EEF] uppercase">Sàn phân phối</p>
        <h1 className="text-2xl font-bold text-[#101828]">Sàn Cơ hội Đại lý, Nhà phân phối & Đối tác gia công</h1>
        <p className="text-sm text-[#475467]">Kết nối trực tiếp thương hiệu và nhà máy với đơn vị phân phối khu vực (dữ liệu trải nghiệm).</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {distributionOpps.map((op) => (
          <div key={op.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3 text-xs">
            <div>
              <p className="text-[11px] font-semibold text-[#155EEF] uppercase">{op.type.replace('_', ' ')} · {op.region}</p>
              <h2 className="text-base font-bold text-[#101828] mt-1">{op.brandOrFactoryName}</h2>
            </div>
            <p className="text-[#475467]">{op.marginNote}</p>
            <p className="text-[#667085]">Yêu cầu: {op.requirements}</p>
            <p className="font-mono font-semibold text-[#101828]">Cam kết tối thiểu: {formatVND(op.minCommitmentVnd)}</p>
            <button
              type="button"
              disabled={op.status !== 'open'}
              onClick={() => applyDistributionOpp(op.id)}
              className={`mt-auto h-9 rounded font-semibold cursor-pointer ${op.status === 'open' ? 'bg-[#155EEF] text-white' : 'bg-[#F5F7FA] text-[#067647] border border-[#067647]'}`}
            >
              {op.status === 'open' ? 'Đăng ký làm đối tác (DEMO)' : 'Đã gửi hồ sơ đăng ký'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 17.4 Building Marketplace (/building)
export function BuildingMarketplaceView() {
  const { buildingNotices, groupBuys, joinGroupBuy, navigate, activeOrg } = useApp();
  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1">
        <p className="text-xs font-semibold text-[#155EEF] uppercase">Sàn dịch vụ tòa nhà</p>
        <h1 className="text-2xl font-bold text-[#101828]">Không gian Tòa nhà & Cộng đồng Khách thuê</h1>
        <p className="text-sm text-[#475467]">
          Tổ chức hiện tại: <strong>{activeOrg.name}</strong> · Dữ liệu giao dịch từng khách thuê được cô lập riêng biệt.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-[#101828]">Thông báo Ban quản lý tòa nhà</h2>
          <div className="divide-y divide-[#E4E7EC] bg-white border border-[#E4E7EC] rounded-lg">
            {buildingNotices.map((n) => (
              <div key={n.id} className="p-4 text-xs flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#101828]">{n.title}</p>
                  <p className="text-[#667085] mt-0.5">{n.buildingName} · {n.category}</p>
                </div>
                <span className="font-mono text-[#667085] shrink-0">{n.date}</span>
              </div>
            ))}
          </div>

          <h2 className="text-base font-bold text-[#101828] pt-2">Chiến dịch Mua chung theo Tòa nhà</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {groupBuys.map((gb) => {
              const pct = Math.min(100, Math.round((gb.currentUnits / gb.targetUnits) * 100));
              return (
                <div key={gb.id} className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2 text-xs">
                  <p className="font-semibold text-[#101828]">{gb.title}</p>
                  <p className="text-[#667085]">{gb.building} · Hạn: {gb.deadline}</p>
                  <p className="font-mono text-[#155EEF] font-bold">{formatVND(gb.unitPriceGroupVnd)} <span className="text-[#667085] font-normal line-through">{formatVND(gb.unitPriceNormalVnd)}</span></p>
                  <div className="w-full h-2 bg-[#E4E7EC] rounded overflow-hidden">
                    <div className="h-full bg-[#FF7500]" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-[11px]">{gb.currentUnits}/{gb.targetUnits} đơn vị ({pct}%)</span>
                    <button type="button" onClick={() => joinGroupBuy(gb.id, 5)} className="h-7 px-2.5 bg-[#101828] text-white rounded text-[11px] font-semibold cursor-pointer">
                      +5 đơn vị
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3 text-xs h-fit">
          <h2 className="text-sm font-bold text-[#101828] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#155EEF]" /> Tiện ích nhanh cho khách thuê
          </h2>
          <div className="space-y-2">
            <button type="button" onClick={() => navigate('/services')} className="w-full text-left p-3 border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer">
              <p className="font-semibold text-[#101828]">Gọi nhà thầu bảo trì đã duyệt</p>
              <p className="text-[#667085]">Vệ sinh, điện lạnh, mạng LAN theo SLA tòa nhà</p>
            </button>
            <button type="button" onClick={() => navigate('/space')} className="w-full text-left p-3 border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer">
              <p className="font-semibold text-[#101828]">Đặt phòng họp chia sẻ tức thì</p>
              <p className="text-[#667085]">Lịch trống trực tiếp & thanh toán nội bộ mô phỏng</p>
            </button>
            <button type="button" onClick={() => navigate('/supply')} className="w-full text-left p-3 border border-[#E4E7EC] rounded hover:border-[#155EEF] cursor-pointer">
              <p className="font-semibold text-[#101828]">Quản lý cung ứng định kỳ</p>
              <p className="text-[#667085]">Nước uống, giấy in, pantry định kỳ hàng tháng</p>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

// 17.2 Multi-service Project Room (/project-room)
export function ProjectRoomView() {
  const { projectRooms, addProjectRoom, toggleProjectMilestone, activeOrg } = useApp();
  const [newTitle, setNewTitle] = useState('');
  const [newBudget, setNewBudget] = useState(200_000_000);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addProjectRoom({
      title: newTitle.trim(),
      type: 'office_setup',
      budgetVnd: Math.max(10_000_000, newBudget),
      actualCommittedVnd: 0,
      status: 'planning',
      milestones: [
        { id: `ms-${Date.now()}-1`, title: 'Khảo sát hiện trạng & chốt layout', dueDate: '2027-01-15', supplierName: 'Đang chọn thầu', costVnd: 15_000_000, status: 'todo' },
        { id: `ms-${Date.now()}-2`, title: 'Thi công & lắp đặt thiết bị', dueDate: '2027-02-01', supplierName: 'Đang chọn thầu', costVnd: Math.round(newBudget * 0.6), status: 'todo' },
      ],
      changeRequests: [],
    });
    setNewTitle('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1">
        <p className="text-xs font-semibold text-[#155EEF] uppercase">Không gian dự án đa nhà thầu</p>
        <h1 className="text-2xl font-bold text-[#101828]">Phòng Dự án Đa nhà thầu (Lắp đặt / Cải tạo / Di dời văn phòng)</h1>
        <p className="text-sm text-[#475467]">Tổ chức: <strong>{activeOrg.name}</strong> · Theo dõi ngân sách, cột mốc, nhà cung cấp và yêu cầu thay đổi.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white border border-[#E4E7EC] rounded-lg p-4 flex flex-wrap gap-3 text-xs">
        <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Tên dự án mới (VD: Di dời chi nhánh Quận 3)" className="flex-1 min-w-[240px] h-9 px-3 border border-[#D0D5DD] rounded" />
        <input type="number" value={newBudget} onChange={(e) => setNewBudget(Number(e.target.value))} className="w-48 h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
        <button type="submit" className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
          Tạo không gian dự án
        </button>
      </form>

      <div className="space-y-5">
        {projectRooms.length === 0 ? (
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-8 text-center text-xs text-[#667085]">
            Tổ chức hiện tại chưa có dự án nào.
          </div>
        ) : (
          projectRooms.map((room) => (
            <div key={room.id} className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#101828]">{room.title}</h2>
                  <p className="text-xs text-[#667085]">{room.type} · Trạng thái: {room.status}</p>
                </div>
                <div className="text-right text-xs font-mono">
                  <p>Ngân sách: <strong>{formatVND(room.budgetVnd)}</strong></p>
                  <p className="text-[#155EEF]">Đã cam kết: <strong>{formatVND(room.actualCommittedVnd)}</strong></p>
                </div>
              </div>
              <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded text-xs">
                {room.milestones.map((m) => (
                  <div key={m.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#101828]">{m.title}</p>
                      <p className="text-[#667085]">{m.supplierName} · Hạn: {m.dueDate}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono">{formatVND(m.costVnd)}</span>
                      <button
                        type="button"
                        onClick={() => toggleProjectMilestone(room.id, m.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                          m.status === 'done'
                            ? 'bg-[#067647] text-white'
                            : m.status === 'in_progress'
                            ? 'bg-[#155EEF] text-white'
                            : 'bg-[#F5F7FA] text-[#475467] border border-[#D0D5DD]'
                        }`}
                      >
                        {m.status}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// 18.1 Dedicated Demand Exchange (/demand)
export function DemandExchangeView() {
  const { rfqs, addRfq, activeOrg, navigate } = useApp();
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'multi_product' | 'service' | 'office' | 'project' | 'recurring'>('multi_product');
  const [budget, setBudget] = useState(50_000_000);
  const [summary, setSummary] = useState('');

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addRfq({
      title: title.trim(),
      type,
      mode: 'sealed',
      buyerOrg: activeOrg.name,
      contactProtected: true,
      budgetVnd: Math.max(1_000_000, budget),
      deadline: '2027-01-30',
      itemSummary: summary.trim() || title.trim(),
    });
    setTitle('');
    setSummary('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1.5">
        <p className="text-xs font-semibold text-[#155EEF] uppercase">Sàn nhu cầu doanh nghiệp</p>
        <h1 className="text-2xl font-bold text-[#101828]">Sàn Nhu cầu Doanh nghiệp (Bảo vệ thông tin liên hệ)</h1>
        <p className="text-sm text-[#475467]">
          Chỉ hiển thị yêu cầu đã đăng trong chế độ trải nghiệm — thông tin liên hệ người mua được ẩn cho đến khi được chấp thuận.
        </p>
      </div>

      <form onSubmit={handlePost} className="bg-white border border-[#E4E7EC] rounded-lg p-5 grid sm:grid-cols-12 gap-3 text-xs">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Đăng nhu cầu mới (VD: Cần tìm 50 bộ bàn ghế OEM/ODM)" className="sm:col-span-5 h-9 px-3 border border-[#D0D5DD] rounded" />
        <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="sm:col-span-3 h-9 px-2 border border-[#D0D5DD] rounded bg-white">
          <option value="multi_product">Mua sỉ / Đa mặt hàng</option>
          <option value="service">Dịch vụ văn phòng</option>
          <option value="office">Tìm mặt bằng</option>
          <option value="project">Dự án trọn gói</option>
          <option value="recurring">Cung ứng định kỳ</option>
        </select>
        <input type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="sm:col-span-2 h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
        <button type="submit" className="sm:col-span-2 h-9 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
          Đăng nhu cầu
        </button>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {rfqs.map((r) => (
          <div key={r.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-[#155EEF] font-semibold">{r.id} · {r.mode.toUpperCase()}</span>
              <span className="text-[#667085]">Hạn: {r.deadline}</span>
            </div>
            <h2 className="text-sm font-bold text-[#101828]">{r.title}</h2>
            <p className="text-[#475467]">{r.itemSummary}</p>
            <p className="text-[#667085]">
              Đơn vị mua: {r.contactProtected ? 'Đã ẩn danh (bảo vệ liên hệ)' : r.buyerOrg} · Ngân sách: <strong className="font-mono text-[#101828]">{formatVND(r.budgetVnd)}</strong>
            </p>
            <button type="button" onClick={() => navigate('/rfq')} className="text-[#155EEF] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer">
              Xem báo giá & Đấu thầu kín <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 18.3 Founding Partner Program (/founding-partner)
export function FoundingPartnerView() {
  const { navigate } = useApp();
  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-[#101828] text-white rounded-lg p-8 space-y-3">
        <p className="text-xs font-semibold text-[#FF7500] uppercase">Chương trình Đối tác sáng lập (Trải nghiệm — Không bịa số lượng đối tác)</p>
        <h1 className="text-3xl font-bold">Đồng hành xây dựng hạ tầng thương mại doanh nghiệp Việt Nam</h1>
        <p className="text-sm text-white/80 max-w-2xl">
          Quyền lợi chương trình được cấu hình linh hoạt cho giai đoạn thương mại hóa sắp tới. Không tự động cấp huy hiệu xác thực trả phí.
        </p>
        <button type="button" onClick={() => navigate('/seller')} className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded cursor-pointer">
          Bắt đầu quy trình 9 bước tại Không gian nhà cung cấp
        </button>
      </div>
      <div className="grid md:grid-cols-3 gap-5 text-xs">
        {[
          { title: 'Gian hàng cơ bản miễn phí', desc: 'Tạo gian hàng chuyên nghiệp, URL chia sẻ và mã QR trực tiếp.' },
          { title: 'Hỗ trợ chuẩn hóa danh mục', desc: 'Import CSV/XLSX kèm kiểm tra SKU trùng lặp và gắn chào bán chuẩn.' },
          { title: 'Ưu đãi thử nghiệm tính năng', desc: 'Cấu hình credit mô phỏng để trải nghiệm công cụ AI và phân tích đơn hàng.' },
        ].map((b) => (
          <div key={b.title} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#067647]" />
            <h2 className="text-sm font-bold text-[#101828]">{b.title}</h2>
            <p className="text-[#475467]">{b.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// 18.4 Segment Solutions (/solutions/:segment)
export function SegmentSolutionsView({ segment }: { segment: string }) {
  const { navigate } = useApp();
  const current = CUSTOMER_SEGMENTS.find((s) => s.slug === segment) ?? CUSTOMER_SEGMENTS[0];
  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="flex flex-wrap gap-2">
        {CUSTOMER_SEGMENTS.map((s) => (
          <button
            key={s.slug}
            type="button"
            onClick={() => navigate(`/solutions/${s.slug}`)}
            className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
              s.slug === current.slug ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467]'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-8 space-y-4">
        <p className="text-xs font-semibold text-[#155EEF] uppercase">Giải pháp theo phân khúc · {current.name}</p>
        <h1 className="text-3xl font-bold text-[#101828]">{current.headline}</h1>
        <p className="text-sm text-[#475467] max-w-2xl">{current.pain}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          {current.tools.map((t) => (
            <span key={t} className="px-3 py-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded text-xs font-medium text-[#101828]">{t}</span>
          ))}
        </div>
        <div className="flex gap-3 pt-3">
          <button type="button" onClick={() => navigate('/buyer')} className="h-10 px-4 bg-[#155EEF] text-white text-xs font-semibold rounded cursor-pointer">
            Mở Không gian thu mua
          </button>
          <button type="button" onClick={() => navigate('/tools')} className="h-10 px-4 border border-[#D0D5DD] text-[#101828] text-xs font-semibold rounded cursor-pointer">
            Dùng công cụ miễn phí
          </button>
        </div>
      </div>
    </div>
  );
}

// 18.5 Affiliate Center (/affiliate)
export function AffiliateCenterView() {
  const { affiliateRecords, addAffiliateReferral, activeOrg } = useApp();
  const [target, setTarget] = useState('');
  const [gmv, setGmv] = useState(50_000_000);
  const [type, setType] = useState<'supplier' | 'business' | 'product' | 'service' | 'office_brokerage' | 'rental'>('supplier');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target.trim()) return;
    addAffiliateReferral({
      referralCode: `BBX-${activeOrg.id.slice(-4).toUpperCase()}-2027`,
      type,
      targetName: target.trim(),
      attributedGmvVnd: Math.max(1000, gmv),
      commissionRatePercent: type === 'office_brokerage' ? 1.5 : 0.8,
    });
    setTarget('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1">
        <p className="text-xs font-semibold text-[#155EEF] uppercase">Tiếp thị liên kết & Giới thiệu</p>
        <h1 className="text-2xl font-bold text-[#101828]">Trung tâm Tiếp thị liên kết & Môi giới (Trải nghiệm — Không chi trả thật)</h1>
        <p className="text-sm text-[#475467]">Tổ chức: <strong>{activeOrg.name}</strong> · Chức năng chi trả hoa hồng môi giới thật hiện luôn tắt mặc định.</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-wrap gap-3 text-xs">
        <input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Tên đối tác / khách hàng giới thiệu (DEMO)" className="flex-1 min-w-[220px] h-9 px-3 border border-[#D0D5DD] rounded" />
        <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="h-9 px-2 border border-[#D0D5DD] rounded bg-white">
          <option value="supplier">Giới thiệu nhà bán</option>
          <option value="business">Giới thiệu doanh nghiệp mua</option>
          <option value="office_brokerage">Môi giới mặt bằng</option>
          <option value="rental">Thuê thiết bị</option>
        </select>
        <input type="number" value={gmv} onChange={(e) => setGmv(Number(e.target.value))} className="w-40 h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
        <button type="submit" className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
          Ghi nhận giới thiệu
        </button>
      </form>

      <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-x-auto">
        <table className="w-full text-xs text-left min-w-[640px]">
          <thead className="border-b border-[#E4E7EC] text-[#667085] bg-[#F5F7FA]">
            <tr>
              <th className="p-3">Mã giới thiệu</th>
              <th className="p-3">Đối tượng</th>
              <th className="p-3">Loại</th>
              <th className="p-3 text-right">GMV ghi nhận</th>
              <th className="p-3 text-right">Hoa hồng mô phỏng</th>
              <th className="p-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7EC]">
            {affiliateRecords.map((a) => (
              <tr key={a.id}>
                <td className="p-3 font-mono">{a.referralCode}</td>
                <td className="p-3 font-medium text-[#101828]">{a.targetName}</td>
                <td className="p-3">{a.type}</td>
                <td className="p-3 text-right font-mono">{formatVND(a.attributedGmvVnd)}</td>
                <td className="p-3 text-right font-mono font-bold text-[#067647]">{formatVND(a.commissionVnd)} ({a.commissionRatePercent}%)</td>
                <td className="p-3 font-semibold text-[#155EEF]">{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 19.5 Advertising Center (/ads)
export function AdvertisingCenterView() {
  const { adCampaigns, addAdCampaign, toggleAdCampaignStatus, dynamicCatalog } = useApp();
  const [title, setTitle] = useState('');
  const [budget, setBudget] = useState(5_000_000);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addAdCampaign({
      sellerId: dynamicCatalog.sellers[0].id,
      title: title.trim(),
      placement: 'sponsored_product',
      budgetVnd: Math.max(500_000, budget),
      status: 'active',
    });
    setTitle('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1">
        <p className="text-xs font-semibold text-[#155EEF] uppercase flex items-center gap-1"><Megaphone className="w-3.5 h-3.5" /> Trung tâm quảng cáo & tài trợ</p>
        <h1 className="text-2xl font-bold text-[#101828]">Trung tâm Chiến dịch Tài trợ & Hiển thị</h1>
        <p className="text-sm text-[#475467]">
          Vị trí quảng cáo luôn gắn nhãn <strong>Tài trợ</strong> rõ ràng và KHÔNG bao giờ ảnh hưởng huy hiệu xác thực thương hiệu.
        </p>
      </div>

      <form onSubmit={handleCreate} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-wrap gap-3 text-xs">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tên chiến dịch tài trợ (mô phỏng)" className="flex-1 min-w-[240px] h-9 px-3 border border-[#D0D5DD] rounded" />
        <input type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-40 h-9 px-3 border border-[#D0D5DD] rounded font-mono" />
        <button type="submit" className="h-9 px-4 bg-[#155EEF] text-white font-semibold rounded cursor-pointer">
          Tạo chiến dịch mẫu
        </button>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {adCampaigns.map((c) => (
          <div key={c.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="px-2 py-0.5 bg-[#FFF4E5] border border-[#FDB022] text-[#7A2E0E] rounded text-[10px] font-bold">TÀI TRỢ</span>
              <span className="font-semibold text-[#155EEF]">{c.status}</span>
            </div>
            <h2 className="text-sm font-bold text-[#101828]">{c.title}</h2>
            <p className="font-mono text-[#475467]">
              Ngân sách: {formatVND(c.budgetVnd)} · Đã chi (mô phỏng): {formatVND(c.spendVnd)}
            </p>
            <p className="text-[#667085]">Hiển thị: {c.impressions.toLocaleString('vi-VN')} · Lượt nhấp: {c.clicks} · Khách hàng tiềm năng: {c.leads}</p>
            <button type="button" onClick={() => toggleAdCampaignStatus(c.id)} className="h-8 px-3 border border-[#D0D5DD] rounded font-medium cursor-pointer">
              {c.status === 'active' ? 'Tạm dừng' : 'Kích hoạt lại (mô phỏng)'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 20.7 End-to-End Demo Tour (/demo-tour)
export function DemoTourView() {
  const { navigate, setActiveRole } = useApp();
  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-1.5">
        <p className="text-xs font-semibold text-[#155EEF] uppercase flex items-center gap-1.5"><Compass className="w-4 h-4" /> Hành trình trải nghiệm tương tác</p>
        <h1 className="text-2xl font-bold text-[#101828]">8 kịch bản trình diễn nghiệp vụ đầu cuối (A–H)</h1>
        <p className="text-sm text-[#475467]">
          Bấm vào từng kịch bản để tự động chuyển đúng vai trò trải nghiệm và mở phân hệ tương ứng. Toàn bộ dữ liệu là mô phỏng tổng hợp.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {DEMO_SCENARIOS.map((sc) => (
          <article key={sc.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#155EEF]">{sc.code}</span>
              <span className="text-[#667085] flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {sc.role}</span>
            </div>
            <h2 className="text-base font-bold text-[#101828]">{sc.title}</h2>
            <ol className="list-decimal list-inside space-y-1 text-[#475467]">
              {sc.steps.map((st) => <li key={st}>{st}</li>)}
            </ol>
            <button
              type="button"
              onClick={() => {
                setActiveRole(sc.role as never);
                navigate(sc.targetPath);
              }}
              className="mt-auto h-9 px-4 bg-[#101828] text-white font-semibold rounded inline-flex items-center justify-center gap-1.5 hover:bg-[#1D2939] cursor-pointer"
            >
              <PlayCircle className="w-4 h-4" /> {sc.ctaLabel}
            </button>
          </article>
        ))}
      </div>
      <div className="bg-[#F5F7FA] border border-[#E4E7EC] rounded-lg p-4 text-xs text-[#475467] flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#FF7500] shrink-0" />
        <span>Bạn có thể kiểm tra chẩn đoán storage v3, cô lập dữ liệu và xuất/nhập bản sao lưu JSON tại <button type="button" onClick={() => navigate('/account')} className="text-[#155EEF] font-semibold underline cursor-pointer">/account</button>.</span>
      </div>
    </div>
  );
}

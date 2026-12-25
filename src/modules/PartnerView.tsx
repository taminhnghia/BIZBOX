import { useState } from 'react';
import { Upload, Store, Users, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/seed';
import { formatVND } from '../lib/tokens';

export function PartnerView() {
  const { partnerDraft, savePartnerDraft, rfqs, orders, toast } = useApp();
  const [tab, setTab] = useState<'onboarding' | 'dashboard' | 'import' | 'affiliate'>('onboarding');
  const [form, setForm] = useState(partnerDraft);
  const [csvText, setCsvText] = useState(
    'SKU,ProductName,PriceVND,MOQ\nBBX-001,Bút bi văn phòng hộp 20 cây,98000,5\nBBX-002,Giấy note 3x3 tập 12 xấp,145000,2'
  );
  const [parsedRows, setParsedRows] = useState<{ sku: string; name: string; price: number; moq: number; reviewed: boolean }[]>([]);

  const parseCsv = () => {
    const lines = csvText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(1);
    const rows = lines.map((line) => {
      const [sku, name, price, moq] = line.split(',').map((s) => s.trim());
      return {
        sku: sku || 'NEW-SKU',
        name: name || 'Sản phẩm nhập khẩu',
        price: Number(price) || 0,
        moq: Number(moq) || 1,
        reviewed: false,
      };
    });
    setParsedRows(rows);
    toast(`Đã phân tích ${rows.length} dòng. Vui lòng kiểm duyệt trước khi xuất bản.`, 'info');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#101828]">Trung tâm đối tác — tuyển dụng & vận hành đối tác</h1>
          <p className="text-sm text-[#475467] mt-1">
            Quy trình đăng ký nhà cung cấp đa bước có lưu nháp, nhập danh mục có kiểm duyệt bắt buộc, và bảng điều khiển môi giới / tiếp thị liên kết.
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded-md">
          {[
            { id: 'onboarding', label: 'Đăng ký nhà cung cấp' },
            { id: 'import', label: 'Nhập danh mục' },
            { id: 'dashboard', label: 'Tổng quan đối tác' },
            { id: 'affiliate', label: 'Môi giới & liên kết' },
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

      {tab === 'onboarding' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#101828]">Hồ sơ đối tác (Trạng thái: {form.status})</h2>
              <span className="text-[11px] text-[#667085]">Gói trả phí không tự động cấp tích xác thực Mall</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-medium text-[#101828] mb-1">Tên pháp nhân / Doanh nghiệp</label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="VD: Công ty TNHH Thiết bị Văn phòng ABC"
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-[#101828] mb-1">Mã số thuế</label>
                <input
                  type="text"
                  value={form.taxCode}
                  onChange={(e) => setForm({ ...form, taxCode: e.target.value })}
                  placeholder="0319xxxxxx"
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-[#101828] mb-1">Loại hình nhà cung cấp</label>
                <select
                  value={form.supplierType}
                  onChange={(e) => setForm({ ...form, supplierType: e.target.value })}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md bg-white"
                >
                  <option>Manufacturer</option>
                  <option>Brand Official</option>
                  <option>Authorized Distributor</option>
                  <option>Trading Company</option>
                  <option>Service Provider</option>
                  <option>Equipment Rental Provider</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#101828] mb-1">Khu vực phục vụ</label>
                <input
                  type="text"
                  value={form.serviceAreas}
                  onChange={(e) => setForm({ ...form, serviceAreas: e.target.value })}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-[#101828] mb-1">Ngành hàng đăng ký</label>
                <div className="flex flex-wrap gap-1.5">
                  {PRODUCT_CATEGORIES.slice(0, 10).map((cat) => {
                    const active = form.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            categories: active
                              ? form.categories.filter((c) => c !== cat)
                              : [...form.categories, cat],
                          })
                        }
                        className={`px-2.5 py-1 text-[11px] rounded border cursor-pointer ${
                          active ? 'bg-[#155EEF] text-white border-[#155EEF]' : 'bg-white border-[#D0D5DD] text-[#475467]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#101828] mb-1">Chính sách hóa đơn VAT</label>
                <input
                  type="text"
                  value={form.invoicePolicy}
                  onChange={(e) => setForm({ ...form, invoicePolicy: e.target.value })}
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-[#101828] mb-1">Mã thư ủy quyền thương hiệu (nếu có)</label>
                <input
                  type="text"
                  value={form.brandAuthRef}
                  onChange={(e) => setForm({ ...form, brandAuthRef: e.target.value })}
                  placeholder="AUTH-XXXX-2027"
                  className="w-full h-9 px-3 border border-[#D0D5DD] rounded-md font-mono"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => savePartnerDraft({ ...form, status: 'draft' })}
                className="h-9 px-4 border border-[#D0D5DD] rounded-md text-xs font-semibold cursor-pointer"
              >
                Lưu nháp hồ sơ
              </button>
              <button
                type="button"
                onClick={() => {
                  const submitted = { ...form, status: 'submitted' as const };
                  setForm(submitted);
                  savePartnerDraft(submitted);
                }}
                className="h-9 px-5 bg-[#155EEF] text-white rounded-md text-xs font-semibold hover:bg-[#104BC4] cursor-pointer"
              >
                Nộp hồ sơ thẩm định (DEMO)
              </button>
            </div>
          </div>
          <div className="lg:col-span-4 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3 text-xs text-[#475467]">
            <h3 className="text-sm font-bold text-[#101828]">Quy trình xác thực 4 bước</h3>
            <p>01. Đăng ký nhanh & xác thực MST doanh nghiệp.</p>
            <p>02. Kiểm duyệt chứng từ phân phối / năng lực xưởng / bảo hiểm dịch vụ.</p>
            <p>03. Thiết lập gian hàng, kho vận và bảng giá bậc số lượng.</p>
            <p>04. Duyệt xuất bản catalog — cấm tự động xuất bản dữ liệu AI chưa kiểm duyệt.</p>
          </div>
        </div>
      )}

      {tab === 'import' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#155EEF]" />
            <h2 className="text-base font-bold text-[#101828]">Nhập danh mục từ CSV / Excel (Có kiểm duyệt trước xuất bản)</h2>
          </div>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-3 text-xs font-mono border border-[#D0D5DD] rounded-md bg-[#F5F7FA]"
          />
          <button
            type="button"
            onClick={parseCsv}
            className="h-9 px-4 bg-[#101828] text-white text-xs font-semibold rounded-md cursor-pointer"
          >
            Phân tích dữ liệu CSV
          </button>

          {parsedRows.length > 0 && (
            <div className="overflow-x-auto pt-3 border-t border-[#E4E7EC]">
              <table className="w-full text-xs text-left min-w-[540px]">
                <thead className="text-[#667085] border-b border-[#E4E7EC]">
                  <tr>
                    <th className="py-2 pr-3">SKU</th>
                    <th className="py-2 px-3">Tên sản phẩm</th>
                    <th className="py-2 px-3 text-right">Đơn giá</th>
                    <th className="py-2 px-3 text-right">MOQ</th>
                    <th className="py-2 pl-3 text-right">Kiểm duyệt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {parsedRows.map((row, idx) => (
                    <tr key={row.sku + idx}>
                      <td className="py-2.5 pr-3 font-mono">{row.sku}</td>
                      <td className="py-2.5 px-3 font-medium text-[#101828]">{row.name}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatVND(row.price)}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.moq}</td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setParsedRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, reviewed: !r.reviewed } : r))
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                            row.reviewed ? 'bg-[#067647] text-white' : 'border border-[#D0D5DD]'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {row.reviewed ? 'Đã duyệt' : 'Duyệt dòng'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Đơn hàng mẫu (phiên hiện tại)', value: String(orders.length), note: 'Chế độ trải nghiệm' },
              { label: 'Yêu cầu báo giá đang mở', value: String(rfqs.filter((r) => r.status === 'open').length), note: 'Chờ báo giá' },
              { label: 'Phí hoa hồng mặc định', value: '3.5%', note: 'Kênh gian hàng chính hãng' },
              { label: 'Gói nhà cung cấp', value: 'Nhà cung cấp chuyên nghiệp', note: '799.000đ/tháng (mô phỏng)' },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-[#E4E7EC] rounded-lg p-5">
                <p className="text-xs text-[#667085]">{k.label}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#101828] mt-1">{k.value}</p>
                <p className="text-[11px] text-[#667085] mt-1">{k.note}</p>
              </div>
            ))}
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex items-center gap-3 text-xs text-[#475467]">
            <Store className="w-5 h-5 text-[#155EEF] shrink-0" />
            <span>Doanh thu GMV tách biệt rõ khỏi phí nền tảng và tiền thuê bao. Các số liệu trên là dữ liệu minh họa phiên demo.</span>
          </div>
        </div>
      )}

      {tab === 'affiliate' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#155EEF]" />
            <h2 className="text-base font-bold text-[#101828]">Bảng điều khiển môi giới bất động sản & tiếp thị liên kết (mô phỏng)</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
              <p className="text-[#667085]">Mã giới thiệu đối tác</p>
              <p className="font-mono font-bold text-sm text-[#101828] mt-1">BBX-REF-2027DEMO</p>
              <button
                type="button"
                onClick={() => toast('Đã sao chép liên kết giới thiệu mô phỏng', 'success')}
                className="mt-2 text-[#155EEF] font-semibold hover:underline cursor-pointer"
              >
                Sao chép liên kết
              </button>
            </div>
            <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
              <p className="text-[#667085]">Cơ chế đối soát</p>
              <p className="font-semibold text-[#101828] mt-1">Chỉ ghi nhận khi giao dịch hoàn tất & hết hạn đổi trả</p>
            </div>
            <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded">
              <p className="text-[#667085]">Trạng thái giải ngân</p>
              <p className="font-semibold text-[#101828] mt-1">Khóa trong chế độ trải nghiệm (không giữ tiền hộ)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useApp } from '../context/AppContext';

export function SiteFooter() {
  const { setActiveNav, toast } = useApp();

  const go = (nav: Parameters<typeof setActiveNav>[0]) => {
    setActiveNav(nav);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#101828] text-white mt-auto pb-16 lg:pb-0">
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="text-xl font-bold tracking-tight">
            <span>BIZ</span>
            <span className="text-[#FF7500]">BOX</span>
          </div>
          <p className="text-xs text-white/75 leading-relaxed">
            One Platform. Every Business Need.<br />
            Một nền tảng. Mọi nhu cầu doanh nghiệp.
          </p>
          <p className="text-[11px] text-white/55">
            Phiên bản trình diễn DEMO_MODE · Tiền tệ mặc định VND · Múi giờ Asia/Ho_Chi_Minh.
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">Hệ sinh thái thương mại</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('mall')} className="hover:text-white cursor-pointer">BIZBOX Mall chính hãng</button></li>
            <li><button type="button" onClick={() => go('factory')} className="hover:text-white cursor-pointer">Factory Direct & OEM/ODM</button></li>
            <li><button type="button" onClick={() => go('shopping')} className="hover:text-white cursor-pointer">Trading Marketplace</button></li>
            <li><button type="button" onClick={() => go('clearance')} className="hover:text-white cursor-pointer">Chợ thanh lý tuần hoàn</button></li>
            <li><button type="button" onClick={() => go('rfq')} className="hover:text-white cursor-pointer">Sàn RFQ & Nhu cầu thu mua</button></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">Vận hành & Dịch vụ</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('services')} className="hover:text-white cursor-pointer">BIZBOX Services (21 danh mục)</button></li>
            <li><button type="button" onClick={() => go('space')} className="hover:text-white cursor-pointer">BIZBOX Space (Văn phòng & Kho)</button></li>
            <li><button type="button" onClick={() => go('rental')} className="hover:text-white cursor-pointer">BIZBOX Rental (Thuê thiết bị)</button></li>
            <li><button type="button" onClick={() => go('setup')} className="hover:text-white cursor-pointer">BIZBOX Setup (Gói mở VP)</button></li>
            <li><button type="button" onClick={() => go('business')} className="hover:text-white cursor-pointer">Trung tâm DN & Digital Twin</button></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">Đối tác & Pháp lý</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('partner')} className="hover:text-white cursor-pointer">Tuyển dụng nhà cung cấp</button></li>
            <li><button type="button" onClick={() => go('ai')} className="hover:text-white cursor-pointer">BIZBOX AI Intelligence</button></li>
            <li><button type="button" onClick={() => go('admin')} className="hover:text-white cursor-pointer">Super Admin & Tài chính 2027–2031</button></li>
            <li><button type="button" onClick={() => toast('Chính sách bảo mật & Quyền riêng tư dữ liệu (DEMO)', 'info')} className="hover:text-white cursor-pointer">Bảo mật & Quyền riêng tư</button></li>
            <li><button type="button" onClick={() => toast('Điều khoản sử dụng DEMO_MODE — Không phát sinh giao dịch thật', 'info')} className="hover:text-white cursor-pointer">Điều khoản nền tảng</button></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/55">
          <span>© 2026–2027 BIZBOX Platform (Synthetic Demonstration Build).</span>
          <span>No real payments, escrow, or custody enabled in DEMO_MODE.</span>
        </div>
      </div>
    </footer>
  );
}

import { useApp } from '../context/AppContext';

export function SiteFooter() {
  const { navigate } = useApp();

  const go = (path: string) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#101828] text-white mt-auto pb-16 lg:pb-0">
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => go('/')}
            className="text-xl font-bold tracking-tight cursor-pointer"
          >
            <span>BIZ</span>
            <span className="text-[#FF7500]">BOX</span>
          </button>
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
            <li><button type="button" onClick={() => go('/mall')} className="hover:text-white cursor-pointer">BIZBOX Mall chính hãng</button></li>
            <li><button type="button" onClick={() => go('/factory')} className="hover:text-white cursor-pointer">Factory Direct & OEM/ODM</button></li>
            <li><button type="button" onClick={() => go('/shopping')} className="hover:text-white cursor-pointer">Trading Marketplace</button></li>
            <li><button type="button" onClick={() => go('/clearance')} className="hover:text-white cursor-pointer">Chợ thanh lý tuần hoàn</button></li>
            <li><button type="button" onClick={() => go('/supply')} className="hover:text-white cursor-pointer">Cung ứng định kỳ & Mua chung</button></li>
            <li><button type="button" onClick={() => go('/demand')} className="hover:text-white cursor-pointer">Sàn RFQ & Nhu cầu thu mua</button></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">Vận hành & Công cụ</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('/services')} className="hover:text-white cursor-pointer">BIZBOX Services (21 danh mục)</button></li>
            <li><button type="button" onClick={() => go('/space')} className="hover:text-white cursor-pointer">BIZBOX Space (Văn phòng & Kho)</button></li>
            <li><button type="button" onClick={() => go('/rental')} className="hover:text-white cursor-pointer">BIZBOX Rental (Thuê thiết bị)</button></li>
            <li><button type="button" onClick={() => go('/setup')} className="hover:text-white cursor-pointer">Office Setup Studio</button></li>
            <li><button type="button" onClick={() => go('/tools')} className="hover:text-white cursor-pointer">Trung tâm Công cụ miễn phí</button></li>
            <li><button type="button" onClick={() => go('/business')} className="hover:text-white cursor-pointer">Trung tâm DN & Digital Twin</button></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">Tài nguyên, Đối tác & Pháp lý</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('/partner')} className="hover:text-white cursor-pointer">Tuyển dụng nhà cung cấp</button></li>
            <li><button type="button" onClick={() => go('/pricing')} className="hover:text-white cursor-pointer">Bảng giá & Gói doanh nghiệp</button></li>
            <li><button type="button" onClick={() => go('/ai')} className="hover:text-white cursor-pointer">BIZBOX AI Intelligence</button></li>
            <li><button type="button" onClick={() => go('/journal')} className="hover:text-white cursor-pointer">BIZBOX Journal & Cẩm nang</button></li>
            <li><button type="button" onClick={() => go('/help')} className="hover:text-white cursor-pointer">Hỗ trợ & Câu hỏi thường gặp</button></li>
            <li><button type="button" onClick={() => go('/admin')} className="hover:text-white cursor-pointer">Super Admin & Tài chính 2027–2031</button></li>
            <li><button type="button" onClick={() => go('/legal')} className="hover:text-white cursor-pointer">Điều khoản, Bảo mật & Tuyên bố DEMO</button></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/55">
          <span>© 2026–2027 BIZBOX Platform (Synthetic Demonstration Build V2.0).</span>
          <span>No real payments, escrow, or custody enabled in DEMO_MODE.</span>
        </div>
      </div>
    </footer>
  );
}

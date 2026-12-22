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
            Phiên bản trình diễn V3.0 (DEMO_MODE) · VND · Asia/Ho_Chi_Minh.
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">Sàn thương mại & Cung ứng</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('/mall')} className="hover:text-white cursor-pointer">BIZBOX Mall & Chính hãng</button></li>
            <li><button type="button" onClick={() => go('/brands')} className="hover:text-white cursor-pointer">Brand Center (Ủy quyền)</button></li>
            <li><button type="button" onClick={() => go('/factory')} className="hover:text-white cursor-pointer">Factory Direct & OEM/ODM</button></li>
            <li><button type="button" onClick={() => go('/distribution')} className="hover:text-white cursor-pointer">Distribution Marketplace</button></li>
            <li><button type="button" onClick={() => go('/demand')} className="hover:text-white cursor-pointer">Demand Exchange & RFQ</button></li>
            <li><button type="button" onClick={() => go('/supply')} className="hover:text-white cursor-pointer">Cung ứng định kỳ & Mua chung</button></li>
            <li><button type="button" onClick={() => go('/clearance')} className="hover:text-white cursor-pointer">Chợ thanh lý tuần hoàn</button></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">Không gian Vận hành (Studios)</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('/buyer')} className="hover:text-white cursor-pointer">Buyer & Procurement Studio</button></li>
            <li><button type="button" onClick={() => go('/seller')} className="hover:text-white cursor-pointer">Seller Studio (Onboarding 9 bước)</button></li>
            <li><button type="button" onClick={() => go('/services')} className="hover:text-white cursor-pointer">Services & Bảo trì văn phòng</button></li>
            <li><button type="button" onClick={() => go('/space')} className="hover:text-white cursor-pointer">Office Space & Kho vận</button></li>
            <li><button type="button" onClick={() => go('/building')} className="hover:text-white cursor-pointer">Building Marketplace</button></li>
            <li><button type="button" onClick={() => go('/project-room')} className="hover:text-white cursor-pointer">Multi-service Project Room</button></li>
            <li><button type="button" onClick={() => go('/tools')} className="hover:text-white cursor-pointer">Trung tâm Công cụ miễn phí</button></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">Tăng trưởng, Tài nguyên & Pháp lý</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('/demo-tour')} className="hover:text-white cursor-pointer">Demo Tour (8 Kịch bản A–H)</button></li>
            <li><button type="button" onClick={() => go('/founding-partner')} className="hover:text-white cursor-pointer">Founding Partner Program</button></li>
            <li><button type="button" onClick={() => go('/solutions/startups')} className="hover:text-white cursor-pointer">Giải pháp theo phân khúc (9)</button></li>
            <li><button type="button" onClick={() => go('/affiliate')} className="hover:text-white cursor-pointer">Affiliate & Referral Center</button></li>
            <li><button type="button" onClick={() => go('/ads')} className="hover:text-white cursor-pointer">Advertising Center (REV06)</button></li>
            <li><button type="button" onClick={() => go('/pricing')} className="hover:text-white cursor-pointer">Bảng giá 8 dòng doanh thu</button></li>
            <li><button type="button" onClick={() => go('/admin')} className="hover:text-white cursor-pointer">Admin Control Tower</button></li>
            <li><button type="button" onClick={() => go('/legal')} className="hover:text-white cursor-pointer">Điều khoản & Tuyên bố DEMO</button></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/55">
          <span>© 2026–2027 BIZBOX Platform V3.0 (Synthetic Demonstration Build).</span>
          <span>No real payments, escrow, or custody enabled in DEMO_MODE.</span>
        </div>
      </div>
    </footer>
  );
}

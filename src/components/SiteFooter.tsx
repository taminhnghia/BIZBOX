import { useApp } from '../context/AppContext';
import { I18N_MESSAGES } from '../lib/i18nEngine';
import { BRAND_ASSETS } from '../lib/brandAssets';
import { isDemoMode, isPilotSampleCatalogEnabled } from '../lib/runtimeMode';
import type { Locale } from '../data/types';

const FOOTER_COPY: Record<
  Locale,
  {
    tagline: string;
    buildNote: string;
    colCommerce: string;
    colWorkspaces: string;
    colGlobal: string;
    copyright: string;
    safetyNote: string;
    links: {
      mall: string;
      brands: string;
      factory: string;
      distribution: string;
      demand: string;
      supply: string;
      clearance: string;
      buyer: string;
      seller: string;
      services: string;
      space: string;
      building: string;
      projectRoom: string;
      tools: string;
      vnKorea: string;
      globalDir: string;
      readiness: string;
      governance: string;
      pricing: string;
      admin: string;
      legal: string;
      demoTour: string;
    };
  }
> = {
  vi: {
    tagline: 'Một nền tảng. Mọi nhu cầu doanh nghiệp.',
    buildNote: 'Phiên bản trình diễn V26.0 (Chế độ trải nghiệm)',
    colCommerce: 'Sàn thương mại & Cung ứng',
    colWorkspaces: 'Không gian vận hành',
    colGlobal: 'Quốc tế, Quản trị & Pháp lý',
    copyright: '© 2026–2027 BIZBOX 360 V26.0 (Bản trình diễn dữ liệu mẫu).',
    safetyNote: 'Không kích hoạt thanh toán thật, ký quỹ hoặc chi trả trong chế độ trải nghiệm.',
    links: {
      mall: 'Cửa hàng chính hãng',
      brands: 'Trung tâm thương hiệu',
      factory: 'Nhà máy trực tiếp',
      distribution: 'Chợ phân phối',
      demand: 'Sàn nhu cầu & Báo giá',
      supply: 'Cung ứng định kỳ & Mua chung',
      clearance: 'Thanh lý tuần hoàn',
      buyer: 'Không gian thu mua',
      seller: 'Không gian nhà bán',
      services: 'Dịch vụ & Bảo trì',
      space: 'Văn phòng & Kho vận',
      building: 'Chợ tòa nhà',
      projectRoom: 'Phòng dự án đa dịch vụ',
      tools: 'Trung tâm công cụ',
      vnKorea: 'Kết nối Việt Nam – Hàn Quốc',
      globalDir: 'Danh bạ doanh nghiệp quốc tế',
      readiness: 'Mức độ sẵn sàng sản xuất',
      governance: 'Trung tâm quản trị',
      pricing: 'Cấu trúc doanh thu mô phỏng',
      admin: 'Điều khiển quản trị',
      legal: 'Điều khoản & Tuyên bố mẫu',
      demoTour: 'Hành trình trình diễn',
    },
  },
  en: {
    tagline: 'One Platform. Every Business Need.',
    buildNote: 'V26.0 Demonstration Build (Demo Mode)',
    colCommerce: 'Marketplace & Supply',
    colWorkspaces: 'Operating Workspaces',
    colGlobal: 'Global, Governance & Legal',
    copyright: '© 2026–2027 BIZBOX 360 V26.0 (Synthetic Demonstration Build).',
    safetyNote: 'No real payments, escrow, or payouts are enabled in Demo Mode.',
    links: {
      mall: 'Official Mall',
      brands: 'Brand Center',
      factory: 'Factory Direct',
      distribution: 'Distribution Marketplace',
      demand: 'Demand Exchange & RFQ',
      supply: 'Recurring Supply & Group Buy',
      clearance: 'Circular Clearance',
      buyer: 'Buyer Studio',
      seller: 'Seller Studio',
      services: 'Services & Maintenance',
      space: 'Office Space & Warehouses',
      building: 'Building Marketplace',
      projectRoom: 'Multi-service Project Room',
      tools: 'Free Tools Center',
      vnKorea: 'Vietnam – Korea Business Connect',
      globalDir: 'Global Business Directory',
      readiness: 'Production Readiness',
      governance: 'Governance Console',
      pricing: 'Simulated Revenue Model',
      admin: 'Admin Control Tower',
      legal: 'Terms & Demo Disclosure',
      demoTour: 'Guided Demo Tour',
    },
  },
  zh: {
    tagline: '一个平台，满足企业全部需求。',
    buildNote: 'V26.0 演示版本（演示模式）',
    colCommerce: '交易市场与供应链',
    colWorkspaces: '业务工作空间',
    colGlobal: '国际合作、治理与合规',
    copyright: '© 2026–2027 BIZBOX 360 V26.0（演示数据构建版本）。',
    safetyNote: '演示模式下未启用真实支付、托管或结算。',
    links: {
      mall: '官方商城',
      brands: '品牌中心',
      factory: '工厂直供',
      distribution: '分销市场',
      demand: '需求大厅与询价',
      supply: '周期供货与团购',
      clearance: '循环清仓',
      buyer: '采购工作台',
      seller: '卖家工作台',
      services: '企业服务与维保',
      space: '办公空间与仓储',
      building: '楼宇服务市场',
      projectRoom: '多服务项目室',
      tools: '免费工具中心',
      vnKorea: '越韩商业对接',
      globalDir: '全球企业名录',
      readiness: '生产就绪评估',
      governance: '治理中心',
      pricing: '模拟收入模型',
      admin: '管理控制台',
      legal: '条款与演示说明',
      demoTour: '演示导览',
    },
  },
  ja: {
    tagline: 'ひとつのプラットフォームで、あらゆるビジネスニーズを。',
    buildNote: 'V26.0 デモンストレーション版（デモモード）',
    colCommerce: 'マーケット＆サプライ',
    colWorkspaces: '運用ワークスペース',
    colGlobal: '国際連携・ガバナンス・法務',
    copyright: '© 2026–2027 BIZBOX 360 V26.0（デモデータ構築版）。',
    safetyNote: 'デモモードでは実決済・エスクロー・出金は無効です。',
    links: {
      mall: '公式モール',
      brands: 'ブランドセンター',
      factory: '工場直送',
      distribution: '流通マーケット',
      demand: '需要交換＆見積依頼',
      supply: '定期供給＆共同購入',
      clearance: '循環クリアランス',
      buyer: 'バイヤースタジオ',
      seller: 'セラースタジオ',
      services: 'サービス＆保守',
      space: 'オフィス＆倉庫',
      building: 'ビルマーケット',
      projectRoom: 'プロジェクトルーム',
      tools: '無料ツールセンター',
      vnKorea: 'ベトナム・韓国ビジネス連携',
      globalDir: 'グローバル企業ディレクトリ',
      readiness: '本番準備状況',
      governance: 'ガバナンス管理',
      pricing: 'シミュレーション収益モデル',
      admin: '管理コントロールタワー',
      legal: '利用規約＆デモ開示',
      demoTour: 'デモツアー',
    },
  },
  ko: {
    tagline: '하나의 플랫폼, 모든 비즈니스 요구.',
    buildNote: 'V26.0 시연 버전 (체험 모드)',
    colCommerce: '마켓플레이스 및 공급망',
    colWorkspaces: '운영 워크스페이스',
    colGlobal: '글로벌 연결·거버넌스·법무',
    copyright: '© 2026–2027 BIZBOX 360 V26.0 (샘플 데이터 시연 빌드).',
    safetyNote: '체험 모드에서는 실제 결제, 에스크로, 정산이 비활성화되어 있습니다.',
    links: {
      mall: '공식 몰',
      brands: '브랜드 센터',
      factory: '공장 직거래',
      distribution: '유통 마켓플레이스',
      demand: '수요 거래소 및 견적 요청',
      supply: '정기 공급 및 공동 구매',
      clearance: '순환 재고 정리',
      buyer: '구매 스튜디오',
      seller: '판매자 스튜디오',
      services: '서비스 및 유지보수',
      space: '사무실 및 물류 창고',
      building: '빌딩 마켓플레이스',
      projectRoom: '멀티서비스 프로젝트룸',
      tools: '무료 도구 센터',
      vnKorea: '베트남–한국 비즈니스 연결',
      globalDir: '글로벌 기업 디렉터리',
      readiness: '운영 준비 현황',
      governance: '거버넌스 센터',
      pricing: '시뮬레이션 수익 모델',
      admin: '관리자 컨트롤 타워',
      legal: '이용약관 및 시연 안내',
      demoTour: '시연 투어',
    },
  },
};

export function SiteFooter() {
  const { navigate, locale, displayCurrency, timeZone } = useApp();
  const c = FOOTER_COPY[locale] ?? FOOTER_COPY.vi;
  const ns = I18N_MESSAGES[locale] ?? I18N_MESSAGES.vi;
  const demo = isDemoMode();
  const pilotCatalog = isPilotSampleCatalogEnabled();
  const runtimeLabel: Record<Locale, string> = {
    vi: demo
      ? 'Phiên bản trình diễn V26.0'
      : pilotCatalog
      ? 'V26.0 Vận hành thử nghiệm thực tế · Danh mục mẫu được đánh dấu rõ'
      : 'V26.0 Vận hành chính thức',
    en: demo
      ? 'V26.0 Demonstration Build'
      : pilotCatalog
      ? 'V26.0 Live Pilot Production · Sample catalog clearly tagged'
      : 'V26.0 Live Production',
    zh: demo
      ? 'V26.0 演示版本'
      : pilotCatalog
      ? 'V26.0 试点运行版 · 示例目录明确标注'
      : 'V26.0 正式运行版',
    ja: demo
      ? 'V26.0 デモンストレーション版'
      : pilotCatalog
      ? 'V26.0 パイロット運用版 · サンプル項目明記'
      : 'V26.0 本番運用版',
    ko: demo
      ? 'V26.0 시연 버전'
      : pilotCatalog
      ? 'V26.0 라이브 파일럿 · 샘플 항목 명확 표시'
      : 'V26.0 정식 운영 버전',
  };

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
            className="text-xl font-bold tracking-tight cursor-pointer inline-flex items-center gap-2.5"
          >
            <img
              src={BRAND_ASSETS.icon192}
              alt="BIZBOX"
              width={32}
              height={32}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0"
            />
            <span>
              <span>BIZ</span>
              <span className="text-[#FF7500]">BOX</span>
            </span>
          </button>
          <p className="text-xs text-white/75 leading-relaxed">{c.tagline}</p>
          <p className="text-[11px] text-white/55">
            {runtimeLabel[locale]} · {displayCurrency} · {timeZone}
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">{c.colCommerce}</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('/mall')} className="hover:text-white cursor-pointer">{c.links.mall}</button></li>
            <li><button type="button" onClick={() => go('/brands')} className="hover:text-white cursor-pointer">{c.links.brands}</button></li>
            <li><button type="button" onClick={() => go('/factory')} className="hover:text-white cursor-pointer">{c.links.factory}</button></li>
            <li><button type="button" onClick={() => go('/distribution')} className="hover:text-white cursor-pointer">{c.links.distribution}</button></li>
            <li><button type="button" onClick={() => go('/demand')} className="hover:text-white cursor-pointer">{c.links.demand}</button></li>
            <li><button type="button" onClick={() => go('/supply')} className="hover:text-white cursor-pointer">{c.links.supply}</button></li>
            <li><button type="button" onClick={() => go('/clearance')} className="hover:text-white cursor-pointer">{c.links.clearance}</button></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">{c.colWorkspaces}</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('/buyer')} className="hover:text-white cursor-pointer">{c.links.buyer}</button></li>
            <li><button type="button" onClick={() => go('/seller')} className="hover:text-white cursor-pointer">{c.links.seller}</button></li>
            <li><button type="button" onClick={() => go('/services')} className="hover:text-white cursor-pointer">{c.links.services}</button></li>
            <li><button type="button" onClick={() => go('/office-space')} className="hover:text-white cursor-pointer">{c.links.space}</button></li>
            <li><button type="button" onClick={() => go('/building')} className="hover:text-white cursor-pointer">{c.links.building}</button></li>
            <li><button type="button" onClick={() => go('/project-room')} className="hover:text-white cursor-pointer">{c.links.projectRoom}</button></li>
            <li><button type="button" onClick={() => go('/tools')} className="hover:text-white cursor-pointer">{c.links.tools}</button></li>
            <li><button type="button" onClick={() => go('/workflows')} className="hover:text-white cursor-pointer">{locale === 'en' ? '10 Business Workflows' : locale === 'zh' ? '10大业务流程' : locale === 'ja' ? '10の業務ワークフロー' : locale === 'ko' ? '10대 업무 워크플로' : '10 quy trình nghiệp vụ'}</button></li>
            <li><button type="button" onClick={() => go('/pillars')} className="hover:text-white cursor-pointer">{locale === 'en' ? '18 Business Pillars' : locale === 'zh' ? '18大生态支柱' : locale === 'ja' ? '18のエコシステム領域' : locale === 'ko' ? '18대 비즈니스 영역' : '18 nhóm phân hệ'}</button></li>
            <li><button type="button" onClick={() => go('/business-360')} className="hover:text-white cursor-pointer">{locale === 'en' ? 'Business 360 Profiles' : locale === 'zh' ? '企业360档案' : locale === 'ja' ? '企業360プロフィール' : locale === 'ko' ? '비즈니스 360 프로필' : 'Hồ sơ Business 360'}</button></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-white">{c.colGlobal}</h3>
          <ul className="space-y-1.5 text-white/70">
            <li><button type="button" onClick={() => go('/gioi-thieu')} className="hover:text-white cursor-pointer">{locale === 'en' ? 'About BIZBOX 360' : locale === 'zh' ? '平台介绍' : locale === 'ja' ? 'BIZBOX 360 ご紹介' : locale === 'ko' ? 'BIZBOX 360 소개' : 'Giới thiệu BIZBOX 360'}</button></li>
            <li><button type="button" onClick={() => go('/onboarding')} className="hover:text-white cursor-pointer">{locale === 'en' ? 'Onboarding (20 forms)' : locale === 'zh' ? '生态入驻 (20表)' : locale === 'ja' ? '登録センター (20種)' : locale === 'ko' ? '입점 신청 (20종)' : 'Đăng ký hệ sinh thái (20)'}</button></li>
            <li><button type="button" onClick={() => go('/business-hub')} className="hover:text-white cursor-pointer">{locale === 'en' ? 'Business Command Hub' : locale === 'zh' ? '企业运营中心' : locale === 'ja' ? 'ビジネス運用ハブ' : locale === 'ko' ? '비즈니스 허브' : 'Trung tâm điều hành'}</button></li>
            <li><button type="button" onClick={() => go('/website-factory')} className="hover:text-white cursor-pointer">{locale === 'en' ? 'Website Factory' : locale === 'zh' ? '企业建站工厂' : locale === 'ja' ? 'ウェブサイトファクトリー' : locale === 'ko' ? '웹사이트 팩토리' : 'Website Factory (Miễn phí)'}</button></li>
            <li><button type="button" onClick={() => go('/wiki')} className="hover:text-white cursor-pointer">{locale === 'en' ? 'Business Wiki' : locale === 'zh' ? '企业百科' : locale === 'ja' ? 'ビジネスWiki' : locale === 'ko' ? '비즈니스 위키' : 'Business Wiki'}</button></li>
            <li><button type="button" onClick={() => go('/help')} className="hover:text-white cursor-pointer">{locale === 'en' ? 'Help Center & FAQ' : locale === 'zh' ? '帮助中心与问答' : locale === 'ja' ? 'ヘルプ・FAQ' : locale === 'ko' ? '도움말 및 FAQ' : 'Trung tâm Hỗ trợ'}</button></li>
            <li><button type="button" onClick={() => go('/vn-korea')} className="hover:text-white cursor-pointer">{c.links.vnKorea}</button></li>
            <li><button type="button" onClick={() => go('/global-directory')} className="hover:text-white cursor-pointer">{c.links.globalDir}</button></li>
            <li><button type="button" onClick={() => go('/demo-tour')} className="hover:text-white cursor-pointer">{c.links.demoTour}</button></li>
            <li><button type="button" onClick={() => go('/readiness')} className="hover:text-white cursor-pointer">{c.links.readiness}</button></li>
            <li><button type="button" onClick={() => go('/governance')} className="hover:text-white cursor-pointer">{c.links.governance}</button></li>
            <li><button type="button" onClick={() => go('/admin-center')} className="hover:text-white cursor-pointer">{locale === 'en' ? 'Admin Center (30)' : locale === 'zh' ? '管理中心 (30)' : locale === 'ja' ? '管理センター (30)' : locale === 'ko' ? '관리 센터 (30)' : 'Quản trị tổng hợp (30)'}</button></li>
            <li><button type="button" onClick={() => go('/revenue-fund')} className="hover:text-white cursor-pointer">{c.links.pricing}</button></li>
            <li><button type="button" onClick={() => go('/admin')} className="hover:text-white cursor-pointer">{c.links.admin}</button></li>
            <li><a href="/privacy" className="hover:text-white">{({ vi: 'Chính sách quyền riêng tư', en: 'Privacy policy', zh: '隐私政策', ja: 'プライバシーポリシー', ko: '개인정보 처리방침' })[locale]}</a></li>
            <li><a href="/terms" className="hover:text-white">{({ vi: 'Điều khoản sử dụng', en: 'Terms of service', zh: '服务条款', ja: '利用規約', ko: '이용약관' })[locale]}</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/55">
          <span>{c.copyright}</span>
          <span>{ns.legal.noRealPayments} · {c.safetyNote}</span>
        </div>
      </div>
    </footer>
  );
}


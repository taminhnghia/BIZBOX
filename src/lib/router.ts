import type { Locale } from '../data/types';
import {
  DEFAULT_LOCALE,
  I18N_MESSAGES,
  LOCALE_METADATA,
  SUPPORTED_LOCALES,
  buildLocalizedPath,
  detectLocaleFromPath,
  stripLocalePrefix,
} from './i18nEngine.js';

export type RouteName =
  | 'home'
  | 'mall'
  | 'mall_brand'
  | 'brands'
  | 'factory'
  | 'factory_supplier'
  | 'shopping'
  | 'category'
  | 'product'
  | 'supplier'
  | 'services'
  | 'service_detail'
  | 'space'
  | 'space_detail'
  | 'rental'
  | 'rental_detail'
  | 'setup'
  | 'supply'
  | 'clearance'
  | 'rfq'
  | 'demand'
  | 'partner'
  | 'founding_partner'
  | 'distribution'
  | 'business'
  | 'seller'
  | 'buyer'
  | 'building'
  | 'project_room'
  | 'affiliate'
  | 'ads'
  | 'tools'
  | 'ai'
  | 'pricing'
  | 'solutions'
  | 'demo_tour'
  | 'account'
  | 'orders'
  | 'bookings'
  | 'favorites'
  | 'messages'
  | 'admin'
  | 'help'
  | 'journal'
  | 'legal'
  | 'near_me'
  | 'one_request'
  | 'directory'
  | 'atlas'
  | 'company'
  | 'company_onboarding'
  | 'company_studio'
  | 'trade'
  | 'events'
  | 'exhibitions'
  | 'network'
  | 'clubs'
  | 'cards'
  | 'referrals'
  | 'meetings'
  | 'crm'
  | 'contact_spheres'
  | 'product_spheres'
  | 'power_teams'
  | 'solutions_marketplace'
  | 'trust'
  | 'trust_business'
  | 'trust_entrepreneur'
  | 'trust_community'
  | 'trust_verification'
  | 'trust_appeals'
  | 'rewards'
  | 'rewards_history'
  | 'rewards_catalog'
  | 'rewards_achievements'
  | 'fund'
  | 'fund_budgets'
  | 'fund_allocations'
  | 'fund_proposals'
  | 'fund_reports'
  | 'event_detail'
  | 'events_calendar'
  | 'events_map'
  | 'event_studio'
  | 'mega_day'
  | 'awards'
  | 'community'
  | 'impact'
  | 'campaigns'
  | 'campaign_detail'
  | 'volunteer'
  | 'contributions'
  | 'impact_passport'
  | 'impact_awards'
  | 'impact_reports'
  | 'csr_report'
  | 'interlink'
  | 'inbox'
  | 'activity'
  | 'tasks'
  | 'approvals'
  | 'notifications'
  | 'command_center'
  | 'search'
  | 'integrations'
  | 'entitlements'
  | 'brand_center'
  | 'brands_by_industry'
  | 'brands_by_origin'
  | 'brand_detail'
  | 'industries'
  | 'industry_detail'
  | 'industry_companies'
  | 'industry_products'
  | 'industry_services'
  | 'industry_brands'
  | 'industry_supply_chain'
  | 'universe'
  | 'entrepreneurs'
  | 'factories'
  | 'distribution_atlas'
  | 'geography'
  | 'templates'
  | 'admin_data'
  | 'admin_data_import'
  | 'admin_data_quality'
  | 'admin_data_sources'
  | 'admin_data_review'
  | 'insights'
  | 'insights_industries'
  | 'insights_geography'
  | 'insights_products'
  | 'insights_supply_chains'
  | 'matching'
  | 'governance'
  | 'super_id'
  | 'readiness'
  | 'commerce'
  | 'data_acquisition'
  | 'network_growth'
  | 'office_space'
  | 'trust_v2'
  | 'community_events'
  | 'revenue_fund'
  | 'vn_korea'
  | 'global_directory'
  | 'integration_control'
  | 'login'
  | 'register'
  | 'forgot_password'
  | 'auth_callback'
  | 'tool_detail'
  | 'pillars'
  | 'business_360'
  | 'business_360_detail'
  | 'admin_center'
  | 'workflows'
  | 'about'
  | 'wiki'
  | 'wiki_category'
  | 'wiki_article'
  | 'onboarding'
  | 'onboarding_form'
  | 'business_hub'
  | 'website_factory'
  | 'website_builder'
  | 'public_website'
  | 'not_found';

export interface ParsedRoute {
  name: RouteName;
  pathname: string;
  param?: string;
  subParam?: string;
  urlLocale?: Locale;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseRoute(pathname: string): ParsedRoute {
  const urlLocale = detectLocaleFromPath(pathname) || undefined;
  const clean = stripLocalePrefix((pathname || '/').replace(/\/+$/, '') || '/');
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) return { name: 'home', pathname: '/', urlLocale };

  const [first, second] = parts;
  if (parts.length === 1) {
    const simple: Record<string, RouteName> = {
      mall: 'mall',
      brands: 'brands',
      factory: 'factory',
      shopping: 'shopping',
      services: 'services',
      space: 'space',
      rental: 'rental',
      setup: 'setup',
      supply: 'supply',
      clearance: 'clearance',
      rfq: 'rfq',
      demand: 'demand',
      partner: 'partner',
      'founding-partner': 'founding_partner',
      distribution: 'distribution',
      business: 'business',
      seller: 'seller',
      buyer: 'buyer',
      building: 'building',
      'project-room': 'project_room',
      affiliate: 'affiliate',
      ads: 'ads',
      tools: 'tools',
      ai: 'ai',
      pricing: 'pricing',
      'demo-tour': 'demo_tour',
      account: 'account',
      orders: 'orders',
      bookings: 'bookings',
      favorites: 'favorites',
      messages: 'messages',
      admin: 'admin',
      help: 'help',
      journal: 'journal',
      legal: 'legal',
      privacy: 'legal',
      terms: 'legal',
      'near-me': 'near_me',
      'one-request': 'one_request',
      directory: 'directory',
      atlas: 'atlas',
      'company-onboarding': 'company_onboarding',
      'company-studio': 'company_studio',
      trade: 'trade',
      events: 'events',
      exhibitions: 'exhibitions',
      network: 'network',
      clubs: 'clubs',
      cards: 'cards',
      referrals: 'referrals',
      meetings: 'meetings',
      crm: 'crm',
      spheres: 'contact_spheres',
      'contact-spheres': 'contact_spheres',
      'product-spheres': 'product_spheres',
      'power-teams': 'power_teams',
      'solutions-marketplace': 'solutions_marketplace',
      trust: 'trust',
      rewards: 'rewards',
      fund: 'fund',
      'event-studio': 'event_studio',
      'mega-day': 'mega_day',
      awards: 'awards',
      community: 'community',
      impact: 'impact',
      campaigns: 'campaigns',
      volunteer: 'volunteer',
      contributions: 'contributions',
      'impact-passport': 'impact_passport',
      'impact-awards': 'impact_awards',
      'impact-reports': 'impact_reports',
      'csr-report': 'csr_report',
      interlink: 'interlink',
      inbox: 'inbox',
      activity: 'activity',
      tasks: 'tasks',
      approvals: 'approvals',
      notifications: 'notifications',
      'command-center': 'command_center',
      search: 'search',
      integrations: 'integrations',
      entitlements: 'entitlements',
      'brand-center': 'brand_center',
      industries: 'industries',
      universe: 'universe',
      entrepreneurs: 'entrepreneurs',
      factories: 'factories',
      'distribution-atlas': 'distribution_atlas',
      geography: 'geography',
      templates: 'templates',
      insights: 'insights',
      matching: 'matching',
      governance: 'governance',
      'super-id': 'super_id',
      readiness: 'readiness',
      commerce: 'commerce',
      'data-acquisition': 'data_acquisition',
      'network-growth': 'network_growth',
      'office-space': 'office_space',
      'trust-v2': 'trust_v2',
      'community-events': 'community_events',
      'revenue-fund': 'revenue_fund',
      'vn-korea': 'vn_korea',
      'global-directory': 'global_directory',
      international: 'vn_korea',
      'integration-control': 'integration_control',
      login: 'login',
      register: 'register',
      'forgot-password': 'forgot_password',
      pillars: 'pillars',
      'business-360': 'business_360',
      'admin-center': 'admin_center',
      workflows: 'workflows',
      'gioi-thieu': 'about',
      about: 'about',
      wiki: 'wiki',
      onboarding: 'onboarding',
      'dang-ky-doanh-nghiep': 'onboarding',
      'business-hub': 'business_hub',
      'website-factory': 'website_factory',
      'website-builder': 'website_builder',
    };
    if (simple[first]) return { name: simple[first], pathname: clean, urlLocale };
    return { name: 'not_found', pathname: clean, urlLocale };
  }

  if (parts.length === 2 && second) {
    const slug = decodeURIComponent(second);
    if (first === 'trust') {
      if (slug === 'business') return { name: 'trust_business', pathname: clean };
      if (slug === 'entrepreneur') return { name: 'trust_entrepreneur', pathname: clean };
      if (slug === 'community') return { name: 'trust_community', pathname: clean };
      if (slug === 'verification') return { name: 'trust_verification', pathname: clean };
      if (slug === 'appeals') return { name: 'trust_appeals', pathname: clean };
    }
    if (first === 'rewards') {
      if (slug === 'history') return { name: 'rewards_history', pathname: clean };
      if (slug === 'catalog') return { name: 'rewards_catalog', pathname: clean };
      if (slug === 'achievements') return { name: 'rewards_achievements', pathname: clean };
    }
    if (first === 'fund') {
      if (slug === 'budgets') return { name: 'fund_budgets', pathname: clean };
      if (slug === 'allocations') return { name: 'fund_allocations', pathname: clean };
      if (slug === 'proposals') return { name: 'fund_proposals', pathname: clean };
      if (slug === 'reports') return { name: 'fund_reports', pathname: clean };
    }
    if (first === 'events') {
      if (slug === 'calendar') return { name: 'events_calendar', pathname: clean };
      if (slug === 'map') return { name: 'events_map', pathname: clean };
    }
    if (first === 'event') return { name: 'event_detail', pathname: clean, param: slug };
    if (first === 'campaign') return { name: 'campaign_detail', pathname: clean, param: slug };
    if (first === 'mall') return { name: 'mall_brand', pathname: clean, param: slug };
    if (first === 'factory') return { name: 'factory_supplier', pathname: clean, param: slug };
    if (first === 'category') return { name: 'category', pathname: clean, param: slug };
    if (first === 'product') return { name: 'product', pathname: clean, param: slug };
    if (first === 'supplier') return { name: 'supplier', pathname: clean, param: slug };
    if (first === 'company') return { name: 'company', pathname: clean, param: slug };
    if (first === 'services') return { name: 'service_detail', pathname: clean, param: slug };
    if (first === 'space') return { name: 'space_detail', pathname: clean, param: slug };
    if (first === 'rental') return { name: 'rental_detail', pathname: clean, param: slug };
    if (first === 'solutions') return { name: 'solutions', pathname: clean, param: slug };
    if (first === 'brands') {
      if (slug === 'by-industry') return { name: 'brands_by_industry', pathname: clean };
      if (slug === 'by-origin') return { name: 'brands_by_origin', pathname: clean };
    }
    if (first === 'brand') return { name: 'brand_detail', pathname: clean, param: slug };
    if (first === 'industry') return { name: 'industry_detail', pathname: clean, param: slug };
    if (first === 'admin' && slug === 'data') return { name: 'admin_data', pathname: clean };
    if (first === 'insights') {
      if (slug === 'industries') return { name: 'insights_industries', pathname: clean };
      if (slug === 'geography') return { name: 'insights_geography', pathname: clean };
      if (slug === 'products') return { name: 'insights_products', pathname: clean };
      if (slug === 'supply-chains') return { name: 'insights_supply_chains', pathname: clean };
    }
    if (first === 'auth' && slug === 'callback') return { name: 'auth_callback', pathname: clean, urlLocale };
    if (first === 'tools') return { name: 'tool_detail', pathname: clean, param: slug, urlLocale };
    if (first === 'business-360') return { name: 'business_360_detail', pathname: clean, param: slug, urlLocale };
    if (first === 'wiki') return { name: 'wiki_category', pathname: clean, param: slug, urlLocale };
    if (first === 'onboarding' || first === 'dang-ky-doanh-nghiep') {
      return { name: 'onboarding_form', pathname: clean, param: slug, urlLocale };
    }
    if (first === 'website-builder') {
      return { name: 'website_builder', pathname: clean, param: slug, urlLocale };
    }
    if (first === 'site') {
      return { name: 'public_website', pathname: clean, param: slug, urlLocale };
    }
  }

  if (parts.length === 3 && second && parts[2]) {
    const slug = decodeURIComponent(second);
    const third = decodeURIComponent(parts[2]);
    if (first === 'industry') {
      if (third === 'companies') return { name: 'industry_companies', pathname: clean, param: slug };
      if (third === 'products') return { name: 'industry_products', pathname: clean, param: slug };
      if (third === 'services') return { name: 'industry_services', pathname: clean, param: slug };
      if (third === 'brands') return { name: 'industry_brands', pathname: clean, param: slug };
      if (third === 'supply-chain') return { name: 'industry_supply_chain', pathname: clean, param: slug };
    }
    if (first === 'admin' && slug === 'data') {
      if (third === 'import') return { name: 'admin_data_import', pathname: clean };
      if (third === 'quality') return { name: 'admin_data_quality', pathname: clean };
      if (third === 'sources') return { name: 'admin_data_sources', pathname: clean };
      if (third === 'review') return { name: 'admin_data_review', pathname: clean };
    }
    if (first === 'wiki') {
      return { name: 'wiki_article', pathname: clean, param: slug, subParam: third, urlLocale };
    }
  }

  return { name: 'not_found', pathname: clean };
}

export interface RouteMeta {
  title: string;
  description: string;
  breadcrumbs: { label: string; path: string }[];
}

export function getRouteMeta(route: ParsedRoute, locale: Locale = DEFAULT_LOCALE): RouteMeta {
  const base = 'BIZBOX 360 V26.0';
  const seo = I18N_MESSAGES[locale]?.seo ?? I18N_MESSAGES.vi.seo;
  const nav = I18N_MESSAGES[locale]?.navigation ?? I18N_MESSAGES.vi.navigation;
  const v14Labels: Record<Locale, {
    integrationControl: string;
    integrationControlDesc: string;
    login: string;
    loginDesc: string;
    register: string;
    registerDesc: string;
    forgotPassword: string;
    forgotPasswordDesc: string;
    authCallback: string;
    authCallbackDesc: string;
  }> = {
    vi: {
      integrationControl: 'Trung tâm kiểm soát tích hợp',
      integrationControlDesc: 'Theo dõi trạng thái 16 dịch vụ nền tảng và 9 kết nối hệ sinh thái NEXO mà không lộ khóa bí mật.',
      login: 'Đăng nhập tài khoản',
      loginDesc: 'Cổng đăng nhập bảo mật tách biệt khỏi chế độ chuyển vai trò trải nghiệm.',
      register: 'Đăng ký doanh nghiệp',
      registerDesc: 'Tạo tài khoản và hồ sơ doanh nghiệp mới trên hệ sinh thái BIZBOX 360.',
      forgotPassword: 'Khôi phục mật khẩu',
      forgotPasswordDesc: 'Gửi liên kết đặt lại mật khẩu an toàn tới hộp thư đã đăng ký.',
      authCallback: 'Xác thực phiên đăng nhập',
      authCallbackDesc: 'Hoàn tất xác thực chuyển hướng an toàn cho tài khoản của bạn.',
    },
    en: {
      integrationControl: 'Integration Control Center',
      integrationControlDesc: 'Monitor status of 16 platform services and 9 NEXO ecosystem connectors with zero secret exposure.',
      login: 'Sign in',
      loginDesc: 'Secure sign-in portal separated from demo role switching.',
      register: 'Register account',
      registerDesc: 'Create a new account and business profile on BIZBOX 360.',
      forgotPassword: 'Forgot password',
      forgotPasswordDesc: 'Send a secure password reset link to your registered email.',
      authCallback: 'Authentication callback',
      authCallbackDesc: 'Completing secure sign-in redirect verification.',
    },
    zh: {
      integrationControl: '集成控制中心',
      integrationControlDesc: '在不暴露密钥的情况下监控16项平台服务与9项NEXO生态连接器状态。',
      login: '登录账号',
      loginDesc: '与体验角色切换严格隔离的安全登录门户。',
      register: '注册企业账号',
      registerDesc: '在 BIZBOX 360 上创建新账号与企业档案。',
      forgotPassword: '找回密码',
      forgotPasswordDesc: '向已注册邮箱发送安全密码重置链接。',
      authCallback: '登录回调验证',
      authCallbackDesc: '正在完成安全登录跳转验证。',
    },
    ja: {
      integrationControl: '連携コントロールセンター',
      integrationControlDesc: '機密鍵を一切公開せず、16の基盤サービスと9のNEXOエコシステム接続状況を監視します。',
      login: 'ログイン',
      loginDesc: '体験ロール切替から分離された安全なログインポータル。',
      register: 'アカウント登録',
      registerDesc: 'BIZBOX 360 に新しいアカウントと企業プロフィールを作成します。',
      forgotPassword: 'パスワード再設定',
      forgotPasswordDesc: '登録済みメールアドレスへ安全な再設定リンクを送信します。',
      authCallback: '認証コールバック',
      authCallbackDesc: '安全なログイン認証のリダイレクトを確認しています。',
    },
    ko: {
      integrationControl: '연동 제어 센터',
      integrationControlDesc: '비밀 키 노출 없이 16개 플랫폼 서비스와 9개 NEXO 생태계 커넥터 상태를 모니터링합니다.',
      login: '로그인',
      loginDesc: '체험 역할 전환과 엄격히 분리된 보안 로그인 포털입니다.',
      register: '계정 등록',
      registerDesc: 'BIZBOX 360에 새 계정과 기업 프로필을 생성합니다.',
      forgotPassword: '비밀번호 찾기',
      forgotPasswordDesc: '등록된 이메일로 안전한 비밀번호 재설정 링크를 전송합니다.',
      authCallback: '인증 콜백',
      authCallbackDesc: '안전한 로그인 리디렉션 검증을 완료하는 중입니다.',
    },
  };
  const v14m = v14Labels[locale] ?? v14Labels.vi;
  const map: Partial<Record<RouteName, RouteMeta>> = {
    home: {
      title: seo.siteTitle,
      description: seo.siteDescription,
      breadcrumbs: [{ label: nav.home, path: '/' }],
    },
    about: {
      title:
        locale === 'en'
          ? `Commercial Overview & TIM Ecosystem Membership | ${base}`
          : locale === 'zh'
          ? `平台介绍与 TIM 生态会员体系 | ${base}`
          : locale === 'ja'
          ? `BIZBOX 360 ご紹介 & TIM エコシステム会員 | ${base}`
          : locale === 'ko'
          ? `BIZBOX 360 소개 및 TIM 생태계 멤버십 | ${base}`
          : `Giới thiệu BIZBOX 360 & Thành viên hệ sinh thái TIM | ${base}`,
      description:
        locale === 'en'
          ? 'Digital business directory, B2B storefront, Contact Sphere, Power Team and proposed membership plans (0 / 99k / 199k / 499k VND).'
          : 'Danh bạ doanh nghiệp số, gian hàng B2B, nhóm ngành bổ trợ, Power Team và cơ cấu gói thành viên đề xuất (0đ / 99.000đ / 199.000đ / 499.000đ).',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        {
          label:
            locale === 'en' ? 'About' : locale === 'zh' ? '平台介绍' : locale === 'ja' ? 'ご紹介' : locale === 'ko' ? '소개' : 'Giới thiệu',
          path: '/gioi-thieu',
        },
      ],
    },
    wiki: {
      title:
        locale === 'en'
          ? `Business Wiki & Help Center | ${base}`
          : locale === 'zh'
          ? `企业百科与帮助中心 | ${base}`
          : locale === 'ja'
          ? `ビジネスWiki・ヘルプセンター | ${base}`
          : locale === 'ko'
          ? `비즈니스 위키 & 도움말 센터 | ${base}`
          : `Wiki Hướng dẫn & Trung tâm Hỗ trợ | ${base}`,
      description:
        locale === 'en'
          ? 'Self-service onboarding, guides, operations playbooks and role-based documentation for BIZBOX 360.'
          : 'Trung tâm tự học, hướng dẫn đăng ký doanh nghiệp, vận hành gian hàng và hỏi đáp theo chuẩn TIM Ecosystem Wiki Standard V1.0.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: 'Wiki', path: '/wiki' },
      ],
    },
    wiki_category: {
      title: `Wiki · ${route.param || ''} | ${base}`,
      description: 'Nhóm tài liệu hướng dẫn tự vận hành trên BIZBOX 360.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: 'Wiki', path: '/wiki' },
        { label: route.param || '', path: route.pathname },
      ],
    },
    wiki_article: {
      title: `${route.subParam || route.param || 'Guide'} · Wiki | ${base}`,
      description: 'Bài hướng dẫn chi tiết chuẩn 16 mục cho doanh nghiệp trên BIZBOX 360.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: 'Wiki', path: '/wiki' },
        { label: route.param || '', path: `/wiki/${route.param || ''}` },
        { label: route.subParam || '', path: route.pathname },
      ],
    },
    onboarding: {
      title: `Đăng ký hệ sinh thái (20 biểu mẫu) | ${base}`,
      description: 'Trung tâm đăng ký doanh nghiệp và vai trò nghiệp vụ thống nhất BIZBOX 360 V26.0.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: 'Onboarding', path: '/onboarding' },
      ],
    },
    onboarding_form: {
      title: `${route.param || 'Biểu mẫu đăng ký'} · Onboarding | ${base}`,
      description: 'Biểu mẫu đăng ký theo vai trò và ngành nghề trên BIZBOX 360 V26.0.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: 'Onboarding', path: '/onboarding' },
        { label: route.param || '', path: route.pathname },
      ],
    },
    business_hub: {
      title: `Business Command Hub | ${base}`,
      description: 'Trung tâm điều hành mua hàng, bán hàng, báo giá, tăng trưởng và kết nối TIM V26.0.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: 'Business Hub', path: '/business-hub' },
      ],
    },
    website_factory: {
      title: `Business Website Factory | ${base}`,
      description: 'Tạo website doanh nghiệp miễn phí (12 mẫu ngành), liên kết gian hàng BIZBOX và hệ sinh thái NEXO.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: 'Website Factory', path: '/website-factory' },
      ],
    },
    website_builder: {
      title: `Website Builder | ${base}`,
      description: 'Trình chỉnh sửa nội dung, thương hiệu, tên miền và lịch sử phiên bản cho website doanh nghiệp BIZBOX 360.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: 'Website Factory', path: '/website-factory' },
        { label: route.param || 'Builder', path: route.pathname },
      ],
    },
    public_website: {
      title: `${route.param || 'Website doanh nghiệp'} | ${base}`,
      description: 'Trang giới thiệu doanh nghiệp trên nền tảng BIZBOX 360 Business Website Factory.',
      breadcrumbs: [
        { label: nav.home, path: '/' },
        { label: route.param || 'Website', path: route.pathname },
      ],
    },
    integration_control: {
      title: `${v14m.integrationControl} | ${base}`,
      description: v14m.integrationControlDesc,
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: v14m.integrationControl, path: '/integration-control' }],
    },
    login: {
      title: `${v14m.login} | ${base}`,
      description: v14m.loginDesc,
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: v14m.login, path: '/login' }],
    },
    register: {
      title: `${v14m.register} | ${base}`,
      description: v14m.registerDesc,
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: v14m.register, path: '/register' }],
    },
    forgot_password: {
      title: `${v14m.forgotPassword} | ${base}`,
      description: v14m.forgotPasswordDesc,
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: v14m.forgotPassword, path: '/forgot-password' }],
    },
    auth_callback: {
      title: `${v14m.authCallback} | ${base}`,
      description: v14m.authCallbackDesc,
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: v14m.authCallback, path: '/auth/callback' }],
    },
    tool_detail: {
      title: `${route.param || 'Tool'} | ${base}`,
      description: 'BIZBOX Tools V26.0 — 60 verified business utilities connected to commerce.',
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: 'BIZBOX Tools', path: '/tools' }, { label: route.param || '', path: route.pathname }],
    },
    pillars: {
      title: `18 Business Pillars | ${base}`,
      description: 'Unified 18 business ecosystem pillars across BIZBOX 360 V26.0.',
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: '18 Pillars', path: '/pillars' }],
    },
    business_360: {
      title: `Business 360 | ${base}`,
      description: 'Comprehensive business profiles with shareable links and scannable QR codes.',
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: 'Business 360', path: '/business-360' }],
    },
    business_360_detail: {
      title: `${route.param || 'Business 360'} | ${base}`,
      description: 'Public Business 360 profile (demo unverified record).',
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: 'Business 360', path: '/business-360' }, { label: route.param || '', path: route.pathname }],
    },
    admin_center: {
      title: `Administration Center (30) | ${base}`,
      description: '30 ecosystem governance and administration function groups.',
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: 'Admin Center', path: '/admin-center' }],
    },
    workflows: {
      title: `Smart Business Workflows (10) | ${base}`,
      description: '10 cross-module business workflows connecting tools, directory, spaces, and commerce.',
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: 'Workflows', path: '/workflows' }],
    },
    vn_korea: {
      title: seo.vnKoreaTitle,
      description: seo.vnKoreaDescription,
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: nav.vnKorea, path: '/vn-korea' }],
    },
    global_directory: {
      title: seo.globalDirectoryTitle,
      description: seo.globalDirectoryDescription,
      breadcrumbs: [{ label: nav.home, path: '/' }, { label: nav.globalDirectory, path: '/global-directory' }],
    },
    office_space: {
      title: `Văn phòng, Mặt bằng và Thuê thiết bị | ${base}`,
      description: 'Quy trình thuê 12 bước cho 14 loại không gian và thiết bị thương mại, chống trùng lịch và hoa hồng môi giới.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Văn phòng & Mặt bằng', path: '/office-space' }],
    },
    trust_v2: {
      title: `Tín nhiệm Doanh nghiệp 2.0 | ${base}`,
      description: 'Đánh giá dựa trên bằng chứng qua 10 tiêu chí riêng cho doanh nghiệp và người đại diện có đồng thuận.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tín nhiệm 2.0', path: '/trust-v2' }],
    },
    community_events: {
      title: `Cộng đồng, Sự kiện và Tác động xã hội | ${base}`,
      description: 'Quản lý vòng đời 8 bước cho 15 loại chương trình doanh nghiệp và cộng đồng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Cộng đồng & Sự kiện', path: '/community-events' }],
    },
    revenue_fund: {
      title: `Động cơ Doanh thu 2.0 và Quản trị Quỹ | ${base}`,
      description: 'Mô phỏng 10 dòng doanh thu và 4 sổ quỹ kế toán độc lập theo tổng phân bổ đúng 100%.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Doanh thu & Quỹ', path: '/revenue-fund' }],
    },
    commerce: {
      title: `Thương mại doanh nghiệp 12 bước & Tổng chi phí nhận hàng | ${base}`,
      description: 'Quy trình thu mua và bán hàng doanh nghiệp 12 bước hợp nhất: yêu cầu báo giá công khai hoặc kín, 8 nhóm nhà cung cấp, báo giá theo phiên bản, so sánh tổng chi phí nhận hàng và phê duyệt hai cấp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thương mại doanh nghiệp', path: '/commerce' }],
    },
    data_acquisition: {
      title: `Bảng thu thập dữ liệu doanh nghiệp | ${base}`,
      description: 'Quản trị nguồn dữ liệu MD01–MD40, độ phủ 27 ngành trọng tâm, kiểm tra trùng lặp, hàng đợi duyệt hai cấp và báo cáo trung thực mục tiêu so với thực tế.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thu thập dữ liệu', path: '/data-acquisition' }],
    },
    network_growth: {
      title: `Phát triển mạng lưới doanh nghiệp | ${base}`,
      description: 'Kết nối doanh nghiệp 8 chiều, vòng đời giới thiệu không đa cấp có kiểm soát đồng thuận, gợi ý đối tác có giải thích và 8 bảng điều khiển mạng lưới.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Phát triển mạng lưới', path: '/network-growth' }],
    },
    super_id: {
      title: `Định danh doanh nghiệp hợp nhất | ${base}`,
      description: 'Định danh doanh nghiệp thống nhất cho 11 loại tài khoản, phê duyệt hai cấp, lời mời dùng một lần và quyền xuất hoặc xóa dữ liệu.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Định danh hợp nhất', path: '/super-id' }],
    },
    readiness: {
      title: `Sẵn sàng vận hành & Đối soát giá gốc | ${base}`,
      description: 'Kiểm tra chế độ vận hành, 13 cờ thương mại và đối soát giá gốc từ máy chủ.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Sẵn sàng vận hành', path: '/readiness' }],
    },
    matching: {
      title: `Kết nối giao thương & So sánh chi phí nhận hàng | ${base}`,
      description: 'Kết nối doanh nghiệp, nhà sản xuất, nhà phân phối và chuỗi cung ứng có giải thích trọng số minh bạch trong chế độ trải nghiệm.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Kết nối giao thương', path: '/matching' }],
    },
    governance: {
      title: `Quản trị dữ liệu, Phân quyền & Hợp đồng NEXO | ${base}`,
      description: 'Kiểm toán 40 miền dữ liệu chuẩn MD01–MD40, công cụ tệp bảng an toàn, ma trận phân quyền và kiểm thử kết nối NEXO.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Quản trị & Bảo mật', path: '/governance' }],
    },
    inbox: { title: `Hộp thư doanh nghiệp | ${base}`, description: 'Hộp thư hợp nhất mọi hoạt động doanh nghiệp.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Hộp thư doanh nghiệp', path: '/inbox' }] },
    activity: { title: `Nhật ký hoạt động | ${base}`, description: 'Nhật ký hoạt động và kiểm toán toàn hệ thống.', breadcrumbs: [{ label: 'Hộp thư', path: '/inbox' }, { label: 'Nhật ký hoạt động', path: '/activity' }] },
    tasks: { title: `Công việc ưu tiên | ${base}`, description: 'Danh sách công việc ưu tiên của tổ chức.', breadcrumbs: [{ label: 'Hộp thư', path: '/inbox' }, { label: 'Công việc', path: '/tasks' }] },
    approvals: { title: `Phê duyệt hai cấp | ${base}`, description: 'Trung tâm phê duyệt quỹ, khiếu nại và mua sắm.', breadcrumbs: [{ label: 'Hộp thư', path: '/inbox' }, { label: 'Phê duyệt', path: '/approvals' }] },
    notifications: { title: `Thông báo | ${base}`, description: 'Thông báo hợp nhất không trùng lặp.', breadcrumbs: [{ label: 'Hộp thư', path: '/inbox' }, { label: 'Thông báo', path: '/notifications' }] },
    command_center: { title: `Trung tâm điều hành doanh nghiệp | ${base}`, description: 'Bảng điều khiển đa vai trò với số liệu trải nghiệm minh bạch.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trung tâm điều hành', path: '/command-center' }] },
    search: { title: `Tìm kiếm toàn hệ sinh thái | ${base}`, description: 'Tìm kiếm đa ngôn ngữ trên toàn hệ sinh thái BIZBOX 360.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tìm kiếm', path: '/search' }] },
    integrations: { title: `Cổng tích hợp (9 kết nối) | ${base}`, description: 'Bộ điều hợp mô phỏng cho NEXO ERP, VinaOffice, NESTRA, NTrip, NEXO One, ROAR Coffee, VietSource, ViecAI & SOCIVI.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tích hợp', path: '/integrations' }] },
    entitlements: { title: `Quyền lợi & Gói dịch vụ | ${base}`, description: 'Mô phỏng gói thuê bao chống tính phí trùng và tách biệt dòng tiền.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Quyền lợi & Gói', path: '/entitlements' }] },
    trust: { title: `Trung tâm tín nhiệm — BTI, ETI, CTI, SII | ${base}`, description: 'Trung tâm tín nhiệm dựa trên bằng chứng xác minh.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trung tâm tín nhiệm', path: '/trust' }] },
    trust_business: { title: `Chỉ số tín nhiệm doanh nghiệp (BTI) | ${base}`, description: 'Chỉ số tín nhiệm doanh nghiệp minh bạch.', breadcrumbs: [{ label: 'Trung tâm tín nhiệm', path: '/trust' }, { label: 'BTI', path: '/trust/business' }] },
    trust_entrepreneur: { title: `Chỉ số uy tín doanh nhân (ETI) | ${base}`, description: 'Chỉ số uy tín doanh nhân.', breadcrumbs: [{ label: 'Trung tâm tín nhiệm', path: '/trust' }, { label: 'ETI', path: '/trust/entrepreneur' }] },
    trust_community: { title: `Chỉ số tín nhiệm cộng đồng (CTI) | ${base}`, description: 'Chỉ số tín nhiệm cộng đồng.', breadcrumbs: [{ label: 'Trung tâm tín nhiệm', path: '/trust' }, { label: 'CTI', path: '/trust/community' }] },
    trust_verification: { title: `Phương pháp luận & Xác minh tín nhiệm | ${base}`, description: 'Nguyên tắc loại trừ gói trả phí và dữ liệu y tế.', breadcrumbs: [{ label: 'Trung tâm tín nhiệm', path: '/trust' }, { label: 'Phương pháp luận', path: '/trust/verification' }] },
    trust_appeals: { title: `Khiếu nại & Rà soát tín nhiệm | ${base}`, description: 'Quy trình kháng nghị có nhật ký kiểm toán.', breadcrumbs: [{ label: 'Trung tâm tín nhiệm', path: '/trust' }, { label: 'Khiếu nại', path: '/trust/appeals' }] },
    rewards: { title: `Trung tâm điểm ghi nhận mô phỏng | ${base}`, description: 'Sổ cái điểm thưởng không chuyển nhượng và không đa cấp.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Điểm ghi nhận', path: '/rewards' }] },
    rewards_history: { title: `Lịch sử điểm thưởng | ${base}`, description: 'Sổ cái giao dịch điểm mô phỏng.', breadcrumbs: [{ label: 'Điểm ghi nhận', path: '/rewards' }, { label: 'Lịch sử', path: '/rewards/history' }] },
    rewards_catalog: { title: `Danh mục ưu đãi mô phỏng | ${base}`, description: 'Đổi phiếu ưu đãi mô phỏng không quy đổi tiền mặt.', breadcrumbs: [{ label: 'Điểm ghi nhận', path: '/rewards' }, { label: 'Danh mục', path: '/rewards/catalog' }] },
    rewards_achievements: { title: `Huy hiệu & Chứng nhận | ${base}`, description: 'Thành tích thương mại và cộng đồng tách biệt.', breadcrumbs: [{ label: 'Điểm ghi nhận', path: '/rewards' }, { label: 'Huy hiệu', path: '/rewards/achievements' }] },
    fund: { title: `Trung tâm kiểm soát quỹ (F01–F08) | ${base}`, description: 'Quản trị ngân sách nội bộ và phân bổ doanh thu thuần mô phỏng.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trung tâm quỹ', path: '/fund' }] },
    fund_budgets: { title: `8 Quỹ Nội bộ (F01–F08) | ${base}`, description: 'Cấu trúc quỹ kế hoạch mô phỏng.', breadcrumbs: [{ label: 'Trung tâm quỹ', path: '/fund' }, { label: 'Ngân sách', path: '/fund/budgets' }] },
    fund_allocations: { title: `Phân bổ doanh thu thuần | ${base}`, description: 'Tách biệt tiền hàng người bán và thuế.', breadcrumbs: [{ label: 'Trung tâm quỹ', path: '/fund' }, { label: 'Phân bổ', path: '/fund/allocations' }] },
    fund_proposals: { title: `Đề xuất & Duyệt hai cấp | ${base}`, description: 'Kiểm soát duyệt chi độc lập.', breadcrumbs: [{ label: 'Trung tâm quỹ', path: '/fund' }, { label: 'Đề xuất', path: '/fund/proposals' }] },
    fund_reports: { title: `Báo cáo minh bạch quỹ | ${base}`, description: 'Tách biệt ngân sách nội bộ, tài trợ ngoài và hiện vật.', breadcrumbs: [{ label: 'Trung tâm quỹ', path: '/fund' }, { label: 'Báo cáo', path: '/fund/reports' }] },
    event_detail: { title: `Chi tiết sự kiện: ${route.param} | ${base}`, description: 'Thông tin sự kiện hợp nhất BIZBOX 360.', breadcrumbs: [{ label: 'Sự kiện', path: '/events' }, { label: route.param || '', path: route.pathname }] },
    events_calendar: { title: `Lịch sự kiện | ${base}`, description: 'Lịch sự kiện doanh nghiệp & cộng đồng.', breadcrumbs: [{ label: 'Sự kiện', path: '/events' }, { label: 'Lịch', path: '/events/calendar' }] },
    events_map: { title: `Bản đồ sự kiện | ${base}`, description: 'Bản đồ sự kiện OpenStreetMap (tọa độ mô phỏng).', breadcrumbs: [{ label: 'Sự kiện', path: '/events' }, { label: 'Bản đồ', path: '/events/map' }] },
    event_studio: { title: `Không gian ban tổ chức sự kiện | ${base}`, description: 'Tạo và quản trị sự kiện hợp nhất.', breadcrumbs: [{ label: 'Sự kiện', path: '/events' }, { label: 'Ban tổ chức', path: '/event-studio' }] },
    mega_day: { title: `BIZBOX Mega Day 2027 | ${base}`, description: 'Lễ hội giao thương, cộng đồng và vinh danh thường niên.', breadcrumbs: [{ label: 'Sự kiện', path: '/events' }, { label: 'Mega Day', path: '/mega-day' }] },
    awards: { title: `Giải thưởng doanh nghiệp & tác động | ${base}`, description: 'Giải thưởng dựa trên bằng chứng, không mua bán giải.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Giải thưởng', path: '/awards' }] },
    community: { title: `Trung tâm tác động cộng đồng | ${base}`, description: 'Chiến dịch cộng đồng, tình nguyện và đóng góp CON01–CON15.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tác động cộng đồng', path: '/community' }] },
    impact: { title: `Tác động xã hội | ${base}`, description: 'Tác động xã hội và báo cáo trách nhiệm xã hội tự nguyện.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tác động xã hội', path: '/impact' }] },
    campaigns: { title: `30 Mẫu Chiến dịch (IMP01–IMP30) | ${base}`, description: 'Danh mục chiến dịch cộng đồng và môi trường.', breadcrumbs: [{ label: 'Cộng đồng', path: '/community' }, { label: 'Chiến dịch', path: '/campaigns' }] },
    campaign_detail: { title: `Chiến dịch: ${route.param} | ${base}`, description: 'Chi tiết chiến dịch cộng đồng.', breadcrumbs: [{ label: 'Cộng đồng', path: '/community' }, { label: route.param || '', path: route.pathname }] },
    volunteer: { title: `Quản lý Tình nguyện viên | ${base}`, description: 'Ca trực tình nguyện và xác nhận giờ tham gia.', breadcrumbs: [{ label: 'Cộng đồng', path: '/community' }, { label: 'Tình nguyện', path: '/volunteer' }] },
    contributions: { title: `Đóng góp CON01–CON15 | ${base}`, description: 'Ghi nhận và xác minh đóng góp chống trùng lặp.', breadcrumbs: [{ label: 'Cộng đồng', path: '/community' }, { label: 'Đóng góp', path: '/contributions' }] },
    impact_passport: { title: `Hộ chiếu tác động xã hội | ${base}`, description: 'Hộ chiếu tác động xã hội (không chứa dữ liệu y tế).', breadcrumbs: [{ label: 'Cộng đồng', path: '/community' }, { label: 'Hộ chiếu tác động', path: '/impact-passport' }] },
    impact_awards: { title: `Giải thưởng tác động xã hội | ${base}`, description: 'Vinh danh doanh nghiệp vì cộng đồng minh bạch.', breadcrumbs: [{ label: 'Cộng đồng', path: '/community' }, { label: 'Giải thưởng tác động', path: '/impact-awards' }] },
    impact_reports: { title: `Báo cáo Tác động Cộng đồng | ${base}`, description: 'Xuất tệp CSV báo cáo trách nhiệm xã hội tự nguyện nội bộ.', breadcrumbs: [{ label: 'Cộng đồng', path: '/community' }, { label: 'Báo cáo', path: '/impact-reports' }] },
    csr_report: { title: `Báo cáo trách nhiệm xã hội nội bộ | ${base}`, description: 'Báo cáo đóng góp xã hội nội bộ tự nguyện (không phải kiểm toán ESG).', breadcrumbs: [{ label: 'Cộng đồng', path: '/community' }, { label: 'Báo cáo nội bộ', path: '/csr-report' }] },
    interlink: { title: `Liên kết dữ liệu hệ sinh thái | ${base}`, description: 'Khám phá liên kết thực thể xuôi và ngược trên toàn hệ sinh thái.', breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Liên kết thực thể', path: '/interlink' }] },
    directory: {
      title: `Danh bạ Doanh nghiệp Số | ${base}`,
      description: 'Khám phá hồ sơ doanh nghiệp theo hồ sơ năng lực số, bản đồ OpenStreetMap, nhóm ngành bổ trợ và nhóm giải pháp phối hợp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Danh bạ doanh nghiệp', path: '/directory' }],
    },
    atlas: {
      title: `Bản đồ tri thức doanh nghiệp | ${base}`,
      description: 'Sơ đồ tri thức liên kết doanh nghiệp, chuỗi cung ứng, nhóm ngành bổ trợ và đội giải pháp phối hợp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Bản đồ tri thức', path: '/atlas' }],
    },
    company: {
      title: `Hồ sơ doanh nghiệp: ${route.param} | ${base}`,
      description: 'Hồ sơ số doanh nghiệp, năng lực cốt lõi, địa điểm, chứng chỉ và liên kết giao thương.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Danh bạ', path: '/directory' }, { label: route.param || '', path: route.pathname }],
    },
    company_onboarding: {
      title: `Đăng ký & Nhận quyền hồ sơ doanh nghiệp | ${base}`,
      description: 'Quy trình 8 bước tự động lưu nháp và kiểm duyệt độc lập.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đăng ký doanh nghiệp', path: '/company-onboarding' }],
    },
    company_studio: {
      title: `Không gian doanh nghiệp | ${base}`,
      description: 'Quản trị gian hàng số, năng lực doanh nghiệp, cơ hội giao thương và giới thiệu.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Không gian doanh nghiệp', path: '/company-studio' }],
    },
    trade: {
      title: `Trung tâm giao thương — 17 loại cơ hội | ${base}`,
      description: 'Kết nối nhu cầu mua, chào bán, gia công OEM/ODM, xuất nhập khẩu và vòng đời 7 bước.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trung tâm giao thương', path: '/trade' }],
    },
    events: {
      title: `Sự kiện & Kết nối Giao thương | ${base}`,
      description: 'Lịch hội thảo, ngày hội nhà cung cấp và bản đồ sự kiện doanh nghiệp mô phỏng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Sự kiện', path: '/events' }],
    },
    exhibitions: {
      title: `Triển lãm số | ${base}`,
      description: 'Tham quan gian hàng triển lãm số liên kết trực tiếp hồ sơ doanh nghiệp gốc.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Triển lãm số', path: '/exhibitions' }],
    },
    network: {
      title: `Mạng lưới doanh nghiệp & Danh thiếp số | ${base}`,
      description: 'Mạng lưới doanh nhân, danh thiếp số vCard và mã QR kết nối.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mạng lưới doanh nghiệp', path: '/network' }],
    },
    clubs: {
      title: `Câu lạc bộ & Chi hội doanh nhân | ${base}`,
      description: 'Cộng đồng doanh nghiệp theo khu vực, ngành nghề và định hướng xuất khẩu.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'CLB doanh nhân', path: '/clubs' }],
    },
    cards: {
      title: `Danh thiếp số & vCard | ${base}`,
      description: 'Chia sẻ danh thiếp số chuẩn QR và tải tệp liên hệ .vcf.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Danh thiếp số', path: '/cards' }],
    },
    referrals: {
      title: `Hệ thống giới thiệu một cấp | ${base}`,
      description: 'Quản lý lời giới thiệu có xác nhận đồng thuận, kiểm tra trùng và đối soát không đa cấp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Giới thiệu đối tác', path: '/referrals' }],
    },
    meetings: {
      title: `Lịch họp doanh nghiệp & Điểm danh QR | ${base}`,
      description: 'Lịch họp trực tiếp, bài giới thiệu 60 giây và điểm danh bằng mã QR.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Cuộc họp', path: '/meetings' }],
    },
    crm: {
      title: `Quản lý khách hàng riêng tư | ${base}`,
      description: 'Quản lý khách hàng tiềm năng, đối tác và nhiệm vụ tiếp theo riêng tư.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Khách hàng riêng tư', path: '/crm' }],
    },
    contact_spheres: {
      title: `20 Nhóm ngành bổ trợ (CS001–CS020) | ${base}`,
      description: 'Nhóm ngành nghề bổ trợ cùng phục vụ một tệp khách hàng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Nhóm ngành bổ trợ', path: '/contact-spheres' }],
    },
    product_spheres: {
      title: `16 Nhóm sản phẩm mở | ${base}`,
      description: 'Nhóm sản phẩm mở cho phép nhiều nhà cung cấp cạnh tranh minh bạch.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Nhóm sản phẩm mở', path: '/product-spheres' }],
    },
    power_teams: {
      title: `10 Đội giải pháp phối hợp & Báo giá | ${base}`,
      description: 'Đội ngũ giải pháp phối hợp giữ nguyên pháp nhân xuất hóa đơn riêng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đội giải pháp phối hợp', path: '/power-teams' }],
    },
    solutions_marketplace: {
      title: `Chợ Giải pháp Doanh nghiệp | ${base}`,
      description: 'Các gói giải pháp phối hợp liên ngành cho mở văn phòng, nhà xưởng và bán lẻ.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Chợ giải pháp', path: '/solutions-marketplace' }],
    },
    near_me: {
      title: `Khám phá doanh nghiệp gần bạn | ${base}`,
      description: 'Tìm văn phòng, phòng họp, dịch vụ và nhà cung cấp theo bán kính trên bản đồ OpenStreetMap.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Doanh nghiệp gần bạn', path: '/near-me' }],
    },
    one_request: {
      title: `Một yêu cầu — Đa giải pháp | ${base}`,
      description: 'Nhập một mô tả nhu cầu bằng ngôn ngữ tự nhiên để tự động tách hạng mục mặt bằng, nội thất, dịch vụ và thuê thiết bị.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Một yêu cầu', path: '/one-request' }],
    },
    seller: {
      title: `Không gian nhà cung cấp | ${base}`,
      description: 'Quy trình tham gia 9 bước, quản lý sản phẩm chuẩn, nhập dữ liệu bảng, thiết kế gian hàng và chỉ số vận hành.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Nhà cung cấp', path: '/seller' }],
    },
    buyer: {
      title: `Không gian thu mua doanh nghiệp | ${base}`,
      description: 'Quy trình đề xuất mua, phê duyệt, yêu cầu báo giá, đơn đặt hàng, nghiệm thu và chính sách ngân sách.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thu mua', path: '/buyer' }],
    },
    brands: {
      title: `Bách khoa thương hiệu | ${base}`,
      description: 'Tra cứu thương hiệu theo ngành, xuất xứ, nhà phân phối và trạng thái xác thực độc lập.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Bách khoa thương hiệu', path: '/brands' }],
    },
    brand_center: {
      title: `Trung tâm thương hiệu & Ủy quyền | ${base}`,
      description: 'Mạng lưới nhà phân phối, hồ sơ ủy quyền độc lập, bảo hành và báo cáo hàng giả.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trung tâm thương hiệu', path: '/brand-center' }],
    },
    brands_by_industry: {
      title: `Thương hiệu theo ngành | ${base}`,
      description: 'Khám phá thương hiệu phân nhóm theo 40 ngành kinh tế.',
      breadcrumbs: [{ label: 'Thương hiệu', path: '/brands' }, { label: 'Theo ngành', path: '/brands/by-industry' }],
    },
    brands_by_origin: {
      title: `Thương hiệu theo xuất xứ | ${base}`,
      description: 'Khám phá thương hiệu phân nhóm theo quốc gia xuất xứ.',
      breadcrumbs: [{ label: 'Thương hiệu', path: '/brands' }, { label: 'Theo xuất xứ', path: '/brands/by-origin' }],
    },
    brand_detail: {
      title: `Thương hiệu: ${route.param} | ${base}`,
      description: 'Hồ sơ bách khoa thương hiệu và trạng thái xác minh tài nguyên.',
      breadcrumbs: [{ label: 'Thương hiệu', path: '/brands' }, { label: route.param || '', path: route.pathname }],
    },
    industries: {
      title: `Bản đồ 40 ngành kinh tế Việt Nam | ${base}`,
      description: 'Bản đồ 40 ngành và 320 phân ngành đa ngôn ngữ kết nối trực tiếp kho dữ liệu BIZBOX.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: '40 ngành kinh tế', path: '/industries' }],
    },
    industry_detail: {
      title: `Ngành: ${route.param} | ${base}`,
      description: 'Chi tiết ngành kinh tế, phân ngành và các thực thể liên kết.',
      breadcrumbs: [{ label: '40 ngành kinh tế', path: '/industries' }, { label: route.param || '', path: route.pathname }],
    },
    industry_companies: {
      title: `Doanh nghiệp ngành ${route.param} | ${base}`,
      description: 'Danh sách doanh nghiệp thuộc ngành.',
      breadcrumbs: [{ label: '40 ngành kinh tế', path: '/industries' }, { label: route.param || '', path: `/industry/${route.param || ''}` }, { label: 'Doanh nghiệp', path: route.pathname }],
    },
    industry_products: {
      title: `Sản phẩm ngành ${route.param} | ${base}`,
      description: 'Danh sách sản phẩm thuộc ngành.',
      breadcrumbs: [{ label: '40 ngành kinh tế', path: '/industries' }, { label: route.param || '', path: `/industry/${route.param || ''}` }, { label: 'Sản phẩm', path: route.pathname }],
    },
    industry_services: {
      title: `Dịch vụ ngành ${route.param} | ${base}`,
      description: 'Danh sách dịch vụ thuộc ngành.',
      breadcrumbs: [{ label: '40 ngành kinh tế', path: '/industries' }, { label: route.param || '', path: `/industry/${route.param || ''}` }, { label: 'Dịch vụ', path: route.pathname }],
    },
    industry_brands: {
      title: `Thương hiệu ngành ${route.param} | ${base}`,
      description: 'Danh sách thương hiệu thuộc ngành.',
      breadcrumbs: [{ label: '40 ngành kinh tế', path: '/industries' }, { label: route.param || '', path: `/industry/${route.param || ''}` }, { label: 'Thương hiệu', path: route.pathname }],
    },
    industry_supply_chain: {
      title: `Chuỗi cung ứng ngành ${route.param} | ${base}`,
      description: 'Cấu trúc chuỗi cung ứng 5 giai đoạn của ngành.',
      breadcrumbs: [{ label: '40 ngành kinh tế', path: '/industries' }, { label: route.param || '', path: `/industry/${route.param || ''}` }, { label: 'Chuỗi cung ứng', path: route.pathname }],
    },
    universe: {
      title: `Kho dữ liệu doanh nghiệp (MD01–MD40) | ${base}`,
      description: '40 miền dữ liệu chuẩn dùng chung liên kết toàn hệ sinh thái BIZBOX 360.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Kho dữ liệu', path: '/universe' }],
    },
    entrepreneurs: {
      title: `Danh bạ Doanh nhân | ${base}`,
      description: 'Hồ sơ doanh nhân tự nguyện chia sẻ có kiểm soát đồng thuận.',
      breadcrumbs: [{ label: 'Kho dữ liệu', path: '/universe' }, { label: 'Doanh nhân', path: '/entrepreneurs' }],
    },
    factories: {
      title: `Bản đồ nhà máy & sản xuất | ${base}`,
      description: 'Bản đồ nhà máy sản xuất minh bạch trạng thái xác minh.',
      breadcrumbs: [{ label: 'Kho dữ liệu', path: '/universe' }, { label: 'Nhà máy', path: '/factories' }],
    },
    distribution_atlas: {
      title: `Bản đồ phân phối & thương mại | ${base}`,
      description: 'Quan hệ phân phối, đại lý và đối tác thương mại có bằng chứng.',
      breadcrumbs: [{ label: 'Kho dữ liệu', path: '/universe' }, { label: 'Phân phối', path: '/distribution-atlas' }],
    },
    geography: {
      title: `Địa lý kinh tế Việt Nam | ${base}`,
      description: 'Bản đồ trung tâm kinh tế, khu công nghiệp và kho vận trên OpenStreetMap.',
      breadcrumbs: [{ label: 'Kho dữ liệu', path: '/universe' }, { label: 'Địa lý VN', path: '/geography' }],
    },
    templates: {
      title: `Thư viện mẫu hệ sinh thái | ${base}`,
      description: '50 nhóm ngành bổ trợ, 100 nhóm sản phẩm, 30 đội giải pháp, 30 chuỗi cung ứng, 100 mẫu giao thương và 100 mẫu sự kiện.',
      breadcrumbs: [{ label: 'Kho dữ liệu', path: '/universe' }, { label: 'Thư viện mẫu', path: '/templates' }],
    },
    admin_data: {
      title: `Quản trị dữ liệu | ${base}`,
      description: 'Quản trị 40 miền dữ liệu chuẩn, kiểm định chất lượng và sổ nguồn dữ liệu.',
      breadcrumbs: [{ label: 'Quản trị', path: '/admin' }, { label: 'Quản trị dữ liệu', path: '/admin/data' }],
    },
    admin_data_import: {
      title: `Nhập dữ liệu hàng loạt | ${base}`,
      description: 'Tải mẫu UTF-8 BOM, kiểm tra trùng lặp, đồng thuận và xác thực nguồn trước khi nạp.',
      breadcrumbs: [{ label: 'Quản trị dữ liệu', path: '/admin/data' }, { label: 'Nhập dữ liệu', path: '/admin/data/import' }],
    },
    admin_data_quality: {
      title: `Chất lượng & Chênh lệch Dữ liệu | ${base}`,
      description: 'Báo cáo trung thực số lượng thực tế so với mục tiêu.',
      breadcrumbs: [{ label: 'Quản trị dữ liệu', path: '/admin/data' }, { label: 'Chất lượng', path: '/admin/data/quality' }],
    },
    admin_data_sources: {
      title: `Sổ nguồn Dữ liệu & Bản quyền hình ảnh | ${base}`,
      description: 'Quản lý bản quyền, chủ sở hữu, nguồn gốc và hạn chế sử dụng tài nguyên.',
      breadcrumbs: [{ label: 'Quản trị dữ liệu', path: '/admin/data' }, { label: 'Nguồn & Hình ảnh', path: '/admin/data/sources' }],
    },
    admin_data_review: {
      title: `Hàng đợi kiểm duyệt dữ liệu | ${base}`,
      description: 'Rà soát bản ghi chờ xác minh và thiếu tài nguyên chính thức.',
      breadcrumbs: [{ label: 'Quản trị dữ liệu', path: '/admin/data' }, { label: 'Kiểm duyệt', path: '/admin/data/review' }],
    },
    insights: {
      title: `Phân tích dữ liệu doanh nghiệp | ${base}`,
      description: 'Phân tích độ phủ dữ liệu thực tế theo ngành, vùng địa lý và chuỗi cung ứng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Phân tích dữ liệu', path: '/insights' }],
    },
    insights_industries: {
      title: `Phân tích theo ngành | ${base}`,
      description: 'Phân bổ 40 ngành và 320 phân ngành trên BIZBOX 360.',
      breadcrumbs: [{ label: 'Phân tích dữ liệu', path: '/insights' }, { label: 'Ngành hàng', path: '/insights/industries' }],
    },
    insights_geography: {
      title: `Phân tích theo địa lý | ${base}`,
      description: 'Độ phủ trung tâm kinh tế và khu công nghiệp tại Việt Nam.',
      breadcrumbs: [{ label: 'Phân tích dữ liệu', path: '/insights' }, { label: 'Địa lý', path: '/insights/geography' }],
    },
    insights_products: {
      title: `Phân tích sản phẩm & khoảng trống | ${base}`,
      description: 'Khoảng trống vai trò đội giải pháp và liên kết danh mục.',
      breadcrumbs: [{ label: 'Phân tích dữ liệu', path: '/insights' }, { label: 'Sản phẩm', path: '/insights/products' }],
    },
    insights_supply_chains: {
      title: `Phân tích chuỗi cung ứng | ${base}`,
      description: 'Bản đồ 30 mẫu chuỗi cung ứng chuẩn 5 giai đoạn.',
      breadcrumbs: [{ label: 'Phân tích dữ liệu', path: '/insights' }, { label: 'Chuỗi cung ứng', path: '/insights/supply-chains' }],
    },
    distribution: {
      title: `Sàn phân phối — Tuyển đại lý & OEM | ${base}`,
      description: 'Cơ hội làm đại lý, nhà phân phối vùng, đối tác gia công và nhượng quyền doanh nghiệp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Sàn phân phối', path: '/distribution' }],
    },
    founding_partner: {
      title: `Chương trình đối tác sáng lập | ${base}`,
      description: 'Chương trình đối tác sáng lập với cấu hình ưu đãi minh bạch.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đối tác sáng lập', path: '/founding-partner' }],
    },
    building: {
      title: `Sàn dịch vụ tòa nhà | ${base}`,
      description: 'Kết nối ban quản lý, nhà thầu được duyệt, thông báo tòa nhà và mua chung theo tầng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Sàn tòa nhà', path: '/building' }],
    },
    project_room: {
      title: `Không gian dự án đa nhà thầu | ${base}`,
      description: 'Điều phối nhiều nhà thầu trong dự án mở văn phòng, cải tạo, lắp đặt công nghệ và bảo trì.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Không gian dự án', path: '/project-room' }],
    },
    affiliate: {
      title: `Trung tâm tiếp thị liên kết & giới thiệu | ${base}`,
      description: 'Quản lý mã giới thiệu, ghi nhận hoa hồng mô phỏng và chính sách đối soát.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tiếp thị liên kết', path: '/affiliate' }],
    },
    ads: {
      title: `Trung tâm quảng cáo & tài trợ hiển thị | ${base}`,
      description: 'Quản lý chiến dịch tài trợ hiển thị tách biệt hoàn toàn với huy hiệu xác thực.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Quảng cáo', path: '/ads' }],
    },
    demand: {
      title: `Sàn nhu cầu doanh nghiệp | ${base}`,
      description: 'Khám phá nhu cầu mua sỉ, dịch vụ, mặt bằng, gia công và gửi báo giá kín.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Sàn nhu cầu', path: '/demand' }],
    },
    solutions: {
      title: `Giải pháp theo phân khúc: ${route.param} | ${base}`,
      description: 'Gói công cụ và quy trình thu mua tối ưu cho từng mô hình doanh nghiệp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Giải pháp', path: route.pathname }],
    },
    demo_tour: {
      title: `Hành trình trải nghiệm — 8 kịch bản (A–H) | ${base}`,
      description: 'Hướng dẫn trải nghiệm tương tác toàn bộ luồng nghiệp vụ BIZBOX 360.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Hướng dẫn trải nghiệm', path: '/demo-tour' }],
    },
    mall: {
      title: `Gian hàng chính hãng | ${base}`,
      description: 'Gian hàng thương hiệu và nhà phân phối ủy quyền có kiểm duyệt hồ sơ.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Gian hàng chính hãng', path: '/mall' }],
    },
    mall_brand: {
      title: `Gian hàng thương hiệu: ${route.param} | ${base}`,
      description: 'Thông tin thương hiệu, sản phẩm chính hãng, hồ sơ ủy quyền và bảo hành.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Gian hàng chính hãng', path: '/mall' }, { label: route.param || '', path: route.pathname }],
    },
    factory: {
      title: `Trực tiếp nhà máy & Gia công OEM/ODM | ${base}`,
      description: 'Kết nối nhà sản xuất, giá xưởng theo số lượng tối thiểu, đặt mẫu thử và hẹn thăm nhà máy.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trực tiếp nhà máy', path: '/factory' }],
    },
    factory_supplier: {
      title: `Nhà máy: ${route.param} | ${base}`,
      description: 'Năng lực sản xuất, số lượng đặt tối thiểu, gia công OEM/ODM và đặt lịch tham quan nhà máy.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trực tiếp nhà máy', path: '/factory' }, { label: route.param || '', path: route.pathname }],
    },
    shopping: {
      title: `Mua sắm hợp nhất & Sàn thương mại | ${base}`,
      description: 'So sánh nhiều nhà bán trên cùng sản phẩm chuẩn và tối ưu giỏ hàng thông minh.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mua sắm', path: '/shopping' }],
    },
    category: {
      title: `Danh mục: ${route.param} | ${base}`,
      description: 'Khám phá sản phẩm doanh nghiệp theo ngành hàng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mua sắm', path: '/shopping' }, { label: route.param || '', path: route.pathname }],
    },
    product: {
      title: `Chi tiết sản phẩm: ${route.param} | ${base}`,
      description: 'So sánh đề xuất nhiều nhà bán theo tổng chi phí thực tế, thuế VAT, số lượng tối thiểu và bảo hành.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Mua sắm', path: '/shopping' }, { label: route.param || '', path: route.pathname }],
    },
    supplier: {
      title: `Nhà cung cấp: ${route.param} | ${base}`,
      description: 'Gian hàng đối tác thương mại và danh mục tổng hợp doanh nghiệp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Nhà cung cấp', path: '/shopping' }, { label: route.param || '', path: route.pathname }],
    },
    services: {
      title: `Dịch vụ doanh nghiệp | ${base}`,
      description: '21 danh mục dịch vụ vận hành văn phòng với 9 cơ chế định giá.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Dịch vụ', path: '/services' }],
    },
    service_detail: {
      title: `Dịch vụ: ${route.param} | ${base}`,
      description: 'Thông tin cam kết dịch vụ, bảo hành và biểu mẫu đặt dịch vụ.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Dịch vụ', path: '/services' }, { label: route.param || '', path: route.pathname }],
    },
    space: {
      title: `Văn phòng & Kho vận | ${base}`,
      description: 'Văn phòng dịch vụ, truyền thống, phòng họp, kho vận và bảng tính chi phí thuê thực tế.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Văn phòng', path: '/space' }],
    },
    space_detail: {
      title: `Mặt bằng: ${route.param} | ${base}`,
      description: 'Chi tiết diện tích, phí quản lý, đặt cọc và công cụ tính tổng chi phí.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Văn phòng', path: '/space' }, { label: route.param || '', path: route.pathname }],
    },
    rental: {
      title: `Thuê thiết bị văn phòng | ${base}`,
      description: 'Thuê máy photocopy, máy tính xách tay doanh nghiệp, máy chiếu và điều hòa sự kiện.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thuê thiết bị', path: '/rental' }],
    },
    rental_detail: {
      title: `Thuê thiết bị: ${route.param} | ${base}`,
      description: 'Chi tiết giá thuê, đặt cọc, bảo trì và kiểm tra hoàn trả.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thuê thiết bị', path: '/rental' }, { label: route.param || '', path: route.pathname }],
    },
    setup: {
      title: `Thiết kế & lắp đặt văn phòng trọn gói | ${base}`,
      description: 'Lập kế hoạch thiết lập văn phòng trọn gói theo diện tích, nhân sự và ngân sách.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thiết lập văn phòng', path: '/setup' }],
    },
    supply: {
      title: `Cung ứng định kỳ, Mua chung & Đặt lại thông minh | ${base}`,
      description: 'Quản lý hợp đồng cung ứng lặp lại, mua chung theo tòa nhà và đề xuất đặt lại.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Cung ứng & Mua chung', path: '/supply' }],
    },
    clearance: {
      title: `Chợ thanh lý & Kinh tế tuần hoàn | ${base}`,
      description: 'Nội thất và thiết bị công nghệ đã phân loại hạng A/B/C.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Thanh lý', path: '/clearance' }],
    },
    rfq: {
      title: `Yêu cầu báo giá & Quản trị thu mua | ${base}`,
      description: 'Gửi yêu cầu báo giá đa mặt hàng, báo giá kín, so sánh tổng chi phí sở hữu và phê duyệt đơn mua.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Yêu cầu báo giá', path: '/rfq' }],
    },
    partner: {
      title: `Trung tâm đối tác & Tuyển dụng nhà cung cấp | ${base}`,
      description: 'Đăng ký nhà cung cấp, chương trình đối tác sáng lập và nhập danh mục.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đối tác', path: '/partner' }],
    },
    business: {
      title: `Trung tâm doanh nghiệp & Hồ sơ số | ${base}`,
      description: 'Quản trị đa chi nhánh, tài sản QR, chi phí và hồ sơ số văn phòng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trung tâm DN', path: '/business' }],
    },
    tools: {
      title: `Trung tâm Công cụ Doanh nghiệp miễn phí | ${base}`,
      description: 'Công cụ tính chi phí văn phòng, thuế VAT, thuê so với mua, so sánh báo giá và kiểm kê.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Công cụ miễn phí', path: '/tools' }],
    },
    ai: {
      title: `Trợ lý thông minh doanh nghiệp | ${base}`,
      description: 'Bóc tách danh sách mua sắm, soạn yêu cầu báo giá, đề xuất đặt lại và kiểm tra chi phí.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trợ lý thông minh', path: '/ai' }],
    },
    pricing: {
      title: `Bảng giá & Mô hình doanh thu | ${base}`,
      description: 'Các gói thuê bao doanh nghiệp, nhà cung cấp và trợ lý thông minh (cấu hình mô phỏng).',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Bảng giá', path: '/pricing' }],
    },
    account: {
      title: `Tài khoản, Cô lập dữ liệu & Sao lưu | ${base}`,
      description: 'Chuyển đổi công ty/vai trò, kiểm tra lưu trữ cục bộ và xuất/nhập bản sao.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tài khoản', path: '/account' }],
    },
    orders: {
      title: `Đơn hàng tổng & Đơn hàng con | ${base}`,
      description: 'Theo dõi đơn hàng mẫu, phê duyệt, giao hàng và đổi trả.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đơn hàng', path: '/orders' }],
    },
    bookings: {
      title: `Lịch dịch vụ, Thuê thiết bị & Xem mặt bằng | ${base}`,
      description: 'Quản lý các yêu cầu dịch vụ, hợp đồng thuê và lịch hẹn khảo sát.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Lịch đặt', path: '/bookings' }],
    },
    favorites: {
      title: `Sản phẩm đã lưu & Xem gần đây | ${base}`,
      description: 'Danh sách theo dõi và lịch sử xem gần đây của doanh nghiệp.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Đã lưu', path: '/favorites' }],
    },
    messages: {
      title: `Tin nhắn & Thông báo | ${base}`,
      description: 'Kênh trao đổi báo giá và cập nhật hệ thống trong chế độ trải nghiệm.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Tin nhắn', path: '/messages' }],
    },
    admin: {
      title: `Trung tâm quản trị & Tài chính | ${base}`,
      description: 'Trung tâm kiểm soát nền tảng, kiểm duyệt, tài chính 2027–2031, biểu phí và nhật ký kiểm toán.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Trung tâm quản trị', path: '/admin' }],
    },
    help: {
      title: `Trung tâm hỗ trợ & Câu hỏi thường gặp | ${base}`,
      description: 'Hướng dẫn sử dụng chế độ trải nghiệm, quy trình đặt hàng và chính sách xác thực.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Hỗ trợ', path: '/help' }],
    },
    journal: {
      title: `Cẩm nang thu mua & vận hành | ${base}`,
      description: 'Bài viết chuyên sâu, mẫu quy trình thu mua và cẩm nang vận hành văn phòng.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Cẩm nang', path: '/journal' }],
    },
    legal: {
      title: `Điều khoản & Quyền riêng tư | ${base}`,
      description: 'Chính sách quyền riêng tư và điều khoản sử dụng BIZBOX 360.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: 'Pháp lý', path: '/legal' }],
    },
    not_found: {
      title: `404 — Không tìm thấy trang | ${base}`,
      description: 'Đường dẫn bạn truy cập không tồn tại.',
      breadcrumbs: [{ label: 'Trang chủ', path: '/' }, { label: '404', path: route.pathname }],
    },
  };

  return map[route.name] ?? map.not_found!;
}

const PRIVATE_NOINDEX_ROUTES: ReadonlySet<RouteName> = new Set([
  'admin',
  'admin_data',
  'admin_data_import',
  'admin_data_quality',
  'admin_data_sources',
  'admin_data_review',
  'account',
  'orders',
  'bookings',
  'messages',
  'inbox',
  'activity',
  'tasks',
  'approvals',
  'notifications',
  'governance',
  'readiness',
  'integration_control',
  'login',
  'register',
  'forgot_password',
  'auth_callback',
  'crm',
  'business_hub',
  'buyer',
  'seller',
  'setup',
  'command_center',
  'fund',
  'rewards',
  'super_id',
  'admin_center',
  'onboarding_form',
  'website_factory',
  'website_builder',
]);

export function applyDocumentMetadata(route: ParsedRoute, locale: Locale = DEFAULT_LOCALE) {
  const meta = getRouteMeta(route, locale);
  const locMeta = LOCALE_METADATA[locale] ?? LOCALE_METADATA.vi;
  document.title = meta.title;
  document.documentElement.lang = locMeta.bcp47;
  document.documentElement.dir = locMeta.dir;

  const setMeta = (selector: string, attr: 'content' | 'href', val: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };

  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('meta[property="og:title"]', 'content', meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.description);
  setMeta('meta[property="og:locale"]', 'content', locMeta.ogLocale);
  setMeta('meta[name="twitter:title"]', 'content', meta.title);
  setMeta('meta[name="twitter:description"]', 'content', meta.description);

  const isAdminWikiDoc =
    (route.name === 'wiki_category' || route.name === 'wiki_article') && route.param === 'platform-admin';
  const allowIndexing =
    import.meta.env.VITE_PUBLIC_INDEXING_ENABLED === 'true' &&
    !PRIVATE_NOINDEX_ROUTES.has(route.name) &&
    !isAdminWikiDoc;
  let robots = document.querySelector('meta[name="robots"]');
  if (!robots) {
    robots = document.createElement('meta');
    robots.setAttribute('name', 'robots');
    document.head.appendChild(robots);
  }
  robots.setAttribute('content', allowIndexing ? 'index, follow' : 'noindex, nofollow');

  const configuredBase = String(import.meta.env.VITE_CANONICAL_BASE_URL || '').trim().replace(/\/+$/, '');
  const canonicalOrigin = /^https?:\/\//i.test(configuredBase) ? configuredBase : window.location.origin;

  const localizedPath = buildLocalizedPath(route.pathname, locale, Boolean(route.urlLocale));
  const canonicalUrl = `${canonicalOrigin}${localizedPath}`;
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
  setMeta('meta[property="og:url"]', 'content', canonicalUrl);

  // Refresh hreflang alternates for all 5 languages + x-default
  document.querySelectorAll('link[rel="alternate"][data-bizbox-hreflang]').forEach((el) => el.remove());
  for (const loc of SUPPORTED_LOCALES) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', loc);
    link.setAttribute('data-bizbox-hreflang', 'true');
    link.setAttribute('href', `${canonicalOrigin}${buildLocalizedPath(route.pathname, loc, true)}`);
    document.head.appendChild(link);
  }
  const xDef = document.createElement('link');
  xDef.setAttribute('rel', 'alternate');
  xDef.setAttribute('hreflang', 'x-default');
  xDef.setAttribute('data-bizbox-hreflang', 'true');
  xDef.setAttribute('href', `${canonicalOrigin}${buildLocalizedPath(route.pathname, DEFAULT_LOCALE, true)}`);
  document.head.appendChild(xDef);
}

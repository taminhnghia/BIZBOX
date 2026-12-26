import { ArrowRight, Layers, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUSINESS_PILLARS_18, PILLAR_STATUS_LABELS } from '../data/v15EcosystemMeta';
import { V15_MASTER_DATA_TARGETS } from '../data/v15MasterData';
import type { Locale } from '../data/types';

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    openBtn: string;
    demoNote: string;
    kpis: { label: string; value: string }[];
  }
> = {
  vi: {
    eyebrow: 'Kiến trúc hợp nhất · BIZBOX 360 V19.0.0-RC.1',
    title: '18 nhóm phân hệ hệ sinh thái doanh nghiệp',
    subtitle: 'Tất cả phân hệ mua sắm, thương mại, văn phòng, dịch vụ, tín nhiệm, cộng đồng, tài chính, công cụ và kết nối quốc tế hoạt động trên cùng một nền tảng thống nhất.',
    openBtn: 'Mở phân hệ',
    demoNote: 'Trạng thái hiển thị trung thực theo mức độ sẵn sàng hiện tại: các phân hệ chờ khóa dịch vụ ngoài vẫn hoạt động an toàn ở chế độ trải nghiệm.',
    kpis: [
      { label: 'Sản phẩm mẫu', value: `${V15_MASTER_DATA_TARGETS.productsTotal}` },
      { label: 'Doanh nghiệp & NCC', value: `${V15_MASTER_DATA_TARGETS.businessesExpandedTotal}` },
      { label: 'Dịch vụ doanh nghiệp', value: `${V15_MASTER_DATA_TARGETS.servicesExpandedTotal}` },
      { label: 'Văn phòng & không gian', value: `${V15_MASTER_DATA_TARGETS.officesExpandedTotal}` },
      { label: 'Công cụ tiện ích', value: `${V15_MASTER_DATA_TARGETS.toolsTotal}` },
      { label: 'Nhóm quản trị', value: `${V15_MASTER_DATA_TARGETS.adminModulesTotal}` },
    ],
  },
  en: {
    eyebrow: 'Unified Architecture · BIZBOX 360 V19.0.0-RC.1',
    title: '18 Business Ecosystem Pillars',
    subtitle: 'Marketplace, trade, workspaces, services, trust, community, finance, utilities, and global corridors unified inside one platform.',
    openBtn: 'Open pillar',
    demoNote: 'Readiness statuses are reported honestly: modules awaiting external service keys remain safe in demo mode.',
    kpis: [
      { label: 'Demo products', value: `${V15_MASTER_DATA_TARGETS.productsTotal}` },
      { label: 'Businesses & suppliers', value: `${V15_MASTER_DATA_TARGETS.businessesExpandedTotal}` },
      { label: 'B2B services', value: `${V15_MASTER_DATA_TARGETS.servicesExpandedTotal}` },
      { label: 'Offices & spaces', value: `${V15_MASTER_DATA_TARGETS.officesExpandedTotal}` },
      { label: 'Business tools', value: `${V15_MASTER_DATA_TARGETS.toolsTotal}` },
      { label: 'Admin modules', value: `${V15_MASTER_DATA_TARGETS.adminModulesTotal}` },
    ],
  },
  zh: {
    eyebrow: '统一架构 · BIZBOX 360 V19.0.0-RC.1',
    title: '18大企业生态支柱',
    subtitle: '交易、商贸、办公、服务、信用、社群、财务、工具与国际互联统一于同一平台。',
    openBtn: '进入模块',
    demoNote: '状态如实展示：待配置外部密钥的模块在演示模式下保持安全运行。',
    kpis: [
      { label: '演示产品', value: `${V15_MASTER_DATA_TARGETS.productsTotal}` },
      { label: '企业与供应商', value: `${V15_MASTER_DATA_TARGETS.businessesExpandedTotal}` },
      { label: '企业服务', value: `${V15_MASTER_DATA_TARGETS.servicesExpandedTotal}` },
      { label: '办公空间', value: `${V15_MASTER_DATA_TARGETS.officesExpandedTotal}` },
      { label: '实用工具', value: `${V15_MASTER_DATA_TARGETS.toolsTotal}` },
      { label: '管理模块', value: `${V15_MASTER_DATA_TARGETS.adminModulesTotal}` },
    ],
  },
  ja: {
    eyebrow: '統合アーキテクチャ · BIZBOX 360 V19.0.0-RC.1',
    title: '18のビジネスエコシステム領域',
    subtitle: '購買・商取引・オフィス・サービス・信用・コミュニティ・財務・ツール・国際連携を単一基盤で統合。',
    openBtn: '開く',
    demoNote: '外部サービスキー待ちの領域はデモモードで安全に動作します。',
    kpis: [
      { label: 'デモ製品', value: `${V15_MASTER_DATA_TARGETS.productsTotal}` },
      { label: '企業・仕入先', value: `${V15_MASTER_DATA_TARGETS.businessesExpandedTotal}` },
      { label: '法人サービス', value: `${V15_MASTER_DATA_TARGETS.servicesExpandedTotal}` },
      { label: 'オフィス空間', value: `${V15_MASTER_DATA_TARGETS.officesExpandedTotal}` },
      { label: '業務ツール', value: `${V15_MASTER_DATA_TARGETS.toolsTotal}` },
      { label: '管理機能群', value: `${V15_MASTER_DATA_TARGETS.adminModulesTotal}` },
    ],
  },
  ko: {
    eyebrow: '통합 아키텍처 · BIZBOX 360 V19.0.0-RC.1',
    title: '18대 비즈니스 생태계 영역',
    subtitle: '구매, 무역, 오피스, 서비스, 신뢰, 커뮤니티, 재무, 도구, 글로벌 네트워크를 단일 플랫폼에 통합했습니다.',
    openBtn: '모듈 열기',
    demoNote: '외부 서비스 키가 필요한 모듈은 체험 모드에서 안전하게 동작합니다.',
    kpis: [
      { label: '데모 상품', value: `${V15_MASTER_DATA_TARGETS.productsTotal}` },
      { label: '기업·공급사', value: `${V15_MASTER_DATA_TARGETS.businessesExpandedTotal}` },
      { label: '기업 서비스', value: `${V15_MASTER_DATA_TARGETS.servicesExpandedTotal}` },
      { label: '사무실·공간', value: `${V15_MASTER_DATA_TARGETS.officesExpandedTotal}` },
      { label: '비즈니스 도구', value: `${V15_MASTER_DATA_TARGETS.toolsTotal}` },
      { label: '관리 모듈', value: `${V15_MASTER_DATA_TARGETS.adminModulesTotal}` },
    ],
  },
};

export function PillarsHubView() {
  const { locale, navigate } = useApp();
  const c = COPY[locale] ?? COPY.vi;

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">{c.eyebrow}</p>
        <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#155EEF]" />
          {c.title}
        </h1>
        <p className="text-sm text-[#475467] max-w-3xl">{c.subtitle}</p>
        <div className="p-3 bg-[#FFFAEB] border border-[#FEDF89] rounded-md flex items-start gap-2 text-xs text-[#B54708]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{c.demoNote}</span>
        </div>
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {c.kpis.map((k) => (
          <div key={k.label} className="bg-white border border-[#E4E7EC] rounded-lg p-4">
            <p className="text-[11px] text-[#667085]">{k.label}</p>
            <p className="text-xl font-bold font-mono tabular-nums text-[#101828] mt-1">{k.value}</p>
          </div>
        ))}
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {BUSINESS_PILLARS_18.map((pillar) => {
          const badgeCls =
            pillar.status === 'active_demo'
              ? 'bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]'
              : pillar.status === 'foundation_ready'
              ? 'bg-[#EFF8FF] text-[#175CD3] border-[#B2DDFF]'
              : 'bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]';
          return (
            <div key={pillar.id} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#667085]">{pillar.id}</span>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${badgeCls}`}>
                    {PILLAR_STATUS_LABELS[pillar.status][locale]}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#101828]">{pillar.name[locale]}</h2>
                <p className="text-xs text-[#475467] leading-relaxed">{pillar.description[locale]}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate(pillar.primaryRoute)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer w-fit"
              >
                {c.openBtn}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}

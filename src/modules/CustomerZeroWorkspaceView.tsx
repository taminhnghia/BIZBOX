import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Coffee,
  ExternalLink,
  FileCheck2,
  Globe,
  Layers,
  Lock,
  PlugZap,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Locale } from '../data/types';
import {
  CUSTOMER_ZERO_ENTERPRISES,
  CUSTOMER_ZERO_ISOLATION_CHECKS,
  CUSTOMER_ZERO_SOURCE_BASELINE,
  ROAR_GS1_CATEGORY_MAPPINGS,
  ROAR_VERIFIED_MASCOTS,
  ROAR_VERIFIED_RETAIL_PACK_DISCOUNTS,
  ROAR_VERIFIED_WHOLESALE_TIERS,
  getCustomerZeroNexoMatrix,
  pickCzText,
  runCustomerZeroDryRunImport,
  type CustomerZeroEnterpriseProfile,
  type VerificationDataStatus,
} from '../lib/customerZeroRegistry';
import {
  CompactKpiCard,
  DataTable,
  DetailDrawer,
  EnterpriseHierarchyPanel,
  StatusIndicator,
  WorkspaceTabs,
  type DataTableColumn,
  type StatusTone,
} from '../components/workspace';

type CzSubTab = 'overview' | 'hierarchy' | 'roar_catalog' | 'websites' | 'nexo' | 'isolation';

const CZ_LABELS: Record<
  Locale,
  {
    subtitle: string;
    tabs: Record<CzSubTab, string>;
    kpis: [string, string, string, string];
    legalWarningTitle: string;
    legalWarningBody: string;
    viewDetails: string;
    openWorkspace: string;
    draftOnlyBadge: string;
    preserveDomainNote: string;
    missingInputsTitle: string;
    dryRunTitle: string;
    dryRunNote: string;
    roarMascotTitle: string;
    pricingRulesTitle: string;
    nexoTitle: string;
    isoTitle: string;
    statusMap: Record<VerificationDataStatus, string>;
    drawerFields: string;
    drawerSources: string;
    drawerLinks: string;
    close: string;
  }
> = {
  vi: {
    subtitle: 'Dữ liệu kiểm chứng thực tế · Không tự tạo MST/giá/ảnh · Chưa ghi dữ liệu Production · 19/19 cờ thương mại OFF',
    tabs: {
      overview: 'AG & ROAR Coffee',
      hierarchy: 'Đa thương hiệu & Địa điểm',
      roar_catalog: 'Dry-run danh mục ROAR',
      websites: 'Website nháp (Draft)',
      nexo: 'Hệ sinh thái NEXO',
      isolation: 'Cô lập tenant & Bảo mật',
    },
    kpis: ['Doanh nghiệp Customer Zero', 'Dòng mã vạch GS1 ROAR', 'Bản ghi sẵn sàng ghi DB', 'Cờ thương mại đang bật'],
    legalWarningTitle: 'Quyết định chính thức: 1 pháp nhân (CÔNG TY CỔ PHẦN ĐẦU TƯ AG) sở hữu ROAR Coffee',
    legalWarningBody:
      'AG và ROAR Coffee dùng chung một pháp nhân và một mã số thuế (đang chờ GPKD xác nhận MST). Chuỗi DEMO cũ "Công ty TNHH ROAR Coffee" đã bị cách ly.',
    viewDetails: 'Xem hồ sơ kiểm chứng',
    openWorkspace: 'Mở workspace',
    draftOnlyBadge: 'Bản nháp (Draft) · Chưa xuất bản',
    preserveDomainNote: 'Giữ nguyên tên miền chính thức https://roarcoffee.vn/ (không thay DNS)',
    missingInputsTitle: 'Hạng mục cần TIM xác nhận / cung cấp thêm',
    dryRunTitle: 'Báo cáo nhập thử (Dry-run) danh mục ROAR Coffee',
    dryRunNote:
      'File master JSON tham chiếu trong ROAR-Coffee-V3 trả HTTP 404 trên GitHub main và roarcoffee.vn/api/products trả NOT_FOUND. Do đó 0 bản ghi sản phẩm được phép ghi tự động.',
    roarMascotTitle: '8 linh vật chính thức & 4 dòng chủ lực đã duyệt',
    pricingRulesTitle: 'Quy tắc chiết khấu bán lẻ & 5 bậc giá sỉ (từ ROAR-Coffee-V3)',
    nexoTitle: 'Trạng thái tích hợp hệ sinh thái NEXO (không giả lập kết nối)',
    isoTitle: 'Ma trận kiểm thử cô lập dữ liệu AG ↔ ROAR Coffee',
    statusMap: {
      VERIFIED_PUBLIC: 'Đã kiểm chứng công khai',
      VERIFIED_CODEBASE: 'Đã có trong mã nguồn',
      PENDING_VERIFICATION: 'Chờ xác minh',
      PENDING_OWNER_INPUT: 'Chờ TIM cung cấp',
      PENDING_SOURCE_EXPORT: 'Chờ xuất dữ liệu gốc',
      QUARANTINED_DEMO_SEED: 'Cách ly (DEMO cũ)',
    },
    drawerFields: 'Đối chiếu dữ liệu đã kiểm chứng',
    drawerSources: 'Kho mã nguồn tham chiếu (chỉ đọc)',
    drawerLinks: 'Điều hướng workflow hiện hữu',
    close: 'Đóng',
  },
  en: {
    subtitle: 'Verified provenance only · Zero fabricated MST/prices/images · Zero Production writes · 19/19 commercial flags OFF',
    tabs: {
      overview: 'AG & ROAR Coffee',
      hierarchy: 'Multi-Brand & Locations',
      roar_catalog: 'ROAR Dry-run Catalog',
      websites: 'Draft Websites',
      nexo: 'NEXO Ecosystem',
      isolation: 'Tenant Isolation & Security',
    },
    kpis: ['Customer Zero tenants', 'ROAR GS1 category ranges', 'Records ready for DB write', 'Commercial flags enabled'],
    legalWarningTitle: 'Official owner decision: 1 legal entity (CÔNG TY CỔ PHẦN ĐẦU TƯ AG) owns ROAR Coffee',
    legalWarningBody:
      'AG and ROAR Coffee share one legal entity and one Tax ID (pending license confirmation). Legacy DEMO string "Công ty TNHH ROAR Coffee" is quarantined.',
    viewDetails: 'Inspect evidence',
    openWorkspace: 'Open workspace',
    draftOnlyBadge: 'Draft only · Not published',
    preserveDomainNote: 'Preserve official https://roarcoffee.vn/ (no DNS changes)',
    missingInputsTitle: 'Pending owner confirmation / inputs',
    dryRunTitle: 'ROAR Coffee catalog dry-run import report',
    dryRunNote:
      'The master JSON referenced by ROAR-Coffee-V3 returns HTTP 404 on GitHub main and roarcoffee.vn/api/products returns NOT_FOUND. Zero product records are eligible for automatic write.',
    roarMascotTitle: '8 official mascots & 4 approved flagship mappings',
    pricingRulesTitle: 'Retail pack discounts & 5-tier wholesale rules (from ROAR-Coffee-V3)',
    nexoTitle: 'NEXO ecosystem integration readiness (no fake connected states)',
    isoTitle: 'AG ↔ ROAR Coffee tenant isolation verification matrix',
    statusMap: {
      VERIFIED_PUBLIC: 'Verified public',
      VERIFIED_CODEBASE: 'Verified in codebase',
      PENDING_VERIFICATION: 'Pending verification',
      PENDING_OWNER_INPUT: 'Pending owner input',
      PENDING_SOURCE_EXPORT: 'Pending source export',
      QUARANTINED_DEMO_SEED: 'Quarantined (legacy DEMO)',
    },
    drawerFields: 'Verified field provenance',
    drawerSources: 'Read-only source repositories',
    drawerLinks: 'Existing workflow links',
    close: 'Close',
  },
  zh: {
    subtitle: '仅基于可核验来源 · 不伪造税号/价格/图片 · 未写入生产库 · 19/19 商业开关关闭',
    tabs: {
      overview: 'AG 与 ROAR Coffee',
      hierarchy: '多品牌与网点',
      roar_catalog: 'ROAR 目录演练',
      websites: '网站草稿 (Draft)',
      nexo: 'NEXO 生态',
      isolation: '租户隔离与安全',
    },
    kpis: ['零号客户租户', 'ROAR GS1 类目段', '允许写入生产记录', '已开启商业开关'],
    legalWarningTitle: '官方决定：单一法人（AG）拥有商业品牌 ROAR Coffee',
    legalWarningBody: 'AG 与 ROAR Coffee 共用同一法人及税号（税号待营业执照核验）。旧演示种子字符串已隔离。',
    viewDetails: '查看核验档案',
    openWorkspace: '打开工作区',
    draftOnlyBadge: '草稿模式 · 未发布',
    preserveDomainNote: '保留官网 https://roarcoffee.vn/（不变更 DNS）',
    missingInputsTitle: '待负责人确认或补充材料',
    dryRunTitle: 'ROAR Coffee 商品目录导入演练报告',
    dryRunNote: 'ROAR-Coffee-V3 引用的主 JSON 在 GitHub main 返回 404，roarcoffee.vn/api/products 返回 NOT_FOUND。0 条记录可执行写入。',
    roarMascotTitle: '8 个官方吉祥物与 4 大主推映射',
    pricingRulesTitle: '零售包折扣与 5 阶批发规则',
    nexoTitle: 'NEXO 生态集成状态（无伪造已连接）',
    isoTitle: 'AG ↔ ROAR Coffee 租户隔离测试矩阵',
    statusMap: {
      VERIFIED_PUBLIC: '公开已核验',
      VERIFIED_CODEBASE: '源码已核验',
      PENDING_VERIFICATION: '待核验',
      PENDING_OWNER_INPUT: '待补充',
      PENDING_SOURCE_EXPORT: '待导出',
      QUARANTINED_DEMO_SEED: '已隔离(旧演示)',
    },
    drawerFields: '字段来源核验',
    drawerSources: '只读来源仓库',
    drawerLinks: '现有工作流入口',
    close: '关闭',
  },
  ja: {
    subtitle: '検証済みソースのみ · 税番号/価格/画像の捏造なし · 本番書込なし · 商用フラグ 19/19 OFF',
    tabs: {
      overview: 'AG & ROAR Coffee',
      hierarchy: 'マルチブランド・拠点',
      roar_catalog: 'ROAR 取込ドライラン',
      websites: '下書きサイト (Draft)',
      nexo: 'NEXO エコシステム',
      isolation: 'テナント分離と保安',
    },
    kpis: ['Customer Zero 企業', 'ROAR GS1 カテゴリ', '本番書込可能件数', '有効な商用フラグ'],
    legalWarningTitle: '公式決定：単一法人（AG）が ROAR Coffee を所有',
    legalWarningBody: 'AG と ROAR Coffee は単一法人・単一税番号を共有します（登記確認待ち）。旧デモ表記は隔離済みです。',
    viewDetails: '証憑を確認',
    openWorkspace: '画面を開く',
    draftOnlyBadge: '下書き (Draft) · 未公開',
    preserveDomainNote: '公式 https://roarcoffee.vn/ を維持（DNS 変更なし）',
    missingInputsTitle: 'オーナー確認・提供待ち項目',
    dryRunTitle: 'ROAR Coffee 商品マスタ取込ドライラン報告',
    dryRunNote: 'ROAR-Coffee-V3 の主 JSON は GitHub main で HTTP 404、API も NOT_FOUND のため、自動書込対象は 0 件です。',
    roarMascotTitle: '公式 8 マスコットと主要 4 ライン',
    pricingRulesTitle: '小売パック割引と 5 段階卸価格ルール',
    nexoTitle: 'NEXO 連携準備状況（偽の接続表示なし）',
    isoTitle: 'AG ↔ ROAR Coffee テナント分離検証マトリクス',
    statusMap: {
      VERIFIED_PUBLIC: '公開検証済',
      VERIFIED_CODEBASE: 'コード検証済',
      PENDING_VERIFICATION: '確認待ち',
      PENDING_OWNER_INPUT: '入力待ち',
      PENDING_SOURCE_EXPORT: 'データ出力待ち',
      QUARANTINED_DEMO_SEED: '隔離(旧デモ)',
    },
    drawerFields: '項目別ソース証憑',
    drawerSources: '参照リポジトリ（読取専用）',
    drawerLinks: '既存ワークフローリンク',
    close: '閉じる',
  },
  ko: {
    subtitle: '검증된 출처만 사용 · 세번/가격/이미지 조작 없음 · 운영 DB 쓰기 없음 · 상업 플래그 19/19 OFF',
    tabs: {
      overview: 'AG & ROAR Coffee',
      hierarchy: '멀티 브랜드·사업장',
      roar_catalog: 'ROAR 카탈로그 드라이런',
      websites: '초안 웹사이트 (Draft)',
      nexo: 'NEXO 생태계',
      isolation: '테넌트 격리 및 보안',
    },
    kpis: ['Customer Zero 기업', 'ROAR GS1 카테고리', '운영 쓰기 가능 건수', '활성 상업 플래그'],
    legalWarningTitle: '공식 결정: 단일 법인(AG)이 ROAR Coffee 소유',
    legalWarningBody: 'AG와 ROAR Coffee는 단일 법인 및 사업자번호를 공유합니다(등록증 확인 대기). 구 데모 문구는 격리됨.',
    viewDetails: '검증 내역 보기',
    openWorkspace: '워크스페이스 열기',
    draftOnlyBadge: '초안(Draft) · 미게시',
    preserveDomainNote: '공식 https://roarcoffee.vn/ 유지(DNS 변경 없음)',
    missingInputsTitle: '오너 확인 및 추가 제출 필요 항목',
    dryRunTitle: 'ROAR Coffee 카탈로그 드라이런 가져오기 보고서',
    dryRunNote: 'ROAR-Coffee-V3 마스터 JSON이 GitHub main에서 HTTP 404이며 API도 NOT_FOUND이므로 자동 쓰기 대상은 0건입니다.',
    roarMascotTitle: '공식 8 마스코트 및 4개 주력 라인',
    pricingRulesTitle: '소매 묶음 할인 및 5단계 도매 가격 규칙',
    nexoTitle: 'NEXO 생태계 연동 준비 상태(허위 연결 없음)',
    isoTitle: 'AG ↔ ROAR Coffee 테넌트 격리 검증 매트릭스',
    statusMap: {
      VERIFIED_PUBLIC: '공개 검증됨',
      VERIFIED_CODEBASE: '코드 검증됨',
      PENDING_VERIFICATION: '검증 대기',
      PENDING_OWNER_INPUT: '입력 대기',
      PENDING_SOURCE_EXPORT: '원본 추출 대기',
      QUARANTINED_DEMO_SEED: '격리(구 데모)',
    },
    drawerFields: '필드별 출처 증빙',
    drawerSources: '읽기 전용 소스 저장소',
    drawerLinks: '기존 워크플로우 이동',
    close: '닫기',
  },
};

function statusToneFor(status: VerificationDataStatus): StatusTone {
  if (status === 'VERIFIED_PUBLIC' || status === 'VERIFIED_CODEBASE') return 'success';
  if (status === 'QUARANTINED_DEMO_SEED') return 'blocked';
  return 'pending';
}

export function CustomerZeroWorkspaceView() {
  const { locale, navigate } = useApp();
  const text = CZ_LABELS[locale] ?? CZ_LABELS.vi;
  const [subTab, setSubTab] = useState<CzSubTab>('overview');
  const [selectedEnterprise, setSelectedEnterprise] = useState<CustomerZeroEnterpriseProfile | null>(null);

  const dryRun = useMemo(() => runCustomerZeroDryRunImport(), []);
  const nexoRows = useMemo(() => getCustomerZeroNexoMatrix(), []);

  const dryRunColumns: DataTableColumn<(typeof dryRun.rows)[number]>[] = [
    {
      key: 'category',
      header: 'Category / Key',
      render: (r) => (
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold text-[#101828] truncate max-w-[200px]">
            {r.sourceKey}
          </p>
          <p className="text-[11px] text-[#667085] truncate">{r.categoryKey}</p>
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Product / Mapping',
      render: (r) => (
        <div className="min-w-0 max-w-[240px]">
          <p className="font-medium text-[#101828] truncate">{locale === 'vi' ? r.nameVi : r.nameEn}</p>
          <p className="text-[11px] text-[#667085] truncate">
            {r.packagingSpec ? `${r.packagingSpec} · ` : ''}
            {r.sku ? `SKU: ${r.sku}` : 'SKU: —'}
          </p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price / Stock',
      align: 'right',
      render: (r) => (
        <div className="font-mono tabular-nums text-[11px]">
          <p className="text-[#101828]">{r.priceVnd !== null ? `${r.priceVnd.toLocaleString('vi-VN')}₫` : '—'}</p>
          <p className="text-[#667085]">{r.inventoryQty !== null ? `qty: ${r.inventoryQty}` : 'qty: —'}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Dry-run Decision',
      render: (r) => (
        <StatusIndicator
          label={
            r.importAction === 'HOLD_QUARANTINED_DEMO'
              ? 'QUARANTINED'
              : r.importAction === 'READY_SCHEMA_ONLY'
              ? 'SCHEMA_ONLY'
              : 'BLOCKED_404'
          }
          tone={r.importAction === 'HOLD_QUARANTINED_DEMO' ? 'blocked' : r.importAction === 'READY_SCHEMA_ONLY' ? 'info' : 'warning'}
          mono
        />
      ),
    },
    {
      key: 'reason',
      header: 'Reason / Provenance',
      render: (r) => (
        <div className="max-w-[300px]">
          <p className="text-[11px] text-[#344054] leading-snug">{r.blockingReason}</p>
          <p className="text-[10px] font-mono text-[#667085] truncate">{r.sourceProvenance}</p>
        </div>
      ),
    },
  ];

  const nexoColumns: DataTableColumn<(typeof nexoRows)[number]>[] = [
    {
      key: 'name',
      header: 'Connector',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#101828]">{r.name}</p>
          <p className="font-mono text-[10px] text-[#667085]">{r.connectorId} · {r.contractVersion}</p>
        </div>
      ),
    },
    {
      key: 'state',
      header: 'Status',
      render: (r) => (
        <StatusIndicator
          label={r.defaultState === 'disabled' ? 'DISABLED' : 'NOT_CONFIGURED'}
          tone={r.defaultState === 'disabled' ? 'blocked' : 'pending'}
          mono
        />
      ),
    },
    {
      key: 'live',
      header: 'Live Sync',
      render: () => <StatusIndicator label="OFF" tone="neutral" mono />,
    },
    {
      key: 'env',
      header: 'Required Env Vars',
      render: (r) => (
        <p className="font-mono text-[11px] text-[#475467] truncate max-w-[260px]" title={r.requiredEnvVars.join(', ')}>
          {r.requiredEnvVars.length > 0 ? r.requiredEnvVars.join(', ') : '—'}
        </p>
      ),
    },
    {
      key: 'mapping',
      header: 'AG / ROAR Mapping',
      render: (r) => (
        <span className="text-[11px] text-[#667085]">{pickCzText(r.note, locale)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      {/* Compact KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <CompactKpiCard
          label={text.kpis[0]}
          value={CUSTOMER_ZERO_ENTERPRISES.length}
          detail="AG · ROAR Coffee (Draft)"
          icon={<Building2 className="w-4 h-4" />}
        />
        <CompactKpiCard
          label={text.kpis[1]}
          value={ROAR_GS1_CATEGORY_MAPPINGS.length}
          detail={`GS1 ${CUSTOMER_ZERO_SOURCE_BASELINE.gs1CompanyPrefix} · ${dryRun.totalVerifiedPepperSlugs} pepper slugs`}
          icon={<Coffee className="w-4 h-4" />}
        />
        <CompactKpiCard
          label={text.kpis[2]}
          value={dryRun.totalReadyToWriteProduction}
          detail="Master JSON HTTP 404"
          tone="warning"
          icon={<FileCheck2 className="w-4 h-4" />}
        />
        <CompactKpiCard
          label={text.kpis[3]}
          value={`${CUSTOMER_ZERO_SOURCE_BASELINE.commercialFlagsEnabled}/${CUSTOMER_ZERO_SOURCE_BASELINE.totalCommercialFlags}`}
          detail="Payments · Sync · Auto-publish OFF"
          tone="success"
          icon={<ShieldCheck className="w-4 h-4" />}
        />
      </div>

      {/* Honest Legal Entity Discrepancy Banner */}
      <div className="bg-[#FFF4E5] border border-[#FEDF89] rounded-lg px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#7A2E0E]">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B54708]" />
        <div className="space-y-0.5">
          <p className="font-semibold">{text.legalWarningTitle}</p>
          <p className="leading-snug">{text.legalWarningBody}</p>
          <p className="text-[11px] font-mono opacity-90">{text.subtitle}</p>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
        <WorkspaceTabs<CzSubTab>
          activeId={subTab}
          onChange={setSubTab}
          ariaLabel="Customer Zero Workspace"
          items={[
            { id: 'overview', label: text.tabs.overview, icon: <Building2 className="w-3.5 h-3.5" /> },
            { id: 'hierarchy', label: text.tabs.hierarchy, icon: <Layers className="w-3.5 h-3.5" /> },
            { id: 'roar_catalog', label: text.tabs.roar_catalog, count: dryRun.rows.length, icon: <Coffee className="w-3.5 h-3.5" /> },
            { id: 'websites', label: text.tabs.websites, count: 2, icon: <Globe className="w-3.5 h-3.5" /> },
            { id: 'nexo', label: text.tabs.nexo, count: nexoRows.length, icon: <PlugZap className="w-3.5 h-3.5" /> },
            { id: 'isolation', label: text.tabs.isolation, count: CUSTOMER_ZERO_ISOLATION_CHECKS.length, icon: <Lock className="w-3.5 h-3.5" /> },
          ]}
        />

        <div className="p-3 lg:p-4">
          {subTab === 'hierarchy' && <EnterpriseHierarchyPanel locale={locale} />}
          {subTab === 'overview' && (
            <div className="grid lg:grid-cols-2 gap-3">
              {CUSTOMER_ZERO_ENTERPRISES.map((ent) => {
                const verifiedCount = ent.fields.filter(
                  (f) => f.status === 'VERIFIED_PUBLIC' || f.status === 'VERIFIED_CODEBASE'
                ).length;
                return (
                  <article
                    key={ent.key}
                    className="border border-[#E4E7EC] rounded-lg p-3.5 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
                            {ent.key === 'ag' ? (
                              <Building2 className="w-4 h-4 text-[#155EEF] shrink-0" />
                            ) : (
                              <Coffee className="w-4 h-4 text-[#00552B] shrink-0" />
                            )}
                            <span className="truncate">{ent.brandDisplayName}</span>
                          </h3>
                          <p className="text-[11px] text-[#475467] mt-0.5">
                            {locale === 'vi' ? ent.taglineVi : ent.taglineEn}
                          </p>
                        </div>
                        <StatusIndicator label="DRAFT" tone="pending" mono />
                      </div>

                      <p className="text-[11px] text-[#475467] leading-relaxed">
                        {pickCzText(ent.legalEntityNote, locale)}
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-[11px] border-t border-b border-[#E4E7EC] py-2">
                        <div>
                          <span className="text-[#667085] block">Email</span>
                          <span className="font-mono text-[#101828] break-all">
                            {ent.verifiedEmailGeneral ?? '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#667085] block">Verified fields</span>
                          <span className="font-mono tabular-nums text-[#101828]">
                            {verifiedCount} / {ent.fields.length}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#667085] block">Slug</span>
                          <span className="font-mono text-[#101828]">{ent.fixtureSlug}</span>
                        </div>
                        <div>
                          <span className="text-[#667085] block">Official domain</span>
                          <span className="font-mono text-[#101828]">
                            {ent.officialExternalWebsite ?? '—'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-[#344054]">
                          {text.missingInputsTitle}
                        </p>
                        <ul className="space-y-1 text-[11px] text-[#667085] list-disc pl-4">
                          {ent.missingOwnerInputs.map((m, idx) => (
                            <li key={idx}>{pickCzText(m, locale)}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E4E7EC]">
                      <button
                        type="button"
                        onClick={() => setSelectedEnterprise(ent)}
                        className="h-9 lg:h-8 px-3 rounded-md border border-[#D0D5DD] bg-white text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
                      >
                        {text.viewDetails}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/websites?slug=${ent.fixtureSlug}`)}
                        className="h-9 lg:h-8 px-3 rounded-md bg-[#155EEF] text-white text-xs font-semibold hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        {text.openWorkspace}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/site/${ent.fixtureSlug}?preview=1`)}
                        className="h-9 lg:h-8 px-3 rounded-md border border-[#D0D5DD] bg-white text-xs font-medium text-[#344054] hover:border-[#155EEF] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Preview
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {subTab === 'roar_catalog' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-[#101828]">{text.dryRunTitle}</h3>
                <p className="text-[11px] text-[#475467]">{text.dryRunNote}</p>
              </div>

              <DataTable
                columns={dryRunColumns}
                rows={dryRun.rows}
                getRowKey={(r) => r.idempotencyKey}
                maxHeightClass="max-h-[380px]"
                mobileCard={(r) => (
                  <div className="space-y-1 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#101828] break-all">{r.sourceKey}</span>
                      <StatusIndicator
                        label={r.importAction === 'HOLD_QUARANTINED_DEMO' ? 'QUARANTINED' : r.importAction === 'READY_SCHEMA_ONLY' ? 'SCHEMA' : 'BLOCKED'}
                        tone={r.importAction === 'HOLD_QUARANTINED_DEMO' ? 'blocked' : r.importAction === 'READY_SCHEMA_ONLY' ? 'info' : 'warning'}
                        mono
                      />
                    </div>
                    <p className="text-[#344054]">{locale === 'vi' ? r.nameVi : r.nameEn}</p>
                    <p className="text-[11px] text-[#667085]">{r.blockingReason}</p>
                  </div>
                )}
              />

              <div className="grid lg:grid-cols-2 gap-3 pt-1">
                <div className="border border-[#E4E7EC] rounded-lg p-3 space-y-2">
                  <h4 className="text-xs font-bold text-[#101828]">{text.roarMascotTitle}</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    {ROAR_VERIFIED_MASCOTS.map((m) => (
                      <div key={m.code} className="border border-[#E4E7EC] rounded p-2">
                        <p className="font-semibold text-[#101828]">{m.vi}</p>
                        <p className="text-[#667085] font-mono text-[10px]">{m.en}</p>
                        <p className="text-[10px] text-[#475467] mt-0.5 truncate">
                          {m.flagshipLine ?? 'pending_approval'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-[#E4E7EC] rounded-lg p-3 space-y-2">
                  <h4 className="text-xs font-bold text-[#101828]">{text.pricingRulesTitle}</h4>
                  <div className="grid sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="space-y-1">
                      <p className="font-semibold text-[#344054]">Retail pack discounts</p>
                      {ROAR_VERIFIED_RETAIL_PACK_DISCOUNTS.map((t) => (
                        <p key={t.minQty} className="font-mono tabular-nums text-[#475467]">
                          {locale === 'vi' ? t.labelVi : t.labelEn}
                        </p>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-[#344054]">Wholesale 5 tiers (beans)</p>
                      {ROAR_VERIFIED_WHOLESALE_TIERS.map((t) => (
                        <p key={t.minKg} className="font-mono tabular-nums text-[#475467]">
                          {locale === 'vi' ? t.labelVi : t.labelEn}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {subTab === 'websites' && (
            <div className="grid lg:grid-cols-2 gap-3">
              {CUSTOMER_ZERO_ENTERPRISES.map((ent) => (
                <div
                  key={ent.key}
                  className="border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col"
                >
                  <div
                    className="px-4 py-3 text-white space-y-1"
                    style={{ backgroundColor: ent.verifiedPrimaryColor ?? '#101828' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono opacity-90">/site/{ent.fixtureSlug}</span>
                      <span className="text-[11px] font-semibold opacity-95">{text.draftOnlyBadge}</span>
                    </div>
                    <h3 className="text-base font-bold">{ent.brandDisplayName}</h3>
                    <p className="text-xs opacity-90">{locale === 'vi' ? ent.taglineVi : ent.taglineEn}</p>
                  </div>
                  <div className="p-3.5 space-y-2.5 text-xs flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5 text-[#475467]">
                      <p>
                        Template: <span className="font-mono text-[#101828]">{ent.templateId}</span> · Province: <span className="text-[#101828]">{ent.provinceName}</span>
                      </p>
                      <p>
                        Sections: Home · About · Products/Services · Product Detail · Contact · Inquiry Form · SEO (`noindex` draft) · Revision History & Rollback
                      </p>
                      {ent.preserveExternalDomain && (
                        <p className="text-[#067647] font-medium">{text.preserveDomainNote}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E4E7EC]">
                      <button
                        type="button"
                        onClick={() => navigate(`/websites?slug=${ent.fixtureSlug}`)}
                        className="h-9 lg:h-8 px-3 rounded-md bg-[#155EEF] text-white text-xs font-semibold hover:bg-[#104BC4] cursor-pointer"
                      >
                        Builder ({ent.fixtureSlug})
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/site/${ent.fixtureSlug}?preview=1`)}
                        className="h-9 lg:h-8 px-3 rounded-md border border-[#D0D5DD] bg-white text-xs font-medium text-[#344054] hover:border-[#155EEF] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Store className="w-3.5 h-3.5" />
                        Draft preview
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {subTab === 'nexo' && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#101828]">{text.nexoTitle}</p>
              <DataTable
                columns={nexoColumns}
                rows={nexoRows}
                getRowKey={(r) => r.connectorId}
                maxHeightClass="max-h-[420px]"
                mobileCard={(r) => (
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#101828]">{r.name}</span>
                      <StatusIndicator label={r.defaultState.toUpperCase()} tone={r.defaultState === 'disabled' ? 'blocked' : 'pending'} mono />
                    </div>
                    <p className="text-[11px] font-mono text-[#667085] break-all">{r.requiredEnvVars.join(', ')}</p>
                    <p className="text-[11px] text-[#475467]">{pickCzText(r.note, locale)}</p>
                  </div>
                )}
              />
            </div>
          )}

          {subTab === 'isolation' && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#101828]">{text.isoTitle}</p>
              <DataTable
                columns={[
                  {
                    key: 'id',
                    header: 'ID',
                    render: (r) => <span className="font-mono text-[11px] font-semibold text-[#101828]">{r.id}</span>,
                  },
                  {
                    key: 'title',
                    header: 'Control',
                    render: (r) => <span className="text-[#101828]">{pickCzText(r.title, locale)}</span>,
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusIndicator
                        label={r.status === 'VERIFIED_AUTOMATED_TEST' ? 'AUTOMATED_PASS' : 'PENDING_PROD_ACCOUNTS'}
                        tone={r.status === 'VERIFIED_AUTOMATED_TEST' ? 'success' : 'pending'}
                        mono
                      />
                    ),
                  },
                  {
                    key: 'evidence',
                    header: 'Evidence',
                    render: (r) => <span className="font-mono text-[11px] text-[#667085]">{r.evidenceSource}</span>,
                  },
                ]}
                rows={[...CUSTOMER_ZERO_ISOLATION_CHECKS]}
                getRowKey={(r) => r.id}
                mobileCard={(r) => (
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#101828]">{r.id}</span>
                      <StatusIndicator
                        label={r.status === 'VERIFIED_AUTOMATED_TEST' ? 'PASS' : 'PENDING'}
                        tone={r.status === 'VERIFIED_AUTOMATED_TEST' ? 'success' : 'pending'}
                        mono
                      />
                    </div>
                    <p className="text-[#101828]">{pickCzText(r.title, locale)}</p>
                    <p className="text-[11px] font-mono text-[#667085]">{r.evidenceSource}</p>
                  </div>
                )}
              />
            </div>
          )}
        </div>
      </div>

      {/* Enterprise Evidence Detail Drawer */}
      <DetailDrawer
        open={selectedEnterprise !== null}
        onClose={() => setSelectedEnterprise(null)}
        title={selectedEnterprise?.brandDisplayName ?? ''}
        subtitle={selectedEnterprise ? `orgId fixture: ${selectedEnterprise.fixtureOrgId}` : undefined}
        closeLabel={text.close}
      >
        {selectedEnterprise && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#101828]">{text.drawerFields}</p>
              <div className="border border-[#E4E7EC] rounded-lg divide-y divide-[#E4E7EC]">
                {selectedEnterprise.fields.map((f) => (
                  <div key={f.field} className="p-2.5 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#344054]">{pickCzText(f.label, locale)}</span>
                      <StatusIndicator label={text.statusMap[f.status]} tone={statusToneFor(f.status)} />
                    </div>
                    <p className="font-mono text-[11px] text-[#101828] break-all">{f.value ?? '—'}</p>
                    <p className="text-[10px] text-[#667085]">{f.sourceRef}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold text-[#101828]">{text.drawerSources}</p>
              <ul className="space-y-1 font-mono text-[11px] text-[#155EEF]">
                {selectedEnterprise.sourceRepos.map((repo) => (
                  <li key={repo} className="truncate">{repo}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold text-[#101828]">{text.drawerLinks}</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {selectedEnterprise.workspaceLinks.map((lnk) => (
                  <button
                    key={lnk.id}
                    type="button"
                    onClick={() => {
                      setSelectedEnterprise(null);
                      navigate(lnk.route);
                    }}
                    className="min-h-[40px] px-3 py-2 border border-[#E4E7EC] rounded-md text-left hover:border-[#155EEF] cursor-pointer"
                  >
                    <p className="font-medium text-[#101828] truncate">{pickCzText(lnk.label, locale)}</p>
                    <p className="text-[10px] font-mono text-[#667085] truncate">{lnk.route}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

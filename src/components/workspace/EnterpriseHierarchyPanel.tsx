import { useMemo, useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import type { Locale } from '../../data/types';
import {
  AG_LEGAL_ENTITY_ID,
  OFFICIAL_AG_ENTERPRISE_NODES,
  OFFICIAL_AG_LOCATIONS,
  TEST_FIXTURE_MULTI_LOCATION_RECORDS,
  getHierarchyNodeLabel,
  serializeEnterpriseContext,
  type EnterpriseContextState,
  type EnterpriseNode,
  type LocationMasterRecord,
} from '../../lib/enterpriseHierarchyEngine';
import {
  DetailDrawer,
  StatusIndicator,
  type StatusTone,
} from './CompactData';

interface EnterpriseHierarchyPanelProps {
  locale: Locale;
}

const HP_COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    contextLabel: string;
    brandAll: string;
    locAll: string;
    consolidated: string;
    scoped: string;
    treeTitle: string;
    directoryTitle: string;
    searchPlaceholder: string;
    toggleFixtures: string;
    noRealLocations: string;
    emptyFiltered: string;
    fixtureBadge: string;
    ownerDecisionBadge: string;
    sharedBrandTag: string;
    entitlementLabel: string;
    drawerTitle: string;
    close: string;
    colCode: string;
    colName: string;
    colType: string;
    colBrands: string;
    colStatus: string;
  }
> = {
  vi: {
    title: 'Cơ cấu đa thương hiệu, chi nhánh & địa điểm',
    subtitle: '1 pháp nhân (CÔNG TY CỔ PHẦN ĐẦU TƯ AG) · 1 mã số thuế dùng chung · Nhiều thương hiệu, gian hàng & địa điểm linh hoạt.',
    contextLabel: 'Ngữ cảnh doanh nghiệp',
    brandAll: 'Tất cả thương hiệu',
    locAll: 'Tất cả địa điểm',
    consolidated: 'Hợp nhất toàn DN',
    scoped: 'Theo phạm vi chọn',
    treeTitle: 'Cây tổ chức (thu gọn được)',
    directoryTitle: 'Danh bạ chi nhánh & địa điểm',
    searchPlaceholder: 'Tìm mã, tên địa điểm, loại hình...',
    toggleFixtures: 'Hiển thị mẫu kiểm thử (Test Fixture)',
    noRealLocations: 'Chưa có chi nhánh/địa điểm thật được xác nhận. Không tạo địa chỉ hoặc chi nhánh giả.',
    emptyFiltered: 'Không tìm thấy địa điểm khớp bộ lọc.',
    fixtureBadge: 'MẪU KIỂM THỬ',
    ownerDecisionBadge: 'QUYẾT ĐỊNH CHÍNH THỨC',
    sharedBrandTag: 'Dùng chung đa thương hiệu',
    entitlementLabel: 'Quyền website miễn phí',
    drawerTitle: 'Chi tiết địa điểm',
    close: 'Đóng',
    colCode: 'Mã',
    colName: 'Tên địa điểm',
    colType: 'Loại hình',
    colBrands: 'Thương hiệu phục vụ',
    colStatus: 'Trạng thái',
  },
  en: {
    title: 'Multi-Brand, Branch & Location Hierarchy',
    subtitle: '1 legal entity (CÔNG TY CỔ PHẦN ĐẦU TƯ AG) · 1 shared Tax ID · Multiple brands, storefronts & flexible shared locations.',
    contextLabel: 'Enterprise context',
    brandAll: 'All brands',
    locAll: 'All locations',
    consolidated: 'Consolidated view',
    scoped: 'Scoped view',
    treeTitle: 'Collapsible organization tree',
    directoryTitle: 'Branch & location directory',
    searchPlaceholder: 'Search code, location name, type...',
    toggleFixtures: 'Show automated test fixtures',
    noRealLocations: 'No verified real branches/locations registered yet. Zero fictional locations created.',
    emptyFiltered: 'No locations match the current filter.',
    fixtureBadge: 'TEST FIXTURE',
    ownerDecisionBadge: 'OWNER DECISION',
    sharedBrandTag: 'Shared multi-brand',
    entitlementLabel: 'Free website entitlement',
    drawerTitle: 'Location details',
    close: 'Close',
    colCode: 'Code',
    colName: 'Location name',
    colType: 'Type',
    colBrands: 'Brands served',
    colStatus: 'Status',
  },
  zh: {
    title: '多品牌、分支机构与多网点架构',
    subtitle: '单一法人（CÔNG TY CỔ PHẦN ĐẦU TƯ AG）· 共用税号 · 支持多品牌与共享经营网点。',
    contextLabel: '企业上下文',
    brandAll: '全部品牌',
    locAll: '全部网点',
    consolidated: '合并视图',
    scoped: '范围视图',
    treeTitle: '可折叠组织树',
    directoryTitle: '分支机构与网点目录',
    searchPlaceholder: '搜索编码、网点名称、类型...',
    toggleFixtures: '显示自动化测试夹具',
    noRealLocations: '尚无已核验的真实网点记录，不创建虚构地址。',
    emptyFiltered: '没有匹配的网点记录。',
    fixtureBadge: '测试夹具',
    ownerDecisionBadge: '所有者决定',
    sharedBrandTag: '多品牌共享',
    entitlementLabel: '免费建站配额',
    drawerTitle: '网点详情',
    close: '关闭',
    colCode: '编码',
    colName: '网点名称',
    colType: '类型',
    colBrands: '服务品牌',
    colStatus: '状态',
  },
  ja: {
    title: 'マルチブランド・支店・拠点構成',
    subtitle: '単一法人（CÔNG TY CỔ PHẦN ĐẦU TƯ AG）・税番号共有・複数ブランドと共有拠点に対応。',
    contextLabel: '企業コンテキスト',
    brandAll: '全ブランド',
    locAll: '全拠点',
    consolidated: '連結ビュー',
    scoped: '指定範囲ビュー',
    treeTitle: '折りたたみ可能な組織ツリー',
    directoryTitle: '支店・拠点ディレクトリ',
    searchPlaceholder: 'コード・拠点名・種別を検索...',
    toggleFixtures: 'テスト用フィクスチャを表示',
    noRealLocations: '確認済みの実拠点はまだありません。架空の拠点は作成しません。',
    emptyFiltered: '条件に一致する拠点がありません。',
    fixtureBadge: 'テスト用',
    ownerDecisionBadge: 'オーナー決定',
    sharedBrandTag: '複数ブランド共有',
    entitlementLabel: '無料サイト枠',
    drawerTitle: '拠点詳細',
    close: '閉じる',
    colCode: 'コード',
    colName: '拠点名',
    colType: '種別',
    colBrands: '対象ブランド',
    colStatus: '状態',
  },
  ko: {
    title: '멀티 브랜드·지점·사업장 구조',
    subtitle: '단일 법인(CÔNG TY CỔ PHẦN ĐẦU TƯ AG) · 세번 공유 · 다중 브랜드 및 공유 사업장 지원.',
    contextLabel: '기업 컨텍스트',
    brandAll: '전체 브랜드',
    locAll: '전체 사업장',
    consolidated: '통합 보기',
    scoped: '범위 지정 보기',
    treeTitle: '접기 가능한 조직 트리',
    directoryTitle: '지점 및 사업장 디렉터리',
    searchPlaceholder: '코드, 사업장명, 유형 검색...',
    toggleFixtures: '자동 테스트 픽스처 표시',
    noRealLocations: '확인된 실제 사업장이 아직 없습니다. 가상 주소는 생성하지 않습니다.',
    emptyFiltered: '조건과 일치하는 사업장이 없습니다.',
    fixtureBadge: '테스트용',
    ownerDecisionBadge: '소유자 결정',
    sharedBrandTag: '다중 브랜드 공유',
    entitlementLabel: '무료 웹사이트 권한',
    drawerTitle: '사업장 상세',
    close: '닫기',
    colCode: '코드',
    colName: '사업장명',
    colType: '유형',
    colBrands: '지원 브랜드',
    colStatus: '상태',
  },
};

function entitlementText(node: EnterpriseNode, locale: Locale): string {
  switch (node.bizboxWebsiteEntitlement) {
    case 'allocated_free_corporate':
      return locale === 'vi'
        ? '1 website miễn phí (cấp cho pháp nhân AG)'
        : '1 free corporate website (AG legal entity)';
    case 'external_official_plus_storefront':
      return locale === 'vi'
        ? 'Giữ roarcoffee.vn + Gian hàng BIZBOX'
        : 'Preserves roarcoffee.vn + BIZBOX storefront';
    default:
      return locale === 'vi' ? 'Cần phê duyệt quyền riêng' : 'Requires separate approval';
  }
}

export function EnterpriseHierarchyPanel({ locale }: EnterpriseHierarchyPanelProps) {
  const c = HP_COPY[locale] || HP_COPY.vi;
  const [treeExpanded, setTreeExpanded] = useState(true);
  const [showFixtures, setShowFixtures] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLoc, setSelectedLoc] = useState<LocationMasterRecord | null>(null);
  const [context, setContext] = useState<EnterpriseContextState>({
    groupId: 'all',
    legalEntityId: AG_LEGAL_ENTITY_ID,
    brandId: 'all',
    operatingUnitId: 'all',
    locationId: 'all',
    viewMode: 'consolidated',
  });

  const brandNodes = useMemo(
    () => OFFICIAL_AG_ENTERPRISE_NODES.filter((n) => n.type === 'brand'),
    []
  );
  const legalEntity = OFFICIAL_AG_ENTERPRISE_NODES.find((n) => n.type === 'legal_entity')!;

  const allLocations = useMemo(
    () =>
      showFixtures
        ? [...OFFICIAL_AG_LOCATIONS, ...TEST_FIXTURE_MULTI_LOCATION_RECORDS]
        : [...OFFICIAL_AG_LOCATIONS],
    [showFixtures]
  );

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLocations.filter((loc) => {
      if (context.brandId !== 'all' && !loc.associatedBrandIds.includes(context.brandId)) {
        return false;
      }
      if (context.locationId !== 'all' && loc.id !== context.locationId) {
        return false;
      }
      if (!q) return true;
      return (
        loc.code.toLowerCase().includes(q) ||
        loc.name.toLowerCase().includes(q) ||
        loc.locationType.toLowerCase().includes(q)
      );
    });
  }, [allLocations, context.brandId, context.locationId, searchQuery]);

  const contextQueryPreview = serializeEnterpriseContext(context);

  const brandNameById = (id: string) =>
    OFFICIAL_AG_ENTERPRISE_NODES.find((n) => n.id === id)?.name || id;

  return (
    <div className="space-y-3" data-testid="enterprise-hierarchy-panel">
      {/* Compact Header & Context Switcher */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white p-3.5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold text-[#101828] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#155EEF]" />
              {c.title}
            </h2>
            <p className="text-xs text-[#475467]">{c.subtitle}</p>
          </div>
          <StatusIndicator tone="success" label={c.ownerDecisionBadge} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-[#E4E7EC]">
          <div className="space-y-0.5">
            <span className="text-[11px] font-semibold text-[#475467]">{c.contextLabel}</span>
            <div className="h-8 px-2 rounded-md border border-[#D0D5DD] bg-[#F8FAFC] flex items-center text-xs font-semibold text-[#101828] truncate">
              {legalEntity.name}
            </div>
          </div>
          <label className="space-y-0.5">
            <span className="text-[11px] font-semibold text-[#475467]">{getHierarchyNodeLabel('brand', locale)}</span>
            <select
              value={context.brandId}
              onChange={(e) =>
                setContext((prev) => ({
                  ...prev,
                  brandId: e.target.value,
                  viewMode: e.target.value === 'all' && prev.locationId === 'all' ? 'consolidated' : 'scoped',
                }))
              }
              className="w-full h-8 px-2 rounded-md border border-[#D0D5DD] bg-white text-xs text-[#101828]"
            >
              <option value="all">{c.brandAll}</option>
              {brandNodes.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-0.5">
            <span className="text-[11px] font-semibold text-[#475467]">{getHierarchyNodeLabel('business_location', locale)}</span>
            <select
              value={context.locationId}
              onChange={(e) =>
                setContext((prev) => ({
                  ...prev,
                  locationId: e.target.value,
                  viewMode: e.target.value === 'all' && prev.brandId === 'all' ? 'consolidated' : 'scoped',
                }))
              }
              className="w-full h-8 px-2 rounded-md border border-[#D0D5DD] bg-white text-xs text-[#101828]"
            >
              <option value="all">{c.locAll}</option>
              {allLocations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.code} · {l.name}
                </option>
              ))}
            </select>
          </label>
          <div className="space-y-0.5">
            <span className="text-[11px] font-semibold text-[#475467]">Scope</span>
            <div className="h-8 px-2 rounded-md border border-[#E4E7EC] bg-[#F8FAFC] flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#101828]">
                {context.viewMode === 'consolidated' ? c.consolidated : c.scoped}
              </span>
              <code className="text-[10px] text-[#667085] truncate max-w-[120px]">{contextQueryPreview}</code>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Organization Tree */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setTreeExpanded((prev) => !prev)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-[#101828] hover:bg-[#F8FAFC] cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            {treeExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            {c.treeTitle}
          </span>
          <span className="text-[11px] font-mono text-[#667085]">1 LE · {brandNodes.length} Brands</span>
        </button>
        {treeExpanded && (
          <div className="px-3.5 pb-3.5 space-y-2 border-t border-[#E4E7EC] pt-3">
            <div className="rounded-lg border border-[#B2DDFF] bg-[#EFF8FF]/70 p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Building2 className="w-4 h-4 text-[#155EEF] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#101828] truncate">
                    {legalEntity.name} ({legalEntity.code})
                  </p>
                  <p className="text-[11px] text-[#475467]">
                    {getHierarchyNodeLabel('legal_entity', locale)} · MST: PENDING_OWNER_INPUT
                  </p>
                </div>
              </div>
              <StatusIndicator tone="info" label={entitlementText(legalEntity, locale)} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-4 border-l border-[#D0D5DD] ml-2">
              {brandNodes.map((brand) => {
                const selected = context.brandId === brand.id;
                return (
                  <button
                    key={brand.id}
                    type="button"
                    onClick={() =>
                      setContext((prev) => ({
                        ...prev,
                        brandId: selected ? 'all' : brand.id,
                        viewMode: selected ? 'consolidated' : 'scoped',
                      }))
                    }
                    className={`text-left rounded-lg border p-2.5 space-y-1 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#155EEF] bg-[#EFF4FF]/60'
                        : 'border-[#E4E7EC] bg-white hover:border-[#B2CCFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#101828]">
                        <Tag className="w-3.5 h-3.5 text-[#155EEF]" />
                        {brand.name}
                      </span>
                      <span className="text-[10px] font-mono text-[#667085]">{brand.code}</span>
                    </div>
                    <p className="text-[11px] text-[#475467]">
                      {c.entitlementLabel}: {entitlementText(brand, locale)}
                    </p>
                    {brand.officialWebsiteUrl && (
                      <p className="text-[11px] font-mono text-[#155EEF] truncate">{brand.officialWebsiteUrl}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Searchable Location Directory */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-[#101828] inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#155EEF]" />
            {c.directoryTitle}
          </h3>
          <label className="inline-flex items-center gap-1.5 text-[11px] text-[#475467] cursor-pointer">
            <input
              type="checkbox"
              checked={showFixtures}
              onChange={(e) => setShowFixtures(e.target.checked)}
              className="rounded border-[#D0D5DD]"
            />
            {c.toggleFixtures}
          </label>
        </div>

        <div className="relative max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            className="w-full h-8 pl-8 pr-2.5 rounded-md border border-[#D0D5DD] text-xs"
          />
        </div>

        {filteredLocations.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#D0D5DD] bg-[#F8FAFC] p-4 text-xs text-[#475467] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#667085] shrink-0" />
            <span>{allLocations.length === 0 ? c.noRealLocations : c.emptyFiltered}</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E4E7EC] text-left text-[11px] text-[#667085]">
                  <th className="py-2 pr-3 font-semibold">{c.colCode}</th>
                  <th className="py-2 pr-3 font-semibold">{c.colName}</th>
                  <th className="py-2 pr-3 font-semibold">{c.colType}</th>
                  <th className="py-2 pr-3 font-semibold">{c.colBrands}</th>
                  <th className="py-2 font-semibold">{c.colStatus}</th>
                </tr>
              </thead>
              <tbody>
                {filteredLocations.map((loc) => {
                  const tone: StatusTone = loc.isTestFixture ? 'info' : 'neutral';
                  return (
                    <tr
                      key={loc.id}
                      onClick={() => setSelectedLoc(loc)}
                      className="border-b border-[#F2F4F7] hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <td className="py-2 pr-3 font-mono text-[11px] text-[#344054]">{loc.code}</td>
                      <td className="py-2 pr-3 font-semibold text-[#101828]">{loc.name}</td>
                      <td className="py-2 pr-3 text-[#475467]">
                        {getHierarchyNodeLabel(loc.locationType, locale)}
                      </td>
                      <td className="py-2 pr-3 text-[#475467]">
                        <div className="flex flex-wrap gap-1">
                          {loc.associatedBrandIds.map((bid) => (
                            <span
                              key={bid}
                              className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-medium text-slate-700"
                            >
                              {brandNameById(bid)}
                            </span>
                          ))}
                          {loc.associatedBrandIds.length > 1 && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-50 text-[10px] font-semibold text-sky-700">
                              {c.sharedBrandTag}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2">
                        <StatusIndicator
                          tone={tone}
                          label={loc.isTestFixture ? c.fixtureBadge : loc.operationalStatus}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DetailDrawer
        open={Boolean(selectedLoc)}
        onClose={() => setSelectedLoc(null)}
        title={selectedLoc ? `${selectedLoc.code} · ${selectedLoc.name}` : c.drawerTitle}
        closeLabel={c.close}
      >
        {selectedLoc && (
          <div className="space-y-2.5 text-xs">
            <StatusIndicator
              tone={selectedLoc.isTestFixture ? 'info' : 'neutral'}
              label={selectedLoc.isTestFixture ? c.fixtureBadge : selectedLoc.operationalStatus}
            />
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#E4E7EC] p-3">
              <div>
                <p className="text-[11px] text-[#667085]">{c.colType}</p>
                <p className="font-semibold text-[#101828]">
                  {getHierarchyNodeLabel(selectedLoc.locationType, locale)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#667085]">Cost Center</p>
                <p className="font-mono font-semibold text-[#101828]">{selectedLoc.costCenterCode || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#667085]">Profit Center</p>
                <p className="font-mono font-semibold text-[#101828]">{selectedLoc.profitCenterCode || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#667085]">Departments</p>
                <p className="font-mono text-[#101828]">{selectedLoc.departmentCodes.join(', ') || '—'}</p>
              </div>
            </div>
            <p className="text-[11px] text-[#475467]">
              {c.colBrands}: {selectedLoc.associatedBrandIds.map(brandNameById).join(' · ')}
            </p>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

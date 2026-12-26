import type { Locale } from '../data/types';
import { TOOLS_CATALOG_A } from './toolsCatalogA.js';
import { TOOLS_CATALOG_B } from './toolsCatalogB.js';
import {
  L5,
  type Localized5,
  type ToolCalculationResult,
  type ToolCategoryId,
  type ToolDefinition,
  type ToolHistoryEntry,
} from './toolsTypes.js';

export * from './toolsTypes.js';

export const ALL_TOOLS: ToolDefinition[] = [...TOOLS_CATALOG_A, ...TOOLS_CATALOG_B];

export const TOOL_CATEGORIES: ToolCategoryId[] = [
  'finance',
  'procurement',
  'office',
  'hr',
  'marketing',
  'trade',
];

export const TOOL_CATEGORY_LABELS: Record<ToolCategoryId, Localized5> = {
  finance: L5('Tài chính và kinh doanh', 'Finance & Business', '财务与商业', '財務・ビジネス', '재무 및 비즈니스'),
  procurement: L5('Mua hàng và cung ứng', 'Procurement & Supply', '采购与供应', '調達・サプライ', '구매 및 공급망'),
  office: L5('Văn phòng', 'Office & Workspace', '办公空间', 'オフィス', '사무실'),
  hr: L5('Nhân sự và quản trị', 'HR & Governance', '人力与治理', '人事・ガバナンス', '인사 및 거버넌스'),
  marketing: L5('Tiếp thị và bán hàng', 'Marketing & Sales', '营销与销售', 'マーケティング・営業', '마케팅 및 영업'),
  trade: L5('Giao thương quốc tế', 'International Trade', '国际贸易', '国際貿易', '국제 무역'),
};

export const TOOLS_UI_COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    allCategories: string;
    searchPlaceholder: string;
    countLabel: (n: number) => string;
    openTool: string;
    backToHub: string;
    guideTitle: string;
    formulaLabel: string;
    inputsTitle: string;
    resultsTitle: string;
    loadSample: string;
    calculateBtn: string;
    copyBtn: string;
    copiedToast: string;
    exportCsvBtn: string;
    exportJsonBtn: string;
    saveHistoryBtn: string;
    savedHistoryToast: string;
    historyTitle: string;
    historyNote: string;
    clearHistoryBtn: string;
    historyEmpty: string;
    commerceTitle: string;
    commerceSubtitle: string;
    relatedTitle: string;
    generatedLabel: string;
    emptySearch: string;
    favoritesTab: string;
    favoriteAdd: string;
    favoriteRemove: string;
    recentToolsTitle: string;
    printBtn: string;
    shareBtn: string;
    sharedToast: string;
    compareTitle: string;
    compareSubtitle: string;
    compareAddBtn: string;
    compareClearBtn: string;
    compareEmpty: string;
    scenarioLabel: string;
    needFilterLabel: string;
    allNeeds: string;
    noLoginNote: string;
  }
> = {
  vi: {
    eyebrow: 'BIZBOX Tools · Phiên bản 16.0',
    title: 'Trung tâm 60 công cụ tiện ích doanh nghiệp',
    subtitle: 'Bộ công cụ tính toán và khởi tạo nghiệp vụ miễn phí, liên kết trực tiếp với mua sắm, báo giá, mặt bằng và giao thương quốc tế.',
    allCategories: 'Tất cả nhóm (60)',
    searchPlaceholder: 'Tìm công cụ theo tên, mã (ví dụ: T022) hoặc nghiệp vụ...',
    countLabel: (n) => `${n} công cụ`,
    openTool: 'Mở công cụ',
    backToHub: 'Quay lại danh sách công cụ',
    guideTitle: 'Hướng dẫn & công thức',
    formulaLabel: 'Công thức',
    inputsTitle: 'Thông số đầu vào',
    resultsTitle: 'Kết quả tính toán',
    loadSample: 'Nạp dữ liệu minh họa',
    calculateBtn: 'Tính toán',
    copyBtn: 'Sao chép kết quả',
    copiedToast: 'Đã sao chép kết quả vào bộ nhớ tạm',
    exportCsvBtn: 'Xuất CSV',
    exportJsonBtn: 'Xuất JSON',
    saveHistoryBtn: 'Lưu lịch sử',
    savedHistoryToast: 'Đã lưu kết quả vào lịch sử cục bộ',
    historyTitle: 'Lịch sử sử dụng gần đây',
    historyNote: 'Lưu tại trình duyệt trong chế độ trải nghiệm; tự động đồng bộ máy chủ sau khi kết nối tài khoản Supabase.',
    clearHistoryBtn: 'Xóa lịch sử',
    historyEmpty: 'Chưa có phép tính nào được lưu.',
    commerceTitle: 'Chuyển tiếp sang nghiệp vụ thương mại',
    commerceSubtitle: 'Kiểm tra kết quả trước khi mở trang đặt hàng, yêu cầu báo giá hoặc đặt lịch mặt bằng.',
    relatedTitle: 'Công cụ liên quan',
    generatedLabel: 'Nội dung khởi tạo sẵn sàng sao chép',
    emptySearch: 'Không tìm thấy công cụ phù hợp.',
    favoritesTab: 'Yêu thích',
    favoriteAdd: 'Lưu yêu thích',
    favoriteRemove: 'Bỏ yêu thích',
    recentToolsTitle: 'Công cụ mở gần đây',
    printBtn: 'In kết quả',
    shareBtn: 'Chia sẻ liên kết',
    sharedToast: 'Đã sao chép liên kết kèm thông số đầu vào',
    compareTitle: 'So sánh phương án tính toán',
    compareSubtitle: 'Lưu tối đa 3 phương án để đối chiếu chỉ số cạnh nhau trước khi quyết định.',
    compareAddBtn: 'Thêm vào bảng so sánh',
    compareClearBtn: 'Xóa so sánh',
    compareEmpty: 'Chưa có phương án nào được đưa vào bảng so sánh.',
    scenarioLabel: 'Phương án',
    needFilterLabel: 'Lọc theo nhu cầu',
    allNeeds: 'Mọi nhu cầu',
    noLoginNote: 'Sử dụng miễn phí không cần đăng nhập. Khi kết nối Supabase, lịch sử và công cụ yêu thích sẽ tự động đồng bộ theo tài khoản.',
  },
  en: {
    eyebrow: 'BIZBOX Tools · Version 16.0',
    title: '60 Business Utilities Hub',
    subtitle: 'Free operational calculators and generators connected directly to procurement, quotes, offices, and cross-border trade.',
    allCategories: 'All categories (60)',
    searchPlaceholder: 'Search tools by name, code (e.g., T022), or workflow...',
    countLabel: (n) => `${n} tools`,
    openTool: 'Open tool',
    backToHub: 'Back to all tools',
    guideTitle: 'Guide & formula',
    formulaLabel: 'Formula',
    inputsTitle: 'Inputs',
    resultsTitle: 'Calculated results',
    loadSample: 'Load sample data',
    calculateBtn: 'Calculate',
    copyBtn: 'Copy result',
    copiedToast: 'Result copied to clipboard',
    exportCsvBtn: 'Export CSV',
    exportJsonBtn: 'Export JSON',
    saveHistoryBtn: 'Save to history',
    savedHistoryToast: 'Saved to local calculation history',
    historyTitle: 'Recent calculation history',
    historyNote: 'Stored in-browser in demo mode; account sync activates once Supabase Auth is configured.',
    clearHistoryBtn: 'Clear history',
    historyEmpty: 'No saved calculations yet.',
    commerceTitle: 'Continue to commerce workflow',
    commerceSubtitle: 'Review results before creating orders, quote requests, or space visits.',
    relatedTitle: 'Related tools',
    generatedLabel: 'Ready-to-copy generated output',
    emptySearch: 'No matching utilities found.',
    favoritesTab: 'Favorites',
    favoriteAdd: 'Save favorite',
    favoriteRemove: 'Remove favorite',
    recentToolsTitle: 'Recently opened tools',
    printBtn: 'Print result',
    shareBtn: 'Share link',
    sharedToast: 'Copied shareable link with current inputs',
    compareTitle: 'Scenario comparison',
    compareSubtitle: 'Pin up to 3 scenarios to compare key outputs side by side.',
    compareAddBtn: 'Pin to compare',
    compareClearBtn: 'Clear comparison',
    compareEmpty: 'No scenarios pinned for comparison yet.',
    scenarioLabel: 'Scenario',
    needFilterLabel: 'Filter by need',
    allNeeds: 'All needs',
    noLoginNote: 'Free to use without signing in. Account sync for history and favorites activates once Supabase is connected.',
  },
  zh: {
    eyebrow: 'BIZBOX 工具中心 · V19.0.0-RC.1',
    title: '60项企业实用工具中心',
    subtitle: '免费的企业计算与模板工具，直连采购、询价、办公空间与国际贸易流程。',
    allCategories: '全部分类 (60)',
    searchPlaceholder: '按名称、编号（如 T022）或场景搜索...',
    countLabel: (n) => `${n} 项工具`,
    openTool: '打开工具',
    backToHub: '返回工具列表',
    guideTitle: '说明与公式',
    formulaLabel: '计算公式',
    inputsTitle: '输入参数',
    resultsTitle: '计算结果',
    loadSample: '加载示例数据',
    calculateBtn: '立即计算',
    copyBtn: '复制结果',
    copiedToast: '已复制结果到剪贴板',
    exportCsvBtn: '导出 CSV',
    exportJsonBtn: '导出 JSON',
    saveHistoryBtn: '保存记录',
    savedHistoryToast: '已保存至本地计算历史',
    historyTitle: '最近使用记录',
    historyNote: '演示模式下保存于浏览器本地；连接 Supabase 账号后可同步至云端。',
    clearHistoryBtn: '清空记录',
    historyEmpty: '暂无已保存记录。',
    commerceTitle: '联动商业流程',
    commerceSubtitle: '在发起订单、询价或预约看房前请先确认结果。',
    relatedTitle: '相关工具',
    generatedLabel: '可直接复制的生成内容',
    emptySearch: '未找到匹配工具。',
    favoritesTab: '收藏夹',
    favoriteAdd: '收藏工具',
    favoriteRemove: '取消收藏',
    recentToolsTitle: '最近使用的工具',
    printBtn: '打印结果',
    shareBtn: '分享链接',
    sharedToast: '已复制包含当前参数的分享链接',
    compareTitle: '方案对比',
    compareSubtitle: '最多保留 3 组方案并排对比关键指标。',
    compareAddBtn: '加入对比',
    compareClearBtn: '清空对比',
    compareEmpty: '暂无加入对比的方案。',
    scenarioLabel: '方案',
    needFilterLabel: '按需求筛选',
    allNeeds: '全部需求',
    noLoginNote: '基础工具无需登录即可免费使用；连接 Supabase 后可同步历史与收藏。',
  },
  ja: {
    eyebrow: 'BIZBOX ツールセンター · V19.0.0-RC.1',
    title: '60種の法人ビジネスツール',
    subtitle: '調達・見積・オフィス・国際取引へそのまま連携できる無料業務ツール集です。',
    allCategories: 'すべて (60)',
    searchPlaceholder: 'ツール名・コード（例: T022）・用途で検索...',
    countLabel: (n) => `${n} ツール`,
    openTool: 'ツールを開く',
    backToHub: 'ツール一覧に戻る',
    guideTitle: 'ガイド・計算式',
    formulaLabel: '計算式',
    inputsTitle: '入力項目',
    resultsTitle: '計算結果',
    loadSample: 'サンプル読込',
    calculateBtn: '計算する',
    copyBtn: '結果をコピー',
    copiedToast: '結果をクリップボードにコピーしました',
    exportCsvBtn: 'CSV出力',
    exportJsonBtn: 'JSON出力',
    saveHistoryBtn: '履歴に保存',
    savedHistoryToast: 'ローカル履歴に保存しました',
    historyTitle: '最近の計算履歴',
    historyNote: 'デモモードではブラウザに保存されます。Supabase接続後にアカウント同期されます。',
    clearHistoryBtn: '履歴を消去',
    historyEmpty: '保存された履歴はありません。',
    commerceTitle: '商取引フローへ連携',
    commerceSubtitle: '発注・見積依頼・内見予約の前に結果を確認してください。',
    relatedTitle: '関連ツール',
    generatedLabel: 'コピー可能な生成テキスト',
    emptySearch: '一致するツールが見つかりません。',
    favoritesTab: 'お気に入り',
    favoriteAdd: 'お気に入り登録',
    favoriteRemove: '解除',
    recentToolsTitle: '最近開いたツール',
    printBtn: '印刷',
    shareBtn: 'リンク共有',
    sharedToast: '入力値付きの共有リンクをコピーしました',
    compareTitle: '案の比較',
    compareSubtitle: '最大3案を並べて主要指標を比較できます。',
    compareAddBtn: '比較に追加',
    compareClearBtn: '比較をクリア',
    compareEmpty: '比較に追加された案はまだありません。',
    scenarioLabel: '案',
    needFilterLabel: '目的で絞り込み',
    allNeeds: 'すべての目的',
    noLoginNote: '基本ツールはログイン不要で利用できます。Supabase接続後に履歴とお気に入りが同期されます。',
  },
  ko: {
    eyebrow: 'BIZBOX 도구 센터 · V19.0.0-RC.1',
    title: '60가지 비즈니스 유틸리티',
    subtitle: '구매, 견적, 사무실, 국제 무역 흐름과 직접 연결되는 무료 업무 도구 모음입니다.',
    allCategories: '전체 분류 (60)',
    searchPlaceholder: '도구명, 코드(예: T022) 또는 업무로 검색...',
    countLabel: (n) => `${n}개 도구`,
    openTool: '도구 열기',
    backToHub: '도구 목록으로',
    guideTitle: '안내 및 공식',
    formulaLabel: '계산식',
    inputsTitle: '입력 항목',
    resultsTitle: '계산 결과',
    loadSample: '예시 데이터 불러오기',
    calculateBtn: '계산하기',
    copyBtn: '결과 복사',
    copiedToast: '결과가 클립보드에 복사되었습니다',
    exportCsvBtn: 'CSV 내보내기',
    exportJsonBtn: 'JSON 내보내기',
    saveHistoryBtn: '기록 저장',
    savedHistoryToast: '로컬 계산 기록에 저장되었습니다',
    historyTitle: '최근 사용 기록',
    historyNote: '체험 모드에서는 브라우저에 저장되며 Supabase 연결 후 계정과 동기화됩니다.',
    clearHistoryBtn: '기록 삭제',
    historyEmpty: '저장된 기록이 없습니다.',
    commerceTitle: '커머스 업무로 연결',
    commerceSubtitle: '주문, 견적 요청 또는 공간 방문 예약 전에 결과를 확인하세요.',
    relatedTitle: '관련 도구',
    generatedLabel: '복사 가능한 생성 결과',
    emptySearch: '일치하는 도구가 없습니다.',
    favoritesTab: '즐겨찾기',
    favoriteAdd: '즐겨찾기 추가',
    favoriteRemove: '해제',
    recentToolsTitle: '최근 사용한 도구',
    printBtn: '인쇄',
    shareBtn: '링크 공유',
    sharedToast: '현재 입력값이 포함된 공유 링크가 복사되었습니다',
    compareTitle: '시나리오 비교',
    compareSubtitle: '최대 3개 안을 나란히 비교할 수 있습니다.',
    compareAddBtn: '비교에 추가',
    compareClearBtn: '비교 초기화',
    compareEmpty: '비교에 추가된 안이 없습니다.',
    scenarioLabel: '안',
    needFilterLabel: '목적별 필터',
    allNeeds: '전체 목적',
    noLoginNote: '기본 도구는 로그인 없이 무료로 사용할 수 있으며 Supabase 연결 후 기록과 즐겨찾기가 동기화됩니다.',
  },
};

export function getToolByIdOrSlug(key?: string): ToolDefinition | undefined {
  if (!key) return undefined;
  const clean = key.trim().toLowerCase();
  return ALL_TOOLS.find(
    (t) => t.id.toLowerCase() === clean || t.slug.toLowerCase() === clean
  );
}

export function getInitialToolValues(tool: ToolDefinition): Record<string, number | string> {
  const values: Record<string, number | string> = {};
  for (const inp of tool.inputs) {
    values[inp.key] = inp.defaultValue;
  }
  return values;
}

export function runTool(
  tool: ToolDefinition,
  values: Record<string, number | string>,
  locale: Locale
): ToolCalculationResult {
  return tool.compute(values, locale);
}

export function formatToolCopyText(
  tool: ToolDefinition,
  result: ToolCalculationResult,
  locale: Locale
): string {
  const lines = [
    `[${tool.id}] ${tool.title[locale]}`,
    result.summary[locale],
    ...result.rows.map((r) => `- ${r.label[locale]}: ${r.value}`),
  ];
  if (result.table) {
    lines.push('');
    lines.push(result.table.headers.map((h) => h[locale]).join(' | '));
    for (const row of result.table.rows) {
      lines.push(row.join(' | '));
    }
  }
  if (result.generatedText) {
    lines.push('');
    lines.push(result.generatedText);
  }
  return lines.join('\n');
}

function csvSafeCell(val: string): string {
  const s = String(val ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function exportToolResultCsv(
  tool: ToolDefinition,
  result: ToolCalculationResult,
  locale: Locale
): string {
  const lines: string[] = [];
  lines.push([csvSafeCell('Tool ID'), csvSafeCell('Title'), csvSafeCell('Metric'), csvSafeCell('Value')].join(','));
  for (const r of result.rows) {
    lines.push([csvSafeCell(tool.id), csvSafeCell(tool.title[locale]), csvSafeCell(r.label[locale]), csvSafeCell(r.value)].join(','));
  }
  if (result.table) {
    lines.push('');
    lines.push(result.table.headers.map((h) => csvSafeCell(h[locale])).join(','));
    for (const row of result.table.rows) {
      lines.push(row.map(csvSafeCell).join(','));
    }
  }
  return `\uFEFF${lines.join('\n')}`;
}

export type ToolNeedId = 'launch' | 'pricing' | 'sourcing' | 'workspace' | 'growth' | 'global';

export const TOOL_NEED_LABELS: Record<ToolNeedId, Localized5> = {
  launch: L5('Khởi nghiệp & vận hành', 'Startup & Ops', '创业与运营', '起業・運営', '창업·운영'),
  pricing: L5('Định giá & lợi nhuận', 'Pricing & Margin', '定价与利润', '価格・利益', '가격·수익'),
  sourcing: L5('Mua sắm & kho vận', 'Sourcing & Inventory', '采购与库存', '調達・在庫', '구매·재고'),
  workspace: L5('Thiết lập văn phòng', 'Office Setup', '办公搭建', 'オフィス構築', '사무실 구축'),
  growth: L5('Bán hàng & tiếp thị', 'Sales & Growth', '销售与增长', '営業・成長', '영업·성장'),
  global: L5('Xuất nhập khẩu', 'Cross-border Trade', '跨境贸易', '越境貿易', '해외 무역'),
};

export function getToolNeeds(tool: ToolDefinition): ToolNeedId[] {
  const numId = Number(tool.id.replace(/\D/g, ''));
  if (tool.category === 'finance') return numId <= 4 || numId === 7 || numId === 8 ? ['pricing', 'launch'] : ['launch', 'pricing'];
  if (tool.category === 'procurement') return ['sourcing', 'pricing'];
  if (tool.category === 'office') return ['workspace', 'launch'];
  if (tool.category === 'hr') return ['launch', 'workspace'];
  if (tool.category === 'marketing') return ['growth', 'launch'];
  return ['global', 'sourcing'];
}

export function exportToolResultJson(
  tool: ToolDefinition,
  values: Record<string, number | string>,
  result: ToolCalculationResult,
  locale: Locale
): string {
  return JSON.stringify(
    {
      version: '19.0.0-RC.1',
      toolId: tool.id,
      slug: tool.slug,
      locale,
      title: tool.title[locale],
      inputs: values,
      valid: result.valid,
      summary: result.summary[locale],
      rows: result.rows.map((r) => ({ key: r.key, label: r.label[locale], value: r.value, numericValue: r.numericValue })),
      table: result.table
        ? {
            headers: result.table.headers.map((h) => h[locale]),
            rows: result.table.rows,
          }
        : undefined,
      generatedText: result.generatedText,
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
}

const HISTORY_STORAGE_KEY = 'bizbox_v15_tool_history_v1';
const FAVORITES_STORAGE_KEY = 'bizbox_v16_tool_favorites_v1';
const RECENTS_STORAGE_KEY = 'bizbox_v16_tool_recents_v1';
const SCENARIOS_STORAGE_KEY = 'bizbox_v16_tool_scenarios_v1';

export interface ToolScenarioSnapshot {
  id: string;
  toolId: string;
  label: string;
  inputs: Record<string, number | string>;
  rows: Array<{ key: string; value: string }>;
  summary: string;
  createdAt: string;
}

/**
 * Supabase-ready sync contract for tool history and favorites.
 * In DEMO_MODE this uses localStorage only; remote adapter attaches when Supabase Auth is enabled.
 */
export interface ToolHistorySyncAdapter {
  readonly scope: 'local_demo' | 'supabase_user';
  loadHistory(): ToolHistoryEntry[];
  saveHistoryEntry(entry: ToolHistoryEntry): ToolHistoryEntry[];
  clearHistory(): void;
}

export function loadToolHistory(): ToolHistoryEntry[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch {
    return [];
  }
}

export function saveToolHistoryEntry(entry: ToolHistoryEntry): ToolHistoryEntry[] {
  const prev = loadToolHistory().filter((item) => item.id !== entry.id);
  const next = [entry, ...prev].slice(0, 30);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
  return next;
}

export function clearToolHistory(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export const localDemoToolSyncAdapter: ToolHistorySyncAdapter = {
  scope: 'local_demo',
  loadHistory: loadToolHistory,
  saveHistoryEntry: saveToolHistoryEntry,
  clearHistory: clearToolHistory,
};

export function loadFavoriteTools(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteTool(toolId: string): string[] {
  const prev = loadFavoriteTools();
  const next = prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [toolId, ...prev];
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next.slice(0, 60)));
    }
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function loadRecentToolIds(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(RECENTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function recordRecentTool(toolId: string): string[] {
  const next = [toolId, ...loadRecentToolIds().filter((id) => id !== toolId)].slice(0, 8);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function loadToolScenarios(toolId: string): ToolScenarioSnapshot[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(SCENARIOS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const list = parsed && typeof parsed === 'object' ? parsed[toolId] : [];
    return Array.isArray(list) ? list.slice(0, 3) : [];
  } catch {
    return [];
  }
}

export function saveToolScenario(snapshot: ToolScenarioSnapshot): ToolScenarioSnapshot[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [snapshot];
    const raw = window.localStorage.getItem(SCENARIOS_STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const prev: ToolScenarioSnapshot[] = Array.isArray(map[snapshot.toolId]) ? map[snapshot.toolId] : [];
    const next = [snapshot, ...prev].slice(0, 3);
    map[snapshot.toolId] = next;
    window.localStorage.setItem(SCENARIOS_STORAGE_KEY, JSON.stringify(map));
    return next;
  } catch {
    return [snapshot];
  }
}

export function clearToolScenarios(toolId: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const raw = window.localStorage.getItem(SCENARIOS_STORAGE_KEY);
    if (!raw) return;
    const map = JSON.parse(raw);
    if (map && typeof map === 'object') {
      delete map[toolId];
      window.localStorage.setItem(SCENARIOS_STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage errors
  }
}

const SENSITIVE_SHARE_KEY_RE = /(email|phone|tel|mobile|fullname|personname|contact|taxid|mst|address|salary|gross|bank|account|passport|idnumber|citizen|recipient)/i;

/**
 * Checks whether a tool input key may carry personal or sensitive financial data.
 */
export function isSensitiveShareKey(key: string): boolean {
  return SENSITIVE_SHARE_KEY_RE.test(key);
}

/**
 * Encodes tool input parameters safely into a URL-safe base64 string for shareable links.
 * Personal and sensitive financial fields are stripped by default unless includeSensitive is true.
 */
export function encodeToolShareParams(
  values: Record<string, number | string>,
  options?: { includeSensitive?: boolean }
): string {
  try {
    const includeSensitive = Boolean(options?.includeSensitive);
    const filtered: Record<string, number | string> = {};
    for (const [k, v] of Object.entries(values)) {
      if (!includeSensitive && isSensitiveShareKey(k)) continue;
      filtered[k] = v;
    }
    const json = JSON.stringify(filtered);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeToolShareParams(
  encoded: string | null | undefined,
  tool: ToolDefinition
): Record<string, number | string> | null {
  if (!encoded || encoded.length > 4000) return null;
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const b64 = padded + '='.repeat(padLen);
    const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const out: Record<string, number | string> = getInitialToolValues(tool);
    for (const inp of tool.inputs) {
      if (Object.prototype.hasOwnProperty.call(parsed, inp.key)) {
        const val = parsed[inp.key];
        if (inp.type === 'number' && typeof val === 'number' && Number.isFinite(val)) {
          out[inp.key] = val;
        } else if (typeof val === 'string') {
          out[inp.key] = val.slice(0, 500);
        }
      }
    }
    return out;
  } catch {
    return null;
  }
}

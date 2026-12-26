import type { Locale } from '../data/types';
import { TOOLS_CATALOG_A } from './toolsCatalogA';
import { TOOLS_CATALOG_B } from './toolsCatalogB';
import {
  L5,
  type Localized5,
  type ToolCalculationResult,
  type ToolCategoryId,
  type ToolDefinition,
  type ToolHistoryEntry,
} from './toolsTypes';

export * from './toolsTypes';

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
  }
> = {
  vi: {
    eyebrow: 'BIZBOX Tools · Phiên bản 15.0',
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
  },
  en: {
    eyebrow: 'BIZBOX Tools · Version 15.0',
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
  },
  zh: {
    eyebrow: 'BIZBOX 工具中心 · V15.0',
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
  },
  ja: {
    eyebrow: 'BIZBOX ツールセンター · V15.0',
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
  },
  ko: {
    eyebrow: 'BIZBOX 도구 센터 · V15.0',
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

export function exportToolResultJson(
  tool: ToolDefinition,
  values: Record<string, number | string>,
  result: ToolCalculationResult,
  locale: Locale
): string {
  return JSON.stringify(
    {
      version: '15.0.0',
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

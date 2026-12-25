import { useState } from 'react';
import { Sparkles, Send, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { runAiAssist, type AiAssistRequest, type AiAssistResponse } from '../lib/ai';
import { SUPPORTED_LOCALES, LOCALE_METADATA } from '../lib/i18nEngine';
import type { Locale } from '../data/types';

const AI_UI: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    selectTask: string;
    targetLang: string;
    inputLabel: string;
    runBtn: string;
    runningBtn: string;
    readyTitle: string;
    readyDesc: string;
    sourceLabel: string;
    sourceServer: string;
    sourceDemo: string;
    summaryTitle: string;
    extractedTitle: string;
    colItem: string;
    colCategory: string;
    colQty: string;
    translatedTitle: string;
    confirmNotice: string;
    approveRfq: string;
    recsTitle: string;
    tasks: Record<AiAssistRequest['task'], { label: string; sample: string }>;
  }
> = {
  vi: {
    title: 'Trung tâm Trợ lý Doanh nghiệp BIZBOX',
    subtitle: 'Hỗ trợ bóc tách danh sách mua sắm, soạn nháp báo giá, dịch thư hỏi hàng, tóm tắt báo cáo và kiểm tra chi phí văn phòng. Không tự bịa giá, tồn kho hoặc tự động đặt hàng khi chưa xác nhận.',
    selectTask: 'Chọn tác vụ hỗ trợ',
    targetLang: 'Ngôn ngữ đích',
    inputLabel: 'Dữ liệu đầu vào',
    runBtn: 'Chạy phân tích',
    runningBtn: 'Đang phân tích...',
    readyTitle: 'Sẵn sàng phân tích',
    readyDesc: 'Dùng máy chủ bảo mật khi cấu hình đầy đủ, hoặc chạy bộ xử lý xác định rõ ràng trong chế độ trải nghiệm.',
    sourceLabel: 'Nguồn',
    sourceServer: 'Máy chủ bảo mật',
    sourceDemo: 'Bộ xử lý mẫu xác định',
    summaryTitle: 'Tóm tắt phân tích',
    extractedTitle: 'Danh sách đã bóc tách (Cần duyệt)',
    colItem: 'Hạng mục',
    colCategory: 'Nhóm gợi ý',
    colQty: 'SL',
    translatedTitle: 'Bản xem trước dịch thuật',
    confirmNotice: 'Vui lòng kiểm tra và xác nhận nội dung trước khi gửi cho đối tác hoặc tạo cam kết giao dịch.',
    approveRfq: 'Xác nhận & chuyển sang màn hình báo giá',
    recsTitle: 'Đề xuất hành động',
    tasks: {
      extract_list: { label: 'Bóc tách danh sách mua sắm', sample: '20 ghế công thái học lưới\n15 thùng giấy in A4 80gsm\n6kg cà phê hạt văn phòng' },
      draft_rfq: { label: 'Soạn nháp yêu cầu báo giá', sample: 'Cần mua 30 bộ bàn ghế làm việc gỗ MDF lõi xanh giao lắp tại Quận 1 trong tháng 1/2027.' },
      translate_inquiry: { label: 'Dịch thư hỏi hàng song ngữ', sample: 'Chúng tôi quan tâm nhập khẩu 200 ghế công thái học từ nhà máy Hàn Quốc. Vui lòng báo MOQ và thời gian giao hàng.' },
      summarize_report: { label: 'Tóm tắt báo cáo nội bộ', sample: 'Tổng chi phí vận hành văn phòng tháng 12 tăng 8% do đặt thêm 30 thùng giấy A4 và bảo trì 4 máy lạnh.' },
      office_health: { label: 'Kiểm tra sức khỏe chi phí văn phòng', sample: 'Đánh giá chi phí vận hành và mật độ văn phòng hiện tại của công ty.' },
      smart_reorder: { label: 'Gợi ý đặt lại thông minh', sample: 'Kiểm tra danh mục vật tư tiêu hao nên đặt lặp lại định kỳ tháng.' },
      smart_basket: { label: 'Tối ưu giỏ hàng thông minh', sample: 'Gom đơn giấy A4 và cà phê theo nhà cung cấp có tổng chi phí thấp nhất.' },
      cost_intelligence: { label: 'Phân tích chi phí thông minh', sample: 'So sánh chênh lệch đơn giá giữa các báo giá hiện tại.' },
      search: { label: 'Tìm kiếm ngôn ngữ tự nhiên', sample: 'ghế công thái học' },
    },
  },
  en: {
    title: 'BIZBOX Business Assistant Hub',
    subtitle: 'Extract shopping lists, draft RFQs, translate trade inquiries, summarize reports, and check office costs. Never fabricates prices, inventory, or places orders without confirmation.',
    selectTask: 'Select task',
    targetLang: 'Target language',
    inputLabel: 'Input text',
    runBtn: 'Run analysis',
    runningBtn: 'Analyzing...',
    readyTitle: 'Ready to analyze',
    readyDesc: 'Uses the secure server route when configured, or deterministic fallback rules in Demo Mode.',
    sourceLabel: 'Source',
    sourceServer: 'Secure server engine',
    sourceDemo: 'Deterministic Demo Engine',
    summaryTitle: 'Analysis summary',
    extractedTitle: 'Extracted items (Review required)',
    colItem: 'Item',
    colCategory: 'Suggested group',
    colQty: 'Qty',
    translatedTitle: 'Translation preview',
    confirmNotice: 'Please review and confirm this content before sending to a partner or creating any business commitment.',
    approveRfq: 'Confirm & open RFQ screen',
    recsTitle: 'Recommended actions',
    tasks: {
      extract_list: { label: 'Extract procurement list', sample: '20 ergonomic mesh chairs\n15 boxes of A4 80gsm paper\n6kg roasted office coffee' },
      draft_rfq: { label: 'Draft standard RFQ', sample: 'Need 30 desk-and-chair sets delivered and installed in District 1 in January 2027.' },
      translate_inquiry: { label: 'Translate bilateral inquiry', sample: 'We are interested in importing 200 ergonomic chairs from South Korea. Please confirm MOQ and lead time.' },
      summarize_report: { label: 'Summarize internal report', sample: 'December office operating costs rose 8% due to 30 extra boxes of A4 paper and AC maintenance.' },
      office_health: { label: 'Office Health & Cost Check', sample: 'Evaluate current operating cost per seat and space density.' },
      smart_reorder: { label: 'Smart Reorder suggestions', sample: 'Review recurring monthly office consumables.' },
      smart_basket: { label: 'Smart Basket optimization', sample: 'Group A4 paper and coffee orders for lowest landed cost.' },
      cost_intelligence: { label: 'Cost intelligence check', sample: 'Compare unit price variance across active quotations.' },
      search: { label: 'Natural language search', sample: 'ergonomic chair' },
    },
  },
  zh: {
    title: 'BIZBOX 智能商业助手中心',
    subtitle: '支持采购清单解析、询价单草拟、双语询盘翻译、报告摘要与办公成本检查。未经确认不会虚构价格、库存或自动下单。',
    selectTask: '选择任务',
    targetLang: '目标语言',
    inputLabel: '输入内容',
    runBtn: '运行分析',
    runningBtn: '正在分析...',
    readyTitle: '准备就绪',
    readyDesc: '已配置时使用安全服务端引擎，演示模式下使用确定性规则引擎。',
    sourceLabel: '来源',
    sourceServer: '安全服务端引擎',
    sourceDemo: '确定性演示引擎',
    summaryTitle: '分析摘要',
    extractedTitle: '已解析清单（待人工审核）',
    colItem: '项目',
    colCategory: '建议分组',
    colQty: '数量',
    translatedTitle: '翻译预览',
    confirmNotice: '在发送给合作伙伴或形成交易承诺前，请务必人工核对并确认。',
    approveRfq: '确认并前往询价页面',
    recsTitle: '建议操作',
    tasks: {
      extract_list: { label: '解析采购清单', sample: '20 把人体工学网椅\n15 箱 A4 80gsm 打印纸\n6kg 办公室咖啡豆' },
      draft_rfq: { label: '草拟标准询价单', sample: '需要采购 30 套办公桌椅并于 2027 年 1 月配送安装至胡志明市第一郡。' },
      translate_inquiry: { label: '双语商业询盘翻译', sample: '我们有意从韩国工厂进口 200 把人体工学椅，请确认起订量和交货期。' },
      summarize_report: { label: '内部报告摘要', sample: '12 月办公运营成本上升 8%，主要来自增购 30 箱 A4 纸和空调维保。' },
      office_health: { label: '办公成本健康检查', sample: '评估当前人均办公成本与空间密度。' },
      smart_reorder: { label: '智能补货建议', sample: '检查建议按月重复采购的办公耗材。' },
      smart_basket: { label: '智能采购篮优化', sample: '按最低综合成本合并 A4 纸和咖啡订单。' },
      cost_intelligence: { label: '成本智能分析', sample: '对比当前各报价之间的单价差异。' },
      search: { label: '自然语言搜索', sample: '人体工学椅' },
    },
  },
  ja: {
    title: 'BIZBOX ビジネス支援ハブ',
    subtitle: '調達リスト抽出、見積依頼の下書き、多言語問い合わせ翻訳、レポート要約、オフィス費用診断を支援します。確認なしに価格や在庫を捏造したり自動発注したりしません。',
    selectTask: 'タスクを選択',
    targetLang: '翻訳先言語',
    inputLabel: '入力内容',
    runBtn: '分析を実行',
    runningBtn: '分析中...',
    readyTitle: '分析の準備完了',
    readyDesc: '設定時は安全なサーバー処理を使用し、デモモードでは確定ルールで動作します。',
    sourceLabel: 'ソース',
    sourceServer: '安全なサーバー処理',
    sourceDemo: '確定デモエンジン',
    summaryTitle: '分析サマリー',
    extractedTitle: '抽出リスト（要確認）',
    colItem: '項目',
    colCategory: '提案カテゴリ',
    colQty: '数量',
    translatedTitle: '翻訳プレビュー',
    confirmNotice: '取引先への送信や発注確定の前に、必ず内容をご確認のうえ承認してください。',
    approveRfq: '確認して見積依頼画面へ',
    recsTitle: '推奨アクション',
    tasks: {
      extract_list: { label: '調達リスト抽出', sample: '人間工学メッシュチェア 20脚\nA4 80gsm コピー用紙 15箱\nオフィス用コーヒー豆 6kg' },
      draft_rfq: { label: '標準見積依頼の下書き', sample: '2027年1月にホーチミン1区へデスク・チェア30セットの納品・設置を希望。' },
      translate_inquiry: { label: '多言語問い合わせ翻訳', sample: '韓国工場から人間工学チェア200脚の輸入を検討中です。最小発注数と納期をご連絡ください。' },
      summarize_report: { label: '社内レポート要約', sample: '12月のオフィス運営費はA4用紙30箱追加と空調保守により8%増加しました。' },
      office_health: { label: 'オフィス費用ヘルスチェック', sample: '現在の1席あたり運営費と面積密度を評価してください。' },
      smart_reorder: { label: 'スマート再発注提案', sample: '毎月定期発注すべき消耗品を確認してください。' },
      smart_basket: { label: 'スマートバスケット最適化', sample: 'A4用紙とコーヒーを最小総コストでまとめて発注。' },
      cost_intelligence: { label: 'コスト分析', sample: '現在の見積もり間の単価差を比較してください。' },
      search: { label: '自然言語検索', sample: '人間工学チェア' },
    },
  },
  ko: {
    title: 'BIZBOX 비즈니스 지원 허브',
    subtitle: '구매 목록 추출, 견적 요청 초안 작성, 다국어 문의 번역, 보고서 요약 및 사무실 비용 점검을 지원합니다. 확인 없이 가격이나 재고를 임의 생성하거나 자동 주문하지 않습니다.',
    selectTask: '작업 선택',
    targetLang: '대상 언어',
    inputLabel: '입력 내용',
    runBtn: '분석 실행',
    runningBtn: '분석 중...',
    readyTitle: '분석 준비 완료',
    readyDesc: '서버 구성 시 안전한 서버 엔진을 사용하며, 체험 모드에서는 확정 규칙으로 동작합니다.',
    sourceLabel: '출처',
    sourceServer: '보안 서버 엔진',
    sourceDemo: '확정 데모 엔진',
    summaryTitle: '분석 요약',
    extractedTitle: '추출된 항목 (검토 필요)',
    colItem: '항목',
    colCategory: '추천 분류',
    colQty: '수량',
    translatedTitle: '번역 미리보기',
    confirmNotice: '거래처에 발송하거나 거래를 확정하기 전에 반드시 내용을 검토하고 승인해 주세요.',
    approveRfq: '확인 및 견적 요청 화면 이동',
    recsTitle: '권장 조치',
    tasks: {
      extract_list: { label: '구매 목록 추출', sample: '인체공학 메쉬 의자 20개\nA4 80gsm 복사용지 15박스\n사무실 원두커피 6kg' },
      draft_rfq: { label: '표준 견적 요청 초안', sample: '2027년 1월 호찌민시 1군 납품 및 설치 기준 책상·의자 30세트 견적 요청.' },
      translate_inquiry: { label: '다국어 비즈니스 문의 번역', sample: '한국 공장에서 인체공학 의자 200개 수입을 검토 중입니다. 최소 주문 수량과 납기를 확인해 주세요.' },
      summarize_report: { label: '내부 보고서 요약', sample: '12월 사무실 운영 비용이 A4 용지 30박스 추가 구매 및 에어컨 점검으로 8% 증가했습니다.' },
      office_health: { label: '사무실 비용 건전성 점검', sample: '현재 좌석당 운영 비용과 공간 밀도를 평가해 주세요.' },
      smart_reorder: { label: '스마트 재주문 추천', sample: '매월 정기 주문이 필요한 소모품을 확인해 주세요.' },
      smart_basket: { label: '스마트 장바구니 최적화', sample: '총 도착 비용 기준으로 A4 용지와 커피 주문을 묶습니다.' },
      cost_intelligence: { label: '비용 인텔리전스 분석', sample: '현재 견적 간 단가 차이를 비교해 주세요.' },
      search: { label: '자연어 검색', sample: '인체공학 의자' },
    },
  },
};

export function AiHubView() {
  const { catalog, addRfq, setActiveNav, activeOrg, locale } = useApp();
  const ui = AI_UI[locale] ?? AI_UI.vi;
  const [task, setTask] = useState<AiAssistRequest['task']>('extract_list');
  const [targetLocale, setTargetLocale] = useState<Locale>(locale === 'ko' ? 'vi' : 'ko');
  const [prompt, setPrompt] = useState(ui.tasks.extract_list.sample);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiAssistResponse | null>(null);

  const taskOrder: AiAssistRequest['task'][] = [
    'extract_list',
    'draft_rfq',
    'translate_inquiry',
    'summarize_report',
    'office_health',
    'smart_reorder',
    'search',
  ];

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const totalArea = activeOrg.branches.reduce((s, b) => s + b.areaM2, 0);
    const totalHeadcount = activeOrg.branches.reduce((s, b) => s + b.headcount, 0);
    const res = await runAiAssist(
      {
        task,
        prompt,
        locale,
        targetLocale,
        context: {
          headcount: totalHeadcount,
          areaM2: totalArea,
          monthlySpendVnd: activeOrg.usedBudgetVnd,
        },
      },
      catalog.products,
      catalog.services
    );
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#155EEF]" />
          {ui.title}
        </h1>
        <p className="text-sm text-[#475467]">{ui.subtitle}</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleRun} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#101828]">{ui.selectTask}</label>
            <div className="flex flex-col gap-1.5">
              {taskOrder.map((taskId) => (
                <button
                  key={taskId}
                  type="button"
                  onClick={() => {
                    setTask(taskId);
                    setPrompt(ui.tasks[taskId].sample);
                    setResult(null);
                  }}
                  className={`px-3 py-2 text-left text-xs font-medium rounded border cursor-pointer ${
                    task === taskId
                      ? 'border-[#155EEF] bg-[#155EEF]/5 text-[#155EEF]'
                      : 'border-[#E4E7EC] text-[#475467] hover:border-[#D0D5DD]'
                  }`}
                >
                  {ui.tasks[taskId].label}
                </button>
              ))}
            </div>
          </div>

          {task === 'translate_inquiry' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#101828]">{ui.targetLang}</label>
              <select
                value={targetLocale}
                onChange={(e) => setTargetLocale(e.target.value as Locale)}
                className="w-full h-9 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white focus:border-[#155EEF] focus:outline-none"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc} value={loc}>
                    {LOCALE_METADATA[loc].fullLabel}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#101828]">{ui.inputLabel}</label>
            <textarea
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full p-3 text-xs border border-[#D0D5DD] rounded-md bg-[#F5F7FA] focus:bg-white focus:border-[#155EEF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] disabled:opacity-60 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {loading ? ui.runningBtn : ui.runBtn}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          {!result ? (
            <div className="py-16 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-[#D0D5DD] mx-auto" />
              <p className="text-sm font-medium text-[#101828]">{ui.readyTitle}</p>
              <p className="text-xs text-[#667085]">{ui.readyDesc}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-[#FFF4E5] border border-[#FDB022] rounded text-[11px] text-[#7A2E0E]">
                <strong>{ui.sourceLabel}: {result.source === 'gemini_server' ? ui.sourceServer : ui.sourceDemo}</strong>
                {' · '}
                {result.disclaimer}
              </div>

              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#101828]">{ui.summaryTitle}</h2>
                <p className="text-sm text-[#475467] leading-relaxed">{result.summary}</p>
              </div>

              {result.translatedText && (
                <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-2 text-xs">
                  <h3 className="font-bold text-[#101828]">{ui.translatedTitle}</h3>
                  <p className="text-[#101828] whitespace-pre-wrap">{result.translatedText}</p>
                  <p className="text-[11px] text-[#475467] flex items-center gap-1.5 pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                    {ui.confirmNotice}
                  </p>
                </div>
              )}

              {result.extractedItems && result.extractedItems.length > 0 && (
                <div className="border-t border-[#E4E7EC] pt-3">
                  <h3 className="text-xs font-bold text-[#101828] mb-2">{ui.extractedTitle}</h3>
                  <table className="w-full text-xs text-left">
                    <thead className="text-[#667085] border-b border-[#E4E7EC]">
                      <tr>
                        <th className="py-1.5 pr-2">{ui.colItem}</th>
                        <th className="py-1.5 px-2">{ui.colCategory}</th>
                        <th className="py-1.5 pl-2 text-right">{ui.colQty}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC]">
                      {result.extractedItems.map((i, idx) => (
                        <tr key={idx}>
                          <td className="py-2 pr-2 font-medium text-[#101828]">{i.name}</td>
                          <td className="py-2 px-2 text-[#155EEF]">{i.matchedCategory}</td>
                          <td className="py-2 pl-2 text-right font-mono tabular-nums">{i.qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {result.rfqDraft && (
                <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-2 text-xs">
                  <p className="font-bold text-[#101828]">{result.rfqDraft.title}</p>
                  <p className="text-[#475467]">{result.rfqDraft.scope}</p>
                  <ul className="space-y-1 text-[#475467]">
                    {result.rfqDraft.terms.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      addRfq({
                        title: result.rfqDraft!.title,
                        type: 'multi_product',
                        mode: 'sealed',
                        buyerOrg: activeOrg.name,
                        contactProtected: true,
                        budgetVnd: 80_000_000,
                        deadline: '2027-01-30',
                        itemSummary: result.rfqDraft!.scope,
                      });
                      setActiveNav('rfq');
                    }}
                    className="mt-2 h-8 px-4 bg-[#101828] text-white rounded text-xs font-semibold cursor-pointer"
                  >
                    {ui.approveRfq}
                  </button>
                </div>
              )}

              <div className="border-t border-[#E4E7EC] pt-3 space-y-1.5">
                <h3 className="text-xs font-bold text-[#101828]">{ui.recsTitle}</h3>
                <ul className="space-y-1.5 text-xs text-[#475467]">
                  {result.recommendations.map((rec) => (
                    <li key={rec}>· {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


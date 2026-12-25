import type { CanonicalProduct, Locale, ServiceOffering } from '../data/types';

export interface AiAssistRequest {
  task:
    | 'search'
    | 'extract_list'
    | 'draft_rfq'
    | 'smart_basket'
    | 'office_health'
    | 'smart_reorder'
    | 'cost_intelligence'
    | 'translate_inquiry'
    | 'summarize_report';
  prompt: string;
  locale?: Locale;
  targetLocale?: Locale;
  context?: {
    headcount?: number;
    areaM2?: number;
    monthlySpendVnd?: number;
  };
}

export interface AiAssistResponse {
  source: 'gemini_server' | 'demo_deterministic';
  disclaimer: string;
  summary: string;
  locale?: Locale;
  requiresConfirmation?: boolean;
  originalText?: string;
  translatedText?: string;
  extractedItems?: { name: string; qty: number; matchedCategory: string }[];
  recommendations: string[];
  rfqDraft?: {
    title: string;
    scope: string;
    terms: string[];
  };
}

const AI_DISCLAIMERS: Record<Locale, string> = {
  vi: 'Gợi ý trợ lý mô phỏng. Không tự tạo giá, tồn kho hoặc xác nhận nhà cung cấp. Cần người dùng xác nhận trước khi gửi yêu cầu.',
  en: 'Simulated assistant output. Never fabricates prices, stock, or verified suppliers. User confirmation is required before sending.',
  zh: '模拟助手结果。不会虚构价格、库存或核验供应商。发送前须由用户确认。',
  ja: 'シミュレーション出力です。価格・在庫・認証情報を捏造しません。送信前にユーザー確認が必要です。',
  ko: '시뮬레이션 결과입니다. 가격, 재고, 인증 정보를 임의로 생성하지 않습니다. 발송 전 사용자 확인이 필요합니다.',
};

const AI_RECS: Record<Locale, string[]> = {
  vi: [
    'Đối chiếu tối thiểu 3 nhà cung cấp theo tổng chi phí thực tế.',
    'Xác nhận thuế, số lượng đặt tối thiểu, thời gian giao hàng và bảo hành trước khi phê duyệt.',
  ],
  en: [
    'Compare at least 3 suppliers by total landed cost.',
    'Confirm tax, MOQ, lead time, and warranty terms before approval.',
  ],
  zh: [
    '建议对比至少 3 家供应商的综合落地成本。',
    '审批前请确认税率、最小起订量、交货期和质保条款。',
  ],
  ja: [
    '少なくとも3社のサプライヤーを着荷総コストで比較してください。',
    '承認前に税区分・最小発注数・納期・保証条件を確認してください。',
  ],
  ko: [
    '최소 3개 공급업체를 총 도착 비용 기준으로 비교하세요.',
    '승인 전 세금, 최소 주문 수량, 납기, 보증 조건을 확인하세요.',
  ],
};

export async function runAiAssist(
  req: AiAssistRequest,
  products: CanonicalProduct[],
  services: ServiceOffering[]
): Promise<AiAssistResponse> {
  const locale: Locale = req.locale || 'vi';
  try {
    const res = await fetch('/api/v1/ai/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...req, locale }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.summary) {
        return { ...data, locale } as AiAssistResponse;
      }
    }
  } catch {
    // Gracefully fall through to deterministic demo handler in static SPA mode
  }

  return runDeterministicDemo({ ...req, locale }, products, services);
}

function runDeterministicDemo(
  req: AiAssistRequest,
  products: CanonicalProduct[],
  services: ServiceOffering[]
): AiAssistResponse {
  const locale: Locale = req.locale || 'vi';
  const disclaimer = AI_DISCLAIMERS[locale] ?? AI_DISCLAIMERS.vi;
  const lower = req.prompt.toLowerCase();

  if (req.task === 'translate_inquiry') {
    const target: Locale = req.targetLocale || (locale === 'ko' ? 'vi' : 'ko');
    const summaryMap: Record<Locale, string> = {
      vi: `Đã tạo bản nháp thư hỏi hàng song ngữ (${locale.toUpperCase()} → ${target.toUpperCase()}) chờ bạn xác nhận.`,
      en: `Prepared a bilingual inquiry draft (${locale.toUpperCase()} → ${target.toUpperCase()}) awaiting confirmation.`,
      zh: `已生成双语询盘草稿（${locale.toUpperCase()} → ${target.toUpperCase()}），等待确认。`,
      ja: `二言語商談依頼の下書き（${locale.toUpperCase()} → ${target.toUpperCase()}）を作成しました。`,
      ko: `이중 언어 비즈니스 문의 초안(${locale.toUpperCase()} → ${target.toUpperCase()})이 준비되었습니다.`,
    };
    const previewMap: Record<Locale, string> = {
      vi: `[Bản nháp tiếng Việt]: "${req.prompt.trim()}" — Kính mong đối tác xác nhận số lượng tối thiểu và thời gian giao hàng.`,
      en: `[English draft]: "${req.prompt.trim()}" — Please confirm MOQ and estimated lead time.`,
      zh: `[中文草稿]：“${req.prompt.trim()}” — 请确认最小起订量与预计交货期。`,
      ja: `[日本語下書き]：「${req.prompt.trim()}」 — 最小発注数量と納期をご確認いただけますでしょうか。`,
      ko: `[한국어 초안]: "${req.prompt.trim()}" — 최소 주문 수량과 예상 납기를 확인해 주시기 바랍니다.`,
    };
    return {
      source: 'demo_deterministic',
      locale,
      requiresConfirmation: true,
      disclaimer,
      summary: summaryMap[locale],
      originalText: req.prompt.trim(),
      translatedText: previewMap[target],
      recommendations: AI_RECS[locale],
    };
  }

  if (req.task === 'summarize_report') {
    const summaryMap: Record<Locale, string> = {
      vi: `Tóm tắt nhanh báo cáo (${req.prompt.trim().slice(0, 120)}). Không thêm số liệu chưa có trong bản gốc.`,
      en: `Concise report summary (${req.prompt.trim().slice(0, 120)}). No unverified metrics added.`,
      zh: `报告摘要（${req.prompt.trim().slice(0, 120)}）。未添加未经核实的数值。`,
      ja: `レポート要約（${req.prompt.trim().slice(0, 120)}）。未確認の数値は追加していません。`,
      ko: `보고서 요약 (${req.prompt.trim().slice(0, 120)}). 확인되지 않은 수치는 추가하지 않았습니다.`,
    };
    return {
      source: 'demo_deterministic',
      locale,
      requiresConfirmation: true,
      disclaimer,
      summary: summaryMap[locale],
      recommendations: AI_RECS[locale],
    };
  }

  if (req.task === 'extract_list') {
    const lines = req.prompt
      .split(/\n|;|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    const extracted = lines.slice(0, 12).map((line) => {
      const qtyMatch = line.match(/(\d+)/);
      const qty = qtyMatch ? Math.max(1, parseInt(qtyMatch[1], 10)) : 1;
      const lowerLine = line.toLowerCase();
      let matchedCategory = 'Office Supplies';
      if (lowerLine.includes('ghế') || lowerLine.includes('chair') || lowerLine.includes('의자') || lowerLine.includes('椅子')) {
        matchedCategory = 'Office Furniture';
      } else if (lowerLine.includes('giấy') || lowerLine.includes('a4') || lowerLine.includes('mực') || lowerLine.includes('용지')) {
        matchedCategory = 'Paper & Printing Supplies';
      } else if (lowerLine.includes('laptop') || lowerLine.includes('máy tính') || lowerLine.includes('노트북')) {
        matchedCategory = 'Computers';
      } else if (lowerLine.includes('cà phê') || lowerLine.includes('coffee') || lowerLine.includes('커피') || lowerLine.includes('コーヒー')) {
        matchedCategory = 'Coffee & Beverages';
      }
      return { name: line, qty, matchedCategory };
    });

    const summaryMap: Record<Locale, string> = {
      vi: `Đã bóc tách ${extracted.length} dòng nhu cầu mua sắm để bạn kiểm duyệt trước khi tạo yêu cầu báo giá.`,
      en: `Extracted ${extracted.length} procurement lines for review before creating an RFQ.`,
      zh: `已拆分 ${extracted.length} 条采购需求，请在发起询价前复核。`,
      ja: `${extracted.length} 件の購買項目を抽出しました。見積依頼前にご確認ください。`,
      ko: `견적 요청 전 검토할 수 있도록 ${extracted.length}개 구매 항목을 추출했습니다.`,
    };
    return {
      source: 'demo_deterministic',
      locale,
      requiresConfirmation: true,
      disclaimer,
      summary: summaryMap[locale],
      extractedItems: extracted,
      recommendations: AI_RECS[locale],
    };
  }

  if (req.task === 'draft_rfq') {
    const titlePrefix: Record<Locale, string> = {
      vi: 'Yêu cầu báo giá',
      en: 'Request for Quotation',
      zh: '询价单',
      ja: '見積依頼',
      ko: '견적 요청',
    };
    const summaryMap: Record<Locale, string> = {
      vi: 'Bản nháp yêu cầu báo giá đã sẵn sàng để bạn kiểm duyệt trước khi gửi.',
      en: 'Standard RFQ draft prepared for your review prior to submission.',
      zh: '标准询价单草稿已准备就绪，请在提交前审核。',
      ja: '標準の見積依頼下書きを作成しました。送信前にご確認ください。',
      ko: '제출 전 검토할 수 있는 표준 견적 요청 초안이 준비되었습니다.',
    };
    return {
      source: 'demo_deterministic',
      locale,
      requiresConfirmation: true,
      disclaimer,
      summary: summaryMap[locale],
      rfqDraft: {
        title: `${titlePrefix[locale]}: ${req.prompt.slice(0, 80) || titlePrefix[locale]}`,
        scope: req.prompt || titlePrefix[locale],
        terms: AI_RECS[locale],
      },
      recommendations: AI_RECS[locale],
    };
  }

  if (req.task === 'office_health' || req.task === 'cost_intelligence') {
    const hc = req.context?.headcount ?? 45;
    const area = req.context?.areaM2 ?? 320;
    const spend = req.context?.monthlySpendVnd ?? 145_000_000;
    const summaryMap: Record<Locale, string> = {
      vi: `Phân tích văn phòng ${area} m² · ${hc} nhân sự · chi tiêu ước tính ${(spend / 1_000_000).toFixed(0)} triệu VND/tháng.`,
      en: `Office analysis: ${area} m² · ${hc} staff · est. ${(spend / 1_000_000).toFixed(0)}M VND/month.`,
      zh: `办公分析：${area} m² · ${hc} 人 · 预计 ${(spend / 1_000_000).toFixed(0)} 百万越南盾/月。`,
      ja: `オフィス分析：${area} m²・${hc} 名・月額見込 ${(spend / 1_000_000).toFixed(0)} 百万 VND。`,
      ko: `오피스 분석: ${area} m² · ${hc}명 · 예상 월 ${(spend / 1_000_000).toFixed(0)}백만 VND.`,
    };
    return {
      source: 'demo_deterministic',
      locale,
      disclaimer,
      summary: summaryMap[locale],
      recommendations: AI_RECS[locale],
    };
  }

  if (req.task === 'smart_basket' || req.task === 'smart_reorder') {
    const recurring = products.filter((p) => p.isRecurringEligible).slice(0, 3);
    const summaryMap: Record<Locale, string> = {
      vi: 'Gợi ý tối ưu giỏ hàng và đặt lại định kỳ dựa trên danh mục mẫu hiện có.',
      en: 'Smart reorder suggestions derived strictly from the active demo catalog.',
      zh: '基于当前演示目录的智能复购建议。',
      ja: '現在のデモカタログに基づく定期再発注の提案です。',
      ko: '현재 체험 카탈로그를 기반으로 한 정기 재주문 추천입니다.',
    };
    return {
      source: 'demo_deterministic',
      locale,
      disclaimer,
      summary: summaryMap[locale],
      recommendations: recurring.map((p) => `${p.name} (${p.offers.length})`),
    };
  }

  const matchedProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(lower) ||
      p.category.toLowerCase().includes(lower) ||
      p.tags.some((t) => lower.includes(t.toLowerCase()))
  );
  const matchedServices = services.filter(
    (s) => s.name.toLowerCase().includes(lower) || s.category.toLowerCase().includes(lower)
  );
  const searchSummary: Record<Locale, string> = {
    vi: `Tìm thấy ${matchedProducts.length} sản phẩm và ${matchedServices.length} dịch vụ khớp với "${req.prompt}".`,
    en: `Found ${matchedProducts.length} products and ${matchedServices.length} services matching "${req.prompt}".`,
    zh: `找到 ${matchedProducts.length} 款商品和 ${matchedServices.length} 项匹配“${req.prompt}”的服务。`,
    ja: `「${req.prompt}」に一致する商品 ${matchedProducts.length} 件・サービス ${matchedServices.length} 件が見つかりました。`,
    ko: `"${req.prompt}"와 일치하는 상품 ${matchedProducts.length}개, 서비스 ${matchedServices.length}개를 찾았습니다.`,
  };

  return {
    source: 'demo_deterministic',
    locale,
    disclaimer,
    summary: searchSummary[locale],
    recommendations: [
      ...matchedProducts.slice(0, 3).map((p) => `${p.name} (${p.offers.length})`),
      ...matchedServices.slice(0, 2).map((s) => `${s.name} (${s.providerName})`),
      ...(matchedProducts.length === 0 && matchedServices.length === 0 ? AI_RECS[locale] : []),
    ],
  };
}

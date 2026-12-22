import type { CanonicalProduct, ServiceOffering } from '../data/types';

export interface AiAssistRequest {
  task:
    | 'search'
    | 'extract_list'
    | 'draft_rfq'
    | 'smart_basket'
    | 'office_health'
    | 'smart_reorder'
    | 'cost_intelligence';
  prompt: string;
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
  extractedItems?: { name: string; qty: number; matchedCategory: string }[];
  recommendations: string[];
  rfqDraft?: {
    title: string;
    scope: string;
    terms: string[];
  };
}

export async function runAiAssist(
  req: AiAssistRequest,
  products: CanonicalProduct[],
  services: ServiceOffering[]
): Promise<AiAssistResponse> {
  try {
    const res = await fetch('/api/v1/ai/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.summary) {
        return data as AiAssistResponse;
      }
    }
  } catch {
    // Gracefully fall through to deterministic demo handler when running static SPA (e.g. Vercel static demo)
  }

  return runDeterministicDemo(req, products, services);
}

function runDeterministicDemo(
  req: AiAssistRequest,
  products: CanonicalProduct[],
  services: ServiceOffering[]
): AiAssistResponse {
  const lower = req.prompt.toLowerCase();
  const baseDisclaimer =
    'Gợi ý AI mô phỏng (DEMO). Không tự động tạo giá, tồn kho hoặc xác nhận nhà cung cấp. Vui lòng kiểm duyệt trước khi đặt hàng hoặc gửi RFQ.';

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
      if (lowerLine.includes('ghế') || lowerLine.includes('chair') || lowerLine.includes('bàn')) {
        matchedCategory = 'Office Furniture';
      } else if (lowerLine.includes('giấy') || lowerLine.includes('a4') || lowerLine.includes('mực')) {
        matchedCategory = 'Paper & Printing Supplies';
      } else if (lowerLine.includes('laptop') || lowerLine.includes('máy tính') || lowerLine.includes('màn hình')) {
        matchedCategory = 'Computers';
      } else if (lowerLine.includes('cà phê') || lowerLine.includes('coffee') || lowerLine.includes('pantry')) {
        matchedCategory = 'Coffee & Beverages';
      } else if (lowerLine.includes('vệ sinh') || lowerLine.includes('cleaning')) {
        matchedCategory = 'Cleaning Consumables';
      } else if (lowerLine.includes('máy lạnh') || lowerLine.includes('điều hòa')) {
        matchedCategory = 'Air Conditioning';
      }
      return { name: line, qty, matchedCategory };
    });

    return {
      source: 'demo_deterministic',
      disclaimer: baseDisclaimer,
      summary: `Đã bóc tách ${extracted.length} dòng nhu cầu mua sắm từ văn bản đầu vào để bạn rà soát và chuyển thành RFQ hoặc giỏ hàng.`,
      extractedItems: extracted,
      recommendations: [
        'Gộp các mặt hàng văn phòng phẩm và tiêu hao vào 1 nhà cung cấp Trading Marketplace để tối ưu chi phí giao hàng.',
        'Chuyển nhóm nội thất số lượng lớn sang kênh Trực tiếp nhà máy để yêu cầu báo giá theo bậc số lượng (MOQ).',
      ],
    };
  }

  if (req.task === 'draft_rfq') {
    return {
      source: 'demo_deterministic',
      disclaimer: baseDisclaimer,
      summary: 'Bản nháp RFQ tiêu chuẩn đã sẵn sàng để bạn kiểm tra thông số, ẩn danh thông tin liên hệ và gửi mời báo giá.',
      rfqDraft: {
        title: `Yêu cầu báo giá: ${req.prompt.slice(0, 80) || 'Trang thiết bị văn phòng'}`,
        scope: req.prompt || 'Cung cấp thiết bị, vật tư tiêu hao và vận chuyển lắp đặt tại TP.HCM.',
        terms: [
          'Báo giá tách rõ đơn giá trước VAT, VAT (8% hoặc 10%) và phí giao hàng.',
          'Nêu rõ MOQ, thời gian giao hàng dự kiến và điều kiện bảo hành chính hãng.',
          'Bảo vệ thông tin liên hệ bên mua cho đến khi duyệt mở khóa báo giá.',
          'Ưu tiên nhà cung cấp đã qua xác thực doanh nghiệp hoặc ủy quyền thương hiệu.',
        ],
      },
      recommendations: [
        'Sử dụng chế độ Báo giá kín (Sealed Quotation) cho đơn hàng giá trị trên 50 triệu VND.',
        'Mời tối thiểu 3 nhà cung cấp để so sánh tổng chi phí sở hữu (TCO).',
      ],
    };
  }

  if (req.task === 'office_health' || req.task === 'cost_intelligence') {
    const hc = req.context?.headcount ?? 45;
    const area = req.context?.areaM2 ?? 320;
    const spend = req.context?.monthlySpendVnd ?? 145_000_000;
    return {
      source: 'demo_deterministic',
      disclaimer: baseDisclaimer,
      summary: `Phân tích cấu hình văn phòng ${area} m² · ${hc} nhân sự · chi tiêu ước tính ${(spend / 1_000_000).toFixed(0)} tr đ/tháng.`,
      recommendations: [
        `Mật độ không gian hiện tại: ${(area / Math.max(1, hc)).toFixed(1)} m²/nhân sự (ngưỡng tiêu chuẩn khuyến nghị 6.5–8.5 m²/người).`,
        'Rà soát hợp đồng giấy in A4 và cà phê pantry để chuyển sang gói cung ứng định kỳ hoặc mua chung theo tòa nhà.',
        'Thiết lập lịch bảo trì máy lạnh 6 tháng/lần trên Asset Registry để tránh gián đoạn vận hành mùa cao điểm.',
        'Chuẩn bị nhà cung cấp dự phòng (Backup Network) cho nhóm thiết bị IT và dịch vụ vệ sinh định kỳ.',
      ],
    };
  }

  if (req.task === 'smart_basket' || req.task === 'smart_reorder') {
    const recurring = products.filter((p) => p.isRecurringEligible).slice(0, 3);
    return {
      source: 'demo_deterministic',
      disclaimer: baseDisclaimer,
      summary: 'Gợi ý tối ưu giỏ hàng và chu kỳ đặt lại dựa trên danh mục đang có trong hệ thống DEMO.',
      recommendations: recurring.map(
        (p) => `Đề xuất rà soát đặt lại: ${p.name} (${p.offers.length} nhà bán hiện có trong catalog mô phỏng).`
      ),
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

  return {
    source: 'demo_deterministic',
    disclaimer: baseDisclaimer,
    summary: `Tìm thấy ${matchedProducts.length} sản phẩm chuẩn (canonical) và ${matchedServices.length} dịch vụ khớp với từ khóa "${req.prompt}".`,
    recommendations: [
      ...(matchedProducts.slice(0, 3).map((p) => `Sản phẩm: ${p.name} — ${p.offers.length} đề xuất nhà bán`)),
      ...(matchedServices.slice(0, 2).map((s) => `Dịch vụ: ${s.name} (${s.providerName})`)),
      ...(matchedProducts.length === 0 && matchedServices.length === 0
        ? ['Thử tìm kiếm với từ khóa: "ghế công thái học", "giấy A4", "máy in", "vệ sinh", "văn phòng Quận 1".']
        : []),
    ],
  };
}

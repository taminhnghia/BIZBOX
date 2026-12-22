import { normalizeVietnamese } from './search';

export type OneRequestCategory = 'product' | 'service' | 'space' | 'rental' | 'setup';

export interface ParsedSubRequest {
  id: string;
  category: OneRequestCategory;
  categoryLabel: string;
  title: string;
  quantityHint: string;
  suggestedRoute: string;
  estimatedNote: string;
}

export interface OneRequestParseResult {
  originalText: string;
  detectedHeadcount?: number;
  detectedAreaM2?: number;
  detectedLocation?: string;
  items: ParsedSubRequest[];
}

export function parseOneRequestText(input: string): OneRequestParseResult {
  const text = (input || '').trim();
  const norm = normalizeVietnamese(text);
  const items: ParsedSubRequest[] = [];

  const peopleMatch = norm.match(/(\d{1,4})\s*(nguoi|nhan su|nhan vien|cho ngoi|people|staff|seats)/);
  const detectedHeadcount = peopleMatch ? Number(peopleMatch[1]) : undefined;

  const areaMatch = norm.match(/(\d{2,5})\s*(m2|sqm|met vuong)/);
  const detectedAreaM2 = areaMatch ? Number(areaMatch[1]) : undefined;

  let detectedLocation: string | undefined;
  if (norm.includes('quan 1') || norm.includes('q1') || norm.includes('district 1')) detectedLocation = 'Quận 1, TP.HCM';
  else if (norm.includes('quan 3') || norm.includes('q3') || norm.includes('district 3')) detectedLocation = 'Quận 3, TP.HCM';
  else if (norm.includes('quan 7') || norm.includes('q7') || norm.includes('district 7')) detectedLocation = 'Quận 7, TP.HCM';
  else if (norm.includes('thu duc')) detectedLocation = 'TP. Thủ Đức';
  else if (norm.includes('ha noi') || norm.includes('hanoi')) detectedLocation = 'Hà Nội';
  else if (norm.includes('da nang') || norm.includes('danang')) detectedLocation = 'Đà Nẵng';
  else if (norm.includes('hcm') || norm.includes('sai gon')) detectedLocation = 'TP. Hồ Chí Minh';

  const hasOffice = /(van phong|mat bang|phong hop|kho|office|space|coworking|mo chi nhanh)/.test(norm);
  const hasFurniture = /(ban|ghe|noi that|tu ho so|chair|desk|furniture|setup)/.test(norm);
  const hasIt = /(laptop|may tinh|man hinh|wifi|mang|network|computer|it|camera)/.test(norm);
  const hasRental = /(thue may in|photocopy|may chieu|thue laptop|rental|printer|copier)/.test(norm);
  const hasCleaning = /(ve sinh|don dep|dieu hoa|bao tri|cleaning|maintenance|ac|cay xanh)/.test(norm);
  const hasPantry = /(giay a4|pantry|ca phe|coffee|van phong pham|dong phuc|qua tang|tieu hao)/.test(norm);
  const hasMoving = /(chuyen van phong|thi cong|cai tao|renovation|moving|fit-out|fitout)/.test(norm);

  if (hasOffice) {
    items.push({
      id: 'sub-space',
      category: 'space',
      categoryLabel: 'Mặt bằng & Văn phòng',
      title: `Tìm kiếm văn phòng ${detectedLocation ? `tại ${detectedLocation}` : 'khu vực phù hợp'}`,
      quantityHint: detectedAreaM2
        ? `~${detectedAreaM2} m²`
        : detectedHeadcount
        ? `Cho ${detectedHeadcount} nhân sự`
        : 'Cần xác nhận diện tích',
      suggestedRoute: '/space',
      estimatedNote: 'Khuyến nghị so sánh Total Occupancy Cost trên BIZBOX Space',
    });
  }

  if (hasFurniture) {
    items.push({
      id: 'sub-setup',
      category: 'setup',
      categoryLabel: 'Nội thất & Office Setup',
      title: 'Gói bàn làm việc module & ghế công thái học',
      quantityHint: detectedHeadcount ? `${detectedHeadcount} bộ bàn/ghế` : 'Cần xác nhận số lượng',
      suggestedRoute: '/setup',
      estimatedNote: 'Có thể tách đề xuất Mall (ghế hãng) và Factory Direct (bàn cụm)',
    });
  }

  if (hasIt) {
    items.push({
      id: 'sub-it',
      category: 'product',
      categoryLabel: 'Thiết bị IT & Mạng',
      title: 'Hạ tầng Wi-Fi, thiết bị mạng & máy trạm doanh nghiệp',
      quantityHint: detectedHeadcount ? `Cấu hình cho ${detectedHeadcount} người` : 'Theo khảo sát mặt bằng',
      suggestedRoute: '/shopping',
      estimatedNote: 'Tùy chọn mua đứt trên Mall hoặc thuê dài hạn',
    });
  }

  if (hasRental) {
    items.push({
      id: 'sub-rental',
      category: 'rental',
      categoryLabel: 'Thuê thiết bị',
      title: 'Thuê máy photocopy A3 / thiết bị văn phòng kèm bảo trì',
      quantityHint: '1–2 máy (linh hoạt theo tháng)',
      suggestedRoute: '/rental',
      estimatedNote: 'Kiểm tra đặt cọc hoàn lại & SLA đổi máy trong 24h',
    });
  }

  if (hasCleaning || hasMoving) {
    items.push({
      id: 'sub-service',
      category: 'service',
      categoryLabel: 'Dịch vụ doanh nghiệp',
      title: hasMoving ? 'Khảo sát chuyển văn phòng, cải tạo & vệ sinh bàn giao' : 'Gói vệ sinh văn phòng định kỳ & bảo trì điều hòa',
      quantityHint: detectedAreaM2 ? `${detectedAreaM2} m²` : 'Khảo sát thực tế',
      suggestedRoute: '/services',
      estimatedNote: 'Đặt lịch khảo sát và nghiệm thu theo SLA',
    });
  }

  if (hasPantry) {
    items.push({
      id: 'sub-pantry',
      category: 'product',
      categoryLabel: 'Vật tư tiêu hao & Pantry',
      title: 'Giấy in A4, văn phòng phẩm, cà phê & vật tư pantry định kỳ',
      quantityHint: detectedHeadcount ? `Định mức tháng cho ${detectedHeadcount} người` : 'Cung ứng lặp lại hàng tháng',
      suggestedRoute: '/supply',
      estimatedNote: 'Gom đơn 1 lần giao để giảm chứng từ kế toán',
    });
  }

  if (items.length === 0 && text.length > 0) {
    items.push({
      id: 'sub-general-rfq',
      category: 'product',
      categoryLabel: 'Yêu cầu báo giá tổng hợp',
      title: text.slice(0, 96),
      quantityHint: 'Chưa nhận diện số lượng',
      suggestedRoute: '/rfq',
      estimatedNote: 'Chuyển thành RFQ đa hạng mục để nhà cung cấp báo giá',
    });
  }

  return {
    originalText: text,
    detectedHeadcount,
    detectedAreaM2,
    detectedLocation,
    items,
  };
}

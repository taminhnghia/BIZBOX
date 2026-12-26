import {
  L5,
  checkFiniteNonNegative,
  errResult,
  fmtMoneyVnd,
  fmtNum,
  fmtPct,
  makeLabelsMap,
  num,
  str,
  type ToolDefinition,
} from './toolsTypes.js';

const U_VND = L5('VND', 'VND', '越南盾', 'VND', 'VND');
const U_PCT = L5('%', '%', '%', '%', '%');
const U_UNIT = L5('đơn vị', 'units', '件', '個', '개');
const U_DAY = L5('ngày', 'days', '天', '日', '일');
const U_MONTH = L5('tháng', 'months', '个月', 'か月', '개월');
const U_YEAR = L5('năm', 'years', '年', '年', '년');
const U_M2 = L5('m²', 'sqm', '㎡', '㎡', '㎡');
const U_PERSON = L5('người', 'people', '人', '名', '명');

const DISCLAIMER_TAX = L5(
  'Kết quả chỉ phục vụ ước tính tham khảo nội bộ. Thuế suất và nghĩa vụ pháp lý thực tế phải đối chiếu quy định hiện hành hoặc tư vấn thuế.',
  'Reference estimate only. Verify applicable statutory tax rates and regulations with a qualified tax advisor.',
  '仅供参考估算。实际税率与合规义务请以现行法规及税务顾问意见为准。',
  '参考試算のみです。実際の税率や法令要件は現行制度および税理士にご確認ください。',
  '참고용 추정치입니다. 실제 세율 및 법정 의무는 현행 규정 및 세무 전문가와 확인하세요.'
);

const DISCLAIMER_UTILITY = L5(
  'Đơn giá tham chiếu có thể thay đổi theo khu vực, nhà cung cấp và bậc tiêu thụ thực tế.',
  'Reference unit rates vary by region, utility provider, and consumption tier.',
  '参考单价因地区、公用事业供应商及阶梯用量而异。',
  '参考単価は地域・事業者・使用量区分によって変動します。',
  '참고 단가는 지역, 공급업체 및 누진 구간에 따라 달라질 수 있습니다.'
);

export const TOOLS_CATALOG_A: ToolDefinition[] = [
  // ================= FINANCE & BUSINESS (T001 - T010) =================
  {
    id: 'T001',
    slug: 'selling-price-calculator',
    category: 'finance',
    title: L5('Tính giá bán', 'Selling Price Calculator', '销售价格计算', '販売価格計算', '판매가 계산기'),
    shortDesc: L5(
      'Xác định giá bán đề xuất theo giá vốn và biên lợi nhuận mục tiêu.',
      'Calculate target selling price from unit cost and desired gross margin.',
      '根据单位成本与目标毛利率计算建议售价。',
      '原価と目標粗利率から推奨販売価格を算出します。',
      '단가와 목표 매출총이익률로 권장 판매가를 계산합니다.'
    ),
    guide: L5(
      'Nhập giá vốn đơn vị và tỷ lệ biên lợi nhuận mong muốn (dưới 100%). Hệ thống tính giá bán trước thuế, lợi nhuận gộp và tỷ lệ cộng giá tương ứng.',
      'Enter unit cost and desired margin percentage (below 100%). Computes pre-tax price, gross profit, and equivalent markup.',
      '输入单位成本与目标毛利率（低于100%），自动计算税前售价、毛利与加成率。',
      '単位原価と目標粗利率（100%未満）を入力すると、税抜価格・粗利・マークアップ率を算出します。',
      '단위 원가와 목표 이익률(100% 미만)을 입력하면 세전 판매가, 이익, 마크업률이 계산됩니다.'
    ),
    formula: 'Price = Cost / (1 - Margin% / 100)',
    inputs: [
      { key: 'cost', label: L5('Giá vốn đơn vị', 'Unit cost', '单位成本', '単位原価', '단위 원가'), type: 'number', defaultValue: 450000, min: 0, unit: U_VND },
      { key: 'marginPct', label: L5('Biên lợi nhuận mục tiêu', 'Target margin', '目标毛利率', '目標粗利率', '목표 이익률'), type: 'number', defaultValue: 30, min: 0, max: 99, unit: U_PCT },
      { key: 'vatPct', label: L5('Thuế GTGT tham khảo', 'Reference VAT', '参考增值税率', '参考VAT率', '참고 부가세율'), type: 'number', defaultValue: 8, min: 0, max: 50, unit: U_PCT },
    ],
    sampleValues: { cost: 450000, marginPct: 30, vatPct: 8 },
    relatedIds: ['T002', 'T003', 'T004', 'T008'],
    commerceLinks: [
      { label: L5('Tạo yêu cầu báo giá', 'Create RFQ', '发起询价', '見積依頼を作成', '견적 요청 생성'), path: '/rfq', kind: 'rfq' },
      { label: L5('Xem sàn mua sắm', 'Browse marketplace', '浏览商城', 'マーケットを見る', '마켓 둘러보기'), path: '/shopping', kind: 'shopping' },
    ],
    disclaimer: DISCLAIMER_TAX,
    compute: (v, locale) => {
      const cost = num(v, 'cost');
      const marginPct = num(v, 'marginPct');
      const vatPct = num(v, 'vatPct');
      const errs = checkFiniteNonNegative(v, ['cost', 'marginPct', 'vatPct'], {
        cost: L5('Giá vốn', 'Cost', '成本', '原価', '원가'),
        marginPct: L5('Biên lợi nhuận', 'Margin', '毛利率', '粗利率', '이익률'),
        vatPct: L5('Thuế GTGT', 'VAT', '增值税', 'VAT', '부가세'),
      });
      if (marginPct >= 100) {
        errs.push(L5('Biên lợi nhuận phải nhỏ hơn 100%.', 'Margin must be below 100%.', '毛利率必须小于100%。', '粗利率は100%未満である必要があります。', '이익률은 100% 미만이어야 합니다.'));
      }
      if (errs.length) return { valid: false, errors: errs, summary: errs[0], rows: [] };
      const preTax = cost / (1 - marginPct / 100);
      const profit = preTax - cost;
      const markup = cost > 0 ? (profit / cost) * 100 : 0;
      const withVat = preTax * (1 + vatPct / 100);
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Giá bán trước thuế đề xuất: ${fmtMoneyVnd(preTax, locale)} (sau thuế: ${fmtMoneyVnd(withVat, locale)}).`,
          `Suggested pre-tax price: ${fmtMoneyVnd(preTax, locale)} (with VAT: ${fmtMoneyVnd(withVat, locale)}).`,
          `建议税前售价：${fmtMoneyVnd(preTax, locale)}（含税：${fmtMoneyVnd(withVat, locale)}）。`,
          `推奨税抜販売価格: ${fmtMoneyVnd(preTax, locale)}（税込: ${fmtMoneyVnd(withVat, locale)}）。`,
          `권장 세전 판매가: ${fmtMoneyVnd(preTax, locale)} (부가세 포함: ${fmtMoneyVnd(withVat, locale)}).`
        ),
        rows: [
          { key: 'preTax', label: L5('Giá bán trước thuế', 'Pre-tax selling price', '税前售价', '税抜販売価格', '세전 판매가'), value: fmtMoneyVnd(preTax, locale), numericValue: preTax, highlight: true },
          { key: 'profit', label: L5('Lợi nhuận gộp / đơn vị', 'Gross profit per unit', '单件毛利', '単位あたり粗利', '단위당 매출총이익'), value: fmtMoneyVnd(profit, locale), numericValue: profit },
          { key: 'markup', label: L5('Tỷ lệ cộng giá tương ứng', 'Equivalent markup', '对应加成率', '相当マークアップ率', '상응 마크업률'), value: fmtPct(markup, locale), numericValue: markup },
          { key: 'withVat', label: L5('Giá bán sau thuế GTGT', 'Price including VAT', '含税售价', '税込販売価格', '부가세 포함가'), value: fmtMoneyVnd(withVat, locale), numericValue: withVat, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T002',
    slug: 'profit-calculator',
    category: 'finance',
    title: L5('Tính lợi nhuận', 'Profit Calculator', '利润计算', '利益計算', '수익 계산기'),
    shortDesc: L5('Tính lợi nhuận gộp và lợi nhuận ròng theo doanh thu và chi phí.', 'Calculate gross and net profit from revenue and costs.', '根据营收与成本计算毛利和净利润。', '売上とコストから粗利益および営業利益を算出します。', '매출과 비용으로 매출총이익과 순이익을 계산합니다.'),
    guide: L5('Nhập doanh thu, giá vốn hàng bán và chi phí vận hành để xem lợi nhuận gộp, lợi nhuận ròng và biên lợi nhuận.', 'Enter revenue, COGS, and operating expenses to compute gross/net profit and margins.', '输入营业收入、销货成本与运营费用以查看毛利、净利与利润率。', '売上高・売上原価・販管費を入力して利益額と利益率を確認します。', '매출, 매출원가, 운영비를 입력하여 총이익·순이익·이익률을 확인합니다.'),
    formula: 'Gross = Revenue - COGS; Net = Gross - OperatingCost',
    inputs: [
      { key: 'revenue', label: L5('Doanh thu', 'Revenue', '营业收入', '売上高', '매출'), type: 'number', defaultValue: 500000000, min: 0, unit: U_VND },
      { key: 'cogs', label: L5('Giá vốn hàng bán', 'Cost of goods sold', '销货成本', '売上原価', '매출원가'), type: 'number', defaultValue: 320000000, min: 0, unit: U_VND },
      { key: 'opex', label: L5('Chi phí vận hành', 'Operating expense', '运营费用', '運営費', '운영비'), type: 'number', defaultValue: 110000000, min: 0, unit: U_VND },
    ],
    sampleValues: { revenue: 500000000, cogs: 320000000, opex: 110000000 },
    relatedIds: ['T001', 'T003', 'T005', 'T009'],
    commerceLinks: [{ label: L5('Trung tâm tài chính & quỹ', 'Finance & fund center', '财务与基金中心', '財務・基金センター', '재무 및 기금 센터'), path: '/revenue-fund', kind: 'commerce' }],
    compute: (v, locale) => {
      const revenue = num(v, 'revenue');
      const cogs = num(v, 'cogs');
      const opex = num(v, 'opex');
      const errs = checkFiniteNonNegative(v, ['revenue', 'cogs', 'opex'], {
        revenue: L5('Doanh thu', 'Revenue', '营收', '売上高', '매출'),
        cogs: L5('Giá vốn', 'COGS', '成本', '原価', '원가'),
        opex: L5('Chi phí vận hành', 'OpEx', '运营费', '運営費', '운영비'),
      });
      if (errs.length) return { valid: false, errors: errs, summary: errs[0], rows: [] };
      const gross = revenue - cogs;
      const net = gross - opex;
      const grossPct = revenue > 0 ? (gross / revenue) * 100 : 0;
      const netPct = revenue > 0 ? (net / revenue) * 100 : 0;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Lợi nhuận ròng: ${fmtMoneyVnd(net, locale)} (biên ròng ${fmtPct(netPct, locale)}).`,
          `Net profit: ${fmtMoneyVnd(net, locale)} (net margin ${fmtPct(netPct, locale)}).`,
          `净利润：${fmtMoneyVnd(net, locale)}（净利率 ${fmtPct(netPct, locale)}）。`,
          `純利益: ${fmtMoneyVnd(net, locale)}（利益率 ${fmtPct(netPct, locale)}）。`,
          `순이익: ${fmtMoneyVnd(net, locale)} (순이익률 ${fmtPct(netPct, locale)}).`
        ),
        rows: [
          { key: 'gross', label: L5('Lợi nhuận gộp', 'Gross profit', '毛利润', '粗利益', '매출총이익'), value: fmtMoneyVnd(gross, locale), numericValue: gross },
          { key: 'grossPct', label: L5('Biên lợi nhuận gộp', 'Gross margin', '毛利率', '粗利率', '매출총이익률'), value: fmtPct(grossPct, locale), numericValue: grossPct },
          { key: 'net', label: L5('Lợi nhuận trước thuế', 'Operating net profit', '营业净利润', '営業利益', '영업 순이익'), value: fmtMoneyVnd(net, locale), numericValue: net, highlight: true },
          { key: 'netPct', label: L5('Biên lợi nhuận ròng', 'Net margin', '净利率', '純利益率', '순이익률'), value: fmtPct(netPct, locale), numericValue: netPct, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T003',
    slug: 'profit-margin-calculator',
    category: 'finance',
    title: L5('Tính biên lợi nhuận', 'Profit Margin Calculator', '毛利率计算', '利益率計算', '이익률 계산기'),
    shortDesc: L5('Chuyển đổi và đối chiếu giữa giá vốn, giá bán và biên lợi nhuận.', 'Measure profit margin percentage from selling price and cost.', '根据售价与成本测算利润率及毛利额。', '販売価格と原価から利益率と利益額を算出します。', '판매가와 원가로 이익률과 이익금을 계산합니다.'),
    guide: L5('Nhập giá bán trước thuế và tổng chi phí đơn vị (phải có giá bán > 0).', 'Enter pre-tax selling price (> 0) and unit cost.', '输入税前售价（大于0）与单位成本。', '税抜販売価格（0超）と単位原価を入力してください。', '세전 판매가(0 초과)와 단위 원가를 입력하세요.'),
    formula: 'Margin% = (Price - Cost) / Price × 100',
    inputs: [
      { key: 'price', label: L5('Giá bán đơn vị', 'Selling price', '售价', '販売価格', '판매가'), type: 'number', defaultValue: 1200000, min: 1, unit: U_VND },
      { key: 'cost', label: L5('Giá vốn đơn vị', 'Unit cost', '单位成本', '単位原価', '단위 원가'), type: 'number', defaultValue: 780000, min: 0, unit: U_VND },
    ],
    sampleValues: { price: 1200000, cost: 780000 },
    relatedIds: ['T001', 'T002', 'T004'],
    commerceLinks: [{ label: L5('So sánh nhà cung cấp', 'Compare suppliers', '对比供应商', '仕入先を比較', '공급업체 비교'), path: '/commerce', kind: 'commerce' }],
    compute: (v, locale) => {
      const price = num(v, 'price');
      const cost = num(v, 'cost');
      if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(cost) || cost < 0) {
        return errResult(L5('Giá bán phải lớn hơn 0 và giá vốn không được âm.', 'Selling price must be > 0 and cost >= 0.', '售价必须大于0且成本不能为负。', '販売価格は0超、原価は0以上で入力してください。', '판매가는 0 초과, 원가는 0 이상이어야 합니다.'));
      }
      const profit = price - cost;
      const margin = (profit / price) * 100;
      const markup = cost > 0 ? (profit / cost) * 100 : 0;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Biên lợi nhuận đạt ${fmtPct(margin, locale)} (lợi nhuận ${fmtMoneyVnd(profit, locale)} / đơn vị).`,
          `Profit margin is ${fmtPct(margin, locale)} (${fmtMoneyVnd(profit, locale)} per unit).`,
          `利润率为 ${fmtPct(margin, locale)}（单件利润 ${fmtMoneyVnd(profit, locale)}）。`,
          `利益率は ${fmtPct(margin, locale)}（単位利益 ${fmtMoneyVnd(profit, locale)}）。`,
          `이익률은 ${fmtPct(margin, locale)} (단위 이익 ${fmtMoneyVnd(profit, locale)}).`
        ),
        rows: [
          { key: 'profit', label: L5('Lợi nhuận / đơn vị', 'Profit per unit', '单件利润', '単位利益', '단위 이익'), value: fmtMoneyVnd(profit, locale), numericValue: profit, highlight: true },
          { key: 'margin', label: L5('Biên lợi nhuận', 'Gross margin', '毛利率', '粗利率', '매출총이익률'), value: fmtPct(margin, locale), numericValue: margin, highlight: true },
          { key: 'markup', label: L5('Tỷ lệ cộng giá', 'Markup rate', '加成率', 'マークアップ率', '마크업률'), value: fmtPct(markup, locale), numericValue: markup },
        ],
      };
    },
  },
  {
    id: 'T004',
    slug: 'markup-calculator',
    category: 'finance',
    title: L5('Tính tỷ lệ cộng giá', 'Markup Calculator', '加成率计算', 'マークアップ計算', '마크업 계산기'),
    shortDesc: L5('Xác định giá bán khi cộng thêm tỷ lệ phần trăm trên giá vốn.', 'Calculate selling price by adding a markup percentage on cost.', '在成本基础上按加成百分比计算售价。', '原価にマークアップ率を上乗せして販売価格を算出します。', '원가에 마크업 비율을 더해 판매가를 계산합니다.'),
    guide: L5('Phân biệt rõ tỷ lệ cộng giá (tính trên giá vốn) và biên lợi nhuận (tính trên giá bán).', 'Distinguish markup (on cost) from gross margin (on selling price).', '区分加成率（基于成本）与毛利率（基于售价）。', 'マークアップ率（原価基準）と粗利率（売価基準）を明確に区別します。', '마크업(원가 기준)과 이익률(판매가 기준)의 차이를 확인하세요.'),
    formula: 'Price = Cost × (1 + Markup% / 100)',
    inputs: [
      { key: 'cost', label: L5('Giá vốn đơn vị', 'Unit cost', '单位成本', '単位原価', '단위 원가'), type: 'number', defaultValue: 600000, min: 0, unit: U_VND },
      { key: 'markupPct', label: L5('Tỷ lệ cộng giá', 'Markup rate', '加成率', 'マークアップ率', '마크업률'), type: 'number', defaultValue: 40, min: 0, unit: U_PCT },
    ],
    sampleValues: { cost: 600000, markupPct: 40 },
    relatedIds: ['T001', 'T003', 'T007'],
    commerceLinks: [{ label: L5('Khám phá hàng sỉ nhà máy', 'Factory direct wholesale', '工厂直供批发', '工場直送卸', '공장 직거래 도매'), path: '/factory', kind: 'shopping' }],
    compute: (v, locale) => {
      const cost = num(v, 'cost');
      const markupPct = num(v, 'markupPct');
      const errs = checkFiniteNonNegative(v, ['cost', 'markupPct'], makeLabelsMap([
        { key: 'cost', label: L5('Giá vốn', 'Cost', '成本', '原価', '원가'), type: 'number', defaultValue: 0 },
        { key: 'markupPct', label: L5('Tỷ lệ cộng giá', 'Markup', '加成率', 'マークアップ', '마크업'), type: 'number', defaultValue: 0 },
      ]));
      if (errs.length) return { valid: false, errors: errs, summary: errs[0], rows: [] };
      const price = cost * (1 + markupPct / 100);
      const profit = price - cost;
      const equivMargin = price > 0 ? (profit / price) * 100 : 0;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Giá bán sau cộng giá ${fmtPct(markupPct, locale)}: ${fmtMoneyVnd(price, locale)}.`,
          `Price at ${fmtPct(markupPct, locale)} markup: ${fmtMoneyVnd(price, locale)}.`,
          `加成 ${fmtPct(markupPct, locale)} 后售价：${fmtMoneyVnd(price, locale)}。`,
          `${fmtPct(markupPct, locale)} 上乗せ後価格: ${fmtMoneyVnd(price, locale)}。`,
          `${fmtPct(markupPct, locale)} 마크업 판매가: ${fmtMoneyVnd(price, locale)}.`
        ),
        rows: [
          { key: 'price', label: L5('Giá bán đề xuất', 'Selling price', '建议售价', '販売価格', '권장 판매가'), value: fmtMoneyVnd(price, locale), numericValue: price, highlight: true },
          { key: 'profit', label: L5('Chênh lệch lợi nhuận', 'Profit amount', '毛利额', '利益額', '이익금'), value: fmtMoneyVnd(profit, locale), numericValue: profit },
          { key: 'margin', label: L5('Biên lợi nhuận tương đương', 'Equivalent margin', '对应毛利率', '相当粗利率', '상응 이익률'), value: fmtPct(equivMargin, locale), numericValue: equivMargin },
        ],
      };
    },
  },
  {
    id: 'T005',
    slug: 'break-even-calculator',
    category: 'finance',
    title: L5('Tính điểm hòa vốn', 'Break-Even Calculator', '盈亏平衡计算', '損益分岐点計算', '손익분기점 계산기'),
    shortDesc: L5('Tính sản lượng và doanh thu tối thiểu để bù đắp chi phí cố định.', 'Calculate minimum units and revenue needed to cover fixed costs.', '计算覆盖固定成本所需的最低销量与营收。', '固定費を回収するために必要な販売数量と売上高を算出します。', '고정비를 회수하기 위한 최소 판매량과 매출액을 계산합니다.'),
    guide: L5('Giá bán đơn vị phải lớn hơn chi phí biến đổi đơn vị để đạt điểm hòa vốn dương.', 'Selling price per unit must exceed variable cost per unit.', '单价必须大于单位变动成本才能产生正贡献毛利。', '単位売価は単位変動費より大きい必要があります。', '단위 판매가가 단위 변동비보다 커야 합니다.'),
    formula: 'BEP(units) = FixedCost / (Price - VariableCost)',
    inputs: [
      { key: 'fixedCost', label: L5('Chi phí cố định / tháng', 'Fixed costs / month', '月固定成本', '月間固定費', '월 고정비'), type: 'number', defaultValue: 180000000, min: 0, unit: U_VND },
      { key: 'price', label: L5('Giá bán đơn vị', 'Unit selling price', '单价', '販売単価', '단위 판매가'), type: 'number', defaultValue: 1500000, min: 1, unit: U_VND },
      { key: 'varCost', label: L5('Chi phí biến đổi / đơn vị', 'Variable cost / unit', '单位变动成本', '単位変動費', '단위 변동비'), type: 'number', defaultValue: 900000, min: 0, unit: U_VND },
    ],
    sampleValues: { fixedCost: 180000000, price: 1500000, varCost: 900000 },
    relatedIds: ['T002', 'T006', 'T009'],
    commerceLinks: [{ label: L5('Lập kế hoạch văn phòng', 'Plan office costs', '规划办公成本', 'オフィスコスト試算', '사무실 비용 계획'), path: '/office-space', kind: 'office' }],
    compute: (v, locale) => {
      const fixedCost = num(v, 'fixedCost');
      const price = num(v, 'price');
      const varCost = num(v, 'varCost');
      if (!Number.isFinite(fixedCost) || fixedCost < 0 || !Number.isFinite(price) || price <= varCost || varCost < 0) {
        return errResult(L5('Giá bán phải lớn hơn chi phí biến đổi và các giá trị không âm.', 'Selling price must exceed variable cost and values must be non-negative.', '售价必须大于变动成本且所有数值非负。', '販売単価は変動費より大きく、全項目0以上で入力してください。', '판매가는 변동비보다 커야 하며 모든 값은 0 이상이어야 합니다.'));
      }
      const cm = price - varCost;
      const units = Math.ceil(fixedCost / cm);
      const rev = units * price;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Điểm hòa vốn: ${fmtNum(units, locale, 0)} đơn vị (${fmtMoneyVnd(rev, locale)}).`,
          `Break-even point: ${fmtNum(units, locale, 0)} units (${fmtMoneyVnd(rev, locale)}).`,
          `盈亏平衡点：${fmtNum(units, locale, 0)} 件（${fmtMoneyVnd(rev, locale)}）。`,
          `損益分岐点: ${fmtNum(units, locale, 0)} 個（${fmtMoneyVnd(rev, locale)}）。`,
          `손익분기점: ${fmtNum(units, locale, 0)} 개 (${fmtMoneyVnd(rev, locale)}).`
        ),
        rows: [
          { key: 'cm', label: L5('Lãi gộp đóng góp / đơn vị', 'Contribution margin / unit', '单位边际贡献', '単位限界利益', '단위 공헌이익'), value: fmtMoneyVnd(cm, locale), numericValue: cm },
          { key: 'units', label: L5('Sản lượng hòa vốn', 'Break-even units', '盈亏平衡销量', '損益分岐数量', '손익분기 수량'), value: `${fmtNum(units, locale, 0)}`, numericValue: units, highlight: true },
          { key: 'rev', label: L5('Doanh thu hòa vốn', 'Break-even revenue', '盈亏平衡营收', '損益分岐売上高', '손익분기 매출액'), value: fmtMoneyVnd(rev, locale), numericValue: rev, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T006',
    slug: 'roi-calculator',
    category: 'finance',
    title: L5('Tính hiệu quả đầu tư', 'ROI Calculator', '投资回报率计算', '投資対効果計算', '투자수익률 계산기'),
    shortDesc: L5('Đánh giá tỷ suất hoàn vốn và thời gian thu hồi vốn đầu tư.', 'Evaluate return on investment and simple payback period.', '评估投资回报率与静态回收期。', '投資収益率と回収期間を簡易評価します。', '투자수익률과 단순 회수 기간을 평가합니다.'),
    guide: L5('Nhập tổng vốn đầu tư ban đầu, tổng lợi ích thu về và thời gian dự án (tháng).', 'Enter initial investment, total benefit, and horizon in months.', '输入初始投资额、总收益与评估周期（月）。', '初期投資額・総リターン・期間（月）を入力してください。', '초기 투자액, 총 수익, 기간(개월)을 입력하세요.'),
    formula: 'ROI% = (Benefit - Cost) / Cost × 100',
    inputs: [
      { key: 'investment', label: L5('Tổng vốn đầu tư', 'Total investment', '总投资额', '総投資額', '총 투자액'), type: 'number', defaultValue: 250000000, min: 1, unit: U_VND },
      { key: 'benefit', label: L5('Tổng lợi ích thu về', 'Total return / benefit', '总收益', '総回収額', '총 회수액'), type: 'number', defaultValue: 380000000, min: 0, unit: U_VND },
      { key: 'months', label: L5('Chu kỳ dự án', 'Project duration', '项目周期', 'プロジェクト期間', '프로젝트 기간'), type: 'number', defaultValue: 18, min: 1, unit: U_MONTH },
    ],
    sampleValues: { investment: 250000000, benefit: 380000000, months: 18 },
    relatedIds: ['T002', 'T005', 'T009', 'T044'],
    commerceLinks: [{ label: L5('Xem gói giải pháp doanh nghiệp', 'Explore business solutions', '查看企业方案', '法人ソリューションを見る', '비즈니스 솔루션 보기'), path: '/solutions-marketplace', kind: 'commerce' }],
    compute: (v, locale) => {
      const inv = num(v, 'investment');
      const ben = num(v, 'benefit');
      const months = num(v, 'months');
      if (!Number.isFinite(inv) || inv <= 0 || !Number.isFinite(ben) || ben < 0 || !Number.isFinite(months) || months <= 0) {
        return errResult(L5('Vốn đầu tư và chu kỳ phải lớn hơn 0.', 'Investment and duration must be > 0.', '投资额和周期必须大于0。', '投資額と期間は0超で入力してください。', '투자액과 기간은 0보다 커야 합니다.'));
      }
      const net = ben - inv;
      const roi = (net / inv) * 100;
      const annualized = (roi / months) * 12;
      const payback = ben > 0 ? inv / (ben / months) : 0;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tỷ suất hoàn vốn: ${fmtPct(roi, locale)} (lãi ròng ${fmtMoneyVnd(net, locale)}).`,
          `ROI: ${fmtPct(roi, locale)} (net gain ${fmtMoneyVnd(net, locale)}).`,
          `投资回报率：${fmtPct(roi, locale)}（净收益 ${fmtMoneyVnd(net, locale)}）。`,
          `投資収益率: ${fmtPct(roi, locale)}（純益 ${fmtMoneyVnd(net, locale)}）。`,
          `투자수익률: ${fmtPct(roi, locale)} (순이익 ${fmtMoneyVnd(net, locale)}).`
        ),
        rows: [
          { key: 'net', label: L5('Lợi ích ròng', 'Net gain', '净收益', '純利益', '순이익'), value: fmtMoneyVnd(net, locale), numericValue: net, highlight: true },
          { key: 'roi', label: L5('Tỷ suất hoàn vốn', 'ROI', '投资回报率', 'ROI', 'ROI'), value: fmtPct(roi, locale), numericValue: roi, highlight: true },
          { key: 'annual', label: L5('Quy đổi theo năm', 'Annualized ROI', '年化回报率', '年率換算ROI', '연환산 ROI'), value: fmtPct(annualized, locale), numericValue: annualized },
          { key: 'payback', label: L5('Thời gian hoàn vốn ước tính', 'Simple payback', '预计回收期', '簡易回収期間', '예상 회수 기간'), value: ben > 0 ? `${fmtNum(payback, locale, 1)} ${U_MONTH[locale]}` : '—', numericValue: payback },
        ],
      };
    },
  },
  {
    id: 'T007',
    slug: 'discount-calculator',
    category: 'finance',
    title: L5('Tính chiết khấu', 'Discount Calculator', '折扣计算', '割引計算', '할인 계산기'),
    shortDesc: L5('Tính số tiền tiết kiệm và giá thanh toán sau chiết khấu đơn hoặc kép.', 'Compute savings and final price after single or stacked discounts.', '计算单次或叠加折扣后的节省金额与实付价。', '単一割引または二重割引後の支払額と節約額を算出します。', '단일 또는 중복 할인 후 결제 금액과 절감액을 계산합니다.'),
    guide: L5('Hỗ trợ chiết khấu hai tầng (ví dụ: giảm giá niêm yết + chiết khấu thanh toán sớm).', 'Supports two sequential discounts (e.g., trade discount + early payment discount).', '支持两级顺序折扣（如商业折扣+早付折扣）。', '2段階の割引（通常割引＋早期支払割引）に対応します。', '2단계 순차 할인(기본 할인 + 조기 결제 할인)을 지원합니다.'),
    formula: 'Final = Price × (1 - d1/100) × (1 - d2/100)',
    inputs: [
      { key: 'price', label: L5('Giá niêm yết', 'List price', '挂牌价', '定価', '정가'), type: 'number', defaultValue: 85000000, min: 0, unit: U_VND },
      { key: 'd1', label: L5('Chiết khấu tầng 1', 'Primary discount', '一级折扣', '一次割引', '1차 할인'), type: 'number', defaultValue: 12, min: 0, max: 100, unit: U_PCT },
      { key: 'd2', label: L5('Chiết khấu bổ sung', 'Additional discount', '附加折扣', '追加割引', '추가 할인'), type: 'number', defaultValue: 3, min: 0, max: 100, unit: U_PCT },
    ],
    sampleValues: { price: 85000000, d1: 12, d2: 3 },
    relatedIds: ['T004', 'T008', 'T013'],
    commerceLinks: [{ label: L5('Kênh thanh lý tuần hoàn', 'Clearance deals', '清仓特惠', 'クリアランス', '재고 정리 할인'), path: '/clearance', kind: 'shopping' }],
    compute: (v, locale) => {
      const price = num(v, 'price');
      const d1 = num(v, 'd1');
      const d2 = num(v, 'd2');
      if (!Number.isFinite(price) || price < 0 || !Number.isFinite(d1) || d1 < 0 || d1 > 100 || !Number.isFinite(d2) || d2 < 0 || d2 > 100) {
        return errResult(L5('Giá phải không âm và tỷ lệ chiết khấu nằm trong khoảng 0–100%.', 'Price must be >= 0 and discounts between 0–100%.', '价格必须非负且折扣在0–100%之间。', '価格は0以上、割引率は0〜100%で入力してください。', '가격은 0 이상, 할인율은 0~100%여야 합니다.'));
      }
      const after1 = price * (1 - d1 / 100);
      const finalPrice = after1 * (1 - d2 / 100);
      const saved = price - finalPrice;
      const effPct = price > 0 ? (saved / price) * 100 : 0;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Giá sau chiết khấu: ${fmtMoneyVnd(finalPrice, locale)} (tiết kiệm ${fmtMoneyVnd(saved, locale)}).`,
          `Discounted total: ${fmtMoneyVnd(finalPrice, locale)} (saved ${fmtMoneyVnd(saved, locale)}).`,
          `折后金额：${fmtMoneyVnd(finalPrice, locale)}（节省 ${fmtMoneyVnd(saved, locale)}）。`,
          `割引後金額: ${fmtMoneyVnd(finalPrice, locale)}（節約額 ${fmtMoneyVnd(saved, locale)}）。`,
          `할인 후 금액: ${fmtMoneyVnd(finalPrice, locale)} (절감액 ${fmtMoneyVnd(saved, locale)}).`
        ),
        rows: [
          { key: 'final', label: L5('Số tiền thanh toán', 'Final price', '实付金额', '割引後価格', '최종 결제액'), value: fmtMoneyVnd(finalPrice, locale), numericValue: finalPrice, highlight: true },
          { key: 'saved', label: L5('Tổng tiền tiết kiệm', 'Total savings', '节省总额', '割引合計', '총 절감액'), value: fmtMoneyVnd(saved, locale), numericValue: saved },
          { key: 'eff', label: L5('Tỷ lệ giảm thực tế', 'Effective discount', '实际综合折扣', '実効割引率', '실질 할인율'), value: fmtPct(effPct, locale), numericValue: effPct },
        ],
      };
    },
  },
  {
    id: 'T008',
    slug: 'vat-calculator',
    category: 'finance',
    title: L5('Tính thuế giá trị gia tăng', 'VAT Calculator', '增值税计算', '付加価値税計算', '부가가치세 계산기'),
    shortDesc: L5('Cộng hoặc tách ngược thuế GTGT theo thuế suất do người dùng chọn.', 'Add or reverse-extract VAT using a user-selected rate.', '支持按自定义税率正向加税或反向拆税。', '指定税率でVATの加算および税抜逆算を行います。', '선택한 세율로 부가가치세를 가산하거나 역산합니다.'),
    guide: L5('Chọn chế độ cộng thuế (từ giá trước thuế) hoặc tách thuế (từ giá đã gồm thuế).', 'Select add-VAT (from net amount) or extract-VAT (from gross amount).', '选择加税模式（不含税金额）或拆税模式（含税金额）。', '税抜からの加算、または税込からの逆算を選択してください。', '세전 금액 가산 또는 세후 금액 역산 모드를 선택하세요.'),
    formula: 'Add: Gross = Net × (1+r); Extract: Net = Gross / (1+r)',
    inputs: [
      { key: 'amount', label: L5('Số tiền nhập vào', 'Input amount', '输入金额', '入力金額', '입력 금액'), type: 'number', defaultValue: 100000000, min: 0, unit: U_VND },
      { key: 'rate', label: L5('Thuế suất tham khảo', 'Reference tax rate', '参考税率', '参考税率', '참고 세율'), type: 'number', defaultValue: 8, min: 0, max: 50, unit: U_PCT },
      {
        key: 'mode',
        label: L5('Chế độ tính', 'Calculation mode', '计算模式', '計算モード', '계산 방식'),
        type: 'select',
        defaultValue: 'add',
        options: [
          { value: 'add', label: L5('Cộng thêm thuế vào giá trước thuế', 'Add VAT to net price', '不含税加税', '税抜に加算', '세전 금액에 가산') },
          { value: 'extract', label: L5('Tách thuế từ giá đã gồm thuế', 'Extract VAT from gross price', '含税拆税', '税込から逆算', '세후 금액에서 역산') },
        ],
      },
    ],
    sampleValues: { amount: 100000000, rate: 8, mode: 'add' },
    relatedIds: ['T001', 'T007', 'T053'],
    commerceLinks: [{ label: L5('Yêu cầu báo giá có thuế', 'Request tax invoice quote', '申请含税报价', '税区分付き見積依頼', '세금 포함 견적 요청'), path: '/rfq', kind: 'rfq' }],
    disclaimer: DISCLAIMER_TAX,
    compute: (v, locale) => {
      const amount = num(v, 'amount');
      const rate = num(v, 'rate');
      const mode = str(v, 'mode', 'add');
      if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(rate) || rate < 0 || rate > 50) {
        return errResult(L5('Số tiền phải không âm và thuế suất từ 0–50%.', 'Amount must be >= 0 and rate between 0–50%.', '金额须非负且税率在0–50%之间。', '金額は0以上、税率は0〜50%で入力してください。', '금액은 0 이상, 세율은 0~50%여야 합니다.'));
      }
      const net = mode === 'extract' ? amount / (1 + rate / 100) : amount;
      const vat = mode === 'extract' ? amount - net : (amount * rate) / 100;
      const gross = mode === 'extract' ? amount : amount + vat;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tiền thuế GTGT (${fmtPct(rate, locale, 1)}): ${fmtMoneyVnd(vat, locale)} · Tổng thanh toán: ${fmtMoneyVnd(gross, locale)}.`,
          `VAT (${fmtPct(rate, locale, 1)}): ${fmtMoneyVnd(vat, locale)} · Gross total: ${fmtMoneyVnd(gross, locale)}.`,
          `增值税（${fmtPct(rate, locale, 1)}）：${fmtMoneyVnd(vat, locale)} · 含税合计：${fmtMoneyVnd(gross, locale)}。`,
          `VAT額（${fmtPct(rate, locale, 1)}）: ${fmtMoneyVnd(vat, locale)} · 税込合計: ${fmtMoneyVnd(gross, locale)}。`,
          `부가세(${fmtPct(rate, locale, 1)}): ${fmtMoneyVnd(vat, locale)} · 총액: ${fmtMoneyVnd(gross, locale)}.`
        ),
        rows: [
          { key: 'net', label: L5('Giá trị trước thuế', 'Net amount', '不含税金额', '税抜金額', '세전 금액'), value: fmtMoneyVnd(net, locale), numericValue: net },
          { key: 'vat', label: L5('Tiền thuế GTGT', 'VAT amount', '增值税额', 'VAT額', '부가세액'), value: fmtMoneyVnd(vat, locale), numericValue: vat, highlight: true },
          { key: 'gross', label: L5('Tổng sau thuế', 'Gross total', '含税总额', '税込合計', '세후 합계'), value: fmtMoneyVnd(gross, locale), numericValue: gross, highlight: true },
        ],
        disclaimer: DISCLAIMER_TAX,
      };
    },
  },
  {
    id: 'T009',
    slug: 'cash-flow-calculator',
    category: 'finance',
    title: L5('Tính dòng tiền', 'Cash Flow Calculator', '现金流计算', 'キャッシュフロー計算', '현금흐름 계산기'),
    shortDesc: L5('Theo dõi dòng tiền ròng và số dư cuối kỳ của doanh nghiệp.', 'Track net cash flow and closing cash balance.', '测算净现金流与期末现金余额。', '純キャッシュフローと期末残高を算出します。', '순현금흐름과 기말 현금 잔액을 계산합니다.'),
    guide: L5('Nhập số dư đầu kỳ, tổng thu vào và tổng chi ra trong kỳ.', 'Enter opening cash, total inflows, and total outflows.', '输入期初现金、总流入与总流出。', '期首残高・入金合計・出金合計を入力してください。', '기초 잔액, 총 유입, 총 유출을 입력하세요.'),
    formula: 'Closing = Opening + Inflow - Outflow',
    inputs: [
      { key: 'opening', label: L5('Số dư đầu kỳ', 'Opening balance', '期初余额', '期首残高', '기초 잔액'), type: 'number', defaultValue: 350000000, min: 0, unit: U_VND },
      { key: 'inflow', label: L5('Tổng thu trong kỳ', 'Cash inflow', '现金流入', '現金収入', '현금 유입'), type: 'number', defaultValue: 620000000, min: 0, unit: U_VND },
      { key: 'outflow', label: L5('Tổng chi trong kỳ', 'Cash outflow', '现金流出', '現金支出', '현금 유출'), type: 'number', defaultValue: 485000000, min: 0, unit: U_VND },
    ],
    sampleValues: { opening: 350000000, inflow: 620000000, outflow: 485000000 },
    relatedIds: ['T002', 'T005', 'T020'],
    commerceLinks: [{ label: L5('Xem phương án thuê linh hoạt', 'Explore flexible leasing', '查看灵活租赁方案', '柔軟なリースを見る', '유연한 렌탈 보기'), path: '/rental', kind: 'office' }],
    compute: (v, locale) => {
      const opening = num(v, 'opening');
      const inflow = num(v, 'inflow');
      const outflow = num(v, 'outflow');
      const errs = checkFiniteNonNegative(v, ['opening', 'inflow', 'outflow'], {
        opening: L5('Số dư đầu kỳ', 'Opening', '期初余额', '期首残高', '기초 잔액'),
        inflow: L5('Tổng thu', 'Inflow', '流入', '入金', '유입'),
        outflow: L5('Tổng chi', 'Outflow', '流出', '出金', '유출'),
      });
      if (errs.length) return { valid: false, errors: errs, summary: errs[0], rows: [] };
      const net = inflow - outflow;
      const closing = opening + net;
      const runwayMonths = net < 0 ? Math.abs(opening / net) : 0;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Dòng tiền ròng: ${fmtMoneyVnd(net, locale)} · Số dư cuối kỳ: ${fmtMoneyVnd(closing, locale)}.`,
          `Net cash flow: ${fmtMoneyVnd(net, locale)} · Closing balance: ${fmtMoneyVnd(closing, locale)}.`,
          `净现金流：${fmtMoneyVnd(net, locale)} · 期末余额：${fmtMoneyVnd(closing, locale)}。`,
          `純キャッシュフロー: ${fmtMoneyVnd(net, locale)} · 期末残高: ${fmtMoneyVnd(closing, locale)}。`,
          `순현금흐름: ${fmtMoneyVnd(net, locale)} · 기말 잔액: ${fmtMoneyVnd(closing, locale)}.`
        ),
        rows: [
          { key: 'net', label: L5('Dòng tiền ròng', 'Net cash flow', '净现金流', '純キャッシュフロー', '순현금흐름'), value: fmtMoneyVnd(net, locale), numericValue: net, highlight: true },
          { key: 'closing', label: L5('Số dư cuối kỳ', 'Closing balance', '期末余额', '期末残高', '기말 잔액'), value: fmtMoneyVnd(closing, locale), numericValue: closing, highlight: true },
          { key: 'runway', label: L5('Số tháng chịu lỗ ước tính', 'Estimated burn runway', '预计现金可撑月数', '資金継続可能期間', '예상 자금 지속 기간'), value: net < 0 ? `${fmtNum(runwayMonths, locale, 1)} ${U_MONTH[locale]}` : L5('Dòng tiền dương', 'Cash flow positive', '现金流为正', '黒字推移', '양수 현금흐름')[locale] },
        ],
      };
    },
  },
  {
    id: 'T010',
    slug: 'revenue-growth-calculator',
    category: 'finance',
    title: L5('Tính tăng trưởng doanh thu', 'Revenue Growth Calculator', '营收增长率计算', '売上成長率計算', '매출 성장률 계산기'),
    shortDesc: L5('Đo tốc độ tăng trưởng giữa hai kỳ và tốc độ tăng trưởng kép hàng năm.', 'Measure period-over-period growth and compound annual growth rate.', '计算环比/同比增长率及年复合增长率。', '期間成長率および年平均成長率（CAGR）を算出します。', '기간 성장률과 연평균 성장률(CAGR)을 계산합니다.'),
    guide: L5('Nhập doanh thu kỳ trước (> 0), doanh thu kỳ này và số năm giữa hai mốc.', 'Enter prior revenue (> 0), current revenue, and number of years.', '输入上期营收（大于0）、本期营收及间隔年数。', '前期売上（0超）・当期売上・年数を入力してください。', '전기 매출(0 초과), 당기 매출, 연수를 입력하세요.'),
    formula: 'Growth% = (Current - Previous) / Previous × 100',
    inputs: [
      { key: 'prev', label: L5('Doanh thu kỳ gốc', 'Previous revenue', '基期营收', '基準期売上', '기준 매출'), type: 'number', defaultValue: 1200000000, min: 1, unit: U_VND },
      { key: 'curr', label: L5('Doanh thu kỳ hiện tại', 'Current revenue', '本期营收', '当期売上', '현재 매출'), type: 'number', defaultValue: 1680000000, min: 0, unit: U_VND },
      { key: 'years', label: L5('Số năm so sánh', 'Years elapsed', '跨度年数', '経過年数', '비교 연수'), type: 'number', defaultValue: 2, min: 1, unit: U_YEAR },
    ],
    sampleValues: { prev: 1200000000, curr: 1680000000, years: 2 },
    relatedIds: ['T002', 'T006', 'T045'],
    commerceLinks: [{ label: L5('Xem phân tích ngành kinh tế', 'Explore industry insights', '查看行业洞察', '業界インサイトを見る', '산업 인사이트 보기'), path: '/insights', kind: 'directory' }],
    compute: (v, locale) => {
      const prev = num(v, 'prev');
      const curr = num(v, 'curr');
      const years = num(v, 'years');
      if (!Number.isFinite(prev) || prev <= 0 || !Number.isFinite(curr) || curr < 0 || !Number.isFinite(years) || years <= 0) {
        return errResult(L5('Doanh thu kỳ gốc và số năm phải lớn hơn 0.', 'Base revenue and years must be > 0.', '基期营收与年数必须大于0。', '基準売上と年数は0超である必要があります。', '기준 매출과 연수는 0보다 커야 합니다.'));
      }
      const delta = curr - prev;
      const growth = (delta / prev) * 100;
      const cagr = curr > 0 ? (Math.pow(curr / prev, 1 / years) - 1) * 100 : -100;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tăng trưởng tổng: ${fmtPct(growth, locale)} · Tăng trưởng kép năm: ${fmtPct(cagr, locale)}.`,
          `Total growth: ${fmtPct(growth, locale)} · CAGR: ${fmtPct(cagr, locale)}.`,
          `总增长率：${fmtPct(growth, locale)} · 年复合增长率：${fmtPct(cagr, locale)}。`,
          `総成長率: ${fmtPct(growth, locale)} · 年平均成長率: ${fmtPct(cagr, locale)}。`,
          `총 성장률: ${fmtPct(growth, locale)} · 연평균 성장률: ${fmtPct(cagr, locale)}.`
        ),
        rows: [
          { key: 'delta', label: L5('Mức tăng tuyệt đối', 'Absolute change', '绝对增量', '増減額', '증감액'), value: fmtMoneyVnd(delta, locale), numericValue: delta },
          { key: 'growth', label: L5('Tỷ lệ tăng trưởng tổng', 'Total growth', '总增长率', '総成長率', '총 성장률'), value: fmtPct(growth, locale), numericValue: growth, highlight: true },
          { key: 'cagr', label: L5('Tốc độ tăng trưởng kép năm', 'CAGR', '年复合增长率', '年平均成長率', '연평균 성장률'), value: fmtPct(cagr, locale), numericValue: cagr, highlight: true },
        ],
      };
    },
  },

  // ================= PROCUREMENT & SUPPLY (T011 - T020) =================
  {
    id: 'T011',
    slug: 'quote-comparison',
    category: 'procurement',
    title: L5('So sánh báo giá', 'Quote Comparison', '报价对比', '見積比較', '견적 비교기'),
    shortDesc: L5('So sánh tổng chi phí nhận hàng thực tế của hai nhà cung cấp.', 'Compare true landed cost across two supplier quotations.', '对比两家供应商的综合到岸总成本。', '2社の見積もりを着地総コストで比較します。', '두 공급업체의 총 도착 원가를 비교합니다.'),
    guide: L5('Nhập đơn giá, số lượng, phí vận chuyển và chiết khấu của từng nhà cung cấp.', 'Enter unit price, quantity, shipping, and discount for each supplier.', '输入每家供应商的单价、数量、运费和折扣。', '各社の単価・数量・送料・割引額を入力してください。', '각 업체의 단가, 수량, 배송비, 할인을 입력하세요.'),
    formula: 'Total = Qty × UnitPrice - Discount + Shipping',
    inputs: [
      { key: 'qty', label: L5('Số lượng mua', 'Quantity', '采购数量', '購入数量', '구매 수량'), type: 'number', defaultValue: 50, min: 1, unit: U_UNIT },
      { key: 'priceA', label: L5('Đơn giá nhà cung cấp A', 'Supplier A unit price', '供应商A单价', '仕入先A 単価', '공급사 A 단가'), type: 'number', defaultValue: 1850000, min: 0, unit: U_VND },
      { key: 'shipA', label: L5('Phí giao hàng A', 'Supplier A shipping', '供应商A运费', '仕入先A 送料', '공급사 A 배송비'), type: 'number', defaultValue: 3500000, min: 0, unit: U_VND },
      { key: 'priceB', label: L5('Đơn giá nhà cung cấp B', 'Supplier B unit price', '供应商B单价', '仕入先B 単価', '공급사 B 단가'), type: 'number', defaultValue: 1790000, min: 0, unit: U_VND },
      { key: 'shipB', label: L5('Phí giao hàng B', 'Supplier B shipping', '供应商B运费', '仕入先B 送料', '공급사 B 배송비'), type: 'number', defaultValue: 8200000, min: 0, unit: U_VND },
    ],
    sampleValues: { qty: 50, priceA: 1850000, shipA: 3500000, priceB: 1790000, shipB: 8200000 },
    relatedIds: ['T012', 'T013', 'T019'],
    commerceLinks: [
      { label: L5('Mở bảng thương mại 12 bước', 'Open B2B commerce flow', '打开12步采购流程', 'B2B商取引を開く', 'B2B 거래 열기'), path: '/commerce', kind: 'commerce' },
      { label: L5('Gửi yêu cầu báo giá', 'Send RFQ', '发起询价', '見積依頼', '견적 요청'), path: '/rfq', kind: 'rfq' },
    ],
    compute: (v, locale) => {
      const qty = num(v, 'qty');
      const pA = num(v, 'priceA');
      const sA = num(v, 'shipA');
      const pB = num(v, 'priceB');
      const sB = num(v, 'shipB');
      if (qty <= 0 || [pA, sA, pB, sB].some((x) => !Number.isFinite(x) || x < 0)) {
        return errResult(L5('Số lượng phải > 0 và đơn giá, phí giao hàng không âm.', 'Quantity must be > 0 and prices/shipping >= 0.', '数量须大于0，单价与运费须非负。', '数量は0超、単価と送料は0以上で入力してください。', '수량은 0 초과, 단가와 배송비는 0 이상이어야 합니다.'));
      }
      const totA = qty * pA + sA;
      const totB = qty * pB + sB;
      const diff = Math.abs(totA - totB);
      const winner = totA <= totB ? 'A' : 'B';
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Phương án tối ưu: Nhà cung cấp ${winner}, tiết kiệm ${fmtMoneyVnd(diff, locale)}.`,
          `Lower landed cost: Supplier ${winner}, saving ${fmtMoneyVnd(diff, locale)}.`,
          `更优方案：供应商 ${winner}，节省 ${fmtMoneyVnd(diff, locale)}。`,
          `最安案: 仕入先 ${winner}（${fmtMoneyVnd(diff, locale)} 節約）。`,
          `최적안: 공급사 ${winner} (${fmtMoneyVnd(diff, locale)} 절감).`
        ),
        rows: [
          { key: 'totA', label: L5('Tổng chi phí nhà cung cấp A', 'Supplier A total', '供应商A总价', '仕入先A 合計', '공급사 A 총액'), value: fmtMoneyVnd(totA, locale), numericValue: totA, highlight: winner === 'A' },
          { key: 'totB', label: L5('Tổng chi phí nhà cung cấp B', 'Supplier B total', '供应商B总价', '仕入先B 合計', '공급사 B 총액'), value: fmtMoneyVnd(totB, locale), numericValue: totB, highlight: winner === 'B' },
          { key: 'diff', label: L5('Chênh lệch tổng chi phí', 'Savings difference', '总价差额', '差額', '차액'), value: fmtMoneyVnd(diff, locale), numericValue: diff },
        ],
      };
    },
  },
  {
    id: 'T012',
    slug: 'total-procurement-cost',
    category: 'procurement',
    title: L5('Tính tổng chi phí mua hàng', 'Total Procurement Cost', '采购总成本计算', '調達総コスト計算', '총 조달 비용 계산기'),
    shortDesc: L5('Cộng gộp tiền hàng, vận chuyển, lắp đặt, kiểm định và dự phòng.', 'Aggregate goods, freight, installation, inspection, and contingency.', '汇总货款、运费、安装、检验及预备金。', '商品代・輸送・設置・検品・予備費を合算します。', '상품대금, 운임, 설치, 검수, 예비비를 합산합니다.'),
    guide: L5('Giúp tránh bỏ sót chi phí ẩn ngoài giá mua ghi trên báo giá.', 'Prevents overlooking hidden costs beyond the quoted unit price.', '避免忽略报价单价之外的隐性费用。', '見積単価以外の付帯コストの見落としを防ぎます。', '견적 단가 외 숨은 비용 누락을 방지합니다.'),
    formula: 'TCO = Goods + Freight + Setup + Inspection + Reserve%',
    inputs: [
      { key: 'goods', label: L5('Tiền hàng', 'Goods subtotal', '货款总额', '商品代金', '상품 금액'), type: 'number', defaultValue: 220000000, min: 0, unit: U_VND },
      { key: 'freight', label: L5('Vận chuyển & bốc xếp', 'Freight & handling', '运费与装卸', '輸送・荷役費', '운송 및 하역'), type: 'number', defaultValue: 9500000, min: 0, unit: U_VND },
      { key: 'setup', label: L5('Lắp đặt & kiểm định', 'Install & inspection', '安装与检验', '設置・検査費', '설치 및 검수'), type: 'number', defaultValue: 12000000, min: 0, unit: U_VND },
      { key: 'reservePct', label: L5('Tỷ lệ dự phòng', 'Contingency rate', '预备金比例', '予備費率', '예비비율'), type: 'number', defaultValue: 5, min: 0, max: 50, unit: U_PCT },
    ],
    sampleValues: { goods: 220000000, freight: 9500000, setup: 12000000, reservePct: 5 },
    relatedIds: ['T011', 'T014', 'T020'],
    commerceLinks: [{ label: L5('Tạo yêu cầu mua sắm', 'Create procurement RFQ', '创建采购询价', '調達見積を作成', '조달 견적 생성'), path: '/rfq', kind: 'rfq' }],
    compute: (v, locale) => {
      const goods = num(v, 'goods');
      const freight = num(v, 'freight');
      const setup = num(v, 'setup');
      const reservePct = num(v, 'reservePct');
      const errs = checkFiniteNonNegative(v, ['goods', 'freight', 'setup', 'reservePct'], {
        goods: L5('Tiền hàng', 'Goods', '货款', '商品代', '상품'),
        freight: L5('Vận chuyển', 'Freight', '运费', '輸送', '운송'),
        setup: L5('Lắp đặt', 'Install', '安装', '設置', '설치'),
        reservePct: L5('Dự phòng', 'Contingency', '预备金', '予備費', '예비비'),
      });
      if (errs.length) return { valid: false, errors: errs, summary: errs[0], rows: [] };
      const base = goods + freight + setup;
      const reserve = (base * reservePct) / 100;
      const total = base + reserve;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tổng chi phí mua hàng ước tính: ${fmtMoneyVnd(total, locale)}.`,
          `Estimated total procurement cost: ${fmtMoneyVnd(total, locale)}.`,
          `预计采购总成本：${fmtMoneyVnd(total, locale)}。`,
          `調達総コスト試算: ${fmtMoneyVnd(total, locale)}。`,
          `예상 총 조달 비용: ${fmtMoneyVnd(total, locale)}.`
        ),
        rows: [
          { key: 'base', label: L5('Chi phí trực tiếp', 'Direct subtotal', '直接成本小计', '直接費小計', '직접비 소계'), value: fmtMoneyVnd(base, locale), numericValue: base },
          { key: 'reserve', label: L5('Khoản dự phòng', 'Contingency reserve', '预备金', '予備費', '예비비'), value: fmtMoneyVnd(reserve, locale), numericValue: reserve },
          { key: 'total', label: L5('Tổng chi phí mua hàng', 'Total procurement cost', '采购总成本', '調達総コスト', '총 조달 비용'), value: fmtMoneyVnd(total, locale), numericValue: total, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T013',
    slug: 'volume-pricing-calculator',
    category: 'procurement',
    title: L5('Tính giá theo số lượng', 'Volume Pricing Calculator', '阶梯报价计算', 'ボリューム価格計算', '수량별 단가 계산기'),
    shortDesc: L5('Tính đơn giá hiệu quả khi mua số lượng lớn theo chiết khấu bậc thang.', 'Calculate tiered unit price and bulk savings.', '按阶梯折扣计算大宗采购有效单价。', '数量割引適用後の実効単価と総額を算出します。', '대량 구매 할인 적용 후 실효 단가를 계산합니다.'),
    guide: L5('Nhập số lượng đặt hàng, đơn giá cơ sở và mức giảm giá áp dụng cho bậc số lượng.', 'Enter order quantity, base price, and tier discount rate.', '输入订单数量、基准单价和对应阶梯折扣。', '注文数量・基準単価・割引率を入力してください。', '주문 수량, 기본 단가, 할인율을 입력하세요.'),
    formula: 'Total = Qty × BasePrice × (1 - TierDiscount%/100)',
    inputs: [
      { key: 'qty', label: L5('Số lượng đặt', 'Order quantity', '订购数量', '注文数量', '주문 수량'), type: 'number', defaultValue: 200, min: 1, unit: U_UNIT },
      { key: 'basePrice', label: L5('Đơn giá lẻ cơ sở', 'Base unit price', '基础单价', '基準単価', '기본 단가'), type: 'number', defaultValue: 320000, min: 0, unit: U_VND },
      { key: 'tierPct', label: L5('Chiết khấu bậc số lượng', 'Volume discount', '阶梯折扣率', '数量割引率', '수량 할인율'), type: 'number', defaultValue: 15, min: 0, max: 90, unit: U_PCT },
    ],
    sampleValues: { qty: 200, basePrice: 320000, tierPct: 15 },
    relatedIds: ['T007', 'T011', 'T015'],
    commerceLinks: [{ label: L5('Mua chung & cung ứng định kỳ', 'Group buy & recurring', '团购与周期供货', '共同購入・定期供給', '공동구매 및 정기공급'), path: '/supply', kind: 'supply' }],
    compute: (v, locale) => {
      const qty = num(v, 'qty');
      const basePrice = num(v, 'basePrice');
      const tierPct = num(v, 'tierPct');
      if (qty <= 0 || basePrice < 0 || tierPct < 0 || tierPct > 90) {
        return errResult(L5('Kiểm tra lại số lượng (>0) và chiết khấu (0–90%).', 'Check quantity (>0) and discount (0–90%).', '请检查数量（>0）和折扣（0–90%）。', '数量（0超）と割引率（0〜90%）を確認してください。', '수량(0 초과)과 할인율(0~90%)을 확인하세요.'));
      }
      const effUnit = basePrice * (1 - tierPct / 100);
      const total = qty * effUnit;
      const saved = qty * basePrice - total;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Đơn giá sau chiết khấu: ${fmtMoneyVnd(effUnit, locale)} · Tổng đơn: ${fmtMoneyVnd(total, locale)}.`,
          `Tier unit price: ${fmtMoneyVnd(effUnit, locale)} · Total: ${fmtMoneyVnd(total, locale)}.`,
          `阶梯单价：${fmtMoneyVnd(effUnit, locale)} · 总价：${fmtMoneyVnd(total, locale)}。`,
          `割引後単価: ${fmtMoneyVnd(effUnit, locale)} · 合計: ${fmtMoneyVnd(total, locale)}。`,
          `할인 단가: ${fmtMoneyVnd(effUnit, locale)} · 총액: ${fmtMoneyVnd(total, locale)}.`
        ),
        rows: [
          { key: 'effUnit', label: L5('Đơn giá hiệu quả', 'Effective unit price', '有效单价', '実効単価', '실효 단가'), value: fmtMoneyVnd(effUnit, locale), numericValue: effUnit, highlight: true },
          { key: 'total', label: L5('Tổng giá trị đơn hàng', 'Order total', '订单总额', '注文合計', '주문 총액'), value: fmtMoneyVnd(total, locale), numericValue: total, highlight: true },
          { key: 'saved', label: L5('Tiết kiệm nhờ mua số lượng', 'Bulk savings', '大宗节省金额', 'まとめ買い節約額', '대량 구매 절감액'), value: fmtMoneyVnd(saved, locale), numericValue: saved },
        ],
      };
    },
  },
  {
    id: 'T014',
    slug: 'shipping-cost-calculator',
    category: 'procurement',
    title: L5('Tính chi phí vận chuyển', 'Shipping Cost Calculator', '运费估算', '送料試算', '배송비 계산기'),
    shortDesc: L5('Tính trọng lượng tính cước theo thực tế hoặc quy đổi thể tích.', 'Calculate billable weight (actual vs volumetric) and freight cost.', '对比实重与体积重计算计费运费。', '実重量と容積重量を比較し配送料を試算します。', '실중량과 부피중량을 비교해 운임을 계산합니다.'),
    guide: L5('Hàng cồng kềnh thường tính cước theo trọng lượng quy đổi = D×R×C / 5000 (cm).', 'Bulky parcels use volumetric weight = L×W×H / 5000 (cm).', '抛货通常按体积重 = 长×宽×高 / 5000（厘米）计费。', '大型貨物は容積重量 = 縦×横×高 / 5000（cm）で計算されます。', '부피 화물은 부피중량 = 가로×세로×높이 / 5000(cm)을 적용합니다.'),
    formula: 'BillableKg = max(ActualKg, L×W×H / 5000)',
    inputs: [
      { key: 'actualKg', label: L5('Khối lượng thực (kg)', 'Actual weight (kg)', '实际重量 (kg)', '実重量 (kg)', '실중량 (kg)'), type: 'number', defaultValue: 18, min: 0 },
      { key: 'l', label: L5('Chiều dài (cm)', 'Length (cm)', '长度 (cm)', '縦 (cm)', '가로 (cm)'), type: 'number', defaultValue: 80, min: 0 },
      { key: 'w', label: L5('Chiều rộng (cm)', 'Width (cm)', '宽度 (cm)', '横 (cm)', '세로 (cm)'), type: 'number', defaultValue: 60, min: 0 },
      { key: 'h', label: L5('Chiều cao (cm)', 'Height (cm)', '高度 (cm)', '高さ (cm)', '높이 (cm)'), type: 'number', defaultValue: 50, min: 0 },
      { key: 'ratePerKg', label: L5('Đơn giá cước / kg', 'Rate per kg', '每公斤运费', '1kgあたり単価', 'kg당 운임'), type: 'number', defaultValue: 14000, min: 0, unit: U_VND },
    ],
    sampleValues: { actualKg: 18, l: 80, w: 60, h: 50, ratePerKg: 14000 },
    relatedIds: ['T012', 'T054', 'T055'],
    commerceLinks: [{ label: L5('Tìm đơn vị vận tải', 'Find logistics providers', '查找物流服务商', '物流事業者を探す', '물류 업체 찾기'), path: '/services', kind: 'services' }],
    compute: (v, locale) => {
      const actualKg = num(v, 'actualKg');
      const l = num(v, 'l');
      const w = num(v, 'w');
      const h = num(v, 'h');
      const ratePerKg = num(v, 'ratePerKg');
      const errs = checkFiniteNonNegative(v, ['actualKg', 'l', 'w', 'h', 'ratePerKg'], {
        actualKg: L5('Khối lượng thực', 'Actual kg', '实重', '実重量', '실중량'),
        l: L5('Chiều dài', 'Length', '长', '縦', '가로'),
        w: L5('Chiều rộng', 'Width', '宽', '横', '세로'),
        h: L5('Chiều cao', 'Height', '高', '高', '높이'),
        ratePerKg: L5('Đơn giá', 'Rate', '单价', '単価', '단가'),
      });
      if (errs.length) return { valid: false, errors: errs, summary: errs[0], rows: [] };
      const volKg = (l * w * h) / 5000;
      const billable = Math.max(actualKg, volKg);
      const cost = billable * ratePerKg;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Trọng lượng tính cước: ${fmtNum(billable, locale, 2)} kg · Cước ước tính: ${fmtMoneyVnd(cost, locale)}.`,
          `Billable weight: ${fmtNum(billable, locale, 2)} kg · Est. freight: ${fmtMoneyVnd(cost, locale)}.`,
          `计费重量：${fmtNum(billable, locale, 2)} kg · 预计运费：${fmtMoneyVnd(cost, locale)}。`,
          `請求重量: ${fmtNum(billable, locale, 2)} kg · 送料目安: ${fmtMoneyVnd(cost, locale)}。`,
          `청구 중량: ${fmtNum(billable, locale, 2)} kg · 예상 운임: ${fmtMoneyVnd(cost, locale)}.`
        ),
        rows: [
          { key: 'vol', label: L5('Trọng lượng quy đổi thể tích', 'Volumetric weight', '体积重量', '容積重量', '부피 중량'), value: `${fmtNum(volKg, locale, 2)} kg`, numericValue: volKg },
          { key: 'billable', label: L5('Trọng lượng tính cước', 'Billable weight', '计费重量', '請求重量', '청구 중량'), value: `${fmtNum(billable, locale, 2)} kg`, numericValue: billable, highlight: true },
          { key: 'cost', label: L5('Cước vận chuyển ước tính', 'Estimated shipping', '预计运费', '送料目安', '예상 배송비'), value: fmtMoneyVnd(cost, locale), numericValue: cost, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T015',
    slug: 'eoq-calculator',
    category: 'procurement',
    title: L5('Tính số lượng đặt hàng tối ưu', 'EOQ Calculator', '经济订货量计算', '経済的発注量計算', '경제적 주문량 계산기'),
    shortDesc: L5('Cân bằng giữa chi phí đặt hàng và chi phí lưu kho hàng năm.', 'Balance ordering cost and annual holding cost via EOQ.', '通过EOQ模型平衡订货成本与持有成本。', '発注コストと保管コストの最適バランスを算出します。', '주문 비용과 연간 보관 비용의 균형을 계산합니다.'),
    guide: L5('Nhập nhu cầu tiêu thụ cả năm, chi phí mỗi lần đặt hàng và chi phí lưu kho mỗi đơn vị/năm.', 'Enter annual demand, ordering cost per PO, and holding cost per unit/year.', '输入年需求量、单次订货成本和单位年持有成本。', '年間需要・1回あたり発注費・単位年間保管費を入力してください。', '연간 수요, 1회 주문 비용, 단위당 연간 보관 비용을 입력하세요.'),
    formula: 'EOQ = √(2 × D × S / H)',
    inputs: [
      { key: 'demand', label: L5('Nhu cầu năm (đơn vị)', 'Annual demand', '年需求量', '年間需要', '연간 수요'), type: 'number', defaultValue: 2400, min: 1, unit: U_UNIT },
      { key: 'orderCost', label: L5('Chi phí mỗi lần đặt hàng', 'Ordering cost / PO', '单次订货成本', '1回発注コスト', '1회 주문비'), type: 'number', defaultValue: 450000, min: 1, unit: U_VND },
      { key: 'holdCost', label: L5('Chi phí lưu kho / đơn vị / năm', 'Holding cost / unit / yr', '单位年持有成本', '単位年間保管費', '단위당 연 보관비'), type: 'number', defaultValue: 35000, min: 1, unit: U_VND },
    ],
    sampleValues: { demand: 2400, orderCost: 450000, holdCost: 35000 },
    relatedIds: ['T016', 'T017', 'T018'],
    commerceLinks: [{ label: L5('Thiết lập cung ứng định kỳ', 'Set up recurring supply', '配置周期供货', '定期供給を設定', '정기 공급 설정'), path: '/supply', kind: 'supply' }],
    compute: (v, locale) => {
      const D = num(v, 'demand');
      const S = num(v, 'orderCost');
      const H = num(v, 'holdCost');
      if (D <= 0 || S <= 0 || H <= 0) {
        return errResult(L5('Tất cả thông số phải lớn hơn 0.', 'All inputs must be > 0.', '所有参数必须大于0。', '全項目は0より大きい必要があります。', '모든 입력값은 0보다 커야 합니다.'));
      }
      const eoq = Math.round(Math.sqrt((2 * D * S) / H));
      const ordersPerYear = D / Math.max(1, eoq);
      const totalCost = ordersPerYear * S + (eoq / 2) * H;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Số lượng đặt tối ưu mỗi lần: ${fmtNum(eoq, locale, 0)} đơn vị (${fmtNum(ordersPerYear, locale, 1)} lần/năm).`,
          `Optimal order quantity: ${fmtNum(eoq, locale, 0)} units (${fmtNum(ordersPerYear, locale, 1)} orders/yr).`,
          `最优单次订货量：${fmtNum(eoq, locale, 0)} 件（每年约 ${fmtNum(ordersPerYear, locale, 1)} 次）。`,
          `最適発注量: ${fmtNum(eoq, locale, 0)} 個（年間 ${fmtNum(ordersPerYear, locale, 1)} 回）。`,
          `최적 주문량: ${fmtNum(eoq, locale, 0)} 개 (연간 ${fmtNum(ordersPerYear, locale, 1)} 회).`
        ),
        rows: [
          { key: 'eoq', label: L5('Số lượng đặt tối ưu', 'Optimal EOQ', '经济订货量', '最適発注量', '경제적 주문량'), value: `${fmtNum(eoq, locale, 0)} ${U_UNIT[locale]}`, numericValue: eoq, highlight: true },
          { key: 'orders', label: L5('Số lần đặt trong năm', 'Orders per year', '年订货次数', '年間発注回数', '연간 주문 횟수'), value: fmtNum(ordersPerYear, locale, 1), numericValue: ordersPerYear },
          { key: 'total', label: L5('Tổng chi phí đặt + lưu kho', 'Total ordering + holding cost', '订货与持有总成本', '発注・保管合計費', '총 주문·보관비'), value: fmtMoneyVnd(totalCost, locale), numericValue: totalCost },
        ],
      };
    },
  },
  {
    id: 'T016',
    slug: 'safety-stock-calculator',
    category: 'procurement',
    title: L5('Tính tồn kho an toàn', 'Safety Stock Calculator', '安全库存计算', '安全在庫計算', '안전재고 계산기'),
    shortDesc: L5('Xác định lượng hàng dự phòng chống đứt gãy nguồn cung.', 'Calculate buffer stock to protect against demand and lead-time spikes.', '计算缓冲库存以应对需求与交期波动。', '需要変動・納期遅延に備える緩衝在庫を算出します。', '수요 변동 및 납기 지연에 대비할 안전재고를 계산합니다.'),
    guide: L5('Dùng chênh lệch giữa mức tiêu thụ/thời gian giao tối đa và mức trung bình.', 'Uses maximum vs average daily usage and lead time.', '基于最大与平均日耗及交期差值计算。', '最大・平均の消費量とリードタイム差を使用します。', '최대 및 평균 일 사용량과 리드타임 차이를 사용합니다.'),
    formula: 'SS = (MaxUsage × MaxLead) - (AvgUsage × AvgLead)',
    inputs: [
      { key: 'maxUsage', label: L5('Tiêu thụ tối đa / ngày', 'Max daily usage', '最大日耗量', '最大日次使用量', '최대 일 사용량'), type: 'number', defaultValue: 18, min: 0 },
      { key: 'avgUsage', label: L5('Tiêu thụ TB / ngày', 'Avg daily usage', '平均日耗量', '平均日次使用量', '평균 일 사용량'), type: 'number', defaultValue: 12, min: 0 },
      { key: 'maxLead', label: L5('Thời gian giao tối đa', 'Max lead time', '最长交期', '最大納期', '최대 리드타임'), type: 'number', defaultValue: 10, min: 0, unit: U_DAY },
      { key: 'avgLead', label: L5('Thời gian giao TB', 'Avg lead time', '平均交期', '平均納期', '평균 리드타임'), type: 'number', defaultValue: 6, min: 0, unit: U_DAY },
    ],
    sampleValues: { maxUsage: 18, avgUsage: 12, maxLead: 10, avgLead: 6 },
    relatedIds: ['T015', 'T017', 'T018'],
    commerceLinks: [{ label: L5('Tìm nguồn cung dự phòng', 'Find backup suppliers', '寻找备选供应商', '予備仕入先を探す', '대체 공급처 찾기'), path: '/directory', kind: 'directory' }],
    compute: (v, locale) => {
      const maxU = num(v, 'maxUsage');
      const avgU = num(v, 'avgUsage');
      const maxL = num(v, 'maxLead');
      const avgL = num(v, 'avgLead');
      const errs = checkFiniteNonNegative(v, ['maxUsage', 'avgUsage', 'maxLead', 'avgLead'], {
        maxUsage: L5('Tiêu thụ tối đa', 'Max usage', '最大日耗', '最大使用量', '최대 사용량'),
        avgUsage: L5('Tiêu thụ TB', 'Avg usage', '平均日耗', '平均使用量', '평균 사용량'),
        maxLead: L5('Giao tối đa', 'Max lead', '最长交期', '最大納期', '최대 납기'),
        avgLead: L5('Giao TB', 'Avg lead', '平均交期', '平均納期', '평균 납기'),
      });
      if (errs.length) return { valid: false, errors: errs, summary: errs[0], rows: [] };
      const ss = Math.max(0, Math.ceil(maxU * maxL - avgU * avgL));
      const daysCover = avgU > 0 ? ss / avgU : 0;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tồn kho an toàn khuyến nghị: ${fmtNum(ss, locale, 0)} đơn vị (${fmtNum(daysCover, locale, 1)} ngày dự phòng).`,
          `Recommended safety stock: ${fmtNum(ss, locale, 0)} units (${fmtNum(daysCover, locale, 1)} days cover).`,
          `建议安全库存：${fmtNum(ss, locale, 0)} 件（可覆盖 ${fmtNum(daysCover, locale, 1)} 天）。`,
          `推奨安全在庫: ${fmtNum(ss, locale, 0)} 個（${fmtNum(daysCover, locale, 1)} 日分）。`,
          `권장 안전재고: ${fmtNum(ss, locale, 0)} 개 (${fmtNum(daysCover, locale, 1)} 일분).`
        ),
        rows: [
          { key: 'ss', label: L5('Tồn kho an toàn', 'Safety stock', '安全库存', '安全在庫', '안전재고'), value: `${fmtNum(ss, locale, 0)} ${U_UNIT[locale]}`, numericValue: ss, highlight: true },
          { key: 'days', label: L5('Số ngày dự phòng tương đương', 'Days of cover', '缓冲天数', 'カバー日数', '대응 일수'), value: `${fmtNum(daysCover, locale, 1)} ${U_DAY[locale]}`, numericValue: daysCover },
        ],
      };
    },
  },
  {
    id: 'T017',
    slug: 'reorder-point-calculator',
    category: 'procurement',
    title: L5('Tính điểm đặt hàng lại', 'Reorder Point Calculator', '再订货点计算', '発注点計算', '재주문점 계산기'),
    shortDesc: L5('Xác định ngưỡng tồn kho kích hoạt tạo đơn mua hàng mới.', 'Identify the stock level that triggers a fresh purchase order.', '确定触发新采购单的库存预警阈值。', '新規発注を実行する在庫水準を算出します。', '신규 발주를 시작할 재고 기준점을 계산합니다.'),
    guide: L5('Nhập mức tiêu thụ trung bình ngày, thời gian giao hàng và tồn kho an toàn.', 'Enter daily usage, lead time in days, and safety stock units.', '输入日均耗用、交货天数及安全库存数量。', '1日使用量・リードタイム日数・安全在庫数を入力してください。', '일 평균 사용량, 리드타임, 안전재고를 입력하세요.'),
    formula: 'ROP = AvgDailyUsage × LeadTimeDays + SafetyStock',
    inputs: [
      { key: 'dailyUsage', label: L5('Tiêu thụ TB / ngày', 'Avg daily usage', '日均消耗', '日次使用量', '일 평균 사용량'), type: 'number', defaultValue: 8, min: 0 },
      { key: 'leadDays', label: L5('Thời gian giao hàng', 'Lead time', '交货周期', 'リードタイム', '리드타임'), type: 'number', defaultValue: 5, min: 0, unit: U_DAY },
      { key: 'safetyStock', label: L5('Tồn kho an toàn', 'Safety stock', '安全库存', '安全在庫', '안전재고'), type: 'number', defaultValue: 25, min: 0, unit: U_UNIT },
    ],
    sampleValues: { dailyUsage: 8, leadDays: 5, safetyStock: 25 },
    relatedIds: ['T015', 'T016', 'T030'],
    commerceLinks: [{ label: L5('Cung ứng định kỳ tự động', 'Recurring supply', '周期补货', '定期供給', '정기 공급'), path: '/supply', kind: 'supply' }],
    compute: (v, locale) => {
      const d = num(v, 'dailyUsage');
      const l = num(v, 'leadDays');
      const s = num(v, 'safetyStock');
      const errs = checkFiniteNonNegative(v, ['dailyUsage', 'leadDays', 'safetyStock'], {
        dailyUsage: L5('Tiêu thụ TB', 'Daily usage', '日均消耗', '日次使用量', '일 사용량'),
        leadDays: L5('Thời gian giao', 'Lead time', '交货天数', '納期', '납기'),
        safetyStock: L5('Tồn an toàn', 'Safety stock', '安全库存', '安全在庫', '안전재고'),
      });
      if (errs.length) return { valid: false, errors: errs, summary: errs[0], rows: [] };
      const leadDemand = d * l;
      const rop = Math.ceil(leadDemand + s);
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Điểm đặt hàng lại: ${fmtNum(rop, locale, 0)} đơn vị.`,
          `Reorder point: ${fmtNum(rop, locale, 0)} units.`,
          `再订货点：${fmtNum(rop, locale, 0)} 件。`,
          `発注点: ${fmtNum(rop, locale, 0)} 個。`,
          `재주문점: ${fmtNum(rop, locale, 0)} 개.`
        ),
        rows: [
          { key: 'ld', label: L5('Lượng tiêu thụ trong thời gian giao', 'Lead-time demand', '交期内消耗', '納期中消費量', '리드타임 수요'), value: `${fmtNum(leadDemand, locale, 0)} ${U_UNIT[locale]}`, numericValue: leadDemand },
          { key: 'rop', label: L5('Ngưỡng đặt hàng lại', 'Reorder point', '再订货点', '発注点', '재주문점'), value: `${fmtNum(rop, locale, 0)} ${U_UNIT[locale]}`, numericValue: rop, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T018',
    slug: 'inventory-turnover-calculator',
    category: 'procurement',
    title: L5('Tính vòng quay tồn kho', 'Inventory Turnover Calculator', '库存周转率计算', '在庫回転率計算', '재고 회전율 계산기'),
    shortDesc: L5('Đo số lần giải phóng tồn kho mỗi năm và số ngày lưu kho bình quân.', 'Measure annual inventory turns and days inventory outstanding.', '衡量年度库存周转次数及平均库龄天数。', '年間在庫回転率と平均在庫日数を算出します。', '연간 재고 회전율과 평균 재고 일수를 계산합니다.'),
    guide: L5('Nhập giá vốn hàng bán cả năm và giá trị tồn kho bình quân.', 'Enter annual COGS and average inventory value (> 0).', '输入年度销货成本与平均库存金额（大于0）。', '年間売上原価と平均在庫額（0超）を入力してください。', '연간 매출원가와 평균 재고액(0 초과)을 입력하세요.'),
    formula: 'Turnover = AnnualCOGS / AvgInventory; DIO = 365 / Turnover',
    inputs: [
      { key: 'cogs', label: L5('Giá vốn hàng bán năm', 'Annual COGS', '年度销货成本', '年間売上原価', '연간 매출원가'), type: 'number', defaultValue: 3600000000, min: 0, unit: U_VND },
      { key: 'avgInv', label: L5('Giá trị tồn kho bình quân', 'Average inventory', '平均库存额', '平均在庫額', '평균 재고액'), type: 'number', defaultValue: 600000000, min: 1, unit: U_VND },
    ],
    sampleValues: { cogs: 3600000000, avgInv: 600000000 },
    relatedIds: ['T015', 'T016', 'T017'],
    commerceLinks: [{ label: L5('Thanh lý tồn kho chậm quay', 'Clear slow-moving stock', '清理滞销库存', '余剰在庫を整理', '재고 정리 채널'), path: '/clearance', kind: 'shopping' }],
    compute: (v, locale) => {
      const cogs = num(v, 'cogs');
      const avgInv = num(v, 'avgInv');
      if (!Number.isFinite(cogs) || cogs < 0 || !Number.isFinite(avgInv) || avgInv <= 0) {
        return errResult(L5('Tồn kho bình quân phải lớn hơn 0.', 'Average inventory must be > 0.', '平均库存必须大于0。', '平均在庫額は0超である必要があります。', '평균 재고액은 0보다 커야 합니다.'));
      }
      const turns = cogs / avgInv;
      const dio = turns > 0 ? 365 / turns : 0;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Vòng quay: ${fmtNum(turns, locale, 2)} lần/năm · Lưu kho TB: ${fmtNum(dio, locale, 1)} ngày.`,
          `Turns: ${fmtNum(turns, locale, 2)}×/yr · Avg days held: ${fmtNum(dio, locale, 1)} days.`,
          `周转率：${fmtNum(turns, locale, 2)} 次/年 · 平均库存天数：${fmtNum(dio, locale, 1)} 天。`,
          `回転率: ${fmtNum(turns, locale, 2)} 回/年 · 平均在庫日数: ${fmtNum(dio, locale, 1)} 日。`,
          `회전율: ${fmtNum(turns, locale, 2)} 회/년 · 평균 재고일수: ${fmtNum(dio, locale, 1)} 일.`
        ),
        rows: [
          { key: 'turns', label: L5('Vòng quay tồn kho / năm', 'Annual turns', '年周转次数', '年間回転率', '연간 회전율'), value: fmtNum(turns, locale, 2), numericValue: turns, highlight: true },
          { key: 'dio', label: L5('Số ngày lưu kho bình quân', 'Days inventory outstanding', '平均库存天数', '平均在庫日数', '평균 재고일수'), value: `${fmtNum(dio, locale, 1)} ${U_DAY[locale]}`, numericValue: dio, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T019',
    slug: 'supplier-evaluation-scorecard',
    category: 'procurement',
    title: L5('Đánh giá nhà cung cấp', 'Supplier Scorecard', '供应商评估', '仕入先評価', '공급업체 평가표'),
    shortDesc: L5('Chấm điểm có trọng số về giá, chất lượng, tiến độ và dịch vụ sau bán.', 'Weighted scoring across price, quality, delivery, and support.', '对价格、质量、交期与售后进行加权评分。', '価格・品質・納期・サポートを加重評価します。', '가격, 품질, 납기, 사후지원에 대한 가중 점수를 계산합니다.'),
    guide: L5('Chấm điểm từng tiêu chí từ 0 đến 100. Trọng số: Giá 30%, Chất lượng 30%, Giao hàng 25%, Dịch vụ 15%.', 'Score each dimension 0–100. Weights: Price 30%, Quality 30%, Delivery 25%, Support 15%.', '各项满分100。权重：价格30%、质量30%、交期25%、服务15%。', '各項目を0〜100点で入力（価格30%/品質30%/納期25%/対応15%）。', '각 항목 0~100점 입력 (가격 30%, 품질 30%, 납기 25%, 지원 15%).'),
    formula: 'Score = 0.30×Price + 0.30×Quality + 0.25×Delivery + 0.15×Support',
    inputs: [
      { key: 'price', label: L5('Điểm cạnh tranh giá (0–100)', 'Price score (0–100)', '价格得分', '価格スコア', '가격 점수'), type: 'number', defaultValue: 82, min: 0, max: 100 },
      { key: 'quality', label: L5('Điểm chất lượng (0–100)', 'Quality score (0–100)', '质量得分', '品質スコア', '품질 점수'), type: 'number', defaultValue: 88, min: 0, max: 100 },
      { key: 'delivery', label: L5('Điểm đúng hẹn (0–100)', 'Delivery score (0–100)', '交期得分', '納期スコア', '납기 점수'), type: 'number', defaultValue: 80, min: 0, max: 100 },
      { key: 'support', label: L5('Điểm hậu mãi (0–100)', 'Support score (0–100)', '售后得分', 'サポートスコア', '지원 점수'), type: 'number', defaultValue: 76, min: 0, max: 100 },
    ],
    sampleValues: { price: 82, quality: 88, delivery: 80, support: 76 },
    relatedIds: ['T011', 'T012', 'T020'],
    commerceLinks: [{ label: L5('Kiểm tra tín nhiệm bằng chứng', 'Evidence-based trust', '查看信用档案', '信頼性センター', '신뢰도 센터'), path: '/trust-v2', kind: 'directory' }],
    compute: (v, locale) => {
      const p = num(v, 'price');
      const q = num(v, 'quality');
      const d = num(v, 'delivery');
      const s = num(v, 'support');
      if ([p, q, d, s].some((x) => !Number.isFinite(x) || x < 0 || x > 100)) {
        return errResult(L5('Tất cả điểm số phải từ 0 đến 100.', 'All scores must be between 0 and 100.', '所有分数必须在0至100之间。', '全スコアは0〜100で入力してください。', '모든 점수는 0~100 사이여야 합니다.'));
      }
      const total = p * 0.3 + q * 0.3 + d * 0.25 + s * 0.15;
      const tier =
        total >= 85
          ? L5('Nhóm A — Ưu tiên hợp tác dài hạn', 'Tier A — Strategic preferred', 'A级 — 优先长期合作', 'Aランク — 優先長期取引', 'A등급 — 전략적 우선 협력')
          : total >= 70
          ? L5('Nhóm B — Đạt chuẩn mua sắm', 'Tier B — Approved supplier', 'B级 — 合格供应商', 'Bランク — 標準承認', 'B등급 — 승인 공급업체')
          : L5('Nhóm C — Cần cải thiện trước khi mở rộng', 'Tier C — Needs improvement', 'C级 — 需改进后再扩展', 'Cランク — 改善が必要', 'C등급 — 개선 필요');
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Điểm tổng hợp: ${fmtNum(total, locale, 1)} / 100 — ${tier.vi}.`,
          `Weighted score: ${fmtNum(total, locale, 1)} / 100 — ${tier.en}.`,
          `加权总分：${fmtNum(total, locale, 1)} / 100 — ${tier.zh}。`,
          `総合スコア: ${fmtNum(total, locale, 1)} / 100 — ${tier.ja}。`,
          `가중 총점: ${fmtNum(total, locale, 1)} / 100 — ${tier.ko}.`
        ),
        rows: [
          { key: 'total', label: L5('Điểm trọng số nội bộ', 'Weighted internal score', '内部加权评分', '内部加重スコア', '내부 가중 점수'), value: `${fmtNum(total, locale, 1)} / 100`, numericValue: total, highlight: true },
          { key: 'tier', label: L5('Phân loại gợi ý', 'Suggested tier', '建议评级', '推奨ランク', '권장 등급'), value: tier[locale] },
        ],
      };
    },
  },
  {
    id: 'T020',
    slug: 'procurement-budget-calculator',
    category: 'procurement',
    title: L5('Tính ngân sách mua sắm', 'Procurement Budget', '采购预算计算', '調達予算計算', '구매 예산 계산기'),
    shortDesc: L5('Hoạch định ngân sách mua sắm theo quý/năm kèm tỷ lệ dự phòng.', 'Plan quarterly or annual purchasing budget with contingency.', '规划季度或年度采购预算与风险预备金。', '四半期・年間の調達予算と予備費を計画します。', '분기/연간 구매 예산과 예비비를 계획합니다.'),
    guide: L5('Nhập mức chi tiêu bình quân tháng, số tháng trong kế hoạch và dự phòng.', 'Enter monthly spend, plan duration (months), and reserve %.', '输入月均采购额、规划月数及预备金比例。', '月間支出・計画月数・予備費率を入力してください。', '월 평균 지출, 계획 기간(개월), 예비비율을 입력하세요.'),
    formula: 'Budget = MonthlySpend × Months × (1 + Reserve%/100)',
    inputs: [
      { key: 'monthly', label: L5('Chi tiêu mua sắm / tháng', 'Monthly spend', '月均采购额', '月間調達額', '월 구매액'), type: 'number', defaultValue: 95000000, min: 0, unit: U_VND },
      { key: 'months', label: L5('Số tháng lập ngân sách', 'Budget months', '预算月数', '予算月数', '예산 개월 수'), type: 'number', defaultValue: 12, min: 1, unit: U_MONTH },
      { key: 'reservePct', label: L5('Dự phòng biến động giá', 'Price buffer', '价格预备金', '価格変動予備費', '가격 예비비'), type: 'number', defaultValue: 8, min: 0, max: 50, unit: U_PCT },
    ],
    sampleValues: { monthly: 95000000, months: 12, reservePct: 8 },
    relatedIds: ['T012', 'T025', 'T030'],
    commerceLinks: [{ label: L5('Không gian thu mua doanh nghiệp', 'Buyer studio', '采购工作台', 'バイヤースタジオ', '구매 스튜디오'), path: '/buyer', kind: 'commerce' }],
    compute: (v, locale) => {
      const m = num(v, 'monthly');
      const months = num(v, 'months');
      const r = num(v, 'reservePct');
      if (m < 0 || months <= 0 || r < 0) {
        return errResult(L5('Nhập giá trị hợp lệ (số tháng > 0).', 'Enter valid values (months > 0).', '请输入有效数值（月数>0）。', '有効な値（月数0超）を入力してください。', '유효한 값(개월 수 0 초과)을 입력하세요.'));
      }
      const core = m * months;
      const reserve = (core * r) / 100;
      const total = core + reserve;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tổng ngân sách đề xuất: ${fmtMoneyVnd(total, locale)}.`,
          `Recommended budget: ${fmtMoneyVnd(total, locale)}.`,
          `建议总预算：${fmtMoneyVnd(total, locale)}。`,
          `推奨予算総額: ${fmtMoneyVnd(total, locale)}。`,
          `권장 총 예산: ${fmtMoneyVnd(total, locale)}.`
        ),
        rows: [
          { key: 'core', label: L5('Ngân sách cơ sở', 'Base budget', '基础预算', '基本予算', '기본 예산'), value: fmtMoneyVnd(core, locale), numericValue: core },
          { key: 'reserve', label: L5('Quỹ dự phòng', 'Contingency reserve', '预备金', '予備費', '예비비'), value: fmtMoneyVnd(reserve, locale), numericValue: reserve },
          { key: 'total', label: L5('Tổng ngân sách phê duyệt', 'Total approved budget', '总预算额', '承認予算合計', '총 승인 예산'), value: fmtMoneyVnd(total, locale), numericValue: total, highlight: true },
        ],
      };
    },
  },

  // ================= OFFICE (T021 - T030) =================
  {
    id: 'T021',
    slug: 'office-area-calculator',
    category: 'office',
    title: L5('Tính diện tích văn phòng', 'Office Area Calculator', '办公面积计算', 'オフィス面積計算', '사무실 면적 계산기'),
    shortDesc: L5('Ước tính diện tích thuê theo số nhân sự, phòng họp và khu tiện ích.', 'Estimate floor area from headcount, meeting rooms, and lounge.', '按员工人数、会议室与公共区测算办公面积。', '人員数・会議室・共用エリアから必要面積を算出します。', '인원수, 회의실, 공용 공간을 기준으로 면적을 계산합니다.'),
    guide: L5('Chuẩn tham khảo: 6–10 m²/người tùy mô hình làm việc và khu tiếp khách.', 'Typical planning benchmark: 6–10 sqm per seat plus shared rooms.', '参考标准：每人6–10㎡，另加会议及辅助区域。', '目安は1名あたり6〜10㎡＋会議室等です。', '기준 참고치: 1인당 6~10㎡ + 회의실 면적.'),
    formula: 'TotalArea = Headcount × m²/seat + MeetingRooms × 18 + Pantry',
    inputs: [
      { key: 'headcount', label: L5('Số nhân sự làm việc', 'Headcount', '办公人数', '人員数', '근무 인원'), type: 'number', defaultValue: 40, min: 1, unit: U_PERSON },
      { key: 'sqmPerPerson', label: L5('Định mức m² / người', 'Sqm per person', '人均面积', '1名あたり㎡', '1인당 면적'), type: 'number', defaultValue: 7.5, min: 4, max: 30, step: 0.5, unit: U_M2 },
      { key: 'meetingRooms', label: L5('Số phòng họp', 'Meeting rooms', '会议室数量', '会議室数', '회의실 수'), type: 'number', defaultValue: 3, min: 0 },
      { key: 'pantry', label: L5('Khu tiếp khách & tiện ích (m²)', 'Reception & pantry (sqm)', '接待与茶水区', '受付・ラウンジ', '리셉션·휴게실'), type: 'number', defaultValue: 25, min: 0, unit: U_M2 },
    ],
    sampleValues: { headcount: 40, sqmPerPerson: 7.5, meetingRooms: 3, pantry: 25 },
    relatedIds: ['T022', 'T024', 'T025'],
    commerceLinks: [
      { label: L5('Tìm mặt bằng văn phòng phù hợp', 'Find matching offices', '查找合适办公空间', 'オフィスを探す', '사무실 매물 찾기'), path: '/office-space', kind: 'office' },
      { label: L5('Đặt lịch khảo sát mặt bằng', 'Schedule office tour', '预约看房', '内見予約', '방문 예약'), path: '/space', kind: 'office' },
    ],
    compute: (v, locale) => {
      const hc = num(v, 'headcount');
      const per = num(v, 'sqmPerPerson');
      const mr = num(v, 'meetingRooms');
      const pantry = num(v, 'pantry');
      if (hc <= 0 || per <= 0 || mr < 0 || pantry < 0) {
        return errResult(L5('Số nhân sự và định mức m² phải lớn hơn 0.', 'Headcount and sqm/person must be > 0.', '人数与人均面积须大于0。', '人数と1名あたり面積は0超である必要があります。', '인원수와 1인당 면적은 0보다 커야 합니다.'));
      }
      const deskArea = hc * per;
      const meetingArea = mr * 18;
      const total = Math.ceil(deskArea + meetingArea + pantry);
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Diện tích đề xuất: ${fmtNum(total, locale, 0)} m² cho ${hc} nhân sự.`,
          `Suggested floor area: ${fmtNum(total, locale, 0)} sqm for ${hc} seats.`,
          `建议租用面积：${fmtNum(total, locale, 0)} ㎡（${hc} 人）。`,
          `推奨面積: ${fmtNum(total, locale, 0)} ㎡（${hc} 名）。`,
          `권장 면적: ${fmtNum(total, locale, 0)} ㎡ (${hc}명).`
        ),
        rows: [
          { key: 'desk', label: L5('Khu làm việc chính', 'Workstation area', '办公区面积', '執務エリア', '업무 공간'), value: `${fmtNum(deskArea, locale, 0)} m²`, numericValue: deskArea },
          { key: 'meeting', label: L5('Phòng họp (18 m²/phòng)', 'Meeting rooms (18 sqm each)', '会议室面积', '会議室面積', '회의실 면적'), value: `${fmtNum(meetingArea, locale, 0)} m²`, numericValue: meetingArea },
          { key: 'pantry', label: L5('Khu tiện ích', 'Reception & pantry', '公共与茶水区', '共用エリア', '공용 공간'), value: `${fmtNum(pantry, locale, 0)} m²`, numericValue: pantry },
          { key: 'total', label: L5('Tổng diện tích khuyến nghị', 'Recommended total area', '建议总面积', '推奨総面積', '권장 총 면적'), value: `${fmtNum(total, locale, 0)} m²`, numericValue: total, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T022',
    slug: 'office-rent-cost-calculator',
    category: 'office',
    title: L5('Tính chi phí thuê văn phòng', 'Office Rent Calculator', '办公租金计算', 'オフィス賃料計算', '사무실 임대료 계산기'),
    shortDesc: L5('Tính tổng chi phí thuê gồm giá thuê, phí quản lý, gửi xe và tiền cọc.', 'Calculate all-in rent, management fees, parking, and deposit.', '计算含管理费、停车费与押金的综合租赁成本。', '賃料・管理費・駐車場・保証金の総額を算出します。', '임대료, 관리비, 주차비, 보증금을 포함한 총 비용을 계산합니다.'),
    guide: L5('Tách riêng tiền đặt cọc hoàn lại với chi phí vận hành hàng tháng.', 'Separates refundable security deposit from monthly operating cost.', '区分可退还押金与月度运营支出。', '返還される保証金と月額費用を分けて表示します。', '반환되는 보증금과 월 운영비를 분리하여 표시합니다.'),
    formula: 'Monthly = Area×(Rent + ServiceFee) + Parking; Deposit = DepositMonths × MonthlyRent',
    inputs: [
      { key: 'area', label: L5('Diện tích thuê', 'Leased area', '租赁面积', '賃貸面積', '임대 면적'), type: 'number', defaultValue: 280, min: 1, unit: U_M2 },
      { key: 'rent', label: L5('Giá thuê / m² / tháng', 'Rent / sqm / mo', '月租金单价', '賃料単価/㎡', '㎡당 월 임대료'), type: 'number', defaultValue: 550000, min: 0, unit: U_VND },
      { key: 'mgmt', label: L5('Phí quản lý / m² / tháng', 'Service fee / sqm / mo', '月物业管理费', '管理費単価/㎡', '㎡당 관리비'), type: 'number', defaultValue: 110000, min: 0, unit: U_VND },
      { key: 'parking', label: L5('Phí gửi xe / tháng', 'Parking / month', '月停车费', '月額駐車場', '월 주차비'), type: 'number', defaultValue: 12000000, min: 0, unit: U_VND },
      { key: 'depMonths', label: L5('Số tháng đặt cọc', 'Deposit months', '押金月数', '保証金月数', '보증금 개월'), type: 'number', defaultValue: 3, min: 0, unit: U_MONTH },
    ],
    sampleValues: { area: 280, rent: 550000, mgmt: 110000, parking: 12000000, depMonths: 3 },
    relatedIds: ['T021', 'T023', 'T025'],
    commerceLinks: [
      { label: L5('Tìm mặt bằng & đặt lịch xem', 'Browse spaces & book visit', '浏览房源并预约看房', '物件検索・内見予約', '공간 검색 및 방문 예약'), path: '/office-space', kind: 'office' },
      { label: L5('Gửi yêu cầu thuê văn phòng', 'Submit leasing request', '提交租赁需求', '賃貸リクエスト', '임대 요청 제출'), path: '/rfq', kind: 'rfq' },
    ],
    compute: (v, locale) => {
      const area = num(v, 'area');
      const rent = num(v, 'rent');
      const mgmt = num(v, 'mgmt');
      const park = num(v, 'parking');
      const depM = num(v, 'depMonths');
      if (area <= 0 || [rent, mgmt, park, depM].some((x) => !Number.isFinite(x) || x < 0)) {
        return errResult(L5('Diện tích phải > 0 và các chi phí không âm.', 'Area must be > 0 and costs >= 0.', '面积须大于0且费用非负。', '面積は0超、各費用は0以上で入力してください。', '면적은 0 초과, 비용은 0 이상이어야 합니다.'));
      }
      const monthlyRent = area * rent;
      const monthlyAllIn = area * (rent + mgmt) + park;
      const annual = monthlyAllIn * 12;
      const deposit = monthlyRent * depM;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tổng chi phí thuê/tháng: ${fmtMoneyVnd(monthlyAllIn, locale)} · Đặt cọc hoàn lại: ${fmtMoneyVnd(deposit, locale)}.`,
          `Monthly all-in: ${fmtMoneyVnd(monthlyAllIn, locale)} · Refundable deposit: ${fmtMoneyVnd(deposit, locale)}.`,
          `月综合成本：${fmtMoneyVnd(monthlyAllIn, locale)} · 可退押金：${fmtMoneyVnd(deposit, locale)}。`,
          `月額合計: ${fmtMoneyVnd(monthlyAllIn, locale)} · 保証金: ${fmtMoneyVnd(deposit, locale)}。`,
          `월 총 비용: ${fmtMoneyVnd(monthlyAllIn, locale)} · 보증금: ${fmtMoneyVnd(deposit, locale)}.`
        ),
        rows: [
          { key: 'monthly', label: L5('Tổng chi phí hàng tháng', 'Monthly all-in cost', '月综合费用', '月額合計費用', '월 총 운영비'), value: fmtMoneyVnd(monthlyAllIn, locale), numericValue: monthlyAllIn, highlight: true },
          { key: 'annual', label: L5('Chi phí dự kiến cả năm', 'Annual operating cost', '年度总费用', '年間費用', '연간 총 비용'), value: fmtMoneyVnd(annual, locale), numericValue: annual },
          { key: 'deposit', label: L5('Tiền đặt cọc (hoàn lại)', 'Refundable deposit', '可退还押金', '保証金（返還対象）', '보증금(반환 가능)'), value: fmtMoneyVnd(deposit, locale), numericValue: deposit, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T023',
    slug: 'cost-per-employee-calculator',
    category: 'office',
    title: L5('Tính chi phí trên mỗi nhân viên', 'Cost per Employee', '人均办公成本', '社員あたりコスト計算', '직원 1인당 비용 계산기'),
    shortDesc: L5('Quy đổi tổng chi phí mặt bằng, vận hành và tiện ích về đầu người.', 'Allocate rent, utilities, and workspace services per headcount.', '将租金、水电与服务费用分摊到每位员工。', '賃料・光熱費・サービス費を1名あたりに換算します。', '임대료, 공과금, 서비스 비용을 직원 1인당으로 환산합니다.'),
    guide: L5('Nhập tổng chi phí văn phòng tháng và tổng số nhân sự.', 'Enter total monthly workspace spend and employee count.', '输入月度办公总支出与员工人数。', '月間オフィス総支出と人数を入力してください。', '월 총 사무실 비용과 직원 수를 입력하세요.'),
    formula: 'PerEmployee = TotalMonthlyCost / Headcount',
    inputs: [
      { key: 'rent', label: L5('Tiền thuê & quản lý / tháng', 'Rent & service fee', '租金与管理费', '賃料・管理費', '임대·관리비'), type: 'number', defaultValue: 184800000, min: 0, unit: U_VND },
      { key: 'utilities', label: L5('Điện, nước, internet', 'Utilities & internet', '水电网费', '光熱・通信費', '전기·수도·인터넷'), type: 'number', defaultValue: 26000000, min: 0, unit: U_VND },
      { key: 'pantry', label: L5('Vệ sinh & đồ uống VP', 'Cleaning & pantry', '保洁与茶水', '清掃・飲料費', '청소·탕비실'), type: 'number', defaultValue: 18000000, min: 0, unit: U_VND },
      { key: 'headcount', label: L5('Số nhân sự', 'Headcount', '员工人数', '人員数', '직원 수'), type: 'number', defaultValue: 40, min: 1, unit: U_PERSON },
    ],
    sampleValues: { rent: 184800000, utilities: 26000000, pantry: 18000000, headcount: 40 },
    relatedIds: ['T022', 'T027', 'T030', 'T032'],
    commerceLinks: [{ label: L5('So sánh văn phòng dịch vụ trọn gói', 'Compare serviced offices', '对比服务式办公室', 'サービスオフィス比較', '공유·서비스 오피스 비교'), path: '/office-space', kind: 'office' }],
    compute: (v, locale) => {
      const total = num(v, 'rent') + num(v, 'utilities') + num(v, 'pantry');
      const hc = num(v, 'headcount');
      if (!Number.isFinite(total) || total < 0 || !Number.isFinite(hc) || hc <= 0) {
        return errResult(L5('Số nhân sự phải lớn hơn 0.', 'Headcount must be > 0.', '员工人数必须大于0。', '人員数は0超である必要があります。', '직원 수는 0보다 커야 합니다.'));
      }
      const perPerson = total / hc;
      const perYear = perPerson * 12;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Chi phí chỗ ngồi / nhân viên: ${fmtMoneyVnd(perPerson, locale)}/tháng.`,
          `Workspace cost per employee: ${fmtMoneyVnd(perPerson, locale)}/mo.`,
          `人均办公成本：${fmtMoneyVnd(perPerson, locale)}/月。`,
          `社員1名あたりコスト: ${fmtMoneyVnd(perPerson, locale)}/月。`,
          `1인당 사무실 비용: ${fmtMoneyVnd(perPerson, locale)}/월.`
        ),
        rows: [
          { key: 'total', label: L5('Tổng chi phí văn phòng tháng', 'Monthly workspace total', '月度办公总支出', '月間オフィス総額', '월 총 비용'), value: fmtMoneyVnd(total, locale), numericValue: total },
          { key: 'perMo', label: L5('Chi phí / nhân viên / tháng', 'Cost / employee / month', '人均月成本', '1名あたり月額', '1인당 월 비용'), value: fmtMoneyVnd(perPerson, locale), numericValue: perPerson, highlight: true },
          { key: 'perYr', label: L5('Chi phí / nhân viên / năm', 'Cost / employee / year', '人均年成本', '1名あたり年額', '1인당 연 비용'), value: fmtMoneyVnd(perYear, locale), numericValue: perYear },
        ],
      };
    },
  },
  {
    id: 'T024',
    slug: 'office-equipment-list',
    category: 'office',
    title: L5('Lập danh sách thiết bị văn phòng', 'Office Equipment List', '办公设备清单', 'オフィス備品リスト', '사무실 비품 목록 생성'),
    shortDesc: L5('Tự động tạo bảng số lượng bàn, ghế, màn hình, tủ và máy in theo quy mô.', 'Generate equipment bill of quantities from headcount and rooms.', '按人数与会议室自动生成办公设备清单。', '人数と会議室数から備品数量リストを自動生成します。', '인원과 회의실 수로 비품 수량표를 자동 생성합니다.'),
    guide: L5('Kết quả có thể sao chép hoặc chuyển thẳng sang bước tìm sản phẩm và yêu cầu báo giá.', 'Copy the generated list or proceed straight to shopping/RFQ.', '可复制清单或直接前往商城选品与询价。', 'リストをコピーしてそのまま製品検索・見積依頼へ進めます。', '목록을 복사하거나 바로 상품 검색 및 견적 요청으로 이동하세요.'),
    formula: 'Qty derived from headcount + meeting rooms + reception',
    inputs: [
      { key: 'headcount', label: L5('Số chỗ ngồi nhân viên', 'Employee seats', '员工工位数', '席数', '좌석 수'), type: 'number', defaultValue: 30, min: 1, unit: U_PERSON },
      { key: 'meetingRooms', label: L5('Số phòng họp', 'Meeting rooms', '会议室数', '会議室数', '회의실 수'), type: 'number', defaultValue: 2, min: 0 },
      { key: 'printers', label: L5('Số máy in / photocopy', 'Printers / MFPs', '打印/复印机', '複合機数', '프린터/복합기'), type: 'number', defaultValue: 2, min: 0 },
    ],
    sampleValues: { headcount: 30, meetingRooms: 2, printers: 2 },
    relatedIds: ['T021', 'T025', 'T026'],
    commerceLinks: [
      { label: L5('Tìm mua nội thất & thiết bị', 'Shop office equipment', '选购办公设备', 'オフィス備品を購入', '사무용 비품 구매'), path: '/shopping', kind: 'shopping' },
      { label: L5('Gửi yêu cầu báo giá trọn gói', 'Request bundle quote', '发起整套询价', '一括見積依頼', '일괄 견적 요청'), path: '/rfq', kind: 'rfq' },
    ],
    compute: (v, locale) => {
      const hc = Math.max(1, Math.round(num(v, 'headcount')));
      const mr = Math.max(0, Math.round(num(v, 'meetingRooms')));
      const pr = Math.max(0, Math.round(num(v, 'printers')));
      const cabinets = Math.ceil(hc / 2);
      const ups = Math.ceil(hc / 4);
      const items = [
        [L5('Bàn làm việc module', 'Modular desk', '工位办公桌', 'ワークデスク', '모듈형 책상')[locale], `${hc}`],
        [L5('Ghế công thái học', 'Ergonomic chair', '人体工学椅', 'エルゴノミクスチェア', '인체공학 의자')[locale], `${hc}`],
        [L5('Hộc tủ di động / tủ cá nhân', 'Mobile pedestal / locker', '活动文件柜', '袖机・ロッカー', '이동형 서랍장')[locale], `${cabinets}`],
        [L5('Màn hình máy tính 24–27"', '24–27" monitor', '24–27英寸显示器', '24〜27型モニター', '24~27인치 모니터')[locale], `${hc}`],
        [L5('Bộ bàn ghế & màn hình phòng họp', 'Meeting room AV & table set', '会议室桌椅与显示套装', '会議室セット', '회의실 테이블·디스플레이')[locale], `${mr}`],
        [L5('Máy in / photocopy đa năng', 'Multifunction printer', '多功能一体机', '複合機', '복합기')[locale], `${pr}`],
        [L5('Bộ lưu điện UPS nhóm', 'Shared UPS units', 'UPS不间断电源', 'UPS電源装置', 'UPS 전원장치')[locale], `${ups}`],
      ];
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Đã lập danh mục ${items.length} nhóm thiết bị cho ${hc} chỗ ngồi và ${mr} phòng họp.`,
          `Generated ${items.length} equipment groups for ${hc} seats and ${mr} meeting rooms.`,
          `已为 ${hc} 个工位和 ${mr} 间会议室生成 ${items.length} 类设备清单。`,
          `${hc} 席・会議室 ${mr} 室向けの備品リスト（${items.length} 項目）を作成しました。`,
          `${hc}석 및 회의실 ${mr}실 기준 ${items.length}개 비품 목록을 생성했습니다.`
        ),
        rows: items.map(([label, qty], idx) => ({
          key: `eq-${idx}`,
          label: L5(label, label, label, label, label),
          value: qty,
          numericValue: Number(qty),
          highlight: idx < 2,
        })),
        table: {
          headers: [L5('Hạng mục thiết bị', 'Equipment item', '设备项目', '備品名', '비품 항목'), L5('Số lượng đề xuất', 'Suggested qty', '建议数量', '推奨数量', '권장 수량')],
          rows: items,
        },
      };
    },
  },
  {
    id: 'T025',
    slug: 'office-setup-budget',
    category: 'office',
    title: L5('Dự toán thiết lập văn phòng', 'Office Setup Budget', '办公装修预算', 'オフィス構築予算', '사무실 셋업 예산'),
    shortDesc: L5('Ước tính chi phí hoàn thiện nội thất, điện mạng, thiết bị và dự phòng.', 'Estimate fit-out, cabling, furniture, IT, and contingency budget.', '测算硬装、弱电、家具、IT设备与预备金。', '内装・配線・家具・IT機器・予備費を試算します。', '인테리어, 네트워크, 가구, IT 장비, 예비비를 산정합니다.'),
    guide: L5('Chọn gói tiêu chuẩn để ước tính chi phí thiết lập trọn bộ theo số chỗ ngồi.', 'Select standard tier to estimate turnkey setup cost per seat.', '选择配置档位估算人均开办成本。', 'グレードを選択して1席あたりの構築費を試算します。', '등급을 선택해 좌석당 구축 비용을 산정합니다.'),
    formula: 'Total = Seats × TierCostPerSeat + Area × FitoutRate + Reserve%',
    inputs: [
      { key: 'seats', label: L5('Số chỗ ngồi', 'Seats', '工位数', '席数', '좌석 수'), type: 'number', defaultValue: 35, min: 1, unit: U_PERSON },
      { key: 'area', label: L5('Diện tích sàn', 'Floor area', '面积', '面積', '면적'), type: 'number', defaultValue: 260, min: 1, unit: U_M2 },
      {
        key: 'tier',
        label: L5('Phân khúc hoàn thiện', 'Fit-out tier', '装修档次', '仕上げグレード', '시공 등급'),
        type: 'select',
        defaultValue: 'standard',
        options: [
          { value: 'economy', label: L5('Tiết kiệm', 'Economy', '经济型', 'スタンダード軽量', '실속형') },
          { value: 'standard', label: L5('Tiêu chuẩn doanh nghiệp', 'Standard', '标准型', '標準', '표준형') },
          { value: 'premium', label: L5('Cao cấp', 'Premium', '高端型', 'プレミアム', '프리미엄') },
        ],
      },
      { key: 'reservePct', label: L5('Dự phòng phát sinh', 'Contingency', '预备金', '予備費', '예비비'), type: 'number', defaultValue: 10, min: 0, max: 40, unit: U_PCT },
    ],
    sampleValues: { seats: 35, area: 260, tier: 'standard', reservePct: 10 },
    relatedIds: ['T021', 'T024', 'T022'],
    commerceLinks: [
      { label: L5('Mở gói thiết lập văn phòng', 'Open office setup hub', '打开办公开办方案', 'セットアップパックを見る', '셋업 패키지 보기'), path: '/setup', kind: 'office' },
      { label: L5('Tìm nhà cung cấp thiết bị', 'Find suppliers', '查找供应商', '仕入先を探す', '공급업체 찾기'), path: '/shopping', kind: 'shopping' },
    ],
    compute: (v, locale) => {
      const seats = num(v, 'seats');
      const area = num(v, 'area');
      const tier = str(v, 'tier', 'standard');
      const reservePct = num(v, 'reservePct');
      if (seats <= 0 || area <= 0 || reservePct < 0) {
        return errResult(L5('Số chỗ ngồi và diện tích phải lớn hơn 0.', 'Seats and area must be > 0.', '工位与面积须大于0。', '席数と面積は0超である必要があります。', '좌석 수와 면적은 0보다 커야 합니다.'));
      }
      const seatRate = tier === 'economy' ? 7500000 : tier === 'premium' ? 16000000 : 10500000;
      const fitoutRate = tier === 'economy' ? 2800000 : tier === 'premium' ? 6800000 : 4200000;
      const furnIt = seats * seatRate;
      const fitout = area * fitoutRate;
      const reserve = ((furnIt + fitout) * reservePct) / 100;
      const total = furnIt + fitout + reserve;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tổng dự toán thiết lập văn phòng: ${fmtMoneyVnd(total, locale)}.`,
          `Total office setup estimate: ${fmtMoneyVnd(total, locale)}.`,
          `办公室开办总预算：${fmtMoneyVnd(total, locale)}。`,
          `オフィス構築総予算目安: ${fmtMoneyVnd(total, locale)}。`,
          `사무실 셋업 총 예상 비용: ${fmtMoneyVnd(total, locale)}.`
        ),
        rows: [
          { key: 'furn', label: L5('Nội thất & thiết bị IT', 'Furniture & IT', '家具与IT设备', '家具・IT機器', '가구 및 IT 장비'), value: fmtMoneyVnd(furnIt, locale), numericValue: furnIt },
          { key: 'fitout', label: L5('Thi công điện mạng & hoàn thiện', 'MEP & fit-out', '装修与机电', '内装・配線工事', '인테리어·전기공사'), value: fmtMoneyVnd(fitout, locale), numericValue: fitout },
          { key: 'reserve', label: L5('Dự phòng phát sinh', 'Contingency', '预备金', '予備費', '예비비'), value: fmtMoneyVnd(reserve, locale), numericValue: reserve },
          { key: 'total', label: L5('Tổng dự toán thiết lập', 'Total setup budget', '总开办预算', '構築総予算', '총 셋업 예산'), value: fmtMoneyVnd(total, locale), numericValue: total, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T026',
    slug: 'rent-vs-buy-equipment',
    category: 'office',
    title: L5('So sánh thuê và mua thiết bị', 'Rent vs Buy Equipment', '设备租买对比', '機器レンタル対購入比較', '장비 렌탈 vs 구매 비교'),
    shortDesc: L5('Tìm điểm hòa vốn thời gian giữa mua đứt và thuê hàng tháng.', 'Find break-even months comparing upfront purchase vs monthly lease.', '对比买断与月租的资金成本与回收月数。', '一括購入と月額レンタルの損益分岐月数を比較します。', '일시불 구매와 월 렌탈의 손익분기 개월 수를 비교합니다.'),
    guide: L5('Nhập giá mua mới, chi phí bảo trì năm (nếu mua), giá thuê tháng và kỳ hạn dự kiến.', 'Enter purchase price, annual maintenance, monthly lease, and horizon.', '输入购买价、年维保费、月租金与使用期限。', '購入価格・年間保守費・月額レンタル料・検討期間を入力してください。', '구매가, 연 유지비, 월 렌탈료, 검토 기간을 입력하세요.'),
    formula: 'BuyTotal = Price + (Maint/12 × Months); RentTotal = Lease × Months',
    inputs: [
      { key: 'buyPrice', label: L5('Giá mua thiết bị mới', 'Purchase price', '新购价格', '購入価格', '구매 가격'), type: 'number', defaultValue: 48000000, min: 0, unit: U_VND },
      { key: 'annualMaint', label: L5('Bảo trì / năm (khi mua)', 'Annual maintenance', '年维保费', '年間保守費', '연 유지보수비'), type: 'number', defaultValue: 4800000, min: 0, unit: U_VND },
      { key: 'rentMonthly', label: L5('Giá thuê trọn gói / tháng', 'Monthly rental fee', '月租金', '月額レンタル料', '월 렌탈료'), type: 'number', defaultValue: 2100000, min: 1, unit: U_VND },
      { key: 'months', label: L5('Thời gian sử dụng dự kiến', 'Horizon', '预计使用期', '使用予定期間', '사용 예정 기간'), type: 'number', defaultValue: 24, min: 1, unit: U_MONTH },
    ],
    sampleValues: { buyPrice: 48000000, annualMaint: 4800000, rentMonthly: 2100000, months: 24 },
    relatedIds: ['T024', 'T025', 'T029'],
    commerceLinks: [{ label: L5('Xem danh mục thuê thiết bị', 'Browse equipment rentals', '查看设备租赁', '機器レンタルを見る', '장비 렌탈 보기'), path: '/rental', kind: 'office' }],
    compute: (v, locale) => {
      const buy = num(v, 'buyPrice');
      const maint = num(v, 'annualMaint');
      const rent = num(v, 'rentMonthly');
      const months = num(v, 'months');
      if (buy < 0 || maint < 0 || rent <= 0 || months <= 0) {
        return errResult(L5('Giá thuê và kỳ hạn phải lớn hơn 0.', 'Monthly rent and horizon must be > 0.', '月租金与期限须大于0。', '月額と期間は0超である必要があります。', '월 렌탈료와 기간은 0보다 커야 합니다.'));
      }
      const buyTotal = buy + (maint / 12) * months;
      const rentTotal = rent * months;
      const netRateDiff = rent - maint / 12;
      const breakEven = netRateDiff > 0 ? buy / netRateDiff : 0;
      const adviseRent = rentTotal < buyTotal;
      return {
        valid: true,
        errors: [],
        summary: adviseRent
          ? L5(`Thuê tiết kiệm hơn ${fmtMoneyVnd(buyTotal - rentTotal, locale)} trong ${months} tháng.`, `Renting saves ${fmtMoneyVnd(buyTotal - rentTotal, locale)} over ${months} months.`, `${months} 个月内租赁节省 ${fmtMoneyVnd(buyTotal - rentTotal, locale)}。`, `${months} か月間はレンタルが ${fmtMoneyVnd(buyTotal - rentTotal, locale)} 有利。`, `${months}개월 기준 렌탈이 ${fmtMoneyVnd(buyTotal - rentTotal, locale)} 절감됩니다.`)
          : L5(`Mua đứt tiết kiệm hơn ${fmtMoneyVnd(rentTotal - buyTotal, locale)} trong ${months} tháng.`, `Buying saves ${fmtMoneyVnd(rentTotal - buyTotal, locale)} over ${months} months.`, `${months} 个月内买断节省 ${fmtMoneyVnd(rentTotal - buyTotal, locale)}。`, `${months} か月間は購入が ${fmtMoneyVnd(rentTotal - buyTotal, locale)} 有利。`, `${months}개월 기준 구매가 ${fmtMoneyVnd(rentTotal - buyTotal, locale)} 절감됩니다.`),
        rows: [
          { key: 'buy', label: L5('Tổng chi phí mua & bảo trì', 'Total buy + maintenance', '购置与维保总额', '購入・保守合計', '구매·유지 총액'), value: fmtMoneyVnd(buyTotal, locale), numericValue: buyTotal, highlight: !adviseRent },
          { key: 'rent', label: L5('Tổng chi phí thuê', 'Total rental cost', '租赁总额', 'レンタル合計', '렌탈 총액'), value: fmtMoneyVnd(rentTotal, locale), numericValue: rentTotal, highlight: adviseRent },
          { key: 'be', label: L5('Điểm hòa vốn mua vs thuê', 'Break-even months', '租买平衡月数', '損益分岐月数', '손익분기 개월'), value: breakEven > 0 ? `${fmtNum(breakEven, locale, 1)} ${U_MONTH[locale]}` : '—', numericValue: breakEven },
        ],
      };
    },
  },
  {
    id: 'T027',
    slug: 'electricity-cost-calculator',
    category: 'office',
    title: L5('Tính chi phí điện', 'Electricity Cost Calculator', '电费估算', '電気代試算', '전기요금 계산기'),
    shortDesc: L5('Ước tính tiền điện hàng tháng từ công suất thiết bị và đơn giá kWh.', 'Estimate monthly power cost from wattage, hours, and unit tariff.', '根据设备功率、运行时长与电价估算月电费。', '消費電力・稼働時間・単価から月額電気代を算出します。', '소비전력, 사용 시간, 단가로 월 전기요금을 계산합니다.'),
    guide: L5('Nhập đơn giá điện áp dụng tại tòa nhà hoặc biểu giá doanh nghiệp.', 'Enter the unit tariff applied by your building or utility.', '输入所在楼宇或商用实际电价。', '入居ビルまたは契約事業者の単価を入力してください。', '입주 건물 또는 계약 전력 단가를 입력하세요.'),
    formula: 'kWh/month = (Watts × Units × Hours/day × Days) / 1000',
    inputs: [
      { key: 'watts', label: L5('Công suất trung bình / thiết bị (W)', 'Avg wattage / unit (W)', '单台功率 (W)', '消費電力 (W)', '평균 소비전력 (W)'), type: 'number', defaultValue: 1800, min: 0 },
      { key: 'units', label: L5('Số lượng thiết bị', 'Number of units', '设备台数', '台数', '장비 수'), type: 'number', defaultValue: 6, min: 1 },
      { key: 'hours', label: L5('Giờ sử dụng / ngày', 'Hours / day', '日均运行小时', '1日稼働時間', '일 사용 시간'), type: 'number', defaultValue: 9, min: 0, max: 24 },
      { key: 'days', label: L5('Số ngày làm việc / tháng', 'Days / month', '月运行天数', '月間稼働日数', '월 사용 일수'), type: 'number', defaultValue: 22, min: 1, max: 31 },
      { key: 'rate', label: L5('Đơn giá tham khảo / kWh', 'Tariff per kWh', '参考电价 / kWh', '参考単価 / kWh', '참고 단가 / kWh'), type: 'number', defaultValue: 3500, min: 0, unit: U_VND },
    ],
    sampleValues: { watts: 1800, units: 6, hours: 9, days: 22, rate: 3500 },
    relatedIds: ['T028', 'T023', 'T029'],
    commerceLinks: [{ label: L5('Giải pháp điện mặt trời & tiết kiệm năng lượng', 'Energy & solar solutions', '能源与光伏方案', '省エネ・太陽光', '에너지·태양광 솔루션'), path: '/services', kind: 'services' }],
    disclaimer: DISCLAIMER_UTILITY,
    compute: (v, locale) => {
      const kwh = (num(v, 'watts') * num(v, 'units') * num(v, 'hours') * num(v, 'days')) / 1000;
      const cost = kwh * num(v, 'rate');
      if (!Number.isFinite(kwh) || kwh < 0 || !Number.isFinite(cost) || cost < 0) {
        return errResult(L5('Vui lòng nhập số không âm hợp lệ.', 'Please enter valid non-negative numbers.', '请输入有效的非负数值。', '0以上の有効な数値を入力してください。', '0 이상의 유효한 숫자를 입력하세요.'));
      }
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Sản lượng tiêu thụ: ${fmtNum(kwh, locale, 1)} kWh/tháng · Chi phí: ${fmtMoneyVnd(cost, locale)}.`,
          `Monthly usage: ${fmtNum(kwh, locale, 1)} kWh · Est. cost: ${fmtMoneyVnd(cost, locale)}.`,
          `月用电量：${fmtNum(kwh, locale, 1)} kWh · 预计电费：${fmtMoneyVnd(cost, locale)}。`,
          `月間消費電力量: ${fmtNum(kwh, locale, 1)} kWh · 試算額: ${fmtMoneyVnd(cost, locale)}。`,
          `월 사용량: ${fmtNum(kwh, locale, 1)} kWh · 예상 요금: ${fmtMoneyVnd(cost, locale)}.`
        ),
        rows: [
          { key: 'kwh', label: L5('Điện năng tiêu thụ / tháng', 'Monthly kWh', '月耗电量', '月間電力量', '월 전력 사용량'), value: `${fmtNum(kwh, locale, 1)} kWh`, numericValue: kwh },
          { key: 'cost', label: L5('Chi phí điện ước tính / tháng', 'Est. monthly cost', '预计月电费', '月額電気代目安', '예상 월 전기요금'), value: fmtMoneyVnd(cost, locale), numericValue: cost, highlight: true },
          { key: 'year', label: L5('Dự kiến cả năm', 'Annualized cost', '年度预计电费', '年間試算額', '연간 예상 요금'), value: fmtMoneyVnd(cost * 12, locale), numericValue: cost * 12 },
        ],
        disclaimer: DISCLAIMER_UTILITY,
      };
    },
  },
  {
    id: 'T028',
    slug: 'water-cost-calculator',
    category: 'office',
    title: L5('Tính chi phí nước', 'Water Cost Calculator', '水费估算', '水道代試算', '수도요금 계산기'),
    shortDesc: L5('Dự trù chi phí nước sinh hoạt và vận hành văn phòng hàng tháng.', 'Estimate monthly water consumption and utility cost.', '估算办公月度用水量与费用。', '月間水道使用量と料金を試算します。', '월간 수도 사용량과 요금을 계산합니다.'),
    guide: L5('Nhập lưu lượng tiêu thụ trung bình (m³/tháng) hoặc ước tính theo nhân sự.', 'Enter expected monthly volume (m³) and unit tariff.', '输入预计月用水量（立方米）与水价。', '月間使用量（㎥）と単価を入力してください。', '월 사용량(㎥)과 단가를 입력하세요.'),
    formula: 'MonthlyCost = (Headcount × LitersPerDay × Days / 1000) × TariffPerM3',
    inputs: [
      { key: 'headcount', label: L5('Số nhân sự', 'Headcount', '人数', '人数', '인원수'), type: 'number', defaultValue: 40, min: 1, unit: U_PERSON },
      { key: 'litersDay', label: L5('Định mức lít / người / ngày', 'Liters / person / day', '人均日耗(升)', '1人1日使用量(L)', '1인 일 사용량(L)'), type: 'number', defaultValue: 35, min: 0 },
      { key: 'days', label: L5('Số ngày làm việc / tháng', 'Workdays / month', '月工作天数', '月間稼働日', '월 근무일'), type: 'number', defaultValue: 22, min: 1, max: 31 },
      { key: 'rate', label: L5('Đơn giá nước / m³', 'Tariff per m³', '参考水价 / m³', '参考単価 / ㎥', '참고 단가 / ㎥'), type: 'number', defaultValue: 22000, min: 0, unit: U_VND },
    ],
    sampleValues: { headcount: 40, litersDay: 35, days: 22, rate: 22000 },
    relatedIds: ['T027', 'T023', 'T030'],
    commerceLinks: [{ label: L5('Dịch vụ vận hành tòa nhà', 'Facility management services', '物业与保洁服务', 'ビル管理サービス', '시설 관리 서비스'), path: '/services', kind: 'services' }],
    disclaimer: DISCLAIMER_UTILITY,
    compute: (v, locale) => {
      const m3 = (num(v, 'headcount') * num(v, 'litersDay') * num(v, 'days')) / 1000;
      const cost = m3 * num(v, 'rate');
      if (!Number.isFinite(m3) || m3 < 0 || !Number.isFinite(cost) || cost < 0) {
        return errResult(L5('Dữ liệu đầu vào phải là số không âm.', 'Inputs must be non-negative numbers.', '输入须为非负数字。', '0以上の数値を入力してください。', '0 이상의 숫자를 입력하세요.'));
      }
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Lưu lượng ước tính: ${fmtNum(m3, locale, 1)} m³/tháng · Tiền nước: ${fmtMoneyVnd(cost, locale)}.`,
          `Est. volume: ${fmtNum(m3, locale, 1)} m³/mo · Cost: ${fmtMoneyVnd(cost, locale)}.`,
          `预计用水：${fmtNum(m3, locale, 1)} 立方米/月 · 水费：${fmtMoneyVnd(cost, locale)}。`,
          `月間水量: ${fmtNum(m3, locale, 1)} ㎥ · 試算額: ${fmtMoneyVnd(cost, locale)}。`,
          `예상 사용량: ${fmtNum(m3, locale, 1)} ㎥/월 · 요금: ${fmtMoneyVnd(cost, locale)}.`
        ),
        rows: [
          { key: 'm3', label: L5('Lượng nước sử dụng / tháng', 'Monthly volume', '月用水量', '月間使用量', '월 사용량'), value: `${fmtNum(m3, locale, 1)} m³`, numericValue: m3 },
          { key: 'cost', label: L5('Chi phí nước ước tính', 'Est. monthly cost', '预计月水费', '月額水道代目安', '예상 월 수도요금'), value: fmtMoneyVnd(cost, locale), numericValue: cost, highlight: true },
        ],
        disclaimer: DISCLAIMER_UTILITY,
      };
    },
  },
  {
    id: 'T029',
    slug: 'equipment-depreciation',
    category: 'office',
    title: L5('Tính khấu hao thiết bị', 'Equipment Depreciation', '设备折旧计算', '減価償却計算', '장비 감가상각 계산기'),
    shortDesc: L5('Tính mức trích khấu hao đường thẳng hàng tháng và hàng năm.', 'Calculate straight-line monthly and annual asset depreciation.', '按直线法计算月度与年度折旧额。', '定額法で月次・年次の減価償却費を算出します。', '정액법으로 월별·연별 감가상각비를 계산합니다.'),
    guide: L5('Nhập nguyên giá tài sản, giá trị thanh lý dự kiến và thời gian sử dụng hữu ích.', 'Enter asset cost, salvage value, and useful life in years.', '输入资产原值、预计残值与使用年限。', '取得価額・残存価額・耐用年数を入力してください。', '취득원가, 잔존가치, 내용연수를 입력하세요.'),
    formula: 'AnnualDep = (Cost - Salvage) / Years',
    inputs: [
      { key: 'cost', label: L5('Nguyên giá thiết bị', 'Asset cost', '资产原值', '取得価額', '취득원가'), type: 'number', defaultValue: 120000000, min: 0, unit: U_VND },
      { key: 'salvage', label: L5('Giá trị thanh lý ước tính', 'Salvage value', '预计残值', '残存価額', '잔존가치'), type: 'number', defaultValue: 12000000, min: 0, unit: U_VND },
      { key: 'years', label: L5('Thời gian sử dụng hữu ích', 'Useful life', '折旧年限', '耐用年数', '내용연수'), type: 'number', defaultValue: 4, min: 1, unit: U_YEAR },
    ],
    sampleValues: { cost: 120000000, salvage: 12000000, years: 4 },
    relatedIds: ['T026', 'T025', 'T002'],
    commerceLinks: [{ label: L5('Thanh lý tài sản cũ', 'Clearance marketplace', '资产清仓', 'クリアランス', '중고·재고 정리'), path: '/clearance', kind: 'shopping' }],
    disclaimer: DISCLAIMER_TAX,
    compute: (v, locale) => {
      const cost = num(v, 'cost');
      const salv = num(v, 'salvage');
      const yrs = num(v, 'years');
      if (cost < salv || salv < 0 || yrs <= 0) {
        return errResult(L5('Nguyên giá phải >= giá trị thanh lý và số năm > 0.', 'Cost must be >= salvage and years > 0.', '原值须≥残值且年限大于0。', '取得価額≧残存価額、耐用年数は0超にしてください。', '취득원가는 잔존가치 이상, 연수는 0 초과여야 합니다.'));
      }
      const annual = (cost - salv) / yrs;
      const monthly = annual / 12;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Khấu hao hàng tháng: ${fmtMoneyVnd(monthly, locale)} (${fmtMoneyVnd(annual, locale)}/năm).`,
          `Monthly depreciation: ${fmtMoneyVnd(monthly, locale)} (${fmtMoneyVnd(annual, locale)}/yr).`,
          `月折旧额：${fmtMoneyVnd(monthly, locale)}（年折旧：${fmtMoneyVnd(annual, locale)}）。`,
          `月次償却費: ${fmtMoneyVnd(monthly, locale)}（年額 ${fmtMoneyVnd(annual, locale)}）。`,
          `월 감가상각비: ${fmtMoneyVnd(monthly, locale)} (연간 ${fmtMoneyVnd(annual, locale)}).`
        ),
        rows: [
          { key: 'base', label: L5('Giá trị phải khấu hao', 'Depreciable base', '应折旧总额', '償却対象額', '상각 대상액'), value: fmtMoneyVnd(cost - salv, locale), numericValue: cost - salv },
          { key: 'annual', label: L5('Khấu hao mỗi năm', 'Annual depreciation', '年折旧额', '年次償却費', '연간 상각비'), value: fmtMoneyVnd(annual, locale), numericValue: annual, highlight: true },
          { key: 'monthly', label: L5('Khấu hao mỗi tháng', 'Monthly depreciation', '月折旧额', '月次償却費', '월간 상각비'), value: fmtMoneyVnd(monthly, locale), numericValue: monthly, highlight: true },
        ],
        disclaimer: DISCLAIMER_TAX,
      };
    },
  },
  {
    id: 'T030',
    slug: 'office-beverage-budget',
    category: 'office',
    title: L5('Tính ngân sách đồ uống văn phòng', 'Office Beverage Budget', '办公茶水预算', 'オフィス飲料予算', '사무실 음료 예산'),
    shortDesc: L5('Tính chi phí cà phê, trà, nước uống và snack định kỳ theo nhân sự.', 'Budget recurring coffee, tea, water, and snacks by headcount.', '按人数测算咖啡、茶饮与饮水周期支出。', '人員数からコーヒー・飲料の定期予算を算出します。', '인원 기준 커피·차·생수 정기 예산을 계산합니다.'),
    guide: L5('Kết quả kết nối trực tiếp tới gói cung ứng định kỳ hàng tháng trên BIZBOX.', 'Links directly to recurring monthly supply packages.', '结果可直接跳转周期补货套餐。', 'そのまま定期供給パッケージへ連携できます。', '결과에서 바로 정기 공급 패키지로 연결할 수 있습니다.'),
    formula: 'Monthly = Headcount × CupsPerDay × CostPerCup × Workdays + Snack',
    inputs: [
      { key: 'headcount', label: L5('Số nhân sự', 'Headcount', '人数', '人数', '인원수'), type: 'number', defaultValue: 40, min: 1, unit: U_PERSON },
      { key: 'cupsPerDay', label: L5('Số ly TB / người / ngày', 'Cups / person / day', '人均日杯数', '1人1日杯数', '1인 일 잔 수'), type: 'number', defaultValue: 1.5, min: 0, step: 0.5 },
      { key: 'costPerCup', label: L5('Chi phí TB / ly', 'Avg cost / cup', '平均单杯成本', '1杯あたり単価', '잔당 단가'), type: 'number', defaultValue: 9000, min: 0, unit: U_VND },
      { key: 'days', label: L5('Số ngày làm việc / tháng', 'Workdays / month', '月工作天数', '月間稼働日', '월 근무일'), type: 'number', defaultValue: 22, min: 1, max: 31 },
      { key: 'waterSnack', label: L5('Nước bình & bánh nhẹ / tháng', 'Water & snacks / mo', '饮水与零食月费', '水・軽食月額', '생수·간식 월액'), type: 'number', defaultValue: 3500000, min: 0, unit: U_VND },
    ],
    sampleValues: { headcount: 40, cupsPerDay: 1.5, costPerCup: 9000, days: 22, waterSnack: 3500000 },
    relatedIds: ['T017', 'T020', 'T023'],
    commerceLinks: [
      { label: L5('Chọn gói cung ứng đồ uống định kỳ', 'Browse recurring supply', '选择周期茶水供应', '定期供給を選ぶ', '정기 공급 패키지 선택'), path: '/supply', kind: 'supply' },
      { label: L5('Tìm nhà cung cấp đồ uống', 'Find beverage suppliers', '查找饮品供应商', '飲料サプライヤー検索', '음료 공급업체 찾기'), path: '/shopping', kind: 'shopping' },
    ],
    compute: (v, locale) => {
      const hc = num(v, 'headcount');
      const cups = num(v, 'cupsPerDay') * hc * num(v, 'days');
      const drinkCost = cups * num(v, 'costPerCup');
      const waterSnack = num(v, 'waterSnack');
      const total = drinkCost + waterSnack;
      if (hc <= 0 || !Number.isFinite(total) || total < 0) {
        return errResult(L5('Số nhân sự phải > 0 và chi phí không âm.', 'Headcount must be > 0 and costs >= 0.', '人数须大于0且费用非负。', '人数は0超、費用は0以上で入力してください。', '인원은 0 초과, 비용은 0 이상이어야 합니다.'));
      }
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Ngân sách đồ uống ước tính: ${fmtMoneyVnd(total, locale)}/tháng (${fmtMoneyVnd(total / hc, locale)}/người).`,
          `Est. beverage budget: ${fmtMoneyVnd(total, locale)}/mo (${fmtMoneyVnd(total / hc, locale)}/person).`,
          `预计月饮品预算：${fmtMoneyVnd(total, locale)}（人均 ${fmtMoneyVnd(total / hc, locale)}）。`,
          `月額飲料予算目安: ${fmtMoneyVnd(total, locale)}（1名あたり ${fmtMoneyVnd(total / hc, locale)}）。`,
          `예상 월 음료 예산: ${fmtMoneyVnd(total, locale)} (1인당 ${fmtMoneyVnd(total / hc, locale)}).`
        ),
        rows: [
          { key: 'cups', label: L5('Tổng số ly / tháng', 'Total cups / month', '月消耗杯数', '月間杯数', '월 총 잔 수'), value: fmtNum(cups, locale, 0), numericValue: cups },
          { key: 'total', label: L5('Tổng ngân sách tháng', 'Monthly total', '月总预算', '月額合計', '월 총 예산'), value: fmtMoneyVnd(total, locale), numericValue: total, highlight: true },
          { key: 'per', label: L5('Bình quân / nhân sự / tháng', 'Per employee / month', '人均月费', '1名あたり月額', '1인당 월액'), value: fmtMoneyVnd(total / hc, locale), numericValue: total / hc },
        ],
      };
    },
  },
];

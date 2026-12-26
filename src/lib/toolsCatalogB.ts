import {
  L5,
  errResult,
  fmtMoneyVnd,
  fmtNum,
  fmtPct,
  num,
  str,
  type ToolDefinition,
} from './toolsTypes.js';

const U_VND = L5('VND', 'VND', '越南盾', 'VND', 'VND');
const U_PCT = L5('%', '%', '%', '%', '%');
const U_PERSON = L5('người', 'people', '人', '名', '명');

const DISCLAIMER_HR = L5(
  'Tỷ lệ bảo hiểm và thuế là tham số tham khảo có thể chỉnh sửa; cần đối chiếu luật lao động & thuế TNCN hiện hành trước khi chốt bảng lương.',
  'Insurance and tax percentages are editable reference inputs; verify statutory labor and income tax rules before running payroll.',
  '社保与税率均为可编辑参考参数，正式发薪前请核对现行劳动与个税法规。',
  '社会保険料率・税率は編集可能な参考値です。給与確定前に現行法令をご確認ください。',
  '보험료율 및 세율은 수정 가능한 참고 값입니다. 실제 급여 처리 전 현행 노동·세법을 확인하세요.'
);

const DISCLAIMER_FX = L5(
  'Tỷ giá hiển thị do người dùng tự nhập hoặc mang tính minh họa (chế độ trải nghiệm), không phải tỷ giá giao dịch thời gian thực.',
  'Exchange rates are user-entered or illustrative demo values only — not live market FX rates.',
  '汇率由用户自行输入或仅为演示参考值，并非实时市场汇率。',
  '為替レートはユーザー入力またはデモ参考値であり、リアルタイム相場ではありません。',
  '환율은 사용자 입력 또는 체험용 참고 값이며 실시간 시장 환율이 아닙니다.'
);

const INCOTERMS_2020: Record<string, { vi: string; en: string; zh: string; ja: string; ko: string; seller: string; risk: string }> = {
  EXW: {
    vi: 'Giao tại xưởng: người bán chuẩn bị hàng tại kho; người mua lo toàn bộ vận tải, xuất nhập khẩu và bảo hiểm.',
    en: 'Ex Works: seller makes goods available at premises; buyer handles all transport, export/import clearance, and risk.',
    zh: '工厂交货：卖方在仓库备货，买方承担全部运输、进出口清关及风险。',
    ja: '工場渡：売主は自社構内で引渡し、輸送・通関・危険負担はすべて買主。',
    ko: '공장인도: 매도인은 사업장에서 인도하며 운송·통관·위험은 전액 매수인 부담.',
    seller: 'Min (Factory)',
    risk: 'At seller premises',
  },
  FCA: {
    vi: 'Giao cho người chuyên chở: người bán thông quan xuất khẩu và giao cho hãng vận chuyển do người mua chỉ định.',
    en: 'Free Carrier: seller clears export and hands goods to the buyer-nominated carrier.',
    zh: '货交承运人：卖方负责出口清关并将货物交给买方指定承运人。',
    ja: '運送人渡：売主が輸出通関後、買主指定の運送人に引き渡します。',
    ko: '운송인인도: 매도인이 수출통관 후 매수인 지정 운송인에게 인도.',
    seller: 'Export clearance + local leg',
    risk: 'At named carrier handover',
  },
  FOB: {
    vi: 'Giao lên tàu: chỉ dùng đường biển/thủy nội địa; rủi ro chuyển sang người mua khi hàng xếp lên tàu tại cảng đi.',
    en: 'Free On Board (sea/inland waterway): risk transfers once goods are loaded on board at port of shipment.',
    zh: '船上交货（海运/内河）：货物在装运港装上船后风险转移给买方。',
    ja: '本船渡（海上輸送）：積地港で本船積込み完了時に危険が買主へ移転。',
    ko: '본선인도(해상): 선적항 본선 적재 완료 시 위험이 매수인에게 이전.',
    seller: 'Export + loading on vessel',
    risk: 'On board vessel',
  },
  CIF: {
    vi: 'Tiền hàng, bảo hiểm và cước tàu (đường biển): người bán trả cước và bảo hiểm tối thiểu tới cảng đến; rủi ro chuyển tại cảng đi.',
    en: 'Cost, Insurance & Freight (sea): seller pays freight & minimum insurance to destination; risk passes on board at origin.',
    zh: '成本加保险费和运费（海运）：卖方承担至目的港运费及最低保险，风险于装运港转移。',
    ja: '運賃保険料込（海上）：仕向港までの運賃・保険は売主負担、危険は積地港で移転。',
    ko: '운임보험료포함(해상): 목적항까지 운임·보험은 매도인 부담, 위험은 선적항에서 이전.',
    seller: 'Export + freight + min insurance',
    risk: 'On board at origin port',
  },
  DAP: {
    vi: 'Giao tại nơi đến: người bán chịu cước và rủi ro tới địa điểm chỉ định (chưa dỡ hàng); người mua làm thủ tục nhập khẩu.',
    en: 'Delivered at Place: seller bears cost and risk to named destination (unloaded by buyer); buyer clears import.',
    zh: '目的地交货：卖方承担运抵指定地风险及费用（不含卸货），买方负责进口清关。',
    ja: '仕向地持込渡：指定地到着まで売主負担（荷降ろし・輸入通関は買主）。',
    ko: '도착장소인도: 지정장소 도착까지 매도인 부담(하역·수입통관은 매수인).',
    seller: 'Export + main transit',
    risk: 'Ready for unloading at destination',
  },
  DDP: {
    vi: 'Giao đã nộp thuế: nghĩa vụ cao nhất của người bán — lo vận chuyển, thông quan nhập khẩu và nộp thuế tại nước đến.',
    en: 'Delivered Duty Paid: maximum seller obligation including transport, import clearance, and import duties.',
    zh: '完税后交货：卖方责任最大，包含运输、进口清关及关税。',
    ja: '関税込持込渡：輸送・輸入通関・関税納付まで売主が負担。',
    ko: '관세지급인도: 운송·수입통관·관세 납부까지 매도인 최대 의무 부담.',
    seller: 'Max (door-to-door + duty)',
    risk: 'At buyer named place',
  },
};

const B2B_PHRASES: Record<string, { vi: string; en: string; zh: string; ja: string; ko: string }> = {
  rfq_intro: {
    vi: 'Kính gửi Quý công ty, chúng tôi muốn yêu cầu báo giá cho đơn hàng doanh nghiệp với thông tin dưới đây.',
    en: 'Dear Team, we would like to request a commercial quotation for our business order with the details below.',
    zh: '您好，我方现就以下企业采购需求向贵司发起商业询价。',
    ja: '拝啓 貴社におかれましてはますますご清栄のこととお慶び申し上げます。下記の法人発注についてお見積りをお願いいたします。',
    ko: '귀사의 무궁한 발전을 기원합니다. 아래와 같이 기업 구매 건에 대한 견적을 요청드립니다.',
  },
  moq_inquiry: {
    vi: 'Vui lòng cung cấp số lượng đặt hàng tối thiểu, bảng giá theo bậc và thời gian giao hàng dự kiến.',
    en: 'Please share your MOQ, tiered volume pricing, and estimated production lead time.',
    zh: '请提供最小起订量（MOQ）、阶梯报价及预计交货周期。',
    ja: '最小発注数量（MOQ）、数量別単価表、および予定納期をご教示ください。',
    ko: '최소 주문 수량(MOQ), 수량별 단가표 및 예상 납기를 회신해 주시기 바랍니다.',
  },
  sample_request: {
    vi: 'Chúng tôi mong muốn đặt mẫu thử kiểm tra chất lượng trước khi ký hợp đồng số lượng lớn.',
    en: 'We would like to order evaluation samples to verify quality prior to placing a bulk contract.',
    zh: '在签订批量合同前，我方希望先采购样品进行质量检验。',
    ja: '量産契約に先立ち、品質確認用サンプルの手配を希望いたします。',
    ko: '대량 계약 체결 전 품질 검증을 위해 샘플을 먼저 요청하고자 합니다.',
  },
  partnership: {
    vi: 'Chúng tôi trân trọng đề xuất cơ hội hợp tác phân phối và cung ứng dài hạn tại thị trường mục tiêu.',
    en: 'We are pleased to propose a long-term distribution and supply partnership in the target market.',
    zh: '我方诚挚提议在目标市场建立长期分销与供应合作关系。',
    ja: '対象市場における長期的な販売代理・供給パートナーシップをご提案申し上げます。',
    ko: '대상 시장에서의 장기 유통 및 공급 파트너십을 정중히 제안드립니다.',
  },
  payment_terms: {
    vi: 'Vui lòng nêu rõ điều khoản thanh toán, chính sách bảo hành và điều kiện giao hàng quốc tế áp dụng.',
    en: 'Please clarify your payment terms, warranty policy, and applicable Incoterms.',
    zh: '请说明付款条件、质保政策以及适用的国际贸易术语。',
    ja: 'お支払条件、保証規定、および適用されるインコタームズをご明記ください。',
    ko: '결제 조건, 보증 정책 및 적용되는 인코텀즈 조건을 명시해 주시기 바랍니다.',
  },
};

export const TOOLS_CATALOG_B: ToolDefinition[] = [
  // ================= HR & GOVERNANCE (T031 - T040) =================
  {
    id: 'T031',
    slug: 'net-salary-calculator',
    category: 'hr',
    title: L5('Tính lương thực nhận', 'Net Salary Calculator', '税后实发工资计算', '手取り給与計算', '실수령 급여 계산기'),
    shortDesc: L5('Ước tính lương thực nhận từ lương gộp theo tỷ lệ bảo hiểm & thuế tự nhập.', 'Estimate net take-home pay from gross salary using editable rates.', '按自定义社保与个税比例估算实发工资。', '編集可能な料率で総支給から手取り額を試算します。', '수정 가능한 요율로 세전 급여에서 실수령액을 계산합니다.'),
    guide: L5('Tất cả tỷ lệ đều cho phép điều chỉnh theo chính sách hoặc quy định từng quốc gia.', 'All deduction percentages are editable to match local statutory rules.', '所有扣除比例均可按所在地区政策修改。', 'すべての控除率は各国の制度に合わせて変更できます。', '모든 공제 비율은 국가별 규정에 맞게 수정할 수 있습니다.'),
    formula: 'Net = Gross - (Gross × Insurance%) - (Taxable × Tax%)',
    inputs: [
      { key: 'gross', label: L5('Lương gộp hàng tháng', 'Gross monthly salary', '月税前工资', '額面月給', '월 세전 급여'), type: 'number', defaultValue: 25000000, min: 0, unit: U_VND },
      { key: 'insPct', label: L5('Tỷ lệ bảo hiểm NV đóng (%)', 'Employee insurance %', '个人社保比例 %', '本人保険料率 %', '근로자 보험료율 %'), type: 'number', defaultValue: 10.5, min: 0, max: 40, step: 0.5 },
      { key: 'deduction', label: L5('Giảm trừ gia cảnh tham khảo', 'Tax-free allowance', '免税扣除参考', '基礎控除参考', '비과세·공제 참고'), type: 'number', defaultValue: 11000000, min: 0, unit: U_VND },
      { key: 'effTaxPct', label: L5('Thuế suất hiệu dụng (%)', 'Effective income tax %', '综合个税率 %', '実効税率 %', '실효 소득세율 %'), type: 'number', defaultValue: 8, min: 0, max: 50, step: 0.5 },
    ],
    sampleValues: { gross: 25000000, insPct: 10.5, deduction: 11000000, effTaxPct: 8 },
    relatedIds: ['T032', 'T033', 'T034'],
    commerceLinks: [{ label: L5('Dịch vụ nhân sự & tính lương', 'HR & payroll services', '人力与薪酬服务', '人事・給与サービス', 'HR·급여 서비스'), path: '/services', kind: 'services' }],
    disclaimer: DISCLAIMER_HR,
    compute: (v, locale) => {
      const gross = num(v, 'gross');
      const insPct = num(v, 'insPct');
      const ded = num(v, 'deduction');
      const taxPct = num(v, 'effTaxPct');
      if (gross < 0 || insPct < 0 || ded < 0 || taxPct < 0) {
        return errResult(L5('Các giá trị phải không âm.', 'Values must be non-negative.', '输入值须为非负。', '0以上の値を入力してください。', '0 이상의 값을 입력하세요.'));
      }
      const ins = (gross * insPct) / 100;
      const taxable = Math.max(0, gross - ins - ded);
      const tax = (taxable * taxPct) / 100;
      const net = Math.max(0, gross - ins - tax);
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Lương thực nhận ước tính: ${fmtMoneyVnd(net, locale)} / tháng.`,
          `Estimated net take-home: ${fmtMoneyVnd(net, locale)} / month.`,
          `预计税后实发：${fmtMoneyVnd(net, locale)} / 月。`,
          `手取り目安: ${fmtMoneyVnd(net, locale)} / 月。`,
          `예상 실수령액: ${fmtMoneyVnd(net, locale)} / 월.`
        ),
        rows: [
          { key: 'ins', label: L5('Bảo hiểm người lao động', 'Employee insurance', '个人社保扣除', '社会保険控除', '근로자 보험료'), value: fmtMoneyVnd(ins, locale), numericValue: ins },
          { key: 'taxable', label: L5('Thu nhập tính thuế ước tính', 'Estimated taxable income', '应纳税所得额', '課税対象額目安', '과세 대상액 추정'), value: fmtMoneyVnd(taxable, locale), numericValue: taxable },
          { key: 'tax', label: L5('Thuế TNCN ước tính', 'Estimated income tax', '预计个税', '所得税目安', '예상 소득세'), value: fmtMoneyVnd(tax, locale), numericValue: tax },
          { key: 'net', label: L5('Lương thực nhận', 'Estimated net pay', '预计实发工资', '手取り見込額', '예상 실수령액'), value: fmtMoneyVnd(net, locale), numericValue: net, highlight: true },
        ],
        disclaimer: DISCLAIMER_HR,
      };
    },
  },
  {
    id: 'T032',
    slug: 'total-hr-cost',
    category: 'hr',
    title: L5('Tính tổng chi phí nhân sự', 'Total HR Cost', '用工总成本计算', '総人件費計算', '총 인건비 계산기'),
    shortDesc: L5('Tính toàn bộ chi phí doanh nghiệp chi trả gồm lương, bảo hiểm, thưởng và phúc lợi.', 'Calculate full employer cost including benefits and payroll contributions.', '测算企业承担的工资、社保、奖金与福利总额。', '給与・会社負担保険・賞与・福利厚生を含む総人件費を算出します。', '급여, 회사 부담 보험, 상여, 복리후생을 포함한 총 인건비를 계산합니다.'),
    guide: L5('Hỗ trợ lập ngân sách nhân sự phòng ban theo tháng và năm.', 'Supports monthly and annual department headcount budgeting.', '支持按部门核算月度与年度人力预算。', '部門別の月次・年次人員予算策定に活用できます。', '부서별 월간·연간 인건비 예산 편성에 활용하세요.'),
    formula: 'EmployerCost = Headcount × (AvgGross × (1 + EmployerIns%) + Benefits + Bonus/12)',
    inputs: [
      { key: 'headcount', label: L5('Số nhân sự', 'Headcount', '人数', '人員数', '인원수'), type: 'number', defaultValue: 20, min: 1, unit: U_PERSON },
      { key: 'avgGross', label: L5('Lương gộp TB / người', 'Avg gross / person', '人均月薪', '平均額面月給', '평균 월급'), type: 'number', defaultValue: 20000000, min: 0, unit: U_VND },
      { key: 'empInsPct', label: L5('Bảo hiểm DN đóng tham khảo (%)', 'Employer contribution %', '企业社保比例 %', '会社負担率 %', '회사 부담 보험율 %'), type: 'number', defaultValue: 21.5, min: 0, max: 50, step: 0.5 },
      { key: 'benefits', label: L5('Phúc lợi & ăn trưa / người / tháng', 'Benefits / person / mo', '人均月福利', '1名福利厚生月額', '1인 월 복리후생'), type: 'number', defaultValue: 1800000, min: 0, unit: U_VND },
      { key: 'bonusMonths', label: L5('Thưởng dự kiến / năm (tháng)', 'Bonus months / yr', '年终奖月数', '年間賞与月数', '연간 상여 개월'), type: 'number', defaultValue: 1, min: 0, step: 0.5 },
    ],
    sampleValues: { headcount: 20, avgGross: 20000000, empInsPct: 21.5, benefits: 1800000, bonusMonths: 1 },
    relatedIds: ['T031', 'T033', 'T034', 'T023'],
    commerceLinks: [{ label: L5('Tìm đơn vị đào tạo & nhân sự', 'HR & training providers', '人力与培训服务', '人事・研修サービス', 'HR·교육 업체 찾기'), path: '/services', kind: 'services' }],
    disclaimer: DISCLAIMER_HR,
    compute: (v, locale) => {
      const hc = num(v, 'headcount');
      const g = num(v, 'avgGross');
      const emp = num(v, 'empInsPct');
      const ben = num(v, 'benefits');
      const bm = num(v, 'bonusMonths');
      if (hc <= 0 || g < 0 || emp < 0 || ben < 0 || bm < 0) {
        return errResult(L5('Số nhân sự phải > 0 và các chi phí không âm.', 'Headcount must be > 0 and costs >= 0.', '人数须大于0且费用非负。', '人数は0超、費用は0以上にしてください。', '인원수는 0 초과, 비용은 0 이상이어야 합니다.'));
      }
      const perMonthOne = g * (1 + emp / 100) + ben + (g * bm) / 12;
      const totalMo = perMonthOne * hc;
      const totalYr = totalMo * 12;
      return {
        valid: true,
        errors: [],
        summary: L5(
          `Tổng chi phí nhân sự: ${fmtMoneyVnd(totalMo, locale)}/tháng (${fmtMoneyVnd(perMonthOne, locale)}/người).`,
          `Total HR cost: ${fmtMoneyVnd(totalMo, locale)}/mo (${fmtMoneyVnd(perMonthOne, locale)}/person).`,
          `月度用工总成本：${fmtMoneyVnd(totalMo, locale)}（人均 ${fmtMoneyVnd(perMonthOne, locale)}）。`,
          `月間総人件費: ${fmtMoneyVnd(totalMo, locale)}（1名 ${fmtMoneyVnd(perMonthOne, locale)}）。`,
          `월 총 인건비: ${fmtMoneyVnd(totalMo, locale)} (1인당 ${fmtMoneyVnd(perMonthOne, locale)}).`
        ),
        rows: [
          { key: 'one', label: L5('Chi phí thực / nhân sự / tháng', 'Full cost / employee / mo', '人均月总成本', '1名あたり月額', '1인당 월 총액'), value: fmtMoneyVnd(perMonthOne, locale), numericValue: perMonthOne },
          { key: 'mo', label: L5('Tổng quỹ nhân sự tháng', 'Total monthly HR cost', '月度总成本', '月間総額', '월 총 인건비'), value: fmtMoneyVnd(totalMo, locale), numericValue: totalMo, highlight: true },
          { key: 'yr', label: L5('Tổng chi phí cả năm', 'Total annual HR cost', '年度总成本', '年間総額', '연 총 인건비'), value: fmtMoneyVnd(totalYr, locale), numericValue: totalYr, highlight: true },
        ],
        disclaimer: DISCLAIMER_HR,
      };
    },
  },
  {
    id: 'T033',
    slug: 'recruitment-cost-calculator',
    category: 'hr',
    title: L5('Tính chi phí tuyển dụng', 'Cost per Hire', '招聘成本计算', '採用コスト計算', '채용 비용 계산기'),
    shortDesc: L5('Đo chi phí bình quân cho mỗi ứng viên tuyển dụng thành công.', 'Calculate average total cost per successful hire.', '测算每名成功录用员工的平均招聘成本。', '採用1名あたりの平均コストを算出します。', '채용 1인당 평균 비용을 계산합니다.'),
    guide: L5('Gồm chi phí đăng tin, dịch vụ săn đầu người, thời gian phỏng vấn và hội nhập.', 'Includes job ads, agency fees, interviewing time, and onboarding.', '包含渠道投放、猎头费、面试人力及入职培训。', '求人広告・紹介手数料・面接工数・導入研修を含めます。', '채용 공고, 헤드헌팅, 면접 시간, 온보딩 비용을 포함합니다.'),
    formula: 'CostPerHire = (Ads + Agency + InternalTime + Onboarding) / Hires',
    inputs: [
      { key: 'ads', label: L5('Chi phí đăng tin & quảng cáo', 'Job board & ads', '招聘渠道费', '求人広告費', '채용 광고비'), type: 'number', defaultValue: 18000000, min: 0, unit: U_VND },
      { key: 'agency', label: L5('Phí dịch vụ tuyển dụng', 'Agency fees', '猎头/外包费', '紹介手数料', '헤드헌팅 수수료'), type: 'number', defaultValue: 35000000, min: 0, unit: U_VND },
      { key: 'internal', label: L5('Chi phí nội bộ phỏng vấn', 'Internal interviewing cost', '内部面试成本', '社内面接コスト', '내부 면접 비용'), type: 'number', defaultValue: 12000000, min: 0, unit: U_VND },
      { key: 'hires', label: L5('Số nhân sự tuyển được', 'Number of hires', '录用人数', '採用人数', '채용 인원'), type: 'number', defaultValue: 5, min: 1, unit: U_PERSON },
    ],
    sampleValues: { ads: 18000000, agency: 35000000, internal: 12000000, hires: 5 },
    relatedIds: ['T032', 'T035'],
    commerceLinks: [{ label: L5('Mạng lưới nhân sự & đối tác', 'Services directory', '服务商目录', 'サービス一覧', '서비스 디렉터리'), path: '/services', kind: 'services' }],
    compute: (v, locale) => {
      const total = num(v, 'ads') + num(v, 'agency') + num(v, 'internal');
      const hires = num(v, 'hires');
      if (hires <= 0 || total < 0) return errResult(L5('Số nhân sự tuyển được phải > 0.', 'Hires must be > 0.', '录用人数须大于0。', '採用人数は0超にしてください。', '채용 인원은 0보다 커야 합니다.'));
      const cph = total / hires;
      return {
        valid: true,
        errors: [],
        summary: L5(`Chi phí tuyển dụng TB: ${fmtMoneyVnd(cph, locale)} / người.`, `Cost per hire: ${fmtMoneyVnd(cph, locale)}.`, `单人招聘成本：${fmtMoneyVnd(cph, locale)}。`, `採用単価: ${fmtMoneyVnd(cph, locale)} / 名。`, `1인당 채용 비용: ${fmtMoneyVnd(cph, locale)}.`),
        rows: [
          { key: 'total', label: L5('Tổng chi phí tuyển dụng', 'Total hiring spend', '招聘总支出', '採用支出合計', '총 채용 비용'), value: fmtMoneyVnd(total, locale), numericValue: total },
          { key: 'cph', label: L5('Chi phí / nhân sự mới', 'Cost per hire', '单人招聘成本', '1名あたり採用費', '1인당 채용비'), value: fmtMoneyVnd(cph, locale), numericValue: cph, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T034',
    slug: 'labor-productivity-calculator',
    category: 'hr',
    title: L5('Tính năng suất lao động', 'Labor Productivity', '劳动生产率计算', '労働生産性計算', '노동생산성 계산기'),
    shortDesc: L5('Đo doanh thu hoặc sản lượng tạo ra trên mỗi giờ công và mỗi nhân viên.', 'Measure revenue or output per labor hour and per employee.', '测算每工时及每名员工创造的产值。', '1時間あたり・1名あたりの生産高を算出します。', '시간당 및 직원 1인당 생산성을 계산합니다.'),
    guide: L5('Nhập tổng doanh thu kỳ, số nhân sự và tổng giờ làm việc.', 'Enter period revenue, employee count, and total hours worked.', '输入当期营收、员工人数及总工时。', '期間売上・人数・総労働時間を入力してください。', '기간 매출, 인원수, 총 근무 시간을 입력하세요.'),
    formula: 'Productivity = Output / LaborHours',
    inputs: [
      { key: 'output', label: L5('Tổng doanh thu trong kỳ', 'Period revenue / output', '当期产值/营收', '期間売上高', '기간 매출액'), type: 'number', defaultValue: 2400000000, min: 0, unit: U_VND },
      { key: 'headcount', label: L5('Số nhân sự', 'Headcount', '人数', '人員数', '인원수'), type: 'number', defaultValue: 25, min: 1, unit: U_PERSON },
      { key: 'hoursPerEmp', label: L5('Giờ làm việc / người trong kỳ', 'Hours / employee', '人均工时', '1名あたり労働時間', '1인당 근무시간'), type: 'number', defaultValue: 176, min: 1 },
    ],
    sampleValues: { output: 2400000000, headcount: 25, hoursPerEmp: 176 },
    relatedIds: ['T032', 'T037', 'T010'],
    commerceLinks: [{ label: L5('Trung tâm điều hành doanh nghiệp', 'Command center', '运营指挥中心', 'コマンドセンター', '커맨드 센터'), path: '/command-center', kind: 'commerce' }],
    compute: (v, locale) => {
      const out = num(v, 'output');
      const hc = num(v, 'headcount');
      const hrs = num(v, 'hoursPerEmp');
      if (out < 0 || hc <= 0 || hrs <= 0) return errResult(L5('Số nhân sự và giờ làm phải > 0.', 'Headcount and hours must be > 0.', '人数与工时须大于0。', '人数と時間は0超にしてください。', '인원과 시간은 0보다 커야 합니다.'));
      const totalHrs = hc * hrs;
      const perEmp = out / hc;
      const perHr = out / totalHrs;
      return {
        valid: true,
        errors: [],
        summary: L5(`Năng suất: ${fmtMoneyVnd(perEmp, locale)}/người · ${fmtMoneyVnd(perHr, locale)}/giờ.`, `Productivity: ${fmtMoneyVnd(perEmp, locale)}/emp · ${fmtMoneyVnd(perHr, locale)}/hr.`, `人均产值：${fmtMoneyVnd(perEmp, locale)} · 每工时：${fmtMoneyVnd(perHr, locale)}。`, `1名あたり: ${fmtMoneyVnd(perEmp, locale)} · 時給生産性: ${fmtMoneyVnd(perHr, locale)}。`, `1인당: ${fmtMoneyVnd(perEmp, locale)} · 시간당: ${fmtMoneyVnd(perHr, locale)}.`),
        rows: [
          { key: 'perEmp', label: L5('Doanh thu / nhân sự', 'Revenue per employee', '人均营收', '1名あたり売上', '1인당 매출'), value: fmtMoneyVnd(perEmp, locale), numericValue: perEmp, highlight: true },
          { key: 'perHr', label: L5('Doanh thu / giờ công', 'Revenue per labor hour', '每工时产值', '時間あたり売上', '시간당 매출'), value: fmtMoneyVnd(perHr, locale), numericValue: perHr, highlight: true },
          { key: 'hrs', label: L5('Tổng giờ công toàn đội', 'Total labor hours', '总工时', '総労働時間', '총 근무시간'), value: fmtNum(totalHrs, locale, 0), numericValue: totalHrs },
        ],
      };
    },
  },
  {
    id: 'T035',
    slug: 'employee-turnover-rate',
    category: 'hr',
    title: L5('Tính tỷ lệ nghỉ việc', 'Employee Turnover Rate', '离职率计算', '離職率計算', '이직률 계산기'),
    shortDesc: L5('Theo dõi biến động nhân sự và chi phí thay thế ước tính.', 'Track attrition rate and approximate replacement impact.', '跟踪人员流失率及潜在更替成本。', '離職率と推定採用代替コストを確認します。', '이직률 및 대체 비용을 추정합니다.'),
    guide: L5('Nhập số nhân sự nghỉ việc trong kỳ, nhân sự đầu kỳ và cuối kỳ.', 'Enter separations, opening headcount, and closing headcount.', '输入期间离职人数、期初人数和期末人数。', '退職者数・期首人数・期末人数を入力してください。', '퇴사자 수, 기초 인원, 기말 인원을 입력하세요.'),
    formula: 'Turnover% = Leavers / ((Start + End) / 2) × 100',
    inputs: [
      { key: 'leavers', label: L5('Số người nghỉ việc trong kỳ', 'Separations', '离职人数', '離職者数', '퇴사자 수'), type: 'number', defaultValue: 6, min: 0, unit: U_PERSON },
      { key: 'startHc', label: L5('Nhân sự đầu kỳ', 'Opening headcount', '期初人数', '期首人数', '기초 인원'), type: 'number', defaultValue: 48, min: 1, unit: U_PERSON },
      { key: 'endHc', label: L5('Nhân sự cuối kỳ', 'Closing headcount', '期末人数', '期末人数', '기말 인원'), type: 'number', defaultValue: 52, min: 1, unit: U_PERSON },
    ],
    sampleValues: { leavers: 6, startHc: 48, endHc: 52 },
    relatedIds: ['T033', 'T032'],
    commerceLinks: [{ label: L5('Cộng đồng & sự kiện gắn kết', 'Community & events', '社群与团建活动', 'コミュニティ・イベント', '커뮤니티·행사'), path: '/community-events', kind: 'network' }],
    compute: (v, locale) => {
      const l = num(v, 'leavers');
      const s = num(v, 'startHc');
      const e = num(v, 'endHc');
      const avg = (s + e) / 2;
      if (l < 0 || avg <= 0) return errResult(L5('Nhân sự bình quân phải lớn hơn 0.', 'Average headcount must be > 0.', '平均人数须大于0。', '平均人数は0超にしてください。', '평균 인원은 0보다 커야 합니다.'));
      const rate = (l / avg) * 100;
      const retention = Math.max(0, 100 - rate);
      return {
        valid: true,
        errors: [],
        summary: L5(`Tỷ lệ nghỉ việc: ${fmtPct(rate, locale)} · Giữ chân: ${fmtPct(retention, locale)}.`, `Turnover: ${fmtPct(rate, locale)} · Retention: ${fmtPct(retention, locale)}.`, `离职率：${fmtPct(rate, locale)} · 留存率：${fmtPct(retention, locale)}。`, `離職率: ${fmtPct(rate, locale)} · 定着率: ${fmtPct(retention, locale)}。`, `이직률: ${fmtPct(rate, locale)} · 유지율: ${fmtPct(retention, locale)}.`),
        rows: [
          { key: 'avg', label: L5('Nhân sự bình quân kỳ', 'Average headcount', '期间平均人数', '平均人数', '평균 인원'), value: fmtNum(avg, locale, 1), numericValue: avg },
          { key: 'rate', label: L5('Tỷ lệ nghỉ việc', 'Turnover rate', '离职率', '離職率', '이직률'), value: fmtPct(rate, locale), numericValue: rate, highlight: true },
          { key: 'ret', label: L5('Tỷ lệ giữ chân', 'Retention rate', '留存率', '定着率', '유지율'), value: fmtPct(retention, locale), numericValue: retention },
        ],
      };
    },
  },
  {
    id: 'T036',
    slug: 'task-assignment-matrix',
    category: 'hr',
    title: L5('Tạo bảng phân công công việc', 'Task Assignment Matrix', '任务分工表生成器', '業務分担表作成', '업무 분장표 생성기'),
    shortDesc: L5('Tạo bảng phân công nhiệm vụ rõ người phụ trách, hạn chót và mức ưu tiên.', 'Generate a structured task assignment table with owners and deadlines.', '生成包含负责人、截止日和优先级的分工表。', '担当者・期限・優先度付きの業務分担表を生成します。', '담당자, 기한, 우선순위가 포함된 업무 분장표를 생성합니다.'),
    guide: L5('Nhập danh sách đầu việc (mỗi dòng một mục) và danh sách người phụ trách cách nhau bởi dấu phẩy.', 'Enter tasks (one per line) and comma-separated owner names.', '每行输入一项任务，负责人用逗号分隔。', 'タスクを1行ずつ入力し、担当者をカンマ区切りで指定します。', '업무를 한 줄씩 입력하고 담당자를 쉼표로 구분하세요.'),
    formula: 'Round-robin assignment across owners',
    inputs: [
      { key: 'project', label: L5('Tên dự án', 'Project name', '项目名称', 'プロジェクト名', '프로젝트명'), type: 'text', defaultValue: 'Khai trương văn phòng mới' },
      { key: 'owners', label: L5('Người phụ trách (cách nhau dấu phẩy)', 'Owners (comma-separated)', '负责人（逗号分隔）', '担当者（カンマ区切り）', '담당자 (쉼표 구분)'), type: 'text', defaultValue: 'Minh, Lan, Hùng, Thảo' },
      { key: 'tasks', label: L5('Danh sách đầu việc (mỗi dòng 1 việc)', 'Tasks (one per line)', '任务列表（每行一项）', 'タスク一覧（改行区切り）', '업무 목록 (줄바꿈 구분)'), type: 'textarea', defaultValue: 'Khảo sát mặt bằng\nChốt bản vẽ bố trí\nĐặt nội thất\nThi công mạng nội bộ\nKiểm định phòng cháy\nNghiệm thu bàn giao' },
    ],
    sampleValues: { project: 'Khai trương văn phòng mới', owners: 'Minh, Lan, Hùng, Thảo', tasks: 'Khảo sát mặt bằng\nChốt bản vẽ bố trí\nĐặt nội thất\nThi công mạng nội bộ\nKiểm định phòng cháy\nNghiệm thu bàn giao' },
    relatedIds: ['T037', 'T038', 'T039'],
    commerceLinks: [{ label: L5('Mở phòng dự án đa dịch vụ', 'Open project room', '打开多服务项目室', 'プロジェクトルーム', '프로젝트룸 열기'), path: '/project-room', kind: 'commerce' }],
    compute: (v, locale) => {
      const proj = str(v, 'project', 'Project');
      const owners = str(v, 'owners').split(',').map((s) => s.trim()).filter(Boolean);
      const tasks = str(v, 'tasks').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      if (!owners.length || !tasks.length) {
        return errResult(L5('Cần ít nhất 1 người phụ trách và 1 đầu việc.', 'Provide at least one owner and one task.', '请至少填写一位负责人和一项任务。', '担当者とタスクをそれぞれ1件以上入力してください。', '담당자와 업무를 각각 1개 이상 입력하세요.'));
      }
      const rows = tasks.map((t, i) => [String(i + 1), t, owners[i % owners.length], i < 2 ? L5('Cao', 'High', '高', '高', '높음')[locale] : L5('Trung bình', 'Medium', '中', '中', '보통')[locale], `W${Math.floor(i / 2) + 1}`]);
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã tạo bảng phân công ${tasks.length} đầu việc cho dự án "${proj}".`, `Created assignment matrix with ${tasks.length} tasks for "${proj}".`, `已为“${proj}”生成 ${tasks.length} 项任务分工表。`, `「${proj}」向けに ${tasks.length} 件の分担表を作成しました。`, `"${proj}" 프로젝트에 ${tasks.length}개 업무 분장표를 생성했습니다.`),
        rows: [{ key: 'count', label: L5('Tổng đầu việc', 'Total tasks', '任务总数', 'タスク合計', '총 업무 수'), value: `${tasks.length}`, numericValue: tasks.length, highlight: true }],
        table: {
          headers: [L5('#', '#', '#', '#', '#'), L5('Đầu việc', 'Task', '任务', 'タスク', '업무'), L5('Phụ trách', 'Owner', '负责人', '担当', '담당자'), L5('Ưu tiên', 'Priority', '优先级', '優先度', '우선순위'), L5('Mốc', 'Target', '节点', '時期', '일정')],
          rows,
        },
      };
    },
  },
  {
    id: 'T037',
    slug: 'kpi-generator',
    category: 'hr',
    title: L5('Tạo chỉ tiêu hiệu suất', 'KPI Generator', 'KPI指标生成器', 'KPI指標テンプレート作成', 'KPI 지표 생성기'),
    shortDesc: L5('Thiết lập khung chỉ tiêu đo lường có trọng số tổng đúng 100%.', 'Build a balanced KPI table whose weights sum to exactly 100%.', '生成权重合计100%的部门KPI框架。', '合計ウェイト100%のKPI設定表を作成します。', '가중치 합계 100%의 KPI 성과표 템플릿을 생성합니다.'),
    guide: L5('Chọn bộ phận và mục tiêu doanh thu/chi phí để tạo khung chỉ tiêu khởi tạo.', 'Choose department and target scale to create a starter KPI matrix.', '选择部门与目标规模生成初始KPI框架。', '部門を選択して初期KPIマトリクスを作成します。', '부서를 선택해 기본 KPI 지표를 생성합니다.'),
    formula: 'Sum(Weights) = 100%',
    inputs: [
      {
        key: 'dept',
        label: L5('Bộ phận áp dụng', 'Department', '适用部门', '対象部門', '적용 부서'),
        type: 'select',
        defaultValue: 'procurement',
        options: [
          { value: 'procurement', label: L5('Mua hàng & cung ứng', 'Procurement', '采购供应链', '調達部門', '구매팀') },
          { value: 'sales', label: L5('Kinh doanh & bán hàng', 'Sales', '销售部', '営業部門', '영업팀') },
          { value: 'operations', label: L5('Vận hành & hành chính', 'Operations', '运营行政', '総務・運用', '운영·총무팀') },
        ],
      },
      { key: 'target', label: L5('Mức tăng trưởng kỳ vọng (%)', 'Stretch target (%)', '期望改善幅度 (%)', '目標改善幅 (%)', '목표 개선율 (%)'), type: 'number', defaultValue: 15, min: 1, max: 100 },
    ],
    sampleValues: { dept: 'procurement', target: 15 },
    relatedIds: ['T034', 'T036', 'T038'],
    commerceLinks: [{ label: L5('Mở bảng điều hành công việc', 'Tasks workspace', '任务工作台', 'タスク管理', '업무 관리 열기'), path: '/tasks', kind: 'commerce' }],
    compute: (v, locale) => {
      const dept = str(v, 'dept', 'procurement');
      const target = Math.max(1, num(v, 'target', 15));
      const sets: Record<string, [string, string, string][]> = {
        procurement: [
          [L5('Tối ưu tổng chi phí mua hàng', 'Landed cost reduction', '采购降本率', '調達コスト削減', '조달 원가 절감')[locale], `${target}%`, '35%'],
          [L5('Tỷ lệ giao hàng đúng hẹn', 'On-time delivery', '准时交付率', '納期遵守率', '납기 준수율')[locale], '≥ 95%', '30%'],
          [L5('Chất lượng lô hàng đạt chuẩn', 'Defect-free rate', '来料合格率', '品質合格率', '품질 합격률')[locale], '≥ 98%', '20%'],
          [L5('Tuân thủ duyệt báo giá 3 bên', 'Quote compliance', '三方比价合规率', '相見積遵守率', '복수 견적 준수율')[locale], '100%', '15%'],
        ],
        sales: [
          [L5('Tăng trưởng doanh thu thuần', 'Net revenue growth', '净营收增长', '売上成長率', '순매출 성장률')[locale], `+${target}%`, '40%'],
          [L5('Tỷ lệ chuyển đổi báo giá', 'Quote-to-order rate', '报价成交率', '受注転換率', '견적 전환율')[locale], '≥ 28%', '25%'],
          [L5('Giữ chân khách hàng B2B', 'Client retention', '老客户留存率', '継続率', '고객 유지율')[locale], '≥ 85%', '20%'],
          [L5('Thời gian phản hồi yêu cầu', 'First response SLA', '首次响应时效', '初回返信時間', '최초 응답 시간')[locale], '≤ 2h', '15%'],
        ],
        operations: [
          [L5('Chi phí vận hành trên đầu người', 'Workspace cost / seat', '人均办公成本控制', '1席あたりコスト', '좌석당 운영비')[locale], `-${Math.min(target, 30)}%`, '30%'],
          [L5('Hoàn thành bảo trì đúng lịch', 'Preventive maintenance', '维保按期完成率', '保守完了率', '정비 완료율')[locale], '≥ 96%', '25%'],
          [L5('Độ hài lòng nhân sự nội bộ', 'Internal satisfaction', '内部满意度', '社内満足度', '사내 만족도')[locale], '≥ 4.3/5', '25%'],
          [L5('Tuân thủ kiểm kê tài sản', 'Asset audit accuracy', '资产盘点准确率', '資産棚卸精度', '자산 실사 정확도')[locale], '≥ 99%', '20%'],
        ],
      };
      const tableRows = sets[dept] ?? sets.procurement;
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã khởi tạo ${tableRows.length} chỉ tiêu hiệu suất (tổng trọng số 100%).`, `Generated ${tableRows.length} KPIs totaling 100% weight.`, `已生成 ${tableRows.length} 项KPI（权重合计100%）。`, `合計ウェイト100%の ${tableRows.length} 件のKPIを生成しました。`, `가중치 합계 100%의 ${tableRows.length}개 KPI를 생성했습니다.`),
        rows: [{ key: 'sum', label: L5('Tổng trọng số', 'Total weight', '权重总计', 'ウェイト合計', '가중치 합계'), value: '100%', numericValue: 100, highlight: true }],
        table: {
          headers: [L5('Chỉ tiêu', 'KPI', '指标', 'KPI項目', '지표'), L5('Mục tiêu', 'Target', '目标值', '目標', '목표'), L5('Trọng số', 'Weight', '权重', 'ウェイト', '가중치')],
          rows: tableRows,
        },
      };
    },
  },
  {
    id: 'T038',
    slug: 'work-plan-generator',
    category: 'hr',
    title: L5('Tạo kế hoạch công việc', 'Work Plan Generator', '工作计划生成器', '業務計画作成', '업무 계획 생성기'),
    shortDesc: L5('Chuyển mục tiêu thành lộ trình 4 giai đoạn có đầu ra kiểm tra được.', 'Turn an objective into a 4-phase action roadmap with deliverables.', '将业务目标拆解为可验收的四阶段行动计划。', '目標を検証可能な4フェーズの実行計画に展開します。', '목표를 검증 가능한 4단계 실행 계획으로 구성합니다.'),
    guide: L5('Nhập tên mục tiêu và thời gian triển khai (tuần).', 'Enter goal title and duration in weeks.', '输入目标名称和预计周数。', '目標名と実施期間（週）を入力してください。', '목표명과 실행 기간(주)을 입력하세요.'),
    formula: '4-Phase milestone breakdown (15% / 35% / 35% / 15%)',
    inputs: [
      { key: 'goal', label: L5('Mục tiêu triển khai', 'Goal / initiative', '项目目标', '目標', '실행 목표'), type: 'text', defaultValue: 'Chuyển đổi quy trình mua sắm sang trực tuyến' },
      { key: 'weeks', label: L5('Tổng thời gian (tuần)', 'Total weeks', '总周数', '総期間（週）', '총 기간(주)'), type: 'number', defaultValue: 8, min: 4, max: 52 },
    ],
    sampleValues: { goal: 'Chuyển đổi quy trình mua sắm sang trực tuyến', weeks: 8 },
    relatedIds: ['T036', 'T037', 'T050'],
    commerceLinks: [{ label: L5('Trung tâm phê duyệt hai cấp', 'Approvals center', '双签审批中心', '承認センター', '승인 센터'), path: '/approvals', kind: 'commerce' }],
    compute: (v, locale) => {
      const goal = str(v, 'goal', 'Initiative');
      const weeks = Math.max(4, Math.round(num(v, 'weeks', 8)));
      const w1 = Math.max(1, Math.round(weeks * 0.2));
      const w2 = Math.max(w1 + 1, Math.round(weeks * 0.5));
      const w3 = Math.max(w2 + 1, Math.round(weeks * 0.85));
      const rows = [
        [L5('1. Khởi động & khảo sát', '1. Discovery', '1. 启动调研', '1. 調査・要件定義', '1. 착수 및 조사')[locale], `W1–W${w1}`, L5('Biên bản yêu cầu & ngân sách', 'Scope & budget brief', '需求与预算文档', '要件・予算書', '요구사항·예산서')[locale]],
        [L5('2. Chuẩn bị & lựa chọn', '2. Design & sourcing', '2. 方案与选型', '2. 設計・選定', '2. 설계 및 선정')[locale], `W${w1 + 1}–W${w2}`, L5('Danh sách đối tác & kế hoạch', 'Shortlist & blueprint', '候选清单与蓝图', '選定リスト・計画', '후보 목록·계획안')[locale]],
        [L5('3. Triển khai chính', '3. Execution', '3. 正式执行', '3. 実行・導入', '3. 실행 및 도입')[locale], `W${w2 + 1}–W${w3}`, L5('Hoàn thành hạng mục cốt lõi', 'Core milestones delivered', '核心节点交付', '主要成果物納品', '핵심 과업 완료')[locale]],
        [L5('4. Nghiệm thu & tổng kết', '4. Review & handover', '4. 验收复盘', '4. 検収・振り返り', '4. 검수 및 마감')[locale], `W${Math.min(w3 + 1, weeks)}–W${weeks}`, L5('Báo cáo kết quả & bàn giao', 'Closure & KPI report', '结项与复盘报告', '完了レポート', '완료 보고서')[locale]],
      ];
      return {
        valid: true,
        errors: [],
        summary: L5(`Lộ trình ${weeks} tuần gồm 4 giai đoạn cho "${goal}".`, `Created a ${weeks}-week 4-phase plan for "${goal}".`, `已为“${goal}”制定 ${weeks} 周四阶段计划。`, `「${goal}」向けの ${weeks} 週間4フェーズ計画を作成しました。`, `"${goal}"의 ${weeks}주 4단계 계획을 생성했습니다.`),
        rows: [{ key: 'duration', label: L5('Tổng thời gian', 'Duration', '总周期', '期間', '총 기간'), value: `${weeks}`, numericValue: weeks, highlight: true }],
        table: {
          headers: [L5('Giai đoạn', 'Phase', '阶段', 'フェーズ', '단계'), L5('Mốc tuần', 'Timeline', '时间窗口', '期間', '일정'), L5('Đầu ra nghiệm thu', 'Deliverable', '验收产出', '成果物', '산출물')],
          rows,
        },
      };
    },
  },
  {
    id: 'T039',
    slug: 'permission-matrix-generator',
    category: 'hr',
    title: L5('Tạo ma trận phân quyền', 'Permission Matrix', '权限矩阵生成器', '権限マトリクス作成', '권한 매트릭스 생성기'),
    shortDesc: L5('Sinh bảng phân quyền RACI / kiểm soát hai cấp theo vai trò doanh nghiệp.', 'Generate a role-based access & maker-checker approval matrix.', '按企业角色生成RBAC与双签审批权限矩阵。', '企業ロール別のアクセス・承認権限マトリクスを作成します。', '기업 역할별 RBAC 및 이중 승인 권한 매트릭스를 생성합니다.'),
    guide: L5('Điều chỉnh tên phòng ban để xuất ma trận phân quyền làm tài liệu quản trị nội bộ.', 'Customize scope label to generate an internal governance table.', '输入业务域名称以导出内部权限控制表。', '対象領域名を入力して内部統制表を作成します。', '업무 영역명을 입력해 내부 통제표를 생성합니다.'),
    formula: 'RBAC + Maker-Checker separation (No self-approval)',
    inputs: [
      { key: 'domain', label: L5('Phạm vi nghiệp vụ', 'Workflow scope', '业务范围', '対象業務', '업무 범위'), type: 'text', defaultValue: 'Mua sắm & Phê duyệt chi' },
    ],
    sampleValues: { domain: 'Mua sắm & Phê duyệt chi' },
    relatedIds: ['T036', 'T040'],
    commerceLinks: [{ label: L5('Quản trị & phân quyền máy chủ', 'Governance & RBAC', '治理与权限控制', 'ガバナンス管理', '거버넌스·권한 관리'), path: '/governance', kind: 'commerce' }],
    compute: (v, locale) => {
      const domain = str(v, 'domain', 'Workflow');
      const allow = L5('Được phép', 'Allow', '允许', '許可', '허용')[locale];
      const review = L5('Duyệt độc lập', 'Approve (independent)', '独立审批', '独立承認', '독립 승인')[locale];
      const view = L5('Chỉ xem', 'View only', '仅查看', '閲覧のみ', '조회 전용')[locale];
      const deny = L5('Không', 'Deny', '禁止', '不可', '불가')[locale];
      const rows = [
        [L5('Chủ sở hữu / Quản trị tổ chức', 'Org Owner / Admin', '组织管理员', '組織管理者', '조직 관리자')[locale], allow, review, allow, allow],
        [L5('Người lập đề xuất', 'Requester (Maker)', '申请人', '起案者', '요청자')[locale], allow, deny, view, deny],
        [L5('Trưởng bộ phận / Kế toán', 'Manager / Finance (Checker)', '部门主管/财务', '承認者・経理', '승인자·재무')[locale], view, review, view, deny],
        [L5('Nhân viên xem báo cáo', 'Viewer / Auditor', '只读/审计', '閲覧・監査', '조회·감사')[locale], deny, deny, view, deny],
      ];
      return {
        valid: true,
        errors: [],
        summary: L5(`Ma trận phân quyền cho "${domain}" đã tách biệt người lập và người duyệt.`, `Permission matrix for "${domain}" enforces maker-checker separation.`, `“${domain}”权限矩阵已落实制单与审批分离。`, `「${domain}」の権限表は起案と承認を分離しています。`, `"${domain}" 권한 매트릭스는 요청과 승인을 분리 적용합니다.`),
        rows: [{ key: 'roles', label: L5('Số nhóm vai trò', 'Role tiers', '角色层级', 'ロール数', '역할 수'), value: '4', numericValue: 4, highlight: true }],
        table: {
          headers: [
            L5('Vai trò', 'Role', '角色', 'ロール', '역할'),
            L5('Tạo mới', 'Create', '创建', '作成', '생성'),
            L5('Phê duyệt', 'Approve', '审批', '承認', '승인'),
            L5('Xem dữ liệu', 'Read', '查看', '閲覧', '조회'),
            L5('Sửa cấu hình', 'Configure', '配置', '設定変更', '설정 변경'),
          ],
          rows,
        },
      };
    },
  },
  {
    id: 'T040',
    slug: 'org-chart-generator',
    category: 'hr',
    title: L5('Tạo sơ đồ tổ chức', 'Org Chart Generator', '组织架构图生成器', '組織図テキスト作成', '조직도 생성기'),
    shortDesc: L5('Sinh cấu trúc phân cấp phòng ban rõ tuyến báo cáo và quy mô nhân sự.', 'Generate a hierarchical text org chart with reporting lines and headcount.', '生成汇报线与人数清晰的组织架构草案。', 'レポートラインと人員構成の組織図案を作成します。', '보고 라인과 인원 구성이 포함된 조직도를 생성합니다.'),
    guide: L5('Nhập tên doanh nghiệp và các phòng ban cách nhau bởi dấu phẩy.', 'Enter company name and comma-separated departments.', '输入公司名称及用逗号分隔的部门名称。', '会社名と部門名（カンマ区切り）を入力してください。', '회사명과 부서명(쉼표 구분)을 입력하세요.'),
    formula: 'CEO → Executive Team → Functional Departments',
    inputs: [
      { key: 'company', label: L5('Tên doanh nghiệp', 'Company name', '企业名称', '企業名', '회사명'), type: 'text', defaultValue: 'Công ty Mẫu BIZBOX' },
      { key: 'depts', label: L5('Các phòng ban (dấu phẩy)', 'Departments (comma-separated)', '部门（逗号分隔）', '部門（カンマ区切り）', '부서 (쉼표 구분)'), type: 'text', defaultValue: 'Kinh doanh, Mua hàng, Vận hành, Tài chính, Nhân sự, Công nghệ' },
      { key: 'totalSeats', label: L5('Tổng nhân sự dự kiến', 'Total headcount', '总人数', '総人員', '총 인원'), type: 'number', defaultValue: 60, min: 1 },
    ],
    sampleValues: { company: 'Công ty Mẫu BIZBOX', depts: 'Kinh doanh, Mua hàng, Vận hành, Tài chính, Nhân sự, Công nghệ', totalSeats: 60 },
    relatedIds: ['T036', 'T039', 'T048'],
    commerceLinks: [{ label: L5('Thiết lập định danh doanh nghiệp', 'Unified Business ID', '统一企业身份', '統合ビジネスID', '통합 기업 ID'), path: '/super-id', kind: 'commerce' }],
    compute: (v, locale) => {
      const company = str(v, 'company', 'Company');
      const depts = str(v, 'depts').split(',').map((s) => s.trim()).filter(Boolean);
      const total = Math.max(1, Math.round(num(v, 'totalSeats', 10)));
      if (!depts.length) return errResult(L5('Cần ít nhất 1 phòng ban.', 'Provide at least one department.', '请至少输入一个部门。', '部門を1つ以上入力してください。', '부서를 1개 이상 입력하세요.'));
      const perDept = Math.floor((total - 1) / depts.length);
      const lines = [`[${company}]`, `└── ${L5('Ban Giám đốc (1)', 'Executive Leadership (1)', '管理层 (1)', '経営陣 (1)', '경영진 (1)')[locale]}`];
      depts.forEach((d, i) => {
        const prefix = i === depts.length - 1 ? '    └── ' : '    ├── ';
        lines.push(`${prefix}${d} (${Math.max(1, perDept)})`);
      });
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã dựng sơ đồ ${depts.length} phòng ban cho ${total} nhân sự.`, `Generated org chart with ${depts.length} departments (${total} staff).`, `已生成含 ${depts.length} 个部门（${total} 人）的组织架构。`, `${depts.length} 部門（${total} 名）の組織図を作成しました。`, `${depts.length}개 부서(${total}명) 조직도를 생성했습니다.`),
        rows: [{ key: 'depts', label: L5('Số phòng ban', 'Departments', '部门数', '部門数', '부서 수'), value: `${depts.length}`, numericValue: depts.length, highlight: true }],
        generatedText: lines.join('\n'),
      };
    },
  },

  // ================= MARKETING & SALES (T041 - T050) =================
  {
    id: 'T041',
    slug: 'cac-calculator',
    category: 'marketing',
    title: L5('Tính chi phí thu hút khách hàng', 'CAC Calculator', '获客成本计算', '顧客獲得単価計算', '고객획득비용(CAC) 계산기'),
    shortDesc: L5('Đo chi phí tiếp thị và bán hàng bình quân để có một khách hàng mới.', 'Calculate total sales & marketing cost per newly acquired customer.', '测算每获取一名新客户的综合营销与销售成本。', '新規顧客1社あたりの獲得コストを算出します。', '신규 고객 1명 확보에 소요되는 비용을 계산합니다.'),
    guide: L5('Nhập tổng chi phí tiếp thị, chi phí đội bán hàng và số khách mới ký hợp đồng.', 'Enter marketing spend, sales cost, and new customers won.', '输入营销支出、销售成本与新增客户数。', 'マーケティング費・営業費・新規獲得数を入力してください。', '마케팅비, 영업비, 신규 고객 수를 입력하세요.'),
    formula: 'CAC = (MarketingSpend + SalesCost) / NewCustomers',
    inputs: [
      { key: 'mkt', label: L5('Chi phí tiếp thị', 'Marketing spend', '营销费用', 'マーケティング費', '마케팅 비용'), type: 'number', defaultValue: 85000000, min: 0, unit: U_VND },
      { key: 'sales', label: L5('Chi phí bán hàng', 'Sales cost', '销售费用', '営業費用', '영업 비용'), type: 'number', defaultValue: 65000000, min: 0, unit: U_VND },
      { key: 'customers', label: L5('Số khách hàng mới', 'New customers', '新增客户数', '新規顧客数', '신규 고객 수'), type: 'number', defaultValue: 30, min: 1 },
    ],
    sampleValues: { mkt: 85000000, sales: 65000000, customers: 30 },
    relatedIds: ['T042', 'T043', 'T044'],
    commerceLinks: [{ label: L5('Phát triển mạng lưới B2B', 'Network growth hub', '网络增长中心', 'ネットワーク拡大', '네트워크 성장'), path: '/network-growth', kind: 'network' }],
    compute: (v, locale) => {
      const total = num(v, 'mkt') + num(v, 'sales');
      const cust = num(v, 'customers');
      if (cust <= 0 || total < 0) return errResult(L5('Số khách hàng mới phải lớn hơn 0.', 'New customers must be > 0.', '新增客户数须大于0。', '新規顧客数は0超にしてください。', '신규 고객 수는 0보다 커야 합니다.'));
      const cac = total / cust;
      return {
        valid: true,
        errors: [],
        summary: L5(`Chi phí thu hút 1 khách mới: ${fmtMoneyVnd(cac, locale)}.`, `CAC: ${fmtMoneyVnd(cac, locale)} per customer.`, `获客成本：${fmtMoneyVnd(cac, locale)} / 客户。`, `顧客獲得単価: ${fmtMoneyVnd(cac, locale)} / 社。`, `고객획득비용(CAC): ${fmtMoneyVnd(cac, locale)} / 사.`),
        rows: [
          { key: 'total', label: L5('Tổng ngân sách tiếp thị & bán hàng', 'Total acquisition spend', '总获客支出', '獲得費合計', '총 획득 비용'), value: fmtMoneyVnd(total, locale), numericValue: total },
          { key: 'cac', label: L5('Chi phí / khách mới', 'CAC', '单客获取成本', '顧客獲得単価', '고객당 획득비'), value: fmtMoneyVnd(cac, locale), numericValue: cac, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T042',
    slug: 'clv-calculator',
    category: 'marketing',
    title: L5('Tính giá trị vòng đời khách hàng', 'Customer Lifetime Value', '客户终身价值计算', '顧客生涯価値計算', '고객생애가치(CLV) 계산기'),
    shortDesc: L5('Ước tính tổng lợi nhuận gộp một khách hàng đóng góp trong toàn vòng đời.', 'Estimate gross profit generated across a customer relationship.', '测算单个客户全周期贡献的毛利总额。', '顧客との関係期間全体でもたらす粗利総額を算出します。', '고객 유지 기간 동안 창출되는 총 매출총이익을 계산합니다.'),
    guide: L5('Dùng kèm công cụ CAC (T041) để kiểm tra tỷ lệ giá trị/chi phí ≥ 3.', 'Pair with CAC (T041) to aim for a healthy LTV:CAC ratio.', '配合获客成本工具核验健康比值。', 'CACツールと併せて健全な比率を確認してください。', 'CAC(T041)와 함께 건전한 비율을 확인하세요.'),
    formula: 'LTV = AvgOrder × Freq/yr × Years × Margin%',
    inputs: [
      { key: 'aov', label: L5('Giá trị đơn hàng TB', 'Avg order value', '平均客单价', '平均注文額', '평균 주문액'), type: 'number', defaultValue: 18000000, min: 0, unit: U_VND },
      { key: 'freq', label: L5('Số lần mua / năm', 'Orders / year', '年复购次数', '年間購入回数', '연 구매 횟수'), type: 'number', defaultValue: 4, min: 0 },
      { key: 'years', label: L5('Thời gian gắn bó (năm)', 'Retention years', '平均留存年数', '継続年数', '유지 연수'), type: 'number', defaultValue: 3, min: 0 },
      { key: 'marginPct', label: L5('Biên lợi nhuận gộp (%)', 'Gross margin %', '毛利率 %', '粗利率 %', '매출총이익률 %'), type: 'number', defaultValue: 32, min: 0, max: 100 },
    ],
    sampleValues: { aov: 18000000, freq: 4, years: 3, marginPct: 32 },
    relatedIds: ['T041', 'T043', 'T003'],
    commerceLinks: [{ label: L5('Quản lý khách hàng riêng tư', 'Private CRM', '私有客户管理', 'プライベートCRM', '프라이빗 CRM'), path: '/crm', kind: 'network' }],
    compute: (v, locale) => {
      const aov = num(v, 'aov');
      const freq = num(v, 'freq');
      const yrs = num(v, 'years');
      const m = num(v, 'marginPct');
      if ([aov, freq, yrs, m].some((x) => !Number.isFinite(x) || x < 0)) {
        return errResult(L5('Các tham số phải không âm.', 'Inputs must be non-negative.', '输入参数须为非负。', '0以上の数値を入力してください。', '0 이상의 값을 입력하세요.'));
      }
      const rev = aov * freq * yrs;
      const ltv = rev * (m / 100);
      return {
        valid: true,
        errors: [],
        summary: L5(`Giá trị vòng đời khách hàng (lãi gộp): ${fmtMoneyVnd(ltv, locale)}.`, `Customer lifetime gross profit: ${fmtMoneyVnd(ltv, locale)}.`, `客户终身毛利价值：${fmtMoneyVnd(ltv, locale)}。`, `顧客生涯価値（粗利）: ${fmtMoneyVnd(ltv, locale)}。`, `고객생애가치(매출총이익): ${fmtMoneyVnd(ltv, locale)}.`),
        rows: [
          { key: 'rev', label: L5('Tổng doanh thu vòng đời', 'Lifetime revenue', '生命周期总营收', '累計売上', '누적 매출'), value: fmtMoneyVnd(rev, locale), numericValue: rev },
          { key: 'ltv', label: L5('Giá trị vòng đời (lãi gộp)', 'LTV (gross profit)', '终身毛利价值', 'LTV（粗利ベース）', 'LTV(총이익 기준)'), value: fmtMoneyVnd(ltv, locale), numericValue: ltv, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T043',
    slug: 'conversion-rate-calculator',
    category: 'marketing',
    title: L5('Tính tỷ lệ chuyển đổi', 'Conversion Rate', '转化率计算', 'コンバージョン率計算', '전환율 계산기'),
    shortDesc: L5('Đo hiệu suất chuyển đổi từ lượt truy cập hoặc khách tiềm năng thành đơn hàng.', 'Measure conversion rate from visits/leads to closed deals.', '测算访客或线索转化为成交订单的比率。', '流入・リードから成約への転換率を算出します。', '방문/리드 대비 거래 전환율을 계산합니다.'),
    guide: L5('Nhập tổng lượt tiếp cận/đầu vào (> 0) và số chuyển đổi thành công.', 'Enter total visitors/leads (> 0) and completed conversions.', '输入总访客/线索数（>0）和成交数。', '総母数（0超）と成約件数を入力してください。', '총 방문/리드 수(0 초과)와 전환 건수를 입력하세요.'),
    formula: 'CVR% = (Conversions / TotalLeads) × 100',
    inputs: [
      { key: 'leads', label: L5('Tổng lượt truy cập / đầu mối', 'Visitors / leads', '总访客/线索', '母数・リード数', '방문/리드 수'), type: 'number', defaultValue: 1200, min: 1 },
      { key: 'converted', label: L5('Số chuyển đổi thành công', 'Conversions', '成交数', '成約件数', '전환 건수'), type: 'number', defaultValue: 48, min: 0 },
    ],
    sampleValues: { leads: 1200, converted: 48 },
    relatedIds: ['T041', 'T044', 'T045'],
    commerceLinks: [{ label: L5('Sàn nhu cầu & báo giá', 'Demand exchange', '需求大厅', '需要交換', '수요 거래소'), path: '/demand', kind: 'rfq' }],
    compute: (v, locale) => {
      const leads = num(v, 'leads');
      const conv = num(v, 'converted');
      if (leads <= 0 || conv < 0) return errResult(L5('Tổng đầu mối phải > 0.', 'Total leads must be > 0.', '总线索数须大于0。', '母数は0超にしてください。', '총 리드 수는 0보다 커야 합니다.'));
      const rate = (conv / leads) * 100;
      return {
        valid: true,
        errors: [],
        summary: L5(`Tỷ lệ chuyển đổi đạt ${fmtPct(rate, locale)}.`, `Conversion rate: ${fmtPct(rate, locale)}.`, `转化率为 ${fmtPct(rate, locale)}。`, `転換率: ${fmtPct(rate, locale)}。`, `전환율: ${fmtPct(rate, locale)}.`),
        rows: [
          { key: 'rate', label: L5('Tỷ lệ chuyển đổi', 'Conversion rate', '转化率', 'コンバージョン率', '전환율'), value: fmtPct(rate, locale), numericValue: rate, highlight: true },
          { key: 'ratio', label: L5('Cần trung bình bao nhiêu đầu mối / 1 đơn', 'Leads per 1 deal', '每成交1单所需线索', '1成約あたり母数', '1건당 필요 리드'), value: conv > 0 ? fmtNum(leads / conv, locale, 1) : '—' },
        ],
      };
    },
  },
  {
    id: 'T044',
    slug: 'roas-calculator',
    category: 'marketing',
    title: L5('Tính hiệu quả quảng cáo', 'ROAS Calculator', '广告回报率计算', '広告費用対効果計算', '광고 수익률(ROAS) 계산기'),
    shortDesc: L5('Đo doanh thu thu về trên mỗi đồng chi phí quảng cáo.', 'Measure revenue generated per unit of advertising spend.', '衡量每单位广告投入带来的营收倍数。', '広告費1単位あたりの売上創出額を算出します。', '광고비 대비 매출 효율(ROAS)을 계산합니다.'),
    guide: L5('Nhập doanh thu quy gán cho chiến dịch và ngân sách quảng cáo đã chi.', 'Enter attributed campaign revenue and total ad spend.', '输入活动归因营收与广告总支出。', '広告経由売上と広告費を入力してください。', '캠페인 귀속 매출과 광고 집행액을 입력하세요.'),
    formula: 'ROAS = Revenue / AdSpend',
    inputs: [
      { key: 'revenue', label: L5('Doanh thu từ quảng cáo', 'Attributed revenue', '广告带来营收', '広告経由売上', '광고 매출'), type: 'number', defaultValue: 420000000, min: 0, unit: U_VND },
      { key: 'adSpend', label: L5('Chi phí quảng cáo', 'Ad spend', '广告支出', '広告費', '광고비'), type: 'number', defaultValue: 75000000, min: 1, unit: U_VND },
    ],
    sampleValues: { revenue: 420000000, adSpend: 75000000 },
    relatedIds: ['T006', 'T041', 'T045'],
    commerceLinks: [{ label: L5('Trung tâm quảng cáo BIZBOX', 'Advertising center', '广告中心', '広告センター', '광고 센터'), path: '/ads', kind: 'commerce' }],
    compute: (v, locale) => {
      const rev = num(v, 'revenue');
      const spend = num(v, 'adSpend');
      if (rev < 0 || spend <= 0) return errResult(L5('Chi phí quảng cáo phải lớn hơn 0.', 'Ad spend must be > 0.', '广告支出须大于0。', '広告費は0超にしてください。', '광고비는 0보다 커야 합니다.'));
      const roas = rev / spend;
      return {
        valid: true,
        errors: [],
        summary: L5(`ROAS: ${fmtNum(roas, locale, 2)}× (${fmtPct(roas * 100, locale, 0)}).`, `ROAS: ${fmtNum(roas, locale, 2)}× (${fmtPct(roas * 100, locale, 0)}).`, `广告回报倍数：${fmtNum(roas, locale, 2)}×（${fmtPct(roas * 100, locale, 0)}）。`, `ROAS: ${fmtNum(roas, locale, 2)}倍（${fmtPct(roas * 100, locale, 0)}）。`, `ROAS: ${fmtNum(roas, locale, 2)}배 (${fmtPct(roas * 100, locale, 0)}).`),
        rows: [
          { key: 'roas', label: L5('Hệ số hoàn vốn quảng cáo', 'ROAS multiple', '广告回报倍数', 'ROAS倍率', 'ROAS 배수'), value: `${fmtNum(roas, locale, 2)}×`, numericValue: roas, highlight: true },
          { key: 'pct', label: L5('Tỷ lệ doanh thu / chi phí', 'Return percentage', '回报百分比', '回収率', '회수율'), value: fmtPct(roas * 100, locale, 1), numericValue: roas * 100 },
        ],
      };
    },
  },
  {
    id: 'T045',
    slug: 'marketing-budget-calculator',
    category: 'marketing',
    title: L5('Tính ngân sách tiếp thị', 'Marketing Budget', '营销预算规划', 'マーケティング予算計算', '마케팅 예산 계산기'),
    shortDesc: L5('Phân bổ ngân sách tiếp thị theo % doanh thu mục tiêu cho các kênh chính.', 'Allocate target-revenue marketing budget across core B2B channels.', '按目标营收占比分配B2B核心营销渠道预算。', '目標売上比率で主要チャネル別に予算を配分します。', '목표 매출 비율로 주요 채널별 마케팅 예산을 배분합니다.'),
    guide: L5('Nhập doanh thu mục tiêu năm và tỷ lệ chi phí tiếp thị đề xuất.', 'Enter annual revenue target and planned marketing %.', '输入年度营收目标和计划营销占比。', '年間目標売上とマーケティング比率を入力してください。', '연간 목표 매출과 마케팅 비율을 입력하세요.'),
    formula: 'AnnualBudget = TargetRevenue × Budget%/100',
    inputs: [
      { key: 'targetRev', label: L5('Doanh thu mục tiêu / năm', 'Annual revenue target', '年度营收目标', '年間売上目標', '연 매출 목표'), type: 'number', defaultValue: 6000000000, min: 0, unit: U_VND },
      { key: 'pct', label: L5('Tỷ lệ ngân sách tiếp thị (%)', 'Marketing % of revenue', '营销占营收比 %', '売上比率 %', '매출 대비 비율 %'), type: 'number', defaultValue: 6, min: 0, max: 50 },
    ],
    sampleValues: { targetRev: 6000000000, pct: 6 },
    relatedIds: ['T041', 'T044', 'T050'],
    commerceLinks: [{ label: L5('Sự kiện giao thương & triển lãm', 'Trade events', '商业活动与展会', '商談イベント', '비즈니스 행사'), path: '/events', kind: 'network' }],
    compute: (v, locale) => {
      const rev = num(v, 'targetRev');
      const pct = num(v, 'pct');
      if (rev < 0 || pct < 0) return errResult(L5('Giá trị phải không âm.', 'Values must be non-negative.', '输入须非负。', '0以上を入力してください。', '0 이상을 입력하세요.'));
      const total = (rev * pct) / 100;
      return {
        valid: true,
        errors: [],
        summary: L5(`Ngân sách tiếp thị đề xuất: ${fmtMoneyVnd(total, locale)}/năm (${fmtMoneyVnd(total / 12, locale)}/tháng).`, `Budget: ${fmtMoneyVnd(total, locale)}/yr (${fmtMoneyVnd(total / 12, locale)}/mo).`, `建议营销预算：${fmtMoneyVnd(total, locale)}/年。`, `推奨予算: ${fmtMoneyVnd(total, locale)}/年。`, `권장 예산: ${fmtMoneyVnd(total, locale)}/년.`),
        rows: [
          { key: 'total', label: L5('Tổng ngân sách năm', 'Annual budget', '年度总预算', '年間予算', '연간 예산'), value: fmtMoneyVnd(total, locale), numericValue: total, highlight: true },
          { key: 'digital', label: L5('Kênh số & nội dung (40%)', 'Digital & content (40%)', '数字与内容 (40%)', 'デジタル・制作 (40%)', '디지털·콘텐츠 (40%)'), value: fmtMoneyVnd(total * 0.4, locale), numericValue: total * 0.4 },
          { key: 'events', label: L5('Sự kiện & kết nối đối tác (35%)', 'Events & partnerships (35%)', '展会与合作 (35%)', '展示会・提携 (35%)', '행사·제휴 (35%)'), value: fmtMoneyVnd(total * 0.35, locale), numericValue: total * 0.35 },
          { key: 'brand', label: L5('Thương hiệu & tài liệu (25%)', 'Brand & collateral (25%)', '品牌物料 (25%)', 'ブランド資材 (25%)', '브랜드·자료 (25%)'), value: fmtMoneyVnd(total * 0.25, locale), numericValue: total * 0.25 },
        ],
      };
    },
  },
  {
    id: 'T046',
    slug: 'qr-code-generator',
    category: 'marketing',
    title: L5('Tạo mã QR', 'QR Code Generator', '二维码生成器', 'QRコード作成', 'QR 코드 생성기'),
    shortDesc: L5('Tạo nhãn QR trực quan cho sản phẩm, tài sản hoặc đường dẫn hồ sơ.', 'Create deterministic inline QR labels for assets, SKUs, or profile links.', '为资产、产品或企业档案生成二维码标签。', '資産・SKU・プロフィール用のQRラベルを生成します。', '자산, 상품, 프로필 링크용 QR 라벨을 생성합니다.'),
    guide: L5('Nhập mã tài sản, SKU hoặc đường dẫn URL để hiển thị nhãn QR ngay lập tức.', 'Enter any asset code, SKU, or URL to render an instant SVG QR label.', '输入资产编码、SKU或链接即可实时生成。', '資産コードやURLを入力すると即時プレビューされます。', '자산 코드, SKU, URL을 입력하면 즉시 생성됩니다.'),
    formula: 'Offline SVG QR pattern preview',
    inputs: [
      { key: 'payload', label: L5('Nội dung mã hóa (URL / mã SKU)', 'Payload text or URL', '编码内容（链接/编码）', 'コード内容（URL/SKU）', '입력 내용 (URL/SKU)'), type: 'text', defaultValue: 'https://bizbox-nine.vercel.app/business-360' },
      { key: 'label', label: L5('Nhãn hiển thị kèm theo', 'Display caption', '标签备注', 'ラベル表示名', '표시 라벨'), type: 'text', defaultValue: 'BIZBOX-360-ASSET' },
    ],
    sampleValues: { payload: 'https://bizbox-nine.vercel.app/business-360', label: 'BIZBOX-360-ASSET' },
    relatedIds: ['T047', 'T048'],
    commerceLinks: [{ label: L5('Mở hồ sơ doanh nghiệp 360', 'Open Business 360', '打开企业360档案', '企業360を見る', '비즈니스 360 열기'), path: '/business-360', kind: 'directory' }],
    disclaimer: L5('Nhãn QR tạo trực tiếp trên trình duyệt phục vụ minh họa nhãn tài sản và chia sẻ nhanh.', 'Rendered offline in-browser for visual labeling and quick demo previews.', '浏览器本地离线生成，用于资产标识与演示预览。', 'ブラウザ内でオフライン生成するラベルプレビューです。', '브라우저에서 오프라인으로 생성되는 라벨 미리보기입니다.'),
    compute: (v) => {
      const payload = str(v, 'payload');
      const label = str(v, 'label', payload);
      if (!payload) return errResult(L5('Vui lòng nhập nội dung cần tạo mã QR.', 'Please enter text or URL to encode.', '请输入需要编码的内容。', 'コード化する文字列を入力してください。', 'QR에 담을 내용을 입력하세요.'));
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã tạo nhãn QR cho "${label}".`, `QR label ready for "${label}".`, `已生成“${label}”二维码标签。`, `「${label}」のQRラベルを生成しました。`, `"${label}" QR 라벨이 생성되었습니다.`),
        rows: [
          { key: 'len', label: L5('Độ dài dữ liệu', 'Payload length', '内容长度', '文字数', '길이'), value: `${payload.length}`, numericValue: payload.length },
        ],
        qrPayload: payload,
        generatedText: payload,
      };
    },
  },
  {
    id: 'T047',
    slug: 'digital-business-card',
    category: 'marketing',
    title: L5('Tạo danh thiếp điện tử', 'Digital Business Card', '电子名片生成器', 'デジタル名刺作成', '디지털 명함 생성기'),
    shortDesc: L5('Tạo nội dung danh thiếp chuẩn vCard 3.0 kèm nhãn QR chia sẻ nhanh.', 'Generate a standards-compliant vCard 3.0 block with QR label.', '生成标准 vCard 3.0 电子名片与二维码。', '標準vCard 3.0データとQRラベルを生成します。', '표준 vCard 3.0 데이터와 QR 라벨을 생성합니다.'),
    guide: L5('Chỉ đưa thông tin liên hệ được phép công khai vào danh thiếp điện tử.', 'Include only contact fields approved for public sharing.', '仅填写允许公开共享的联系信息。', '公開許可のある連絡先のみを入力してください。', '공개 허용된 연락처 정보만 입력하세요.'),
    formula: 'RFC vCard 3.0 text payload',
    inputs: [
      { key: 'fullName', label: L5('Họ và tên', 'Full name', '姓名', '氏名', '성명'), type: 'text', defaultValue: 'Nguyễn Minh Quân' },
      { key: 'title', label: L5('Chức danh', 'Job title', '职位', '役職', '직책'), type: 'text', defaultValue: 'Trưởng phòng Thu mua' },
      { key: 'company', label: L5('Doanh nghiệp', 'Company', '公司', '会社名', '회사명'), type: 'text', defaultValue: 'Công ty Mẫu Minh Quân' },
      { key: 'email', label: L5('Email công việc', 'Work email', '工作邮箱', '仕事用メール', '업무 이메일'), type: 'text', defaultValue: 'contact@example.vn' },
      { key: 'phone', label: L5('Số điện thoại công khai', 'Public phone', '公开电话', '公開電話番号', '공개 전화번호'), type: 'text', defaultValue: '+84 28 0000 0000' },
    ],
    sampleValues: { fullName: 'Nguyễn Minh Quân', title: 'Trưởng phòng Thu mua', company: 'Công ty Mẫu Minh Quân', email: 'contact@example.vn', phone: '+84 28 0000 0000' },
    relatedIds: ['T046', 'T048'],
    commerceLinks: [{ label: L5('Quản lý danh thiếp mạng lưới', 'Network cards', '名片网络', '名刺ネットワーク', '명함 네트워크'), path: '/cards', kind: 'network' }],
    compute: (v) => {
      const fn = str(v, 'fullName');
      const org = str(v, 'company');
      if (!fn) return errResult(L5('Họ và tên không được để trống.', 'Full name is required.', '姓名不能为空。', '氏名は必須です。', '성명은 필수입니다.'));
      const vcard = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${fn}`,
        `ORG:${org}`,
        `TITLE:${str(v, 'title')}`,
        `TEL:${str(v, 'phone')}`,
        `EMAIL:${str(v, 'email')}`,
        'END:VCARD',
      ].join('\n');
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã tạo danh thiếp điện tử vCard cho ${fn}.`, `Generated vCard 3.0 for ${fn}.`, `已为 ${fn} 生成电子名片。`, `${fn} 様のvCardを作成しました。`, `${fn}의 디지털 명함이 생성되었습니다.`),
        rows: [{ key: 'fmt', label: L5('Định dạng', 'Format', '格式', '形式', '형식'), value: 'vCard 3.0' }],
        generatedText: vcard,
        qrPayload: vcard,
      };
    },
  },
  {
    id: 'T048',
    slug: 'company-profile-draft',
    category: 'marketing',
    title: L5('Tạo hồ sơ giới thiệu doanh nghiệp', 'Company Profile Draft', '企业简介生成器', '会社案内ドラフト作成', '기업 소개서 초안 생성'),
    shortDesc: L5('Khởi tạo bản nháp hồ sơ giới thiệu năng lực doanh nghiệp chuẩn B2B.', 'Draft a crisp B2B capability profile ready for Business 360.', '快速生成标准B2B企业能力简介草稿。', 'B2B向け会社紹介ドラフトを作成します。', 'B2B 기업 역량 소개서 초안을 생성합니다.'),
    guide: L5('Nhập thông tin thực tế của doanh nghiệp; tránh ghi tuyên bố xác minh khi chưa có bằng chứng.', 'Enter factual details; avoid unverified claims without supporting evidence.', '请填写真实信息，勿添加未经证实的认证声明。', '事実情報のみ入力し、未確認の認証表記は避けてください。', '사실 정보만 입력하고 미검증 인증 문구는 제외하세요.'),
    formula: 'Structured B2B profile template',
    inputs: [
      { key: 'name', label: L5('Tên doanh nghiệp', 'Company name', '企业名称', '企業名', '기업명'), type: 'text', defaultValue: 'Công ty TNHH Sản xuất Mẫu An Phát' },
      { key: 'industry', label: L5('Lĩnh vực hoạt động', 'Industry sector', '所属行业', '業種', '산업 분야'), type: 'text', defaultValue: 'Nội thất văn phòng & thiết bị làm việc' },
      { key: 'city', label: L5('Khu vực / Tỉnh thành', 'City / Region', '城市/地区', '所在地', '지역'), type: 'text', defaultValue: 'TP.HCM & Bình Dương' },
      { key: 'strength', label: L5('Năng lực cốt lõi', 'Core capabilities', '核心能力', '強み・設備', '핵심 역량'), type: 'textarea', defaultValue: 'Cung ứng trực tiếp nhà máy, nhận đơn hàng theo dự án, hỗ trợ khảo sát mặt bằng và lắp đặt.' },
    ],
    sampleValues: { name: 'Công ty TNHH Sản xuất Mẫu An Phát', industry: 'Nội thất văn phòng & thiết bị làm việc', city: 'TP.HCM & Bình Dương', strength: 'Cung ứng trực tiếp nhà máy, nhận đơn hàng theo dự án, hỗ trợ khảo sát mặt bằng và lắp đặt.' },
    relatedIds: ['T046', 'T047', 'T049'],
    commerceLinks: [{ label: L5('Mở hồ sơ Business 360', 'Open Business 360', '打开企业360', '企業360を開く', '비즈니스 360 열기'), path: '/business-360', kind: 'directory' }],
    compute: (v, locale) => {
      const name = str(v, 'name');
      const ind = str(v, 'industry');
      const city = str(v, 'city');
      const strg = str(v, 'strength');
      if (!name) return errResult(L5('Cần nhập tên doanh nghiệp.', 'Company name is required.', '企业名称不能为空。', '企業名は必須です。', '기업명은 필수입니다.'));
      const draft = {
        vi: `HỒ SƠ GIỚI THIỆU DOANH NGHIỆP\n\nTên đơn vị: ${name}\nNgành nghề: ${ind}\nKhu vực phục vụ: ${city}\n\nNăng lực cốt lõi:\n${strg}\n\nTrạng thái hồ sơ: Bản nháp tự khai (cần đối chiếu bằng chứng trước khi gắn nhãn xác minh).`,
        en: `COMPANY PROFILE DRAFT\n\nCompany: ${name}\nIndustry: ${ind}\nService region: ${city}\n\nCore capabilities:\n${strg}\n\nProfile status: Self-declared draft (requires evidence verification before certification badges).`,
        zh: `企业简介草稿\n\n企业名称：${name}\n所属行业：${ind}\n服务地区：${city}\n\n核心能力：\n${strg}\n\n状态：企业自填草稿（需核验凭证后方可授予认证标识）。`,
        ja: `会社案内ドラフト\n\n企業名: ${name}\n業種: ${ind}\n対応エリア: ${city}\n\n強み・提供能力:\n${strg}\n\nステータス: 自己申告ドラフト（認証表示には証憑確認が必要）。`,
        ko: `기업 소개서 초안\n\n기업명: ${name}\n업종: ${ind}\n서비스 지역: ${city}\n\n핵심 역량:\n${strg}\n\n상태: 자체 작성 초안(인증 배지는 증빙 확인 후 부여).`,
      }[locale];
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã tạo bản nháp hồ sơ giới thiệu cho ${name}.`, `Profile draft created for ${name}.`, `已生成 ${name} 企业简介草稿。`, `${name} の会社案内ドラフトを作成しました。`, `${name} 기업 소개서 초안을 생성했습니다.`),
        rows: [{ key: 'chars', label: L5('Số ký tự', 'Characters', '字符数', '文字数', '글자 수'), value: `${draft.length}`, numericValue: draft.length, highlight: true }],
        generatedText: draft,
      };
    },
  },
  {
    id: 'T049',
    slug: 'product-copy-generator',
    category: 'marketing',
    title: L5('Tạo nội dung giới thiệu sản phẩm', 'Product Copy Generator', '产品文案生成器', '商品説明文作成', '상품 소개 문구 생성기'),
    shortDesc: L5('Tạo mô tả sản phẩm thương mại B2B rõ thông số, ứng dụng và bảo hành.', 'Generate concise B2B product descriptions with specs and MOQ.', '生成结构清晰的B2B产品卖点、规格与起订说明。', 'B2B向け製品仕様・用途・納期説明文を作成します。', 'B2B 상품 스펙, 용도, MOQ 안내 문구를 생성합니다.'),
    guide: L5('Điền tên sản phẩm, lợi ích nổi bật, số lượng tối thiểu và bảo hành.', 'Fill product name, key benefit, MOQ, and warranty.', '输入产品名、核心优势、起订量与质保。', '商品名・特長・MOQ・保証期間を入力してください。', '상품명, 장점, MOQ, 보증 기간을 입력하세요.'),
    formula: 'Structured B2B product card copy',
    inputs: [
      { key: 'product', label: L5('Tên sản phẩm', 'Product name', '产品名称', '商品名', '상품명'), type: 'text', defaultValue: 'Ghế lưới công thái học văn phòng' },
      { key: 'benefit', label: L5('Điểm nổi bật chính', 'Key benefit', '核心优势', '主な特長', '핵심 장점'), type: 'text', defaultValue: 'Đệm lưng điều chỉnh đa chiều, khung chịu tải bền bỉ' },
      { key: 'moq', label: L5('Số lượng tối thiểu (MOQ)', 'MOQ', '最小起订量', '最小発注数', '최소 주문 수량'), type: 'number', defaultValue: 10, min: 1 },
      { key: 'warranty', label: L5('Bảo hành (tháng)', 'Warranty (months)', '质保月数', '保証（月）', '보증(개월)'), type: 'number', defaultValue: 24, min: 0 },
    ],
    sampleValues: { product: 'Ghế lưới công thái học văn phòng', benefit: 'Đệm lưng điều chỉnh đa chiều, khung chịu tải bền bỉ', moq: 10, warranty: 24 },
    relatedIds: ['T048', 'T050', 'T001'],
    commerceLinks: [{ label: L5('Mở không gian nhà bán', 'Seller studio', '卖家工作台', 'セラースタジオ', '판매자 스튜디오'), path: '/seller', kind: 'commerce' }],
    compute: (v, locale) => {
      const prod = str(v, 'product');
      const ben = str(v, 'benefit');
      const moq = Math.max(1, Math.round(num(v, 'moq', 1)));
      const war = Math.max(0, Math.round(num(v, 'warranty', 0)));
      if (!prod) return errResult(L5('Tên sản phẩm không được trống.', 'Product name is required.', '产品名不能为空。', '商品名は必須です。', '상품명은 필수입니다.'));
      const text = {
        vi: `${prod}\n\n• Điểm nổi bật: ${ben}\n• Số lượng đặt tối thiểu: ${moq} đơn vị\n• Chính sách bảo hành tham khảo: ${war} tháng\n• Phù hợp: Đơn hàng văn phòng, dự án và đại lý phân phối.\n• Hành động: Gửi yêu cầu báo giá theo số lượng để nhận bảng giá bậc.`,
        en: `${prod}\n\n• Key benefit: ${ben}\n• Minimum order quantity: ${moq} units\n• Reference warranty: ${war} months\n• Best for: Corporate offices, fit-out projects, and resellers.\n• Next step: Submit an RFQ for tiered volume pricing.`,
        zh: `${prod}\n\n• 核心优势：${ben}\n• 最小起订量：${moq} 件\n• 参考质保期：${war} 个月\n• 适用场景：办公采购、工程项目及分销商。\n• 下一步：提交询价获取阶梯报价。`,
        ja: `${prod}\n\n・主な特長: ${ben}\n・最小発注数: ${moq}\n・参考保証期間: ${war} か月\n・対象: 法人オフィス・内装案件・代理店\n・次のステップ: 見積依頼より数量別価格をご確認ください。`,
        ko: `${prod}\n\n• 핵심 장점: ${ben}\n• 최소 주문 수량: ${moq}\n• 참고 보증 기간: ${war}개월\n• 적합 대상: 기업 사무실, 프로젝트, 유통사\n• 다음 단계: 견적 요청으로 수량별 단가를 확인하세요.`,
      }[locale];
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã tạo mô tả sản phẩm cho "${prod}".`, `Product copy generated for "${prod}".`, `已生成“${prod}”产品文案。`, `「${prod}」の説明文を作成しました。`, `"${prod}" 소개 문구가 생성되었습니다.`),
        rows: [{ key: 'moq', label: L5('MOQ ghi nhận', 'MOQ listed', '起订量', 'MOQ', 'MOQ'), value: `${moq}`, numericValue: moq }],
        generatedText: text,
      };
    },
  },
  {
    id: 'T050',
    slug: 'communication-plan-generator',
    category: 'marketing',
    title: L5('Tạo kế hoạch truyền thông', 'Communication Plan', '传播计划生成器', '広報計画テンプレート', '커뮤니케이션 계획 생성'),
    shortDesc: L5('Lập lịch truyền thông 4 tuần theo kênh, thông điệp và chỉ số theo dõi.', 'Create a 4-week campaign calendar with channels and target metrics.', '生成包含渠道、核心信息与指标的四周传播计划。', 'チャネル・訴求内容・KPI付きの4週間計画を作成します。', '채널, 메시지, KPI가 포함된 4주 홍보 계획을 생성합니다.'),
    guide: L5('Nhập tên chiến dịch và nhóm khách hàng mục tiêu.', 'Enter campaign name and target audience.', '输入活动名称和目标客群。', 'キャンペーン名と対象層を入力してください。', '캠페인명과 대상 고객을 입력하세요.'),
    formula: '4-week launch cadence (Teaser → Launch → Proof → Follow-up)',
    inputs: [
      { key: 'campaign', label: L5('Tên chiến dịch', 'Campaign name', '活动名称', 'キャンペーン名', '캠페인명'), type: 'text', defaultValue: 'Ra mắt bộ giải pháp văn phòng xanh' },
      { key: 'audience', label: L5('Khách hàng mục tiêu', 'Target audience', '目标客户', 'ターゲット層', '대상 고객'), type: 'text', defaultValue: 'Doanh nghiệp vừa và nhỏ tại TP.HCM & Hà Nội' },
    ],
    sampleValues: { campaign: 'Ra mắt bộ giải pháp văn phòng xanh', audience: 'Doanh nghiệp vừa và nhỏ tại TP.HCM & Hà Nội' },
    relatedIds: ['T045', 'T049', 'T038'],
    commerceLinks: [{ label: L5('Tạo & quản lý sự kiện', 'Events studio', '活动管理', 'イベント管理', '행사 관리'), path: '/event-studio', kind: 'network' }],
    compute: (v, locale) => {
      const camp = str(v, 'campaign', 'Campaign');
      const aud = str(v, 'audience', 'B2B Buyers');
      const rows = [
        [L5('Tuần 1', 'Week 1', '第1周', '第1週', '1주차')[locale], L5('Khởi động nhận diện', 'Awareness teaser', '预热造势', '認知告知', '사전 티저')[locale], L5('Bản tin + bài chia sẻ', 'Newsletter + article', '邮件与资讯', 'メルマガ・記事', '뉴스레터·콘텐츠')[locale], L5('Lượt xem', 'Reach / opens', '触达与打开率', '閲覧・開封数', '도달·열람')[locale]],
        [L5('Tuần 2', 'Week 2', '第2周', '第2週', '2주차')[locale], L5('Công bố chính thức', 'Official launch', '正式发布', '正式発表', '공식 론칭')[locale], L5('Trang đích + sự kiện trực tuyến', 'Landing page + webinar', '落地页与线上会', 'LP・ウェビナー', '랜딩페이지·웨비나')[locale], L5('Lượt đăng ký', 'Sign-ups', '报名数', '申込数', '등록 수')[locale]],
        [L5('Tuần 3', 'Week 3', '第3周', '第3週', '3주차')[locale], L5('Minh chứng ứng dụng', 'Case evidence', '案例验证', '導入事例紹介', '사례 검증')[locale], L5('Tài liệu + bản demo', 'Case brief + demo', '案例与演示', '事例・デモ', '사례·데모')[locale], L5('Yêu cầu báo giá', 'RFQ leads', '询价线索', '見積依頼数', '견적 요청')[locale]],
        [L5('Tuần 4', 'Week 4', '第4周', '第4週', '4주차')[locale], L5('Chăm sóc & tổng kết', 'Follow-up & review', '跟进复盘', 'フォロー・総括', '후속 및 회고')[locale], L5('Tư vấn 1-1 + báo cáo', '1:1 outreach + report', '一对一跟进', '個別案内・報告', '1:1 안내·리포트')[locale], L5('Tỷ lệ chuyển đổi', 'Conversion rate', '成交转化率', '成約率', '전환율')[locale]],
      ];
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã tạo lịch truyền thông 4 tuần cho "${camp}" hướng tới ${aud}.`, `4-week communication plan created for "${camp}" targeting ${aud}.`, `已为“${camp}”制定面向 ${aud} 的四周传播计划。`, `「${camp}」（対象: ${aud}）の4週間計画を作成しました。`, `"${camp}"(${aud}) 4주 계획을 생성했습니다.`),
        rows: [{ key: 'weeks', label: L5('Số giai đoạn', 'Weeks', '周期', '週数', '기간'), value: '4', numericValue: 4, highlight: true }],
        table: {
          headers: [L5('Tuần', 'Week', '周次', '週', '주차'), L5('Mục tiêu', 'Focus', '重点', '目的', '목표'), L5('Kênh', 'Channel', '渠道', 'チャネル', '채널'), L5('Chỉ số', 'Metric', '指标', 'KPI', '지표')],
          rows,
        },
      };
    },
  },

  // ================= INTERNATIONAL TRADE (T051 - T060) =================
  {
    id: 'T051',
    slug: 'currency-converter',
    category: 'trade',
    title: L5('Quy đổi tiền tệ', 'Currency Converter', '货币换算', '通貨換算', '통화 환산기'),
    shortDesc: L5('Quy đổi số tiền theo tỷ giá người dùng tự nhập (không dùng tỷ giá giả làm giá thật).', 'Convert amounts using a transparent user-entered exchange rate.', '按用户输入的汇率进行换算（不使用虚假实时汇率）。', 'ユーザー入力レートで透明に通貨換算します。', '사용자가 직접 입력한 환율로 투명하게 환산합니다.'),
    guide: L5('Nhập số tiền gốc, chọn cặp tiền tệ và điền tỷ giá hiện hành từ ngân hàng của bạn.', 'Enter amount, currency pair, and your bank or reference FX rate.', '输入金额、币种并填入银行或官方参考汇率。', '金額・通貨ペア・ご自身の参照レートを入力してください。', '금액, 통화 쌍, 기준 환율을 직접 입력하세요.'),
    formula: 'Converted = Amount × UserEnteredRate',
    inputs: [
      { key: 'amount', label: L5('Số tiền gốc', 'Source amount', '原始金额', '元金額', '원본 금액'), type: 'number', defaultValue: 10000, min: 0 },
      { key: 'from', label: L5('Mã tiền gốc', 'From currency', '源币种', '元通貨', '원본 통화'), type: 'select', defaultValue: 'USD', options: [{ value: 'USD', label: L5('USD', 'USD', 'USD', 'USD', 'USD') }, { value: 'KRW', label: L5('KRW', 'KRW', 'KRW', 'KRW', 'KRW') }, { value: 'JPY', label: L5('JPY', 'JPY', 'JPY', 'JPY', 'JPY') }, { value: 'CNY', label: L5('CNY', 'CNY', 'CNY', 'CNY', 'CNY') }, { value: 'VND', label: L5('VND', 'VND', 'VND', 'VND', 'VND') }] },
      { key: 'to', label: L5('Mã tiền đích', 'To currency', '目标币种', '先通貨', '대상 통화'), type: 'select', defaultValue: 'VND', options: [{ value: 'VND', label: L5('VND', 'VND', 'VND', 'VND', 'VND') }, { value: 'USD', label: L5('USD', 'USD', 'USD', 'USD', 'USD') }, { value: 'KRW', label: L5('KRW', 'KRW', 'KRW', 'KRW', 'KRW') }, { value: 'JPY', label: L5('JPY', 'JPY', 'JPY', 'JPY', 'JPY') }, { value: 'CNY', label: L5('CNY', 'CNY', 'CNY', 'CNY', 'CNY') }] },
      { key: 'rate', label: L5('Tỷ giá áp dụng (1 đơn vị gốc = ? đích)', 'User-entered rate', '自填汇率', '入力レート', '입력 환율'), type: 'number', defaultValue: 25000, min: 0.000001, step: 0.01 },
    ],
    sampleValues: { amount: 10000, from: 'USD', to: 'VND', rate: 25000 },
    relatedIds: ['T053', 'T056', 'T059'],
    commerceLinks: [{ label: L5('Kết nối Việt Nam – Hàn Quốc', 'VN–KR business connect', '越韩商业对接', '越韓ビジネス連携', '베트남–한국 연결'), path: '/vn-korea', kind: 'network' }],
    disclaimer: DISCLAIMER_FX,
    compute: (v, locale) => {
      const amount = num(v, 'amount');
      const rate = num(v, 'rate');
      const from = str(v, 'from', 'USD');
      const to = str(v, 'to', 'VND');
      if (amount < 0 || rate <= 0) return errResult(L5('Số tiền không âm và tỷ giá phải > 0.', 'Amount must be >= 0 and rate > 0.', '金额须非负且汇率须大于0。', '金額は0以上、レートは0超にしてください。', '금액은 0 이상, 환율은 0 초과여야 합니다.'));
      const converted = amount * rate;
      return {
        valid: true,
        errors: [],
        summary: L5(`${fmtNum(amount, locale, 2)} ${from} = ${fmtNum(converted, locale, 2)} ${to} (theo tỷ giá tự nhập).`, `${fmtNum(amount, locale, 2)} ${from} = ${fmtNum(converted, locale, 2)} ${to} (user-entered rate).`, `${fmtNum(amount, locale, 2)} ${from} = ${fmtNum(converted, locale, 2)} ${to}（按自填汇率）。`, `${fmtNum(amount, locale, 2)} ${from} = ${fmtNum(converted, locale, 2)} ${to}（入力レート）。`, `${fmtNum(amount, locale, 2)} ${from} = ${fmtNum(converted, locale, 2)} ${to} (입력 환율).`),
        rows: [
          { key: 'converted', label: L5('Giá trị quy đổi', 'Converted amount', '换算结果', '換算額', '환산 금액'), value: `${fmtNum(converted, locale, 2)} ${to}`, numericValue: converted, highlight: true },
          { key: 'inv', label: L5('Tỷ giá nghịch đảo', 'Inverse rate', '反向汇率', '逆レート', '역환율'), value: `1 ${to} = ${fmtNum(1 / rate, locale, 6)} ${from}` },
        ],
        disclaimer: DISCLAIMER_FX,
      };
    },
  },
  {
    id: 'T052',
    slug: 'unit-converter',
    category: 'trade',
    title: L5('Quy đổi đơn vị đo lường', 'Unit Converter', '计量单位换算', '単位換算', '단위 변환기'),
    shortDesc: L5('Chuyển đổi nhanh chiều dài, khối lượng và diện tích trong thương mại.', 'Convert common length, weight, and area trade units.', '快速换算贸易常用的长度、重量与面积单位。', '貿易で頻出の長さ・重さ・面積を相互変換します。', '무역에 자주 쓰이는 길이, 무게, 면적 단위를 변환합니다.'),
    guide: L5('Chọn nhóm đơn vị và nhập giá trị cần quy đổi.', 'Select conversion type and input quantity.', '选择换算类型并输入数值。', '変換種別と数値を入力してください。', '변환 유형과 수치를 입력하세요.'),
    formula: 'Standard SI & imperial conversion factors',
    inputs: [
      { key: 'value', label: L5('Giá trị cần đổi', 'Value', '数值', '数値', '값'), type: 'number', defaultValue: 100, min: 0 },
      {
        key: 'pair',
        label: L5('Cặp đơn vị', 'Conversion pair', '换算单位', '変換ペア', '변환 단위'),
        type: 'select',
        defaultValue: 'kg_lb',
        options: [
          { value: 'kg_lb', label: L5('Kilogram → Pound (lb)', 'kg → lb', '千克 → 磅', 'kg → lb', 'kg → lb') },
          { value: 'lb_kg', label: L5('Pound (lb) → Kilogram', 'lb → kg', '磅 → 千克', 'lb → kg', 'lb → kg') },
          { value: 'm_ft', label: L5('Mét → Feet (ft)', 'm → ft', '米 → 英尺', 'm → ft', 'm → ft') },
          { value: 'sqm_sqft', label: L5('m² → sq.ft', 'sqm → sqft', '平方米 → 平方英尺', '㎡ → sqft', '㎡ → sqft') },
          { value: 'in_cm', label: L5('Inch → Centimet', 'in → cm', '英寸 → 厘米', 'in → cm', 'in → cm') },
        ],
      },
    ],
    sampleValues: { value: 100, pair: 'kg_lb' },
    relatedIds: ['T054', 'T055'],
    commerceLinks: [{ label: L5('Danh bạ doanh nghiệp quốc tế', 'Global directory', '全球企业名录', 'グローバル名簿', '글로벌 디렉터리'), path: '/global-directory', kind: 'directory' }],
    compute: (v, locale) => {
      const val = num(v, 'value');
      const pair = str(v, 'pair', 'kg_lb');
      if (val < 0) return errResult(L5('Giá trị không được âm.', 'Value must be non-negative.', '数值须非负。', '0以上を入力してください。', '0 이상을 입력하세요.'));
      const map: Record<string, [number, string, string]> = {
        kg_lb: [2.20462262, 'kg', 'lb'],
        lb_kg: [0.45359237, 'lb', 'kg'],
        m_ft: [3.2808399, 'm', 'ft'],
        sqm_sqft: [10.7639104, 'm²', 'sq.ft'],
        in_cm: [2.54, 'in', 'cm'],
      };
      const [factor, uFrom, uTo] = map[pair] ?? map.kg_lb;
      const out = val * factor;
      return {
        valid: true,
        errors: [],
        summary: L5(`${fmtNum(val, locale, 3)} ${uFrom} = ${fmtNum(out, locale, 3)} ${uTo}.`, `${fmtNum(val, locale, 3)} ${uFrom} = ${fmtNum(out, locale, 3)} ${uTo}.`, `${fmtNum(val, locale, 3)} ${uFrom} = ${fmtNum(out, locale, 3)} ${uTo}。`, `${fmtNum(val, locale, 3)} ${uFrom} = ${fmtNum(out, locale, 3)} ${uTo}。`, `${fmtNum(val, locale, 3)} ${uFrom} = ${fmtNum(out, locale, 3)} ${uTo}.`),
        rows: [{ key: 'out', label: L5('Kết quả quy đổi', 'Converted value', '换算结果', '変換結果', '변환 결과'), value: `${fmtNum(out, locale, 3)} ${uTo}`, numericValue: out, highlight: true }],
      };
    },
  },
  {
    id: 'T053',
    slug: 'import-landed-cost',
    category: 'trade',
    title: L5('Tính chi phí nhập khẩu', 'Import Cost Estimator', '进口到岸成本估算', '輸入着地コスト試算', '수입 원가 계산기'),
    shortDesc: L5('Tổng hợp trị giá CIF, thuế nhập khẩu, thuế GTGT khâu nhập và phí cảng.', 'Combine CIF value, user-entered duty rate, import VAT, and port fees.', '汇总CIF货值、自填关税、进口增值税与港杂费。', 'CIF金額・入力関税率・輸入VAT・港湾諸費用を合算します。', 'CIF 가액, 관세율, 수입 부가세, 통관비를 합산합니다.'),
    guide: L5('Tất cả thuế suất do người dùng tự tra cứu mã HS và nhập vào.', 'Always enter statutory duty/VAT rates based on verified HS codes.', '请根据核验后的HS编码自行填入适用税率。', 'HSコード確認済みの税率をご入力ください。', '검증된 HS 코드 기준 세율을 직접 입력하세요.'),
    formula: 'Landed = CIF + Duty + ImportVAT + LocalPortFees',
    inputs: [
      { key: 'cif', label: L5('Trị giá hàng theo CIF', 'CIF value', 'CIF货值', 'CIF金額', 'CIF 가액'), type: 'number', defaultValue: 500000000, min: 0, unit: U_VND },
      { key: 'dutyPct', label: L5('Thuế suất nhập khẩu (%)', 'Import duty %', '进口关税率 %', '関税率 %', '관세율 %'), type: 'number', defaultValue: 5, min: 0, max: 100 },
      { key: 'vatPct', label: L5('Thuế GTGT khâu nhập (%)', 'Import VAT %', '进口增值税率 %', '輸入VAT率 %', '수입 부가세율 %'), type: 'number', defaultValue: 10, min: 0, max: 50 },
      { key: 'portFees', label: L5('Phí thông quan & lưu bãi', 'Clearance & port fees', '清关与港杂费', '通関・港湾費用', '통관·항만비'), type: 'number', defaultValue: 18500000, min: 0, unit: U_VND },
    ],
    sampleValues: { cif: 500000000, dutyPct: 5, vatPct: 10, portFees: 18500000 },
    relatedIds: ['T051', 'T054', 'T056'],
    commerceLinks: [{ label: L5('Tìm đơn vị logistics & thông quan', 'Find customs brokers', '查找报关物流', '通関・物流を探す', '통관·물류 찾기'), path: '/services', kind: 'services' }],
    disclaimer: L5('Thuế suất nhập khẩu phụ thuộc mã HS và hiệp định thương mại; cần đối chiếu hải quan trước khi chốt chi phí.', 'Actual import duties depend on HS classification and trade agreements; confirm with customs broker.', '实际关税取决于HS编码与自贸协定，请以报关核验为准。', '実際の関税はHSコードおよびFTA適用有無によります。', '실제 관세는 HS 코드 및 FTA 협정에 따라 달라집니다.'),
    compute: (v, locale) => {
      const cif = num(v, 'cif');
      const d = num(v, 'dutyPct');
      const vat = num(v, 'vatPct');
      const port = num(v, 'portFees');
      if ([cif, d, vat, port].some((x) => !Number.isFinite(x) || x < 0)) {
        return errResult(L5('Tất cả giá trị phải không âm.', 'All inputs must be non-negative.', '所有数值须非负。', '全項目0以上で入力してください。', '모든 값은 0 이상이어야 합니다.'));
      }
      const dutyAmt = (cif * d) / 100;
      const vatAmt = ((cif + dutyAmt) * vat) / 100;
      const landed = cif + dutyAmt + vatAmt + port;
      return {
        valid: true,
        errors: [],
        summary: L5(`Tổng chi phí về kho dự kiến: ${fmtMoneyVnd(landed, locale)}.`, `Estimated landed cost: ${fmtMoneyVnd(landed, locale)}.`, `预计完税到岸总成本：${fmtMoneyVnd(landed, locale)}。`, `輸入着地総額目安: ${fmtMoneyVnd(landed, locale)}。`, `예상 수입 총 원가: ${fmtMoneyVnd(landed, locale)}.`),
        rows: [
          { key: 'duty', label: L5('Tiền thuế nhập khẩu', 'Import duty', '关税额', '関税額', '관세액'), value: fmtMoneyVnd(dutyAmt, locale), numericValue: dutyAmt },
          { key: 'vat', label: L5('Thuế GTGT khâu nhập', 'Import VAT', '进口增值税', '輸入VAT', '수입 부가세'), value: fmtMoneyVnd(vatAmt, locale), numericValue: vatAmt },
          { key: 'port', label: L5('Phí cảng & thông quan', 'Port & clearance', '港杂与清关费', '港湾・通関費', '항만·통관비'), value: fmtMoneyVnd(port, locale), numericValue: port },
          { key: 'landed', label: L5('Tổng chi phí nhập về kho', 'Total landed cost', '总到岸成本', '着地総コスト', '총 도착 원가'), value: fmtMoneyVnd(landed, locale), numericValue: landed, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T054',
    slug: 'cbm-calculator',
    category: 'trade',
    title: L5('Tính thể tích hàng hóa', 'Cargo Volume (CBM)', '货物体积计算', '貨物容積(CBM)計算', '화물 부피(CBM) 계산기'),
    shortDesc: L5('Tính tổng số khối (m³) và khối lượng quy đổi hàng lẻ LCL.', 'Compute total cubic meters (CBM) for LCL freight bookings.', '计算拼箱海运总立方米体积（CBM）。', '混載貨物(LCL)の総容積(CBM)を算出します。', 'LCL 화물의 총 부피(CBM)를 계산합니다.'),
    guide: L5('Nhập kích thước một kiện (cm), số kiện và trọng lượng một kiện (kg).', 'Enter single carton dimensions (cm), count, and weight (kg).', '输入单箱尺寸（厘米）、箱数与单箱毛重（千克）。', '1箱の寸法（cm）・箱数・重量（kg）を入力してください。', '1박스 크기(cm), 수량, 중량(kg)을 입력하세요.'),
    formula: 'CBM = (L × W × H / 1,000,000) × Cartons',
    inputs: [
      { key: 'l', label: L5('Chiều dài (cm)', 'Length (cm)', '长 (cm)', '縦 (cm)', '가로 (cm)'), type: 'number', defaultValue: 60, min: 0 },
      { key: 'w', label: L5('Chiều rộng (cm)', 'Width (cm)', '宽 (cm)', '横 (cm)', '세로 (cm)'), type: 'number', defaultValue: 40, min: 0 },
      { key: 'h', label: L5('Chiều cao (cm)', 'Height (cm)', '高 (cm)', '高 (cm)', '높이 (cm)'), type: 'number', defaultValue: 45, min: 0 },
      { key: 'qty', label: L5('Số kiện hàng', 'Carton count', '箱数', '箱数', '박스 수'), type: 'number', defaultValue: 120, min: 1 },
      { key: 'kgEach', label: L5('Khối lượng 1 kiện (kg)', 'Weight per carton (kg)', '单箱重 (kg)', '1箱重量 (kg)', '박스당 중량 (kg)'), type: 'number', defaultValue: 14, min: 0 },
    ],
    sampleValues: { l: 60, w: 40, h: 45, qty: 120, kgEach: 14 },
    relatedIds: ['T014', 'T055', 'T053'],
    commerceLinks: [{ label: L5('Tìm đơn vị gom hàng quốc tế', 'International freight', '国际货运服务', '国際輸送サービス', '국제 물류 찾기'), path: '/services', kind: 'services' }],
    compute: (v, locale) => {
      const cbmOne = (num(v, 'l') * num(v, 'w') * num(v, 'h')) / 1_000_000;
      const qty = num(v, 'qty');
      const totalCbm = cbmOne * qty;
      const totalKg = num(v, 'kgEach') * qty;
      if (qty <= 0 || totalCbm < 0 || totalKg < 0) return errResult(L5('Số kiện phải > 0 và kích thước không âm.', 'Carton count must be > 0.', '箱数须大于0。', '箱数は0超にしてください。', '박스 수는 0보다 커야 합니다.'));
      return {
        valid: true,
        errors: [],
        summary: L5(`Tổng thể tích: ${fmtNum(totalCbm, locale, 3)} m³ · Tổng khối lượng: ${fmtNum(totalKg, locale, 1)} kg.`, `Total volume: ${fmtNum(totalCbm, locale, 3)} CBM · Weight: ${fmtNum(totalKg, locale, 1)} kg.`, `总体积：${fmtNum(totalCbm, locale, 3)} CBM · 总重：${fmtNum(totalKg, locale, 1)} kg。`, `総容積: ${fmtNum(totalCbm, locale, 3)} CBM · 総重量: ${fmtNum(totalKg, locale, 1)} kg。`, `총 부피: ${fmtNum(totalCbm, locale, 3)} CBM · 총 중량: ${fmtNum(totalKg, locale, 1)} kg.`),
        rows: [
          { key: 'one', label: L5('Thể tích / kiện', 'CBM per carton', '单箱体积', '1箱容積', '박스당 CBM'), value: `${fmtNum(cbmOne, locale, 4)} m³`, numericValue: cbmOne },
          { key: 'total', label: L5('Tổng thể tích lô hàng', 'Total CBM', '总体积', '総容積', '총 CBM'), value: `${fmtNum(totalCbm, locale, 3)} m³`, numericValue: totalCbm, highlight: true },
          { key: 'wt', label: L5('Tổng khối lượng', 'Total weight', '总重量', '総重量', '총 중량'), value: `${fmtNum(totalKg, locale, 1)} kg`, numericValue: totalKg },
        ],
      };
    },
  },
  {
    id: 'T055',
    slug: 'container-capacity',
    category: 'trade',
    title: L5('Tính sức chứa công-ten-nơ', 'Container Capacity', '集装箱装载计算', 'コンテナ積載計算', '컨테이너 적재 계산기'),
    shortDesc: L5('Ước tính số thùng tối đa xếp vào công-ten-nơ 20ft, 40ft hoặc 40HC.', 'Estimate max carton loading for 20ft, 40ft, and 40HC containers.', '估算20尺、40尺及40高柜的理论最大装箱数。', '20ft・40ft・40HCコンテナの積載目安数を算出します。', '20ft, 40ft, 40HC 컨테이너 적재 가능 수량을 추정합니다.'),
    guide: L5('Kết quả áp dụng hệ số xếp thực tế (khoảng 85% dung tích trong) để chừa khoảng hở.', 'Applies an 85% practical fill factor to account for stacking clearance.', '按85%实际装载系数估算，预留码垛空隙。', '積付効率85%を適用して実務に近い目安を表示します。', '적재 여유를 반영해 85% 실효 계수를 적용합니다.'),
    formula: 'EstCartons = floor((ContainerCBM × 0.85) / CartonCBM)',
    inputs: [
      { key: 'l', label: L5('Dài thùng (cm)', 'Carton L (cm)', '箱长', '縦', '가로'), type: 'number', defaultValue: 60, min: 1 },
      { key: 'w', label: L5('Rộng thùng (cm)', 'Carton W (cm)', '箱宽', '横', '세로'), type: 'number', defaultValue: 40, min: 1 },
      { key: 'h', label: L5('Cao thùng (cm)', 'Carton H (cm)', '箱高', '高', '높이'), type: 'number', defaultValue: 40, min: 1 },
      { key: 'kgEach', label: L5('Trọng lượng 1 thùng (kg)', 'Weight / carton (kg)', '单箱重 (kg)', '1箱重量 (kg)', '박스당 중량 (kg)'), type: 'number', defaultValue: 18, min: 0.1 },
    ],
    sampleValues: { l: 60, w: 40, h: 40, kgEach: 18 },
    relatedIds: ['T054', 'T053', 'T014'],
    commerceLinks: [{ label: L5('Kết nối nhà máy xuất khẩu', 'Factory direct export', '出口工厂直供', '工場直送', '공장 직거래'), path: '/factory', kind: 'shopping' }],
    compute: (v, locale) => {
      const cbm = (num(v, 'l') * num(v, 'w') * num(v, 'h')) / 1_000_000;
      const kg = num(v, 'kgEach');
      if (cbm <= 0 || kg <= 0) return errResult(L5('Kích thước và khối lượng thùng phải > 0.', 'Dimensions and weight must be > 0.', '尺寸与重量须大于0。', '寸法と重量は0超にしてください。', '크기와 중량은 0보다 커야 합니다.'));
      const c20 = Math.min(Math.floor((33.2 * 0.85) / cbm), Math.floor(21700 / kg));
      const c40 = Math.min(Math.floor((67.7 * 0.85) / cbm), Math.floor(26500 / kg));
      const c40hc = Math.min(Math.floor((76.3 * 0.85) / cbm), Math.floor(26500 / kg));
      return {
        valid: true,
        errors: [],
        summary: L5(`Ước tính sức chứa: 20ft (${c20}) · 40ft (${c40}) · 40HC (${c40hc}) thùng.`, `Capacity estimate: 20ft (${c20}) · 40ft (${c40}) · 40HC (${c40hc}) cartons.`, `预计装箱：20尺 ${c20} 箱 · 40尺 ${c40} 箱 · 40高柜 ${c40hc} 箱。`, `積載目安: 20ft (${c20}) · 40ft (${c40}) · 40HC (${c40hc}) 箱。`, `예상 적재: 20ft (${c20}) · 40ft (${c40}) · 40HC (${c40hc}) 박스.`),
        rows: [
          { key: '20', label: L5('Công-ten-nơ 20ft', '20ft Container', '20尺普柜', '20ft コンテナ', '20ft 컨테이너'), value: fmtNum(c20, locale, 0), numericValue: c20, highlight: true },
          { key: '40', label: L5('Công-ten-nơ 40ft', '40ft Container', '40尺普柜', '40ft コンテナ', '40ft 컨테이너'), value: fmtNum(c40, locale, 0), numericValue: c40 },
          { key: '40hc', label: L5('Công-ten-nơ 40HC', '40HC Container', '40尺高柜', '40HC コンテナ', '40HC 컨테이너'), value: fmtNum(c40hc, locale, 0), numericValue: c40hc, highlight: true },
        ],
      };
    },
  },
  {
    id: 'T056',
    slug: 'incoterms-reference',
    category: 'trade',
    title: L5('Tra cứu điều kiện thương mại quốc tế', 'Incoterms Reference', '国际贸易术语查询', 'インコタームズ参照', '인코텀즈 조회'),
    shortDesc: L5('Giải thích nhanh nghĩa vụ người bán và điểm chuyển giao rủi ro.', 'Quick summary of seller obligations and risk transfer points.', '快速查阅卖方义务与风险转移节点。', '売主の義務と危険移転ポイントを簡易確認します。', '매도인 의무와 위험 이전 시점을 간편 조회합니다.'),
    guide: L5('Chọn điều kiện giao hàng quốc tế (tham chiếu Incoterms® 2020 phổ biến).', 'Select an Incoterms® 2020 rule to review key responsibilities.', '选择常见贸易术语查看核心权责。', '主要ルールを選択して責任範囲を確認してください。', '주요 인코텀즈 규칙을 선택해 책임을 확인하세요.'),
    formula: 'Reference guide — verify exact wording in signed contract',
    inputs: [
      {
        key: 'term',
        label: L5('Điều kiện thương mại', 'Incoterm rule', '贸易术语', '条件', '인코텀즈 조건'),
        type: 'select',
        defaultValue: 'FOB',
        options: ['EXW', 'FCA', 'FOB', 'CIF', 'DAP', 'DDP'].map((t) => ({ value: t, label: L5(t, t, t, t, t) })),
      },
    ],
    sampleValues: { term: 'FOB' },
    relatedIds: ['T053', 'T059', 'T060'],
    commerceLinks: [{ label: L5('Cổng giao thương quốc tế', 'International connect', '国际对接中心', '国際連携', '국제 연결'), path: '/vn-korea', kind: 'network' }],
    disclaimer: L5('Chỉ mang tính tóm tắt tham khảo; hợp đồng mua bán quốc tế phải viện dẫn chính xác bản Incoterms® 2020 do ICC ban hành.', 'Summary reference only; cite official ICC Incoterms® 2020 clauses in executed contracts.', '仅供摘要参考，正式外贸合同请准确援引ICC官方规则。', '概要参考のみです。契約書ではICC公式規則を明記してください。', '요약 참고용이며 공식 계약서에는 ICC 공식 규칙을 명시하세요.'),
    compute: (v, locale) => {
      const code = str(v, 'term', 'FOB').toUpperCase();
      const info = INCOTERMS_2020[code] ?? INCOTERMS_2020.FOB;
      return {
        valid: true,
        errors: [],
        summary: L5(info.vi, info.en, info.zh, info.ja, info.ko),
        rows: [
          { key: 'code', label: L5('Mã điều kiện', 'Rule code', '术语代码', 'コード', '코드'), value: code, highlight: true },
          { key: 'desc', label: L5('Tóm tắt nghĩa vụ', 'Obligation summary', '权责摘要', '概要', '요약'), value: info[locale] },
        ],
      };
    },
  },
  {
    id: 'T057',
    slug: 'timezone-converter',
    category: 'trade',
    title: L5('Chuyển đổi múi giờ', 'Timezone Converter', '时区换算', '時差変換', '시차 변환기'),
    shortDesc: L5('Sắp xếp lịch họp giữa Việt Nam, Hàn Quốc, Nhật Bản, Trung Quốc và UTC.', 'Schedule meetings across VN, KR, JP, CN, and UTC hubs.', '方便安排越南、韩国、日本、中国及UTC跨国会议。', 'ベトナム・韓国・日本・中国・UTCの会議時間を変換します。', '베트남, 한국, 일본, 중국, UTC 회의 시간을 변환합니다.'),
    guide: L5('Nhập giờ họp (0–23) và phút (0–59) theo múi giờ nguồn.', 'Enter meeting hour (0–23) and minute (0–59) in source timezone.', '输入源时区的会议小时（0–23）和分钟（0–59）。', '基準タイムゾーンの時（0〜23）・分（0〜59）を入力してください。', '기준 시간대의 시(0~23)와 분(0~59)을 입력하세요.'),
    formula: 'Fixed standard offsets: VN(+7), CN(+8), KR/JP(+9), UTC(0)',
    inputs: [
      { key: 'hour', label: L5('Giờ họp (0–23)', 'Hour (0–23)', '小时 (0–23)', '時 (0–23)', '시 (0–23)'), type: 'number', defaultValue: 9, min: 0, max: 23 },
      { key: 'minute', label: L5('Phút (0–59)', 'Minute (0–59)', '分钟 (0–59)', '分 (0–59)', '분 (0–59)'), type: 'number', defaultValue: 30, min: 0, max: 59 },
      {
        key: 'src',
        label: L5('Múi giờ nguồn', 'Source hub', '源时区', '基準地域', '기준 지역'),
        type: 'select',
        defaultValue: '7',
        options: [
          { value: '7', label: L5('Việt Nam (UTC+7)', 'Vietnam (UTC+7)', '越南 (UTC+7)', 'ベトナム (UTC+7)', '베트남 (UTC+7)') },
          { value: '8', label: L5('Trung Quốc (UTC+8)', 'China (UTC+8)', '中国 (UTC+8)', '中国 (UTC+8)', '중국 (UTC+8)') },
          { value: '9', label: L5('Hàn Quốc / Nhật Bản (UTC+9)', 'Korea / Japan (UTC+9)', '韩国/日本 (UTC+9)', '韓国・日本 (UTC+9)', '한국/일본 (UTC+9)') },
          { value: '0', label: L5('Quốc tế (UTC)', 'UTC', 'UTC', 'UTC', 'UTC') },
        ],
      },
    ],
    sampleValues: { hour: 9, minute: 30, src: '7' },
    relatedIds: ['T058', 'T060'],
    commerceLinks: [{ label: L5('Đặt lịch họp doanh nghiệp', 'Schedule meetings', '预约会议', '会議予約', '미팅 예약'), path: '/meetings', kind: 'network' }],
    compute: (v, locale) => {
      const h = Math.floor(num(v, 'hour'));
      const m = Math.floor(num(v, 'minute'));
      const off = num(v, 'src', 7);
      if (h < 0 || h > 23 || m < 0 || m > 59) {
        return errResult(L5('Giờ phải từ 0–23 và phút từ 0–59.', 'Hour must be 0–23 and minute 0–59.', '小时须0–23且分钟须0–59。', '時は0〜23、分は0〜59にしてください。', '시는 0~23, 분은 0~59여야 합니다.'));
      }
      const utcMins = (h * 60 + m - off * 60 + 1440 * 2) % 1440;
      const fmt = (delta: number) => {
        const total = (utcMins + delta * 60 + 1440) % 1440;
        const hh = String(Math.floor(total / 60)).padStart(2, '0');
        const mm = String(total % 60).padStart(2, '0');
        return `${hh}:${mm}`;
      };
      return {
        valid: true,
        errors: [],
        summary: L5(`VN ${fmt(7)} · CN ${fmt(8)} · KR/JP ${fmt(9)} · UTC ${fmt(0)}`, `VN ${fmt(7)} · CN ${fmt(8)} · KR/JP ${fmt(9)} · UTC ${fmt(0)}`, `越南 ${fmt(7)} · 中国 ${fmt(8)} · 韩/日 ${fmt(9)} · UTC ${fmt(0)}`, `VN ${fmt(7)} · CN ${fmt(8)} · KR/JP ${fmt(9)} · UTC ${fmt(0)}`, `VN ${fmt(7)} · CN ${fmt(8)} · KR/JP ${fmt(9)} · UTC ${fmt(0)}`),
        rows: [
          { key: 'vn', label: L5('Việt Nam (UTC+7)', 'Vietnam (UTC+7)', '越南 (UTC+7)', 'ベトナム (UTC+7)', '베트남 (UTC+7)'), value: fmt(7), highlight: true },
          { key: 'cn', label: L5('Trung Quốc (UTC+8)', 'China (UTC+8)', '中国 (UTC+8)', '中国 (UTC+8)', '중국 (UTC+8)'), value: fmt(8) },
          { key: 'krjp', label: L5('Hàn Quốc / Nhật Bản (UTC+9)', 'Korea / Japan (UTC+9)', '韩国/日本 (UTC+9)', '韓国・日本 (UTC+9)', '한국/일본 (UTC+9)'), value: fmt(9), highlight: true },
          { key: 'utc', label: L5('Giờ UTC', 'UTC', 'UTC', 'UTC', 'UTC'), value: fmt(0) },
        ],
      };
    },
  },
  {
    id: 'T058',
    slug: 'business-phrase-translator',
    category: 'trade',
    title: L5('Dịch thuật kinh doanh', 'Business Translation', '商务短语翻译', 'ビジネス定型翻訳', '비즈니스 번역기'),
    shortDesc: L5('Kho mẫu câu giao thương 5 ngôn ngữ offline (không phụ thuộc API ngoài).', 'Offline 5-language B2B phrasebook with zero external API dependency.', '内置5语离线商务常用句库，无需外部接口。', '外部API不要の5言語ビジネス定型フレーズ集。', '외부 API 없이 사용하는 5개 언어 비즈니스 문구집입니다.'),
    guide: L5('Chọn tình huống giao thương và ngôn ngữ đích để sao chép mẫu câu chuẩn.', 'Pick a trade scenario and target language to copy a verified phrase.', '选择商务场景与目标语言即可复制标准语句。', '用途と翻訳先言語を選択してコピーしてください。', '업무 상황과 대상 언어를 선택해 복사하세요.'),
    formula: 'Curated deterministic 5-language B2B phrasebook',
    inputs: [
      {
        key: 'phrase',
        label: L5('Tình huống giao thương', 'Business scenario', '商务场景', '用途', '업무 상황'),
        type: 'select',
        defaultValue: 'rfq_intro',
        options: [
          { value: 'rfq_intro', label: L5('Mở đầu thư yêu cầu báo giá', 'RFQ opening', '询价开场', '見積依頼冒頭', '견적 요청 인사') },
          { value: 'moq_inquiry', label: L5('Hỏi số lượng tối thiểu & giá bậc', 'Ask MOQ & tiered pricing', '询问起订量与阶梯价', 'MOQ・単価照会', 'MOQ 및 단가 문의') },
          { value: 'sample_request', label: L5('Yêu cầu mẫu thử kiểm tra chất lượng', 'Sample request', '申请样品', 'サンプル依頼', '샘플 요청') },
          { value: 'partnership', label: L5('Đề xuất hợp tác phân phối', 'Partnership proposal', '合作提议', '提携提案', '파트너십 제안') },
          { value: 'payment_terms', label: L5('Hỏi thanh toán & bảo hành', 'Payment & warranty terms', '付款与质保条款', '支払・保証確認', '결제·보증 조건 문의') },
        ],
      },
      {
        key: 'target',
        label: L5('Ngôn ngữ đích', 'Target language', '目标语言', '翻訳先言語', '대상 언어'),
        type: 'select',
        defaultValue: 'ko',
        options: [
          { value: 'vi', label: L5('Tiếng Việt', 'Tiếng Việt', '越南语', 'ベトナム語', '베트남어') },
          { value: 'en', label: L5('English', 'English', '英语', '英語', '영어') },
          { value: 'zh', label: L5('简体中文', '简体中文', '简体中文', '中国語（簡体）', '중국어 간체') },
          { value: 'ja', label: L5('日本語', '日本語', '日语', '日本語', '일본어') },
          { value: 'ko', label: L5('한국어', '한국어', '韩语', '韓国語', '한국어') },
        ],
      },
    ],
    sampleValues: { phrase: 'moq_inquiry', target: 'ko' },
    relatedIds: ['T059', 'T060', 'T057'],
    commerceLinks: [{ label: L5('Kết nối Việt Nam – Hàn Quốc', 'VN–KR Connect', '越韩对接', '越韓連携', '베트남–한국 연결'), path: '/vn-korea', kind: 'network' }],
    disclaimer: L5('Mẫu câu biên soạn sẵn nội bộ; vui lòng rà soát lại văn phong trước khi gửi hợp đồng pháp lý.', 'Curated phrasebook template; review phrasing before sending formal legal documents.', '内置标准句库，发送正式法律文件前请人工复核。', '定型テンプレートです。法的文書では内容を必ず確認してください。', '기본 제공 문구집이며 공식 법률 문서 발송 전 내용을 검토하세요.'),
    compute: (v) => {
      const key = str(v, 'phrase', 'rfq_intro');
      const target = str(v, 'target', 'en') as 'vi' | 'en' | 'zh' | 'ja' | 'ko';
      const entry = B2B_PHRASES[key] ?? B2B_PHRASES.rfq_intro;
      const out = entry[target] ?? entry.en;
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã xuất mẫu câu (${target.toUpperCase()}).`, `Phrase ready (${target.toUpperCase()}).`, `已输出商务语句（${target.toUpperCase()}）。`, `定型文を出力しました（${target.toUpperCase()}）。`, `비즈니스 문구 출력 완료 (${target.toUpperCase()}).`),
        rows: [{ key: 'lang', label: L5('Ngôn ngữ đích', 'Target', '目标语言', '言語', '언어'), value: target.toUpperCase() }],
        generatedText: out,
      };
    },
  },
  {
    id: 'T059',
    slug: 'rfq-template-generator',
    category: 'trade',
    title: L5('Tạo mẫu yêu cầu báo giá', 'RFQ Template Generator', '询价单模板生成器', '見積依頼書(RFQ)作成', '견적요청서(RFQ) 템플릿'),
    shortDesc: L5('Tạo bản yêu cầu báo giá chuyên nghiệp và chuyển thẳng sang kênh RFQ.', 'Draft a structured RFQ ready to submit in the BIZBOX RFQ workflow.', '生成标准询价单并直接连接BIZBOX询价流程。', 'そのままRFQ窓口へ送付できる見積依頼文を作成します。', '견적 요청 화면으로 바로 연결 가능한 표준 RFQ 초안을 생성합니다.'),
    guide: L5('Nhập mặt hàng, số lượng, điều kiện giao và hạn nhận báo giá.', 'Enter item, quantity, delivery term, and response deadline.', '输入品名、数量、交货条件与报价截止日。', '品目・数量・納期条件・回答期限を入力してください。', '품목, 수량, 인도 조건, 회신 기한을 입력하세요.'),
    formula: 'Structured B2B RFQ specification draft',
    inputs: [
      { key: 'item', label: L5('Mặt hàng cần báo giá', 'Item description', '询价品名', '対象品目', '요청 품목'), type: 'text', defaultValue: 'Bàn ghế làm việc công thái học cho văn phòng mới' },
      { key: 'qty', label: L5('Số lượng dự kiến', 'Quantity', '预计数量', '予定数量', '예상 수량'), type: 'number', defaultValue: 60, min: 1 },
      { key: 'incoterm', label: L5('Điều kiện giao hàng', 'Delivery / Incoterm', '交货条件', '取引条件', '인도 조건'), type: 'text', defaultValue: 'Giao tận nơi TP.HCM (hoặc FOB)' },
      { key: 'deadline', label: L5('Hạn nhận báo giá', 'Response deadline', '报价截止日', '回答期限', '회신 기한'), type: 'text', defaultValue: '7 ngày làm việc' },
    ],
    sampleValues: { item: 'Bàn ghế làm việc công thái học cho văn phòng mới', qty: 60, incoterm: 'Giao tận nơi TP.HCM (hoặc FOB)', deadline: '7 ngày làm việc' },
    relatedIds: ['T011', 'T056', 'T060'],
    commerceLinks: [
      { label: L5('Mở biểu mẫu gửi RFQ', 'Submit in RFQ center', '前往询价中心', 'RFQ窓口を開く', 'RFQ 센터로 이동'), path: '/rfq', kind: 'rfq' },
      { label: L5('Tìm nhà cung cấp phù hợp', 'Find suppliers', '查找供应商', '仕入先を探す', '공급업체 찾기'), path: '/directory', kind: 'directory' },
    ],
    compute: (v, locale) => {
      const item = str(v, 'item');
      const qty = Math.max(1, Math.round(num(v, 'qty', 1)));
      const term = str(v, 'incoterm');
      const dl = str(v, 'deadline');
      if (!item) return errResult(L5('Cần nhập tên mặt hàng.', 'Item description is required.', '请填写询价品名。', '品目名は必須です。', '품목명을 입력하세요.'));
      const doc = {
        vi: `YÊU CẦU BÁO GIÁ (MẪU KHỞI TẠO)\n\n• Mặt hàng: ${item}\n• Số lượng dự kiến: ${qty}\n• Điều kiện giao hàng: ${term}\n• Hạn nhận phản hồi: ${dl}\n\nVui lòng cung cấp:\n1. Đơn giá theo bậc số lượng & thuế GTGT (nếu có)\n2. Thời gian giao hàng & chính sách bảo hành\n3. Phương thức thanh toán & chi phí mẫu thử`,
        en: `REQUEST FOR QUOTATION (DRAFT)\n\n• Item: ${item}\n• Estimated qty: ${qty}\n• Delivery / Incoterm: ${term}\n• Quote deadline: ${dl}\n\nPlease include:\n1. Tiered unit pricing & applicable taxes\n2. Production lead time & warranty terms\n3. Payment schedule & sample availability`,
        zh: `询价单草稿\n\n• 采购品名：${item}\n• 预计数量：${qty}\n• 交货条件：${term}\n• 报价截止：${dl}\n\n请提供：\n1. 阶梯单价及税费说明\n2. 交付周期与质保条款\n3. 付款方式与样品政策`,
        ja: `見積依頼書ドラフト\n\n・品目: ${item}\n・予定数量: ${qty}\n・取引条件: ${term}\n・回答期限: ${dl}\n\nご提示いただきたい内容:\n1. 数量別単価および税区分\n2. 納期・保証条件\n3. 支払条件・サンプル対応可否`,
        ko: `견적 요청서 초안\n\n• 품목: ${item}\n• 예상 수량: ${qty}\n• 인도 조건: ${term}\n• 회신 기한: ${dl}\n\n회신 요청 사항:\n1. 수량별 단가 및 세금 조건\n2. 납기 및 보증 정책\n3. 결제 조건 및 샘플 가능 여부`,
      }[locale];
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã tạo mẫu yêu cầu báo giá cho "${item}".`, `RFQ draft ready for "${item}".`, `已生成“${item}”询价单草稿。`, `「${item}」の見積依頼ドラフトを作成しました。`, `"${item}" RFQ 초안이 생성되었습니다.`),
        rows: [{ key: 'qty', label: L5('Số lượng yêu cầu', 'Requested qty', '需求数量', '数量', '요청 수량'), value: `${qty}`, numericValue: qty, highlight: true }],
        generatedText: doc,
      };
    },
  },
  {
    id: 'T060',
    slug: 'international-partnership-letter',
    category: 'trade',
    title: L5('Tạo mẫu thư hợp tác quốc tế', 'International Partnership Letter', '国际合作函模板', '国際提携レター作成', '국제 협력 제안서 템플릿'),
    shortDesc: L5('Soạn thư đề xuất hợp tác thương mại xuyên biên giới bằng 5 ngôn ngữ.', 'Draft a cross-border B2B partnership outreach letter in 5 languages.', '一键生成5语言跨境商务合作提议函。', '5言語対応の越境ビジネス提携レターを作成します。', '5개 언어 해외 비즈니스 협력 제안서를 작성합니다.'),
    guide: L5('Phù hợp tiếp cận nhà sản xuất, nhà phân phối hoặc đối tác Việt Nam – Hàn – Nhật – Trung.', 'Tailored for reaching manufacturers and distributors across VN/KR/JP/CN.', '适用于联系越韩日中制造商与分销商。', '越・韓・日・中のメーカーや代理店への打診に最適です。', '베트남·한국·일본·중국 제조사 및 유통사 제안에 적합합니다.'),
    formula: 'Cross-border business outreach template',
    inputs: [
      { key: 'sender', label: L5('Tên doanh nghiệp gửi', 'Your company', '发函企业', '自社名', '발신 기업명'), type: 'text', defaultValue: 'BIZBOX Partner Demo' },
      { key: 'partner', label: L5('Tên đối tác nhận thư', 'Recipient company', '收函企业', '相手先企業名', '수신 기업명'), type: 'text', defaultValue: 'Korea Office Systems Co., Ltd.' },
      { key: 'corridor', label: L5('Mục tiêu hợp tác', 'Collaboration focus', '合作方向', '提携テーマ', '협력 분야'), type: 'text', defaultValue: 'Phân phối nội thất & thiết bị văn phòng tại Việt Nam' },
    ],
    sampleValues: { sender: 'BIZBOX Partner Demo', partner: 'Korea Office Systems Co., Ltd.', corridor: 'Phân phối nội thất & thiết bị văn phòng tại Việt Nam' },
    relatedIds: ['T058', 'T059', 'T056'],
    commerceLinks: [
      { label: L5('Trung tâm kết nối Việt – Hàn', 'VN–KR Connect', '越韩对接中心', '越韓連携センター', '베트남–한국 연결'), path: '/vn-korea', kind: 'network' },
      { label: L5('Xem cơ hội giao thương', 'Trade opportunities', '商机大厅', '商談機会を見る', '무역 기회 보기'), path: '/trade', kind: 'network' },
    ],
    compute: (v, locale) => {
      const sender = str(v, 'sender', 'Sender');
      const partner = str(v, 'partner', 'Partner');
      const focus = str(v, 'corridor', 'Distribution & Supply');
      const letter = {
        vi: `Kính gửi Ban lãnh đạo ${partner},\n\nĐại diện cho ${sender}, chúng tôi trân trọng gửi lời chào hợp tác tới Quý công ty.\n\nQua quá trình nghiên cứu thị trường, chúng tôi mong muốn trao đổi cơ hội hợp tác trong lĩnh vực: ${focus}.\n\nChúng tôi đề xuất sắp xếp một buổi họp trực tuyến ngắn để trao đổi danh mục sản phẩm, năng lực cung ứng và lộ trình thử nghiệm thị trường.\n\nTrân trọng,\n${sender}`,
        en: `Dear ${partner} Leadership Team,\n\nOn behalf of ${sender}, I am writing to explore a strategic business partnership with your organization.\n\nWe see strong alignment around: ${focus}.\n\nCould we arrange a brief introductory call to review product lines, supply capabilities, and potential pilot milestones?\n\nBest regards,\n${sender}`,
        zh: `尊敬的 ${partner} 管理团队：\n\n我方代表 ${sender} 诚挚致信，希望与贵司探讨商业合作机遇。\n\n我们重点关注以下合作方向：${focus}。\n\n如蒙同意，希望能安排一次简短线上会议，交流产品线、供应能力及试点推进计划。\n\n此致\n敬礼\n${sender}`,
        ja: `${partner} ご担当者様\n\n${sender} を代表いたしまして、貴社との協業可能性についてご連絡申し上げます。\n\n特に「${focus}」の分野で高いシナジーが見込めると考えております。\n\n差し支えなければ、製品ライン・供給体制・試験導入の進め方について短時間のオンライン面談の機会をいただけますと幸いです。\n\n敬具\n${sender}`,
        ko: `${partner} 담당자님께,\n\n${sender}를 대표하여 귀사와의 전략적 비즈니스 협력 방안을 제안드리고자 연락드립니다.\n\n주요 협력 관심 분야는 다음과 같습니다: ${focus}.\n\n가능하시다면 제품군, 공급 역량 및 파일럿 협력 일정을 논의하는 짧은 온라인 미팅을 제안드립니다.\n\n감사합니다.\n${sender}`,
      }[locale];
      return {
        valid: true,
        errors: [],
        summary: L5(`Đã soạn thư hợp tác gửi tới ${partner}.`, `Partnership letter drafted for ${partner}.`, `已起草致 ${partner} 的合作函。`, `${partner} 宛の提携レターを作成しました。`, `${partner} 수신 협력 제안서를 작성했습니다.`),
        rows: [{ key: 'chars', label: L5('Độ dài thư', 'Length', '字数', '文字数', '길이'), value: `${letter.length}`, numericValue: letter.length }],
        generatedText: letter,
      };
    },
  },
];

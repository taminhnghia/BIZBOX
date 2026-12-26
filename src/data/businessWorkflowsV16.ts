import type { Locale } from './types';

export type L5 = Record<Locale, string>;
const l = (vi: string, en: string, zh: string, ja: string, ko: string): L5 => ({ vi, en, zh, ja, ko });

export interface BusinessWorkflowStep {
  id: string;
  label: L5;
  route?: string;
  toolSlug?: string;
}

export interface BusinessWorkflowMeta {
  id: string;
  slug: string;
  title: L5;
  summary: L5;
  startPoint: L5;
  requiredRole: string;
  dataScope: L5;
  outcome: L5;
  confirmationNote: L5;
  steps: BusinessWorkflowStep[];
}

export const SMART_BUSINESS_WORKFLOWS_10: BusinessWorkflowMeta[] = [
  {
    id: 'WF01',
    slug: 'company-formation',
    title: l('Thành lập doanh nghiệp', 'Company formation', '企业设立', '法人設立', '법인 설립'),
    summary: l(
      'Từ dự toán chi phí, đăng ký hồ sơ doanh nghiệp, chuẩn bị nhận diện đến kích hoạt hồ sơ công khai.',
      'From initial budget modeling and onboarding to brand readiness and public profile activation.',
      '从启动预算测算、入驻建档到品牌准备与公开档案启用。',
      '初期予算試算・登録手続き・ブランド準備・公開プロフィール開設までを一貫管理します。',
      '초기 예산 산정, 온보딩, 브랜드 준비 및 공개 프로필 활성화까지 안내합니다.'
    ),
    startPoint: l('Người sáng lập / Quản trị tổ chức', 'Founder / Organization admin', '创始人 / 组织管理员', '創業者 / 組織管理者', '창업자 / 조직 관리자'),
    requiredRole: 'company_admin',
    dataScope: l('Hồ sơ tổ chức, mã ngành, dự toán vốn, giấy phép dự kiến', 'Org profile, sector codes, capital estimate, planned licenses', '组织档案、行业编码、资本预算与待审证照', '組織情報・業種コード・資本計画・許認可', '조직 정보, 업종 코드, 자본 계획, 인허가'),
    outcome: l('Hồ sơ doanh nghiệp sẵn sàng xét duyệt xác minh', 'Business profile ready for verification review', '可提交审核的企业档案', '審査提出準備済みの企業プロフィール', '검증 심사 준비가 완료된 기업 프로필'),
    confirmationNote: l(
      'Mọi hồ sơ pháp lý đều cần chủ doanh nghiệp tự kiểm tra và xác nhận trước khi gửi.',
      'All legal filings require explicit owner review and confirmation prior to submission.',
      '所有法定资料提交前须由负责人人工核对并确认。',
      '法的申請書類は提出前に必ず責任者が確認・承認してください。',
      '모든 법적 서류는 제출 전 대표자의 직접 확인이 필요합니다.'
    ),
    steps: [
      { id: 'wf01-1', label: l('Dự toán vốn và chi phí cố định', 'Estimate capital & fixed overhead', '测算启动资金与固定成本', '資本金と固定費の試算', '자본금 및 고정비 산정'), toolSlug: 'break-even-calculator' },
      { id: 'wf01-2', label: l('Tạo hồ sơ doanh nghiệp', 'Create business onboarding profile', '创建企业入驻档案', '企業オンボーディング登録', '기업 온보딩 프로필 생성'), route: '/company-onboarding' },
      { id: 'wf01-3', label: l('Hoàn thiện danh mục ngành nghề', 'Select primary industry sectors', '选定主营行业分类', '主業種カテゴリの設定', '주력 산업 분야 설정'), route: '/industries' },
      { id: 'wf01-4', label: l('Tạo danh thiếp số vCard và mã QR', 'Generate vCard & shareable QR', '生成电子名片与二维码', 'vCard・共有QR作成', 'vCard 및 공유 QR 생성'), toolSlug: 'digital-business-card' },
    ],
  },
  {
    id: 'WF02',
    slug: 'office-setup',
    title: l('Thiết lập văn phòng', 'Office setup', '办公空间筹建', 'オフィス立ち上げ', '사무실 구축'),
    summary: l(
      'Tính diện tích, chọn gói mặt bằng, lên danh mục thiết bị nội thất và đối chiếu báo giá.',
      'Size your floorplan, shortlist spaces, plan furniture/IT checklists, and compare quotes.',
      '测算面积、选定办公场地、编制设备清单并对比报价。',
      '必要面積試算・物件選定・什器ITリスト作成・見積比較を進めます。',
      '면적 산정, 공간 선택, 비품/IT 목록 작성 및 견적 비교를 수행합니다.'
    ),
    startPoint: l('Phụ trách hành chính / Vận hành', 'Admin / Operations lead', '行政 / 运营负责人', '総務・運営担当', '총무 / 운영 담당자'),
    requiredRole: 'buyer_admin',
    dataScope: l('Nhân sự, diện tích m², ngân sách thuê và gói thiết bị', 'Headcount, floor area m², lease budget, equipment bundle', '人数、面积、租赁预算与设备清单', '人数・面積・賃料予算・什器構成', '인원, 면적, 임대 예산, 비품 구성'),
    outcome: l('Kế hoạch thiết lập và yêu cầu báo giá hợp nhất', 'Consolidated setup plan and draft RFQ', '整合后的筹建方案与询价草稿', '統合セットアップ計画と見積依頼案', '통합 구축 계획 및 견적 요청 초안'),
    confirmationNote: l(
      'Không phát sinh đặt cọc hay hợp đồng khi người dùng chưa xác nhận.',
      'No deposit or lease obligation is created without explicit user confirmation.',
      '未经用户确认不会生成定金或租赁义务。',
      '確認操作なしにデポジットや契約義務は発生しません。',
      '사용자 확인 없이는 보증금이나 계약 의무가 발생하지 않습니다.'
    ),
    steps: [
      { id: 'wf02-1', label: l('Tính diện tích văn phòng cần thiết', 'Calculate required office area', '计算所需办公面积', '必要オフィス面積を試算', '필요 사무실 면적 계산'), toolSlug: 'office-area-calculator' },
      { id: 'wf02-2', label: l('Dự toán tổng chi phí thuê', 'Estimate total lease cost', '估算综合租赁成本', '賃貸総コストを試算', '총 임대 비용 계산'), toolSlug: 'office-rent-cost-calculator' },
      { id: 'wf02-3', label: l('Lập danh sách thiết bị văn phòng', 'Build office equipment checklist', '生成办公设备清单', 'オフィス機器リスト作成', '사무실 장비 목록 작성'), toolSlug: 'office-equipment-list' },
      { id: 'wf02-4', label: l('Khảo sát gói thiết lập văn phòng', 'Review turnkey office setup packages', '查看一站式办公筹建方案', 'オフィス構築パッケージを確認', '사무실 구축 패키지 확인'), route: '/setup' },
    ],
  },
  {
    id: 'WF03',
    slug: 'recurring-procurement',
    title: l('Mua sắm định kỳ', 'Recurring procurement', '周期性采购', '定期調達', '정기 구매'),
    summary: l(
      'Chuẩn hóa điểm đặt hàng lại, tồn kho an toàn, duyệt ngân sách và theo dõi giao hàng định kỳ.',
      'Standardize reorder points, safety stock, budget approval, and scheduled fulfillment.',
      '标准化补货点、安全库存、预算审批与定期履约。',
      '発注点・安全在庫・予算承認・定期納品を標準化します。',
      '재주문점, 안전재고, 예산 승인 및 정기 납품을 표준화합니다.'
    ),
    startPoint: l('Trưởng phòng mua hàng', 'Procurement manager', '采购经理', '購買責任者', '구매 관리자'),
    requiredRole: 'buyer_admin',
    dataScope: l('SKU định kỳ, MOQ, giá bậc số lượng, lịch giao hàng', 'Recurring SKUs, MOQ, tier pricing, delivery cadence', '常用SKU、起订量、阶梯价与交付周期', '定期SKU・MOQ・段階価格・納期', '정기 SKU, MOQ, 단계별 가격, 납기'),
    outcome: l('Kế hoạch cung ứng định kỳ có phê duyệt', 'Approved recurring supply plan', '已批准的周期性补货计划', '承認済み定期供給計画', '승인된 정기 공급 계획'),
    confirmationNote: l(
      'Mọi đơn hàng định kỳ đều cần kiểm tra tổng tiền tại máy chủ và phê duyệt trước khi thanh toán.',
      'All recurring orders require server-side repricing and approval before payment.',
      '所有周期订单须经服务端重算金额并审批后方可付款。',
      '定期発注はサーバー側で再計算・承認後に決済へ進みます。',
      '모든 정기 주문은 서버 금액 재계산 및 승인 후 결제됩니다.'
    ),
    steps: [
      { id: 'wf03-1', label: l('Tính tồn kho an toàn', 'Calculate safety stock', '计算安全库存', '安全在庫を試算', '안전재고 계산'), toolSlug: 'safety-stock-calculator' },
      { id: 'wf03-2', label: l('Tính điểm đặt hàng lại', 'Compute reorder point', '计算再订货点', '発注点を算出', '재주문점 계산'), toolSlug: 'reorder-point-calculator' },
      { id: 'wf03-3', label: l('Lập ngân sách mua sắm', 'Set procurement budget', '制定采购预算', '調達予算を策定', '구매 예산 수립'), toolSlug: 'procurement-budget-calculator' },
      { id: 'wf03-4', label: l('Mở trung tâm cung ứng định kỳ', 'Open recurring supply center', '进入定期供应中心', '定期供給センターを開く', '정기 공급 센터 열기'), route: '/supply' },
    ],
  },
  {
    id: 'WF04',
    slug: 'supplier-sourcing',
    title: l('Tìm nhà cung cấp', 'Supplier sourcing', '寻找供应商', '仕入先探索', '공급업체 탐색'),
    summary: l(
      'Lọc nhà sản xuất/phân phối, chấm điểm năng lực, so sánh tổng chi phí mua hàng và gửi yêu cầu báo giá.',
      'Filter verified/demo suppliers, score capability, compare landed costs, and prepare RFQs.',
      '筛选制造商与分销商、评估能力、对比综合采购成本并准备询价。',
      'メーカー・卸を選定し、能力評価・総コスト比較・見積依頼を行います。',
      '제조사·유통사를 선별하고 역량 평가, 총비용 비교 및 견적 요청을 준비합니다.'
    ),
    startPoint: l('Bộ phận mua hàng / Tìm nguồn', 'Sourcing / Buyer team', '寻源 / 采购团队', '調達・バイヤーチーム', '소싱 / 구매팀'),
    requiredRole: 'buyer_member',
    dataScope: l('Danh bạ doanh nghiệp, vai trò chuỗi cung ứng, chứng nhận, MOQ', 'Directory entries, supply chain roles, certs, MOQ', '企业名录、供应链角色、资质与起订量', '企業一覧・供給役割・認証・MOQ', '기업 디렉토리, 공급망 역할, 인증, MOQ'),
    outcome: l('Danh sách ngắn nhà cung cấp kèm bảng so sánh báo giá', 'Shortlisted suppliers with quote comparison matrix', '供应商短名单与报价对比表', '候補仕入先リストと見比較表', '후보 공급업체 목록 및 견적 비교표'),
    confirmationNote: l(
      'Yêu cầu báo giá chỉ được gửi khi người mua nhấn xác nhận.',
      'Quote requests are dispatched only upon explicit buyer confirmation.',
      '询价单仅在买家明确确认后发送。',
      '見積依頼はバイヤーが明示的に確定した後に送信されます。',
      '견적 요청은 구매자의 명시적 확인 후에만 발송됩니다.'
    ),
    steps: [
      { id: 'wf04-1', label: l('Tra cứu nguồn hàng nhà máy', 'Browse factory-direct suppliers', '浏览工厂直供名录', '工場直販サプライヤー検索', '공장 직거래 공급업체 탐색'), route: '/factory' },
      { id: 'wf04-2', label: l('Đánh giá điểm nhà cung cấp', 'Score supplier capability', '供应商综合评分', 'サプライヤー評価スコア算出', '공급업체 역량 평가'), toolSlug: 'supplier-evaluation-scorecard' },
      { id: 'wf04-3', label: l('So sánh báo giá chi tiết', 'Compare supplier quotations', '对比多家报价', '見積比較を実施', '견적 비교 수행'), toolSlug: 'quote-comparison' },
      { id: 'wf04-4', label: l('Soạn thư yêu cầu báo giá', 'Draft formal RFQ message', '生成标准询价函', '正式見積依頼文を作成', '공식 견적 요청서 작성'), toolSlug: 'rfq-template-generator' },
    ],
  },
  {
    id: 'WF05',
    slug: 'distributor-sourcing',
    title: l('Tìm nhà phân phối', 'Distributor sourcing', '寻找分销商', '販売代理店探索', '유통사 탐색'),
    summary: l(
      'Xác định vùng phủ địa lý, tính chiết khấu và biên lợi nhuận kênh phân phối trước khi ký thỏa thuận.',
      'Map geographic coverage, model channel discounts and margins before partnership outreach.',
      '规划区域覆盖并测算渠道折扣与毛利后再发起合作接洽。',
      '地域網を可視化し、チャネル割引と利益率を試算してから交渉します。',
      '지역 커버리지를 분석하고 채널 할인·마진을 산정한 후 협력을 추진합니다.'
    ),
    startPoint: l('Nhà sản xuất / Chủ thương hiệu', 'Manufacturer / Brand owner', '制造商 / 品牌方', 'メーカー / ブランドオーナー', '제조사 / 브랜드 오너'),
    requiredRole: 'seller_admin',
    dataScope: l('Bản đồ phân phối, chính sách giá sỉ, năng lực kho vùng', 'Distribution atlas, wholesale tiers, regional warehouse reach', '分销地图、批发政策与区域仓储能力', '流通マップ・卸価格・地域倉庫網', '유통 지도, 도매 정책, 지역 물류 역량'),
    outcome: l('Kế hoạch mở rộng kênh phân phối theo khu vực', 'Regional distribution expansion shortlist', '区域分销拓展候选清单', '地域別流通拡張リスト', '지역별 유통 확장 후보 목록'),
    confirmationNote: l(
      'Chính sách đại lý được bảo mật và chỉ gửi khi có xác nhận hai chiều.',
      'Channel terms remain private until confirmed by both parties.',
      '渠道政策在双方确认前保持私密。',
      '代理店条件は双方合意まで非公開で管理されます。',
      '유통 조건은 양측 확인 전까지 비공개로 유지됩니다.'
    ),
    steps: [
      { id: 'wf05-1', label: l('Khám phá bản đồ phân phối', 'Inspect distribution atlas', '查看分销地图', '流通アトラスを確認', '유통 아틀라스 확인'), route: '/distribution-atlas' },
      { id: 'wf05-2', label: l('Tính tỷ lệ chiết khấu kênh', 'Model distributor discount tiers', '测算渠道折扣比例', '代理店割引率を試算', '유통 할인율 계산'), toolSlug: 'discount-calculator' },
      { id: 'wf05-3', label: l('Phân biệt biên lợi nhuận và cộng giá', 'Verify margin vs markup', '区分毛利率与加价率', '利益率とマークアップを確認', '마진율 vs 마크업 확인'), toolSlug: 'profit-margin-calculator' },
      { id: 'wf05-4', label: l('Gửi thư mời hợp tác đối tác', 'Draft partnership outreach letter', '生成合作邀请函', '提携依頼文を作成', '제휴 제안서 작성'), toolSlug: 'international-partnership-letter' },
    ],
  },
  {
    id: 'WF06',
    slug: 'business-partner-matching',
    title: l('Tìm đối tác kinh doanh', 'Business partner matching', '寻找商业合作伙伴', 'ビジネスパートナー探索', '비즈니스 파트너 매칭'),
    summary: l(
      'Kết nối dựa trên dữ liệu ngành, nhóm bổ trợ không trùng lặp và cơ chế giới thiệu minh bạch phi đa cấp.',
      'Connect via sector fit, complementary spheres, and transparent non-MLM referral rules.',
      '基于行业互补性与非传销透明引荐机制匹配合作伙伴。',
      '業種適合性・補完関係・非MLMの透明な紹介ルールで連携します。',
      '업종 적합성, 보완 관계 및 비다단계 투명 추천 규칙으로 매칭합니다.'
    ),
    startPoint: l('Chủ doanh nghiệp / Phát triển kinh doanh', 'Founder / BD lead', '企业负责人 / 商务拓展', '経営者 / 事業開発担当', '대표자 / 사업개발 담당'),
    requiredRole: 'company_member',
    dataScope: l('Hồ sơ Business 360, nhóm ngành bổ trợ, nhu cầu hợp tác', 'Business 360 profiles, complementary spheres, collab needs', 'Business 360档案、互补行业与合作需求', 'Business 360・補完領域・協業ニーズ', 'Business 360, 보완 분야, 협력 수요'),
    outcome: l('Danh sách đối tác phù hợp kèm lý do đề xuất minh bạch', 'Explainable partner matches ready for intro', '带推荐依据的匹配伙伴清单', '根拠付きの候補パートナー一覧', '추천 근거가 포함된 파트너 목록'),
    confirmationNote: l(
      'Thông tin liên hệ riêng tư chỉ được chia sẻ khi có sự đồng ý của chủ sở hữu.',
      'Private contact details are shared only with explicit owner consent.',
      '私密联系方式仅在主体同意后才可共享。',
      '非公開連絡先は本人の同意がある場合のみ共有されます。',
      '비공개 연락처는 소유자 동의 시에만 공유됩니다.'
    ),
    steps: [
      { id: 'wf06-1', label: l('Mở công cụ ghép nối có giải thích', 'Open explainable matching engine', '进入可解释匹配引擎', '説明可能なマッチングを開く', '설명 가능한 매칭 열기'), route: '/matching' },
      { id: 'wf06-2', label: l('Xem hồ sơ Business 360 công khai', 'Review Business 360 profiles', '浏览企业360档案', 'Business 360プロフィール確認', 'Business 360 프로필 확인'), route: '/business-360' },
      { id: 'wf06-3', label: l('Chuẩn bị bài giới thiệu doanh nghiệp', 'Prepare concise business pitch', '生成企业简介文稿', '企業紹介文を作成', '기업 소개 문구 작성'), toolSlug: 'company-profile-draft' },
      { id: 'wf06-4', label: l('Ghi nhận kết nối tại mạng lưới', 'Track intro in network workspace', '在人脉工作台跟进', 'ネットワーク画面で進捗管理', '네트워크에서 연결 관리'), route: '/network' },
    ],
  },
  {
    id: 'WF07',
    slug: 'office-leasing',
    title: l('Thuê văn phòng', 'Office leasing', '办公场地租赁', 'オフィス賃貸', '사무실 임대'),
    summary: l(
      'Tra cứu mặt bằng theo bản đồ, kiểm tra lịch trống, tính chi phí trên mỗi nhân viên và đặt lịch xem.',
      'Search spaces on map, check availability, compute cost per employee, and book viewings.',
      '地图检索场地、核验档期、测算人均办公成本并预约看房。',
      '地図から物件を検索し、空き状況確認・社員単価試算・内見予約を行います。',
      '지도에서 공간을 검색하고 일정 확인, 인당 비용 계산 및 방문 예약을 진행합니다.'
    ),
    startPoint: l('Doanh nghiệp đang mở rộng / Chuyển văn phòng', 'Growing or relocating company', '扩张或搬迁企业', '拠点拡大・移転企業', '확장 또는 이전 기업'),
    requiredRole: 'buyer_member',
    dataScope: l('Tọa độ mặt bằng, diện tích, giá thuê/m², lịch trống', 'Space coordinates, area, rent/m², availability calendar', '场地坐标、面积、租金单价与空置日历', '物件座標・面積・賃料・空き状況', '공간 좌표, 면적, 임대료, 가용 일정'),
    outcome: l('Lịch khảo sát mặt bằng và dự toán chi phí thuê', 'Scheduled site tour and rent budget sheet', '预约看房日程与租赁预算表', '内見予約と賃料予算シート', '방문 예약 및 임대 예산표'),
    confirmationNote: l(
      'Hệ thống ngăn đặt trùng lịch và không thu cọc tự động.',
      'Double booking is blocked and no automated deposit is collected.',
      '系统防止档期冲突且不会自动扣收押金。',
      '重複予約を防止し、手付金の自動決済は行いません。',
      '중복 예약을 차단하며 자동 보증금 청구는 하지 않습니다.'
    ),
    steps: [
      { id: 'wf07-1', label: l('Tính chi phí trên mỗi nhân viên', 'Compute cost per employee', '计算人均办公成本', '社員1人あたり費用試算', '직원 1인당 비용 계산'), toolSlug: 'cost-per-employee-calculator' },
      { id: 'wf07-2', label: l('So sánh danh sách không gian', 'Browse office & coworking spaces', '浏览办公与共享空间', 'オフィス・コワーキング一覧', '사무실·공유오피스 탐색'), route: '/office-space' },
      { id: 'wf07-3', label: l('Xem vị trí trên bản đồ doanh nghiệp', 'Verify location on atlas', '在地图核对区位', 'アトラスで立地確認', '아틀라스에서 위치 확인'), route: '/atlas' },
      { id: 'wf07-4', label: l('Quản lý lịch xem và đặt chỗ', 'Manage booking requests', '管理预约记录', '予約一覧を管理', '예약 현황 관리'), route: '/bookings' },
    ],
  },
  {
    id: 'WF08',
    slug: 'equipment-rental',
    title: l('Thuê thiết bị', 'Equipment rental', '设备租赁', '機器レンタル', '장비 렌탈'),
    summary: l(
      'So sánh hiệu quả đầu tư mua đứt và thuê linh hoạt, kiểm tra lịch thiết bị và lập yêu cầu thuê.',
      'Compare buy-vs-rent ROI, check inventory windows, and draft flexible rental requests.',
      '对比购置与租赁回报率、确认档期并提交灵活租赁需求。',
      '購入とレンタルのROIを比較し、在庫日程を確認して手配します。',
      '구매 대비 렌탈 ROI를 비교하고 일정을 확인하여 렌탈을 요청합니다.'
    ),
    startPoint: l('Dự án ngắn hạn / Bộ phận IT & hành chính', 'Project / IT & admin team', '项目组 / IT与行政', 'プロジェクト・IT総務部門', '프로젝트 / IT·총무팀'),
    requiredRole: 'buyer_member',
    dataScope: l('Danh mục thiết bị cho thuê, thời hạn, cọc hoàn trả, bảo trì', 'Rental assets, duration, refundable deposit, maintenance', '租赁资产、租期、可退押金与维护条款', 'レンタル機器・期間・預かり金・保守', '렌탈 장비, 기간, 보증금, 유지보수'),
    outcome: l('Đề xuất thuê thiết bị được phê duyệt nội bộ', 'Internally approved rental request', '内部审批通过的设备租赁单', '社内承認済みレンタル申請', '내부 승인된 렌탈 요청서'),
    confirmationNote: l(
      'Không phát sinh hợp đồng thuê trước khi kiểm duyệt và xác nhận.',
      'No rental agreement is executed without review and confirmation.',
      '未经审核与确认不会生效租赁合同。',
      '確認前にレンタル契約が締結されることはありません。',
      '검토 및 확인 전에는 렌탈 계약이 체결되지 않습니다.'
    ),
    steps: [
      { id: 'wf08-1', label: l('Tính hiệu quả đầu tư mua so với thuê', 'Check ROI for rent vs buy', '计算投资回报率对比', '投資対効果を比較', '투자 수익률(ROI) 비교'), toolSlug: 'roi-calculator' },
      { id: 'wf08-2', label: l('Kiểm tra dòng tiền dự án', 'Verify project cash flow impact', '核验项目现金流', 'キャッシュフロー影響確認', '현금흐름 영향 확인'), toolSlug: 'cash-flow-calculator' },
      { id: 'wf08-3', label: l('Chọn gói thiết bị cho thuê', 'Browse rental equipment hub', '浏览租赁设备目录', 'レンタル機器を検索', '렌탈 장비 센터 탐색'), route: '/rental' },
    ],
  },
  {
    id: 'WF09',
    slug: 'event-organization',
    title: l('Tổ chức sự kiện', 'Event organization', '举办商务活动', 'イベント開催', '비즈니스 행사 개최'),
    summary: l(
      'Lập kế hoạch sự kiện, dự toán ngân sách, thiết lập đăng ký, mã QR check-in và đo lường chuyển đổi.',
      'Plan run-of-show, budget, registration, QR check-in, and post-event conversion metrics.',
      '制定活动方案、预算、报名、二维码签到与转化评估。',
      '企画・予算・申込・QR受付・成果測定までを管理します。',
      '행사 기획, 예산, 등록, QR 체크인 및 성과 측정을 관리합니다.'
    ),
    startPoint: l('Ban tổ chức / Tiếp thị doanh nghiệp', 'Event organizer / Marketing', '主办方 / 市场团队', '主催者 / マーケティング', '행사 주최자 / 마케팅팀'),
    requiredRole: 'company_admin',
    dataScope: l('Sức chứa, lịch sự kiện, ngân sách, mã QR điểm danh', 'Capacity, schedule, budget, QR check-in tags', '容量、日程、预算与签到二维码', '定員・日程・予算・QR受付コード', '수용 인원, 일정, 예산, QR 체크인'),
    outcome: l('Sự kiện sẵn sàng mở đăng ký công khai', 'Event published and ready for registrations', '可开放报名的活动页面', '申込受付可能なイベント公開', '공개 등록이 가능한 행사'),
    confirmationNote: l(
      'Không tự động thu phí vé thật hoặc phát hành phần thưởng tiền mặt.',
      'Live ticketing charges and automatic cash rewards remain disabled.',
      '默认禁用真实票务收费与自动现金奖励。',
      '実決済チケット課金および自動現金報酬は無効です。',
      '실제 티켓 결제 및 자동 현금 보상은 비활성화되어 있습니다.'
    ),
    steps: [
      { id: 'wf09-1', label: l('Lập ngân sách và đo lường KPI', 'Estimate budget & event ROI', '测算预算与目标KPI', '予算とKPIを試算', '예산 및 목표 KPI 산정'), toolSlug: 'marketing-budget-calculator' },
      { id: 'wf09-2', label: l('Tạo mã QR đăng ký/check-in', 'Generate real scannable QR code', '生成可扫描二维码', 'スキャン可能なQRを生成', '스캔 가능한 QR 코드 생성'), toolSlug: 'qr-code-generator' },
      { id: 'wf09-3', label: l('Khởi tạo trong phòng điều phối sự kiện', 'Configure in Event Studio', '进入活动工作室配置', 'イベントスタジオで設定', '이벤트 스튜디오에서 구성'), route: '/event-studio' },
      { id: 'wf09-4', label: l('Xem danh sách 30 sự kiện mẫu', 'Browse community events calendar', '查看30场示例活动', 'コミュニティイベント一覧', '커뮤니티 행사 목록 보기'), route: '/community-events' },
    ],
  },
  {
    id: 'WF10',
    slug: 'international-expansion',
    title: l('Phát triển thị trường quốc tế', 'International market expansion', '拓展国际市场', '海外市場展開', '해외 시장 진출'),
    summary: l(
      'Khảo sát hành lang Việt Nam – Hàn Quốc – Nhật Bản – Trung Quốc, tra cứu Incoterms, múi giờ và mẫu RFQ song ngữ.',
      'Explore VN–KR–JP–CN corridors, Incoterms® 2020, time zones, and cross-border RFQ templates.',
      '调研越韩日中贸易走廊、国际贸易术语、时区与跨境询价函。',
      '越韓日中ルート・インコタームズ2020・時差・越境見積テンプレートを活用します。',
      '베·한·일·중 무역 회랑, 인코텀즈 2020, 시차 및 해외 견적서를 활용합니다.'
    ),
    startPoint: l('Doanh nghiệp xuất nhập khẩu', 'Export / Import business', '进出口企业', '輸出入事業者', '수출입 기업'),
    requiredRole: 'company_member',
    dataScope: l('Tỷ giá người dùng tự nhập, Incoterms® 2020, mã múi giờ', 'User-entered FX rate, Incoterms® 2020, timezone tables', '用户自填汇率、贸易术语与时区对照', '手入力為替レート・インコタームズ2020・時差', '직접 입력 환율, 인코텀즈 2020, 시차'),
    outcome: l('Hồ sơ tiếp cận đối tác quốc tế sẵn sàng trao đổi', 'Cross-border outreach pack ready for negotiation', '可用于洽谈的跨境接洽资料包', '海外商談準備パッケージ', '해외 협상 준비 패키지'),
    confirmationNote: l(
      'Không sử dụng tỷ giá giả; mọi tỷ giá và thuế nhập khẩu cần người dùng đối chiếu nguồn chính thức.',
      'No fabricated FX rates are used; confirm official rates and tariffs before signing.',
      '不使用虚构汇率，签署前请核对官方汇率与关税政策。',
      '架空の為替レートは使用せず、公式レートと関税率の確認を前提とします。',
      '가상 환율을 사용하지 않으며 공식 환율과 관세율을 반드시 확인하세요.'
    ),
    steps: [
      { id: 'wf10-1', label: l('Quy đổi tiền tệ theo tỷ giá tự nhập', 'Convert currency with entered rate', '按自填汇率换算货币', '手入力レートで通貨換算', '직접 입력 환율로 환산'), toolSlug: 'currency-converter' },
      { id: 'wf10-2', label: l('Tra cứu điều kiện giao hàng Incoterms', 'Review Incoterms® 2020 reference', '查阅 Incoterms® 2020', 'インコタームズ2020確認', '인코텀즈 2020 확인'), toolSlug: 'incoterms-reference' },
      { id: 'wf10-3', label: l('Soạn mẫu câu giao dịch 5 ngôn ngữ', 'Use 5-language B2B phrasebook', '使用五语商务短语库', '5言語ビジネス定型文', '5개 국어 비즈니스 문구'), toolSlug: 'business-phrase-translator' },
      { id: 'wf10-4', label: l('Kết nối hành lang Việt – Hàn', 'Open VN–Korea Connect hub', '进入越韩商贸对接中心', '越韓コネクトを開く', '한-베 커넥트 열기'), route: '/vn-korea' },
    ],
  },
];

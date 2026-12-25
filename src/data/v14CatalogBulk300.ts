import type { LocalizedText5, V14Channel, V14ExpandedProduct, V14SectorKey } from './v14CatalogExpansion';

export type V14ServicePricingModel =
  | 'fixed_package'
  | 'per_m2'
  | 'per_hour'
  | 'monthly_retainer'
  | 'custom_quote';

export interface V14ExpandedService {
  id: string;
  code: string;
  name: LocalizedText5;
  summary: LocalizedText5;
  sector: V14SectorKey;
  pricingModel: V14ServicePricingModel;
  referencePriceVnd: number;
  unit: LocalizedText5;
  slaHours: number;
  city: string;
  country: 'VN' | 'KR' | 'JP' | 'CN';
  corridor: 'domestic_vn' | 'vn_kr' | 'vn_jp' | 'vn_cn';
  isDemo: true;
  classification: 'DEMO';
}

export const V14_PRICING_MODEL_LABELS: Record<V14ServicePricingModel, LocalizedText5> = {
  fixed_package: { vi: 'Gói trọn gói', en: 'Fixed package', zh: '固定套餐', ja: '定額パッケージ', ko: '정액 패키지' },
  per_m2: { vi: 'Theo diện tích m²', en: 'Per sqm', zh: '按平方米', ja: '㎡単価', ko: '㎡당 단가' },
  per_hour: { vi: 'Theo giờ tư vấn', en: 'Hourly rate', zh: '按小时计费', ja: '時間単価', ko: '시간당 요금' },
  monthly_retainer: { vi: 'Hợp đồng tháng', en: 'Monthly retainer', zh: '按月服务', ja: '月額契約', ko: '월 정액 계약' },
  custom_quote: { vi: 'Báo giá theo khảo sát', en: 'Custom quote', zh: '定制报价', ja: '個別見積', ko: '맞춤 견적' },
};

const L = (vi: string, en: string, zh: string, ja: string, ko: string): LocalizedText5 => ({ vi, en, zh, ja, ko });

const U_PCS = L('chiếc', 'unit', '件', '台', '개');
const U_SET = L('bộ', 'set', '套', 'セット', '세트');
const U_BOX = L('thùng', 'carton', '箱', '箱', '박스');
const U_ROLL = L('cuộn', 'roll', '卷', '巻', '롤');
const U_LOT = L('lô', 'lot', '批', 'ロット', '로트');
const U_PKG = L('gói', 'package', '包', 'パック', '패키지');
const U_M2 = L('m²', 'sqm', '平方米', '㎡', '㎡');
const U_MONTH = L('tháng', 'month', '月', '月', '월');
const U_HOUR = L('giờ', 'hour', '小时', '時間', '시간');
const U_VISIT = L('lượt', 'visit', '次', '回', '회');

interface BaseProductSeed {
  sector: V14SectorKey;
  unit: LocalizedText5;
  basePrice: number;
  moq: number;
  lead: number;
  warranty: number;
  channel: V14Channel;
  name: LocalizedText5;
  summary: LocalizedText5;
}

interface VariantSeed {
  suffix: LocalizedText5;
  priceMul: number;
  moqMul: number;
  channel?: V14Channel;
  region: string;
}

const REGIONS_VN = [
  'TP.HCM',
  'Hà Nội',
  'Bình Dương',
  'Đồng Nai',
  'Đà Nẵng',
  'Hải Phòng',
  'Bắc Ninh',
  'Cần Thơ',
];

const PRODUCT_VARIANTS: VariantSeed[] = [
  {
    suffix: L('bản tiêu chuẩn', 'standard grade', '标准款', '標準仕様', '표준형'),
    priceMul: 1,
    moqMul: 1,
    region: 'TP.HCM',
  },
  {
    suffix: L('bản công nghiệp bền bỉ', 'heavy-duty grade', '加厚商用款', '高耐久業務仕様', '고내구 산업형'),
    priceMul: 1.28,
    moqMul: 2,
    region: 'Bình Dương',
  },
];

// 100 distinct B2B base products × 2 curated commercial grades = 200 distinct SKUs
const BASE_PRODUCTS_100: BaseProductSeed[] = [
  // Office Furniture (8)
  { sector: 'office_furniture', unit: U_PCS, basePrice: 3_400_000, moq: 4, lead: 5, warranty: 24, channel: 'mall', name: L('Bàn làm việc chân chữ U 140x70cm', 'U-leg office desk 140x70cm', 'U型钢脚办公桌 140x70cm', 'U字脚オフィスデスク 140x70cm', 'U자형 스틸 프레임 책상 140x70cm'), summary: L('Mặt gỗ phủ melamine chống trầy, khung thép sơn tĩnh điện.', 'Scratch-resistant melamine top with steel frame.', '防刮三聚氰胺桌面配钢架。', '耐傷メラミン天板とスチール脚。', '스크래치 방지 상판 및 스틸 프레임.') },
  { sector: 'office_furniture', unit: U_PCS, basePrice: 7_200_000, moq: 2, lead: 7, warranty: 36, channel: 'factory_direct', name: L('Bàn họp gỗ công nghiệp 280x120cm', 'Conference table 280x120cm', '会议桌 280x120cm', '会議テーブル 280x120cm', '회의용 테이블 280x120cm'), summary: L('Chừa sẵn hộp ổ điện âm giữa bàn cho thiết bị họp.', 'Recessed central cable hatch for conferencing gear.', '中央内置走线盒便于会议设备接入。', '中央に配線ボックスを備えた会議卓。', '중앙 매립형 콘센트 박스 내장.') },
  { sector: 'office_furniture', unit: U_PCS, basePrice: 1_950_000, moq: 6, lead: 3, warranty: 24, channel: 'wholesale', name: L('Ghế phòng họp chân quỳ bọc da tổng hợp', 'Cantilever meeting chair', '弓形脚会议椅', 'カンチレバー会議チェア', '캔틸레버 회의용 의자'), summary: L('Khung mạ bền bỉ, đệm mút đúc êm ái.', 'Durable frame with molded foam cushion.', '稳固钢架配高回弹定型海绵。', '頑丈な脚部と成形クッション。', '견고한 프레임과 성형 쿠션.') },
  { sector: 'office_furniture', unit: U_PCS, basePrice: 2_850_000, moq: 4, lead: 4, warranty: 24, channel: 'mall', name: L('Tủ hồ sơ cao 2 cánh kính lùa', 'Tall sliding-glass filing cabinet', '双门移门玻璃文件柜', '引違いガラス書庫', '슬라이딩 유리 서류장'), summary: L('Ngăn điều chỉnh độ cao linh hoạt, kèm khóa an toàn.', 'Adjustable shelves with integrated cylinder lock.', '隔板高度可调并附安全锁具。', '可動棚・シリンダー錠付き。', '높이 조절 선반 및 안전 잠금장치.') },
  { sector: 'office_furniture', unit: U_SET, basePrice: 9_800_000, moq: 1, lead: 10, warranty: 36, channel: 'factory_direct', name: L('Quầy lễ tân chữ L mặt đá nhân tạo', 'L-shaped reception counter', 'L型人造石前台接待台', 'L字型受付カウンター', 'L자형 리셉션 데스크'), summary: L('Tối ưu không gian sảnh đón khách hiện đại.', 'Tailored for modern corporate lobby reception.', '适配现代企业迎宾大厅布局。', 'モダンなエントランスに最適。', '현대적 로비 공간에 최적화.') },
  { sector: 'office_furniture', unit: U_SET, basePrice: 5_600_000, moq: 2, lead: 6, warranty: 24, channel: 'wholesale', name: L('Sofa băng chờ khách văn phòng 3 chỗ', '3-seat office lobby sofa', '办公接待三人位沙发', 'ロビー用3人掛けソファ', '사무실 로비 3인용 소파'), summary: L('Bọc vải nỉ chống bám bẩn, khung gỗ sấy khô.', 'Stain-resistant upholstery with kiln-dried frame.', '防污耐磨面料配实木框架。', '防汚張地・乾燥木製フレーム。', '오염 방지 원단 및 건조 목재 프레임.') },
  { sector: 'office_furniture', unit: U_PCS, basePrice: 1_250_000, moq: 10, lead: 2, warranty: 12, channel: 'clearance', name: L('Hộc tủ di động 3 ngăn kéo có bánh xe', 'Mobile 3-drawer pedestal', '三抽移动文件柜', '3段移動式袖机', '3단 이동식 서랍장'), summary: L('Gọn nhẹ dưới gầm bàn, bánh xe có khóa hãm.', 'Fits under standard desks with locking casters.', '可收纳于桌下并带刹车滚轮。', 'デスク下収納・ストッパー付。', '책상 하부 수납 및 고정 바퀴.') },
  { sector: 'office_furniture', unit: U_PCS, basePrice: 3_150_000, moq: 5, lead: 5, warranty: 24, channel: 'rental', name: L('Ghế đào tạo xếp gọn kèm bàn viết', 'Foldable training chair with tablet arm', '带写字板折叠培训椅', 'メモ台付折りたたみ研修チェア', '접이식 교육용 테이블 의자'), summary: L('Xếp chồng tiết kiệm diện tích cho hội trường.', 'Stackable frame ideal for seminar rooms.', '可折叠堆放节省会议室空间。', 'スタッキング可能で省スペース。', '적재 보관으로 공간 절약.') },

  // IT & Cloud (8)
  { sector: 'it_cloud', unit: U_PCS, basePrice: 24_500_000, moq: 2, lead: 4, warranty: 36, channel: 'mall', name: L('Máy trạm đồ họa để bàn Xeon/64GB', 'CAD workstation desktop 64GB', '图形工作站主机 64GB', '設計用ワークステーション 64GB', '그래픽 워크스테이션 64GB'), summary: L('Tối ưu xử lý bản vẽ kỹ thuật và dựng hình 3D.', 'Built for engineering CAD and 3D modeling.', '适合工程制图与三维渲染。', 'CAD設計・3D制作向け構成。', '설계 CAD 및 3D 작업 최적화.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 8_900_000, moq: 3, lead: 3, warranty: 24, channel: 'wholesale', name: L('Máy in laser đa năng in 2 mặt mạng LAN', 'Duplex network laser MFP', '双面网络激光一体机', '両面対応ネットワーク複合機', '양면 네트워크 레이저 복합기'), summary: L('Tốc độ cao, tích hợp quét tài liệu tự động.', 'Fast print speed with automatic document feeder.', '高速打印配自动输稿扫描器。', '高速印刷・自動原稿送り搭載。', '고속 출력 및 자동 스캔 지원.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 12_800_000, moq: 1, lead: 3, warranty: 36, channel: 'mall', name: L('Thiết bị lưu trữ mạng NAS 4 khay ổ cứng', '4-bay business NAS enclosure', '4盘位企业级NAS存储', '4ベイ法人向けNAS', '4베이 기업용 NAS 스토리지'), summary: L('Chia sẻ tài liệu nội bộ an toàn và sao lưu tự động.', 'Centralized file sharing with snapshot backup.', '集中文件共享与快照备份。', '社内ファイル共有・自動退避。', '사내 파일 공유 및 자동 백업.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 4_200_000, moq: 4, lead: 2, warranty: 24, channel: 'mall', name: L('Bộ lưu điện UPS sóng sin 1500VA', '1500VA line-interactive UPS', '1500VA不间断电源UPS', '1500VA無停電電源装置', '1500VA 무정전 전원장치 UPS'), summary: L('Bảo vệ máy chủ và thiết bị mạng khi mất điện đột ngột.', 'Protects servers and switches against outages.', '断电时保护服务器与网络设备。', '停電時にサーバーを安全保護。', '정전 시 서버 및 네트워크 보호.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 2_350_000, moq: 5, lead: 2, warranty: 24, channel: 'group_buy', name: L('Đế chuyển đổi USB-C đa cổng màn hình kép', 'Dual-display USB-C docking station', '双屏扩展USB-C扩展坞', 'デュアル画面USB-Cドック', '듀얼 모니터 USB-C 도킹스테이션'), summary: L('Kết nối sạc nhanh, mạng dây và hai màn hình cùng lúc.', 'Pass-through power, wired LAN, and dual video.', '支持供电、有线网及双屏输出。', '給電・有線LAN・2画面出力対応。', '충전·유선랜·듀얼 화면 동시 연결.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 5_450_000, moq: 2, lead: 3, warranty: 12, channel: 'rental', name: L('Máy chiếu laser phòng họp độ sáng cao', 'High-lumen meeting laser projector', '高亮会议室激光投影仪', '高輝度会議用レーザープロジェクター', '고휘도 회의용 레이저 프로젝터'), summary: L('Hiển thị rõ chữ ngay cả khi bật đèn phòng.', 'Readable text even in sunlit conference rooms.', '开灯环境下文字依然清晰。', '明るい会議室でも鮮明に表示。', '조명 아래서도 선명한 가독성.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 1_850_000, moq: 6, lead: 2, warranty: 24, channel: 'wholesale', name: L('Tai nghe chụp tai khử ồn cho tổng đài', 'Noise-canceling USB headset', '降噪呼叫中心USB耳麦', 'ノイズ低減USBヘッドセット', '노이즈 캔슬링 USB 헤드셋'), summary: L('Micro lọc tạp âm, đeo êm suốt ca làm việc.', 'Clear voice mic with cushioned all-day fit.', '清晰拾音全天佩戴舒适。', 'クリアな通話・長時間快適設計。', '선명한 마이크 및 장시간 편안함.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 6_700_000, moq: 2, lead: 3, warranty: 24, channel: 'mall', name: L('Máy quét tài liệu hai mặt tốc độ cao', 'High-speed duplex document scanner', '高速双面文档扫描仪', '高速両面ドキュメントスキャナ', '고속 양면 문서 스캐너'), summary: L('Phục vụ số hóa chứng từ kế toán và hồ sơ nhân sự.', 'Ideal for accounting and HR digitization.', '适合财税凭证与档案数字化。', '経理証憑・人事書類の電子化に。', '회계 증빙·인사 문서 디지털화.') },

  // Network & Security (6)
  { sector: 'network_security', unit: U_PCS, basePrice: 5_900_000, moq: 2, lead: 3, warranty: 36, channel: 'mall', name: L('Bộ chuyển mạch lõi 48 cổng Gigabit', '48-port Gigabit managed switch', '48口千兆网管交换机', '48ポート管理型スイッチ', '48포트 기가비트 관리형 스위치'), summary: L('Phân luồng mạng nội bộ ổn định cho văn phòng lớn.', 'Stable VLAN routing for growing offices.', '稳定支持多网段办公互联。', '大規模オフィス向け安定VLAN設計。', '대규모 사무실 안정적 VLAN 운영.') },
  { sector: 'network_security', unit: U_PCS, basePrice: 3_100_000, moq: 4, lead: 2, warranty: 36, channel: 'wholesale', name: L('Bộ phát Wi-Fi 6 gắn tường cho phòng họp', 'Wall-plate Wi-Fi 6 access point', '面板式Wi-Fi 6无线AP', '壁埋込型Wi-Fi 6アクセスポイント', '벽부형 Wi-Fi 6 무선 AP'), summary: L('Phủ sóng đều từng khu vực, quản trị tập trung.', 'Seamless roaming with centralized management.', '无缝漫游支持集中管理。', 'シームレス接続・一元管理対応。', '끊김 없는 로밍 및 중앙 관리.') },
  { sector: 'network_security', unit: U_PCS, basePrice: 1_950_000, moq: 5, lead: 3, warranty: 24, channel: 'factory_direct', name: L('Camera thân trụ ngoài trời chống nước IP67', 'IP67 outdoor bullet security camera', 'IP67室外防水枪型监控', 'IP67屋外防水監視カメラ', 'IP67 실외 방수 보안 카메라'), summary: L('Vỏ hợp kim bền nắng mưa, nhìn rõ ban đêm.', 'Weatherproof alloy housing with IR night vision.', '耐候合金机身高清夜视。', '耐候筐体・赤外線暗視対応。', '내후성 하우징 및 야간 적외선.') },
  { sector: 'network_security', unit: U_SET, basePrice: 9_200_000, moq: 1, lead: 5, warranty: 24, channel: 'mall', name: L('Cổng dò kim loại an ninh ra vào nhà xưởng', 'Walk-through security metal detector', '工厂安检金属探测门', '工場向け金属探知ゲート', '공장 출입용 금속 탐지 게이트'), summary: L('Phân vùng cảnh báo chính xác cho khu sản xuất.', 'Multi-zone alerts for plant entrance screening.', '多区段精准报警安检防护。', '多ゾーン検知で厳密な入場確認。', '다중 구역 정밀 감지 보안.') },
  { sector: 'network_security', unit: U_PCS, basePrice: 1_450_000, moq: 4, lead: 2, warranty: 24, channel: 'wholesale', name: L('Bộ nguồn cấp điện tập trung PoE 16 cổng', '16-port PoE+ rack injector', '16口PoE+集中供电模块', '16ポートPoE+給電ユニット', '16포트 PoE+ 전원 공급기'), summary: L('Cấp nguồn gọn gàng cho camera và điểm phát Wi-Fi.', 'Clean power delivery for cameras and APs.', '简化监控与无线设备布线。', 'カメラ・APの配線を簡素化。', '카메라·AP 배선 단순화.') },
  { sector: 'network_security', unit: U_PCS, basePrice: 2_650_000, moq: 2, lead: 3, warranty: 24, channel: 'mall', name: L('Bộ đàm cầm tay liên lạc nội bộ xưởng', 'UHF industrial two-way radio', '工业手持防摔对讲机', '業務用特定小電力トランシーバー', '산업용 무전기'), summary: L('Âm lượng lớn, pin bền suốt hai ca trực.', 'Loud audio with dual-shift battery life.', '音量洪亮双班长续航。', '大音量設計・長時間バッテリー。', '대음량 및 장시간 배터리.') },

  // Stationery & Print (6)
  { sector: 'stationery_print', unit: U_BOX, basePrice: 445_000, moq: 10, lead: 1, warranty: 0, channel: 'recurring', name: L('Giấy in A3 định lượng cao đóng thùng', 'Heavyweight A3 copy paper case', 'A3高克重复印纸整箱', 'A3厚手コピー用紙1箱', 'A3 고평량 복사용지 박스'), summary: L('Chuyên dụng in bản vẽ và bảng tổng hợp rộng.', 'Crisp output for drawings and wide spreadsheets.', '适用于工程图及宽表打印。', '図面やワイド表の印刷に最適。', '도면 및 넓은 표 인쇄용.') },
  { sector: 'stationery_print', unit: U_SET, basePrice: 790_000, moq: 4, lead: 2, warranty: 12, channel: 'mall', name: L('Bảng kính từ viết bút dạ treo tường 120x180cm', 'Magnetic glass whiteboard 120x180cm', '磁性玻璃白板 120x180cm', '磁性ガラスホワイトボード', '자석 강화유리 화이트보드'), summary: L('Viết trơn xóa sạch không để lại vết mực cũ.', 'Stain-free tempered surface with marker tray.', '顺滑书写擦拭无残留。', '跡が残らない強化ガラス面。', '잔상 없는 강화유리 보드.') },
  { sector: 'stationery_print', unit: U_LOT, basePrice: 1_650_000, moq: 3, lead: 3, warranty: 0, channel: 'factory_direct', name: L('Lô 1.000 phong bì hồ sơ in nhận diện công ty', '1,000 branded document envelopes', '1000个定制企业文件信封', '社名入り書類封筒1,000枚', '로고 인쇄 서류 봉투 1,000장'), summary: L('Giấy dày đứng dáng, băng keo dán nắp tiện lợi.', 'Stiff stock with peel-and-seal flap.', '厚实挺括自带易撕封条。', '厚手紙・テープ付き封緘仕様。', '탄탄한 용지 및 테이프 접착.') },
  { sector: 'stationery_print', unit: U_PCS, basePrice: 2_950_000, moq: 1, lead: 2, warranty: 12, channel: 'mall', name: L('Máy hủy tài liệu văn phòng cắt vụn bảo mật', 'Cross-cut office paper shredder', '商用碎纸机颗粒粉碎', 'クロスカット業務用シュレッダー', '크로스컷 사무용 문서세단기'), summary: L('Hủy được giấy kẹp ghim và thẻ nhựa hết hạn.', 'Shreds stapled stacks and expired cards.', '可粉碎订书针及废旧卡片。', 'ホッチキス針やカードも裁断可。', '스테이플러 심·카드 세단 가능.') },
  { sector: 'stationery_print', unit: U_ROLL, basePrice: 290_000, moq: 10, lead: 2, warranty: 0, channel: 'recurring', name: L('Cuộn tem nhãn nhiệt in mã vạch vận đơn', 'Thermal shipping label roll pack', '热敏快递条码标签卷', '感熱送り状ラベルロール', '감열 운송장 라벨 롤'), summary: L('Chống nhòe nhẹ, bóc dán nhanh cho kho hàng.', 'Smudge-resistant adhesive labels for fulfillment.', '清晰防刮撕贴顺畅。', 'にじみ防止・倉庫出荷向け。', '번짐 방지 및 빠른 부착.') },
  { sector: 'stationery_print', unit: U_BOX, basePrice: 680_000, moq: 5, lead: 2, warranty: 0, channel: 'group_buy', name: L('Thùng bìa còng lưu trữ hồ sơ kế toán 20 chiếc', '20-unit lever-arch file binder box', '20只装厚背档案文件夹箱', 'レバーアーチファイル20冊箱', '레버 아치 파일 바인더 20개입'), summary: L('Gáy thép cứng cáp, có nhãn phân loại năm.', 'Reinforced spine with replaceable year labels.', '加固金属夹配可换背标。', '堅牢金具・背ラベル交換可。', '견고한 철제 클립 및 라벨.') },

  // Packaging (6)
  { sector: 'packaging', unit: U_LOT, basePrice: 1_950_000, moq: 4, lead: 5, warranty: 0, channel: 'factory_direct', name: L('Lô 200 hộp carton nắp gài giao thương mại điện tử', '200 die-cut mailer boxes', '200个飞机盒电商包装', '200枚Eコマース用化粧箱', '200개 택배용 조립 박스'), summary: L('Gấp nhanh không cần nhiều băng keo, bảo vệ tốt.', 'Quick-fold tuck design reduces tape usage.', '免胶快折抗压耐摔。', '簡単組立でテープ削減。', '간편 조립으로 테이프 절감.') },
  { sector: 'packaging', unit: U_ROLL, basePrice: 245_000, moq: 10, lead: 2, warranty: 0, channel: 'wholesale', name: L('Cuộn xốp hơi bọc chống sốc khổ rộng 1.2m', '1.2m bubble-wrap protective roll', '1.2米宽气泡防震缓冲卷', '1.2m幅気泡緩衝材ロール', '1.2m 폭 에어캡 완충재 롤'), summary: L('Bóng khí dày đều, bảo vệ hàng dễ vỡ đường xa.', 'Cushioned cells for fragile transit protection.', '加厚气泡保护易碎货物。', '厚手気泡で割れ物を保護。', '두툼한 에어셀로 파손 방지.') },
  { sector: 'packaging', unit: U_LOT, basePrice: 1_420_000, moq: 5, lead: 4, warranty: 0, channel: 'factory_direct', name: L('Lô 1.000 túi chống ẩm niêm phong thực phẩm', '1,000 moisture-barrier stand pouches', '1000个食品防潮自立袋', '食品防湿スタンド袋1,000枚', '식품 방습 스탠드 파우치 1,000장'), summary: L('Khóa kéo kín khí giữ hương vị và tránh ẩm.', 'Resealable zip lock preserves aroma.', '自封拉链长效防潮保鲜。', 'チャック付で香り・鮮度保持。', '지퍼백 밀폐로 습기 차단.') },
  { sector: 'packaging', unit: U_ROLL, basePrice: 380_000, moq: 8, lead: 3, warranty: 0, channel: 'recurring', name: L('Cuộn dây đai nhựa buộc kiện hàng tự động', 'Automatic PP strapping coil', '机用PP打包带卷', '自動梱包機用PPバンド', '자동 결속기용 PP 밴드'), summary: L('Chịu kéo tốt, không kẹt máy đóng đai.', 'High tensile strength for smooth feeding.', '拉力强劲不卡机头。', '高強度で機械搬送も安定。', '높은 인장강도 및 걸림 방지.') },
  { sector: 'packaging', unit: U_BOX, basePrice: 540_000, moq: 6, lead: 2, warranty: 0, channel: 'recurring', name: L('Thùng túi khí chèn khe thùng hàng 300 chiếc', '300 inflatable void-fill air pillows', '300个缓冲充气填充袋箱', '緩衝エアクッション300個箱', '완충 에어 필로우 300개 박스'), summary: L('Nhẹ giảm cước vận chuyển, chống xô lệch kiện.', 'Lightweight cushioning lowers freight weight.', '轻盈防晃降低运费重量。', '軽量で輸送コストを低減。', '경량 완충으로 운송비 절감.') },
  { sector: 'packaging', unit: U_PCS, basePrice: 1_280_000, moq: 4, lead: 4, warranty: 6, channel: 'factory_direct', name: L('Góc nẹp giấy nén bảo vệ kiện pallet 1.5m', '1.5m compressed paper corner guards', '1.5米纸护角托盘防护条', '1.5m紙製コーナーガード', '1.5m 종이 앵글 코너 보호대'), summary: L('Tăng cứng thành pallet khi siết dây đai mạnh.', 'Reinforces stacked edges under tight strapping.', '防止打包带勒损货物边角。', 'バンド締付時の角潰れ防止。', '밴딩 시 모서리 손상 방지.') },

  // Industrial PPE (6)
  { sector: 'industrial_ppe', unit: U_BOX, basePrice: 410_000, moq: 10, lead: 2, warranty: 0, channel: 'recurring', name: L('Hộp 50 kính bảo hộ chống bụi văng trong suốt', '50 clear anti-fog safety goggles', '50副防雾透明护目镜箱', '防曇透明保護メガネ50個', '김서림 방지 보안경 50개입'), summary: L('Tròng chống trầy nhẹ, ôm sát an toàn khi gia công.', 'Wrap-around lens shields against flying debris.', '防刮环抱保护眼睛安全。', '飛来物から目を守る一体型。', '비산먼지 차단 일체형 렌즈.') },
  { sector: 'industrial_ppe', unit: U_SET, basePrice: 1_150_000, moq: 5, lead: 3, warranty: 12, channel: 'mall', name: L('Bộ dây đai an toàn làm việc trên cao toàn thân', 'Full-body fall-arrest harness', '全身高空防坠安全带', 'フルハーネス安全帯', '전신형 추락방지 안전벨트'), summary: L('Móc thép khóa tự động chịu lực kiểm định.', 'Locking steel hooks rated for elevated work.', '高强度合金挂钩安全可靠。', '高強度フック付高所作業仕様。', '고강도 후크 적용 고소 작업용.') },
  { sector: 'industrial_ppe', unit: U_BOX, basePrice: 295_000, moq: 12, lead: 2, warranty: 0, channel: 'recurring', name: L('Thùng 200 đôi nút tai giảm ồn nhà máy', '200-pair foam earplug dispenser box', '200副防噪耳塞盒装', '防音耳栓200組箱', '소음 차단 귀마개 200쌍 박스'), summary: L('Êm tai, giảm tiếng ồn liên tục trong phân xưởng.', 'Soft recovery foam for loud assembly lines.', '柔软回弹有效降低车间噪音。', '低反発フォームで騒音を低減。', '부드러운 복원력으로 소음 저감.') },
  { sector: 'industrial_ppe', unit: U_PCS, basePrice: 360_000, moq: 10, lead: 3, warranty: 6, channel: 'factory_direct', name: L('Áo gile phản quang kỹ sư nhiều túi tiện dụng', 'Multi-pocket reflective site vest', '多口袋反光工程背心', '多機能ポケット反射ベスト', '다용도 주머니 반사 조끼'), summary: L('Vải lưới thoáng khí phù hợp ngoài trời nắng.', 'Breathable mesh suited for outdoor sites.', '透气网面适合户外施工。', '通気メッシュで屋外現場向け。', '통기성 메쉬 야외 현장용.') },
  { sector: 'industrial_ppe', unit: U_SET, basePrice: 890_000, moq: 6, lead: 3, warranty: 12, channel: 'wholesale', name: L('Bình chữa cháy xách tay bột khô kèm giá treo', 'Portable dry-powder fire extinguisher', '手提干粉灭火器含挂架', '粉末消火器セット・ブラケット付', '휴대용 분말 소화기·거치대'), summary: L('Bố trí dọc hành lang kho xưởng và văn phòng.', 'Wall-mountable for corridors and plants.', '便于车间走廊壁挂配备。', '工場通路・事務所の常備向け。', '복도·공장 벽면 비치용.') },
  { sector: 'industrial_ppe', unit: U_SET, basePrice: 640_000, moq: 5, lead: 2, warranty: 0, channel: 'mall', name: L('Tủ y tế sơ cứu tiêu chuẩn cho 50 nhân sự', '50-person workplace first-aid cabinet', '50人企业急救药箱套装', '50名対応応急処置キャビネット', '50인용 사업장 구급함 세트'), summary: L('Đầy đủ băng gạc, dung dịch sát khuẩn và hướng dẫn.', 'Stocked with dressings and antiseptic supplies.', '含敷料消毒用品与急救指南。', '包帯・消毒液・手順書一式。', '붕대·소독제·응급 안내서 포함.') },

  // Warehouse & Logistics (6)
  { sector: 'warehouse_logistics', unit: U_PCS, basePrice: 1_950_000, moq: 4, lead: 4, warranty: 18, channel: 'factory_direct', name: L('Xe đẩy hàng 4 bánh gấp gọn tải 300kg', '300kg folding platform trolley', '300kg折叠平板手推车', '300kg折りたたみ台車', '300kg 접이식 운반 대차'), summary: L('Sàn thép chống trượt, bánh xe đẩy êm không ồn.', 'Non-slip deck with quiet swivel casters.', '防滑钢板配静音万向轮。', '滑り止め荷台・静音キャスター。', '미끄럼 방지 데크·저소음 바퀴.') },
  { sector: 'warehouse_logistics', unit: U_PCS, basePrice: 3_650_000, moq: 2, lead: 3, warranty: 18, channel: 'mall', name: L('Cân sàn điện tử kiểm hàng tải trọng 500kg', '500kg digital floor check scale', '500kg数字地磅秤', '500kgデジタル台秤', '500kg 디지털 플랫폼 저울'), summary: L('Màn hình số lớn, pin sạc dùng liên tục cả ca.', 'Large backlit readout with rechargeable battery.', '大屏背光长续航充电电池。', '大型表示・充電バッテリー内蔵。', '대형 표시창 및 충전 배터리.') },
  { sector: 'warehouse_logistics', unit: U_PCS, basePrice: 2_450_000, moq: 4, lead: 4, warranty: 24, channel: 'wholesale', name: L('Thang nhôm chữ A công nghiệp cao 2.5m', '2.5m industrial aluminum A-ladder', '2.5米工业加厚人字梯', '2.5m業務用アルミ脚立', '2.5m 산업용 알루미늄 A형 사다리'), summary: L('Bậc rộng có rãnh chống trượt chân an toàn.', 'Wide ribbed steps for stable footing.', '宽踏板防滑纹安全稳固。', '幅広ステップで安定昇降。', '넓은 미끄럼 방지 발판.') },
  { sector: 'warehouse_logistics', unit: U_SET, basePrice: 7_800_000, moq: 1, lead: 5, warranty: 24, channel: 'factory_direct', name: L('Bàn thao tác đóng gói hàng hóa kèm giá treo', 'Packing station bench with overhead rack', '带挂架打包工作台', '上部棚付梱包作業台', '상부 선반형 포장 작업대'), summary: L('Tối ưu tốc độ gói đơn cho kho thương mại.', 'Streamlines e-commerce pack-out speed.', '提升电商仓库打包效率。', 'EC出荷梱包の作業効率向上。', '물류 출고 포장 속도 향상.') },
  { sector: 'warehouse_logistics', unit: U_LOT, basePrice: 920_000, moq: 5, lead: 2, warranty: 0, channel: 'clearance', name: L('Lô 200 dây seal niêm phong thùng container', '200 numbered security seals', '200条编码集装箱封条', '番号管理コンテナシール200本', '일련번호 컨테이너 봉인 200개'), summary: L('In số thứ tự chống tráo đổi khi vận chuyển.', 'Tamper-evident serial numbers for transit.', '序列号防拆保障货运安全。', '改ざん防止の連番刻印仕様。', '위변조 방지 일련번호 각인.') },
  { sector: 'warehouse_logistics', unit: U_PCS, basePrice: 4_150_000, moq: 2, lead: 3, warranty: 18, channel: 'mall', name: L('Máy in tem vận đơn nhiệt khổ rộng công nghiệp', 'Industrial wide thermal label printer', '工业宽幅热敏面单机', '業務用ワイド感熱ラベルプリンタ', '산업용 광폭 감열 라벨 프린터'), summary: L('In nhanh liên tục cả ngày không cần ruy-băng.', 'Inkless continuous high-volume output.', '免碳带高速连续打印。', 'インク不要で大量連続印刷。', '잉크 없이 고속 연속 출력.') },

  // Energy & Solar (6)
  { sector: 'energy_solar', unit: U_SET, basePrice: 3_450_000, moq: 5, lead: 4, warranty: 60, channel: 'factory_direct', name: L('Bộ thanh ray nhôm lắp đặt pin mặt trời 4.2m', '4.2m anodized solar mounting rail kit', '4.2米阳极氧化光伏导轨套', '4.2m太陽光アルミ架台レール', '4.2m 태양광 알루미늄 레일 세트'), summary: L('Chống gỉ sét ngoài trời lâu năm trên mái tôn.', 'Corrosion-resistant rails for metal roofs.', '防腐蚀适配彩钢瓦屋顶。', '耐食性に優れた屋根用架台。', '부식 방지 지붕용 구조물.') },
  { sector: 'energy_solar', unit: U_PCS, basePrice: 6_200_000, moq: 2, lead: 3, warranty: 36, channel: 'mall', name: L('Tủ điện bảo vệ cắt lọc sét hệ năng lượng mặt trời', 'Solar DC/AC surge combiner box', '光伏防雷汇流保护箱', '太陽光避雷コンバイナー箱', '태양광 서지 보호 접속반'), summary: L('Đấu nối sẵn thiết bị ngắt an toàn khi bảo trì.', 'Pre-wired disconnect protection for maintenance.', '预装断路保护便于检修。', '配線済で保守時の遮断が安全。', '사전 배선 완료로 안전한 차단.') },
  { sector: 'energy_solar', unit: U_PCS, basePrice: 11_400_000, moq: 1, lead: 5, warranty: 36, channel: 'mall', name: L('Trạm sạc xe điện treo tường 7kW cho văn phòng', '7kW wall-mount office EV charger', '7kW办公区壁挂充电桩', '7kW壁掛式オフィスEV充電器', '7kW 벽걸이 사무실 전기차 충전기'), summary: L('Khóa thẻ nhân viên, tự ngắt khi quá tải nhiệt.', 'RFID access with thermal overload cutoff.', '刷卡启停过温自动断电。', 'カード認証・過熱自動停止。', '카드 인증 및 과열 자동 차단.') },
  { sector: 'energy_solar', unit: U_PCS, basePrice: 1_650_000, moq: 10, lead: 3, warranty: 36, channel: 'wholesale', name: L('Đèn pha nhà xưởng tiết kiệm điện 150W', '150W high-bay LED factory lamp', '150W节能工业高棚灯', '150W省エネ工場高天井LED', '150W 고효율 공장용 LED 투광등'), summary: L('Chiếu sáng rộng, tỏa nhiệt thấp giảm tải điều hòa.', 'Wide beam and cool housing lower cooling load.', '广角高亮低温省电。', '広配光・低発熱で空調負荷低減。', '광각 고휘도 및 저발열.') },
  { sector: 'energy_solar', unit: U_ROLL, basePrice: 2_850_000, moq: 2, lead: 3, warranty: 60, channel: 'wholesale', name: L('Cuộn cáp điện mặt trời chống tia cực tím 100m', '100m UV-resistant solar DC cable', '100米抗紫外光伏直流电缆', '100m耐候ソーラーDCケーブル', '100m 내자외선 태양광 DC 케이블'), summary: L('Cách điện hai lớp bền bỉ dưới nắng gió.', 'Double-insulated jacket rated for rooftop sun.', '双层绝缘耐晒耐候。', '二重絶縁で屋上環境に対応。', '이중 절연 옥외 내구성.') },
  { sector: 'energy_solar', unit: U_PCS, basePrice: 4_850_000, moq: 1, lead: 4, warranty: 24, channel: 'rental', name: L('Trạm pin di động dự phòng điện 2kWh sự kiện', '2kWh portable power station', '2kWh便携移动储能电源', '2kWhポータブル電源', '2kWh 휴대용 파워스테이션'), summary: L('Không tiếng ồn, thay máy nổ nhỏ tại gian hàng.', 'Silent power alternative for trade-show booths.', '静音无烟替代小型发电机。', '静音で展示ブースの電源に最適。', '무소음으로 전시 부스 전원 대체.') },

  // MEP & HVAC (6)
  { sector: 'mep_hvac', unit: U_PCS, basePrice: 3_200_000, moq: 4, lead: 3, warranty: 24, channel: 'wholesale', name: L('Quạt cắt gió cửa ra vào văn phòng 120cm', '120cm commercial air curtain', '120cm商用风幕机', '120cm業務用エアカーテン', '120cm 상업용 에어커튼'), summary: L('Giữ hơi lạnh điều hòa và ngăn bụi ngoài đường.', 'Retains cooled air and blocks street dust.', '锁冷防尘节能降耗。', '冷気維持と粉塵侵入防止。', '냉기 유지 및 먼지 유입 차단.') },
  { sector: 'mep_hvac', unit: U_PCS, basePrice: 7_450_000, moq: 1, lead: 4, warranty: 24, channel: 'mall', name: L('Máy hút ẩm công suất lớn cho kho hồ sơ', 'Heavy-duty warehouse dehumidifier', '档案库商用除湿机', '倉庫・書庫用除湿機', '창고·문서고용 대용량 제습기'), summary: L('Chống ẩm mốc tài liệu và bao bì mùa mưa.', 'Protects archives and cartons from dampness.', '梅雨季节防潮防霉。', '書類や資材のカビ・湿気防止。', '장마철 습기 및 곰팡이 방지.') },
  { sector: 'mep_hvac', unit: U_PCS, basePrice: 1_550_000, moq: 10, lead: 2, warranty: 24, channel: 'factory_direct', name: L('Đèn thoát hiểm dẫn hướng dự phòng pin 3 giờ', '3-hour backup LED exit sign', '3小时应急指示出口灯', '3時間停電保証LED誘導灯', '3시간 비상 LED 피난구 유도등'), summary: L('Đạt yêu cầu chiếu sáng an toàn hành lang.', 'Bright corridor guidance during outages.', '停电持续指引安全通道。', '停電時の安全な避難誘導。', '정전 시 안전한 대피 유도.') },
  { sector: 'mep_hvac', unit: U_SET, basePrice: 5_600_000, moq: 2, lead: 4, warranty: 24, channel: 'factory_direct', name: L('Tủ điện phân phối nhánh lắp đặt nổi có khóa', 'Wall-mount distribution panel board', '壁挂带锁配电箱', '壁掛施錠付分電盤', '벽부형 잠금 분전반'), summary: L('Sơn tĩnh điện dày, nhãn phân mạch rõ ràng.', 'Labeled circuits inside heavy-gauge steel.', '厚钢板喷涂回路标识清晰。', '回路表示明瞭な頑丈筐体。', '명확한 회로 표시 및 견고한 함체.') },
  { sector: 'mep_hvac', unit: U_PCS, basePrice: 2_250_000, moq: 6, lead: 2, warranty: 18, channel: 'wholesale', name: L('Đồng hồ đo nhiệt độ và độ ẩm cảnh báo từ xa', 'Smart temp/humidity logger sensor', '远程温湿度记录报警仪', '遠隔温湿度ロガーセンサー', '원격 온습도 기록 센서'), summary: L('Lưu lịch sử liên tục cho phòng máy và kho mát.', 'Continuous logging for server rooms and storage.', '机房冷库连续数据记录。', 'サーバ室や倉庫の常時監視。', '서버실 및 창고 상시 기록.') },
  { sector: 'mep_hvac', unit: U_PCS, basePrice: 9_800_000, moq: 1, lead: 5, warranty: 24, channel: 'mall', name: L('Máy bơm tăng áp biến tần chạy êm tòa nhà', 'Quiet inverter booster water pump', '静音变频楼宇增压泵', '静音インバーター給水ポンプ', '저소음 인버터 가압 펌프'), summary: L('Giữ áp lực nước ổn định cho nhiều tầng.', 'Steady water pressure across multiple floors.', '多楼层水压恒定静音。', '複数階の水圧を安定維持。', '다층 건물 수압 안정 유지.') },

  // Cleaning & Facility (6)
  { sector: 'cleaning_facility', unit: U_PCS, basePrice: 4_650_000, moq: 1, lead: 2, warranty: 18, channel: 'mall', name: L('Máy hút bụi khô ướt inox 60 lít công nghiệp', '60L stainless wet-dry vacuum', '60升不锈钢干湿吸尘器', '60L業務用乾湿両用掃除機', '60L 스테인리스 건습식 청소기'), summary: L('Hút sạch bụi mịn và nước tràn trong kho xưởng.', 'Clears fine dust and spills in large bays.', '大吸力应对仓库粉尘与积水。', '倉庫の粉塵と水こぼれを一掃。', '창고 분진 및 물기 동시 흡입.') },
  { sector: 'cleaning_facility', unit: U_PCS, basePrice: 2_150_000, moq: 2, lead: 2, warranty: 12, channel: 'wholesale', name: L('Xe đẩy dọn vệ sinh 3 tầng kèm túi vải bạt', '3-tier janitorial cleaning cart', '三层物业保洁手推车', '3段清掃用カート', '3단 청소 관리 카트'), summary: L('Xếp gọn chổi, hóa chất và đồ thu gom rác.', 'Organizes tools, chemicals, and waste bags.', '整齐收纳工具清洁剂与垃圾袋。', '清掃具と洗剤を効率整理。', '청소 도구·세제·봉투 정리.') },
  { sector: 'cleaning_facility', unit: U_PCS, basePrice: 890_000, moq: 4, lead: 2, warranty: 12, channel: 'mall', name: L('Hộp đựng nước rửa tay cảm ứng gắn tường', 'Touchless wall soap dispenser', '感应壁挂自动洗手液机', '非接触壁掛ソープディスペンサー', '비접촉 벽걸이 손세정기'), summary: L('Định lượng chuẩn, hạn chế tiếp xúc chéo.', 'Metered dosing improves washroom hygiene.', '定量出液减少交叉接触。', '定量吐出で衛生性を向上。', '정량 토출로 위생성 향상.') },
  { sector: 'cleaning_facility', unit: U_BOX, basePrice: 520_000, moq: 6, lead: 1, warranty: 0, channel: 'recurring', name: L('Thùng 10 cuộn túi rác công nghiệp dày chịu lực', '10-roll heavy-duty trash liners', '10卷加厚商用垃圾袋箱', '厚手業務用ゴミ袋10巻箱', '고내구 업소용 쓰레기봉투 10롤'), summary: L('Không rách đáy khi thu gom rác nặng văn phòng.', 'Tear-resistant seal for heavy office waste.', '防漏防破承重力强。', '破れにくく重い回収物に対応。', '찢어짐 방지 강한 하중.') },
  { sector: 'cleaning_facility', unit: U_PCS, basePrice: 1_350_000, moq: 4, lead: 2, warranty: 12, channel: 'wholesale', name: L('Thảm chùi chân đế cao su chống trượt cửa sảnh', 'Non-slip rubber lobby entrance mat', '大厅门禁防滑橡胶地垫', '玄関用滑り止めゴムマット', '로비 출입구 미끄럼방지 매트'), summary: L('Giữ bụi bẩn ngay cửa ra vào, dễ vệ sinh.', 'Traps grit at entrances and rinses clean.', '门口阻尘易清洗。', '靴底の泥塵を入り口で除去。', '출입구 먼지 차단 및 쉬운 세척.') },
  { sector: 'cleaning_facility', unit: U_PCS, basePrice: 3_450_000, moq: 1, lead: 3, warranty: 12, channel: 'mall', name: L('Máy xịt rửa áp lực cao vệ sinh sân bãi xưởng', 'High-pressure industrial washer', '工业高压清洗机', '業務用高圧洗浄機', '산업용 고압 세척기'), summary: L('Làm sạch nhanh rêu bám bãi xe và cửa cuốn.', 'Blasts grime from yards and loading bays.', '快速冲洗货台卷帘污垢。', '荷捌き場やシャッター洗浄に。', '하역장 및 셔터 오염 제거.') },

  // Cold Chain & F&B (6)
  { sector: 'cold_chain_fnb', unit: U_PCS, basePrice: 19_800_000, moq: 1, lead: 5, warranty: 24, channel: 'mall', name: L('Tủ đông bảo quản mẫu âm sâu mini 250 lít', '250L upright commercial freezer', '250升立式商用冷冻柜', '250L縦型業務用冷凍庫', '250L 스탠드 업소용 냉동고'), summary: L('Tiết kiệm diện tích, khóa cửa an toàn.', 'Compact footprint with lockable gasket door.', '立式省空间带门锁。', '省スペース設計・施錠対応。', '공간 절약 및 잠금장치.') },
  { sector: 'cold_chain_fnb', unit: U_PCS, basePrice: 5_200_000, moq: 1, lead: 2, warranty: 24, channel: 'mall', name: L('Máy lọc nước nóng lạnh trực tiếp văn phòng', 'Point-of-use office water dispenser', '办公直饮冷热净水机', 'オフィス直結冷温水サーバー', '사무실 직수 냉온정수기'), summary: L('Tích hợp nhiều lõi lọc thay định kỳ tiện lợi.', 'Multi-stage filtration removes bottled jugs.', '多级过滤替代桶装水。', '多段浄水でボトル交換不要。', '다단 정수 필터로 생수통 대체.') },
  { sector: 'cold_chain_fnb', unit: U_BOX, basePrice: 760_000, moq: 6, lead: 2, warranty: 0, channel: 'recurring', name: L('Thùng đá gel giữ lạnh tái sử dụng 24 túi', '24-pack reusable gel ice bricks', '24袋可重复使用凝胶冰袋', '繰り返し保冷ゲルパック24個', '재사용 보냉 젤팩 24개 박스'), summary: L('Phụ trợ vận chuyển mẫu thực phẩm và dược.', 'Supports short-haul cold shipments.', '辅助短途冷链保冷运输。', '短距離定温輸送の補助に。', '단거리 콜드체인 보냉 보조.') },
  { sector: 'cold_chain_fnb', unit: U_PCS, basePrice: 1_950_000, moq: 3, lead: 3, warranty: 12, channel: 'group_buy', name: L('Bình giữ nhiệt nước nóng hội nghị 10 lít inox', '10L stainless conference hot urn', '10升不锈钢会议保温桶', '10L会議用保温サーバー', '10L 회의용 보온 물통'), summary: L('Giữ nhiệt lâu phục vụ giờ nghỉ sự kiện.', 'Long heat retention for event tea breaks.', '长效保温适合茶歇会议。', '長時間保温で会議休憩に最適。', '장시간 보온으로 행사 다과용.') },
  { sector: 'cold_chain_fnb', unit: U_LOT, basePrice: 1_380_000, moq: 4, lead: 3, warranty: 0, channel: 'wholesale', name: L('Lô 500 hộp bã mía đựng cơm trưa văn phòng', '500 bagasse biodegradable meal boxes', '500个甘蔗浆降解餐盒', 'バガス環境配慮弁当箱500個', '친환경 사탕수수 도시락 용기 500개'), summary: L('Chắc tay, chịu nhiệt nhẹ, thân thiện môi trường.', 'Sturdy compostable fiber containers.', '环保可降解抗油耐温。', '耐油耐熱の環境配慮容器。', '친환경 생분해 및 내열 용기.') },
  { sector: 'cold_chain_fnb', unit: U_PCS, basePrice: 3_150_000, moq: 2, lead: 3, warranty: 12, channel: 'mall', name: L('Lò vi sóng dung tích lớn dùng cho pantry', 'Commercial 32L pantry microwave', '32升商用大容量微波炉', '32Lオフィス用電子レンジ', '32L 탕비실 대용량 전자레인지'), summary: L('Hâm nóng nhanh, dễ lau chùi khoang thép.', 'Quick reheat with wipe-clean steel cavity.', '不锈钢内胆易清洁耐用。', '清掃しやすいステンレス庫内。', '청소가 쉬운 스테인리스 내부.') },

  // Marketing & Events (6)
  { sector: 'marketing_events', unit: U_PCS, basePrice: 1_150_000, moq: 4, lead: 3, warranty: 12, channel: 'wholesale', name: L('Kệ chữ X trưng bày ấn phẩm 3 tầng gấp gọn', '3-tier folding brochure stand', '三层折叠画册资料架', '3段折りたたみパンフスタンド', '3단 접이식 카탈로그 거치대'), summary: L('Trưng bày gọn gàng tài liệu tại hội chợ.', 'Displays catalogs neatly at trade booths.', '展会宣传册整齐展示。', '展示会の資料配置に便利。', '전시회 홍보물 깔끔한 비치.') },
  { sector: 'marketing_events', unit: U_SET, basePrice: 2_850_000, moq: 2, lead: 4, warranty: 12, channel: 'factory_direct', name: L('Bàn quầy tiếp khách di động hội chợ in bạt', 'Portable branded promo counter', '便携展会促销接待台', '携帯展示会プロモカウンター', '휴대용 전시 홍보 데스크'), summary: L('Tháo lắp nhanh gọn kèm túi đựng có quai.', 'Tool-free setup inside carry bag.', '免工具快速搭装带收纳袋。', '工具不要・収納バッグ付。', '무공구 간편 조립 및 가방 포함.') },
  { sector: 'marketing_events', unit: U_LOT, basePrice: 1_250_000, moq: 5, lead: 4, warranty: 0, channel: 'factory_direct', name: L('Lô 200 bộ thẻ đeo nhựa cứng và dây in màu', '200 custom event badges & lanyards', '200套展会硬卡证与彩印挂绳', '展示会パス＆ストラップ200組', '행사 명찰·목걸이 200세트'), summary: L('Phân màu rõ khách mời, diễn giả và ban tổ chức.', 'Color-coded roles for smooth check-in.', '按嘉宾媒体工作人员分色。', '区分カラーで受付がスムーズ。', '역할별 색상 구분으로 빠른 체크인.') },
  { sector: 'marketing_events', unit: U_PCS, basePrice: 3_650_000, moq: 2, lead: 3, warranty: 12, channel: 'rental', name: L('Trụ chắn phân luồng inox dây căng nhung sự kiện', 'Stainless retractable queue stanchion', '不锈钢伸缩排队栏杆柱', 'ステンレスベルトパーテーション', '스테인리스 벨트 차단봉'), summary: L('Dẫn lối khách trang trọng tại sảnh đón tiếp.', 'Orderly guest flow for launches and lobbies.', '大厅与发布会礼宾引导。', 'ロビーや式典の整列誘導に。', '로비 및 행사 동선 안내.') },
  { sector: 'marketing_events', unit: U_PCS, basePrice: 1_850_000, moq: 3, lead: 3, warranty: 12, channel: 'mall', name: L('Bút trình chiếu không dây kèm chiếu điểm rõ', 'Wireless presentation clicker', '无线激光翻页笔', 'ワイヤレスプレゼンポインター', '무선 프레젠테이션 포인터'), summary: L('Bắt sóng ổn định trong hội trường rộng.', 'Long-range signal for large auditoriums.', '大礼堂远距离稳定翻页。', '広い会場でも安定操作。', '대형 강당 안정적 수신.') },
  { sector: 'marketing_events', unit: U_PCS, basePrice: 6_900_000, moq: 1, lead: 4, warranty: 12, channel: 'rental', name: L('Bộ đèn rọi quay phim và phông nền di động', 'Portable studio LED lighting kit', '便携直播摄影LED灯组', '携帯撮影用LED照明キット', '휴대용 촬영 LED 조명 키트'), summary: L('Chỉnh độ ấm lạnh linh hoạt cho livestream doanh nghiệp.', 'Bi-color brightness for corporate broadcasts.', '双色温调节适配企业直播。', '色温度調整可・配信収録向け。', '색온도 조절 및 라이브 방송용.') },

  // Interior Fit-Out (6)
  { sector: 'interior_fitout', unit: U_M2, basePrice: 1_150_000, moq: 10, lead: 7, warranty: 24, channel: 'factory_direct', name: L('Vách kính cường lực văn phòng khung nhôm mảnh', 'Slim-frame tempered glass partition', '极窄铝框钢化玻璃隔断', 'スリム枠強化ガラス間仕切', '슬림 프레임 강화유리 파티션'), summary: L('Lấy sáng tối đa nhưng vẫn giữ độ riêng tư cần thiết.', 'Preserves daylight with acoustic privacy.', '采光通透兼顾隔音私密。', '採光を保ちつつ遮音性を確保。', '채광 유지 및 방음 프라이버시.') },
  { sector: 'interior_fitout', unit: U_M2, basePrice: 620_000, moq: 15, lead: 5, warranty: 24, channel: 'factory_direct', name: L('Tấm trần tiêu âm sợi khoáng chống ẩm nhẹ', 'Acoustic mineral-fiber ceiling tile', '防潮矿棉吸音吊顶板', '耐湿吸音天井ボード', '방습 흡음 천장재 타일'), summary: L('Giảm vang phòng họp mở, dễ bảo trì hệ điện trần.', 'Reduces echo with easy plenum access.', '吸音降噪便于检修顶棚管线。', '反響低減・天井点検が容易。', '울림 저감 및 천장 점검 용이.') },
  { sector: 'interior_fitout', unit: U_PCS, basePrice: 2_650_000, moq: 4, lead: 4, warranty: 24, channel: 'mall', name: L('Cửa gỗ công nghiệp cách âm cho phòng giám đốc', 'Solid-core acoustic office door', '实芯隔音办公室木门', '防音オフィス木製ドア', '방음 사무실 목재 도어'), summary: L('Kèm gioăng cao su kín khe và bản lề êm.', 'Acoustic perimeter seal with soft hinges.', '密封胶条配静音合页。', '気密パッキン・静音丁番付。', '기밀 가스켓 및 저소음 경첩.') },
  { sector: 'interior_fitout', unit: U_M2, basePrice: 390_000, moq: 20, lead: 4, warranty: 36, channel: 'wholesale', name: L('Phim dán kính cách nhiệt chống chói văn phòng', 'Solar-control glass window film', '办公玻璃隔热防眩膜', '遮熱・防眩ガラスフィルム', '사무용 단열 눈부심방지 필름'), summary: L('Hạn chế nóng chiều nắng gắt, giảm tải máy lạnh.', 'Cuts afternoon glare and cooling costs.', '隔热节能减轻空调负荷。', '西日対策と冷房効率向上。', '햇빛 차단 및 냉방비 절감.') },
  { sector: 'interior_fitout', unit: U_PCS, basePrice: 4_200_000, moq: 2, lead: 5, warranty: 24, channel: 'factory_direct', name: L('Cụm cây xanh giả trang trí sảnh không cần tưới', 'Maintenance-free lobby planter unit', '免维护大厅仿真绿植槽', 'メンテナンス不要ロビー植栽', '무관리 로비 조경 플랜터'), summary: L('Chân chậu gỗ gọn đẹp, dễ lau bụi định kỳ.', 'Clean wood box finish with easy dusting.', '木质花槽外观整洁易擦拭。', '木目プランターで清掃簡単。', '우드 플랜터 및 간편 먼지 관리.') },
  { sector: 'interior_fitout', unit: U_SET, basePrice: 1_850_000, moq: 4, lead: 3, warranty: 24, channel: 'wholesale', name: L('Bộ hộp ổ cắm âm bàn nhôm phay đa năng', 'Recessed brushed-aluminum desk power box', '拉丝铝桌面嵌式电源盒', 'アルミ埋込デスク電源ボックス', '알루미늄 매립형 콘센트 박스'), summary: L('Tích hợp điện, mạng và sạc nhanh gọn mặt bàn.', 'Combines power, data, and charging cleanly.', '集成电源网络告别桌面杂线。', '電源・LAN・充電をすっきり集約。', '전원·랜·충전 포트 깔끔 통합.') },

  // Testing & ESG (5)
  { sector: 'testing_esg', unit: U_PCS, basePrice: 1_950_000, moq: 3, lead: 3, warranty: 18, channel: 'mall', name: L('Thiết bị đo tiếng ồn môi trường lao động cầm tay', 'Handheld workplace sound-level meter', '手持作业环境噪声仪', '携帯騒音計', '휴대용 작업장 소음 측정기'), summary: L('Hỗ trợ rà soát an toàn âm thanh tại phân xưởng.', 'Supports routine plant noise checks.', '便于车间日常噪声排查。', '工場の日常騒音点検向け。', '공장 일상 소음 점검용.') },
  { sector: 'testing_esg', unit: U_PCS, basePrice: 2_350_000, moq: 2, lead: 3, warranty: 18, channel: 'mall', name: L('Máy đo độ rọi ánh sáng văn phòng và nhà xưởng', 'Digital industrial lux light meter', '工业照度计', 'デジタル照度計', '디지털 조도 측정기'), summary: L('Kiểm tra độ sáng đạt chuẩn cho bàn làm việc.', 'Verifies lighting comfort at workstations.', '检验工位与车间照明舒适度。', '作業面の照度基準確認に。', '작업대 조도 기준 확인용.') },
  { sector: 'testing_esg', unit: U_SET, basePrice: 3_800_000, moq: 2, lead: 4, warranty: 12, channel: 'wholesale', name: L('Cân kiểm tra hàm lượng ẩm nguyên liệu giấy gỗ', 'Moisture meter for paper & wood stock', '纸木原料水分测试仪', '紙・木材用水分計', '종이·목재 수분 측정기'), summary: L('Kiểm đầu vào thùng carton và pallet nhanh chóng.', 'Quick incoming QC for cartons and timber.', '来料快检纸箱与木材湿度。', '段ボールや木材の受入検査に。', '박스·목재 입고 수분 검사.') },
  { sector: 'testing_esg', unit: U_PCS, basePrice: 1_120_000, moq: 5, lead: 2, warranty: 12, channel: 'recurring', name: L('Hộp thử nhanh độ pH và chất lượng nước sinh hoạt', 'Water pH & quality test strip kit', '水质pH快速检测试纸盒', '水質pH簡易測定キット', '수질 pH 간편 측정 키트'), summary: L('Thuận tiện kiểm tra định kỳ nước sử dụng nội bộ.', 'Convenient routine water quality checks.', '便于定期日常水质自检。', '定期的な水質チェックに。', '정기 수질 자가 점검용.') },
  { sector: 'testing_esg', unit: U_PCS, basePrice: 8_500_000, moq: 1, lead: 5, warranty: 24, channel: 'mall', name: L('Camera ảnh nhiệt kiểm tra quá tải tủ điện', 'Thermal imaging electrical fault camera', '电气巡检红外热像仪', '配電点検用サーモカメラ', '전기 점검용 열화상 카메라'), summary: L('Phát hiện sớm điểm nóng cầu dao và mối nối.', 'Spots overheating breakers before failure.', '提前发现开关与线头过热点。', '過熱箇所の早期発見に貢献。', '과열 지점 조기 발견 지원.') },

  // Legal & Tax / HR / Translation Tools & Physical Kits (6)
  { sector: 'legal_tax', unit: U_SET, basePrice: 1_450_000, moq: 2, lead: 3, warranty: 0, channel: 'mall', name: L('Bộ sổ tay quy chuẩn lưu trữ chứng từ kế toán', 'Accounting archive compliance binder set', '会计凭证合规归档套盒', '経理証憑保管ファイル一式', '회계 증빙 보관 파일 세트'), summary: L('Đánh mã ngăn rõ ràng theo quý và năm tài chính.', 'Indexed dividers by fiscal quarter and year.', '按季度年度分类便于查账。', '四半期・年度別インデックス付。', '분기·연도별 인덱스 구성.') },
  { sector: 'legal_tax', unit: U_PCS, basePrice: 1_850_000, moq: 2, lead: 3, warranty: 12, channel: 'mall', name: L('Két sắt chống cháy nhỏ lưu trữ hợp đồng gốc', 'Compact fire-resistant contract safe', '防火原件合同保险箱', '小型耐火契約書金庫', '소형 내화 계약서 금고'), summary: L('Bảo quản con dấu và giấy tờ pháp lý quan trọng.', 'Secures company seals and original deeds.', '妥善保管公章与原件证照。', '社印や重要契約書の保管に。', '법인 인감 및 원본 계약서 보관.') },
  { sector: 'hr_training', unit: U_SET, basePrice: 2_650_000, moq: 2, lead: 4, warranty: 12, channel: 'group_buy', name: L('Bộ thẻ học an toàn lao động và quy tắc 5S', '5S & workplace safety training kit', '5S与安全生产培训卡套', '5S・安全衛生研修カード一式', '5S·안전보건 교육 카드 세트'), summary: L('Dễ sử dụng trong buổi hội nhập nhân sự mới.', 'Visual aids for smooth factory onboarding.', '适合新员工入职安全宣导。', '新入社員導入研修で活用可。', '신규 입사자 안전 교육용.') },
  { sector: 'hr_training', unit: U_PCS, basePrice: 1_150_000, moq: 4, lead: 2, warranty: 12, channel: 'wholesale', name: L('Hộp chấm thẻ từ dự phòng cho xưởng nhỏ', 'Compact backup time-clock terminal', '小型备用考勤打卡机', '小型バックアップタイムレコーダー', '소형 백업 근태 기록기'), summary: L('Hoạt động độc lập khi mất kết nối mạng.', 'Offline shift logging during network drops.', '断网仍可正常记录考勤。', '回線障害時も打刻継続可能。', '네트워크 단절 시에도 기록 가능.') },
  { sector: 'translation_trade', unit: U_SET, basePrice: 4_400_000, moq: 1, lead: 3, warranty: 12, channel: 'rental', name: L('Bộ tai nghe phiên dịch không dây cho đoàn khách', 'Wireless interpreter headset kit (10 sets)', '10人无线同传耳机套装', '無線通訳イヤホン10名セット', '무선 통역 이어셋 10인 세트'), summary: L('Hỗ trợ dẫn đoàn tham quan nhà máy đa ngôn ngữ.', 'Clear audio for multilingual factory tours.', '适合多语言工厂参观接待。', '多言語工場見学に最適。', '다국어 공장 견학에 적합.') },
  { sector: 'translation_trade', unit: U_PCS, basePrice: 950_000, moq: 2, lead: 2, warranty: 12, channel: 'mall', name: L('Bộ thẻ quy đổi đơn vị và thuật ngữ xuất nhập khẩu', 'Trade & Incoterms reference desk pack', '国际贸易术语桌面速查卡', '貿易実務用語デスクカード', '무역 실무 용어 데스크 카드'), summary: L('Tra cứu nhanh trong đàm phán và lập chứng từ.', 'Quick desk lookup for trade teams.', '便于外贸团队快速核对术语。', '貿易実務の素早い確認に。', '무역팀 빠른 실무 참고용.') },

  // Additional Electronics, Packaging & Industrial consumables (20) to reach exact 100 base products -> 200 SKUs
  { sector: 'office_furniture', unit: U_PCS, basePrice: 890_000, moq: 6, lead: 2, warranty: 12, channel: 'mall', name: L('Tay nâng màn hình đơn khí nén xoay linh hoạt', 'Gas-spring single monitor arm', '气压单屏显示器支架', 'ガススプリングモニターアーム', '가스스프링 모니터 암'), summary: L('Giải phóng mặt bàn, chỉnh đúng tầm mắt ngồi.', 'Frees desk depth and improves posture.', '释放桌面空间保护颈椎。', 'デスク広々・姿勢改善に。', '책상 공간 확보 및 자세 개선.') },
  { sector: 'office_furniture', unit: U_PCS, basePrice: 540_000, moq: 10, lead: 2, warranty: 12, channel: 'group_buy', name: L('Bệ kê chân công thái học chống mỏi dưới bàn', 'Ergonomic adjustable footrest', '人体工学办公搁脚凳', '高さ調整フットレスト', '높이조절 인체공학 발받침대'), summary: L('Hỗ trợ ngồi làm việc lâu giảm áp lực chân.', 'Relieves leg pressure during long shifts.', '久坐舒缓腿部压力。', '長時間デスクワークの疲労軽減。', '장시간 근무 시 다리 피로 완화.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 1_650_000, moq: 5, lead: 2, warranty: 36, channel: 'wholesale', name: L('Ổ cứng thể rắn gắn ngoài mã hóa 1TB', 'Encrypted portable 1TB SSD', '加密移动固态硬盘 1TB', '暗号化ポータブルSSD 1TB', '암호화 외장 SSD 1TB'), summary: L('Vỏ kim loại bền nhẹ, bảo vệ hồ sơ di động.', 'Metal casing safeguards mobile project files.', '金属外壳便携保护项目数据。', '堅牢ケースで移動中も安心。', '금속 케이스로 자료 안전 보관.') },
  { sector: 'it_cloud', unit: U_PCS, basePrice: 920_000, moq: 6, lead: 2, warranty: 24, channel: 'mall', name: L('Webcam họp cá nhân độ nét cao có nắp che', 'HD webcam with privacy shutter', '高清带遮盖办公摄像头', 'プライバシー蓋付Webカメラ', '프라이버시 커버 웹캠'), summary: L('Cắm dùng ngay, thu tiếng rõ ràng trong phòng yên.', 'Plug-and-play clarity for remote calls.', '即插即用保护隐私。', '挿すだけですぐ使える高画質。', '플러그 앤 플레이 및 사생활 보호.') },
  { sector: 'network_security', unit: U_PCS, basePrice: 1_150_000, moq: 6, lead: 2, warranty: 24, channel: 'wholesale', name: L('Thanh ổ cắm nguồn lắp tủ rack 8 cổng chịu tải', '8-outlet rackmount PDU strip', '机柜8位防过载PDU电源', 'ラック用8口PDU電源タップ', '서버랙용 8구 PDU 멀티탭'), summary: L('Vỏ thép tản nhiệt tốt, công tắc có nắp bảo vệ.', 'Protected switch inside steel chassis.', '钢制外壳配防误触开关。', '誤操作防止カバー付電源。', '오작동 방지 스위치 금속 함체.') },
  { sector: 'network_security', unit: U_SET, basePrice: 1_650_000, moq: 4, lead: 3, warranty: 24, channel: 'mall', name: L('Bộ kìm bấm và máy kiểm tra cáp mạng văn phòng', 'Network crimp & cable tester kit', '网线压线钳与测线仪套装', 'LAN圧着・導通テスト工具', '랜선 압착기 및 테스터 키트'), summary: L('Phục vụ đội kỹ thuật bảo trì đường dây nội bộ.', 'Essential toolkit for onsite LAN upkeep.', '适合IT团队日常线路维护。', '社内ネットワーク保守の必需品。', '사내 네트워크 유지보수 필수품.') },
  { sector: 'stationery_print', unit: U_PCS, basePrice: 480_000, moq: 8, lead: 2, warranty: 0, channel: 'recurring', name: L('Bộ mực đổ dấu và khay mực dấu tròn công ty', 'Refill stamp ink & pad kit', '公司印章印泥补充套', '法人印補充インク・スタンプ台', '법인 인감 스탬프 잉크 세트'), summary: L('Khô nhanh không lem giấy hợp đồng.', 'Quick-dry crisp impression for documents.', '速干清晰不晕染合同。', '速乾で契約書でもにじまない。', '속건성으로 계약서에 번짐 없음.') },
  { sector: 'stationery_print', unit: U_LOT, basePrice: 890_000, moq: 5, lead: 3, warranty: 0, channel: 'factory_direct', name: L('Lô 50 cuốn phiếu xuất kho 3 liên tự in sẵn', '50 carbonless 3-ply dispatch books', '50本三联无碳复写单据', '3枚複写出荷伝票50冊', '3매 복사 출고전표 50권'), summary: L('Đánh số nhảy rõ nét hỗ trợ kiểm soát kho.', 'Sequential numbering aids warehouse audits.', '连续编号便于仓库核对。', '連番印字で在庫確認を効率化。', '연속 번호 인쇄로 재고 확인.') },
  { sector: 'packaging', unit: U_PCS, basePrice: 310_000, moq: 15, lead: 3, warranty: 0, channel: 'wholesale', name: L('Thùng carton dài đựng tranh và ống kỹ thuật', 'Long tube shipping carton', '加长管状图纸包装箱', '長尺図面・筒物用段ボール', '장척 도면·튜브용 포장 박스'), summary: L('Cứng cáp chống gập góc khi chuyển phát nhanh.', 'Rigid walls prevent bending in transit.', '抗弯折保护长条样品。', '折れ防止で長尺物に最適。', '꺾임 방지로 장척 물품 보호.') },
  { sector: 'packaging', unit: U_BOX, basePrice: 420_000, moq: 8, lead: 2, warranty: 0, channel: 'recurring', name: L('Thùng 200 túi niêm phong giao hàng chống thấm', '200 waterproof poly mailer bags', '200个防水快递破坏袋', '防水宅配ポリ袋200枚箱', '방수 택배 폴리백 200장 박스'), summary: L('Keo dính chặt một lần, bảo vệ hàng mùa mưa.', 'Tamper-evident seal shields against rain.', '强力自封雨天防水。', '強力糊で雨天配送も安心。', '강력 접착으로 우천 시 보호.') },
  { sector: 'industrial_ppe', unit: U_PCS, basePrice: 280_000, moq: 12, lead: 2, warranty: 6, channel: 'wholesale', name: L('Mặt nạ nửa mặt kèm phin lọc bụi công nghiệp', 'Half-face particulate respirator', '半面防尘工业口罩面具', '半面型防塵マスク', '반면형 방진 마스크'), summary: L('Van thở nhẹ nhàng khi làm việc trong kho gỗ sơn.', 'Easy-breathe valve for dusty shop floors.', '呼吸阀省力适配打磨车间。', '排気弁付で粉塵作業も快適。', '배기 밸브로 분진 작업 편안함.') },
  { sector: 'industrial_ppe', unit: U_SET, basePrice: 420_000, moq: 8, lead: 2, warranty: 0, channel: 'mall', name: L('Cọc tiêu nhựa phản quang cảnh báo khu thi công', 'Reflective safety traffic cone', '反光施工警示路锥', '反射安全カラーコーン', '반사 안전 라바콘'), summary: L('Đế cao su nặng đứng vững ngoài trời gió lớn.', 'Weighted base resists wind gusts.', '加重底座抗风不易倒。', '重り付ベースで風でも安定。', '중량 바닥으로 바람에도 안정.') },
  { sector: 'warehouse_logistics', unit: U_PCS, basePrice: 1_280_000, moq: 4, lead: 3, warranty: 12, channel: 'wholesale', name: L('Đèn pin công nghiệp sạc lại siêu sáng kiểm kho', 'Rechargeable inspection LED torch', '强光充电巡检手电筒', '充電式点検LEDライト', '충전식 점검용 LED 손전등'), summary: L('Chiếu xa trong kho tối và khu vực mất điện.', 'Long throw beam for dark bays.', '远射强光适合夜间盘点。', '暗い倉庫の夜間点検に便利。', '어두운 창고 야간 점검용.') },
  { sector: 'warehouse_logistics', unit: U_SET, basePrice: 2_350_000, moq: 2, lead: 4, warranty: 12, channel: 'factory_direct', name: L('Bộ chèn bánh xe cao su bến đỗ xe tải kho', 'Rubber truck wheel chock pair', '货车卸货橡胶止轮器', 'トラック用ゴム輪止め2個組', '화물차 고무 바퀴 고임목 2개'), summary: L('Chống trôi xe khi xe nâng lên xuống container.', 'Prevents roll-away at loading docks.', '防止装卸货时车辆溜车。', '荷役中の車両移動を防止。', '상하차 중 차량 밀림 방지.') },
  { sector: 'energy_solar', unit: U_PCS, basePrice: 1_450_000, moq: 4, lead: 3, warranty: 24, channel: 'mall', name: L('Ổ cắm thông minh đo điện năng cho thiết bị văn phòng', 'Smart metering power plug (3500W)', '计量监测智能插座', '電力計測スマートプラグ', '전력 측정 스마트 플러그'), summary: L('Hẹn giờ tắt tự động máy in và bình nóng ngoài giờ.', 'Schedules idle loads off after hours.', '下班定时断电节能降耗。', '営業時間外の待機電力削減。', '퇴근 후 대기전력 자동 차단.') },
  { sector: 'mep_hvac', unit: U_PCS, basePrice: 1_750_000, moq: 4, lead: 3, warranty: 12, channel: 'wholesale', name: L('Quạt sàn công nghiệp lồng thép gió mạnh', 'Heavy-duty steel floor circulator', '工业强风落地风扇', '業務用強力フロアファン', '산업용 강력 바닥 선풍기'), summary: L('Lưu thông không khí nhanh cho khu đóng gói.', 'Boosts airflow across packing zones.', '加速打包区空气流通。', '梱包エリアの空気循環向上。', '포장 구역 공기 순환 향상.') },
  { sector: 'cleaning_facility', unit: U_SET, basePrice: 1_420_000, moq: 4, lead: 2, warranty: 12, channel: 'recurring', name: L('Bộ cây lau nhà công nghiệp khổ rộng kèm xô vắt', 'Wide flat mop & wringer bucket', '宽幅商用平拖与挤水桶', 'ワイドモップ・絞りバケツ', '광폭 업소용 밀대·탈수 양동이'), summary: L('Lau nhanh mặt sàn rộng tiết kiệm sức nhân công.', 'Covers wide corridors with less effort.', '高效清洁大面积走廊。', '広い通路を効率的に清掃。', '넓은 복도를 빠르게 청소.') },
  { sector: 'cold_chain_fnb', unit: U_PCS, basePrice: 680_000, moq: 6, lead: 2, warranty: 12, channel: 'group_buy', name: L('Khay đựng trà cà phê và ly giấy gọn quầy pantry', 'Acrylic pantry coffee organizer', '茶水间咖啡纸杯收纳架', '給湯室カップ整理トレー', '탕비실 컵·티 정리함'), summary: L('Giữ góc tiếp khách luôn ngăn nắp chuyên nghiệp.', 'Keeps breakroom counters neat.', '保持茶水台整洁有序。', '給湯カウンターをスッキリ整理。', '탕비실 카운터 깔끔 정리.') },
  { sector: 'marketing_events', unit: U_PCS, basePrice: 1_550_000, moq: 3, lead: 3, warranty: 12, channel: 'mall', name: L('Bảng tên mica để bàn lễ tân và đại biểu hội nghị', 'Clear acrylic tabletop sign holder', '会议桌亚克力席卡台签', 'アクリル卓上サインホルダー', '아크릴 탁상용 명패 홀더'), summary: L('Trong suốt dày dặn, thay ruột giấy nhanh.', 'Crystal clear sleeves for instant swaps.', '高清透亮便于快速更换内容。', '差し替え簡単で透明度抜群。', '투명도 우수 및 용지 간편 교체.') },
  { sector: 'interior_fitout', unit: U_PCS, basePrice: 690_000, moq: 10, lead: 3, warranty: 24, channel: 'factory_direct', name: L('Thanh luồn dây điện mặt sàn chống vấp ngã', 'Low-profile floor cable protector', '防绊倒地面线槽压条', '転倒防止床配線モール', '걸림방지 바닥 전선 몰드'), summary: L('Che dây gọn gàng qua lối đi hội trường văn phòng.', 'Tames cords across walkways safely.', '保护线缆消除通道绊倒隐患。', '通路を横切る配線を安全保護。', '통로 전선 깔끔 정리 및 보호.') },
];

export const V14_BULK_PRODUCTS: V14ExpandedProduct[] = BASE_PRODUCTS_100.flatMap((base, bIdx) =>
  PRODUCT_VARIANTS.map((variant, vIdx) => {
    const seq = bIdx * 2 + vIdx + 1;
    const region = REGIONS_VN[(bIdx + vIdx * 3) % REGIONS_VN.length];
    return {
      id: `v14-bulk-prod-${String(seq).padStart(3, '0')}`,
      sku: `V14-B-${String(seq).padStart(3, '0')}`,
      name: {
        vi: `${base.name.vi} (${variant.suffix.vi})`,
        en: `${base.name.en} (${variant.suffix.en})`,
        zh: `${base.name.zh}（${variant.suffix.zh}）`,
        ja: `${base.name.ja}（${variant.suffix.ja}）`,
        ko: `${base.name.ko} (${variant.suffix.ko})`,
      },
      summary: base.summary,
      sector: base.sector,
      channel: variant.channel ?? base.channel,
      region,
      unit: base.unit,
      moq: Math.max(1, base.moq * variant.moqMul),
      unitPriceVnd: Math.round((base.basePrice * variant.priceMul) / 1000) * 1000,
      leadTimeDays: base.lead + vIdx * 2,
      warrantyMonths: base.warranty,
      isDemo: true,
      classification: 'DEMO',
    };
  })
);

interface BaseServiceSeed {
  sector: V14SectorKey;
  model: V14ServicePricingModel;
  price: number;
  unit: LocalizedText5;
  sla: number;
  corridor: V14ExpandedService['corridor'];
  city: string;
  country: V14ExpandedService['country'];
  name: LocalizedText5;
  summary: LocalizedText5;
}

const SVC_TIER_SUFFIXES: { suffix: LocalizedText5; priceMul: number; slaDelta: number }[] = [
  { suffix: L('gói cơ bản', 'essential tier', '基础版', '基本プラン', '기본형'), priceMul: 1, slaDelta: 0 },
  { suffix: L('gói mở rộng', 'extended tier', '扩展版', '拡張プラン', '확장형'), priceMul: 1.55, slaDelta: -4 },
];

// 50 distinct B2B base services × 2 tiers = 100 distinct services!
const BASE_SERVICES_50: BaseServiceSeed[] = [
  // Cleaning & Facility (4)
  { sector: 'cleaning_facility', model: 'monthly_retainer', price: 6_500_000, unit: U_MONTH, sla: 12, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Dịch vụ tạp vụ văn phòng theo ca', 'Scheduled office janitorial service', '办公日常保洁托管', 'オフィス定期清掃', '사무실 정기 청소'), summary: L('Chăm sóc bàn làm việc, phòng họp và khu vệ sinh.', 'Daily upkeep for desks, meeting rooms, and washrooms.', '涵盖工位、会议室与卫生间清洁。', '執務室・会議室・衛生設備の清掃。', '업무공간·회의실·화장실 관리.') },
  { sector: 'cleaning_facility', model: 'per_m2', price: 24_000, unit: U_M2, sla: 12, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Tổng vệ sinh văn phòng sau thi công', 'Post-fit-out deep cleaning', '装修后开荒深度保洁', '内装工事後クリーニング', '인테리어 준공 청소'), summary: L('Hút bụi mịn, lau vách kính và làm sạch sàn mới.', 'Fine dust removal, glazing, and floor detailing.', '清除装修粉尘与玻璃胶渍。', '粉塵除去・ガラス・床面洗浄。', '미세먼지·유리·바닥 정밀 세척.') },
  { sector: 'cleaning_facility', model: 'fixed_package', price: 2_800_000, unit: U_VISIT, sla: 12, corridor: 'domestic_vn', city: 'Đà Nẵng', country: 'VN', name: L('Giặt thảm tấm và ghế nỉ văn phòng tại chỗ', 'Onsite carpet & chair steam cleaning', '办公地毯座椅上门深洗', 'カーペット・椅子出張洗浄', '카펫·의자 방문 스팀 세척'), summary: L('Khô nhanh sau vài giờ, khử mùi ẩm mốc.', 'Quick-dry deodorizing extraction.', '快干除味不耽误次日办公。', '速乾脱臭で翌日の業務に影響なし。', '빠른 건조 및 묵은 냄새 제거.') },
  { sector: 'cleaning_facility', model: 'monthly_retainer', price: 3_900_000, unit: U_MONTH, sla: 24, corridor: 'domestic_vn', city: 'Bình Dương', country: 'VN', name: L('Chăm sóc cây xanh và vệ sinh kính mặt ngoài', 'Lobby plant care & glass upkeep', '绿植养护与玻璃保洁', '観葉植物管理・ガラス清掃', '실내 조경 및 유리창 관리'), summary: L('Thay cây theo mùa và lau kính hành lang định kỳ.', 'Seasonal plant rotation and corridor glazing.', '按季换植与定期玻璃擦拭。', '季節ごとの入替とガラス清掃。', '계절별 교체 및 정기 유리 청소.') },

  // MEP & HVAC (4)
  { sector: 'mep_hvac', model: 'fixed_package', price: 480_000, unit: U_PCS, sla: 8, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Bảo trì vệ sinh điều hòa âm trần', 'Ceiling cassette AC servicing', '天花机空调清洗保养', '天井カセットエアコン保守', '천장형 에어컨 세척 점검'), summary: L('Kiểm tra ga, vệ sinh lưới lọc và máng thoát nước.', 'Filters, coils, drain tray, and pressure check.', '清洗滤网盘管并排查漏水。', 'フィルター・ドレン洗浄点検。', '필터·열교환기·드레인 점검.') },
  { sector: 'mep_hvac', model: 'monthly_retainer', price: 8_500_000, unit: U_MONTH, sla: 8, corridor: 'domestic_vn', city: 'Bình Dương', country: 'VN', name: L('Kiểm tra định kỳ hệ điện và tủ hạ thế xưởng', 'Plant electrical panel inspection', '厂房配电柜定期巡检', '工場配電盤定期点検', '공장 분전반 정기 점검'), summary: L('Đo nhiệt mối nối, siết tiếp điểm và lập biên bản.', 'Thermal checks and connection logs.', '红外测温紧固接点并出记录。', '温度測定・増し締め・記録作成。', '열화상 점검 및 기록지 작성.') },
  { sector: 'mep_hvac', model: 'custom_quote', price: 14_000_000, unit: U_PKG, sla: 24, corridor: 'domestic_vn', city: 'Đồng Nai', country: 'VN', name: L('Sửa chữa nâng cấp hệ chiếu sáng nhà xưởng', 'Factory lighting LED retrofit', '厂房照明LED节能改造', '工場照明LED改修工事', '공장 조명 LED 교체 공사'), summary: L('Giảm tiêu thụ điện, nâng độ rọi đạt chuẩn làm việc.', 'Lowers power bills while lifting visibility.', '降耗增亮提升作业安全性。', '省電力化と照度改善を両立。', '전력 절감 및 작업 조도 개선.') },
  { sector: 'mep_hvac', model: 'fixed_package', price: 3_200_000, unit: U_VISIT, sla: 12, corridor: 'domestic_vn', city: 'Hải Phòng', country: 'VN', name: L('Kiểm tra máy phát điện dự phòng hàng quý', 'Quarterly standby generator check', '备用发电机季度维保', '非常用発電機四半期点検', '비상 발전기 분기 점검'), summary: L('Chạy thử không tải, kiểm dầu và bình ắc quy.', 'Test run, oil check, and battery health.', '试机检测机油及启动电池。', '試運転・オイル・蓄電池点検。', '시운전·오일·배터리 점검.') },

  // IT & Cloud (4)
  { sector: 'it_cloud', model: 'monthly_retainer', price: 7_500_000, unit: U_MONTH, sla: 4, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Hỗ trợ kỹ thuật máy tính văn phòng thuê ngoài', 'Managed SMB IT helpdesk', '中小企业IT桌面运维', '法人向けITヘルプデスク', '기업 IT 헬프데스크 위탁'), summary: L('Xử lý sự cố từ xa và cử kỹ thuật tận nơi khi cần.', 'Remote troubleshooting with onsite dispatch.', '远程排障及按需上门服务。', '遠隔対応と必要時の訪問支援。', '원격 지원 및 필요 시 방문 출동.') },
  { sector: 'it_cloud', model: 'custom_quote', price: 18_000_000, unit: U_PKG, sla: 24, corridor: 'vn_jp', city: 'Đà Nẵng', country: 'VN', name: L('Tích hợp hệ thống báo cáo điều hành nội bộ', 'Internal BI dashboard setup', '内部经营看板集成服务', '社内BIダッシュボード構築', '사내 경영 대시보드 구축'), summary: L('Kết nối dữ liệu bán hàng, tồn kho và mua sắm.', 'Unifies sales, inventory, and purchasing views.', '打通销售库存与采购数据视图。', '販売・在庫・購買データを統合。', '영업·재고·구매 데이터 통합.') },
  { sector: 'it_cloud', model: 'fixed_package', price: 9_600_000, unit: U_PKG, sla: 16, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Di chuyển thư điện tử và dữ liệu lên đám mây', 'Cloud mail & drive migration', '企业邮箱与云盘迁移', 'クラウドメール・データ移行', '클라우드 메일·자료 이전'), summary: L('Chuyển đổi an toàn không làm gián đoạn công việc.', 'Zero-disruption handover with permission setup.', '平稳切换并完成权限配置。', '業務停止を最小限に安全移行。', '업무 중단 최소화 안전 이전.') },
  { sector: 'it_cloud', model: 'monthly_retainer', price: 5_200_000, unit: U_MONTH, sla: 4, corridor: 'vn_kr', city: 'TP.HCM', country: 'VN', name: L('Giám sát sao lưu và diễn tập khôi phục dữ liệu', 'Backup monitoring & restore drill', '备份监控与恢复演练', 'バックアップ監視・復旧訓練', '백업 모니터링 및 복구 훈련'), summary: L('Báo cáo định kỳ hàng tháng xác nhận dữ liệu an toàn.', 'Monthly restore checks confirming integrity.', '按月验证数据可恢复性。', '月次復旧テストで安全確認。', '월간 복구 검증으로 무결성 확인.') },

  // Network & Security (3)
  { sector: 'network_security', model: 'custom_quote', price: 16_500_000, unit: U_PKG, sla: 24, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Thi công hệ mạng LAN, Wi-Fi và tủ rack', 'Office LAN & Wi-Fi rollout', '办公网络布线与Wi-Fi部署', 'オフィスLAN・Wi-Fi施工', '사무실 LAN·Wi-Fi 구축'), summary: L('Đi dây gọn gàng, dán nhãn đầu cáp và bàn giao sơ đồ.', 'Labeled cabling with handed-over rack map.', '规整布线标签齐备附拓扑图。', '配線ラベル・構成図を完備納品。', '라벨링 배선 및 구성도 인계.') },
  { sector: 'network_security', model: 'fixed_package', price: 11_800_000, unit: U_PKG, sla: 16, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Rà soát an toàn thông tin hệ thống văn phòng', 'SMB security readiness review', '中小企业网络安全评估', '社内セキュリティ簡易診断', '기업 보안 취약점 진단'), summary: L('Kiểm tra tường lửa, quyền truy cập và mật khẩu.', 'Audits firewall, roles, and password hygiene.', '核查防火墙权限与口令策略。', 'FW・権限・認証設定を総点検。', '방화벽·권한·비밀번호 점검.') },
  { sector: 'network_security', model: 'fixed_package', price: 8_400_000, unit: U_PKG, sla: 16, corridor: 'vn_kr', city: 'Seoul', country: 'KR', name: L('Lắp đặt camera và kiểm soát ra vào nhà xưởng', 'Factory CCTV & access rollout', '工厂监控与门禁安装', '工場CCTV・入退室施工', '공장 CCTV·출입통제 시공'), summary: L('Khảo sát góc khuất, cấu hình xem từ xa bảo mật.', 'Blind-spot survey with encrypted viewing.', '排查盲区并配置加密远程访问。', '死角調査・暗号化遠隔視聴対応。', '사각지대 실사 및 암호화 조회.') },

  // Interior Fit-Out & Furniture (3)
  { sector: 'interior_fitout', model: 'per_m2', price: 4_500_000, unit: U_M2, sla: 48, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Thiết kế và thi công cải tạo văn phòng trọn gói', 'Turnkey office renovation', '办公室装修改造总包', 'オフィス改装設計施工一括', '사무실 리모델링 턴키 시공'), summary: L('Lên bản vẽ bố trí 3D, bóc tách vật tư và thi công.', 'Layout plan, BOQ, and phased build.', '含三维图预算清单与分期施工。', 'レイアウト設計から施工まで一括。', '3D 설계부터 시공까지 일괄 진행.') },
  { sector: 'interior_fitout', model: 'fixed_package', price: 6_200_000, unit: U_PKG, sla: 24, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Tư vấn bố trí công năng và âm học phòng họp', 'Meeting room acoustic consultation', '会议室声学与动线规划', '会議室音響・レイアウト提案', '회의실 음향·레이아웃 자문'), summary: L('Giảm vang tiếng khi họp trực tuyến nhiều đầu cầu.', 'Cuts echo for hybrid conference calls.', '减少远程视频会议混响回声。', 'Web会議の反響を抑える設計。', '화상회의 울림 저감 설계.') },
  { sector: 'office_furniture', model: 'fixed_package', price: 3_600_000, unit: U_VISIT, sla: 16, corridor: 'domestic_vn', city: 'Bình Dương', country: 'VN', name: L('Tháo lắp và di dời nội thất văn phòng chuyên nghiệp', 'Office furniture dismantling & move', '办公家具拆装搬迁', 'オフィス家具解体・移設', '사무용 가구 분해·조립·이전'), summary: L('Bọc chống trầy, đánh số và lắp chuẩn tại địa chỉ mới.', 'Wrapped, numbered, and reassembled safely.', '防刮包裹编号搬运精准复位。', '養生梱包・番号管理で安全移設。', '포장 보양 및 번호별 안전 이전.') },

  // Warehouse & Logistics (4)
  { sector: 'warehouse_logistics', model: 'fixed_package', price: 4_400_000, unit: U_VISIT, sla: 12, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Vận chuyển văn phòng và kho nhỏ nội thành', 'Inner-city office & stock move', '同城办公室及小仓搬迁', '市内オフィス・倉庫移転', '시내 사무실·창고 이사'), summary: L('Xe tải thùng kín kèm đội bốc xếp có kinh nghiệm.', 'Enclosed trucks with trained moving crew.', '厢式货车配熟练装卸团队。', '箱車手配と専門作業員対応。', '탑차 및 숙련 작업 인력 투입.') },
  { sector: 'warehouse_logistics', model: 'custom_quote', price: 12_500_000, unit: U_PKG, sla: 16, corridor: 'vn_cn', city: 'Hải Phòng', country: 'VN', name: L('Thông quan hàng xuất nhập khẩu đường biển', 'Sea-freight customs clearance', '海运进出口报关清关', '海上輸送通関代行', '해상 수출입 통관 대행'), summary: L('Kiểm mã hàng, bộ chứng từ và điều phối giao cảng.', 'HS review, paperwork, and port release.', '编码核查单证制作与港口提货。', 'HS確認・書類作成・港湾手配。', 'HS코드 검토 및 서류·출항 대행.') },
  { sector: 'warehouse_logistics', model: 'monthly_retainer', price: 9_200_000, unit: U_MONTH, sla: 12, corridor: 'vn_jp', city: 'Yokohama', country: 'JP', name: L('Lưu kho trung chuyển và đóng ghép hàng lẻ', 'Hub warehousing & LCL consolidation', '中转仓储与拼箱分拣', '中継倉庫・混載仕分け', '허브 창고 보관 및 혼적'), summary: L('Theo dõi nhập xuất hàng hóa theo mã pallet.', 'Pallet-level inventory tracking.', '按托盘编码追踪出入库记录。', 'パレット単位の入出庫管理。', '파렛트 단위 입출고 관리.') },
  { sector: 'warehouse_logistics', model: 'fixed_package', price: 3_800_000, unit: U_VISIT, sla: 24, corridor: 'domestic_vn', city: 'Bình Dương', country: 'VN', name: L('Kiểm kê tồn kho thực tế và lập báo cáo chênh lệch', 'Onsite inventory cycle count', '仓库实地盘点与差异报告', '実地棚卸・差異レポート', '창고 실사 재고조사'), summary: L('Quét mã độc lập đối chiếu sổ sách kế toán.', 'Independent scan count vs. ledger.', '独立扫码复盘对账无遗漏。', '独立スキャンで帳簿と照合。', '독립 스캔으로 장부 대조.') },

  // Packaging & Print (3)
  { sector: 'packaging', model: 'fixed_package', price: 5_500_000, unit: U_PKG, sla: 24, corridor: 'domestic_vn', city: 'Đồng Nai', country: 'VN', name: L('Thiết kế kết cấu khuôn hộp và làm mẫu thử', 'Structural box CAD & sample cut', '包装盒结构设计与打样', '箱構造設計・試作カット', '패키지 구조 설계 및 샘플'), summary: L('Tối ưu khả năng chịu lực và tiết kiệm diện tích xếp thùng.', 'Optimizes crush strength and pallet fit.', '兼顾抗压性能与码垛效率。', '強度と積載効率を最適化。', '강도 및 적재 효율 최적화.') },
  { sector: 'stationery_print', model: 'custom_quote', price: 3_200_000, unit: U_LOT, sla: 24, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Chế bản và in nhanh bộ hồ sơ năng lực doanh nghiệp', 'Express company profile printing', '企业画册急件排版印刷', '会社案内スピード印刷', '회사소개서 급행 편집·인쇄'), summary: L('Kiểm màu trước khi in hàng loạt phục vụ gặp khách.', 'Color-proofed runs for client pitches.', '批印前打样校色确保质感。', '色校正確認で商談資料を仕上げ。', '사전 색상 교정 후 인쇄.') },
  { sector: 'packaging', model: 'fixed_package', price: 4_100_000, unit: U_VISIT, sla: 24, corridor: 'vn_cn', city: 'Shanghai', country: 'CN', name: L('Kiểm tra chất lượng bao bì trước khi xuất xưởng', 'Pre-shipment packaging QC check', '包装出厂前质量检验', '出荷前パッケージ検品', '출하 전 포장 품질 검품'), summary: L('Chụp ảnh kiểm đếm, đo độ bền và gửi báo cáo.', 'Photo audit and drop/seal inspection.', '拍照点数测试封口并出报告。', '写真検品・封止テスト報告。', '사진 검수 및 보고서 발송.') },

  // Energy & Solar (3)
  { sector: 'energy_solar', model: 'fixed_package', price: 4_800_000, unit: U_VISIT, sla: 24, corridor: 'domestic_vn', city: 'Đà Nẵng', country: 'VN', name: L('Vệ sinh và kiểm tra hiệu suất tấm pin mặt trời', 'Solar array wash & yield check', '光伏组件清洗与发电检测', '太陽光パネル洗浄・点検', '태양광 패널 세척·효율 점검'), summary: L('Loại bỏ bụi bẩn bám lâu ngày giúp phục hồi công suất.', 'Clears soot to restore rooftop output.', '清除积灰恢复屋顶发电效率。', '汚れ除去で発電出力を回復。', '오염 제거로 발전 효율 회복.') },
  { sector: 'energy_solar', model: 'custom_quote', price: 12_000_000, unit: U_PKG, sla: 48, corridor: 'domestic_vn', city: 'Cần Thơ', country: 'VN', name: L('Khảo sát năng lượng và phương án tiết kiệm điện xưởng', 'Factory energy-saving audit', '厂房能耗排查与节能方案', '工場省エネ診断・提案', '공장 에너지 절감 진단'), summary: L('Phân tích biểu đồ phụ tải theo ca sản xuất.', 'Load-profile analysis by shift.', '分班次分析用电负荷曲线。', 'シフト別の電力負荷を分析。', '교대별 전력 부하 분석.') },
  { sector: 'energy_solar', model: 'fixed_package', price: 6_500_000, unit: U_PKG, sla: 24, corridor: 'vn_cn', city: 'Suzhou', country: 'CN', name: L('Tư vấn kỹ thuật hệ lưu trữ điện dự phòng', 'Backup storage sizing advisory', '工商业储能选型技术咨询', '蓄電池容量設計コンサル', 'ESS 비상전원 용량 자문'), summary: L('Tính toán dung lượng phù hợp phòng máy và kho mát.', 'Matches battery sizing to critical loads.', '按关键负载测算储能容量。', '重要負荷に合わせた容量設計。', '핵심 부하 기준 용량 산출.') },

  // Legal, Tax & Accounting (4)
  { sector: 'legal_tax', model: 'monthly_retainer', price: 3_800_000, unit: U_MONTH, sla: 16, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Kế toán thuế và lập báo cáo định kỳ doanh nghiệp nhỏ', 'Monthly SME tax & bookkeeping', '中小企业财税记账申报', '中小企業向け税務会計顧問', '중소기업 세무·기장 대행'), summary: L('Lưu trữ hóa đơn gọn gàng, nhắc hạn nộp tờ khai.', 'Invoice filing with compliance reminders.', '规范票据归档按期提醒申报。', '証憑整理と申告期限リマインド。', '세금계산서 정리 및 신고 알림.') },
  { sector: 'legal_tax', model: 'per_hour', price: 1_350_000, unit: U_HOUR, sla: 12, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Rà soát hợp đồng mua bán và cung ứng dịch vụ', 'Commercial contract review', '商业采购与服务合同审阅', '商事・調達契約書レビュー', '구매·용역 계약서 법률 검토'), summary: L('Phát hiện điều khoản bất lợi và đề xuất chỉnh sửa.', 'Flags risky clauses with clear redlines.', '识别风险条款并提供修改建议。', 'リスク条項の抽出と修正案提示。', '위험 조항 검토 및 수정안 제시.') },
  { sector: 'legal_tax', model: 'fixed_package', price: 7_900_000, unit: U_PKG, sla: 24, corridor: 'vn_kr', city: 'Seoul', country: 'KR', name: L('Tư vấn thủ tục hợp tác thương mại Việt Nam – Hàn Quốc', 'VN–KR trade compliance setup', '越韩贸易合规与设立咨询', '越韓貿易コンプライアンス支援', '한-베 무역 컴플라이언스 자문'), summary: L('Hướng dẫn quy trình chứng từ mẫu giữa hai thị trường.', 'Sample checklists for cross-border teams.', '跨境团队单证合规清单指导。', '越境実務の書類確認支援。', '국경 간 거래 서류 점검 자문.') },
  { sector: 'legal_tax', model: 'monthly_retainer', price: 4_600_000, unit: U_MONTH, sla: 16, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Tính lương, bảo hiểm và quản lý hồ sơ nhân sự', 'Payroll & social insurance service', '薪酬核算与社保申报代理', '給与計算・社会保険代行', '급여 계산 및 4대보험 대행'), summary: L('Chính xác từng kỳ lương, bảo mật dữ liệu tuyệt đối.', 'Confidential monthly payroll runs.', '严密保密确保月度准确发薪。', '機密管理で正確な月次処理。', '기밀 보안 유지 및 정확한 정산.') },

  // HR & Training (4)
  { sector: 'hr_training', model: 'custom_quote', price: 14_000_000, unit: U_PKG, sla: 48, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Tuyển dụng kỹ sư và quản lý sản xuất nhà máy', 'Manufacturing engineer recruitment', '工厂工程师与生产管理招聘', '製造エンジニア人材紹介', '제조 엔지니어 채용 대행'), summary: L('Sàng lọc hồ sơ theo đúng kinh nghiệm dây chuyền.', 'Shortlists vetted line specialists.', '精准匹配产线实操经验。', '製造現場経験者を厳選紹介。', '현장 경력 중심 인재 추천.') },
  { sector: 'hr_training', model: 'fixed_package', price: 9_500_000, unit: U_VISIT, sla: 24, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Đào tạo quy trình thu mua và đánh giá nhà cung cấp', 'B2B procurement team workshop', '采购与供应商评估内训', '購買・取引先評価研修', '구매 및 공급사 평가 교육'), summary: L('Thực hành so sánh tổng chi phí nhận hàng thực tế.', 'Hands-on landed cost comparison drills.', '实战演练综合到岸成本对比。', '着地コスト比較の実践演習。', '총착지비용 비교 실습 교육.') },
  { sector: 'hr_training', model: 'fixed_package', price: 8_200_000, unit: U_VISIT, sla: 24, corridor: 'vn_jp', city: 'Tokyo', country: 'JP', name: L('Huấn luyện quy tắc 5S và an toàn lao động xưởng', '5S & workplace safety training', '5S管理与安全生产培训', '5S・安全衛生現場研修', '5S 및 산업안전 현장 교육'), summary: L('Tài liệu minh họa trực quan dễ áp dụng ngay.', 'Visual workshop materials for teams.', '直观课件便于班组落地执行。', '現場で即活用できる実践教材。', '현장 즉시 적용 가능한 교재.') },
  { sector: 'hr_training', model: 'fixed_package', price: 6_800_000, unit: U_PKG, sla: 24, corridor: 'domestic_vn', city: 'Đà Nẵng', country: 'VN', name: L('Khóa đào tạo kỹ năng đàm phán thương mại nội bộ', 'Commercial negotiation clinic', '商务谈判技巧企业内训', '商談交渉スキル研修', '비즈니스 협상 스킬 교육'), summary: L('Tình huống thực tế giữa bộ phận mua và bán.', 'Scenario-based buyer/supplier drills.', '还原买卖双方真实议价场景。', '実践ロールプレイ形式の研修。', '실전 롤플레이 협상 실습.') },

  // Marketing & Events (4)
  { sector: 'marketing_events', model: 'fixed_package', price: 18_500_000, unit: U_PKG, sla: 24, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Tổ chức hội nghị khách hàng và kết nối giao thương', 'B2B summit & matchmaking setup', '商务对接会与客户答谢执行', '法人カンファレンス運営', '기업 컨퍼런스·상담회 운영'), summary: L('Điều phối đăng ký, âm thanh ánh sáng và hậu cần.', 'Check-in, AV, and onsite stage crew.', '涵盖签到统筹声光及会场执行。', '受付・音響・進行を一括管理。', '접수·음향·진행 일괄 운영.') },
  { sector: 'marketing_events', model: 'monthly_retainer', price: 10_500_000, unit: U_MONTH, sla: 24, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Sản xuất nội dung sản phẩm và thiết kế ấn phẩm', 'B2B content & design retainer', '企业内容与宣传物料托管', 'B2Bコンテンツ・デザイン顧問', 'B2B 콘텐츠·디자인 월간 관리'), summary: L('Cập nhật catalogue số, ảnh giới thiệu và bài viết.', 'Catalog refreshes, visuals, and copy.', '持续更新电子画册与品牌文案。', 'カタログ更新・視覚資料制作。', '카탈로그 및 홍보 자료 제작.') },
  { sector: 'marketing_events', model: 'fixed_package', price: 7_400_000, unit: U_PKG, sla: 24, corridor: 'domestic_vn', city: 'Đà Nẵng', country: 'VN', name: L('Chụp ảnh sản phẩm và quay giới thiệu nhà xưởng', 'Factory photo & intro video shoot', '工厂与产品宣传拍摄', '工場・製品撮影サービス', '공장 및 제품 홍보 촬영'), summary: L('Bàn giao bộ ảnh sắc nét dùng cho gian hàng trực tuyến.', 'Storefront-ready product & line photos.', '交付适配线上展厅高清图库。', 'オンライン掲載用高画質納品。', '온라인 전시관용 고화질 납품.') },
  { sector: 'marketing_events', model: 'fixed_package', price: 12_000_000, unit: U_PKG, sla: 24, corridor: 'vn_cn', city: 'Guangzhou', country: 'CN', name: L('Thiết kế và thi công gian hàng hội chợ quốc tế', 'Expo booth design & build', '国际展会特装展位搭建', '国際展示会ブース設営', '국제 전시회 부스 설계·시공'), summary: L('Trọn gói từ phác thảo 3D đến tháo dỡ cuối kỳ.', '3D concept, fabrication, and teardown.', '涵盖三维方案搭建与撤展。', '設計・施工・撤去まで一括。', '3D 설계·시공·철거 일괄.') },

  // Cold Chain & F&B (3)
  { sector: 'cold_chain_fnb', model: 'monthly_retainer', price: 4_200_000, unit: U_MONTH, sla: 16, corridor: 'domestic_vn', city: 'TP.HCM', country: 'VN', name: L('Quản lý nguồn đồ uống và bảo dưỡng máy pha pantry', 'Office pantry & brewer care', '茶水间补货与咖啡机保养', '給湯室飲料・マシン保守', '탕비실 음료·머신 정기 관리'), summary: L('Giao trà, cà phê định kỳ và vệ sinh máy mỗi tháng.', 'Scheduled refills and monthly descaling.', '定期补货及月度设备除垢清洁。', '定期補充と月次洗浄メンテ。', '정기 보충 및 월간 머신 세척.') },
  { sector: 'cold_chain_fnb', model: 'fixed_package', price: 5_800_000, unit: U_VISIT, sla: 8, corridor: 'domestic_vn', city: 'Cần Thơ', country: 'VN', name: L('Vận chuyển xe lạnh kèm nhật ký nhiệt độ hành trình', 'Reefer run with temp log report', '冷藏专车运输附温控记录', '温度ログ付冷蔵チャーター', '온도 기록 냉장 화물 운송'), summary: L('Đảm bảo ổn định cho mẫu thực phẩm và nông sản.', 'Verified thermal stability in transit.', '全程温控保障生鲜样品安全。', '定温管理で生鮮・試供品を輸送。', '전 구간 정온 관리 운송.') },
  { sector: 'cold_chain_fnb', model: 'fixed_package', price: 1_950_000, unit: U_VISIT, sla: 12, corridor: 'vn_kr', city: 'Busan', country: 'KR', name: L('Kiểm tra gioăng và hiệu suất làm lạnh kho mát', 'Cold-room seal & chill audit', '冷库门封与制冷效能巡检', '冷蔵室密閉・冷却点検', '냉장창고 밀폐·냉각 점검'), summary: L('Giảm thất thoát nhiệt giúp tiết kiệm tiền điện.', 'Stops thermal leaks to trim bills.', '排查冷量泄漏降低电费损耗。', '冷気漏れ防止で電気代削減。', '냉기 누설 차단 및 전력 절감.') },

  // Testing & ESG (4)
  { sector: 'testing_esg', model: 'fixed_package', price: 6_200_000, unit: U_VISIT, sla: 48, corridor: 'domestic_vn', city: 'Bình Dương', country: 'VN', name: L('Quan trắc không khí, tiếng ồn và ánh sáng xưởng', 'Workplace air, noise & lux audit', '车间空气噪声照度监测', '工場環境(空気・騒音・照度)測定', '공장 작업환경(공기·소음·조도) 측정'), summary: L('Báo cáo chi tiết từng khu vực phục vụ cải thiện.', 'Zone-by-zone environmental findings.', '分区域出具检测数据与建议。', 'エリア別測定結果と改善提案。', '구역별 측정 결과 및 개선안.') },
  { sector: 'testing_esg', model: 'fixed_package', price: 4_900_000, unit: U_VISIT, sla: 48, corridor: 'domestic_vn', city: 'Cần Thơ', country: 'VN', name: L('Lấy mẫu và kiểm tra chất lượng nước thải định kỳ', 'Wastewater sampling & lab report', '污水采样与定期检测报告', '排水サンプリング・検査報告', '폐수 채수 및 정기 검사 보고'), summary: L('Niêm phong minh bạch, lưu trữ hồ sơ đầy đủ.', 'Tamper-sealed chain of custody.', '规范封样保存完整检测档案。', '封印管理で信頼性の高い報告。', '봉인 관리 및 검사 이력 보관.') },
  { sector: 'testing_esg', model: 'custom_quote', price: 16_000_000, unit: U_PKG, sla: 48, corridor: 'vn_jp', city: 'Kyoto', country: 'JP', name: L('Tư vấn lập báo cáo phát triển bền vững tự nguyện', 'Voluntary sustainability reporting', '企业可持续发展报告咨询', '任意環境・持続性報告支援', '자발적 지속가능성 보고서 자문'), summary: L('Hướng dẫn thu thập số liệu điện, nước và rác thải.', 'Structures energy, water, and waste logs.', '梳理水电废弃物基础数据框架。', '電力・水・廃棄物データの整備。', '전력·용수·폐기물 데이터 체계화.') },
  { sector: 'testing_esg', model: 'fixed_package', price: 5_500_000, unit: U_VISIT, sla: 24, corridor: 'domestic_vn', city: 'Hà Nội', country: 'VN', name: L('Hiệu chuẩn cân và thiết bị đo nội bộ phòng thí nghiệm', 'Lab scale & gauge calibration', '实验室天平与量具校准', '検査機器・天秤の校正', '실험실 저울·계측기 교정'), summary: L('Đảm bảo độ chính xác cho dây chuyền kiểm soát chất lượng.', 'Keeps incoming QC gear accurate.', '确保质检设备读数精准稳定。', '品質検査機器の精度を維持。', '품질 검사 장비 정밀도 유지.') },

  // Translation & Trade (3)
  { sector: 'translation_trade', model: 'fixed_package', price: 2_400_000, unit: U_PKG, sla: 16, corridor: 'vn_kr', city: 'TP.HCM', country: 'VN', name: L('Biên dịch hồ sơ năng lực và báo giá 5 ngôn ngữ', '5-language pitch & quote translation', '五语企业画册与报价翻译', '5言語資料・見積書翻訳', '5개국어 회사소개서·견적 번역'), summary: L('Chuẩn hóa thuật ngữ thương mại giữ nguyên tên riêng.', 'Pure terminology keeping proper nouns intact.', '规范商务术语保留品牌专名。', '専門用語を統一し固有名詞を維持。', '전문 용어 통일 및 고유명사 보존.') },
  { sector: 'translation_trade', model: 'per_hour', price: 950_000, unit: U_HOUR, sla: 12, corridor: 'vn_jp', city: 'Hà Nội', country: 'VN', name: L('Phiên dịch trực tuyến cuộc họp thương mại đa ngôn ngữ', 'Remote trade-meeting interpreting', '线上多语言商务口译', 'オンライン商談通訳', '온라인 다국어 비즈니스 통역'), summary: L('Hỗ trợ Việt – Anh – Trung – Nhật – Hàn linh hoạt.', 'Covers VI/EN/ZH/JA/KO negotiation calls.', '灵活覆盖越英中日韩五语。', '越英中韓日の商談に対応。', '베·영·중·일·한 화상 상담 지원.') },
  { sector: 'translation_trade', model: 'fixed_package', price: 7_200_000, unit: U_PKG, sla: 24, corridor: 'vn_cn', city: 'TP.HCM', country: 'VN', name: L('Điều phối khảo sát nhà máy và lịch hẹn đối tác', 'Supplier site-visit coordination', '供应商工厂实地考察统筹', 'サプライヤー工場視察手配', '공급사 공장 실사 일정 조율'), summary: L('Lập lịch trình, đưa đón và biên bản ghi nhận sau chuyến đi.', 'Itinerary, liaison, and visit notes.', '安排行程联络并整理考察纪要。', '日程調整・同行・議事録作成。', '일정 조율·안내 및 방문 회의록.') },
];

export const V14_BULK_SERVICES: V14ExpandedService[] = BASE_SERVICES_50.flatMap((base, sIdx) =>
  SVC_TIER_SUFFIXES.map((tier, tIdx) => {
    const seq = sIdx * 2 + tIdx + 1;
    return {
      id: `v14-bulk-svc-${String(seq).padStart(3, '0')}`,
      code: `V14-SVC-${String(seq).padStart(3, '0')}`,
      name: {
        vi: `${base.name.vi} (${tier.suffix.vi})`,
        en: `${base.name.en} (${tier.suffix.en})`,
        zh: `${base.name.zh}（${tier.suffix.zh}）`,
        ja: `${base.name.ja}（${tier.suffix.ja}）`,
        ko: `${base.name.ko} (${tier.suffix.ko})`,
      },
      summary: base.summary,
      sector: base.sector,
      pricingModel: base.model,
      referencePriceVnd: Math.round((base.price * tier.priceMul) / 1000) * 1000,
      unit: base.unit,
      slaHours: Math.max(2, base.sla + tier.slaDelta),
      city: base.city,
      country: base.country,
      corridor: base.corridor,
      isDemo: true,
      classification: 'DEMO',
    };
  })
);

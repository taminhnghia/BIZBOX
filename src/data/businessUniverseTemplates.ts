/**
 * BIZBOX 360 V10.1 — Reusable Ecosystem, Power Team, Supply Chain, Trade & Event Templates
 * (Phases 132–135).
 * Explicitly classified as OWNER_MANAGED reusable templates — NOT fabricated live demand,
 * verified teams, or fictional real-world events.
 */
import { SEED_CONTACT_SPHERES, SEED_PRODUCT_SPHERES, SEED_POWER_TEAMS } from './ecosystemSeed.js';
import { INDUSTRY_SECTORS } from './businessUniverseTaxonomies.js';
import { CAMPAIGN_TEMPLATES_30 } from './bizbox360Seed.js';
import type {
  ContactSphereTemplate,
  EventCommunityTemplate,
  PowerTeamTemplateV101,
  ProductSphereTemplate,
  SupplyChainTemplate,
  TradeOpportunityTemplate,
} from './businessUniverseTypes';

// 1. 50 Contact Sphere Templates (reusing CS001..CS020 + CS021..CS050)
const EXTRA_CONTACT_SPHERES: [string, string, string, string[]][] = [
  ['Coffee & Beverage', 'Cà phê & Đồ uống', 'Quán cà phê, chuỗi đồ uống, văn phòng', ['Cà phê rang', 'Máy pha', 'Ly & bao bì', 'Syrup']],
  ['Industrial Park Services', 'Dịch vụ Khu công nghiệp', 'Ban quản lý KCN & nhà máy FDI', ['Suất ăn CN', 'Xe đưa rước', 'PCCC', 'Bảo vệ']],
  ['Solar & Green Energy', 'Năng lượng mặt trời & Xanh', 'Nhà xưởng & tòa nhà cần tiết kiệm điện', ['EPC Solar', 'Kiểm toán năng lượng', 'BESS', 'Đèn LED']],
  ['Packaging & Printing', 'Bao bì & In ấn', 'DN sản xuất & bán hàng TMĐT', ['Carton', 'In tem nhãn', 'Hộp cứng', 'Băng keo']],
  ['Cold Chain', 'Chuỗi lạnh', 'Thực phẩm tươi, dược phẩm & nông sản', ['Kho lạnh', 'Xe đông lạnh', 'Bao bì giữ nhiệt', 'Cảm biến nhiệt']],
  ['Automotive & Fleet', 'Ô tô & Quản lý đội xe', 'DN vận tải & đội xe kinh doanh', ['Bảo dưỡng xe', 'Lốp & phụ tùng', 'GPS hành trình', 'Bảo hiểm xe']],
  ['Hotel Opening', 'Khai trương Khách sạn', 'Chủ đầu tư khách sạn & boutique resort', ['Nội thất KS', 'Amenity', 'PMS Booking', 'Giặt ủi CN']],
  ['Restaurant & Kitchen', 'Nhà hàng & Bếp công nghiệp', 'Chủ nhà hàng & chuỗi ẩm thực', ['Bếp inox', 'Hút khói', 'Thực phẩm sỉ', 'POS']],
  ['Dental & Aesthetic Clinic', 'Nha khoa & Phòng khám', 'Chủ phòng khám tư nhân', ['Thiết bị khám', 'Khử khuẩn', 'Phần mềm HIS', 'Nội thất y tế']],
  ['Gym & Fitness Club', 'Phòng tập & Wellness', 'Chuỗi gym, yoga & studio thể thao', ['Máy tập', 'Sàn cao su', 'Khăn & locker', 'Phần mềm hội viên']],
  ['Co-working & Flexible Office', 'Không gian làm việc linh hoạt', 'Đơn vị vận hành coworking', ['Bàn ghế module', 'Wi-Fi DN', 'Khóa thẻ từ', 'Cà phê pantry']],
  ['Warehouse & 3PL', 'Kho bãi & Fulfillment', 'DN thương mại & sàn TMĐT', ['Kệ selective', 'Xe nâng', 'Quét mã vạch', 'Camera kho']],
  ['Corporate Gifts & Swag', 'Quà tặng & Đồng phục DN', 'Phòng nhân sự & marketing DN', ['Áo polo', 'Bình giữ nhiệt', 'Giftset', 'In ấn']],
  ['Event Production', 'Sản xuất Sự kiện', 'Agency & DN tổ chức hội thảo', ['Âm thanh ánh sáng', 'LED & backdrop', 'Cho thuê bàn ghế', 'Quay chụp']],
  ['Sports & Running Events', 'Giải chạy & Thể thao DN', 'CLB chạy & ban tổ chức giải', ['Áo & bib', 'Huy chương', 'Nước & điện giải', 'Âm thanh sân khấu']],
  ['Factory Setup', 'Thiết lập Nhà xưởng', 'Nhà đầu tư xây xưởng mới', ['Thiết kế KCN', 'MEP & PCCC', 'Máy móc', 'An toàn lao động']],
  ['Retail Store Opening', 'Mở chuỗi Cửa hàng', 'Thương hiệu bán lẻ mở chi nhánh', ['Thi công quầy kệ', 'Biển hiệu', 'POS & camera', 'Tuyển dụng']],
  ['Export Ready', 'Sẵn sàng Xuất khẩu', 'Nhà sản xuất hướng tới thị trường QT', ['Chứng nhận CO/CQ', 'Bao bì XK', 'Hải quan', 'Logistics biển']],
  ['Digital Transformation', 'Chuyển đổi số DN', 'SME chuẩn hóa vận hành', ['ERP', 'CRM', 'Hóa đơn điện tử', 'An ninh mạng']],
  ['HR & Employee Welfare', 'Nhân sự & Phúc lợi', 'Phòng HR & Ban giám đốc', ['Bảo hiểm SK', 'Khám sức khỏe', 'Đào tạo', 'Quà lễ Tết']],
  ['Finance & Audit Readiness', 'Tài chính & Kiểm toán', 'CFO & DN gọi vốn', ['Kế toán thuế', 'Kiểm toán', 'Pháp lý DN', 'Bảo hiểm TS']],
  ['Intellectual Property', 'Sở hữu trí tuệ & Thương hiệu', 'Chủ thương hiệu & startup', ['Luật SHTT', 'Thiết kế logo', 'Bao bì', 'Chống hàng giả']],
  ['Green Office', 'Văn phòng Xanh', 'DN hướng tới vận hành bền vững', ['Cây xanh VP', 'Giấy tái chế', 'Hóa chất sinh học', 'Phân loại rác']],
  ['Security & Access Control', 'An ninh & Kiểm soát ra vào', 'Tòa nhà, kho & văn phòng lớn', ['Camera AI', 'Khóa vân tay', 'Máy chấm công', 'Bảo vệ']],
  ['School & Campus Setup', 'Thiết lập Trường học', 'Trường tư thục & trung tâm', ['Bàn ghế học sinh', 'Máy chiếu', 'LMS', 'Vệ sinh trường']],
  ['Agri-Tech & Farm', 'Nông nghiệp Công nghệ cao', 'Trang trại & HTX nông nghiệp', ['Tưới nhỏ giọt', 'Nhà màng', 'IoT nông nghiệp', 'Bao bì']],
  ['Textile & Garment Export', 'Dệt may Xuất khẩu', 'Xưởng may & thương hiệu thời trang', ['Vải sợi', 'Phụ liệu', 'Kiểm định', 'Vận tải XK']],
  ['Construction Fit-out', 'Cải tạo & Hoàn thiện Nội thất', 'Chủ đầu tư văn phòng/showroom', ['Thiết kế 3D', 'Vách kính', 'Trần tiêu âm', 'Điều hòa']],
  ['Cross-border E-commerce', 'TMĐT Xuyên biên giới', 'Nhà bán xuất khẩu trực tuyến', ['Fulfillment QT', 'Ảnh sản phẩm', 'Thanh toán', 'Bao bì']],
  ['Social Impact & CSR', 'Tác động xã hội & CSR', 'DN triển khai chương trình cộng đồng', ['Vật tư thiện nguyện', 'Hậu cần sự kiện', 'Truyền thông', 'Kiểm chứng']],
];

export const CONTACT_SPHERE_TEMPLATES: ContactSphereTemplate[] = [
  ...SEED_CONTACT_SPHERES.map((cs) => ({
    id: cs.id,
    code: cs.code,
    name: cs.name,
    nameVi: cs.nameVi,
    sharedCustomerSegment: cs.sharedCustomerSegment,
    complementaryCategories: cs.complementaryCategories,
    capabilityGaps: cs.capabilityGaps,
    classification: 'OWNER_MANAGED' as const,
    description: cs.description,
  })),
  ...EXTRA_CONTACT_SPHERES.map(([name, nameVi, seg, cats], i) => {
    const num = String(21 + i).padStart(3, '0');
    return {
      id: `cs-${num}`,
      code: `CS${num}`,
      name,
      nameVi,
      sharedCustomerSegment: seg,
      complementaryCategories: cats,
      capabilityGaps: ['Cần bổ sung đối tác đã xác minh'],
      classification: 'OWNER_MANAGED' as const,
      description: `Nhóm ngành bổ trợ mẫu (${nameVi}) cùng phục vụ ${seg.toLowerCase()}.`,
    };
  }),
];

// 2. 100 Product Sphere Templates (reusing 16 + 84 structured ecosystems)
const EXTRA_PS_LABELS: [string, string, string][] = [
  ['Ergonomic Seating', 'Ghế công thái học', 'furniture'],
  ['Modular Desks', 'Bàn làm việc module', 'furniture'],
  ['Standing Desks', 'Bàn nâng hạ thông minh', 'furniture'],
  ['Office Storage', 'Tủ hồ sơ & Locker', 'furniture'],
  ['Meeting Tables', 'Bàn phòng họp', 'furniture'],
  ['Reception Furniture', 'Quầy lễ tân & Sofa', 'furniture'],
  ['Paper & Toner', 'Giấy in A4/A3 & Mực', 'office-equipment'],
  ['Printers & Copiers', 'Máy in & Photocopy', 'office-equipment'],
  ['Document Scanners', 'Máy scan tài liệu', 'office-equipment'],
  ['Shredders', 'Máy hủy giấy VP', 'office-equipment'],
  ['Projectors', 'Máy chiếu & Màn chiếu', 'office-equipment'],
  ['Conference Audio/Video', 'Thiết bị họp trực tuyến', 'office-equipment'],
  ['Time Attendance', 'Máy chấm công', 'office-equipment'],
  ['Writing Instruments', 'Bút & Dụng cụ viết', 'stationery'],
  ['Filing & Folders', 'Bìa & Kẹp hồ sơ', 'stationery'],
  ['Notebooks & Pads', 'Sổ tay & Giấy note', 'stationery'],
  ['Whiteboards', 'Bảng kính & Bảng từ', 'stationery'],
  ['Eco Stationery', 'VPP thân thiện môi trường', 'stationery'],
  ['Business Laptops', 'Laptop doanh nghiệp', 'technology'],
  ['Desktop Workstations', 'PC & Workstation', 'technology'],
  ['Enterprise Monitors', 'Màn hình máy tính', 'technology'],
  ['Wi-Fi & Routing', 'Thiết bị mạng & Wi-Fi', 'technology'],
  ['Network Switches', 'Switch PoE & Tủ rack', 'technology'],
  ['CCTV & NVR', 'Camera an ninh & Đầu ghi', 'technology'],
  ['Smart Locks', 'Khóa cửa thông minh', 'technology'],
  ['Servers & NAS', 'Máy chủ & Lưu trữ', 'technology'],
  ['ERP Systems', 'Phần mềm ERP', 'software'],
  ['HRM & Payroll', 'Phần mềm HRM & Lương', 'software'],
  ['CRM Platforms', 'Phần mềm CRM', 'software'],
  ['E-Invoicing', 'Hóa đơn điện tử', 'software'],
  ['Digital Signatures', 'Chữ ký số', 'software'],
  ['POS Software', 'Phần mềm bán hàng POS', 'software'],
  ['Split Air Conditioners', 'Máy lạnh treo tường', 'hvac'],
  ['Cassette HVAC', 'Điều hòa âm trần', 'hvac'],
  ['Air Purifiers', 'Máy lọc không khí', 'hvac'],
  ['Ventilation Fans', 'Quạt & Thông gió', 'hvac'],
  ['Cold Room Equipment', 'Thiết bị kho lạnh', 'hvac'],
  ['LED Office Lighting', 'Đèn LED văn phòng', 'industrial-electrical'],
  ['Electrical Panels', 'Tủ điện công nghiệp', 'industrial-electrical'],
  ['UPS & Backup Power', 'Bộ lưu điện UPS', 'industrial-electrical'],
  ['Industrial Cables', 'Dây cáp điện', 'industrial-electrical'],
  ['Solar Rooftop Kits', 'Bộ điện mặt trời áp mái', 'energy'],
  ['EV Charging Stations', 'Trạm sạc xe điện', 'energy'],
  ['Corrugated Cartons', 'Thùng carton đóng gói', 'packaging'],
  ['Rigid Gift Boxes', 'Hộp quà cứng cao cấp', 'packaging'],
  ['Paper Bags', 'Túi giấy & Kraft', 'packaging'],
  ['Stretch Film & Tape', 'Màng PE & Băng keo', 'packaging'],
  ['Barcode Labels', 'Tem nhãn mã vạch', 'packaging'],
  ['Plastic Pallets', 'Pallet nhựa kho vận', 'plastics'],
  ['Plastic Crates', 'Thùng sóng nhựa', 'plastics'],
  ['Injection Molded Parts', 'Linh kiện ép phun', 'plastics'],
  ['Hand Pallet Trucks', 'Xe nâng tay & Kệ kho', 'logistics'],
  ['Warehouse Racking', 'Kệ sắt chứa hàng', 'logistics'],
  ['Barcode Scanners', 'Máy quét mã vạch', 'logistics'],
  ['Roasted Coffee Beans', 'Cà phê hạt rang xay', 'coffee-tea'],
  ['Filter & Instant Coffee', 'Cà phê phin & hòa tan', 'coffee-tea'],
  ['Office Tea', 'Trà túi lọc & Trà lá', 'coffee-tea'],
  ['Espresso Machines', 'Máy pha cà phê VP', 'coffee-tea'],
  ['Bottled Drinking Water', 'Nước uống đóng bình', 'beverage'],
  ['Healthy Snacks', 'Đồ ăn nhẹ pantry', 'food'],
  ['Dry Food Bulk', 'Thực phẩm khô sỉ', 'food'],
  ['Frozen Food', 'Thực phẩm đông lạnh', 'food'],
  ['Condiments & Sauces', 'Gia vị & Nước chấm', 'food'],
  ['Office Uniforms', 'Đồng phục công sở', 'textiles'],
  ['Event Polo Shirts', 'Áo polo sự kiện', 'textiles'],
  ['Safety Workwear', 'Quần áo bảo hộ LĐ', 'textiles'],
  ['Hotel Linens & Towels', 'Chăn ga khăn khách sạn', 'textiles'],
  ['Canvas Tote Bags', 'Túi vải canvas in logo', 'textiles'],
  ['Thermos & Drinkware', 'Bình giữ nhiệt quà tặng', 'retail'],
  ['Vacuum Cleaners', 'Máy hút bụi công nghiệp', 'cleaning'],
  ['Hand Wash & Sanitizers', 'Nước rửa tay & Khử khuẩn', 'cleaning'],
  ['Paper Towels & Tissue', 'Khăn giấy cuộn lớn', 'cleaning'],
  ['Bio Cleaning Chemicals', 'Hóa chất vệ sinh sinh học', 'chemicals'],
  ['Industrial Coatings', 'Sơn & Lớp phủ CN', 'chemicals'],
  ['CNC Machined Parts', 'Chi tiết cơ khí CNC', 'mechanical-engineering'],
  ['Fasteners & Bolts', 'Bulong & Ốc vít', 'mechanical-engineering'],
  ['Air Compressors', 'Máy nén khí CN', 'machinery'],
  ['Packaging Machines', 'Máy đóng gói tự động', 'machinery'],
  ['Fire Safety Gear', 'Thiết bị PCCC', 'construction'],
  ['Glass Partitions', 'Vách kính văn phòng', 'construction'],
  ['Hotel Amenities', 'Đồ dùng buồng phòng KS', 'tourism-horeca'],
  ['Clinic Furniture', 'Nội thất phòng khám', 'healthcare'],
  ['School Desks & Chairs', 'Bàn ghế học sinh', 'education'],
  ['Event Stage & Audio', 'Âm thanh & Sân khấu', 'events-sports'],
];

export const PRODUCT_SPHERE_TEMPLATES: ProductSphereTemplate[] = [
  ...SEED_PRODUCT_SPHERES.map((ps, idx) => ({
    id: ps.id,
    code: `PS${String(idx + 1).padStart(3, '0')}`,
    name: ps.name,
    nameVi: ps.nameVi,
    industrySlug: INDUSTRY_SECTORS[idx % INDUSTRY_SECTORS.length].slug,
    rolesSupported: ps.rolesSupported,
    classification: 'OWNER_MANAGED' as const,
  })),
  ...EXTRA_PS_LABELS.map(([name, nameVi, industrySlug], i) => {
    const code = `PS${String(17 + i).padStart(3, '0')}`;
    return {
      id: `ps-${code.toLowerCase()}`,
      code,
      name,
      nameVi,
      industrySlug,
      rolesSupported: ['Manufacturer', 'Brand Owner', 'Distributor', 'Supplier'],
      classification: 'OWNER_MANAGED' as const,
    };
  }),
];

// 3. 30 Power Team Templates (reusing 10 + 20)
const EXTRA_PT_LIST: [string, string, string, string[]][] = [
  ['Coffee Shop Startup', 'Mở quán Cà phê', 'coffee-tea', ['Cà phê rang xay', 'Máy pha', 'Thiết kế thi công', 'Bao bì ly', 'POS']],
  ['Hotel Opening', 'Khai trương Khách sạn', 'tourism-horeca', ['Nội thất KS', 'Chăn ga', 'Amenity', 'PMS Booking', 'Giặt ủi CN']],
  ['Retail Expansion', 'Mở rộng Chuỗi bán lẻ', 'retail', ['Mặt bằng', 'Thi công kệ POSM', 'Camera & POS', 'Đồng phục', 'Vệ sinh']],
  ['Factory Setup', 'Thiết lập Nhà xưởng', 'machinery', ['Đất KCN', 'Xây dựng & MEP', 'PCCC', 'Kệ kho & Xe nâng', 'An toàn LĐ']],
  ['Export Ready Team', 'Đội Xuất khẩu', 'import-export', ['Bao bì XK', 'Chứng nhận CO/CQ', 'Khai báo HQ', 'Logistics biển', 'Bảo hiểm']],
  ['Corporate Event Squad', 'Tổ chức Sự kiện DN', 'events-sports', ['Địa điểm', 'Âm thanh ánh sáng', 'Backdrop & Standee', 'Catering', 'Quà tặng']],
  ['Marathon & Sports Team', 'Tổ chức Giải chạy', 'events-sports', ['Cấp phép & tuyến', 'Áo & bib', 'Nước điện giải', 'Âm thanh', 'Hậu cần tình nguyện']],
  ['Digital Transformation', 'Chuyển đổi số SME', 'software', ['ERP', 'CRM', 'Hạ tầng Wi-Fi/Laptop', 'An ninh mạng', 'Đào tạo']],
  ['Green Office Team', 'Văn phòng Xanh', 'furniture', ['Cây xanh', 'Hóa chất sinh học', 'Giấy tái chế', 'Đèn LED', 'Kiểm toán năng lượng']],
  ['E-commerce Launch', 'Vận hành TMĐT', 'ecommerce', ['Fulfillment', 'Bao bì carton', 'Studio ảnh', 'Phần mềm đơn', 'Quảng cáo']],
  ['Clinic Opening', 'Mở Phòng khám', 'healthcare', ['Mặt bằng', 'Thiết bị y tế', 'Nội thất kháng khuẩn', 'Khử khuẩn', 'Phần mềm HIS']],
  ['School Campus Team', 'Trang bị Trường học', 'education', ['Bàn ghế', 'Máy chiếu & IT', 'LMS', 'Đồng phục', 'Vệ sinh trường']],
  ['Cold Chain Team', 'Chuỗi lạnh Thực phẩm', 'food', ['Kho lạnh', 'Xe đông lạnh', 'Bao bì giữ nhiệt', 'Kiểm định ATTP', 'Cảm biến']],
  ['Agri Export Team', 'Xuất khẩu Nông sản', 'agriculture', ['Vùng trồng VietGAP', 'Sơ chế', 'Bao bì XK', 'Logistics lạnh', 'Hải quan']],
  ['Cosmetics OEM Team', 'Phát triển Thương hiệu Mỹ phẩm', 'cosmetics', ['Gia công OEM', 'Bao bì cao cấp', 'Pháp lý công bố', 'Chụp ảnh', 'Kênh bán']],
  ['Construction Fit-out', 'Thi công Cải tạo VP', 'construction', ['Thiết kế 3D', 'Vách kính', 'Trần tiêu âm', 'Điều hòa HVAC', 'Tổng vệ sinh']],
  ['HR Welfare Team', 'Phúc lợi Nhân sự', 'human-resources', ['Bảo hiểm SK', 'Khám SK DN', 'Đào tạo', 'Đồng phục', 'Quà lễ Tết']],
  ['Startup Legal & Tax', 'Pháp lý & Thuế Startup', 'legal', ['Thành lập DN', 'SHTT nhãn hiệu', 'Kế toán thuế', 'Hợp đồng', 'Tuyển dụng']],
  ['Warehouse Optimization', 'Tối ưu Kho vận', 'logistics', ['Kệ selective', 'Pallet nhựa', 'Xe nâng', 'Quét mã', 'Camera kho']],
  ['Solar Rooftop EPC', 'Điện mặt trời Nhà xưởng', 'energy', ['Khảo sát mái', 'Thiết kế Solar', 'Thiết bị biến tần', 'Đấu nối', 'O&M']],
];

export const POWER_TEAM_TEMPLATES_V101: PowerTeamTemplateV101[] = [
  ...SEED_POWER_TEAMS.map((pt, i) => ({
    id: pt.id,
    code: `PT${String(i + 1).padStart(2, '0')}`,
    name: pt.name,
    nameVi: pt.nameVi,
    targetScenario: pt.targetScenario,
    industrySlug: INDUSTRY_SECTORS[i % INDUSTRY_SECTORS.length].slug,
    requiredRoles: pt.roles.map((r) => ({ roleName: r.roleName, filledDemo: r.status === 'filled' })),
    workflowSummary: pt.solutionPackageSummary,
    classification: 'OWNER_MANAGED' as const,
  })),
  ...EXTRA_PT_LIST.map(([name, nameVi, industrySlug, roles], i) => {
    const code = `PT${String(11 + i).padStart(2, '0')}`;
    return {
      id: `pt-${code.toLowerCase()}`,
      code,
      name,
      nameVi,
      targetScenario: `Mẫu đội ngũ giải pháp phối hợp cho kịch bản ${nameVi} (chưa phải đội đã xác minh).`,
      industrySlug,
      requiredRoles: roles.map((r) => ({ roleName: r, filledDemo: false })),
      workflowSummary: 'Tạo RFQ phối hợp trong Project Room — mỗi đối tác xuất hóa đơn độc lập.',
      classification: 'OWNER_MANAGED' as const,
    };
  }),
];

// 4. 30 Supply Chain Templates
const SUPPLY_CHAIN_NAMES: [string, string, string][] = [
  ['Office Furniture Supply Chain', 'Chuỗi cung ứng Nội thất Văn phòng', 'furniture'],
  ['Specialty Coffee Supply Chain', 'Chuỗi cung ứng Cà phê Hạt đến Ly', 'coffee-tea'],
  ['Paper & Stationery Supply', 'Chuỗi cung ứng Giấy & VPP', 'stationery'],
  ['IT Hardware & Rental Chain', 'Chuỗi cung ứng Thiết bị IT & Cho thuê', 'technology'],
  ['Corrugated Packaging Chain', 'Chuỗi cung ứng Bao bì Carton', 'packaging'],
  ['Corporate Uniforms Chain', 'Chuỗi cung ứng Đồng phục DN', 'textiles'],
  ['Commercial Cleaning Chain', 'Chuỗi cung ứng Vệ sinh Văn phòng', 'cleaning'],
  ['HVAC Equipment & O&M', 'Chuỗi cung ứng Điều hòa & Bảo trì', 'hvac'],
  ['FMCG Distribution Chain', 'Chuỗi phân phối Hàng tiêu dùng nhanh', 'fmcg'],
  ['Processed Food Cold Chain', 'Chuỗi lạnh Thực phẩm chế biến', 'food'],
  ['Bottled Beverage Chain', 'Chuỗi cung ứng Đồ uống đóng chai', 'beverage'],
  ['Agricultural Export Chain', 'Chuỗi xuất khẩu Nông sản', 'agriculture'],
  ['Cosmetics OEM to Retail', 'Chuỗi Mỹ phẩm OEM đến Bán lẻ', 'cosmetics'],
  ['Personal Care & Amenities', 'Chuỗi Chăm sóc cá nhân & Amenity KS', 'personal-care'],
  ['Mother & Baby Retail Chain', 'Chuỗi cung ứng Mẹ và Bé', 'mother-baby'],
  ['Industrial Machinery Chain', 'Chuỗi cung ứng Máy móc CN', 'machinery'],
  ['Precision CNC Chain', 'Chuỗi gia công Cơ khí chính xác', 'mechanical-engineering'],
  ['Electrical Panel & Cable', 'Chuỗi Điện công nghiệp', 'industrial-electrical'],
  ['Plastic Pallet & Packaging', 'Chuỗi Nhựa công nghiệp & Pallet', 'plastics'],
  ['Chemical & Coating Chain', 'Chuỗi Hóa chất & Lớp phủ', 'chemicals'],
  ['Solar Rooftop Supply Chain', 'Chuỗi Điện mặt trời áp mái', 'energy'],
  ['Office Fit-out Construction', 'Chuỗi Thi công Hoàn thiện VP', 'construction'],
  ['Commercial Real Estate', 'Chuỗi BĐS Văn phòng & Kho xưởng', 'real-estate'],
  ['Building Ops & Maintenance', 'Chuỗi Vận hành Tòa nhà', 'building-management'],
  ['3PL & Fulfillment Chain', 'Chuỗi Kho vận & Fulfillment', 'logistics'],
  ['Import/Export Customs Chain', 'Chuỗi Xuất nhập khẩu & Hải quan', 'import-export'],
  ['Retail Chain Rollout', 'Chuỗi mở điểm Bán lẻ', 'retail'],
  ['E-commerce D2C Chain', 'Chuỗi TMĐT D2C', 'ecommerce'],
  ['Hospitality Procurement', 'Chuỗi thu mua Khách sạn/Horeca', 'tourism-horeca'],
  ['Corporate Event Supply Chain', 'Chuỗi cung ứng Sự kiện DN', 'events-sports'],
];

export const SUPPLY_CHAIN_TEMPLATES: SupplyChainTemplate[] = SUPPLY_CHAIN_NAMES.map(([name, nameVi, industrySlug], i) => {
  const code = `SC${String(i + 1).padStart(2, '0')}`;
  return {
    id: `sc-${code.toLowerCase()}`,
    code,
    name,
    nameVi,
    industrySlug,
    stages: [
      { order: 1, stage: 'Nguyên liệu & Linh kiện', actorRoles: ['Supplier', 'Importer'], deliverables: 'Vật tư đạt chuẩn tham khảo' },
      { order: 2, stage: 'Sản xuất / Gia công OEM', actorRoles: ['Manufacturer', 'Factory'], deliverables: 'Thành phẩm & hồ sơ QC' },
      { order: 3, stage: 'Phân phối & Lưu kho', actorRoles: ['Distributor', '3PL Logistics'], deliverables: 'Tồn kho vùng & giao nhận' },
      { order: 4, stage: 'Bán lẻ / Triển khai DN', actorRoles: ['Dealer', 'Service Provider'], deliverables: 'Giao lắp & nghiệm thu' },
      { order: 5, stage: 'Bảo trì & Tuần hoàn', actorRoles: ['Maintenance', 'Clearance Partner'], deliverables: 'Tái sử dụng / thanh lý' },
    ],
    classification: 'OWNER_MANAGED',
  };
});

// 5. 100 Trade Opportunity Templates (explicitly labeled as reusable templates)
const OPP_CATEGORIES: TradeOpportunityTemplate['category'][] = [
  'buyer_request',
  'supplier_offer',
  'distributor_recruitment',
  'dealer_recruitment',
  'oem_odm',
  'import_export',
  'joint_project',
  'service_contract',
  'corporate_procurement',
  'recurring_supply',
  'partnership',
  'equipment_rental',
  'commercial_property',
];

const OPP_LABELS: Record<TradeOpportunityTemplate['category'], string> = {
  buyer_request: 'Yêu cầu báo giá mua sỉ',
  supplier_offer: 'Chào bán lô hàng B2B',
  distributor_recruitment: 'Tuyển nhà phân phối khu vực',
  dealer_recruitment: 'Tuyển đại lý ủy quyền',
  oem_odm: 'Hợp tác gia công OEM/ODM',
  import_export: 'Tìm đối tác xuất nhập khẩu',
  joint_project: 'Liên danh triển khai dự án',
  service_contract: 'Hợp đồng dịch vụ định kỳ',
  corporate_procurement: 'Gói mua sắm doanh nghiệp',
  recurring_supply: 'Cung ứng tiêu hao định kỳ',
  partnership: 'Hợp tác chiến lược liên ngành',
  equipment_rental: 'Thuê thiết bị dài hạn',
  commercial_property: 'Tìm/cho thuê mặt bằng thương mại',
};

export const TRADE_OPPORTUNITY_TEMPLATES: TradeOpportunityTemplate[] = Array.from({ length: 100 }, (_, i) => {
  const sector = INDUSTRY_SECTORS[i % INDUSTRY_SECTORS.length];
  const category = OPP_CATEGORIES[i % OPP_CATEGORIES.length];
  const code = `TO${String(i + 1).padStart(3, '0')}`;
  return {
    id: `to-${code.toLowerCase()}`,
    code,
    title: `[Mẫu] ${OPP_LABELS[category]} — ${sector.labels.vi}`,
    category,
    industrySlug: sector.slug,
    requiredFields: ['Mô tả nhu cầu', 'Số lượng/Quy mô dự kiến', 'Khu vực giao nhận', 'Thời hạn phản hồi', 'Xác nhận consent'],
    classification: 'OWNER_MANAGED',
  };
});

// 6. 100 Event & Community Templates (reusing 30 IMP templates + 70 structured templates)
const EXTRA_EVENT_KINDS: { kind: EventCommunityTemplate['kind']; label: string; cap: string; org: string; privacy?: string }[] = [
  { kind: 'mega_day', label: 'BIZBOX Mega Day khu vực', cap: '300–1,000 người', org: 'Ban tổ chức & Đơn vị cấp phép' },
  { kind: 'entrepreneur_day', label: 'Ngày hội Doanh nhân', cap: '100–300 người', org: 'CLB Doanh nhân' },
  { kind: 'exhibition', label: 'Triển lãm ngành hàng', cap: '200–500 khách', org: 'Ban quản lý hội chợ' },
  { kind: 'trade_matching', label: 'Phiên kết nối giao thương 1-1', cap: '40–120 DN', org: 'Điều phối viên Trade Center' },
  { kind: 'factory_tour', label: 'Tham quan nhà máy & học hỏi', cap: '15–40 khách', org: 'Nhà máy đăng cai & an toàn' },
  { kind: 'workshop', label: 'Hội thảo chuyên đề vận hành', cap: '30–100 người', org: 'Diễn giả & CLB' },
  { kind: 'breakfast', label: 'Business Breakfast giao lưu sáng', cap: '20–50 người', org: 'Ban điều hành Chapter' },
  { kind: 'networking', label: 'Buổi kết nối Contact Sphere', cap: '20–60 người', org: 'Admin Contact Sphere' },
  { kind: 'charity_run', label: 'Giải chạy thiện nguyện (mẫu)', cap: '100–500 runner', org: 'Yêu cầu giấy phép tuyến chạy' },
  { kind: 'marathon', label: 'Marathon doanh nghiệp (mẫu)', cap: '500–2,000 runner', org: 'Yêu cầu bảo hiểm & giấy phép' },
  { kind: 'sports_festival', label: 'Ngày hội thể thao liên DN', cap: '150–400 người', org: 'Ban tổ chức sân bãi' },
  { kind: 'street_cleanup', label: 'Chiến dịch dọn vệ sinh tuyến phố', cap: '30–150 tình nguyện', org: 'Phối hợp địa phương' },
  { kind: 'environmental', label: 'Chiến dịch văn phòng xanh', cap: '20–100 DN', org: 'Ban quản lý cộng đồng' },
  { kind: 'tree_planting', label: 'Ngày trồng cây xanh cộng đồng', cap: '50–200 người', org: 'Đơn vị lâm nghiệp/địa phương' },
  { kind: 'blood_donation', label: 'Ngày hội hiến máu tình nguyện', cap: '50–300 người', org: 'Phối hợp trung tâm huyết học', privacy: 'Không lưu trữ dữ liệu y tế, nhóm máu hay thưởng/phạt Trust Score.' },
  { kind: 'education_support', label: 'Tiếp sức giáo dục vùng khó khăn', cap: '30–100 tình nguyện', org: 'Xác nhận đơn vị tiếp nhận' },
  { kind: 'volunteering', label: 'Hoạt động tình nguyện cuối tuần', cap: '15–80 người', org: 'Điều phối viên cộng đồng' },
];

export const EVENT_COMMUNITY_TEMPLATES: EventCommunityTemplate[] = [
  ...CAMPAIGN_TEMPLATES_30.map((t) => ({
    id: `ec-${t.code.toLowerCase()}`,
    code: t.code,
    title: `[Mẫu] ${t.nameVi}`,
    kind: (t.theme === 'health' ? 'blood_donation' : t.theme === 'environment' ? 'environmental' : t.theme === 'education' ? 'education_support' : 'volunteering') as EventCommunityTemplate['kind'],
    organizerRequirement: 'Đơn vị chủ trì đã xác nhận mục tiêu, an toàn và minh bạch (không phải sự kiện đang diễn ra).',
    capacityRange: '30–300 người',
    sponsorshipReady: true,
    privacyNote: t.theme === 'health' ? 'Không lưu trữ dữ liệu y tế hoặc nhóm máu.' : undefined,
    classification: 'OWNER_MANAGED' as const,
  })),
  ...Array.from({ length: 70 }, (_, i) => {
    const spec = EXTRA_EVENT_KINDS[i % EXTRA_EVENT_KINDS.length];
    const sector = INDUSTRY_SECTORS[i % INDUSTRY_SECTORS.length];
    const code = `EC${String(31 + i).padStart(3, '0')}`;
    return {
      id: `ec-${code.toLowerCase()}`,
      code,
      title: `[Mẫu] ${spec.label} — ${sector.labels.vi}`,
      kind: spec.kind,
      organizerRequirement: spec.org,
      capacityRange: spec.cap,
      sponsorshipReady: spec.kind !== 'blood_donation',
      privacyNote: spec.privacy,
      classification: 'OWNER_MANAGED' as const,
    };
  }),
];

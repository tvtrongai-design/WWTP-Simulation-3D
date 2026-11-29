import {
  CHEMICAL_TABLE,
  POWER_TABLE,
  PROJECT_INFO,
  TANKS,
  WATER_QUALITY_TABLE,
} from './wwtpData';
import { runSupermarketStressMatrix } from '../utils/independentProcessAudit';

export type BoqCategory = 'equipment' | 'piping' | 'fittings' | 'cables';

export interface BoqItem {
  stt: number;
  category: BoqCategory;
  code: string;
  name: string;
  spec: string;
  material: string;
  unit: string;
  quantity: number;
  note: string;
  entityId?: string;
}

export const BOQ_CATEGORY_META: Record<
  BoqCategory,
  { roman: string; title: string; subtitle: string }
> = {
  equipment: {
    roman: 'I',
    title: 'Thiết bị cơ khí, bơm, máy thổi khí, công nghệ & tủ điện PLC (DOL)',
    subtitle: 'Toàn bộ động cơ khởi động trực tiếp DOL — Không sử dụng biến tần',
  },
  piping: {
    roman: 'II',
    title: 'Vật tư đường ống công nghệ, khí nén, hóa chất, khí mùi & ống bảo vệ cáp',
    subtitle: 'Bao gồm 06 nhánh Bypass T&C DN34 và hệ ống uPVC chống cháy luồn cáp điện',
  },
  fittings: {
    roman: 'III',
    title: 'Van khóa, van cân chỉnh Bypass T&C, phụ kiện nối ống, đầu cáp & giá đỡ/cùm',
    subtitle: 'Co lơi 90°, co 45° lượn tránh, khớp mềm, hộp nối IP68, cùm Inox 304 lót EPDM',
  },
  cables: {
    roman: 'IV',
    title: 'Cáp điện động lực 3P/1P, cáp điều khiển PLC, tín hiệu chống nhiễu & tiếp địa',
    subtitle: 'Cáp Cu/XLPE/PVC (CXV), CVV, LiYCY 4–20mA & dây nối đất đồng bộ sơ đồ 1 sợi EP',
  },
};

export const BOQ_ITEMS: BoqItem[] = [
  // =========================================================================
  // PHẦN I: THIẾT BỊ CÔNG NGHỆ, BƠM, MÁY THỔI KHÍ & TỦ ĐIỆN PLC (DOL)
  // =========================================================================
  {
    stt: 1,
    category: 'equipment',
    code: 'SC01',
    name: 'Giỏ tách rác tinh đầu vào bể T01-A',
    spec: 'KT 450×450×550 mm, khe hở lưới 8 mm, ray trượt kéo bảo trì',
    material: 'Inox 304',
    unit: 'Bộ',
    quantity: 1,
    note: 'Lắp dưới họng ống vào HDPE D168/D300 ngăn T01-A',
    entityId: 'T01-A',
  },
  {
    stt: 2,
    category: 'equipment',
    code: 'WP-01A-A/B',
    name: 'Bơm chìm xả bùn đáy bể kỵ khí T01-A (1 chạy + 1 dự phòng)',
    spec: 'Q = 3,5 m³/h, H = 7 m, P = 0,40 kW, 380V/3P, khởi động DOL',
    material: 'Gang đúc / Inox 304',
    unit: 'Cái',
    quantity: 2,
    note: 'Kèm khớp nối nhanh Auto-coupling & thanh trượt; chạy tay định kỳ',
    entityId: 'T01-A',
  },
  {
    stt: 3,
    category: 'equipment',
    code: 'WP01B-A/B',
    name: 'Bơm chìm nước thải thô T01-B → T02 (1 chạy + 1 dự phòng)',
    spec: 'Q = 4,0 m³/h, H = 8 m, P = 0,40 kW, 380V/3P, DOL + nhánh Bypass DN34',
    material: 'Gang đúc / Inox 304',
    unit: 'Cái',
    quantity: 2,
    note: 'Khống chế lưu lượng về 3,41 m³/h bằng van bypass DN34 khi T&C',
    entityId: 'T01-B',
  },
  {
    stt: 4,
    category: 'equipment',
    code: 'FLOWTECH R250',
    name: 'Đồng hồ đo lưu lượng nước thải điện từ đầu vào',
    spec: 'DN50, độ chính xác ±0,5%, tín hiệu 4–20mA truyền về PLC, IP68',
    material: 'Thép phủ Epoxy / PTFE',
    unit: 'Bộ',
    quantity: 1,
    note: 'Đặt âm mương kỹ thuật; dùng kiểm chứng lưu lượng cân chỉnh T&C',
    entityId: 'FLOWTECH',
  },
  {
    stt: 5,
    category: 'equipment',
    code: 'WP02-A/B',
    name: 'Bơm chìm điều hòa T02 → T03 (1 chạy + 1 dự phòng)',
    spec: 'Q = 3,5 m³/h, H = 8 m, P = 0,40 kW, 380V/3P, DOL + lồng lưới 8×8 mm',
    material: 'Gang đúc / Inox 304',
    unit: 'Cái',
    quantity: 2,
    note: 'Khống chế lưu lượng thiết kế 2,20 m³/h qua cụm bypass hồi T02 khi T&C',
    entityId: 'T02',
  },
  {
    stt: 6,
    category: 'equipment',
    code: 'MX03-A/B',
    name: 'Máy khuấy trộn chìm bể thiếu khí Anoxic T03',
    spec: 'MR21NF250, P = 0,25 kW, 380V/3P, khởi động DOL luân phiên',
    material: 'Inox 304 / Gang',
    unit: 'Bộ',
    quantity: 2,
    note: 'Kèm thanh dẫn hướng Inox + cẩu nâng tay quay; bỏ bơm WP03',
    entityId: 'T03',
  },
  {
    stt: 7,
    category: 'equipment',
    code: 'WP04-A/B',
    name: 'Bơm chìm nội tuần hoàn Nitrate T04 → T03 (1 chạy + 1 dự phòng)',
    spec: 'Q = 4,5 m³/h, H = 8 m, P = 0,75 kW, 380V/3P, DOL + lồng lưới 8×8 mm',
    material: 'Gang đúc / Inox 304',
    unit: 'Cái',
    quantity: 2,
    note: 'Cân chỉnh lưu lượng IR = 3,5–4,0 m³/h (mục tiêu 3,8 m³/h) bằng van bypass hồi T04 khi T&C',
    entityId: 'T04',
  },
  {
    stt: 8,
    category: 'equipment',
    code: 'WP05-A/B',
    name: 'Bơm chìm tuần hoàn bùn RAS & xả bùn dư WAS bể T05',
    spec: 'Q = 4,0 m³/h, H = 8 m, P = 0,40 kW, 380V/3P, DOL + nhánh RAS/WAS/Bypass',
    material: 'Gang đúc cánh cắt',
    unit: 'Cái',
    quantity: 2,
    note: 'Điều tiết tỷ số tuần hoàn RAS = 3,0 m³/h bằng van nhánh bypass',
    entityId: 'T05',
  },
  {
    stt: 9,
    category: 'equipment',
    code: 'FP07A-A/B',
    name: 'Bơm ly tâm trục ngang cấp bồn lọc áp lực FT07 (1 chạy + 1 dự phòng)',
    spec: 'Q = 4,0 m³/h, H = 22 m, P = 0,90 kW, 380V/3P, khởi động DOL',
    material: 'Đầu bơm Inox 304',
    unit: 'Cái',
    quantity: 2,
    note: 'Có đường bypass hồi T07A để khống chế lưu lượng lọc & áp suất 1,5–2,5 bar',
    entityId: 'FP07A',
  },
  {
    stt: 10,
    category: 'equipment',
    code: 'FT07-A/B',
    name: 'Cột lọc áp lực Composite đa vật liệu kèm cát thạch anh & than hoạt tính',
    spec: 'Áp lực thiết kế 10 bar, Q = 3–4 m³/h, đồng hồ áp P1/P2 & đồng hồ FM07B',
    material: 'Composite FRP / Vật liệu lọc',
    unit: 'Cột',
    quantity: 2,
    note: 'Đầy đủ cụm van rửa ngược hồi T01-B',
    entityId: 'FT07',
  },
  {
    stt: 11,
    category: 'equipment',
    code: 'WP07B-A/B',
    name: 'Bơm chìm xả nước sạch sau khử trùng T07B (1 chạy + 1 dự phòng)',
    spec: 'Q = 4,5 m³/h, H = 10 m, P = 0,75 kW, 380V/3P, khởi động DOL',
    material: 'Inox 304',
    unit: 'Cái',
    quantity: 2,
    note: 'Kèm nhánh bypass cân chỉnh áp lực đẩy ra hố ga quan trắc HG-02',
    entityId: 'T07B',
  },
  {
    stt: 12,
    category: 'equipment',
    code: 'AB04-A/B',
    name: 'Máy thổi khí Root Blower (1 chạy + 1 dự phòng)',
    spec: 'Q = 112,72 m³/h (1,88 m³/phút), ΔP = 3,8 mH2O, P = 2,20 kW, DOL',
    material: 'Gang đúc / Phụ kiện đồng bộ',
    unit: 'Máy',
    quantity: 2,
    note: 'Kèm giảm thanh hút/đẩy, van an toàn PRV & van xả bypass khí T&C',
    entityId: 'AB04',
  },
  {
    stt: 13,
    category: 'equipment',
    code: 'AD-02/04/06',
    name: 'Đĩa phân phối khí tinh dạng màng EPDM D270 mm',
    spec: 'Lưu lượng 2–8 m³/h/đĩa, kết nối ren ngoài DN25, van 1 chiều tích hợp',
    material: 'Màng EPDM / Đế PP',
    unit: 'Đĩa',
    quantity: 21,
    note: 'T02: 10 đĩa · T04: 10 đĩa · T06: 01 đĩa',
    entityId: 'T04',
  },
  {
    stt: 14,
    category: 'equipment',
    code: 'MBBR-D10',
    name: 'Giá thể vi sinh di động MBBR dạng cầu bánh xe D10×10 mm',
    spec: 'Diện tích bề mặt riêng ≥ 500 m²/m³, tỷ trọng 0,96–0,98 g/cm³',
    material: 'Nhựa HDPE nguyên sinh',
    unit: 'm³',
    quantity: 9.8,
    note: 'Bể T02: 4,0 m³ (14,67%) · Bể T04: 5,8 m³ (41,67%)',
    entityId: 'T04',
  },
  {
    stt: 15,
    category: 'equipment',
    code: 'WEIR-T05',
    name: 'Cụm ống lắng trung tâm D500×1200 & Máng thu nước răng cưa chữ V 90° T05',
    spec: 'Máng hộp chữ U 3 cạnh L = 5,14 m (49 răng V 90°), tấm chắn váng & giằng treo',
    material: 'Inox 304 dày 3 mm',
    unit: 'Bộ',
    quantity: 1,
    note: 'Gia công chấn gấp CNC, bắt mặt bích nối ống PVC D114 sang T07A',
    entityId: 'T05',
  },
  {
    stt: 16,
    category: 'equipment',
    code: 'ChT01–04',
    name: 'Cụm 04 bồn chứa hóa chất 200L + 04 bơm định lượng hóa chất ĐL01–04',
    spec: 'Bơm màng định lượng P = 0,042 kW (220V/1P), chỉnh cơ hành trình 0–100%',
    material: 'Bồn PE / Đầu bơm PVDF-PTFE',
    unit: 'Hệ',
    quantity: 4,
    note: 'Mật rỉ (T03), Chlorine (T07B/BH), Na2CO3 (T04), PAC (T04→T05); không VFD',
    entityId: 'ChT',
  },
  {
    stt: 17,
    category: 'equipment',
    code: 'BH/QH/DP',
    name: 'Hệ thống tháp hấp thụ khử mùi BH + Quạt ly tâm QH + Bơm tuần hoàn DP',
    spec: 'Tháp D500×H2100 mm kèm đệm cầu PP, quạt QH 1,5 kW (DOL), bơm DP 0,2 kW',
    material: 'Composite FRP / PP kháng ăn mòn',
    unit: 'Hệ',
    quantity: 1,
    note: 'Xử lý 100% khí mùi cụm bể ngầm đạt QCVN 05:2023/BTNMT',
    entityId: 'BH',
  },
  {
    stt: 18,
    category: 'equipment',
    code: 'EP / PLC',
    name: 'Tủ điện điều khiển trung tâm PLC S7-1200 + IoT HMI Kaman KIH-G070-W 7" + Khởi động từ DOL',
    spec: '380V/3P/50Hz, CPU 1214C + SM1223, HMI Kaman KIH-G070-W (LAN/Wi-Fi EdgeAccess2/RS485), 100% DOL, công tơ EM',
    material: 'Vỏ tủ thép sơn tĩnh điện IP54',
    unit: 'Tủ',
    quantity: 1,
    note: 'Tự động luân phiên Duty/Standby, bảo vệ mất pha, giám sát & nạp PLC từ xa qua EdgeAccess2',
    entityId: 'EP',
  },
  {
    stt: 19,
    category: 'equipment',
    code: 'LS-01..07B',
    name: 'Cảm biến phao báo mức chống ăn mòn kèm cáp điều khiển',
    spec: 'Tiếp điểm NO/NC 24VDC, quả đối trọng PP, cáp Neoprene 10 m',
    material: 'Nhựa PP kháng hóa chất',
    unit: 'Bộ',
    quantity: 18,
    note: 'Lắp cho T01-A, T01-B, T02, T06, T07A, T07B và 04 bồn hóa chất',
    entityId: 'EP',
  },

  // =========================================================================
  // PHẦN II: VẬT TƯ ĐƯỜNG ỐNG CÔNG NGHỆ, KHÍ, HÓA CHẤT, MÙI & ĐIỆN
  // =========================================================================
  {
    stt: 20,
    category: 'piping',
    code: 'P-HDPE300',
    name: 'Ống HDPE trơn thành dày D300/D168 PN8 (tuyến thu gom đầu vào & đấu nối ra)',
    spec: 'Đường kính ngoài D168–D300 mm, hàn đối đầu/khớp nối cao su',
    material: 'HDPE PE100 PN8',
    unit: 'm',
    quantity: 28,
    note: 'Tuyến HG-01 → T01-A và HG-02 → cống chung BTCT D600 (đã gồm 5% hao hụt)',
    entityId: 'PROJECT_INLET',
  },
  {
    stt: 21,
    category: 'piping',
    code: 'P-PVC140',
    name: 'Ống uPVC Class 3 D140/D114 PN10 (tuyến tự chảy tràn & thu nước lắng)',
    spec: 'D114–D140 mm, dán keo chịu áp lực, cắt khe 8 mm chắn giá thể MBBR',
    material: 'uPVC PN10',
    unit: 'm',
    quantity: 32,
    note: 'Thông ngăn T01A-B, tràn T02→T03, tự chảy T03→T04→T05→T07A, tách bùn T06',
    entityId: 'PIPE_T03_T04',
  },
  {
    stt: 22,
    category: 'piping',
    code: 'P-PVC60',
    name: 'Ống uPVC Class 3 DN50 (D60) PN10 (tuyến bơm áp lực, RAS/WAS, nước sạch)',
    spec: 'D60 mm dày 3,0 mm, đi thẳng tầng W1 & mương kỹ thuật',
    material: 'uPVC PN10',
    unit: 'm',
    quantity: 96,
    note: 'WP01A, WP01B, WP02, WP04, RAS/WAS, hút/đẩy FP07A, sau lọc & xả sạch T07B',
    entityId: 'PIPE_RAS',
  },
  {
    stt: 23,
    category: 'piping',
    code: 'P-PVC48',
    name: 'Ống uPVC Class 3 DN40 (D48) PN10 (tuyến xả rửa lọc ngược FT07)',
    spec: 'D48 mm, đi nổi sát vách Bắc–Đông nhà ĐH xuống mương kỹ thuật về T01-B',
    material: 'uPVC PN10',
    unit: 'm',
    quantity: 22,
    note: 'Dễ kiểm tra rò rỉ, không chôn âm sàn phòng máy',
    entityId: 'PIPE_BACKWASH',
  },
  {
    stt: 24,
    category: 'piping',
    code: 'P-BYP34',
    name: 'Ống uPVC Class 3 DN32 (D34) PN10 — Hệ ống Bypass cân chỉnh lưu lượng T&C',
    spec: 'D34 mm, nhánh trích từ đầu đẩy bơm hồi về bể hút qua van tiết lưu tay',
    material: 'uPVC PN10',
    unit: 'm',
    quantity: 26,
    note: 'Lắp cho 06 cụm bơm: WP01B, WP02, WP04, WP05, FP07A, WP07B (thay thế VFD)',
    entityId: 'PIPE_WP01B_BYPASS',
  },
  {
    stt: 25,
    category: 'piping',
    code: 'P-INOX80',
    name: 'Ống góp khí nóng chịu nhiệt Inox 304 D80/D90 (sau Root Blower AB04)',
    spec: 'DN80 SCH10S, chịu nhiệt khí nén 75–90°C, hàn TIG + mặt bích chuyển HDPE',
    material: 'Inox 304 (SUS304)',
    unit: 'm',
    quantity: 14,
    note: 'Bắt đầu từ đầu đẩy AB04-A/B đến cửa mương kỹ thuật',
    entityId: 'PIPE_AIR_HOT',
  },
  {
    stt: 26,
    category: 'piping',
    code: 'P-AIR60',
    name: 'Ống phân phối khí nén HDPE PN10 D60 (trục chính) & D25 (nhánh đĩa khí)',
    spec: 'HDPE D60 (44 m) & HDPE D25 (24 m), lượn tránh co 45° dưới ống nước',
    material: 'HDPE PE100 PN10',
    unit: 'm',
    quantity: 68,
    note: 'Cấp khí tới giàn đĩa T02 (10 đĩa), T04 (10 đĩa) và T06 (01 đĩa)',
    entityId: 'PIPE_AIR_DIST',
  },
  {
    stt: 27,
    category: 'piping',
    code: 'P-ODOR',
    name: 'Ống thu gom khí mùi HDPE/uPVC D114, D90 (trục chính) & D60 (nhánh bể)',
    spec: 'D114/D90 (24 m) & D60 (30 m), đi âm áp tầng G2 về tâm quạt hút QH',
    material: 'HDPE / uPVC kháng H2S',
    unit: 'm',
    quantity: 54,
    note: 'Thu mùi khép kín 100% toàn bộ 09 ngăn bể (T01-A đến T07B)',
    entityId: 'PIPE_ODOR',
  },
  {
    stt: 28,
    category: 'piping',
    code: 'P-CHEM25',
    name: 'Ống hóa chất HDPE PN10 D25 (04 tuyến độc lập + vòng màu nhận diện)',
    spec: 'D25 mm, đi tách biệt trên giá 4 tầng (cùm quay vào trong nhà ĐH)',
    material: 'HDPE PE100 kháng hóa chất',
    unit: 'm',
    quantity: 76,
    note: 'Mật rỉ (20 m) · PAC (18 m) · Na2CO3 (18 m) · Chlorine T07B & BH (20 m)',
    entityId: 'PIPE_CHEM_PAC',
  },
  {
    stt: 29,
    category: 'piping',
    code: 'P-EL-COND',
    name: 'Ống uPVC chống cháy luồn cáp điện D90/D32/D25 & Ruột gà lõi thép bọc nhựa',
    spec: 'Ống uPVC D90 mương KT (18 m), D32/D25 âm sàn nắp bể (30 m) & ruột gà D20 (8 m)',
    material: 'uPVC chống cháy / Thép bọc PVC',
    unit: 'm',
    quantity: 56,
    note: 'Đi âm giữa sàn BTCT nắp bể -0,125 m; né 100% nắp thăm bảo trì (cáp tách riêng ở Phần IV)',
    entityId: 'PIPE_ELECTRICAL',
  },

  // =========================================================================
  // PHẦN III: VAN CÔNG NGHỆ, PHỤ KIỆN ĐƯỜNG ỐNG & HỆ GIÁ ĐỠ / CÙM TIÊU CHUẨN
  // =========================================================================
  {
    stt: 30,
    category: 'fittings',
    code: 'V-GATE60',
    name: 'Van khóa tay quay / Van bi 2 rắc-co uPVC DN50 (D60) & DN40 (D48)',
    spec: 'PN10, gioăng EPDM, bố trí trên đoạn ống thẳng đúng vị trí vận hành/bảo trì',
    material: 'uPVC / Gioăng EPDM',
    unit: 'Cái',
    quantity: 22,
    note: 'Cách ly từng bơm, cột lọc, nhánh RAS/WAS và xả rửa ngược',
    entityId: 'PIPE_FILTER_DISCHARGE',
  },
  {
    stt: 31,
    category: 'fittings',
    code: 'V-BYP34',
    name: 'Van tiết lưu cân chỉnh Bypass T&C (Van màng / Van bi khóa góc DN32-D34)',
    spec: 'PN10, có vạch chia góc mở & khóa chốt cố định vị trí sau khi nghiệm thu T&C',
    material: 'uPVC / Inox 304',
    unit: 'Cái',
    quantity: 8,
    note: '06 van nhánh bypass bơm (WP01B, WP02, WP04, WP05, FP07A, WP07B) + 02 dự phòng',
    entityId: 'PIPE_WP01B_BYPASS',
  },
  {
    stt: 32,
    category: 'fittings',
    code: 'V-CHK60',
    name: 'Van một chiều lá lật / lò xo DN50 (D60) & DN80 (khí nóng Inox)',
    spec: '14 van nước uPVC/Gang DN50 + 02 van 1 chiều khí nóng Inox 304 DN80',
    material: 'uPVC / Inox 304',
    unit: 'Cái',
    quantity: 16,
    note: 'Lắp trên đoạn ống thẳng sau mỗi đầu đẩy bơm & máy thổi khí chống chảy ngược',
    entityId: 'PIPE_FILTER_DISCHARGE',
  },
  {
    stt: 33,
    category: 'fittings',
    code: 'V-AIR-PRV',
    name: 'Van bướm cân chỉnh nhánh khí, Van an toàn xả áp PRV & Van cân bằng gió mùi',
    spec: '02 van an toàn PRV DN50 + 05 van điều tiết khí D60/D25 + 07 van cân bằng mùi',
    material: 'Gang / Inox 304 / uPVC',
    unit: 'Bộ',
    quantity: 14,
    note: 'Cân chỉnh lưu lượng khí T02/T04/T06 (thay thế VFD) & cân bằng áp hút mùi',
    entityId: 'PIPE_AIR_DIST',
  },
  {
    stt: 34,
    category: 'fittings',
    code: 'PI-06BAR',
    name: 'Đồng hồ áp suất mặt dầu 0–6 bar (PI) kèm ống siphon & van cách ly',
    spec: 'Mặt D63 mm chân ren Inox 1/4", độ chính xác Class 1.6',
    material: 'Vỏ Inox 304 / Dầu Glycerin',
    unit: 'Cái',
    quantity: 10,
    note: 'Đầu đẩy bơm lọc FP07A, trước/sau cột lọc FT07, ống góp khí AB04 & bơm T&C',
    entityId: 'FT07',
  },
  {
    stt: 35,
    category: 'fittings',
    code: 'FJ-EPDM',
    name: 'Khớp nối mềm cao su chống rung mặt bích DN50, DN80 & DN100',
    spec: 'PN10, chịu rung động đầu bơm ly tâm FP07A, máy thổi khí AB04 & quạt QH',
    material: 'Cao su EPDM / Bích thép mạ',
    unit: 'Cái',
    quantity: 8,
    note: 'Triệt tiêu rung động cơ khí truyền sang đường ống công nghệ',
    entityId: 'AB04',
  },
  {
    stt: 36,
    category: 'fittings',
    code: 'FIT-ELB',
    name: 'Co lơi 90° (Long-radius) & Co 45° lượn tránh các loại (D25–D140)',
    spec: 'Co lơi 90° (46 cái) chống nghẹt tuyến bùn/nước + Co 45° (38 cái) lượn tránh ống khí/mùi',
    material: 'uPVC PN10 / HDPE / Inox 304',
    unit: 'Cái',
    quantity: 84,
    note: 'Đảm bảo bán kính cong chuẩn kỹ thuật, không móp méo đường ống',
    entityId: 'PIPE_AIR_DIST',
  },
  {
    stt: 37,
    category: 'fittings',
    code: 'FIT-TEE',
    name: 'Tê đều, Tê giảm, Rắc-co & Mặt bích cổ lồng uPVC/HDPE/Inox (D25–D140)',
    spec: 'Tê phân dòng RAS/WAS, Tê nhánh bypass, Tê châm PAC, rắc-co bảo trì & mặt bích',
    material: 'uPVC / HDPE / Inox 304',
    unit: 'Cái',
    quantity: 62,
    note: 'Bao gồm bu-lông đai ốc Inox 304 và gioăng cao su EPDM đồng bộ',
    entityId: 'PIPE_T04_T05',
  },
  {
    stt: 38,
    category: 'fittings',
    code: 'SUP-CLAMP',
    name: 'Bộ cùm treo / kẹp ống Inox 304 lót cao su EPDM + Ty ren M10 & bát trần',
    spec: '48 bộ treo trần cụm bể + 36 bộ kẹp tường/giá đỡ nhà ĐH (lắp quay vào trong dễ bảo trì)',
    material: 'Inox 304 + Lót cao su EPDM',
    unit: 'Bộ',
    quantity: 84,
    note: 'Loại bỏ hoàn toàn lỗi ống đi xuyên khung đỡ; chống rung & chống ăn mòn điện hóa',
    entityId: 'TRENCH',
  },
  {
    stt: 39,
    category: 'fittings',
    code: 'SUP-RACK',
    name: 'Hệ khung giá đỡ ống 4 tầng hóa chất, giá ống khí & lồng lưới chắn MBBR 8×8 mm',
    spec: 'Thép hộp Inox 304 40×40×2 mm + 02 lồng lưới Inox 8×8 mm bảo vệ bơm T02/T04',
    material: 'Inox 304',
    unit: 'Hệ',
    quantity: 1,
    note: 'Bao gồm toàn bộ thanh trượt bơm chìm, hộp kéo dây IP68 và vật tư phụ hoàn thiện',
    entityId: 'ChT',
  },
  {
    stt: 40,
    category: 'fittings',
    code: 'ACC-CABLE',
    name: 'Hộp đấu nối kín nước IP68, đầu siết cáp (Cable Gland PG13.5/PG16) & đầu cosse/ống lồng số',
    spec: '08 hộp nối IP68 trên thành bể, 48 đầu siết PG kín nước, 120 đầu cosse đồng & ống co nhiệt',
    material: 'Nhựa ABS IP68 / Đồng mạ thiếc',
    unit: 'Bộ',
    quantity: 1,
    note: 'Đấu nối chuyển tiếp cáp bơm chìm & phao LS ra tuyến cáp mương KT; đánh số khớp cầu đấu X1–X3',
    entityId: 'EP',
  },

  // =========================================================================
  // PHẦN IV: CÁP ĐIỆN ĐỘNG LỰC 3P/1P, CÁP ĐIỀU KHIỂN PLC, TÍN HIỆU & TIẾP ĐỊA
  // =========================================================================
  {
    stt: 41,
    category: 'cables',
    code: 'C-CXV-16',
    name: 'Cáp điện nguồn tổng 3 pha Cu/XLPE/PVC 4×16 mm² (3P+N)',
    spec: '0,6/1 kV, cấp nguồn từ tủ phân phối chính MSB TTTM đến MCCB tổng 3P-63A tủ EP',
    material: 'Đồng / XLPE / PVC',
    unit: 'm',
    quantity: 35,
    note: 'Đã gồm 10% dự phòng uốn vòng & ép đầu cosse đồng 16 mm² đấu tủ EP',
    entityId: 'EP',
  },
  {
    stt: 42,
    category: 'cables',
    code: 'C-PE-10',
    name: 'Cáp đồng tiếp địa an toàn Cu/PVC 1×10 mm² (vàng-xanh)',
    spec: '0,6/1 kV, nối thanh cái PE & chống sét SPD 40kA tủ EP tới hệ tiếp địa (R ≤ 4 Ω) và vỏ máy',
    material: 'Đồng / PVC (Vàng-Xanh)',
    unit: 'm',
    quantity: 45,
    note: 'Đẳng thế an toàn cho tủ EP, động cơ bơm cạn FP07A, máy thổi khí AB04 & quạt mùi QH',
    entityId: 'EP',
  },
  {
    stt: 43,
    category: 'cables',
    code: 'C-CXV-4x2.5',
    name: 'Cáp động lực 3 pha Cu/XLPE/PVC (CXV) 4×2,5 mm²',
    spec: '0,6/1 kV, cấp nguồn cho 02 máy thổi khí AB04-A/B (2×2,20 kW) và quạt hút mùi QH (1,50 kW)',
    material: 'Đồng / XLPE / PVC',
    unit: 'm',
    quantity: 46,
    note: 'Tuyến AB04-A/B trong Nhà ĐH (24 m) + Quạt mùi QH trên tháp BH (18 m) + 4 m dự phòng',
    entityId: 'AB04',
  },
  {
    stt: 44,
    category: 'cables',
    code: 'C-CXV-4x1.5',
    name: 'Cáp động lực 3 pha Cu/XLPE/PVC (CXV) 4×1,5 mm²',
    spec: '0,6/1 kV, cấp nguồn 17 động cơ bơm/khuấy 3P-380V (0,20–0,90 kW) qua ống âm & mương KT',
    material: 'Đồng / XLPE / PVC',
    unit: 'm',
    quantity: 242,
    note: 'WP01A (32m), WP01B (28m), WP02 (22m), MX03 (30m), WP04 (28m), WP05 (26m), FP07A (18m), WP07B (20m), DP (16m) + 22m dự phòng',
    entityId: 'PIPE_ELECTRICAL',
  },
  {
    stt: 45,
    category: 'cables',
    code: 'C-CVV-3x1.5',
    name: 'Cáp nguồn 1 pha Cu/PVC/PVC (CVV) 3×1,5 mm² (L+N+PE)',
    spec: '300/500V, cấp nguồn 220VAC cho 04 bơm định lượng ĐL01–04, FLOWTECH R250 & chiếu sáng Nhà ĐH',
    material: 'Đồng / PVC / PVC',
    unit: 'm',
    quantity: 75,
    note: '04 bơm ĐL01–04 (32 m) + nguồn 220V bộ FLOWTECH R250 (15 m) + đèn & ổ cắm bảo trì (28 m)',
    entityId: 'ChT',
  },
  {
    stt: 46,
    category: 'cables',
    code: 'C-CTRL-4x0.75',
    name: 'Cáp điều khiển nhiều lõi Cu/PVC/PVC (CVV) 4×0,75 mm² (mạch phao 24VDC)',
    spec: '300/500V, truyền tín hiệu tiếp điểm L/H/HH từ 18 phao LS-01..07B & bồn hóa chất về cầu đấu X2',
    material: 'Đồng mềm / PVC',
    unit: 'm',
    quantity: 130,
    note: 'Cụm bể T01-A/B (32 m) + T02/T06/T07A/T07B (48 m) + 04 bồn ChT (32 m) + 18 m dự phòng',
    entityId: 'EP',
  },
  {
    stt: 47,
    category: 'cables',
    code: 'C-SIG-2x0.75',
    name: 'Cáp tín hiệu chống nhiễu LiYCY 2×0,75 mm² & Cáp mạng Cat6A STP (HMI ↔ PLC)',
    spec: 'Bus RS485 FLOWTECH R250 (ID 1) & Công tơ điện EM-3P (ID 2) về CB 1241 + dự phòng 4–20 mA (30 m) & Cat6A STP (2 m)',
    material: 'Đồng mạ thiếc / Giáp đồng chống nhiễu',
    unit: 'm',
    quantity: 35,
    note: 'Tuyến RS485 FLOWTECH R250 + EM-3P → CB 1241 PLC (dự phòng AI0 IW64), COM1 HMI dự phòng & LAN Cat6A PLC ↔ HMI',
    entityId: 'FLOWTECH',
  },
  {
    stt: 48,
    category: 'cables',
    code: 'C-PANEL-1.0',
    name: 'Dây điều khiển mềm nội bộ tủ điện Cu/PVC (CV) 1×1,0 mm² (đủ màu + ống lồng số)',
    spec: '450/750V, đấu nối mạch 220VAC (đỏ/đen), mạch 24VDC PLC & nguồn Kaman KIH-G070-W (xanh/trắng)',
    material: 'Đồng mềm nhiều sợi / PVC',
    unit: 'm',
    quantity: 120,
    note: 'Đấu nối cầu đấu X1–X3, công tắc MAN-0-AUTO, PFR, PLC S7-1200 (CPU 1214C + SM1223) & KIH-G070-W',
    entityId: 'EP',
  },
];

// =========================================================================
// THUYẾT MINH TÍNH TOÁN CÔNG NGHỆ (CHUYÊN GIA CÔNG NGHỆ MÔI TRƯỜNG)
// =========================================================================

export interface CalculationCheckItem {
  label: string;
  formula: string;
  substitution: string;
  result: string;
  criterion: string;
  status: 'pass' | 'safe';
}

export interface UnitProcessCalculation {
  id: string;
  stageNum: string;
  title: string;
  entityId: string;
  roleSummary: string;
  checks: CalculationCheckItem[];
  expertNote: string;
}

export interface BypassCalibrationSpec {
  pumpCode: string;
  tankName: string;
  powerKw: string;
  starterType: string;
  ratedPumpQ: string;
  targetDesignQ: string;
  bypassPipe: string;
  instrumentCheck: string;
  tcProcedure: string;
  entityId: string;
}

const totalTankVol = TANKS.reduce((acc, t) => acc + t.volumeM3, 0);

export const PROCESS_EXECUTIVE_METRICS = {
  qNominalM3Day: 48.0,
  qPeakM3Day: 52.8,
  qHourlyDesign: 2.2,
  qOpenHoursAvg: 3.41,
  totalUsefulVolumeM3: Number(totalTankVol.toFixed(2)),
  totalHydraulicRetentionH: Number((totalTankVol / 2.2).toFixed(1)),
  bodLoadKgDay: Number(((52.8 * 200) / 1000).toFixed(2)), // 10.56 kg BOD5/ngày
  codLoadKgDay: Number(((52.8 * 600) / 1000).toFixed(2)), // 31.68 kg COD/ngày
  nh4LoadKgDay: Number(((52.8 * 50) / 1000).toFixed(2)), // 2.64 kg NH4-N/ngày
  tnLoadKgDay: Number(((52.8 * 70) / 1000).toFixed(2)), // 3.70 kg T-N/ngày
  tpLoadKgDay: Number(((52.8 * 15) / 1000).toFixed(2)), // 0.79 kg T-P/ngày
  totalAirM3H: 112.72,
  totalPowerKwhDay: PROJECT_INFO.totalPowerKwh,
  totalChemVndDay: PROJECT_INFO.totalChemVnd,
};

export const UNIT_PROCESS_CALCULATIONS: UnitProcessCalculation[] = [
  {
    id: 'calc-basis',
    stageNum: '01',
    title: 'Cơ sở thiết kế, Chế độ lưu lượng & Phân rã Tải lượng đầu vào',
    entityId: 'PROJECT_INLET',
    roleSummary:
      'Nước thải sinh hoạt TTTM phát sinh tập trung trong 15,5 giờ mở cửa (07:00–22:30) nhưng cụm sinh học yêu cầu lưu lượng đều 24/24h. Thuyết minh làm rõ ranh giới tải thiết kế trung bình ngày (NH4 = 50 mg/L) với đỉnh ngắn hạn giờ cao điểm (100 mg/L trong 2–3 giờ) và cơ chế thu hồi độ kiềm tự nhiên.',
    checks: [
      {
        label: 'Lưu lượng thiết kế đỉnh (dự phòng +10%)',
        formula: 'Q_peak = 1,10 × Q_danh_nghĩa',
        substitution: '1,10 × 48,0 m³/ngày (tập trung 15,5 h → Q_mở_cửa = 3,41 m³/h)',
        result: '52,80 m³/ngày.đêm',
        criterion: 'Q_xl = 2,20 m³/h (24/24h)',
        status: 'pass',
      },
      {
        label: 'Tải lượng BOD5, COD & Dầu mỡ (FOG) thiết kế',
        formula: 'L = Q_peak × C_in / 1000',
        substitution: '52,8 × (200 BOD · 600 COD · 20 FOG) / 1000',
        result: '10,56 kg BOD · 31,68 kg COD · 1,06 kg FOG/ng',
        criterion: 'Yêu cầu bể tách mỡ tại nguồn khu sơ chế tươi sống',
        status: 'safe',
      },
      {
        label: 'Tải Amoni trung bình ngày vs. Đỉnh giờ cao điểm',
        formula: 'L_N_tb = Q_peak × 50 · L_TN = Q_peak × 70',
        substitution: 'NH4 trung bình 50 mg/L (đỉnh 100 mg/L chỉ xuất hiện 2–3 h, được T02 cắt phẳng)',
        result: '2,64 kg NH4-N/ng · 3,70 kg T-N/ng',
        criterion: 'Cột A: NH4 ≤ 6 · T-N ≤ 25 mg/L',
        status: 'pass',
      },
      {
        label: 'Thu hồi độ kiềm tự nhiên từ quá trình Amôn hóa',
        formula: 'ΔAlk_ammon = 3,57 × (T-N − NH4_in)',
        substitution: '3,57 × (70 − 50 mg N hữu cơ/urê thủy phân tại T01–T02)',
        result: '+55 đến +65 mg CaCO3/L (bổ sung nội sinh)',
        criterion: 'Cùng Alk nền Quảng Ngãi (140–180) + khử Nitrat giữ pH ≥ 7,0',
        status: 'safe',
      },
    ],
    expertNote:
      'Cơ sở thiết kế & vận hành thực tế: Giá trị NH4-N = 100 mg/L trong đề bài là đỉnh tức thời (Peak Hour) 2–3 giờ vào buổi trưa/tối cuối tuần, KHÔNG phải tải trung bình kéo dài 24/24h. Nhờ thời gian lưu điều hòa thực tế tại T02 đạt 12,4 giờ (theo Q_xl = 2,20 m³/h), xung đỉnh Amoni được pha loãng và san phẳng về quanh 55–60 mg/L trước khi sang cụm sinh học. Đồng thời quá trình Amôn hóa ~20 mg/L Nitơ hữu cơ/urê giải phóng thêm 55–65 mg CaCO3/L độ kiềm tự nhiên.',
  },
  {
    id: 'calc-t01',
    stageNum: '02',
    title: 'Cụm Kỵ khí sơ cấp, Lắng thô & Tiền xử lý Dầu mỡ (T01-A + T01-B)',
    entityId: 'T01-A',
    roleSummary:
      'Tách rác thô qua giỏ SC01 (khe 8 mm), tách váng mỡ nổi và lắng sơ bộ TSS kết hợp thủy phân chất hữu cơ khó phân hủy thành axit béo bay hơi (VFA) làm cơ chất dễ tiêu hóa cho bể Thiếu khí T03 và quá trình EBPR.',
    checks: [
      {
        label: 'Tổng thể tích hữu ích cụm T01 (WL = 1,70 m)',
        formula: 'V_T01 = 2 × (L × B × H_wl)',
        substitution: '2 × (1,80 × 2,00 × 1,70)',
        result: '12,24 m³ (6,12 m³/ngăn)',
        criterion: 'Đáy phễu T01-A cốt -3,750 m, vách hướng dòng giữ váng',
        status: 'pass',
      },
      {
        label: 'Thời gian lưu thủy lực (theo giờ mở cửa)',
        formula: 'HRT_T01 = V_T01 / Q_mở_cửa',
        substitution: '12,24 / 3,406 m³/h',
        result: '3,60 giờ (1,80 h/ngăn)',
        criterion: 'Tiêu chuẩn lắng sơ cấp & thủy phân: 1,5–4,0 giờ',
        status: 'safe',
      },
      {
        label: 'Hiệu suất khử sơ bộ COD / BOD5 / TSS / VFA hóa',
        formula: 'η = (C_in − C_out) / C_in',
        substitution: 'COD: 600→408 · BOD: 200→136 (tạo VFA) · TSS: 150→48 mg/L',
        result: 'Khử 32% COD/BOD · 68% TSS · Giảm 30–35% FOG',
        criterion: 'Nâng tỷ lệ rBOD/COD vào cụm A²/O, giảm tải bùn T02',
        status: 'pass',
      },
    ],
    expertNote:
      'Bơm chìm WP01B-A/B khởi động trực tiếp DOL kết hợp nhánh bypass DN34 cắm ngược đáy ngăn T01-B vừa khống chế lưu lượng đẩy qua đồng hồ FLOWTECH R250 về đúng 3,41 m³/h khi T&C, vừa tạo dòng sục đảo chống đóng bánh cặn. Đối với khu vực siêu thị có sơ chế thịt, cá, hải sản, BẮT BUỘC lắp đặt và vớt mỡ định kỳ tại bể tách mỡ cục bộ đầu nguồn (căn bếp/quầy tươi sống) để đảm bảo FOG vào T01 ≤ 20–30 mg/L.',
  },
  {
    id: 'calc-t02',
    stageNum: '03',
    title: 'Bể Điều hòa lưu lượng tích hợp MBBR — Chế độ Tiết lưu Khí bảo toàn Carbon (T02)',
    entityId: 'T02',
    roleSummary:
      'Cắt đỉnh lưu lượng 15,5 giờ hoạt động TTTM, duy trì lưu lượng cấp đều 2,20 m³/h suốt 24/24h, vận hành chế độ tiết lưu khí thường xuyên (20–28 m³/h, DO ≤ 1,0 mg/L) để KHÔNG đốt cháy nguồn Carbon BOD5 trước khi sang bể Anoxic T03.',
    checks: [
      {
        label: 'Thể tích hữu ích, Mực phao thấp & Dự phòng tràn',
        formula: 'V_tích_lũy = (Q_mở_cửa − Q_xl) × 15,5 h · V_chết = A_T02 × 0,45 m',
        substitution: 'V_tích_lũy = 18,70 m³ · V_chết LS-02(L) = 4,14 m³ → Tổng 22,84 vs 27,26 m³',
        result: 'V = 27,26 m³ · Dự phòng tràn thực +19,3%',
        criterion: 'An toàn tuyệt đối trong suốt 15,5 h mở cửa',
        status: 'safe',
      },
      {
        label: 'Thời gian lưu điều hòa (giờ mở cửa / 24h)',
        formula: 'HRT_open = V_T02 / 3,41 · HRT_24h = V_T02 / 2,20',
        substitution: '27,26 / 3,406 = 7,99 h · 27,26 / 2,20 = 12,39 h',
        result: '7,99 h (giờ mở cửa) · 12,39 h (pha loãng đỉnh NH4)',
        criterion: 'Cắt phẳng xung đỉnh Amoni 100 mg/L xuống ~55–60 mg/L',
        status: 'pass',
      },
      {
        label: 'Lưu lượng khí T02: Định cỡ tối đa vs. Tiết lưu T&C',
        formula: 'Q_khí_max = 45,44 m³/h (10 đĩa) → Tiết lưu T&C = 20–28 m³/h',
        substitution: 'q_air vận hành = 0,75–1,03 m³/m³.h (DO duy trì 0,5–1,0 mg/L)',
        result: 'Bảo toàn >90% rBOD5 cho T03 · Giữ 4,0 m³ MBBR hoạt động',
        criterion: 'Chống lắng cặn & tránh đốt mất nguồn Carbon khử Nitrat',
        status: 'safe',
      },
    ],
    expertNote:
      'Chế độ thiết kế & vận hành thực tế T02: Lưu lượng 45,44 m³/h khí tại T02 là lưu lượng định cỡ tối đa của 10 đĩa EPDM để sục rửa đảo bùn khi cần. Ở chế độ vận hành bình thường sau T&C, van bướm nhánh khí T02 được khóa tiết lưu về 20–28 m³/h (DO ≤ 1,0 mg/L) vừa đủ khuấy chống lắng, vừa bảo toàn >90% BOD5 (tỷ lệ BOD/NO3-N vào T03 đạt ≥ 4,5) mà không lãng phí mật rỉ đường. Phao cạn LS-02(L) cài đặt cốt +0,45 m đảm bảo chìm hoàn toàn họng hút bơm WP02-A/B và vẫn còn ~19% dung tích dự phòng chống tràn.',
  },
  {
    id: 'calc-t03',
    stageNum: '04',
    title: 'Bể Sinh học Thiếu khí Anoxic — Khử Nitrat & Tối ưu Tuần hoàn WP04 (T03)',
    entityId: 'T03',
    roleSummary:
      'Khử Nitrat (NO3- → N2) kết hợp cơ chế khử Nitrat nội sinh trong dung tích lớn 26,81 m³, nâng lưu lượng tuần hoàn nội WP04 qua van bypass DN34 lên 3,5–4,2 m³/h (R_tổng = 3,0–3,27) và tự chảy tràn không cần bơm sang T04.',
    checks: [
      {
        label: 'Thời gian lưu hỗn hợp (bao gồm IR + RAS)',
        formula: 'HRT_hh = V_T03 / (Q_xl + Q_IR + Q_RAS)',
        substitution: '26,81 / (2,20 + 3,80 + 3,00) = 26,81 / 9,00 m³/h',
        result: '2,98 giờ (hỗn hợp) · 12,19 h (theo Q_xl)',
        criterion: 'Tiêu chuẩn Anoxic sâu + khử Nitrat nội sinh ≥ 2,0–3,0 h',
        status: 'safe',
      },
      {
        label: 'Tỷ số tuần hoàn nâng chỉnh T&C (WP04 Bypass DN34)',
        formula: 'η_DN = (R_IR + R_RAS) / (1 + R_IR + R_RAS) + η_SND',
        substitution: 'WP04 (4,5 m³/h định mức) chỉnh về 3,8 m³/h + RAS 3,0 m³/h → R = 3,09',
        result: 'η_DN_T03 = 75,6% (+ SND T04 12–18% → T-N ra 12–18 mg/L)',
        criterion: 'Đạt sâu QCVN Cột A: T-N ≤ 25 mg/L',
        status: 'pass',
      },
      {
        label: 'Cân bằng Carbon: Nội sinh + BOD5 bảo toàn + Mật rỉ',
        formula: 'C_khả_dụng = rBOD_T02 (tiết lưu) + C_nội_sinh (26,81 m³) + ChT01',
        substitution: 'Tải bùn MLSS 3.500–4.000 mg/L + Mật rỉ linh hoạt 1,6–6,0 kg/ng (bơm 10 L/h)',
        result: 'Tỷ lệ BOD/NO3-N ≥ 4,5 · DO < 0,3 mg/L (khuấy MX03)',
        criterion: 'Khử triệt để Nitrat, thu hồi 3,57 mg CaCO3/mg NO3-N',
        status: 'pass',
      },
    ],
    expertNote:
      'Phương án vận hành & cân chỉnh lưu lượng T03: Do bơm nội tuần hoàn WP04-A/B đã đầu tư sẵn công suất 4,5 m³/h (0,75 kW), khi T&C chỉ cần khép nhẹ van bypass DN34 để nâng lưu lượng tuần hoàn nội từ 3,0 lên 3,5–4,2 m³/h (R_tổng tăng từ 2,73 lên 3,0–3,27) mà KHÔNG phát sinh thêm chi phí thiết bị. Đồng thời dung tích lớn 26,81 m³ (HRT theo Q_xl tới 12,2 giờ) kích hoạt quá trình khử Nitrat nội sinh giúp giảm đáng kể nhu cầu mật rỉ đường so với bể Anoxic nhỏ truyền thống.',
  },
  {
    id: 'calc-t04',
    stageNum: '05',
    title: 'Bể Sinh học Hiếu khí Lai IFAS / MBBR — Nitrat hóa & SND Đồng thời (T04)',
    entityId: 'T04',
    roleSummary:
      'Vận hành theo cơ chế lai IFAS (bùn hoạt tính lơ lửng MLSS 3.500–4.200 mg/L kết hợp màng sinh học cố định trên 5,8 m³ MBBR — dự phòng nâng lên 7,6 m³ = 55% không đập bể), tạo vùng vi hiếu khí/thiếu khí trong lớp màng để khử Nitơ đồng thời (SND 12–18%).',
    checks: [
      {
        label: 'Diện tích màng MBBR & Khả năng mở rộng không đập bể',
        formula: 'A_bio = V_MBBR × SSA (500 m²/m³) · Dự phòng tối đa 55% V_T04',
        substitution: 'Hiện hữu: 5,80 m³ (41,67% = 2.900 m²) · Dự phòng nâng lên 7,60 m³ (55% = 3.800 m²)',
        result: 'SALR = 1,1–2,2 g BOD/m².ng · Dự phòng +31% bề mặt',
        criterion: 'Ngưỡng Nitrat hóa sâu MBBR < 4–5 g BOD/m².ng',
        status: 'safe',
      },
      {
        label: 'Tải trọng Nitrat hóa bề mặt & Cộng hưởng IFAS/SND',
        formula: 'SNLR_hiệu_dụng = L_NH4_hòa_tan / (A_bio_MBBR + quy đổi MLSS)',
        substitution: '52,8 × (50 − 3,0) / 2.900 = 0,86 g N/m².ng (cộng thêm sinh khối lơ lửng IFAS)',
        result: 'SNLR = 0,75–0,94 g NH4-N/m².ng · SND khử thêm 12–18% NO3',
        criterion: 'Chuẩn WEF MOP 35: 0,6–1,2 g N/m².ng (25–30°C)',
        status: 'pass',
      },
      {
        label: 'Nhu cầu Oxy (AOR → SOR) & Công suất Máy thổi khí AB04',
        formula: 'AOR = 1,2·ΔBOD + 4,57·ΔNH4 − 2,86·ΔNO3_khử',
        substitution: 'Q_khí cần thiết kế ~75 m³/h so với AB04 = 112,72 m³/h (ưu tiên phân bổ cho T04)',
        result: 'AB04 chạy ~67% tải thiết kế (dư +33% khi T02 tiết lưu)',
        criterion: 'Cường độ khuấy đảo MBBR > 6 m³/m².h (đạt 9,6 m³/m².h)',
        status: 'pass',
      },
      {
        label: 'Cân bằng Độ kiềm tổng hợp (Amôn hóa + DN + Na2CO3)',
        formula: 'Alk_ra = Alk_nền + ΔAlk_ammon + 3,57·ΔNO3 − 7,14·ΔNH4 + Alk_Soda',
        substitution: 'Alk nền 140–180 + Amôn hóa ~60 + DN ~125 − Nitrat hóa 335 + Soda (linh hoạt 0,8–8 kg/ng)',
        result: 'Alk dư T04 ≥ 70–85 mg CaCO3/L · pH ổn định 7,1–7,5',
        criterion: 'Bơm ĐL-03 (10 L/h) dư công suất châm tới 24 kg Na2CO3/ng',
        status: 'safe',
      },
    ],
    expertNote:
      'Cơ chế sinh học lai IFAS & dự trù mở rộng T04: T04 là bể lai IFAS/MBBR (có hoàn lưu bùn RAS 3,0 m³/h) chứ không phải MBBR thuần, nên tổng sinh khối Nitrat hóa bao gồm cả màng bám 2.900 m² lẫn bùn hoạt tính lơ lửng (MLSS ~3.800 mg/L), đồng thời bên trong lớp màng biofilm dày xảy ra quá trình Nitrat hóa – Khử Nitrat đồng thời (SND) loại bỏ thêm 12–18% Nitơ tổng. Ngoài ra, tỷ lệ lấp đầy MBBR hiện tại mới ở 41,67% (5,8 m³), còn dư địa vật lý bổ sung tới +1,8 m³ (lên 7,6 m³ = 55%) ngay trong lòng bể T04 mà không cần sửa kết cấu BTCT nếu tải Amoni/COD siêu thị tăng cao về sau.',
  },
  {
    id: 'calc-t05',
    stageNum: '06',
    title: 'Bể Lắng đứng T05, Khử Phốt pho Sinh học EBPR + Keo tụ PAC 30% & Máng chữ V',
    entityId: 'T05',
    roleSummary:
      'Kết hợp cơ chế khử Phốt pho sinh học tăng cường (A²/O EBPR qua vùng kỵ khí T01–T03 tích tụ PAOs) với điểm châm tinh chỉnh PAC 30% tại ống tràn D114 và tách bông cặn AlPO4 tinh qua bể lắng T05 + lọc áp lực FT07.',
    checks: [
      {
        label: 'Tải trọng bề mặt thủy lực (HLR) & Tải bùn (SLR)',
        formula: 'HLR = Q_xl / A_lắng · SLR = (Q_xl + Q_RAS) × MLSS / A_lắng',
        substitution: 'HLR = 2,20 / 4,00 m² · SLR = (2,20 + 3,00) × 3,8 / 4,00',
        result: 'HLR = 0,55 m³/m².h · SLR = 4,94 kg/m².h',
        criterion: 'Chuẩn lắng thứ cấp: HLR ≤ 0,85 m/h · SLR ≤ 5–6 kg/m².h',
        status: 'safe',
      },
      {
        label: 'Tải trọng máng tràn răng cưa chữ V 90° (3 cạnh)',
        formula: 'WLR = Q_peak / L_máng_răng_cưa',
        substitution: '52,8 m³/ng / (1,765 + 1,610 + 1,765 = 5,14 m · 49 răng V)',
        result: '10,27 m³/m.ngày',
        criterion: 'Chuẩn máng tràn ≤ 125 m³/m.ng (an toàn gấp 12 lần)',
        status: 'safe',
      },
      {
        label: 'Khử Phốt pho phối hợp: EBPR (PAOs) + PAC 30% + Lọc FT07',
        formula: 'ΔP_tổng = ΔP_sinh_học (3,0–4,5% VSS) + ΔP_PAC (ChT04) + ΔP_lọc_cặn',
        substitution: 'T-P vào 15 → EBPR/đồng hóa khử 5,5–7,0 mg/L → PAC 30% tinh chỉnh xuống ≤ 3,0–3,5 mg/L',
        result: 'T-P đầu ra sau FT07 ≤ 3,0–3,5 mg/L',
        criterion: 'QCVN 14:2025 Cột A: T-P ≤ 4,0 mg/L (Bơm ĐL-04 10 L/h dự phòng đỉnh)',
        status: 'pass',
      },
    ],
    expertNote:
      'Cơ chế khử Phốt pho kết hợp & điều tiết PAC: Hệ thống vận hành theo chu trình Kỵ khí (T01) → Thiếu khí (T03) → Hiếu khí (T04) tạo điều kiện chọn lọc vi khuẩn tích tụ Phốt pho (PAOs, hàm lượng P trong sinh khối đạt 3,0–4,5% VSS thay vì 1,5–2% ở bể Aerotank thường), loại bỏ sinh học được 5,5–7,0 mg P/L trước khi dùng PAC. Do đó liều PAC 30% thực tế chỉ đóng vai trò đánh bóng (polishing); khi nước thải đạt đỉnh T-P = 15 mg/L, bơm ĐL-04 (10 L/h) sẵn sàng tăng hành trình cơ khí lên 3–6 kg PAC/ngày mà không phải nâng cấp thiết bị, đồng thời cột lọc FT07 giữ lại hoàn toàn bông kết tủa AlPO4 mịn.',
  },
  {
    id: 'calc-t06-t07',
    stageNum: '07',
    title: 'Phân hủy bùn (T06), Lọc áp lực FT07 (FRP 2472 + GAC), Khử trùng (T07B) & Mùi (BH)',
    entityId: 'FT07',
    roleSummary:
      'Chốt rõ quy cách cột lọc áp lực Composite D600×H1800 mm (FRP 2472) chứa cát thạch anh + than hoạt tính gáo dừa GAC, minh bạch chu kỳ hút bùn T06 theo 2 chế độ tải (trung bình vs. đầy tải 100%) và bảo đảm khử trùng Clo vượt chuẩn.',
    checks: [
      {
        label: 'Bể chứa & phân hủy bùn hiếu khí T06 (2 chế độ tải)',
        formula: 'T_lưu = V_T06 / Q_bùn_nén_98% (có xả nước trong supernatant về T02)',
        substitution: 'V_T06 = 11,60 m³ · Tải thực 75–80%: ~0,20 m³/ng · Tải đỉnh 100% + PAC: ~0,31 m³/ng',
        result: '45–60 ngày (tải thường) · 30–40 ngày (đầy tải 52,8 m³)',
        criterion: 'Sục khí 11,60 m³/h ổn định bùn, xả nước trong tăng cô đặc',
        status: 'pass',
      },
      {
        label: 'Quy cách khóa cứng cột lọc FT07-A/B (Composite FRP 2472)',
        formula: 'v_lọc = Q_bơm_lọc / (N × π × D² / 4) với D = 600 mm (A = 0,283 m²/cột)',
        substitution: 'Q = 3,0 m³/h · Chạy 1 cột (dự phòng): 10,6 m/h · Chạy song song 2 cột: 5,3 m/h',
        result: 'D600×H1800 mm (FRP 2472) · Cát thạch anh + Than GAC',
        criterion: 'TSS ra < 4–5 mg/L · Hấp phụ COD khó phân hủy & bông AlPO4',
        status: 'safe',
      },
      {
        label: 'Thời gian tiếp xúc khử trùng Chlorine tại T07B',
        formula: 'HRT_T07B = V_T07B / Q_xl',
        substitution: '5,84 m³ / 2,20 m³/h · Chlorine 70% = 0,528–0,62 kg/ng (Clo dư 0,3–0,5 mg/L)',
        result: '2,65 giờ (159 phút) · Coliform < 1.000 MPN/100mL',
        criterion: 'Tiêu chuẩn tiếp xúc Clo ≥ 30 phút · Cột A ≤ 3.000 MPN',
        status: 'safe',
      },
      {
        label: 'Hệ thống thu gom & hấp thụ khí mùi BH / QH',
        formula: 'Thu âm áp 100% không gian trống 9 ngăn bể → Tháp BH D500×2100',
        substitution: 'Quạt ly tâm QH 1,5 kW (DOL) + Bơm tuần hoàn DP 0,2 kW dung dịch NaOCl',
        result: 'H2S & NH3 đầu ra đạt QCVN 05:2023/BTNMT',
        criterion: 'Không phát tán mùi ra khu vực TTTM',
        status: 'pass',
      },
    ],
    expertNote:
      'Thông số khóa thiết kế FT07 & dự trù hút bùn T06: Hồ sơ chốt quy cách cột lọc áp lực FT07-A/B là Composite FRP 2472 (D600 × H1800 mm, áp suất thiết kế 10 bar) chứa lớp cát thạch anh phân tầng kết hợp than hoạt tính gáo dừa GAC nhằm đảm bảo vận tốc lọc chuẩn 5,3–10,6 m/h và khử triệt để TSS, COD trơ, màu và cặn Phốt pho mịn. Chu kỳ hút bùn bể T06 dự trù thực tế: 45–60 ngày ở tải khai thác thường 75–80% có xả nước trong (supernatant), và 30–40 ngày nếu chạy liên tục 100% công suất đỉnh 52,8 m³/ngày có châm PAC cao.',
  },
  {
    id: 'calc-addendum-1211b',
    stageNum: '08',
    title: 'Dự trù Vận hành Thực tế: Khung Hóa chất 2 Cấp & Phương án Ứng phó Tải Siêu thị Tươi sống',
    entityId: 'ChT',
    roleSummary:
      'Thống nhất khung dự toán chi phí hóa chất vận hành 2 cấp (Cấp 1: Trung bình ngày thường theo Bảng 5.3 vs. Cấp 2: Dự phòng tải đỉnh/sơ chế tươi sống trong năng lực sẵn có của 04 bơm ĐL-01..04) và phương án nâng tải không đập bể khi COD siêu thị đạt 650–850 mg/L.',
    checks: [
      {
        label: 'Khung hóa chất Cấp 1 (Khai thác thường — Bảng 5.3)',
        formula: 'OPEX_C1 = Mật rỉ 1,58 + Soda 0,79 + PAC 1,32 + Clo 0,53 kg/ng',
        substitution: 'Áp dụng khi nước thải TTTM thực tế: COD 350–500 · NH4 30–45 · T-P 7–10 mg/L',
        result: '65.472 VNĐ/ngày (~1.240 đ/m³)',
        criterion: 'Phù hợp thực tế 75–85% số ngày vận hành TTTM',
        status: 'pass',
      },
      {
        label: 'Khung hóa chất Cấp 2 (Dự phòng tải đỉnh thiết kế / cuối tuần)',
        formula: 'Năng lực tối đa 04 bơm ĐL-01..04 (10 L/h × 24h × C_pha 10–15%)',
        substitution: 'ĐL-01 Mật rỉ tới 12 kg · ĐL-03 Soda tới 20 kg · ĐL-04 PAC tới 12 kg/ng (chỉnh núm cơ)',
        result: 'Dự phòng OPEX đỉnh: 185.000–245.000 đ/ngày (~3.500–4.600 đ/m³)',
        criterion: '0% chi phí đầu tư thêm thiết bị — chỉnh cơ 0–100% Stroke',
        status: 'safe',
      },
      {
        label: 'Ngưỡng chịu tải thực tế Siêu thị có sơ chế thịt, cá, hải sản',
        formula: 'Mô phỏng ứng suất COD 600 → 650 → 700 → 750 → 800 → 850 mg/L (FOG 35–75)',
        substitution: 'Hiện hữu (5,8 m³ MBBR): Đạt tới COD 650–700 · Quá tải AB04/NH4 từ COD ≥ 750 mg/L',
        result: 'Nâng cấp không đập bể (7,6 m³ MBBR 55% + Tách mỡ tinh): Đạt tới COD 750–800',
        criterion: 'Nếu COD ≥ 850 kéo dài: Cần thêm DAF đầu nguồn & nâng AB04 lên 3,0–3,7 kW',
        status: 'safe',
      },
    ],
    expertNote:
      'Tổng hợp phương án thiết kế & dự trù vận hành thực tế: Toàn bộ phần xây dựng 9 ngăn bể BTCT (11,4 × 4,6 × 4,0 m), hệ thống cơ điện 100% DOL + Bypass DN34, 04 bơm định lượng ĐL-01..04 (10 L/h) và cụm lọc FT07 (FRP 2472) ĐẠT ĐẦY ĐỦ NĂNG LỰC xử lý QCVN 14:2025 Cột A cho nước thải thiết kế 52,8 m³/ngày (COD 600, NH4 50, T-N 70, T-P 15 mg/L). Trong trường hợp siêu thị triển khai khu sơ chế thịt/cá/hải sản làm COD thực tế tăng lên 750–850 mg/L kèm dầu mỡ 55–75 mg/L, Chủ đầu tư cần lắp bể tách mỡ tinh/DAF cục bộ tại khu sơ chế và tận dụng ngay không gian dự phòng +1,8 m³ giá thể MBBR trong bể T04 (nâng từ 41,67% lên 55%) để bảo đảm chuẩn A bền vững.',
  },
];

export const BYPASS_CALIBRATION_SPECS: BypassCalibrationSpec[] = [
  {
    pumpCode: 'WP01B-A/B',
    tankName: 'Ngăn Kỵ khí 2 (T01-B → T02)',
    powerKw: '0,40 kW',
    starterType: 'DOL (50Hz)',
    ratedPumpQ: '4,0 – 4,5 m³/h',
    targetDesignQ: '3,41 m³/h',
    bypassPipe: 'PVC DN32 (D34) + Van tiết lưu BV-01B',
    instrumentCheck: 'Đồng hồ điện từ FLOWTECH R250',
    tcProcedure:
      'Chạy bơm ở 50Hz cố định, mở dần van bypass BV-01B hồi đáy T01-B cho đến khi FLOWTECH R250 ổn định 3,41 m³/h, sau đó khóa chốt vị trí tay van.',
    entityId: 'PIPE_WP01B_BYPASS',
  },
  {
    pumpCode: 'WP02-A/B',
    tankName: 'Bể Điều hòa MBBR (T02 → T03)',
    powerKw: '0,40 kW',
    starterType: 'DOL (50Hz)',
    ratedPumpQ: '3,5 – 4,0 m³/h',
    targetDesignQ: '2,20 m³/h',
    bypassPipe: 'PVC DN32 (D34) + Van tiết lưu BV-02',
    instrumentCheck: 'Áp kế PI-02 & Kiểm chứng dâng mực T03',
    tcProcedure:
      'Mở nhánh bypass hồi ngược bể T02 ~35–45% để triệt tiêu phần lưu lượng dư (1,3–1,8 m³/h), khống chế lưu lượng sang T03 đúng 2,20 m³/h liên tục 24/24h; cài phao cạn LS-02(L) tại cốt +0,45 m.',
    entityId: 'PIPE_WP02',
  },
  {
    pumpCode: 'WP04-A/B',
    tankName: 'Nội tuần hoàn Nitrate (T04 → T03)',
    powerKw: '0,75 kW',
    starterType: 'DOL (50Hz)',
    ratedPumpQ: '4,5 – 5,0 m³/h',
    targetDesignQ: '3,50 – 4,00 m³/h (R = 3,0–3,2)',
    bypassPipe: 'PVC DN32 (D34) + Van tiết lưu BV-04',
    instrumentCheck: 'Áp kế PI-04 & Đo lưu lượng thể tích T&C',
    tcProcedure:
      'Khép nhẹ van bypass BV-04 để duy trì tuần hoàn nội 3,5–4,0 m³/h (tăng từ 3,0 m³/h cơ sở) giúp nâng tỷ số tuần hoàn tổng lên 3,0–3,2 mà vẫn giữ DO bể T03 < 0,3 mg/L.',
    entityId: 'PIPE_NITRATE',
  },
  {
    pumpCode: 'WP05-A/B',
    tankName: 'Tuần hoàn bùn RAS / Xả dư WAS (T05)',
    powerKw: '0,40 kW',
    starterType: 'DOL (50Hz)',
    ratedPumpQ: '4,0 m³/h',
    targetDesignQ: 'RAS 3,0 m³/h · WAS định kỳ',
    bypassPipe: 'PVC DN32 (D34) + Van nhánh RAS/WAS',
    instrumentCheck: 'Kiểm tra độ trong nước lắng & MLSS T04',
    tcProcedure:
      'Chỉnh tỷ lệ đóng mở giữa van tuyến RAS (về T03) và nhánh bypass hồi phễu T05 để ổn định MLSS bể hiếu khí lai IFAS T04 ở mức 3.500–4.200 mg/L.',
    entityId: 'PIPE_RAS',
  },
  {
    pumpCode: 'FP07A-A/B',
    tankName: 'Bơm ly tâm cấp lọc áp lực (T07A → FT07)',
    powerKw: '0,90 kW',
    starterType: 'DOL (50Hz)',
    ratedPumpQ: '4,0 – 4,5 m³/h',
    targetDesignQ: '3,0 – 3,5 m³/h (1,5–2,5 bar)',
    bypassPipe: 'PVC DN32 (D34) + Van tiết lưu BV-07A',
    instrumentCheck: 'Đồng hồ cơ FM07B & Áp kế P1/P2',
    tcProcedure:
      'Mở nhẹ van bypass hồi bể T07A khi lọc tinh qua 02 cột Composite FRP 2472 (D600×H1800) để giữ vận tốc lọc 5,3–10,6 m/h trên FM07B; đóng kín bypass khi rửa ngược cột lọc.',
    entityId: 'FP07A',
  },
  {
    pumpCode: 'AB04-A/B',
    tankName: 'Máy thổi khí Root Blower (T02, T04, T06)',
    powerKw: '2,20 kW',
    starterType: 'DOL (50Hz)',
    ratedPumpQ: '112,72 m³/h',
    targetDesignQ: 'T02: 20–28 (T&C) · T04: 55–72 · T06: 11,6',
    bypassPipe: 'Van xả áp an toàn PRV + Cụm van bướm nhánh',
    instrumentCheck: 'Áp kế ống góp PI-AIR & Máy đo DO cầm tay',
    tcProcedure:
      'Không đóng van chặn khí hoàn toàn khi máy chạy DOL; tiết lưu van bướm T02 về 20–28 m³/h (DO ≤ 1,0 mg/L) để bảo toàn BOD5 cho T03 và dồn khí ưu tiên cho bể hiếu khí MBBR T04 (DO = 2,5–3,5 mg/L).',
    entityId: 'AB04',
  },
  {
    pumpCode: 'ĐL-01..04',
    tankName: '04 Bơm định lượng hóa chất (ChT01–04)',
    powerKw: '4 × 0,042 kW',
    starterType: 'ON/OFF đồng bộ PLC (220V)',
    ratedPumpQ: '0 – 10 L/h (chỉnh cơ)',
    targetDesignQ: 'Cấp 1 (thường) / Cấp 2 (đỉnh)',
    bypassPipe: 'Chỉnh cơ núm hành trình (Stroke 0–100%)',
    instrumentCheck: 'Ống đong hiệu chuẩn thể tích (Calibration column)',
    tcProcedure:
      'Liên động chạy/dừng cùng bơm công nghệ tương ứng; chỉnh núm hành trình cơ khí (không biến tần) theo định mức Cấp 1 ngày thường hoặc tăng lên Cấp 2 khi có đỉnh tải siêu thị/cuối tuần.',
    entityId: 'ChT',
  },
];

// =========================================================================
// EXPORT HELPERS: EXCEL CSV (UTF-8 BOM) & PRINTABLE HTML REPORTS
// =========================================================================

function csvEscape(value: string | number): string {
  const s = String(value);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildBoqCsv(items: BoqItem[] = BOQ_ITEMS): string {
  const header = [
    'STT',
    'Nhóm hạng mục',
    'Mã hiệu',
    'Tên thiết bị / Vật tư / Phụ kiện',
    'Quy cách kỹ thuật',
    'Vật liệu',
    'Đơn vị',
    'Khối lượng',
    'Ghi chú kỹ thuật & T&C',
  ];
  const rows = items.map((item) => [
    item.stt,
    `${BOQ_CATEGORY_META[item.category].roman}. ${BOQ_CATEGORY_META[item.category].title}`,
    item.code,
    item.name,
    item.spec,
    item.material,
    item.unit,
    item.quantity,
    item.note,
  ]);
  const lines = [
    `BẢNG TỔNG HỢP KHỐI LƯỢNG THIẾT BỊ - ĐƯỜNG ỐNG - PHỤ KIỆN (BOQ)`,
    `Dự án: ${PROJECT_INFO.projectName} · Hạng mục: ${PROJECT_INFO.itemName} · Công suất: ${PROJECT_INFO.peakCapacity}`,
    `Ghi chú điều khiển: 100% thiết bị động cơ khởi động trực tiếp DOL (KHÔNG sử dụng biến tần); cân chỉnh lưu lượng bơm bằng đường ống Bypass khi T&C.`,
    '',
    header.map(csvEscape).join(','),
    ...rows.map((r) => r.map(csvEscape).join(',')),
  ];
  return '\uFEFF' + lines.join('\r\n');
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function escapeHtml(text: string | number): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildBoqHtml(items: BoqItem[] = BOQ_ITEMS): string {
  const categories: BoqCategory[] = ['equipment', 'piping', 'fittings', 'cables'];
  const sectionsHtml = categories
    .map((cat) => {
      const meta = BOQ_CATEGORY_META[cat];
      const catItems = items.filter((i) => i.category === cat);
      if (catItems.length === 0) return '';
      const rowsHtml = catItems
        .map(
          (i) => `
          <tr>
            <td class="num">${i.stt}</td>
            <td class="code">${escapeHtml(i.code)}</td>
            <td><strong>${escapeHtml(i.name)}</strong><div class="sub">${escapeHtml(i.spec)}</div></td>
            <td>${escapeHtml(i.material)}</td>
            <td class="center">${escapeHtml(i.unit)}</td>
            <td class="num bold">${i.quantity}</td>
            <td class="note">${escapeHtml(i.note)}</td>
          </tr>`
        )
        .join('');
      return `
        <tr class="sec-row">
          <td colspan="7">PHẦN ${meta.roman}: ${escapeHtml(meta.title)} <span class="sec-sub">(${catItems.length} hạng mục — ${escapeHtml(meta.subtitle)})</span></td>
        </tr>
        ${rowsHtml}`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<title>Bảng Khối Lượng Thiết Bị &amp; Vật Tư (BOQ) — ${escapeHtml(PROJECT_INFO.drawingCode)}</title>
<style>
  body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 24px; font-size: 12px; line-height: 1.45; }
  h1 { font-size: 18px; margin: 0 0 6px; text-transform: uppercase; letter-spacing: 0.3px; }
  .meta { color: #475569; margin-bottom: 14px; font-size: 12px; }
  .banner { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 14px; border-radius: 6px; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; vertical-align: top; }
  th { background: #0f172a; color: #fff; font-weight: 600; text-align: left; font-size: 11px; }
  .sec-row td { background: #e2e8f0; font-weight: 700; color: #0f172a; font-size: 12px; }
  .sec-sub { font-weight: 400; color: #334155; font-size: 11px; }
  .num { text-align: right; font-family: Consolas, monospace; }
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .code { font-family: Consolas, monospace; font-weight: 600; color: #0369a1; white-space: nowrap; }
  .sub { color: #475569; font-size: 11px; margin-top: 2px; }
  .note { color: #334155; font-size: 11px; }
  .sign { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 28px; text-align: center; page-break-inside: avoid; }
  .sign strong { display: block; margin-bottom: 48px; }
  @page { size: A4 landscape; margin: 10mm; }
  @media print {
    body { margin: 0; font-size: 10.5px; }
    table { table-layout: fixed; width: 100%; }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
  }
</style>
</head>
<body>
  <h1>Bảng Tổng Hợp Khối Lượng Thiết Bị, Đường Ống &amp; Phụ Kiện (BOQ)</h1>
  <div class="meta">
    <strong>Dự án:</strong> ${escapeHtml(PROJECT_INFO.projectName)} ·
    <strong>Hạng mục:</strong> ${escapeHtml(PROJECT_INFO.itemName)} ·
    <strong>Công suất:</strong> ${escapeHtml(PROJECT_INFO.peakCapacity)} ·
    <strong>Mã hồ sơ:</strong> ${escapeHtml(PROJECT_INFO.drawingCode)}
  </div>
  <div class="banner">
    <strong>Nguyên tắc kỹ thuật áp dụng:</strong> Toàn bộ cụm động cơ bơm &amp; máy thổi khí sử dụng khởi động trực tiếp <strong>DOL (không dùng biến tần)</strong>. Lưu lượng bơm được cân chỉnh và khống chế chính xác bằng <strong>tuyến ống nhánh Bypass hồi lưu gắn van tiết lưu tay có khóa chốt</strong> trong giai đoạn T&amp;C. Hệ đường ống lắp cùm Inox 304 lót EPDM &amp; ty ren tiêu chuẩn.
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:36px;text-align:right">STT</th>
        <th style="width:92px">Mã hiệu</th>
        <th>Tên thiết bị / Vật tư / Quy cách kỹ thuật</th>
        <th style="width:125px">Vật liệu</th>
        <th style="width:52px;text-align:center">ĐVT</th>
        <th style="width:66px;text-align:right">KL</th>
        <th style="width:210px">Ghi chú kỹ thuật &amp; T&amp;C</th>
      </tr>
    </thead>
    <tbody>
      ${sectionsHtml}
    </tbody>
  </table>
  <div class="sign">
    <div><strong>ĐẠI DIỆN CHỦ ĐẦU TƯ</strong><span>${escapeHtml(PROJECT_INFO.investor)}</span></div>
    <div><strong>CHUYÊN GIA CÔNG NGHỆ MÔI TRƯỜNG</strong><span>Lập thuyết minh &amp; bóc tách BOQ</span></div>
    <div><strong>NHÀ THẦU THI CÔNG MEP</strong><span>${escapeHtml(PROJECT_INFO.contractor)}</span></div>
  </div>
</body>
</html>`;
}

export function buildProcessMemoHtml(): string {
  const unitSections = UNIT_PROCESS_CALCULATIONS.map(
    (u) => `
    <section class="unit">
      <h2>${escapeHtml(u.stageNum)}. ${escapeHtml(u.title)}</h2>
      <p class="lead">${escapeHtml(u.roleSummary)}</p>
      <table style="table-layout:fixed;width:100%">
        <colgroup>
          <col style="width:21%" />
          <col style="width:20%" />
          <col style="width:23%" />
          <col style="width:16%" />
          <col style="width:20%" />
        </colgroup>
        <thead>
          <tr>
            <th>Thông số tính toán</th>
            <th>Công thức áp dụng</th>
            <th>Thay số thực tế</th>
            <th>Kết quả</th>
            <th>Tiêu chuẩn kiểm chứng</th>
          </tr>
        </thead>
        <tbody>
          ${u.checks
            .map(
              (c) => `
            <tr>
              <td><strong>${escapeHtml(c.label)}</strong></td>
              <td class="mono">${escapeHtml(c.formula)}</td>
              <td class="mono">${escapeHtml(c.substitution)}</td>
              <td class="mono bold">${escapeHtml(c.result)}</td>
              <td>${escapeHtml(c.criterion)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
      <p class="expert"><strong>Nhận định chuyên gia:</strong> ${escapeHtml(u.expertNote)}</p>
    </section>`
  ).join('');

  const bypassRows = BYPASS_CALIBRATION_SPECS.map(
    (b) => `
    <tr>
      <td class="mono bold">${escapeHtml(b.pumpCode)}</td>
      <td>${escapeHtml(b.tankName)}</td>
      <td class="mono">${escapeHtml(b.powerKw)} · ${escapeHtml(b.starterType)}</td>
      <td class="mono">${escapeHtml(b.ratedPumpQ)} → <strong>${escapeHtml(b.targetDesignQ)}</strong></td>
      <td>${escapeHtml(b.bypassPipe)}</td>
      <td>${escapeHtml(b.tcProcedure)}</td>
    </tr>`
  ).join('');

  const qcvnRows = WATER_QUALITY_TABLE.map(
    (w) => `
    <tr>
      <td><strong>${escapeHtml(w.parameter)}</strong> (${escapeHtml(w.unit)})</td>
      <td class="num">${escapeHtml(w.inlet)}</td>
      <td class="num">${escapeHtml(w.afterT01)}</td>
      <td class="num">${escapeHtml(w.afterT03)}</td>
      <td class="num">${escapeHtml(w.afterT04)}</td>
      <td class="num bold">${escapeHtml(w.afterT07B)}</td>
      <td class="num ok">${escapeHtml(w.qcvnLimit)}</td>
    </tr>`
  ).join('');

  const chemTotal = CHEMICAL_TABLE.reduce((s, c) => s + c.costPerDayVnd, 0);
  const powerTotal = POWER_TABLE.reduce((s, p) => s + p.kwhPerDay, 0);

  const stressExisting = runSupermarketStressMatrix('existing-plant');
  const stressUpgraded = runSupermarketStressMatrix('upgraded-media-grease');
  const fmtNum = (n: number, d = 1) => n.toFixed(d).replace('.', ',');
  const statusTag = (s: 'pass' | 'warning' | 'critical') =>
    s === 'pass'
      ? '<span class="ok">ĐẠT 8/8</span>'
      : s === 'warning'
        ? '<span class="warn">TIỆM CẬN</span>'
        : '<span class="crit">VƯỢT CỘT A</span>';

  const stressRowsHtml = stressExisting
    .map((row, idx) => {
      const up = stressUpgraded[idx];
      return `
      <tr>
        <td><strong>${escapeHtml(row.tier.label)}</strong><div style="font-size:10px;color:#475569">${escapeHtml(row.tier.context)}</div></td>
        <td class="mono">${row.tier.codIn} / ${row.tier.bodIn} / ${row.tier.nh4In} / ${row.tier.tnIn} / ${row.tier.fogIn}</td>
        <td class="num">${fmtNum(row.codEff, 0)}</td>
        <td class="num">${fmtNum(row.nh4Eff, 1)}</td>
        <td class="num">${fmtNum(row.tnEff, 1)}</td>
        <td class="num">${fmtNum(row.fogEff, 1)}</td>
        <td class="num">${fmtNum(row.blowerLoadPct, 0)}%</td>
        <td style="text-align:center">${statusTag(row.overallStatus)}</td>
        <td style="text-align:center">${statusTag(up.overallStatus)} <span class="mono">(${fmtNum(up.nh4Eff, 1)} NH₄ · ${fmtNum(up.blowerLoadPct, 0)}% AB04)</span></td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<title>Thuyết Minh Thiết Kế Công Nghệ &amp; Dự Trù Vận Hành Thực Tế — HTXLNT 52,8 m³/ngày (${escapeHtml(PROJECT_INFO.drawingCode)})</title>
<style>
  body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 24px; font-size: 12px; line-height: 1.5; }
  h1 { font-size: 18px; margin: 0 0 6px; text-transform: uppercase; }
  h2 { font-size: 14px; margin: 18px 0 6px; color: #0369a1; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
  .meta { color: #475569; margin-bottom: 14px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 14px 0 18px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; background: #f8fafc; }
  .kpi span { display: block; font-size: 11px; color: #475569; }
  .kpi strong { font-size: 15px; font-family: Consolas, monospace; color: #0f172a; }
  .lead { margin: 4px 0 8px; color: #334155; }
  .expert { background: #f0f9ff; border: 1px solid #bae6fd; padding: 8px 12px; border-radius: 5px; margin-top: 8px; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; vertical-align: top; }
  th { background: #0f172a; color: #fff; font-size: 11px; text-align: left; }
  .mono { font-family: Consolas, monospace; font-size: 11px; }
  .num { text-align: right; font-family: Consolas, monospace; }
  .bold { font-weight: 700; }
  .ok { color: #15803d; font-weight: 700; }
  .warn { color: #b45309; font-weight: 700; }
  .crit { color: #be123c; font-weight: 700; }
  @page { size: A4 landscape; margin: 10mm; }
  @media print {
    body { margin: 0; font-size: 11px; }
    section.unit { break-inside: avoid; }
    thead { display: table-header-group; }
  }
</style>
</head>
<body>
  <h1>Thuyết Minh Thiết Kế Công Nghệ &amp; Dự Trù Vận Hành Thực Tế — HTXLNT 52,8 m³/Ngày</h1>
  <div class="meta">
    <strong>Dự án:</strong> ${escapeHtml(PROJECT_INFO.projectName)} ·
    <strong>Địa điểm:</strong> ${escapeHtml(PROJECT_INFO.address)} ·
    <strong>Quy chuẩn đầu ra:</strong> ${escapeHtml(PROJECT_INFO.waterStandard)} ·
    <strong>Hồ sơ:</strong> Thuyết minh thiết kế công nghệ hoàn chỉnh (đã tích hợp dự trù vận hành thực tế, bypass T&amp;C &amp; mô phỏng tải siêu thị)
  </div>
  <div class="kpis">
    <div class="kpi"><span>Công suất thiết kế đỉnh</span><strong>52,8 m³/ngày (2,20 m³/h)</strong></div>
    <div class="kpi"><span>Tổng thể tích 9 ngăn bể</span><strong>${PROCESS_EXECUTIVE_METRICS.totalUsefulVolumeM3} m³</strong></div>
    <div class="kpi"><span>Điện năng vận hành (DOL)</span><strong>${powerTotal.toFixed(2)} kWh/ngày</strong></div>
    <div class="kpi"><span>Chi phí hóa chất (Cấp 1 / Cấp 2)</span><strong>${chemTotal.toLocaleString('vi-VN')} / 215.000 đ/ng</strong></div>
  </div>
  ${unitSections}
  <section class="unit">
    <h2>09. Chiến lược T&amp;C Cân chỉnh Thủy lực bằng Van Bypass (Không sử dụng Biến tần)</h2>
    <p class="lead">Toàn bộ động cơ công suất 0,20–2,20 kW vận hành khởi động trực tiếp (DOL 50Hz) giúp giảm chi phí đầu tư, đơn giản hóa bảo trì tủ điện và tăng độ bền trong môi trường ẩm. Lưu lượng thiết kế (WP04 = 3,5–4,0 m³/h và T02 tiết lưu khí 20–28 m³/h) được khống chế chính xác qua nhánh bypass hồi lưu có khóa chốt cố định sau T&amp;C:</p>
    <table style="table-layout:fixed;width:100%">
      <colgroup>
        <col style="width:11%" />
        <col style="width:15%" />
        <col style="width:12%" />
        <col style="width:14%" />
        <col style="width:18%" />
        <col style="width:30%" />
      </colgroup>
      <thead>
        <tr>
          <th>Thiết bị</th>
          <th>Vị trí</th>
          <th>Công suất / Khởi động</th>
          <th>Q định mức → Q thiết kế</th>
          <th>Cụm Bypass cân chỉnh</th>
          <th>Quy trình cân chỉnh khi T&amp;C</th>
        </tr>
      </thead>
      <tbody>${bypassRows}</tbody>
    </table>
  </section>
  <section class="unit">
    <h2>10. Bảng Kiểm Chứng Hiệu Quả Xử Lý Đạt QCVN 14:2025/BTNMT (Cột A)</h2>
    <table>
      <thead>
        <tr>
          <th>Chỉ tiêu</th>
          <th style="text-align:right">Đầu vào</th>
          <th style="text-align:right">Sau T01</th>
          <th style="text-align:right">Sau T03</th>
          <th style="text-align:right">Sau T04</th>
          <th style="text-align:right">Sau T07B</th>
          <th style="text-align:right">QCVN 14 Cột A</th>
        </tr>
      </thead>
      <tbody>${qcvnRows}</tbody>
    </table>
  </section>
  <section class="unit">
    <h2>11. Phụ Lục Mô Phỏng Chịu Tải Thực Tế Siêu Thị Có Sơ Chế Thịt, Cá, Hải Sản (COD 600 → 850 mg/L)</h2>
    <p class="lead">Kiểm chứng giới hạn chịu tải thực tế khi nước thải siêu thị tươi sống tăng tải COD, BOD₅, Amoni, Tổng Nitơ, Tổng Phốt pho và Dầu mỡ động thực vật (FOG 35–75 mg/L), đối chiếu giữa Cụm bể hiện hữu (5,8 m³ MBBR) và Phương án nâng cấp không đập bể (7,6 m³ MBBR 55% + Bể tách mỡ tinh đầu nguồn):</p>
    <table style="table-layout:fixed;width:100%">
      <colgroup>
        <col style="width:18%" />
        <col style="width:16%" />
        <col style="width:6%" />
        <col style="width:6%" />
        <col style="width:6%" />
        <col style="width:6%" />
        <col style="width:7%" />
        <col style="width:11%" />
        <col style="width:24%" />
      </colgroup>
      <thead>
        <tr>
          <th>Mức tải mô phỏng</th>
          <th>Đầu vào (COD/BOD/NH₄/TN/FOG)</th>
          <th style="text-align:right">COD ra</th>
          <th style="text-align:right">NH₄ ra</th>
          <th style="text-align:right">T-N ra</th>
          <th style="text-align:right">FOG ra</th>
          <th style="text-align:right">% AB04</th>
          <th style="text-align:center">Hiện hữu 5,8 m³</th>
          <th style="text-align:center">Nâng MBBR 55% + Tách mỡ</th>
        </tr>
      </thead>
      <tbody>${stressRowsHtml}</tbody>
    </table>
  </section>
</body>
</html>`;
}

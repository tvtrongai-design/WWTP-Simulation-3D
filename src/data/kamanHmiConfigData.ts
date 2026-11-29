export interface KamanHardwareSpecRow {
  category: string;
  parameter: string;
  specification: string;
  projectNote: string;
}

export interface KamanTerminalPinRow {
  hmiPort: string;
  pinDetail: string;
  cableSpec: string;
  targetDevice: string;
  targetTerminal: string;
  purpose: string;
}

export interface SetupStepItem {
  stepNo: string;
  software: 'TIA Portal (S7-1200)' | 'Kaman Designer 2' | 'EdgeAccess2 / M-IoT';
  title: string;
  settingPath: string;
  exactValue: string;
  criticalNote: string;
}

export interface PlcHmiTagMapRow {
  tagName: string;
  plcAddress: string;
  dataType: 'REAL' | 'WORD' | 'INT' | 'BOOL' | 'DWORD';
  access: 'R' | 'R/W';
  scaleOrBit: string;
  hmiUsage: string;
  entityId?: string;
}

export interface KamanScreenSpec {
  screenId: string;
  screenName: string;
  mainWidgets: string;
  operatorActions: string;
}

export const KAMAN_NETWORK_PARAMS = {
  hmiModel: 'Kaman KIH-G070-W (GENERAL IoT Series)',
  plcModel: 'Siemens S7-1200 CPU 1214C DC/DC/RLY + CB 1241 (RS485) + SM1223 (16DI/16DO)',
  plcIp: '192.168.0.1',
  hmiLanIp: '192.168.0.2',
  subnetMask: '255.255.255.0',
  s7Port: '502 (Modbus TCP Server - MB_SERVER)',
  rackSlot: 'Unit ID 1 · DB14 (MB_HOLD_REG · ABCD)',
  driverName: 'Modbus TCP/IP Master (Kaman ↔ S7-1200 MB_SERVER Port 502)',
  wifiMode: 'IEEE 802.11 b/g/n · DHCP / VLAN IoT TTTM (Tách dải IP LAN PLC)',
  rs485Params:
    'Modbus RTU · 9600 bps · 8N1 · CB1241 Master ↔ ID 1: FLOWTECH R250 (Lưu lượng vào) & ID 2: Công tơ điện EM-3P (kW/kWh)',
  cutoutMm: '192 × 138 mm (Mặt ngoài 204 × 150 × 37 mm · IP65 mặt trước)',
  powerSupply: '24 VDC (10,8–28 VDC) · Công suất 4,2 W · Cầu chì bảo vệ 2A',
};

export const KAMAN_HARDWARE_SPECS: KamanHardwareSpecRow[] = [
  {
    category: 'Hiển thị & Cảm ứng',
    parameter: 'Màn hình TFT LCD 7 inch',
    specification: '1024 × 600 px · 16,7 triệu màu · Độ sáng 450 cd/m² · Cảm ứng 4 dây',
    projectNote: 'Lắp âm mặt cánh tủ EP (độ cao tâm ~1,45 m), chuẩn IP65 chống bụi/ẩm nhà ĐH',
  },
  {
    category: 'Xử lý & Lưu trữ',
    parameter: 'CPU / RAM / Flash',
    specification: 'ARM Dual-Core 1 GHz · 256 MB RAM · 4 GB eMMC Flash',
    projectNote: 'Lưu lịch sử Alarm & Trend lưu lượng FLOWTECH R250 + điện năng kW/kWh ≥ 365 ngày',
  },
  {
    category: 'Nguồn cấp DC',
    parameter: 'Điện áp & Bảo vệ',
    specification: '24 VDC (dải 10,8–28 VDC) · ~4,2 W (0,18 A @ 24 VDC)',
    projectNote: 'Lấy từ nguồn PSU 24VDC/5A tủ EP qua cầu chì ống/MCB 2P-2A & nối đất FG về thanh PE',
  },
  {
    category: 'Giao tiếp PLC',
    parameter: '1 × Ethernet LAN (RJ45)',
    specification: '10/100 Mbps · Modbus TCP/IP Master (Port 502 · MB_SERVER DB14)',
    projectNote: 'Đấu cáp Cat6A STP chống nhiễu từ RJ45 KIH-G070-W vào cổng X1 P1 CPU 1214C',
  },
  {
    category: 'IoT & Truy cập từ xa',
    parameter: 'Wi-Fi tích hợp + EdgeAccess2',
    specification: 'IEEE 802.11 b/g/n · Nền tảng EdgeAccess2 & M-IoT Cloud',
    projectNote: 'Xem VNC màn hình trên điện thoại/Web, theo dõi SEC (kWh/m³) & nạp PLC từ xa',
  },
  {
    category: 'Mở rộng Serial (RS485)',
    parameter: 'CB 1241 PLC + COM0/1/2 HMI',
    specification: 'PLC CB1241 RS485 (Master chuẩn) + HMI COM1 (RS485 Pin 1/6/5 dự phòng/trực tiếp)',
    projectNote: 'Bus RS485 đọc đồng hồ nước thải đầu vào FLOWTECH (ID 1) & công tơ điện EM-3P (ID 2)',
  },
  {
    category: 'Cơ khí tủ điện',
    parameter: 'Kích thước & Khoét lỗ',
    specification: '204 × 150 × 37 mm · Khoét lỗ cánh tủ: 192 × 138 mm',
    projectNote: 'Lắp gioăng cao su kín nước đi kèm mặt trước, siết đều 4 ngàm kẹp cánh tủ thép 1,5 mm',
  },
];

export const KAMAN_WIRING_TERMINALS: KamanTerminalPinRow[] = [
  {
    hmiPort: 'Terminal Nguồn DC 24V',
    pinDetail: 'Chân +24V / 0V / FG (Đầu nối 3-pin sau lưng HMI)',
    cableSpec: 'Dây mềm CV 2×1,0 mm² (Xanh/Trắng) + PE 1×1,5 mm² (Vàng-Xanh)',
    targetDevice: 'Nguồn PSU 24VDC / 5A (Tủ EP)',
    targetTerminal: 'Cầu đấu X1:1 (+24V via Fuse 2A), X1:2 (0V), Thanh PE (FG)',
    purpose: 'Cấp nguồn sạch 24VDC riêng biệt cho HMI, cách ly nhiễu cuộn hút Contactor 220VAC',
  },
  {
    hmiPort: 'Cổng LAN Ethernet (RJ45)',
    pinDetail: 'RJ45 10/100 Mbps (Chuẩn bấm thẳng T568B)',
    cableSpec: 'Cáp mạng Cat6A STP (bọc giáp chống nhiễu, dài ~1,5 m trong máng kín)',
    targetDevice: 'PLC Siemens S7-1200 CPU 1214C',
    targetTerminal: 'Cổng PROFINET X1 P1 (RJ45 đáy PLC) — IP: 192.168.0.1:502 ↔ 192.168.0.2',
    purpose: 'Truyền thông thời gian thực Modbus TCP (Port 502 · MB_SERVER DB14, Unit ID 1) đọc/ghi 40001–40026 & 00001–00002',
  },
  {
    hmiPort: 'Cổng COM1 (DB9 — RS485)',
    pinDetail: 'Pin 1: RS485 A (+) · Pin 6: RS485 B (-) · Pin 5: SGND',
    cableSpec: 'Cáp xoắn chống nhiễu LiYCY 2×0,5 mm² (nối giáp shield 1 đầu về PE)',
    targetDevice: 'Bus RS485 (EM-3P ID 2 & FLOWTECH R250 ID 1) — Dự phòng/Song song',
    targetTerminal: 'Cổng RS485 (A+ / B-) · Điện trở đầu cuối 120 Ω đầu & cuối tuyến',
    purpose: 'Chuẩn PLC CB1241 đọc cả 2 đồng hồ rồi đẩy LAN sang HMI; COM1 dự phòng đọc trực tiếp nếu tách bus',
  },
  {
    hmiPort: 'Cổng COM0 (DB9 — RS485/232)',
    pinDetail: 'Pin 1/6 (RS485 A+/B-) hoặc Pin 2/3/5 (RS232)',
    cableSpec: 'Cáp chống nhiễu LiYCY 2×0,75 mm² (chờ sẵn tại cầu đấu X2)',
    targetDevice: 'Cảm biến DO (T04) / pH Online (T07B) — Mở rộng tương lai',
    targetTerminal: 'Cầu đấu dự phòng X2:27–28 · Modbus RTU Slave ID 3–4',
    purpose: 'Dự phòng mở rộng giám sát DO/pH online không cần thay phần cứng PLC/HMI',
  },
  {
    hmiPort: 'Wi-Fi nội bộ (2,4 GHz)',
    pinDetail: 'Ăng-ten Wi-Fi tích hợp bên trong (IEEE 802.11 b/g/n)',
    cableSpec: 'Không dây (Kiểm tra cường độ sóng ≥ -70 dBm tại vị trí tủ EP)',
    targetDevice: 'Router / Access Point Internet TTTM (VLAN IoT)',
    targetTerminal: 'Kết nối Cloud EdgeAccess2 & M-IoT (Tách Subnet với 192.168.0.x)',
    purpose: 'Giám sát SCADA từ xa qua Web/App, theo dõi suất điện SEC & lập trình PLC từ xa',
  },
  {
    hmiPort: 'USB Host & Type-C Slave',
    pinDetail: 'USB-A (Host) · USB Type-C (Download/Debug)',
    cableSpec: 'Cáp USB Type-C ↔ PC (Nạp cấu hình offline khi T&C)',
    targetDevice: 'Laptop kỹ sư / USB Flash lưu trữ xuất CSV',
    targetTerminal: 'Mặt sau HMI (chỉ mở tủ khi bảo trì/xuất file Excel lưu lượng & kWh)',
    purpose: 'Nạp chương trình Kaman Designer 2 nhanh tại công trường & sao lưu nhật ký CSV',
  },
];

export const SYSTEM_SETUP_STEPS: SetupStepItem[] = [
  {
    stepNo: 'B1',
    software: 'TIA Portal (S7-1200)',
    title: 'Đặt IP tĩnh cho cổng PROFINET CPU 1214C',
    settingPath: 'Device Configuration → CPU 1214C → PROFINET interface [X1] → Ethernet addresses',
    exactValue: 'IP: 192.168.0.1 · Subnet: 255.255.255.0 (Không bật Use router)',
    criticalNote: 'Giữ mạng LAN điều khiển PLC độc lập hoàn toàn với mạng Wi-Fi Internet của TTTM.',
  },
  {
    stepNo: 'B2',
    software: 'TIA Portal (S7-1200)',
    title: 'Cấu hình khối MB_SERVER (Modbus TCP Server) trên PLC S7-1200',
    settingPath: 'OB1 / FB_Modbus_TCP → Communication → Others → MODBUS TCP → MB_SERVER (TCON_IP_v4)',
    exactValue: 'InterfaceId: 64 · ID: 1 · LocalPort: 502 · RemoteAddr: 0.0.0.0 · MB_HOLD_REG: P#DB14.DBX0.0 WORD 30',
    criticalNote: 'PLC đóng vai trò Modbus TCP Server tại Port 502, Unit ID 1; không phụ thuộc giao thức đóng.',
  },
  {
    stepNo: 'B3',
    software: 'TIA Portal (S7-1200)',
    title: 'Tạo Data Block chuẩn (Non-Optimized) cho DB14 (MB_HOLD_REG) & DB10–DB13',
    settingPath: 'Program blocks → DB14 (MB_HOLD_REG) → Properties → Attributes',
    exactValue: 'BỎ TÍCH [ ] Optimized block access → Ánh xạ chuẩn Word 40001–40026 (Big-Endian ABCD)',
    criticalNote: 'Khai báo đúng độ dài REAL32 (2 Word) & INT16/UINT16 (1 Word) khớp bảng thanh ghi Modbus TCP.',
  },
  {
    stepNo: 'B4',
    software: 'TIA Portal (S7-1200)',
    title: 'Cấu hình CB 1241 RS485 đọc FLOWTECH R250 (ID 1) & Công tơ EM-3P (ID 2)',
    settingPath: 'OB1 / FB_RS485_Poll → MB_COMM_LOAD (9600, 8N1) & MB_MASTER luân phiên',
    exactValue: 'ID 1 → DB14.DBD0..8 (40001–40006) · ID 2 → DB14.DBD32..44 (40017–40024)',
    criticalNote: 'PLC tự tính SEC = kWh/m³ vào DB14.DBD48 (40025); dự phòng đứt cáp RS485 FLOWTECH bằng AI0 (IW64).',
  },
  {
    stepNo: 'B5',
    software: 'Kaman Designer 2',
    title: 'Khởi tạo Project & Cài đặt Driver Modbus TCP/IP Master trên Kaman',
    settingPath: 'Project Settings (KIH-G070-W · 1024×600) → Device Link → Modbus TCP/IP (Master)',
    exactValue: 'PLC IP: 192.168.0.1 · Port: 502 · Unit ID: 1 · Word Order: ABCD · Poll: 300 ms',
    criticalNote: 'Đặt IP cổng LAN của HMI là 192.168.0.2 / 255.255.255.0; đồng bộ thanh ghi 40001–40026 & 00001–00002.',
  },
  {
    stepNo: 'B6',
    software: 'Kaman Designer 2',
    title: 'Thiết lập Data Logger 4 GB eMMC cho Lưu lượng & Công suất điện',
    settingPath: 'Data Logger & Trend View (SCR-04) + COM1 RS485 (nếu tách đọc trực tiếp)',
    exactValue: 'Chu kỳ log Trend: 60 giây · Giữ lịch sử 365 ngày · Cảnh báo cao điểm EVN 17h30–22h30',
    criticalNote: 'So sánh Q_vào (m³/h) và P_điện (kW) để tối ưu lịch chạy bơm bùn, rửa lọc & AB04 Eco.',
  },
  {
    stepNo: 'B7',
    software: 'EdgeAccess2 / M-IoT',
    title: 'Kết nối Wi-Fi IoT & Kích hoạt giám sát/nạp PLC từ xa',
    settingPath: 'System Setting trên HMI → Wi-Fi Network + Kích hoạt dịch vụ EdgeAccess2',
    exactValue: 'Wi-Fi: SSID TTTM (VLAN IoT) · Bind Machine ID trên EdgeAccess2 Cloud',
    criticalNote: 'Cho phép kỹ sư truy cập VNC màn hình HMI hoặc tạo VPN Pass-through kết nối TIA Portal.',
  },
];

export const PLC_HMI_TAG_MAP: PlcHmiTagMapRow[] = [
  {
    tagName: 'FT_Flow_m3h',
    plcAddress: 'DB10.DBD0',
    dataType: 'REAL',
    access: 'R',
    scaleOrBit: 'RS485 Slave ID 1 (Reg 0) + dự phòng IW64',
    hmiUsage: 'Hiển thị lưu lượng tức thời FLOWTECH R250 (m³/h) & kiểm chuẩn Bypass T&C',
    entityId: 'FLOWTECH',
  },
  {
    tagName: 'FT_Daily_m3',
    plcAddress: 'DB10.DBD4',
    dataType: 'REAL',
    access: 'R',
    scaleOrBit: 'Tích phân / đọc RS485 FLOWTECH (00:00 reset)',
    hmiUsage: 'Hiển thị tổng lưu lượng ngày; cảnh báo vàng/đỏ khi vượt 52,8 m³/ngày',
    entityId: 'FLOWTECH',
  },
  {
    tagName: 'FT_Total_m3',
    plcAddress: 'DB10.DBD8',
    dataType: 'REAL',
    access: 'R',
    scaleOrBit: 'Thanh ghi tổng RS485 FLOWTECH (Retain)',
    hmiUsage: 'Đồng hồ tổng tích lũy m³ toàn dự án phục vụ tính SEC & báo cáo tháng',
    entityId: 'FLOWTECH',
  },
  {
    tagName: 'EM_Power_kW',
    plcAddress: 'DB14.DBD32',
    dataType: 'REAL',
    access: 'R',
    scaleOrBit: 'RS485 Slave ID 2 · Công tơ EM-3P (Tủ EP)',
    hmiUsage: 'Hiển thị công suất điện tức thời toàn trạm (kW) trên SCR-01 & SCR-04',
    entityId: 'EP',
  },
  {
    tagName: 'EM_Energy_kWh',
    plcAddress: 'DB14.DBD36',
    dataType: 'REAL',
    access: 'R',
    scaleOrBit: 'RS485 Slave ID 2 · Điện năng tích lũy (kWh)',
    hmiUsage: 'Theo dõi điện năng tiêu thụ theo ca/giờ cao điểm EVN & lập báo cáo OPEX',
    entityId: 'EP',
  },
  {
    tagName: 'OPT_SEC_kWh_m3',
    plcAddress: 'DB14.DBD48',
    dataType: 'REAL',
    access: 'R',
    scaleOrBit: 'SEC = ΔkWh / Δm³ (hoặc kW / Q_m³h)',
    hmiUsage: 'Chỉ số tối ưu năng lượng (kWh/m³): cảnh báo khi bất thường tăng >1,25 kWh/m³',
    entityId: 'EP',
  },
  {
    tagName: 'Motor_Run_Word1',
    plcAddress: 'DB10.DBW12',
    dataType: 'WORD',
    access: 'R',
    scaleOrBit: 'Bit 0..15: WP01A(0-1), WP01B(2-3), WP02(4-5), MX03(6-7), WP04(8-9), WP05(10-11), FP07A(12-13), WP07B(14-15)',
    hmiUsage: 'Đổi màu xanh/xám biểu tượng bơm & máy khuấy trực tiếp trên sơ đồ P&ID HMI',
    entityId: 'EP',
  },
  {
    tagName: 'Motor_Run_Word2',
    plcAddress: 'DB10.DBW14',
    dataType: 'WORD',
    access: 'R',
    scaleOrBit: 'Bit 0-1: AB04-A/B · Bit 2-5: ĐL01–04 · Bit 6-7: QH/DP · Bit 8: AUTO(1)/MAN(0)',
    hmiUsage: 'Hiển thị trạng thái máy thổi khí, 4 bơm hóa chất, tháp mùi & chế độ tủ điện',
    entityId: 'AB04',
  },
  {
    tagName: 'Float_Level_Word',
    plcAddress: 'DB10.DBW16',
    dataType: 'WORD',
    access: 'R',
    scaleOrBit: 'Bit 0-2: LS01B(L/H/HH) · Bit 3-5: LS02 · Bit 6-8: LS07A · Bit 9-11: LS07B · Bit 12-15: ChT01–04',
    hmiUsage: 'Hiển thị mực nước L/H/HH trên từng ngăn bể & báo cạn 4 bồn hóa chất',
    entityId: 'T02',
  },
  {
    tagName: 'RunHours_Duty',
    plcAddress: 'DB10.DBD20..48',
    dataType: 'DWORD',
    access: 'R',
    scaleOrBit: 'Đơn vị: 0,1 giờ (8 cụm Duty/Standby)',
    hmiUsage: 'Hiển thị tổng giờ chạy từng máy A/B để cân bằng lịch bảo dưỡng định kỳ',
    entityId: 'EP',
  },
  {
    tagName: 'HMI_Control_Word',
    plcAddress: 'DB11.DBW0',
    dataType: 'WORD',
    access: 'R/W',
    scaleOrBit: 'Bit 0..7: Đổi ưu tiên A/B · Bit 8: Bật/Tắt từ xa (AUTO) · Bit 9: ACK Còi · Bit 10: Reset Giờ',
    hmiUsage: 'Nút bấm cảm ứng trên SCR-02 (chỉ cho phép tác động khi khóa tủ SS-MODE ở AUTO)',
    entityId: 'EP',
  },
  {
    tagName: 'Set_DutySwap_Min',
    plcAddress: 'DB12.DBW0',
    dataType: 'INT',
    access: 'R/W',
    scaleOrBit: 'Mặc định = 480 phút (8 giờ) · Dải: 60–720',
    hmiUsage: 'Cài đặt chu kỳ luân phiên tự động Duty / Standby cho cụm bơm đôi & AB04',
    entityId: 'EP',
  },
  {
    tagName: 'Set_EcoMode_AB04',
    plcAddress: 'DB12.DBW2',
    dataType: 'INT',
    access: 'R/W',
    scaleOrBit: '0 = Sục liên tục 24/24h · 1 = Eco đêm 01h–05h (45p/15p)',
    hmiUsage: 'Kích hoạt chế độ tiết kiệm điện ban đêm cho Root Blower AB04 khi tải oxy thấp',
    entityId: 'AB04',
  },
  {
    tagName: 'Set_DryDelay_Sec',
    plcAddress: 'DB12.DBW4',
    dataType: 'INT',
    access: 'R/W',
    scaleOrBit: 'Mặc định = 3 giây (Dải: 1–10 giây)',
    hmiUsage: 'Độ trễ lọc nhiễu sóng nước trước khi ngắt bơm theo phao mức cạn L',
    entityId: 'T01-B',
  },
  {
    tagName: 'Set_FlowAlarm_m3d',
    plcAddress: 'DB12.DBD6',
    dataType: 'REAL',
    access: 'R/W',
    scaleOrBit: 'Mặc định = 52,8 m³/ngày',
    hmiUsage: 'Ngưỡng kích hoạt cảnh báo sớm vượt công suất thiết kế trên HMI & EdgeAccess2',
    entityId: 'FLOWTECH',
  },
  {
    tagName: 'Alarm_Fault_Word',
    plcAddress: 'DB13.DBW0',
    dataType: 'WORD',
    access: 'R',
    scaleOrBit: 'Bit 0: E-STOP/PFR · Bit 1..8: OL Trip · Bit 9..12: Tràn HH · Bit 13: Hết HC · Bit 14: >52,8 m³/ng · Bit 15: Lỗi RS485',
    hmiUsage: 'Kích Popup cảnh báo đỏ, lưu nhật ký sự cố có timestamp & gửi thông báo IoT',
    entityId: 'EP',
  },
];

export const KAMAN_HMI_SCREENS: KamanScreenSpec[] = [
  {
    screenId: 'SCR-01',
    screenName: 'Tổng quan P&ID Dây chuyền XLNT',
    mainWidgets: 'Sơ đồ 9 ngăn bể T01A→T07B, trạng thái bơm/khuấy/thổi khí, mức phao L/H/HH, FLOWTECH m³/h & m³/ng',
    operatorActions: 'Quan sát trực quan dây chuyền, bấm vào từng cụm để mở popup thông số nhanh',
  },
  {
    screenId: 'SCR-02',
    screenName: 'Điều khiển & Luân phiên Duty/Standby',
    mainWidgets: 'Bảng trạng thái 8 cụm đôi (WP01A..WP07B, MX03, AB04) + 4 bơm ĐL01–04 + QH/DP + đồng hồ giờ chạy',
    operatorActions: 'Chọn ưu tiên Bơm A/B, bật/tắt mềm (khi tủ ở AUTO), reset giờ chạy sau bảo trì',
  },
  {
    screenId: 'SCR-03',
    screenName: 'Cài đặt Thông số PLC & Eco Timer',
    mainWidgets: 'Ô nhập chu kỳ luân phiên (480 phút), chế độ AB04 Eco 45p/15p ban đêm, trễ phao 3s, ngưỡng 52,8 m³/ng',
    operatorActions: 'Đăng nhập mật khẩu kỹ sư (Level 2) để hiệu chỉnh thông số vận hành T&C',
  },
  {
    screenId: 'SCR-04',
    screenName: 'Hóa chất, Điện năng (RS485) & Trend 24h',
    mainWidgets: 'Mức 4 bồn ChT01–04, đồ thị Trend lưu lượng 24h (eMMC), chỉ số điện áp/dòng/kWh từ công tơ EM',
    operatorActions: 'Theo dõi tải cao điểm TTTM 07h–22h30 & xuất dữ liệu CSV ra USB khi kiểm tra',
  },
  {
    screenId: 'SCR-05',
    screenName: 'Nhật ký Sự cố & Kết nối IoT EdgeAccess2',
    mainWidgets: 'Bảng lịch sử Alarm (OL Trip, PFR, Tràn HH, Cạn HC), trạng thái LAN Modbus TCP (Port 502) & Wi-Fi Cloud',
    operatorActions: 'Nhấn ACK tắt còi báo động, kiểm tra trạng thái online EdgeAccess2 để hỗ trợ từ xa',
  },
];

export type ModbusRegisterArea = '4x' | '3x' | '0x' | '1x';
export type ModbusDataType = 'INT16' | 'UINT16' | 'REAL32' | 'DWORD32' | 'BOOL';
export type ModbusWordOrder = 'ABCD' | 'CDAB' | 'DCBA';

export interface ModbusTcpConfig {
  plcModel: string;
  plcIp: string;
  subnetMask: string;
  gateway: string;
  modbusPort: number;
  unitId: number;
  mbServerConnId: number;
  mbHoldRegDb: string;
  s7CommPort: number;
  hmiModel: string;
  hmiIp: string;
  pollIntervalMs: number;
  timeoutMs: number;
  wordOrder: ModbusWordOrder;
  wifiSsid: string;
  edgeAccessEnabled: boolean;
}

export interface ModbusRegisterRow {
  id: string;
  area: ModbusRegisterArea;
  address: number; // e.g., 40001..49999 or 1..9999
  tagName: string;
  plcAddress: string;
  dataType: ModbusDataType;
  access: 'R' | 'R/W';
  scaleUnit: string;
  hmiScreen: string;
  description: string;
}

export const DEFAULT_MODBUS_TCP_CONFIG: ModbusTcpConfig = {
  plcModel: 'Siemens S7-1200 CPU 1214C DC/DC/RLY + SM1223',
  plcIp: '192.168.0.1',
  subnetMask: '255.255.255.0',
  gateway: '192.168.0.254',
  modbusPort: 502,
  unitId: 1,
  mbServerConnId: 1,
  mbHoldRegDb: 'DB14 (MB_HOLD_REG · Non-Optimized)',
  s7CommPort: 102,
  hmiModel: 'Kaman KIH-G070-W (7" IoT HMI)',
  hmiIp: '192.168.0.2',
  pollIntervalMs: 300,
  timeoutMs: 3000,
  wordOrder: 'ABCD',
  wifiSsid: 'TTTM-IoT-VLAN',
  edgeAccessEnabled: true,
};

export const DEFAULT_MODBUS_REGISTERS: ModbusRegisterRow[] = [
  {
    id: 'reg-40001',
    area: '4x',
    address: 40001,
    tagName: 'FT_Flow_m3h',
    plcAddress: 'DB14.DBD0 (← DB10.DBD0)',
    dataType: 'REAL32',
    access: 'R',
    scaleUnit: '0,00–25,00 m³/h',
    hmiScreen: 'SCR-01',
    description: 'Lưu lượng tức thời đồng hồ nước thải đầu vào FLOWTECH R250 (RS485 ID 1 · dự phòng IW64)',
  },
  {
    id: 'reg-40003',
    area: '4x',
    address: 40003,
    tagName: 'FT_Daily_m3',
    plcAddress: 'DB14.DBD4 (← DB10.DBD4)',
    dataType: 'REAL32',
    access: 'R',
    scaleUnit: 'm³/ngày (Reset 00:00)',
    hmiScreen: 'SCR-01',
    description: 'Tổng lưu lượng nước thải xử lý trong ngày (so ngưỡng 52,8 m³)',
  },
  {
    id: 'reg-40005',
    area: '4x',
    address: 40005,
    tagName: 'FT_Total_m3',
    plcAddress: 'DB14.DBD8 (← DB10.DBD8)',
    dataType: 'REAL32',
    access: 'R',
    scaleUnit: 'm³ (Retain)',
    hmiScreen: 'SCR-04',
    description: 'Tổng lưu lượng tích lũy toàn trạm lưu bộ nhớ giữ nguồn',
  },
  {
    id: 'reg-40007',
    area: '4x',
    address: 40007,
    tagName: 'Motor_Run_Word1',
    plcAddress: 'DB14.DBW12 (← DB10.DBW12)',
    dataType: 'UINT16',
    access: 'R',
    scaleUnit: 'Bit 0..15',
    hmiScreen: 'SCR-01 / 02',
    description: 'Trạng thái chạy 16 bơm/khuấy (WP01A..WP07B, MX03)',
  },
  {
    id: 'reg-40008',
    area: '4x',
    address: 40008,
    tagName: 'Motor_Run_Word2',
    plcAddress: 'DB14.DBW14 (← DB10.DBW14)',
    dataType: 'UINT16',
    access: 'R',
    scaleUnit: 'Bit 0..8',
    hmiScreen: 'SCR-01 / 02',
    description: 'AB04-A/B, 4 bơm ĐL01–04, quạt QH, bơm DP & trạng thái AUTO/MAN',
  },
  {
    id: 'reg-40009',
    area: '4x',
    address: 40009,
    tagName: 'Float_Level_Word',
    plcAddress: 'DB14.DBW16 (← DB10.DBW16)',
    dataType: 'UINT16',
    access: 'R',
    scaleUnit: 'Bit 0..15',
    hmiScreen: 'SCR-01 / 04',
    description: 'Trạng thái 18 phao mức bể L/H/HH & báo cạn 4 bồn ChT01–04',
  },
  {
    id: 'reg-40010',
    area: '4x',
    address: 40010,
    tagName: 'Alarm_Fault_Word',
    plcAddress: 'DB14.DBW18 (← DB13.DBW0)',
    dataType: 'UINT16',
    access: 'R',
    scaleUnit: 'Bit 0..14',
    hmiScreen: 'SCR-05',
    description: 'Cảnh báo E-STOP/PFR, OL Trip, Tràn HH, Cạn hóa chất, >52,8 m³/ng',
  },
  {
    id: 'reg-40011',
    area: '4x',
    address: 40011,
    tagName: 'HMI_Control_Word',
    plcAddress: 'DB14.DBW20 (→ DB11.DBW0)',
    dataType: 'UINT16',
    access: 'R/W',
    scaleUnit: 'Bit 0..10',
    hmiScreen: 'SCR-02',
    description: 'Lệnh từ HMI: Đổi ưu tiên A/B, Start/Stop (AUTO), ACK còi, Reset giờ',
  },
  {
    id: 'reg-40012',
    area: '4x',
    address: 40012,
    tagName: 'Set_DutySwap_Min',
    plcAddress: 'DB14.DBW22 (↔ DB12.DBW0)',
    dataType: 'INT16',
    access: 'R/W',
    scaleUnit: '480 phút (60–720)',
    hmiScreen: 'SCR-03',
    description: 'Cài đặt chu kỳ luân phiên Duty / Standby cho 8 cụm thiết bị đôi',
  },
  {
    id: 'reg-40013',
    area: '4x',
    address: 40013,
    tagName: 'Set_EcoMode_AB04',
    plcAddress: 'DB14.DBW24 (↔ DB12.DBW2)',
    dataType: 'INT16',
    access: 'R/W',
    scaleUnit: '0=24/24 · 1=Eco 01–05h',
    hmiScreen: 'SCR-03',
    description: 'Bật/tắt chế độ tiết kiệm điện đêm 45p/15p cho Root Blower AB04',
  },
  {
    id: 'reg-40014',
    area: '4x',
    address: 40014,
    tagName: 'Set_DryDelay_Sec',
    plcAddress: 'DB14.DBW26 (↔ DB12.DBW4)',
    dataType: 'INT16',
    access: 'R/W',
    scaleUnit: '3 giây (1–10s)',
    hmiScreen: 'SCR-03',
    description: 'Thời gian trễ chống dao động phao mức cạn L trước khi ngắt bơm',
  },
  {
    id: 'reg-40015',
    area: '4x',
    address: 40015,
    tagName: 'Set_FlowAlarm_m3d',
    plcAddress: 'DB14.DBD28 (↔ DB12.DBD6)',
    dataType: 'REAL32',
    access: 'R/W',
    scaleUnit: '52,8 m³/ngày',
    hmiScreen: 'SCR-03',
    description: 'Ngưỡng kích hoạt cảnh báo sớm vượt công suất thiết kế trên IoT',
  },
  {
    id: 'reg-40017',
    area: '4x',
    address: 40017,
    tagName: 'EM_Power_kW',
    plcAddress: 'DB14.DBD32 (← RS485 ID 2)',
    dataType: 'REAL32',
    access: 'R',
    scaleUnit: '0,00–25,00 kW',
    hmiScreen: 'SCR-01 / 04',
    description: 'Công suất tác dụng tức thời toàn tủ điện EP từ đồng hồ điện đa năng EM-3P (RS485)',
  },
  {
    id: 'reg-40019',
    area: '4x',
    address: 40019,
    tagName: 'EM_Energy_kWh',
    plcAddress: 'DB14.DBD36 (← RS485 ID 2)',
    dataType: 'REAL32',
    access: 'R',
    scaleUnit: 'kWh tích lũy',
    hmiScreen: 'SCR-04',
    description: 'Điện năng tiêu thụ tích lũy từ đồng hồ điện tủ EP phục vụ đối chiếu biểu giá EVN',
  },
  {
    id: 'reg-40021',
    area: '4x',
    address: 40021,
    tagName: 'EM_Current_Avg_A',
    plcAddress: 'DB14.DBD40 (← RS485 ID 2)',
    dataType: 'REAL32',
    access: 'R',
    scaleUnit: '0,0–100,0 A (CT 100/5)',
    hmiScreen: 'SCR-04',
    description: 'Dòng điện trung bình 3 pha tủ điện điều khiển XLNT (phát hiện quá tải/nghẹt bơm)',
  },
  {
    id: 'reg-40023',
    area: '4x',
    address: 40023,
    tagName: 'EM_PowerFactor',
    plcAddress: 'DB14.DBD44 (← RS485 ID 2)',
    dataType: 'REAL32',
    access: 'R',
    scaleUnit: '0,00–1,00 cosφ',
    hmiScreen: 'SCR-04',
    description: 'Hệ số công suất cosφ toàn hệ thống động cơ DOL tủ EP',
  },
  {
    id: 'reg-40025',
    area: '4x',
    address: 40025,
    tagName: 'OPT_SEC_kWh_m3',
    plcAddress: 'DB14.DBD48 (Tính toán PLC)',
    dataType: 'REAL32',
    access: 'R',
    scaleUnit: 'kWh / m³ nước thải',
    hmiScreen: 'SCR-01 / 04',
    description: 'Suất tiêu hao điện năng riêng (SEC = kWh / m³) làm cơ sở vận hành & tối ưu hệ thống',
  },
  {
    id: 'reg-00001',
    area: '0x',
    address: 1,
    tagName: 'Cmd_Remote_AutoStart',
    plcAddress: 'M10.0 (Điều kiện SS-AUTO)',
    dataType: 'BOOL',
    access: 'R/W',
    scaleUnit: '0=Dừng · 1=Chạy',
    hmiScreen: 'SCR-02',
    description: 'Coil lệnh chạy/dừng mềm hệ thống qua Modbus TCP khi tủ ở AUTO',
  },
  {
    id: 'reg-00002',
    area: '0x',
    address: 2,
    tagName: 'Cmd_Alarm_Ack',
    plcAddress: 'M10.1 (Xung 500ms)',
    dataType: 'BOOL',
    access: 'R/W',
    scaleUnit: 'Pulse 1',
    hmiScreen: 'SCR-05',
    description: 'Coil xác nhận tắt còi báo động từ xa qua Kaman HMI / EdgeAccess2',
  },
];


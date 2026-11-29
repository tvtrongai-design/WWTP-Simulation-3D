import React from 'react';
import { PROJECT_INFO, ThemeMode } from '../data/wwtpData';

interface HardwareDetailSvgProps {
  theme: ThemeMode;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  onSelectEntity?: (id: string) => void;
}

/**
 * TỜ 05: BẢN VẼ CHI TIẾT ĐẤU NỐI PHẦN CỨNG PLC SIEMENS S7-1200 (CPU 1214C + CB 1241 RS485 + SM1223)
 * Phong cách bản vẽ lắp đặt thiết bị thực tế: hiển thị mặt thiết bị, khối terminal, cáp chống nhiễu,
 * bus RS485 đọc Đồng hồ lưu lượng nước thải đầu vào (FLOWTECH) & Đồng hồ điện tủ EP (EM-3P).
 */
export const PlcS71200HardwareWiringSvg: React.FC<HardwareDetailSvgProps> = ({
  theme,
  svgRef,
  onSelectEntity,
}) => {
  const isDark = theme === 'dark-studio';
  const bg = isDark ? '#0b1220' : '#ffffff';
  const frameStroke = isDark ? '#334155' : '#0f172a';
  const gridSub = isDark ? '#1e293b' : '#e2e8f0';
  const textMain = isDark ? '#f1f5f9' : '#0f172a';
  const textSub = isDark ? '#94a3b8' : '#475569';
  const cardBg = isDark ? '#111c32' : '#f8fafc';
  const wireRed = isDark ? '#f87171' : '#dc2626';
  const wireBlue = isDark ? '#38bdf8' : '#0284c7';
  const wireGreen = isDark ? '#34d399' : '#059669';
  const wireAmber = isDark ? '#fbbf24' : '#d97706';
  const wirePurple = isDark ? '#c084fc' : '#7c3aed';
  const chassisFill = '#0f172a';
  const chassisSub = '#1e293b';
  const chassisBorder = isDark ? '#475569' : '#334155';

  const jump = (id?: string) => {
    if (id && onSelectEntity) onSelectEntity(id);
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1320 820"
      className="w-full h-auto block select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <marker id="plc5-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wireBlue} />
        </marker>
        <marker id="plc5-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wireAmber} />
        </marker>
        <marker id="plc5-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wireGreen} />
        </marker>
      </defs>

      {/* Outer CAD Sheet Frame */}
      <rect x="0" y="0" width="1320" height="820" fill={bg} />
      <rect x="12" y="12" width="1296" height="796" fill="none" stroke={frameStroke} strokeWidth="2" />
      <rect x="18" y="18" width="1284" height="784" fill="none" stroke={gridSub} strokeWidth="0.8" />

      {/* Header Strip */}
      <text x="32" y="42" fill={textMain} fontSize="14" fontWeight="700" fontFamily="sans-serif">
        TỜ 05 · BẢN VẼ CHI TIẾT ĐẤU NỐI PHẦN CỨNG PLC SIEMENS S7-1200 (CPU 1214C + CB 1241 RS485 + SM1223)
      </text>
      <text x="32" y="59" fill={textSub} fontSize="10.2" fontFamily="monospace">
        Chi tiết cầu đấu L+/M/PE · 24DI/16DO · PROFINET LAN · Bus RS485 đọc Đồng hồ nước thải đầu vào &amp; Đồng hồ điện tủ EP
      </text>
      <rect x="1030" y="25" width="256" height="32" rx="4" fill={isDark ? '#172554' : '#eff6ff'} stroke={wireBlue} />
      <text x="1158" y="45" textAnchor="middle" fill={wireBlue} fontSize="11" fontWeight="700" fontFamily="monospace">
        MÃ BẢN VẼ: {PROJECT_INFO.drawingCode}-PLC-05
      </text>
      <line x1="18" y1="68" x2="1302" y2="68" stroke={gridSub} strokeWidth="1" />

      {/* ==================== LEFT-TOP: POWER & DI / AI FIELD WIRING ==================== */}
      {/* 1. 24VDC Power Supply */}
      <g className="cursor-pointer" onClick={() => jump('EP')}>
        <rect x="30" y="88" width="265" height="90" rx="4" fill={cardBg} stroke={wireRed} strokeWidth="1.4" />
        <text x="42" y="106" fill={wireRed} fontSize="10" fontWeight="700" fontFamily="monospace">
          1. NGUỒN 24VDC / 5A (CẦU ĐẤU X1)
        </text>
        <text x="42" y="122" fill={textMain} fontSize="9.1" fontFamily="sans-serif">
          • Từ PSU 24VDC/5A qua MCB 2P-4A (tủ EP)
        </text>
        <text x="42" y="138" fill={textSub} fontSize="8.8" fontFamily="monospace">
          L+ (+24V Đỏ) · M (0V Xanh) · PE (Vàng-Xanh)
        </text>
        <text x="42" y="154" fill={wireRed} fontSize="8.7" fontWeight="700" fontFamily="monospace">
          Cáp CV 2×1,0 mm² + PE 1×1,5 mm²
        </text>
        <text x="42" y="169" fill={textSub} fontSize="8.4" fontFamily="sans-serif">
          * Nối đất riêng thanh PE tủ EP (R ≤ 4 Ω)
        </text>
      </g>
      <path d="M 295 128 L 365 128 L 365 178" fill="none" stroke={wireRed} strokeWidth="2.4" />
      <path d="M 295 142 L 352 142 L 352 178" fill="none" stroke={wireBlue} strokeWidth="2" />
      <path d="M 295 156 L 340 156 L 340 178" fill="none" stroke={wireGreen} strokeWidth="1.8" strokeDasharray="3,2" />
      {/* Wire callout tags */}
      <rect x="306" y="102" width="84" height="18" rx="2" fill={bg} stroke={wireRed} />
      <text x="348" y="114" textAnchor="middle" fill={wireRed} fontSize="8" fontWeight="700" fontFamily="monospace">
        CV 2×1,0 + PE
      </text>

      {/* 2. Digital Inputs 14DI + 8DI */}
      <g className="cursor-pointer" onClick={() => jump('T02')}>
        <rect x="30" y="196" width="265" height="146" rx="4" fill={cardBg} stroke={wireGreen} strokeWidth="1.4" />
        <text x="42" y="214" fill={wireGreen} fontSize="10" fontWeight="700" fontFamily="monospace">
          2. TÍN HIỆU SỐ ĐẦU VÀO (24VDC SINK)
        </text>
        <text x="42" y="232" fill={textMain} fontSize="9" fontFamily="sans-serif">
          • I0.0–I0.1: AUTO/MAN &amp; E-STOP/PFR
        </text>
        <text x="42" y="248" fill={textMain} fontSize="9" fontFamily="sans-serif">
          • I0.2–I1.5: 12 Phao mức LS-01B, 02, 07A, 07B
        </text>
        <text x="42" y="264" fill={textMain} fontSize="9" fontFamily="sans-serif">
          • I1.6–I2.1: Phao báo cạn 4 bồn HC ChT01–04
        </text>
        <text x="42" y="280" fill={textMain} fontSize="9" fontFamily="sans-serif">
          • I2.2–I2.7: Tiếp điểm báo Trip nhiệt OL1–18
        </text>
        <text x="42" y="299" fill={wireGreen} fontSize="8.7" fontWeight="700" fontFamily="monospace">
          Cáp LIYY 18×0,5 mm² (Cầu đấu X2:1–26)
        </text>
        <text x="42" y="315" fill={textSub} fontSize="8.4" fontFamily="monospace">
          1M nối 0VDC (Chung Sink) · Đánh cốt số 101–126
        </text>
        <text x="42" y="331" fill={textSub} fontSize="8.3" fontFamily="sans-serif">
          * Tách máng riêng khỏi cáp động lực 380VAC
        </text>
      </g>
      <path d="M 295 232 L 420 232 L 420 178" fill="none" stroke={wireGreen} strokeWidth="2.2" strokeDasharray="4,2" />
      <path d="M 295 262 L 668 262 L 668 178" fill="none" stroke={wireGreen} strokeWidth="1.8" strokeDasharray="4,2" />
      <ellipse cx="328" cy="232" rx="6" ry="12" fill="none" stroke={wireGreen} strokeWidth="1.3" />
      <rect x="306" y="206" width="82" height="17" rx="2" fill={bg} stroke={wireGreen} />
      <text x="347" y="218" textAnchor="middle" fill={wireGreen} fontSize="7.8" fontWeight="700" fontFamily="monospace">
        LIYY 18×0,5
      </text>

      {/* 3. Analog AI0 Backup */}
      <g className="cursor-pointer" onClick={() => jump('FLOWTECH')}>
        <rect x="30" y="356" width="265" height="84" rx="4" fill={cardBg} stroke={wirePurple} strokeWidth="1.3" />
        <text x="42" y="374" fill={wirePurple} fontSize="9.8" fontWeight="700" fontFamily="monospace">
          3. KÊNH ANALOG AI0 DỰ PHÒNG (IW64)
        </text>
        <text x="42" y="391" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
          • 4–20 mA từ FLOWTECH R250 (nối song song)
        </text>
        <text x="42" y="407" fill={textSub} fontSize="8.6" fontFamily="monospace">
          LiYCY 2×0,75 mm² + R=500Ω (2M ↔ AI0)
        </text>
        <text x="42" y="424" fill={wirePurple} fontSize="8.4" fontWeight="700" fontFamily="sans-serif">
          * Dự phòng đối chứng chéo với giá trị RS485
        </text>
      </g>
      <path d="M 295 394 L 542 394 L 542 178" fill="none" stroke={wirePurple} strokeWidth="1.7" strokeDasharray="3,2" />
      <ellipse cx="328" cy="394" rx="5" ry="10" fill="none" stroke={wirePurple} strokeWidth="1.2" />

      {/* ==================== CENTER HARDWARE SILHOUETTE: S7-1200 + CB1241 + SM1223 ==================== */}
      {/* DIN Rail Background */}
      <rect x="322" y="302" width="516" height="40" fill={isDark ? '#334155' : '#94a3b8'} opacity="0.45" rx="2" />
      <line x1="322" y1="312" x2="838" y2="312" stroke={frameStroke} strokeWidth="1" strokeDasharray="6,4" />
      <line x1="322" y1="332" x2="838" y2="332" stroke={frameStroke} strokeWidth="1" strokeDasharray="6,4" />

      {/* CPU 1214C DC/DC/RLY Chassis */}
      <rect x="332" y="178" width="276" height="278" rx="7" fill={chassisFill} stroke={chassisBorder} strokeWidth="2.2" />
      {/* Top Terminal Strip CPU (Power + 14DI + 2AI) */}
      <rect x="340" y="182" width="260" height="30" rx="3" fill="#065f46" stroke="#34d399" strokeWidth="1.2" />
      {[
        { x: 344, t: 'L+' },
        { x: 360, t: 'M' },
        { x: 376, t: 'PE' },
        { x: 396, t: '1M' },
        { x: 414, t: 'I0.0' },
        { x: 438, t: 'I0.7' },
        { x: 468, t: 'I1.0' },
        { x: 494, t: 'I1.5' },
        { x: 522, t: '2M' },
        { x: 540, t: 'AI0' },
        { x: 564, t: 'AI1' },
      ].map((p) => (
        <g key={p.t}>
          <circle cx={p.x + 5} cy="190" r="2.5" fill="#e2e8f0" />
          <text x={p.x + 5} y="206" textAnchor="middle" fill="#ecfdf5" fontSize="6.7" fontWeight="700" fontFamily="monospace">
            {p.t}
          </text>
        </g>
      ))}

      {/* CPU Brand & Model Header */}
      <text x="346" y="232" fill="#38bdf8" fontSize="11" fontWeight="700" fontFamily="monospace">
        SIEMENS SIMATIC S7-1200
      </text>
      <text x="346" y="246" fill="#cbd5e1" fontSize="8.8" fontFamily="monospace">
        CPU 1214C DC/DC/RLY · 6ES7 214-1HG40
      </text>

      {/* CPU Status LEDs */}
      <rect x="346" y="256" width="84" height="58" rx="4" fill={chassisSub} stroke="#334155" />
      <circle cx="360" cy="271" r="4" fill="#22c55e" />
      <text x="370" y="274" fill="#e2e8f0" fontSize="7.8" fontFamily="monospace">RUN/STOP</text>
      <circle cx="360" cy="287" r="4" fill="#475569" />
      <text x="370" y="290" fill="#94a3b8" fontSize="7.8" fontFamily="monospace">ERROR</text>
      <circle cx="360" cy="303" r="4" fill="#f59e0b" />
      <text x="370" y="306" fill="#fde68a" fontSize="7.8" fontFamily="monospace">MAINT</text>

      {/* Plug-in Signal Board CB 1241 RS485 (Center Front) */}
      <rect x="440" y="254" width="154" height="128" rx="5" fill="#172554" stroke="#38bdf8" strokeWidth="1.8" />
      <rect x="440" y="254" width="154" height="22" rx="4" fill="#0284c7" />
      <text x="517" y="269" textAnchor="middle" fill="#ffffff" fontSize="9.2" fontWeight="700" fontFamily="monospace">
        CB 1241 (RS485)
      </text>
      <text x="517" y="288" textAnchor="middle" fill="#bae6fd" fontSize="7.7" fontFamily="monospace">
        6ES7 241-1CH30-1XB0
      </text>
      {/* TX / RX LEDs */}
      <circle cx="460" cy="302" r="3.5" fill="#fbbf24" />
      <text x="468" y="305" fill="#fde68a" fontSize="7.5" fontFamily="monospace">TX</text>
      <circle cx="496" cy="302" r="3.5" fill="#34d399" />
      <text x="504" y="305" fill="#a7f3d0" fontSize="7.5" fontFamily="monospace">RX</text>
      <text x="526" y="305" fill="#94a3b8" fontSize="7.2" fontFamily="monospace">9600 8N1</text>

      {/* CB 1241 Bottom Screw Terminal Block */}
      <rect x="448" y="324" width="138" height="48" rx="3" fill="#064e3b" stroke="#fbbf24" strokeWidth="1.2" />
      {[
        { x: 458, t: 'M', sub: 'SGND' },
        { x: 484, t: 'T/RA', sub: 'D+(A)' },
        { x: 514, t: 'T/RB', sub: 'D-(B)' },
        { x: 544, t: 'RTS', sub: 'TR' },
        { x: 568, t: 'R', sub: '120Ω' },
      ].map((pin) => (
        <g key={pin.t}>
          <circle cx={pin.x} cy="336" r="3.2" fill="#fde68a" stroke="#0f172a" />
          <text x={pin.x} y="351" textAnchor="middle" fill="#ffffff" fontSize="7.2" fontWeight="700" fontFamily="monospace">
            {pin.t}
          </text>
          <text x={pin.x} y="363" textAnchor="middle" fill="#a7f3d0" fontSize="6.4" fontFamily="monospace">
            {pin.sub}
          </text>
        </g>
      ))}

      {/* CPU I/O LED Strip */}
      <rect x="346" y="324" width="84" height="58" rx="4" fill={chassisSub} stroke="#334155" />
      <text x="388" y="340" textAnchor="middle" fill="#94a3b8" fontSize="7.6" fontWeight="700" fontFamily="monospace">
        DI / DO LED
      </text>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <circle cx={354 + i * 11} cy="353" r="2.3" fill={i < 5 ? '#34d399' : '#475569'} />
          <circle cx={354 + i * 11} cy="368" r="2.3" fill={i < 4 ? '#fbbf24' : '#475569'} />
        </g>
      ))}

      {/* PROFINET RJ45 X1 P1 Port at Bottom Left of CPU */}
      <rect x="346" y="394" width="78" height="34" rx="3" fill="#172554" stroke="#38bdf8" strokeWidth="1.5" />
      <rect x="355" y="401" width="22" height="18" rx="2" fill="#020617" stroke="#38bdf8" />
      <text x="401" y="408" textAnchor="middle" fill="#38bdf8" fontSize="7.4" fontWeight="700" fontFamily="monospace">
        X1 P1
      </text>
      <text x="401" y="420" textAnchor="middle" fill="#e2e8f0" fontSize="6.8" fontFamily="monospace">
        RJ45
      </text>

      {/* Bottom Terminal Strip CPU (10DO Relay) */}
      <rect x="434" y="422" width="166" height="30" rx="3" fill="#78350f" stroke="#fbbf24" strokeWidth="1.2" />
      {[
        { x: 446, t: '1L' },
        { x: 464, t: 'Q0.0' },
        { x: 486, t: 'Q0.3' },
        { x: 510, t: '2L' },
        { x: 530, t: 'Q0.4' },
        { x: 556, t: 'Q0.7' },
        { x: 582, t: 'Q1.1' },
      ].map((p) => (
        <g key={p.t}>
          <circle cx={p.x} cy="444" r="2.5" fill="#fde68a" />
          <text x={p.x} y="434" textAnchor="middle" fill="#fef3c7" fontSize="6.7" fontWeight="700" fontFamily="monospace">
            {p.t}
          </text>
        </g>
      ))}

      {/* Expansion Bus Ribbon Bridge */}
      <rect x="608" y="294" width="14" height="44" fill="#334155" stroke="#64748b" />

      {/* SM 1223 16DI/16DO RLY Chassis */}
      <rect x="622" y="178" width="206" height="278" rx="7" fill={chassisFill} stroke={chassisBorder} strokeWidth="2.2" />
      {/* Top Terminal Strip SM1223 (DI I1.6..I2.7) */}
      <rect x="630" y="182" width="190" height="30" rx="3" fill="#065f46" stroke="#34d399" strokeWidth="1.2" />
      {[
        { x: 642, t: '1M' },
        { x: 666, t: 'I1.6' },
        { x: 696, t: 'I2.1' },
        { x: 726, t: 'I2.2' },
        { x: 758, t: 'I2.7' },
        { x: 794, t: 'SP' },
      ].map((p) => (
        <g key={p.t}>
          <circle cx={p.x} cy="190" r="2.5" fill="#e2e8f0" />
          <text x={p.x} y="206" textAnchor="middle" fill="#ecfdf5" fontSize="6.8" fontWeight="700" fontFamily="monospace">
            {p.t}
          </text>
        </g>
      ))}

      <text x="636" y="232" fill="#34d399" fontSize="10.8" fontWeight="700" fontFamily="monospace">
        SM 1223 (16DI/16DO)
      </text>
      <text x="636" y="246" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
        6ES7 223-1PL32-0XB0
      </text>

      <rect x="636" y="258" width="178" height="148" rx="4" fill={chassisSub} stroke="#334155" />
      <text x="646" y="277" fill="#a7f3d0" fontSize="8.4" fontWeight="700" fontFamily="monospace">
        DI MỞ RỘNG (I1.6 – I2.7):
      </text>
      <text x="646" y="294" fill="#cbd5e1" fontSize="8" fontFamily="sans-serif">
        • Phao cạn 4 bồn ChT01–04
      </text>
      <text x="646" y="309" fill="#cbd5e1" fontSize="8" fontFamily="sans-serif">
        • Báo Trip Rơ-le nhiệt OL1–18
      </text>
      <line x1="646" y1="322" x2="804" y2="322" stroke="#475569" />
      <text x="646" y="340" fill="#fde68a" fontSize="8.4" fontWeight="700" fontFamily="monospace">
        DO RELAY (Q1.2 – Q2.3):
      </text>
      <text x="646" y="357" fill="#cbd5e1" fontSize="8" fontFamily="sans-serif">
        • FP07A, WP07B, AB04-A/B
      </text>
      <text x="646" y="372" fill="#cbd5e1" fontSize="8" fontFamily="sans-serif">
        • ĐL01–04, Quạt QH, Bơm DP
      </text>
      <text x="646" y="387" fill="#cbd5e1" fontSize="8" fontFamily="sans-serif">
        • Còi / Đèn báo sự cố tủ EP
      </text>

      {/* Bottom Terminal Strip SM1223 (DO Q1.2..Q2.3) */}
      <rect x="630" y="422" width="190" height="30" rx="3" fill="#78350f" stroke="#fbbf24" strokeWidth="1.2" />
      {[
        { x: 642, t: '3L' },
        { x: 666, t: 'Q1.2' },
        { x: 696, t: 'Q1.5' },
        { x: 726, t: 'Q1.6' },
        { x: 756, t: 'Q1.7' },
        { x: 790, t: 'Q2.0-3' },
      ].map((p) => (
        <g key={p.t}>
          <circle cx={p.x} cy="444" r="2.5" fill="#fde68a" />
          <text x={p.x} y="434" textAnchor="middle" fill="#fef3c7" fontSize="6.7" fontWeight="700" fontFamily="monospace">
            {p.t}
          </text>
        </g>
      ))}

      {/* ==================== BOTTOM WIRING: LAN + RS485 DAISY-CHAIN + DO RELAY ==================== */}
      {/* 4. LAN Ethernet Cat6A STP to Kaman HMI */}
      <path d="M 366 428 L 366 492 L 265 492 L 265 538" fill="none" stroke={wireBlue} strokeWidth="2.8" markerEnd="url(#plc5-arr-blue)" />
      <ellipse cx="305" cy="492" rx="6" ry="11" fill="none" stroke={wireBlue} strokeWidth="1.3" />
      <rect x="276" y="466" width="90" height="17" rx="2" fill={bg} stroke={wireBlue} />
      <text x="321" y="478" textAnchor="middle" fill={wireBlue} fontSize="7.8" fontWeight="700" fontFamily="monospace">
        CAT6A STP (T568B)
      </text>

      <rect x="30" y="540" width="265" height="114" rx="4" fill={cardBg} stroke={wireBlue} strokeWidth="1.5" />
      <rect x="30" y="540" width="265" height="24" rx="3" fill={isDark ? '#0c4a6e' : '#0284c7'} />
      <text x="42" y="556" fill="#ffffff" fontSize="9.8" fontWeight="700" fontFamily="monospace">
        4. KẾT NỐI LAN → HMI KAMAN
      </text>
      <text x="42" y="579" fill={textMain} fontSize="9.1" fontWeight="700" fontFamily="monospace">
        PLC: 192.168.0.1 ↔ HMI: 192.168.0.2
      </text>
      <text x="42" y="596" fill={textSub} fontSize="8.8" fontFamily="sans-serif">
        • Giao thức Modbus TCP Server (MB_SERVER)
      </text>
      <text x="42" y="612" fill={textSub} fontSize="8.8" fontFamily="sans-serif">
        • Port 502 · Unit ID 1 · DB14 (40001–40026 · ABCD)
      </text>
      <text x="42" y="629" fill={wireBlue} fontSize="8.6" fontWeight="700" fontFamily="sans-serif">
        • Truyền đồng thời Q_vào + P_điện (kW) + SEC
      </text>
      <text x="42" y="644" fill={textSub} fontSize="8.2" fontFamily="monospace">
        * Cáp dài ~1,5m đi máng tín hiệu cách ly nhiễu
      </text>

      {/* 5. RS485 Daisy-Chain Bus from CB 1241 to FLOWTECH + EM-3P */}
      <path d="M 484 372 L 484 498 L 435 498 L 435 538" fill="none" stroke={wireAmber} strokeWidth="2.4" markerEnd="url(#plc5-arr-amber)" />
      <path d="M 514 372 L 514 504 L 580 504 L 580 538" fill="none" stroke={wireAmber} strokeWidth="2.4" markerEnd="url(#plc5-arr-amber)" />
      {/* Shielding loop + Terminator */}
      <ellipse cx="484" cy="482" rx="18" ry="6" fill="none" stroke={wireAmber} strokeWidth="1.3" />
      <rect x="442" y="468" width="114" height="17" rx="2" fill={bg} stroke={wireAmber} />
      <text x="499" y="480" textAnchor="middle" fill={wireAmber} fontSize="7.7" fontWeight="700" fontFamily="monospace">
        RS485 LiYCY 2×0,5 + 120Ω
      </text>

      {/* Slave 1: FLOWTECH R250 RS485 */}
      <g className="cursor-pointer" onClick={() => jump('FLOWTECH')}>
        <rect x="310" y="540" width="224" height="114" rx="4" fill={cardBg} stroke={wireAmber} strokeWidth="1.5" />
        <rect x="310" y="540" width="224" height="24" rx="3" fill={isDark ? '#78350f' : '#d97706'} />
        <text x="320" y="556" fill="#ffffff" fontSize="9.3" fontWeight="700" fontFamily="monospace">
          5A. ĐỒNG HỒ NƯỚC THẢI (RS485)
        </text>
        <text x="320" y="579" fill={wireAmber} fontSize="9.1" fontWeight="700" fontFamily="monospace">
          FLOWTECH R250 · Slave ID: 01
        </text>
        <text x="320" y="596" fill={textMain} fontSize="8.8" fontFamily="sans-serif">
          • A(+) → T/RA · B(-) → T/RB · SGND → M
        </text>
        <text x="320" y="612" fill={textSub} fontSize="8.6" fontFamily="monospace">
          9600 bps · 8-N-1 · Modbus RTU
        </text>
        <text x="320" y="628" fill={wireBlue} fontSize="8.6" fontWeight="700" fontFamily="sans-serif">
          • Đọc Q (m³/h), Q_ngày (m³/ng), Tổng m³
        </text>
        <text x="320" y="644" fill={textSub} fontSize="8.2" fontFamily="sans-serif">
          → Lưu DB10.DBD0..8 / DB14 (Cảnh &gt;52,8 m³)
        </text>
      </g>

      {/* Daisy-chain jump between Slave 1 & Slave 2 */}
      <line x1="534" y1="596" x2="548" y2="596" stroke={wireAmber} strokeWidth="2.4" />

      {/* Slave 2: Power Meter EM-3P RS485 */}
      <g className="cursor-pointer" onClick={() => jump('EP')}>
        <rect x="548" y="540" width="224" height="114" rx="4" fill={cardBg} stroke={wireAmber} strokeWidth="1.5" />
        <rect x="548" y="540" width="224" height="24" rx="3" fill={isDark ? '#78350f' : '#d97706'} />
        <text x="558" y="556" fill="#ffffff" fontSize="9.3" fontWeight="700" fontFamily="monospace">
          5B. ĐỒNG HỒ ĐIỆN TỦ EP (RS485)
        </text>
        <text x="558" y="579" fill={wireAmber} fontSize="9.1" fontWeight="700" fontFamily="monospace">
          ĐỒNG HỒ ĐA NĂNG EM-3P · ID: 02
        </text>
        <text x="558" y="596" fill={textMain} fontSize="8.8" fontFamily="sans-serif">
          • Đo 3P qua 3×CT 100/5A · R_cuối 120Ω
        </text>
        <text x="558" y="612" fill={textSub} fontSize="8.6" fontFamily="monospace">
          9600 bps · 8-N-1 · A(+) / B(-) / SGND
        </text>
        <text x="558" y="628" fill={wireGreen} fontSize="8.6" fontWeight="700" fontFamily="sans-serif">
          • Đọc P (kW), E (kWh), I_pha, U, cosφ
        </text>
        <text x="558" y="644" fill={textSub} fontSize="8.2" fontFamily="sans-serif">
          → Tính SEC = kWh/m³ tối ưu vận hành
        </text>
      </g>

      {/* 6. Relay DO Output Block */}
      <path d="M 730 452 L 730 492 L 826 492 L 826 538" fill="none" stroke={wireRed} strokeWidth="2.2" />
      <rect x="786" y="540" width="150" height="114" rx="4" fill={cardBg} stroke={wireRed} strokeWidth="1.4" />
      <text x="796" y="558" fill={wireRed} fontSize="9.4" fontWeight="700" fontFamily="monospace">
        6. NGÕ RA RELAY (DO)
      </text>
      <text x="796" y="576" fill={textMain} fontSize="8.6" fontFamily="sans-serif">
        • Q0.0–Q2.3 → Cầu X3
      </text>
      <text x="796" y="592" fill={textMain} fontSize="8.6" fontFamily="sans-serif">
        • 18 Cuộn K (DOL 220V)
      </text>
      <text x="796" y="608" fill={textMain} fontSize="8.6" fontFamily="sans-serif">
        • 4 Relay R1–R4 (ĐL01–04)
      </text>
      <text x="796" y="624" fill={textSub} fontSize="8.3" fontFamily="monospace">
        Cáp CV 0,75mm² Đỏ/Đen
      </text>
      <text x="796" y="642" fill={wireRed} fontSize="8.2" fontWeight="700" fontFamily="sans-serif">
        * Cắt cứng qua OL 95-96
      </text>

      {/* ==================== RIGHT COLUMN: GENERAL NOTES & INSTRUCTIONS ==================== */}
      <rect x="954" y="88" width="336" height="566" rx="5" fill={cardBg} stroke={frameStroke} strokeWidth="1.4" />
      <rect x="954" y="88" width="336" height="28" rx="4" fill={isDark ? '#1e293b' : '#0f172a'} />
      <text x="968" y="106" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        CHÚ THÍCH KỸ THUẬT &amp; HƯỚNG DẪN LẮP ĐẶT
      </text>

      <text x="968" y="136" fill={wireBlue} fontSize="9.8" fontWeight="700" fontFamily="monospace">
        GENERAL NOTES (QUY CÁCH ĐẤU NỐI PLC):
      </text>
      <text x="968" y="155" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        1. Nguồn nuôi 24VDC cấp cho CPU 1214C &amp; phao mức
      </text>
      <text x="968" y="170" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        dùng dây mềm CV 2×1,0 mm², qua MCB 2P-4A độc lập.
      </text>
      <text x="968" y="189" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        2. Tuyến Bus RS485 (CB 1241 ↔ FLOWTECH ↔ EM-3P)
      </text>
      <text x="968" y="204" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        bắt buộc dùng cáp xoắn đôi có giáp chống nhiễu LiYCY
      </text>
      <text x="968" y="219" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        2×0,5 mm²; giáp nối đất PE 1 đầu duy nhất tại tủ EP.
      </text>
      <text x="968" y="238" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        3. Đấu nối tiếp theo kiểu Daisy-Chain (không đấu hình sao);
      </text>
      <text x="968" y="253" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        gắn điện trở đầu cuối 120 Ω tại CB 1241 và thiết bị cuối.
      </text>
      <text x="968" y="272" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        4. Không đi chung dây RS485 / 4–20mA với cáp động lực
      </text>
      <text x="968" y="287" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        3P-380VAC trong cùng ống hoặc máng (cách ≥ 150 mm).
      </text>

      <line x1="968" y1="302" x2="1276" y2="302" stroke={gridSub} />
      <text x="968" y="322" fill={wireGreen} fontSize="9.8" fontWeight="700" fontFamily="monospace">
        LẮP ĐẶT &amp; CÀI ĐẶT TIA PORTAL (T&amp;C):
      </text>
      <text x="968" y="341" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        B1. Gắn PLC &amp; SM1223 trên thanh DIN 35 mm tủ EP;
      </text>
      <text x="968" y="356" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        cắm chặt card CB 1241 RS485 vào khe mặt trước CPU.
      </text>
      <text x="968" y="375" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        B2. Cấu hình IP tĩnh 192.168.0.1/24; gọi khối
      </text>
      <text x="968" y="390" fill={wireBlue} fontSize="8.5" fontWeight="700" fontFamily="monospace">
        MB_SERVER (Port 502 · Unit ID 1 · DB14 Non-Opt).
      </text>
      <text x="968" y="409" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        B3. Gọi khối MB_COMM_LOAD (9600, 8N1) &amp; MB_MASTER
      </text>
      <text x="968" y="424" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        luân phiên đọc ID 1 (FLOWTECH) &amp; ID 2 (EM-3P) mỗi 500ms.
      </text>
      <text x="968" y="443" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        B4. Ánh xạ dữ liệu chuẩn hóa vào DB14 (40001–40026)
      </text>
      <text x="968" y="458" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        để HMI Kaman KIH-G070-W đọc/ghi tức thì qua Port 502.
      </text>

      <line x1="968" y1="474" x2="1276" y2="474" stroke={gridSub} />
      <rect x="968" y="486" width="308" height="154" rx="4" fill={isDark ? '#0f172a' : '#f0f9ff'} stroke={wireBlue} />
      <text x="980" y="505" fill={wireBlue} fontSize="9.6" fontWeight="700" fontFamily="monospace">
        CƠ SỞ TỐI ƯU HÓA VẬN HÀNH TRẠM XLNT:
      </text>
      <text x="980" y="524" fill={textMain} fontSize="8.7" fontFamily="sans-serif">
        • Tính suất tiêu hao điện riêng SEC = kWh / m³ nước thải
      </text>
      <text x="980" y="539" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        theo thời gian thực (mục tiêu chuẩn ≤ 0,85–1,10 kWh/m³).
      </text>
      <text x="980" y="558" fill={textMain} fontSize="8.7" fontFamily="sans-serif">
        • Đối chiếu công suất kW với khung giờ cao điểm EVN
      </text>
      <text x="980" y="573" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        (17h30–22h30 T2–T7): ưu tiên bơm tách bùn/rửa lọc ngoài giờ.
      </text>
      <text x="980" y="592" fill={textMain} fontSize="8.7" fontFamily="sans-serif">
        • Cảnh báo sớm khi kW bơm tăng bất thường (nghẹt cánh)
      </text>
      <text x="980" y="607" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        hoặc Q_vào tụt dù dòng bơm vẫn cao (lỏng khớp / rò bypass).
      </text>
      <text x="980" y="627" fill={wireGreen} fontSize="8.5" fontWeight="700" fontFamily="monospace">
        → Tự động bật Eco đêm AB04 khi Q_ngày &lt; 60% tải.
      </text>

      {/* ==================== BOTTOM NOTES & TCVN TITLE BLOCK ==================== */}
      <rect x="28" y="684" width="760" height="108" rx="4" fill={cardBg} stroke={gridSub} />
      <text x="40" y="703" fill={textMain} fontSize="10.2" fontWeight="700" fontFamily="sans-serif">
        QUY CHUẨN KIỂM TRA TRƯỚC KHI ĐÓNG ĐIỆN PLC S7-1200 &amp; MẠNG RS485:
      </text>
      <text x="40" y="721" fill={textSub} fontSize="9.1" fontFamily="sans-serif">
        1. Đo điện áp nguồn PSU đạt 24,0 ± 0,5 VDC; kiểm tra không chạm chập 24V/0V trước khi cắm cầu đấu xanh PLC.
      </text>
      <text x="40" y="738" fill={textSub} fontSize="9.1" fontFamily="sans-serif">
        2. Kiểm tra đúng cực tính A(+)/B(-) trên cả CB 1241, FLOWTECH R250 (ID 1) và Đồng hồ điện EM-3P (ID 2); LED RX nhấp nháy đều.
      </text>
      <text x="40" y="755" fill={textSub} fontSize="9.1" fontFamily="sans-serif">
        3. Đối chiếu thông số tức thời trên Watch Table TIA Portal: DB10.DBD0 (m³/h) khớp màn hình FLOWTECH; DB14.DBD32 (kW) khớp mặt công tơ EM.
      </text>
      <text x="40" y="772" fill={wireBlue} fontSize="9" fontWeight="600" fontFamily="monospace">
        * Dự phòng kép: Nếu cáp RS485 FLOWTECH đứt, PLC tự chuyển sang đọc AI0 (IW64 4–20mA) và báo Alarm cảnh báo đứt dây RS485.
      </text>

      <rect x="802" y="684" width="490" height="108" fill={cardBg} stroke={frameStroke} strokeWidth="1.5" />
      <line x1="802" y1="712" x2="1292" y2="712" stroke={frameStroke} />
      <line x1="802" y1="744" x2="1292" y2="744" stroke={frameStroke} />
      <line x1="802" y1="768" x2="1292" y2="768" stroke={frameStroke} />
      <line x1="1080" y1="744" x2="1080" y2="792" stroke={frameStroke} />
      <text x="812" y="702" fill={textMain} fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        DỰ ÁN: {PROJECT_INFO.projectName.toUpperCase()}
      </text>
      <text x="812" y="726" fill={textMain} fontSize="10" fontWeight="700" fontFamily="sans-serif">
        HẠNG MỤC: TỦ ĐIỆN ĐIỀU KHIỂN PLC S7-1200 (EP)
      </text>
      <text x="812" y="739" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Tên bản vẽ: Chi tiết đấu nối phần cứng PLC &amp; Bus RS485
      </text>
      <text x="812" y="760" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Đơn vị: {PROJECT_INFO.contractor}
      </text>
      <text x="812" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Tiêu chuẩn: IEC 61131-3 · RS485 Modbus RTU
      </text>
      <text x="1090" y="760" fill={wireBlue} fontSize="10" fontWeight="700" fontFamily="monospace">
        SỐ HIỆU: {PROJECT_INFO.drawingCode}-PLC-05
      </text>
      <text x="1090" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        TỶ LỆ: NTS · TỜ 05/06
      </text>
    </svg>
  );
};

/**
 * TỜ 06: BẢN VẼ CHI TIẾT ĐẤU NỐI MẶT SAU & CỔNG GIAO TIẾP IOT HMI KAMAN KIH-G070-W
 * Hiển thị chi tiết mặt sau HMI Kaman KIH-G070-W, kích thước khoét lỗ 192×138 mm, sơ đồ chân LAN RJ45,
 * COM1 RS485 (Pin 1/6/5), nguồn 24VDC, USB, Wi-Fi Cloud & chỉ tiêu tối ưu điện/nước.
 */
export const KamanHmiHardwareWiringSvg: React.FC<HardwareDetailSvgProps> = ({
  theme,
  svgRef,
  onSelectEntity,
}) => {
  const isDark = theme === 'dark-studio';
  const bg = isDark ? '#0b1220' : '#ffffff';
  const frameStroke = isDark ? '#334155' : '#0f172a';
  const gridSub = isDark ? '#1e293b' : '#e2e8f0';
  const textMain = isDark ? '#f1f5f9' : '#0f172a';
  const textSub = isDark ? '#94a3b8' : '#475569';
  const cardBg = isDark ? '#111c32' : '#f8fafc';
  const wireRed = isDark ? '#f87171' : '#dc2626';
  const wireBlue = isDark ? '#38bdf8' : '#0284c7';
  const wireGreen = isDark ? '#34d399' : '#059669';
  const wireAmber = isDark ? '#fbbf24' : '#d97706';
  const wirePurple = isDark ? '#c084fc' : '#7c3aed';
  const chassisFill = '#0f172a';
  const chassisBorder = isDark ? '#475569' : '#334155';

  const jump = (id?: string) => {
    if (id && onSelectEntity) onSelectEntity(id);
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1320 820"
      className="w-full h-auto block select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <marker id="kmn6-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wireBlue} />
        </marker>
        <marker id="kmn6-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wireAmber} />
        </marker>
      </defs>

      {/* Outer CAD Sheet Frame */}
      <rect x="0" y="0" width="1320" height="820" fill={bg} />
      <rect x="12" y="12" width="1296" height="796" fill="none" stroke={frameStroke} strokeWidth="2" />
      <rect x="18" y="18" width="1284" height="784" fill="none" stroke={gridSub} strokeWidth="0.8" />

      {/* Header Strip */}
      <text x="32" y="42" fill={textMain} fontSize="14" fontWeight="700" fontFamily="sans-serif">
        TỜ 06 · BẢN VẼ CHI TIẾT ĐẤU NỐI MẶT SAU &amp; CỔNG GIAO TIẾP IOT HMI KAMAN KIH-G070-W
      </text>
      <text x="32" y="59" fill={textSub} fontSize="10.2" fontFamily="monospace">
        Chi tiết chân LAN RJ45 ↔ S7-1200 · COM1 RS485 (Pin 1/6/5) · Nguồn 24VDC · Khoét lỗ tủ 192×138 mm · Hiển thị Lưu lượng &amp; Điện năng
      </text>
      <rect x="1030" y="25" width="256" height="32" rx="4" fill={isDark ? '#78350f' : '#fffbeb'} stroke={wireAmber} />
      <text x="1158" y="45" textAnchor="middle" fill={wireAmber} fontSize="11" fontWeight="700" fontFamily="monospace">
        MÃ BẢN VẼ: {PROJECT_INFO.drawingCode}-KMN-06
      </text>
      <line x1="18" y1="68" x2="1302" y2="68" stroke={gridSub} strokeWidth="1" />

      {/* ==================== LEFT COLUMN: CABLE CONNECTIONS TO KAMAN HMI ==================== */}
      {/* 1. Ethernet Cat6A STP to PLC S7-1200 */}
      <g className="cursor-pointer" onClick={() => jump('EP')}>
        <rect x="30" y="92" width="265" height="122" rx="4" fill={cardBg} stroke={wireBlue} strokeWidth="1.5" />
        <rect x="30" y="92" width="265" height="24" rx="3" fill={isDark ? '#0c4a6e' : '#0284c7'} />
        <text x="42" y="108" fill="#ffffff" fontSize="9.8" fontWeight="700" fontFamily="monospace">
          1. CÁP ETHERNET → PLC S7-1200
        </text>
        <text x="42" y="131" fill={textMain} fontSize="9.1" fontWeight="700" fontFamily="monospace">
          CAT 6A STP (Bấm thẳng T568B)
        </text>
        <text x="42" y="147" fill={textSub} fontSize="8.8" fontFamily="sans-serif">
          • Từ RJ45 KIH-G070-W (192.168.0.2)
        </text>
        <text x="42" y="162" fill={textSub} fontSize="8.8" fontFamily="sans-serif">
          → Cổng X1 P1 CPU 1214C (192.168.0.1)
        </text>
        <text x="42" y="179" fill={wireBlue} fontSize="8.6" fontWeight="700" fontFamily="monospace">
          • Modbus TCP Master (Port 502 · Unit ID 1)
        </text>
        <text x="42" y="196" fill={textSub} fontSize="8.3" fontFamily="sans-serif">
          • Đồng bộ Q_vào, kW, kWh, SEC &amp; 18 bơm
        </text>
      </g>
      <path d="M 295 162 L 424 162 L 424 236" fill="none" stroke={wireBlue} strokeWidth="2.8" markerStart="url(#kmn6-arr-blue)" markerEnd="url(#kmn6-arr-blue)" />
      <ellipse cx="332" cy="162" rx="6" ry="12" fill="none" stroke={wireBlue} strokeWidth="1.3" />
      <rect x="308" y="135" width="90" height="17" rx="2" fill={bg} stroke={wireBlue} />
      <text x="353" y="147" textAnchor="middle" fill={wireBlue} fontSize="7.8" fontWeight="700" fontFamily="monospace">
        CAT 6A ETHERNET
      </text>

      {/* 2. DC24V Power Supply */}
      <g className="cursor-pointer" onClick={() => jump('EP')}>
        <rect x="30" y="232" width="265" height="114" rx="4" fill={cardBg} stroke={wireRed} strokeWidth="1.4" />
        <rect x="30" y="232" width="265" height="24" rx="3" fill={isDark ? '#7f1d1d' : '#dc2626'} />
        <text x="42" y="248" fill="#ffffff" fontSize="9.8" fontWeight="700" fontFamily="monospace">
          2. NGUỒN NUÔI DC24V (CẦU ĐẤU X1)
        </text>
        <text x="42" y="271" fill={textMain} fontSize="9" fontFamily="sans-serif">
          • PSU 24VDC/5A → Cầu chì 2A → HMI
        </text>
        <text x="42" y="287" fill={textSub} fontSize="8.7" fontFamily="monospace">
          Chân +24V (Đỏ/01) · 0V (Trắng/02)
        </text>
        <text x="42" y="303" fill={textSub} fontSize="8.7" fontFamily="monospace">
          Chân FG → Thanh tiếp địa PE tủ EP
        </text>
        <text x="42" y="320" fill={wireRed} fontSize="8.6" fontWeight="700" fontFamily="monospace">
          Cáp CV 2×1,0 mm² + PE 1×1,5 mm²
        </text>
        <text x="42" y="335" fill={textSub} fontSize="8.2" fontFamily="sans-serif">
          * Công suất 4,2W · Dải điện áp 10,8–28 VDC
        </text>
      </g>
      <path d="M 295 282 L 382 282" fill="none" stroke={wireRed} strokeWidth="2.4" />
      <path d="M 295 296 L 382 296" fill="none" stroke={textMain} strokeWidth="2" />
      <path d="M 295 310 L 382 310" fill="none" stroke={wireGreen} strokeWidth="1.8" strokeDasharray="3,2" />
      <rect x="305" y="258" width="70" height="17" rx="2" fill={bg} stroke={wireRed} />
      <text x="340" y="270" textAnchor="middle" fill={wireRed} fontSize="7.6" fontWeight="700" fontFamily="monospace">
        24VDC · 2A
      </text>

      {/* 3. COM1 RS485 Bus (Power Meter EM-3P & FLOWTECH Backup/Direct) */}
      <g className="cursor-pointer" onClick={() => jump('FLOWTECH')}>
        <rect x="30" y="364" width="265" height="162" rx="4" fill={cardBg} stroke={wireAmber} strokeWidth="1.5" />
        <rect x="30" y="364" width="265" height="24" rx="3" fill={isDark ? '#78350f' : '#d97706'} />
        <text x="42" y="380" fill="#ffffff" fontSize="9.6" fontWeight="700" fontFamily="monospace">
          3. CỔNG COM1 (DB9 RS485 MODBUS RTU)
        </text>
        <text x="42" y="403" fill={wireAmber} fontSize="9" fontWeight="700" fontFamily="monospace">
          Pin 1: RS485 A(+) · Pin 6: B(-) · Pin 5: SGND
        </text>
        <text x="42" y="420" fill={textMain} fontSize="8.8" fontFamily="sans-serif">
          • Cáp LiYCY 2×0,5 mm² (Shielded Twisted Pair)
        </text>
        <text x="42" y="436" fill={textMain} fontSize="8.8" fontFamily="sans-serif">
          • Đấu dự phòng/trực tiếp tới Đồng hồ điện
        </text>
        <text x="42" y="451" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
          EM-3P (ID 2) &amp; Đồng hồ FLOWTECH (ID 1)
        </text>
        <text x="42" y="467" fill={wireGreen} fontSize="8.5" fontWeight="700" fontFamily="sans-serif">
          • Kiến trúc chuẩn: PLC CB1241 làm Master
        </text>
        <text x="42" y="482" fill={textSub} fontSize="8.3" fontFamily="sans-serif">
          (hoặc gạt sang COM1 HMI nếu chạy độc lập)
        </text>
        <text x="42" y="499" fill={wirePurple} fontSize="8.4" fontWeight="700" fontFamily="monospace">
          • COM0 dự phòng cảm biến DO/pH online
        </text>
        <text x="42" y="515" fill={textSub} fontSize="8.1" fontFamily="monospace">
          9600 bps · 8 Data · No Parity · 1 Stop · 120Ω
        </text>
      </g>
      <path d="M 295 436 L 382 436" fill="none" stroke={wireAmber} strokeWidth="2.5" markerEnd="url(#kmn6-arr-amber)" />
      <ellipse cx="332" cy="436" rx="6" ry="12" fill="none" stroke={wireAmber} strokeWidth="1.3" />
      <rect x="302" y="409" width="76" height="17" rx="2" fill={bg} stroke={wireAmber} />
      <text x="340" y="421" textAnchor="middle" fill={wireAmber} fontSize="7.6" fontWeight="700" fontFamily="monospace">
        LiYCY 2×0,5
      </text>

      {/* 4. Wi-Fi & USB Host/Type-C */}
      <rect x="30" y="544" width="265" height="110" rx="4" fill={cardBg} stroke={wirePurple} strokeWidth="1.4" />
      <rect x="30" y="544" width="265" height="24" rx="3" fill={isDark ? '#4c1d95' : '#7c3aed'} />
      <text x="42" y="560" fill="#ffffff" fontSize="9.6" fontWeight="700" fontFamily="monospace">
        4. WI-FI CLOUD &amp; CỔNG USB (CSV/DEBUG)
      </text>
      <text x="42" y="582" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        • Wi-Fi 2,4 GHz → VLAN IoT TTTM (≥ -70 dBm)
      </text>
      <text x="42" y="598" fill={wirePurple} fontSize="8.7" fontWeight="700" fontFamily="sans-serif">
        → EdgeAccess2 / M-IoT (Xem VNC &amp; Nạp PLC)
      </text>
      <text x="42" y="615" fill={textMain} fontSize="8.8" fontFamily="sans-serif">
        • USB-A Host: Cắm USB xuất báo cáo CSV
      </text>
      <text x="42" y="631" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        • USB Type-C: Nạp Kaman Designer 2 tại tủ EP
      </text>
      <text x="42" y="645" fill={textSub} fontSize="8.2" fontFamily="monospace">
        * Bộ nhớ 4 GB eMMC lưu Trend ≥ 365 ngày
      </text>
      <path d="M 295 574 L 382 574" fill="none" stroke={wirePurple} strokeWidth="2" strokeDasharray="4,2" />

      {/* ==================== CENTER HARDWARE CHASSIS: KAMAN KIH-G070-W REAR VIEW ==================== */}
      {/* Outer Bezel Dimension Guides */}
      <line x1="382" y1="158" x2="382" y2="180" stroke={wireBlue} strokeWidth="1" />
      <line x1="900" y1="158" x2="900" y2="180" stroke={wireBlue} strokeWidth="1" />
      <line x1="382" y1="168" x2="900" y2="168" stroke={wireBlue} strokeWidth="1.2" />
      <rect x="556" y="158" width="170" height="20" rx="3" fill={bg} stroke={wireBlue} />
      <text x="641" y="172" textAnchor="middle" fill={wireBlue} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        MẶT NGOÀI: 204 × 150 × 37 mm
      </text>

      {/* Main Dark Rear Housing */}
      <rect x="382" y="192" width="518" height="404" rx="14" fill={chassisFill} stroke={chassisBorder} strokeWidth="2.5" />
      {/* Cutout dashed line */}
      <rect x="402" y="210" width="478" height="368" rx="8" fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="6,4" />
      <text x="641" y="566" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
        KÍCH THƯỚC KHOÉT LỖ CÁNH TỦ EP: 192 × 138 mm (4× NGÀM SIẾT IP65)
      </text>

      {/* 4 Corner Mounting Clamp Ears */}
      {[
        { x: 374, y: 208 },
        { x: 898, y: 208 },
        { x: 374, y: 562 },
        { x: 898, y: 562 },
      ].map((c, idx) => (
        <g key={idx}>
          <rect x={c.x} y={c.y} width="10" height="18" rx="2" fill="#64748b" stroke="#cbd5e1" strokeWidth="0.8" />
          <circle cx={c.x + 5} cy={c.y + 9} r="2.2" fill="#0f172a" />
        </g>
      ))}

      {/* Center Brand & Nameplate */}
      <text x="641" y="246" textAnchor="middle" fill="#fbbf24" fontSize="16" fontWeight="700" fontFamily="sans-serif">
        KAMAN · GENERAL IoT HMI
      </text>
      <text x="641" y="266" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700" fontFamily="monospace">
        Model: KIH-G070-W (Rear Terminal View)
      </text>
      <text x="641" y="283" textAnchor="middle" fill="#94a3b8" fontSize="9.2" fontFamily="monospace">
        7&quot; TFT 1024×600 · ARM Dual-Core 1GHz · 256MB RAM · 4GB eMMC
      </text>

      {/* Top RJ45 Ethernet LAN Port */}
      <rect x="406" y="196" width="66" height="44" rx="4" fill="#172554" stroke="#38bdf8" strokeWidth="1.8" />
      <rect x="424" y="206" width="30" height="22" rx="2" fill="#020617" stroke="#38bdf8" />
      <circle cx="429" cy="211" r="2" fill="#22c55e" />
      <circle cx="449" cy="211" r="2" fill="#fbbf24" />
      <text x="439" y="253" textAnchor="middle" fill="#38bdf8" fontSize="8.2" fontWeight="700" fontFamily="monospace">
        LAN RJ45
      </text>

      {/* Top Wi-Fi Status Badge & Dip/Reset */}
      <rect x="758" y="216" width="108" height="48" rx="4" fill="#2e1065" stroke="#c084fc" strokeWidth="1.4" />
      <text x="812" y="236" textAnchor="middle" fill="#e9d5ff" fontSize="9" fontWeight="700" fontFamily="monospace">
        WI-FI 2,4GHz
      </text>
      <text x="812" y="251" textAnchor="middle" fill="#c084fc" fontSize="7.6" fontFamily="monospace">
        EdgeAccess2 IoT
      </text>

      {/* Left-side Terminal 1: DC 24V Power Block */}
      <rect x="386" y="268" width="94" height="58" rx="4" fill="#064e3b" stroke="#f87171" strokeWidth="1.5" />
      <text x="433" y="281" textAnchor="middle" fill="#fecaca" fontSize="7.6" fontWeight="700" fontFamily="monospace">
        POWER 24VDC
      </text>
      {[
        { y: 290, label: '+24V', col: '#f87171' },
        { y: 302, label: '0V', col: '#e2e8f0' },
        { y: 314, label: 'FG', col: '#34d399' },
      ].map((pin) => (
        <g key={pin.label}>
          <circle cx="398" cy={pin.y} r="3.2" fill={pin.col} stroke="#0f172a" />
          <text x="410" y={pin.y + 3} fill="#ffffff" fontSize="8" fontWeight="700" fontFamily="monospace">
            {pin.label}
          </text>
        </g>
      ))}

      {/* Left-side Terminal 2: COM1 / COM0 DB9 RS485 */}
      <rect x="386" y="346" width="112" height="122" rx="4" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.6" />
      <text x="442" y="362" textAnchor="middle" fill="#fde68a" fontSize="8.2" fontWeight="700" fontFamily="monospace">
        COM1 / COM0 (DB9)
      </text>
      {/* DB9 Trapezoid outline */}
      <polygon points="400,374 446,374 440,418 406,418" fill="#020617" stroke="#fbbf24" strokeWidth="1.3" />
      {[408, 416, 424, 432, 440].map((px, i) => (
        <circle key={i} cx={px} cy="388" r="2.2" fill={i === 0 || i === 4 ? '#fbbf24' : '#64748b'} />
      ))}
      {[412, 420, 428, 436].map((px, i) => (
        <circle key={i} cx={px} cy="404" r="2.2" fill={i === 0 ? '#fbbf24' : '#64748b'} />
      ))}
      <text x="400" y="434" fill="#fbbf24" fontSize="7.4" fontWeight="700" fontFamily="monospace">
        Pin 1: RS485 A(+)
      </text>
      <text x="400" y="446" fill="#fbbf24" fontSize="7.4" fontWeight="700" fontFamily="monospace">
        Pin 6: RS485 B(-)
      </text>
      <text x="400" y="458" fill="#cbd5e1" fontSize="7.4" fontFamily="monospace">
        Pin 5: SGND (COM1)
      </text>

      {/* Left-side Terminal 3: USB Host & USB Type-C */}
      <rect x="386" y="486" width="112" height="58" rx="4" fill="#1e293b" stroke="#c084fc" strokeWidth="1.4" />
      <text x="442" y="502" textAnchor="middle" fill="#e9d5ff" fontSize="8" fontWeight="700" fontFamily="monospace">
        USB HOST / TYPE-C
      </text>
      <rect x="398" y="512" width="38" height="20" rx="2" fill="#020617" stroke="#94a3b8" />
      <text x="417" y="525" textAnchor="middle" fill="#e2e8f0" fontSize="7" fontFamily="monospace">USB-A</text>
      <rect x="446" y="514" width="38" height="16" rx="4" fill="#020617" stroke="#c084fc" />
      <text x="465" y="525" textAnchor="middle" fill="#e9d5ff" fontSize="6.6" fontFamily="monospace">Type-C</text>

      {/* Center-Right: Live HMI Screen Preview Block (5 Screens + Telemetry KPI) */}
      <rect x="518" y="302" width="350" height="242" rx="6" fill="#0b1220" stroke="#38bdf8" strokeWidth="1.4" />
      <rect x="518" y="302" width="350" height="24" rx="5" fill="#0369a1" />
      <text x="693" y="318" textAnchor="middle" fill="#ffffff" fontSize="8.8" fontWeight="700" fontFamily="monospace">
        GIAO DIỆN GIÁM SÁT TỐI ƯU VẬN HÀNH (1024×600)
      </text>

      {/* Mini Data Cards inside HMI Preview */}
      <rect x="530" y="336" width="158" height="56" rx="4" fill="#172554" stroke="#38bdf8" />
      <text x="540" y="352" fill="#7dd3fc" fontSize="8" fontWeight="700" fontFamily="monospace">
        LƯU LƯỢNG ĐẦU VÀO (RS485)
      </text>
      <text x="540" y="369" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="monospace">
        2,20 m³/h · 52,8 m³/ng
      </text>
      <text x="540" y="383" fill="#bae6fd" fontSize="7.4" fontFamily="sans-serif">
        FLOWTECH R250 → DB10.DBD0..8
      </text>

      <rect x="698" y="336" width="158" height="56" rx="4" fill="#451a03" stroke="#fbbf24" />
      <text x="708" y="352" fill="#fde68a" fontSize="8" fontWeight="700" fontFamily="monospace">
        CÔNG SUẤT ĐIỆN TỦ EP (RS485)
      </text>
      <text x="708" y="369" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="monospace">
        3,84 kW · I_tb 6,9 A
      </text>
      <text x="708" y="383" fill="#fed7aa" fontSize="7.4" fontFamily="sans-serif">
        Đồng hồ EM-3P → DB14.DBD32..44
      </text>

      <rect x="530" y="402" width="326" height="54" rx="4" fill="#064e3b" stroke="#34d399" />
      <text x="540" y="418" fill="#a7f3d0" fontSize="8.2" fontWeight="700" fontFamily="monospace">
        CHỈ SỐ TỐI ƯU HÓA: SEC = kWh / m³ &amp; BIỂU GIÁ EVN 2026
      </text>
      <text x="540" y="434" fill="#ffffff" fontSize="9.2" fontWeight="700" fontFamily="monospace">
        SEC tức thời: 0,95 kWh/m³ · Giờ cao điểm (17h30–22h30): 4.924 đ
      </text>
      <text x="540" y="448" fill="#d1fae5" fontSize="7.6" fontFamily="sans-serif">
        Cân bằng chạy luân phiên Duty/Standby · Cảnh báo quá dòng / vượt tải
      </text>

      {/* 5 Screen Buttons */}
      <text x="530" y="476" fill="#94a3b8" fontSize="8" fontWeight="700" fontFamily="monospace">
        05 MÀN HÌNH TÍCH HỢP KAMAN DESIGNER 2:
      </text>
      {[
        { id: 'SCR-01', lbl: 'P&ID & Q_vào' },
        { id: 'SCR-02', lbl: 'Duty/Standby' },
        { id: 'SCR-03', lbl: 'Timer & Eco' },
        { id: 'SCR-04', lbl: 'Điện kW & Trend' },
        { id: 'SCR-05', lbl: 'Alarm & Cloud' },
      ].map((s, idx) => {
        const bx = 530 + idx * 66;
        return (
          <g key={s.id}>
            <rect x={bx} y="484" width="62" height="46" rx="3" fill="#1e293b" stroke="#475569" />
            <text x={bx + 31} y="502" textAnchor="middle" fill="#38bdf8" fontSize="7.6" fontWeight="700" fontFamily="monospace">
              {s.id}
            </text>
            <text x={bx + 31} y="518" textAnchor="middle" fill="#e2e8f0" fontSize="6.7" fontFamily="sans-serif">
              {s.lbl}
            </text>
          </g>
        );
      })}

      {/* ==================== RIGHT COLUMN: GENERAL NOTES & MOUNTING INSTRUCTIONS ==================== */}
      <rect x="936" y="88" width="354" height="566" rx="5" fill={cardBg} stroke={frameStroke} strokeWidth="1.4" />
      <rect x="936" y="88" width="354" height="28" rx="4" fill={isDark ? '#78350f' : '#d97706'} />
      <text x="950" y="106" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        HƯỚNG DẪN LẮP ĐẶT &amp; TỐI ƯU HÓA HMI KAMAN
      </text>

      <text x="950" y="136" fill={wireBlue} fontSize="9.8" fontWeight="700" fontFamily="monospace">
        GENERAL NOTES (CÁP &amp; CỔNG KẾT NỐI):
      </text>
      <text x="950" y="155" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        1. Dây nguồn 24VDC cho HMI dùng cáp CV 2×1,0 mm² riêng
      </text>
      <text x="950" y="170" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        qua cầu chì ống 2A; chân FG bắt dây PE 1×1,5 mm² về thanh đồng.
      </text>
      <text x="950" y="189" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        2. Cáp mạng nối HMI ↔ PLC dùng Cat6A STP (bọc giáp)
      </text>
      <text x="950" y="204" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        bấm thẳng T568B; giữ cố định Subnet 192.168.0.x cho LAN.
      </text>
      <text x="950" y="223" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        3. Wi-Fi kết nối VLAN IoT TTTM dùng dải IP khác (ví dụ 10.x/172.x)
      </text>
      <text x="950" y="238" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        để tránh xung đột định tuyến với cổng LAN PLC S7-1200.
      </text>
      <text x="950" y="257" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        4. Không rút nóng đầu DB9 RS485 khi đang cấp nguồn tủ EP.
      </text>

      <line x1="950" y1="274" x2="1276" y2="274" stroke={gridSub} />
      <text x="950" y="294" fill={wireAmber} fontSize="9.8" fontWeight="700" fontFamily="monospace">
        MOUNTING INSTRUCTIONS (LẮP TRÊN CÁNH TỦ EP):
      </text>
      <text x="950" y="313" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        1. Khoét lỗ mặt cánh tủ điện kích thước 192 × 138 mm
      </text>
      <text x="950" y="328" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        ở cao độ tâm 1,45 m (cách mặt sàn nhà điều hành).
      </text>
      <text x="950" y="347" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        2. Kiểm tra gioăng cao su IP65 khít đều viền trước HMI,
      </text>
      <text x="950" y="362" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        gài đều 4 ngàm kẹp vít phía sau thân nhựa (siết lực 0,4 N·m).
      </text>
      <text x="950" y="381" fill={textMain} fontSize="8.9" fontFamily="sans-serif">
        3. Chừa khoảng trống ≥ 60 mm phía sau để cắm đầu RJ45,
      </text>
      <text x="950" y="396" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        DB9 RS485 và luồn USB sao lưu CSV không bị gập cáp.
      </text>

      <line x1="950" y1="414" x2="1276" y2="414" stroke={gridSub} />
      <rect x="950" y="426" width="326" height="214" rx="4" fill={isDark ? '#0f172a' : '#ecfdf5'} stroke={wireGreen} />
      <text x="962" y="446" fill={wireGreen} fontSize="9.6" fontWeight="700" fontFamily="monospace">
        VẬN HÀNH &amp; TỐI ƯU HỆ THỐNG TRÊN HMI:
      </text>
      <text x="962" y="466" fill={textMain} fontSize="8.8" fontWeight="700" fontFamily="sans-serif">
        • Giám sát kép (Lưu lượng RS485 + Điện năng RS485):
      </text>
      <text x="962" y="482" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        1. Theo dõi biểu đồ lưu lượng nước thải vào 24h (SCR-04)
      </text>
      <text x="962" y="497" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        để kiểm chứng dung tích điều hòa T02 (đỉnh 22h30).
      </text>
      <text x="962" y="516" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        2. Theo dõi công suất P (kW) &amp; điện năng tiêu thụ kWh theo
      </text>
      <text x="962" y="531" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        3 khung giá EVN từ 01/11/2026 (Cao điểm 4.924 đ/kWh).
      </text>
      <text x="962" y="550" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        3. Cảnh báo hiệu suất SEC = kWh/m³ tăng vọt giúp kỹ sư
      </text>
      <text x="962" y="565" fill={textSub} fontSize="8.5" fontFamily="sans-serif">
        kiểm tra ngay nghẹt rác bơm, tắc lọc FT07 hoặc van bypass.
      </text>
      <text x="962" y="586" fill={wireBlue} fontSize="8.5" fontWeight="700" fontFamily="monospace">
        • Xuất file CSV (Q_vào + kWh + Alarm) từ eMMC 4GB
      </text>
      <text x="962" y="601" fill={wireBlue} fontSize="8.5" fontWeight="700" fontFamily="monospace">
        làm hồ sơ báo cáo vận hành &amp; tối ưu chi phí OPEX tháng.
      </text>
      <text x="962" y="622" fill={wireAmber} fontSize="8.3" fontWeight="700" fontFamily="sans-serif">
        * Lưu ý: Không ghi trực tiếp lên PLC khi tủ gạt sang MAN.
      </text>

      {/* ==================== BOTTOM NOTES & TCVN TITLE BLOCK ==================== */}
      <rect x="28" y="684" width="760" height="108" rx="4" fill={cardBg} stroke={gridSub} />
      <text x="40" y="703" fill={textMain} fontSize="10.2" fontWeight="700" fontFamily="sans-serif">
        TÓM TẮT KẾT NỐI ĐỒNG BỘ GIỮA HMI KAMAN KIH-G070-W ↔ PLC S7-1200 ↔ CẢM BIẾN RS485:
      </text>
      <text x="40" y="721" fill={textSub} fontSize="9.1" fontFamily="sans-serif">
        • Dữ liệu nước thải vào (FLOWTECH R250 RS485 ID 1) và công suất điện tủ EP (EM-3P RS485 ID 2) được PLC gom về DB10/DB14 mỗi 500 ms.
      </text>
      <text x="40" y="738" fill={textSub} fontSize="9.1" fontFamily="sans-serif">
        • HMI Kaman KIH-G070-W đọc trọn bộ qua LAN Cat6A STP (Modbus TCP Port 502 · DB14) để hiển thị, ghi Trend eMMC &amp; đẩy lên EdgeAccess2.
      </text>
      <text x="40" y="755" fill={textSub} fontSize="9.1" fontFamily="sans-serif">
        • Cổng COM1 (DB9 Pin 1/6/5) tích hợp sẵn trên HMI đóng vai trò đường đọc trực tiếp dự phòng hoặc mở rộng kết nối thiết bị RS485 độc lập.
      </text>
      <text x="40" y="772" fill={wireAmber} fontSize="9" fontWeight="600" fontFamily="monospace">
        * Mọi thông số IP (192.168.0.1 / .2), Port 502 và thanh ghi 40001–40026 đều chỉnh trực tiếp được trong tab &quot;Cấu hình IoT&quot;.
      </text>

      <rect x="802" y="684" width="490" height="108" fill={cardBg} stroke={frameStroke} strokeWidth="1.5" />
      <line x1="802" y1="712" x2="1292" y2="712" stroke={frameStroke} />
      <line x1="802" y1="744" x2="1292" y2="744" stroke={frameStroke} />
      <line x1="802" y1="768" x2="1292" y2="768" stroke={frameStroke} />
      <line x1="1080" y1="744" x2="1080" y2="792" stroke={frameStroke} />
      <text x="812" y="702" fill={textMain} fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        DỰ ÁN: {PROJECT_INFO.projectName.toUpperCase()}
      </text>
      <text x="812" y="726" fill={textMain} fontSize="10" fontWeight="700" fontFamily="sans-serif">
        HẠNG MỤC: IOT HMI KAMAN KIH-G070-W (TỦ EP)
      </text>
      <text x="812" y="739" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Tên bản vẽ: Chi tiết đấu nối mặt sau &amp; giao tiếp HMI Kaman
      </text>
      <text x="812" y="760" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Đơn vị: {PROJECT_INFO.contractor}
      </text>
      <text x="812" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Tiêu chuẩn: IP65 · Modbus TCP (502) · Modbus RTU
      </text>
      <text x="1090" y="760" fill={wireAmber} fontSize="10" fontWeight="700" fontFamily="monospace">
        SỐ HIỆU: {PROJECT_INFO.drawingCode}-KMN-06
      </text>
      <text x="1090" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        TỶ LỆ: NTS · TỜ 06/06
      </text>
    </svg>
  );
};

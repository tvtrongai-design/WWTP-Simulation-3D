import React from 'react';
import { PROJECT_INFO, ThemeMode } from '../data/wwtpData';

export interface PowerFeederSpec {
  feederId: string;
  tag: string;
  loadName: string;
  qtyMode: string;
  powerKw: string;
  ratedCurrentA: string;
  breakerSpec: string;
  contactorSpec: string;
  overloadSpec: string;
  cableSpec: string;
  controlNote: string;
  entityId: string;
  phase: '3P' | '1P' | 'CTRL';
}

export const POWER_FEEDERS_TABLE: PowerFeederSpec[] = [
  {
    feederId: 'F1',
    tag: 'WP-01A-A/B',
    loadName: 'Bơm xả bùn đáy T01-A',
    qtyMode: '2× (Chạy tay)',
    powerKw: '2×0,40',
    ratedCurrentA: '1,2 A',
    breakerSpec: '2×MPCB 1,6–2,5A',
    contactorSpec: 'K0A / K0B (9A)',
    overloadSpec: 'Tích hợp MPCB',
    cableSpec: 'CXV 4×1,5 mm²',
    controlNote: 'DOL · Chạy tay định kỳ sang T06',
    entityId: 'T01-A',
    phase: '3P',
  },
  {
    feederId: 'F2',
    tag: 'WP01B-A/B',
    loadName: 'Bơm nước thải thô T01-B',
    qtyMode: '1C + 1DP',
    powerKw: '2×0,40',
    ratedCurrentA: '1,2 A',
    breakerSpec: '2×MPCB 1,6–2,5A',
    contactorSpec: 'K1 / K2 (9A)',
    overloadSpec: 'OL1/2 (1,0–1,6A)',
    cableSpec: 'CXV 4×1,5 mm²',
    controlNote: 'DOL · Phao LS-01B · Bypass DN34',
    entityId: 'T01-B',
    phase: '3P',
  },
  {
    feederId: 'F3',
    tag: 'WP02-A/B',
    loadName: 'Bơm điều hòa T02 → T03',
    qtyMode: '1C + 1DP',
    powerKw: '2×0,40',
    ratedCurrentA: '1,2 A',
    breakerSpec: '2×MPCB 1,6–2,5A',
    contactorSpec: 'K3 / K4 (9A)',
    overloadSpec: 'OL3/4 (1,0–1,6A)',
    cableSpec: 'CXV 4×1,5 mm²',
    controlNote: 'DOL · Phao LS-02 · Bypass BV-02',
    entityId: 'T02',
    phase: '3P',
  },
  {
    feederId: 'F4',
    tag: 'MX03-A/B',
    loadName: 'Máy khuấy Anoxic T03',
    qtyMode: '1C + 1DP',
    powerKw: '2×0,25',
    ratedCurrentA: '0,8 A',
    breakerSpec: '2×MPCB 1,0–1,6A',
    contactorSpec: 'K5 / K6 (9A)',
    overloadSpec: 'OL5/6 (0,63–1,0A)',
    cableSpec: 'CXV 4×1,5 mm²',
    controlNote: 'DOL · Chạy 24/24h (đã bỏ WP03)',
    entityId: 'T03',
    phase: '3P',
  },
  {
    feederId: 'F5',
    tag: 'WP04-A/B',
    loadName: 'Bơm tuần hoàn Nitrate',
    qtyMode: '1C + 1DP',
    powerKw: '2×0,75',
    ratedCurrentA: '2,0 A',
    breakerSpec: '2×MPCB 2,5–4,0A',
    contactorSpec: 'K7 / K8 (9A)',
    overloadSpec: 'OL7/8 (1,6–2,5A)',
    cableSpec: 'CXV 4×1,5 mm²',
    controlNote: 'DOL · Liên động WP02 · Bypass BV-04',
    entityId: 'T04',
    phase: '3P',
  },
  {
    feederId: 'F6',
    tag: 'WP05-A/B',
    loadName: 'Bơm bùn RAS / WAS T05',
    qtyMode: '1C + 1DP',
    powerKw: '2×0,40',
    ratedCurrentA: '1,2 A',
    breakerSpec: '2×MPCB 1,6–2,5A',
    contactorSpec: 'K9 / K10 (9A)',
    overloadSpec: 'OL9/10 (1,0–1,6A)',
    cableSpec: 'CXV 4×1,5 mm²',
    controlNote: 'DOL · Van nhánh RAS/WAS/Bypass',
    entityId: 'T05',
    phase: '3P',
  },
  {
    feederId: 'F7',
    tag: 'FP07A-A/B',
    loadName: 'Bơm cấp lọc áp lực FT07',
    qtyMode: '1C + 1DP',
    powerKw: '2×0,90',
    ratedCurrentA: '2,3 A',
    breakerSpec: '2×MPCB 2,5–4,0A',
    contactorSpec: 'K11 / K12 (12A)',
    overloadSpec: 'OL11/12 (1,6–2,5A)',
    cableSpec: 'CXV 4×1,5 mm²',
    controlNote: 'DOL · Phao LS-07A · Bypass BV-07A',
    entityId: 'FP07A',
    phase: '3P',
  },
  {
    feederId: 'F8',
    tag: 'WP07B-A/B',
    loadName: 'Bơm xả nước sạch T07B',
    qtyMode: '1C + 1DP',
    powerKw: '2×0,75',
    ratedCurrentA: '2,0 A',
    breakerSpec: '2×MPCB 2,5–4,0A',
    contactorSpec: 'K13 / K14 (9A)',
    overloadSpec: 'OL13/14 (1,6–2,5A)',
    cableSpec: 'CXV 4×1,5 mm²',
    controlNote: 'DOL · Phao LS-07B · Xả Cột A',
    entityId: 'T07B',
    phase: '3P',
  },
  {
    feederId: 'F9',
    tag: 'AB04-A/B',
    loadName: 'Máy thổi khí Root Blower',
    qtyMode: '1C + 1DP',
    powerKw: '2×2,20',
    ratedCurrentA: '5,1 A',
    breakerSpec: '2×MPCB 6,0–10A',
    contactorSpec: 'K15 / K16 (18A)',
    overloadSpec: 'OL15/16 (4,0–6,3A)',
    cableSpec: 'CXV 4×2,5 mm²',
    controlNote: 'DOL · Luân phiên 8h · Van PRV',
    entityId: 'AB04',
    phase: '3P',
  },
  {
    feederId: 'F10',
    tag: 'QH + DP',
    loadName: 'Quạt mùi QH & Bơm tháp DP',
    qtyMode: 'Chạy 24/24h',
    powerKw: '1,5 + 0,2',
    ratedCurrentA: '4,2 A',
    breakerSpec: 'MPCB 4–6,3A + 1,6A',
    contactorSpec: 'K17 (12A) / K18 (9A)',
    overloadSpec: 'OL17 / OL18',
    cableSpec: 'CXV 4×2,5 + 4×1,5',
    controlNote: 'DOL · Thu gom mùi 100% về BH',
    entityId: 'BH',
    phase: '3P',
  },
  {
    feederId: 'F11',
    tag: 'ĐL01–04 / FT',
    loadName: '04 Bơm hóa chất & FLOWTECH',
    qtyMode: '1P-220V',
    powerKw: '0,20',
    ratedCurrentA: '1,1 A',
    breakerSpec: 'MCB 2P-16A → 5×6A',
    contactorSpec: 'Relay R1–R4 (10A)',
    overloadSpec: 'Cầu chì kính 2A',
    cableSpec: 'CVV 3×1,5 mm²',
    controlNote: 'ON/OFF liên động · Chỉnh cơ Stroke',
    entityId: 'ChT',
    phase: '1P',
  },
  {
    feederId: 'F12',
    tag: 'PLC / HMI',
    loadName: 'Tủ PLC S7-1200 & HMI Kaman',
    qtyMode: '220V→24VDC',
    powerKw: '0,15',
    ratedCurrentA: '0,8 A',
    breakerSpec: 'MCB 2P-10A + PSU 5A',
    contactorSpec: 'CPU 1214C + SM1223',
    overloadSpec: 'MCB 24V 4A + Fuse 2A',
    cableSpec: 'CVV 2×1,5 + Cat6A',
    controlNote: 'KIH-G070-W · 18 Phao · Còi/Đèn',
    entityId: 'EP',
    phase: 'CTRL',
  },
];

interface SvgSheetProps {
  theme: ThemeMode;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  onSelectEntity?: (id: string) => void;
}

/**
 * TỜ 01: SƠ ĐỒ 1 SỢI TỦ ĐỘNG LỰC & ĐIỀU KHIỂN PLC (SINGLE-LINE DIAGRAM — MMQN-1025-SLD-01)
 */
export const SingleLineDiagramSvg: React.FC<SvgSheetProps> = ({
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
  const busRed = isDark ? '#f87171' : '#dc2626';
  const wireBlue = isDark ? '#38bdf8' : '#0284c7';
  const wireGreen = isDark ? '#34d399' : '#059669';
  const wireAmber = isDark ? '#fbbf24' : '#d97706';
  const cardBg = isDark ? '#111c32' : '#f8fafc';

  const jump = (id: string) => {
    if (onSelectEntity) onSelectEntity(id);
  };

  // Feeder x coordinates evenly across width 1320 (margins 40..1280)
  const startX = 76;
  const stepX = 104;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1320 820"
      className="w-full h-auto block select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer CAD Drawing Border */}
      <rect x="0" y="0" width="1320" height="820" fill={bg} />
      <rect x="12" y="12" width="1296" height="796" fill="none" stroke={frameStroke} strokeWidth="2" />
      <rect x="18" y="18" width="1284" height="784" fill="none" stroke={gridSub} strokeWidth="0.8" />

      {/* Top Drawing Header Strip */}
      <text x="32" y="42" fill={textMain} fontSize="14" fontWeight="700" fontFamily="sans-serif">
        TỜ 01 · SƠ ĐỒ NGUYÊN LÝ MỘT SỢI TỦ ĐỘNG LỰC &amp; ĐIỀU KHIỂN PLC (SINGLE-LINE DIAGRAM — EP)
      </text>
      <text x="32" y="59" fill={textSub} fontSize="10.5" fontFamily="monospace">
        Hệ thống XLNT Sinh hoạt 52,8 m³/ng · Nguồn 3P+N+PE 380/220V-50Hz · P_đặt = 14,87 kW · P_chạy = 7,92 kW · I_tt = 15,0 A · 100% DOL (0% VFD)
      </text>
      <rect x="1030" y="25" width="256" height="32" rx="4" fill={isDark ? '#2a1215' : '#fef2f2'} stroke={busRed} />
      <text x="1158" y="45" textAnchor="middle" fill={busRed} fontSize="11" fontWeight="700" fontFamily="monospace">
        MÃ BẢN VẼ: {PROJECT_INFO.drawingCode}-SLD-01
      </text>
      <line x1="18" y1="68" x2="1302" y2="68" stroke={gridSub} strokeWidth="1" />

      {/* ==================== INCOMING MAIN SUPPLY (TOP CENTER) ==================== */}
      <g className="cursor-pointer" onClick={() => jump('EP')}>
        <rect x="440" y="80" width="440" height="34" rx="4" fill={isDark ? '#1e293b' : '#fff7ed'} stroke={wireAmber} strokeWidth="1.4" />
        <text x="660" y="95" textAnchor="middle" fill={textMain} fontSize="11" fontWeight="700" fontFamily="monospace">
          NGUỒN TỪ TỦ PHÂN PHỐI CHÍNH MSB TTTM (3P+N+PE 380/220V - 50Hz)
        </text>
        <text x="660" y="109" textAnchor="middle" fill={textSub} fontSize="9.8" fontFamily="monospace">
          Cáp cấp nguồn tổng: Cu/XLPE/PVC 4×16 mm² + E10 mm² (đi ống uPVC âm sàn)
        </text>
      </g>

      {/* Main vertical incoming line */}
      <line x1="660" y1="114" x2="660" y2="146" stroke={busRed} strokeWidth="2.8" />
      {/* 3-phase hash ticks */}
      <line x1="652" y1="126" x2="668" y2="120" stroke={busRed} strokeWidth="1.4" />
      <line x1="652" y1="133" x2="668" y2="127" stroke={busRed} strokeWidth="1.4" />
      <line x1="652" y1="140" x2="668" y2="134" stroke={busRed} strokeWidth="1.4" />

      {/* Main MCCB 3P-63A IEC Symbol */}
      <line x1="660" y1="146" x2="646" y2="174" stroke={busRed} strokeWidth="2.6" />
      <line x1="654" y1="142" x2="666" y2="152" stroke={busRed} strokeWidth="2" />
      <line x1="666" y1="142" x2="654" y2="152" stroke={busRed} strokeWidth="2" />
      <circle cx="660" cy="176" r="3" fill={busRed} />
      <line x1="660" y1="179" x2="660" y2="254" stroke={busRed} strokeWidth="3.2" />

      {/* MCCB Label */}
      <rect x="684" y="140" width="210" height="44" rx="4" fill={cardBg} stroke={busRed} strokeWidth="1.1" />
      <text x="694" y="156" fill={busRed} fontSize="10.8" fontWeight="700" fontFamily="monospace">
        QF0: MCCB TỔNG 3P-63A
      </text>
      <text x="694" y="170" fill={textSub} fontSize="9.5" fontFamily="monospace">
        Icu = 25 kA · Loại nhiệt từ (MCCB)
      </text>
      <text x="694" y="181" fill={textSub} fontSize="9" fontFamily="sans-serif">
        Lắp tay vặn cánh tủ &amp; khóa bảo trì LOTO
      </text>

      {/* Left Branch: CT 100/5A -> Meter EM + V/A/Hz + PFR */}
      <circle cx="660" cy="206" r="7" fill="none" stroke={wireBlue} strokeWidth="1.8" />
      <line x1="653" y1="206" x2="542" y2="206" stroke={wireBlue} strokeWidth="1.4" strokeDasharray="4,2" />
      <rect x="292" y="184" width="250" height="48" rx="4" fill={cardBg} stroke={wireBlue} />
      <text x="302" y="200" fill={wireBlue} fontSize="10.2" fontWeight="700" fontFamily="monospace">
        BI 3×100/5A → CÔNG TƠ 3P (EM) &amp; PFR
      </text>
      <text x="302" y="214" fill={textSub} fontSize="9.3" fontFamily="sans-serif">
        Đồng hồ đa năng V/A/kWh · 03 Đèn báo pha R-S-T
      </text>
      <text x="302" y="226" fill={textSub} fontSize="9.3" fontFamily="sans-serif">
        Rơ-le PFR: Cắt cứng khi mất pha / ngược pha / quá áp
      </text>

      {/* Right Branch: SPD Type 2 40kA */}
      <line x1="660" y1="226" x2="942" y2="226" stroke={wireGreen} strokeWidth="1.5" />
      <rect x="942" y="205" width="218" height="42" rx="4" fill={cardBg} stroke={wireGreen} />
      <text x="952" y="221" fill={wireGreen} fontSize="10.2" fontWeight="700" fontFamily="monospace">
        SPD CHỐNG SÉT TYPE 2 (4P-40kA)
      </text>
      <text x="952" y="235" fill={textSub} fontSize="9.3" fontFamily="sans-serif">
        MCB 3P-32A bảo vệ nhánh + Nối đất PE
      </text>
      {/* Earth symbol */}
      <line x1="1160" y1="226" x2="1192" y2="226" stroke={wireGreen} strokeWidth="1.5" />
      <line x1="1192" y1="226" x2="1192" y2="242" stroke={wireGreen} strokeWidth="1.5" />
      <line x1="1180" y1="242" x2="1204" y2="242" stroke={wireGreen} strokeWidth="2" />
      <line x1="1184" y1="247" x2="1200" y2="247" stroke={wireGreen} strokeWidth="1.6" />
      <line x1="1188" y1="252" x2="1196" y2="252" stroke={wireGreen} strokeWidth="1.4" />
      <text x="1210" y="247" fill={wireGreen} fontSize="9.5" fontWeight="700" fontFamily="monospace">
        PE (R ≤ 4Ω)
      </text>

      {/* ==================== MAIN COPPER BUSBAR (3P 380V) ==================== */}
      <rect x="44" y="254" width="1232" height="8" rx="2" fill={busRed} />
      <text x="52" y="248" fill={busRed} fontSize="10" fontWeight="700" fontFamily="monospace">
        THANH CÁI ĐỒNG CHÍNH (MAIN BUSBAR 3P-380V · Cu 20×3 mm · 125A)
      </text>

      {/* ==================== 12 OUTGOING DOL & CONTROL FEEDERS ==================== */}
      {POWER_FEEDERS_TABLE.map((f, idx) => {
        const cx = startX + idx * stepX;
        const lineCol =
          f.phase === '3P' ? wireAmber : f.phase === '1P' ? wireGreen : wireBlue;
        return (
          <g key={f.feederId} className="cursor-pointer" onClick={() => jump(f.entityId)}>
            {/* Connection dot on busbar */}
            <circle cx={cx} cy="258" r="3.5" fill={bg} stroke={busRed} strokeWidth="1.8" />
            {/* Vertical drop to MPCB/MCB */}
            <line x1={cx} y1="262" x2={cx} y2="294" stroke={lineCol} strokeWidth="2" />

            {/* Feeder ID pill */}
            <rect
              x={cx - 17}
              y="269"
              width="34"
              height="16"
              rx="3"
              fill={isDark ? '#1e293b' : '#0f172a'}
            />
            <text
              x={cx}
              y="280.5"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              {f.feederId}
            </text>

            {/* IEC Breaker Symbol (MPCB / MCB) */}
            <line x1={cx} y1="294" x2={cx - 10} y2="318" stroke={lineCol} strokeWidth="2" />
            <line x1={cx - 4} y1="291" x2={cx + 4} y2="299" stroke={lineCol} strokeWidth="1.5" />
            <line x1={cx + 4} y1="291" x2={cx - 4} y2="299" stroke={lineCol} strokeWidth="1.5" />
            <circle cx={cx} cy="320" r="2.2" fill={lineCol} />
            <line x1={cx} y1="322" x2={cx} y2="356" stroke={lineCol} strokeWidth="2" />

            {/* Breaker rating label */}
            <text x={cx} y="341" textAnchor="middle" fill={textSub} fontSize="8" fontFamily="monospace">
              {f.phase === '3P' ? 'MPCB' : 'MCB'}
            </text>

            {/* Contactor Symbol (K) or PSU */}
            <rect
              x={cx - 26}
              y="356"
              width="52"
              height="24"
              rx="3"
              fill={cardBg}
              stroke={lineCol}
              strokeWidth="1.3"
            />
            <text
              x={cx}
              y="371.5"
              textAnchor="middle"
              fill={textMain}
              fontSize="8.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              {f.phase === 'CTRL' ? 'PSU 24V' : f.contactorSpec.split(' ')[0]}
            </text>
            <line x1={cx} y1="380" x2={cx} y2="404" stroke={lineCol} strokeWidth="2" />

            {/* Overload Relay Symbol (OL) */}
            <rect
              x={cx - 22}
              y="404"
              width="44"
              height="20"
              rx="2"
              fill={isDark ? '#0f172a' : '#fff'}
              stroke={textSub}
              strokeWidth="1.1"
            />
            <path
              d={`M ${cx - 12} 414 L ${cx - 5} 414 L ${cx - 5} 410 L ${cx + 5} 410 L ${cx + 5} 418 L ${cx + 12} 418`}
              fill="none"
              stroke={lineCol}
              strokeWidth="1.3"
            />
            <line x1={cx} y1="424" x2={cx} y2="462" stroke={lineCol} strokeWidth="2" />

            {/* Cable Spec Tag */}
            <rect
              x={cx - 43}
              y="432"
              width="86"
              height="18"
              rx="2"
              fill={isDark ? '#172554' : '#f1f5f9'}
              stroke={gridSub}
            />
            <text
              x={cx}
              y="444"
              textAnchor="middle"
              fill={textSub}
              fontSize="7.6"
              fontFamily="monospace"
            >
              {f.cableSpec.replace(' mm²', '')}
            </text>

            {/* Motor / Load Circle Symbol */}
            <circle
              cx={cx}
              cy="486"
              r="22"
              fill={cardBg}
              stroke={lineCol}
              strokeWidth="2"
            />
            <text
              x={cx}
              y="484"
              textAnchor="middle"
              fill={textMain}
              fontSize="11"
              fontWeight="700"
              fontFamily="monospace"
            >
              {f.phase === 'CTRL' ? 'PLC' : 'M'}
            </text>
            <text
              x={cx}
              y="497"
              textAnchor="middle"
              fill={lineCol}
              fontSize="8.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              {f.phase === '3P' ? '3~ DOL' : f.phase === '1P' ? '1~ 220V' : '24VDC'}
            </text>

            {/* Load Detail Card Below Motor */}
            <rect
              x={cx - 47}
              y="518"
              width="94"
              height="122"
              rx="4"
              fill={cardBg}
              stroke={gridSub}
              strokeWidth="1"
            />
            <text
              x={cx}
              y="534"
              textAnchor="middle"
              fill={lineCol}
              fontSize="9"
              fontWeight="700"
              fontFamily="monospace"
            >
              {f.tag}
            </text>
            <text
              x={cx}
              y="548"
              textAnchor="middle"
              fill={textMain}
              fontSize="8.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              {f.powerKw} kW
            </text>
            <text
              x={cx}
              y="561"
              textAnchor="middle"
              fill={textSub}
              fontSize="8"
              fontFamily="monospace"
            >
              In ≈ {f.ratedCurrentA}
            </text>
            <line x1={cx - 40} y1="568" x2={cx + 40} y2="568" stroke={gridSub} />
            <text x={cx} y="582" textAnchor="middle" fill={textSub} fontSize="7.6" fontFamily="sans-serif">
              {f.qtyMode}
            </text>
            <text x={cx} y="596" textAnchor="middle" fill={textSub} fontSize="7.2" fontFamily="monospace">
              {f.breakerSpec.slice(0, 15)}
            </text>
            <text x={cx} y="610" textAnchor="middle" fill={wireGreen} fontSize="7.2" fontWeight="600" fontFamily="sans-serif">
              {f.phase === '3P' && f.feederId !== 'F1' && f.feederId !== 'F4' && f.feederId !== 'F10'
                ? 'Bypass T&C'
                : f.phase === '1P'
                  ? 'Chỉnh cơ %'
                  : f.phase === 'CTRL'
                    ? 'S7-1200'
                    : 'DOL 50Hz'}
            </text>
            <text x={cx} y="628" textAnchor="middle" fill={wireBlue} fontSize="7.5" fontFamily="sans-serif">
              [Xem 3D]
            </text>
          </g>
        );
      })}

      {/* ==================== EARTH BUSBAR (PE) ==================== */}
      <line x1="44" y1="656" x2="1276" y2="656" stroke={wireGreen} strokeWidth="2.2" strokeDasharray="8,4" />
      <text x="52" y="670" fill={wireGreen} fontSize="9.5" fontWeight="700" fontFamily="monospace">
        THANH TIẾP ĐỊA AN TOÀN (PE BUSBAR — Cu 20×3 mm · Nối vỏ tủ, toàn bộ khung động cơ &amp; cọc tiếp địa R_đ ≤ 4 Ω)
      </text>

      {/* ==================== LEGEND & TCVN TITLE BLOCK (BOTTOM) ==================== */}
      <rect x="28" y="684" width="760" height="108" rx="4" fill={cardBg} stroke={gridSub} />
      <text x="40" y="702" fill={textMain} fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        GHI CHÚ KỸ THUẬT LẮP ĐẶT TỦ ĐIỆN ĐỘNG LỰC &amp; ĐIỀU KHIỂN EP (THEO TCVN 7447 / IEC 61439):
      </text>
      <text x="40" y="719" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        1. Không lắp đặt biến tần (0% VFD): Toàn bộ động cơ bơm, khuấy, thổi khí dùng khởi động trực tiếp DOL (MPCB + Contactor + Rơ-le nhiệt).
      </text>
      <text x="40" y="735" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        2. Cân chỉnh lưu lượng khi T&amp;C bằng van tiết lưu trên nhánh ống Bypass hồi lưu (DN34) và van bướm/PRV nhánh khí nén.
      </text>
      <text x="40" y="751" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        3. Các tuyến cáp động lực 380V đi trong trục ống uPVC D90 mương kỹ thuật và đi âm bản sàn BTCT nắp bể (-0,125 m), tách biệt cáp tín hiệu 24VDC/4–20mA (cáp chống nhiễu LiYCY).
      </text>
      <text x="40" y="767" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        4. Vỏ tủ thép sơn tĩnh điện dày 1,5 mm, cấp bảo vệ IP54, có quạt thông gió làm mát + lọc bụi; bố trí đèn báo pha, E-STOP và IoT HMI Kaman KIH-G070-W 7&quot; mặt cánh.
      </text>
      <text x="40" y="783" fill={wireBlue} fontSize="9.5" fontWeight="600" fontFamily="monospace">
        * Bấm trực tiếp vào từng lộ F1–F12 để định vị thiết bị tương ứng trên mô hình BIM 3D.
      </text>

      {/* TCVN Title Block */}
      <rect x="802" y="684" width="490" height="108" fill={cardBg} stroke={frameStroke} strokeWidth="1.5" />
      <line x1="802" y1="712" x2="1292" y2="712" stroke={frameStroke} />
      <line x1="802" y1="744" x2="1292" y2="744" stroke={frameStroke} />
      <line x1="802" y1="768" x2="1292" y2="768" stroke={frameStroke} />
      <line x1="1080" y1="744" x2="1080" y2="792" stroke={frameStroke} />
      <text x="812" y="702" fill={textMain} fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        DỰ ÁN: {PROJECT_INFO.projectName.toUpperCase()}
      </text>
      <text x="812" y="726" fill={textMain} fontSize="10" fontWeight="700" fontFamily="sans-serif">
        HẠNG MỤC: HỆ THỐNG XỬ LÝ NƯỚC THẢI SINH HOẠT 52,8 m³/NGÀY
      </text>
      <text x="812" y="739" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Tên bản vẽ: Sơ đồ nguyên lý 1 sợi Tủ động lực &amp; PLC (EP)
      </text>
      <text x="812" y="760" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Đơn vị: {PROJECT_INFO.contractor}
      </text>
      <text x="812" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Tiêu chuẩn: IEC 60617 · TCVN 7447
      </text>
      <text x="1090" y="760" fill={busRed} fontSize="10" fontWeight="700" fontFamily="monospace">
        SỐ HIỆU: {PROJECT_INFO.drawingCode}-SLD-01
      </text>
      <text x="1090" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        TỶ LỆ: NTS · TỜ 01/06
      </text>
    </svg>
  );
};

/**
 * TỜ 02: SƠ ĐỒ ĐẤU NỐI CHÂN PLC S7-1200 & MẠCH ĐIỂN HÌNH DOL (MMQN-1025-WIR-02)
 */
export const PlcWiringSchematicSvg: React.FC<SvgSheetProps> = ({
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
  const wireRed = isDark ? '#f87171' : '#dc2626';
  const wireBlue = isDark ? '#38bdf8' : '#0284c7';
  const wireGreen = isDark ? '#34d399' : '#059669';
  const wireAmber = isDark ? '#fbbf24' : '#d97706';
  const cardBg = isDark ? '#111c32' : '#f8fafc';

  const jump = (id: string) => {
    if (onSelectEntity) onSelectEntity(id);
  };

  const diRows = [
    { wire: '101', term: 'X2:1', addr: 'I0.0', label: 'SS-MODE (AUTO / MAN)', id: 'EP' },
    { wire: '102', term: 'X2:2', addr: 'I0.1', label: 'E-STOP + PFR (Mất pha NC)', id: 'EP' },
    { wire: '103–105', term: 'X2:3–5', addr: 'I0.2–0.4', label: 'Phao LS-01B (L/H/HH) T01-B', id: 'T01-B' },
    { wire: '106–108', term: 'X2:6–8', addr: 'I0.5–0.7', label: 'Phao LS-02 (L/H/HH) T02', id: 'T02' },
    { wire: '109–111', term: 'X2:9–11', addr: 'I1.0–1.2', label: 'Phao LS-07A (L/H/HH) T07A', id: 'T07A' },
    { wire: '112–114', term: 'X2:12–14', addr: 'I1.3–1.5', label: 'Phao LS-07B (L/H/HH) T07B', id: 'T07B' },
    { wire: '115–118', term: 'X2:15–18', addr: 'I1.6–2.1', label: 'Phao cạn 4 bồn ChT01–04', id: 'ChT' },
    { wire: '119–124', term: 'X2:19–24', addr: 'I2.2–2.7', label: 'Báo Trip OL1–OL18 (97-98)', id: 'EP' },
  ];

  const doRows = [
    { wire: '201–202', term: 'X3:1–2', addr: 'Q0.0–0.1', label: 'Cuộn K1/K2 · WP01B-A/B', id: 'T01-B' },
    { wire: '203–204', term: 'X3:3–4', addr: 'Q0.2–0.3', label: 'Cuộn K3/K4 · WP02-A/B', id: 'T02' },
    { wire: '205–206', term: 'X3:5–6', addr: 'Q0.4–0.5', label: 'Cuộn K5/K6 · MX03-A/B', id: 'T03' },
    { wire: '207–208', term: 'X3:7–8', addr: 'Q0.6–0.7', label: 'Cuộn K7/K8 · WP04-A/B', id: 'T04' },
    { wire: '209–210', term: 'X3:9–10', addr: 'Q1.0–1.1', label: 'Cuộn K9/K10 · WP05-A/B', id: 'T05' },
    { wire: '211–212', term: 'X3:11–12', addr: 'Q1.2–1.3', label: 'Cuộn K11/K12 · FP07A-A/B', id: 'FP07A' },
    { wire: '213–214', term: 'X3:13–14', addr: 'Q1.4–1.5', label: 'Cuộn K13/K14 · WP07B-A/B', id: 'T07B' },
    { wire: '215–216', term: 'X3:15–16', addr: 'Q1.6–1.7', label: 'Cuộn K15/K16 · AB04-A/B', id: 'AB04' },
    { wire: '217–220', term: 'X3:17–20', addr: 'Q2.0–2.3', label: 'R1–R4 (ĐL01–04) + K17/18 (QH/DP)', id: 'ChT' },
  ];

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1320 820"
      className="w-full h-auto block select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer CAD Border */}
      <rect x="0" y="0" width="1320" height="820" fill={bg} />
      <rect x="12" y="12" width="1296" height="796" fill="none" stroke={frameStroke} strokeWidth="2" />
      <rect x="18" y="18" width="1284" height="784" fill="none" stroke={gridSub} strokeWidth="0.8" />

      {/* Header */}
      <text x="32" y="42" fill={textMain} fontSize="14" fontWeight="700" fontFamily="sans-serif">
        TỜ 02 · SƠ ĐỒ ĐẤU NỐI CHÂN PLC SIEMENS S7-1200 (CPU 1214C + SM1223) &amp; MẠCH ĐIỂN HÌNH DOL
      </text>
      <text x="32" y="59" fill={textSub} fontSize="10.5" fontFamily="monospace">
        Chi tiết cầu đấu Domino X1/X2/X3 · Số dây đánh số đầu cốt · Mạch lực &amp; Mạch điều khiển MAN-0-AUTO (Không biến tần)
      </text>
      <rect x="1030" y="25" width="256" height="32" rx="4" fill={isDark ? '#172554' : '#eff6ff'} stroke={wireBlue} />
      <text x="1158" y="45" textAnchor="middle" fill={wireBlue} fontSize="11" fontWeight="700" fontFamily="monospace">
        MÃ BẢN VẼ: {PROJECT_INFO.drawingCode}-WIR-02
      </text>
      <line x1="18" y1="68" x2="1302" y2="68" stroke={gridSub} strokeWidth="1" />

      {/* ==================== LEFT PANEL: DOMINO X1 + X2 (DI & AI) -> PLC ==================== */}
      <rect x="28" y="82" width="420" height="588" rx="5" fill={cardBg} stroke={wireGreen} strokeWidth="1.4" />
      <rect x="28" y="82" width="420" height="28" rx="4" fill={isDark ? '#064e3b' : '#059669'} />
      <text x="40" y="100" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        A. CẦU ĐẤU X1/X2 — NGÕ VÀO SỐ (DI 24VDC) &amp; ANALOG (4–20mA)
      </text>

      {/* 24VDC Common Rail */}
      <rect x="40" y="122" width="396" height="44" rx="4" fill={isDark ? '#172554' : '#e0f2fe'} stroke={wireBlue} />
      <text x="50" y="139" fill={wireBlue} fontSize="10" fontWeight="700" fontFamily="monospace">
        X1: NGUỒN ĐIỀU KHIỂN PSU 24VDC / 5A (L+ Dây 01 · M Dây 02)
      </text>
      <text x="50" y="155" fill={textSub} fontSize="9.3" fontFamily="sans-serif">
        Đấu 0VDC (M) vào chân 1M, 2M của PLC · Cấp +24VDC ra chân chung toàn bộ phao LS &amp; tiếp điểm OL
      </text>

      {/* DI Rows Table inside SVG */}
      {diRows.map((r, i) => {
        const y = 178 + i * 44;
        return (
          <g key={r.addr} className="cursor-pointer" onClick={() => jump(r.id)}>
            <rect x="40" y={y} width="396" height="36" rx="3" fill={bg} stroke={gridSub} />
            <rect x="46" y={y + 6} width="58" height="24" rx="2" fill={isDark ? '#1e293b' : '#f1f5f9'} />
            <text x="75" y={y + 21} textAnchor="middle" fill={wireGreen} fontSize="9.2" fontWeight="700" fontFamily="monospace">
              {r.term}
            </text>
            <text x="114" y={y + 15} fill={textMain} fontSize="9.8" fontWeight="700" fontFamily="sans-serif">
              {r.label}
            </text>
            <text x="114" y={y + 29} fill={textSub} fontSize="8.8" fontFamily="monospace">
              Số dây: {r.wire} · Tiếp điểm khô 24VDC
            </text>
            <rect x="352" y={y + 6} width="76" height="24" rx="3" fill={isDark ? '#064e3b' : '#dcfce7'} stroke={wireGreen} />
            <text x="390" y={y + 21} textAnchor="middle" fill={wireGreen} fontSize="9.5" fontWeight="700" fontFamily="monospace">
              {r.addr}
            </text>
            {/* Wire stub going right to PLC */}
            <line x1="436" y1={y + 18} x2="478" y2={y + 18} stroke={wireGreen} strokeWidth="1.6" />
          </g>
        );
      })}

      {/* Analog Input AI0 & RS485 FLOWTECH R250 + EM-3P */}
      <g className="cursor-pointer" onClick={() => jump('FLOWTECH')}>
        <rect x="40" y="538" width="396" height="62" rx="4" fill={isDark ? '#172554' : '#f0f9ff'} stroke={wireBlue} strokeWidth="1.4" />
        <text x="50" y="556" fill={wireBlue} fontSize="9.8" fontWeight="700" fontFamily="monospace">
          X2:25–26 · AI0 (IW64) + RS485 ID 1 — FLOWTECH R250
        </text>
        <text x="50" y="572" fill={textMain} fontSize="9.2" fontFamily="sans-serif">
          RS485 (DB10) + Dự phòng 4–20mA LiYCY 2×0,75: Dây 151 (AI0+) / 152 (2M)
        </text>
        <text x="50" y="588" fill={textSub} fontSize="8.8" fontFamily="monospace">
          Bus RS485 CB 1241 (ID 1 FLOWTECH · ID 2 EM-3P) + R=500Ω (IW64)
        </text>
        <line x1="436" y1="569" x2="478" y2="569" stroke={wireBlue} strokeWidth="2" />
      </g>

      {/* Ethernet Modbus TCP & CB 1241 RS485 Bus link note */}
      <rect x="40" y="610" width="396" height="48" rx="4" fill={bg} stroke={wireAmber} />
      <text x="50" y="626" fill={wireAmber} fontSize="9.1" fontWeight="700" fontFamily="monospace">
        LAN MODBUS TCP (PORT 502 · MB_SERVER) &amp; CB 1241 RS485
      </text>
      <text x="50" y="640" fill={textSub} fontSize="8.8" fontFamily="sans-serif">
        192.168.0.1:502 ↔ HMI Kaman (192.168.0.2) · DB14 (40001–40026) · SEC kWh/m³
      </text>
      <text x="50" y="653" fill={wireGreen} fontSize="8.2" fontFamily="monospace">
        CB 1241: ID 1 FLOWTECH + ID 2 EM-3P · HMI COM1 dự phòng · Nguồn X1:1-2 (2A)
      </text>

      {/* ==================== CENTER PANEL: PLC CPU 1214C + SM1223 + DOMINO X3 ==================== */}
      <rect x="478" y="82" width="388" height="588" rx="5" fill={cardBg} stroke={wireBlue} strokeWidth="1.6" />
      <rect x="478" y="82" width="388" height="28" rx="4" fill={isDark ? '#0c4a6e' : '#0284c7'} />
      <text x="490" y="100" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        B. PLC SIEMENS S7-1200 &amp; CẦU ĐẤU NGÕ RA RELAY (X3)
      </text>

      {/* PLC Hardware Block */}
      <rect x="492" y="122" width="360" height="74" rx="4" fill={bg} stroke={wireBlue} strokeWidth="1.4" />
      <text x="672" y="140" textAnchor="middle" fill={wireBlue} fontSize="10.8" fontWeight="700" fontFamily="monospace">
        CPU 1214C + CB 1241 RS485 + SM1223 (DC/RLY)
      </text>
      <text x="672" y="156" textAnchor="middle" fill={textMain} fontSize="9.8" fontFamily="monospace">
        24 DI / 16 DO + 2 AI (IW64) + Modbus RTU Master (DB10/DB14)
      </text>
      <text x="672" y="172" textAnchor="middle" fill={textSub} fontSize="9.1" fontFamily="sans-serif">
        Chân chung 1L, 2L, 3L cấp 220VAC (MCB 4A &amp; E-STOP) · Tính SEC (kWh/m³)
      </text>
      <text x="672" y="186" textAnchor="middle" fill={wireRed} fontSize="9" fontWeight="700" fontFamily="monospace">
        DỰ PHÒNG: 6 DI · 6 DO · 1 AI + CHI TIẾT ĐẤU CHÂN XEM TỜ 05/06
      </text>

      {/* DO Rows Table */}
      {doRows.map((r, i) => {
        const y = 208 + i * 48;
        return (
          <g key={r.addr} className="cursor-pointer" onClick={() => jump(r.id)}>
            <rect x="492" y={y} width="360" height="40" rx="3" fill={bg} stroke={gridSub} />
            <rect x="498" y={y + 8} width="72" height="24" rx="3" fill={isDark ? '#451a03' : '#fef3c7'} stroke={wireAmber} />
            <text x="534" y={y + 23} textAnchor="middle" fill={wireAmber} fontSize="9.2" fontWeight="700" fontFamily="monospace">
              {r.addr}
            </text>
            <text x="580" y={y + 17} fill={textMain} fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
              {r.label}
            </text>
            <text x="580" y={y + 32} fill={textSub} fontSize="8.6" fontFamily="monospace">
              Domino {r.term} · Dây {r.wire} (220VAC → A1)
            </text>
            {/* Wire going right to Typical DOL Circuit */}
            {i === 0 && (
              <line x1="852" y1={y + 20} x2="896" y2={y + 20} stroke={wireAmber} strokeWidth="1.8" />
            )}
          </g>
        );
      })}

      <text x="672" y="654" textAnchor="middle" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Chân A2 toàn bộ cuộn hút K1–K18 &amp; R1–R4 nối chung dây trung tính N (Dây 00)
      </text>

      {/* ==================== RIGHT PANEL: TYPICAL DOL POWER & CONTROL CIRCUIT ==================== */}
      <rect x="896" y="82" width="396" height="588" rx="5" fill={cardBg} stroke={wireRed} strokeWidth="1.4" />
      <rect x="896" y="82" width="396" height="28" rx="4" fill={isDark ? '#7f1d1d' : '#dc2626'} />
      <text x="908" y="100" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        C. MẠCH ĐẤU NỐI ĐIỂN HÌNH 01 LỘ DOL (ÁP DỤNG CHO K1–K18)
      </text>

      {/* Top Sub-box: 3-Phase Power Circuit */}
      <rect x="910" y="122" width="368" height="218" rx="4" fill={bg} stroke={gridSub} />
      <text x="922" y="140" fill={wireRed} fontSize="10" fontWeight="700" fontFamily="monospace">
        1. MẠCH ĐỘNG LỰC 3 PHA (380V/50Hz — 0% VFD)
      </text>
      {/* 3 phase rails L1 L2 L3 */}
      {['L1', 'L2', 'L3'].map((ph, idx) => {
        const px = 960 + idx * 34;
        const c = idx === 0 ? '#ef4444' : idx === 1 ? '#eab308' : '#3b82f6';
        return (
          <g key={ph}>
            <text x={px} y="158" textAnchor="middle" fill={c} fontSize="9.5" fontWeight="700" fontFamily="monospace">
              {ph}
            </text>
            <line x1={px} y1="163" x2={px} y2="188" stroke={c} strokeWidth="1.8" />
            {/* MPCB switch */}
            <line x1={px} y1="188" x2={px - 7} y2="205" stroke={c} strokeWidth="1.8" />
            <line x1={px} y1="207" x2={px} y2="232" stroke={c} strokeWidth="1.8" />
            {/* Contactor K contact */}
            <line x1={px} y1="232" x2={px - 7} y2="248" stroke={c} strokeWidth="1.8" />
            <line x1={px} y1="250" x2={px} y2="270" stroke={c} strokeWidth="1.8" />
            {/* OL heater */}
            <rect x={px - 5} y="270" width="10" height="14" fill="none" stroke={c} strokeWidth="1.4" />
            <line x1={px} y1="284" x2={px} y2="304" stroke={c} strokeWidth="1.8" />
          </g>
        );
      })}
      {/* Dashed ganging lines */}
      <line x1="948" y1="196" x2="1038" y2="196" stroke={textSub} strokeDasharray="3,2" />
      <text x="1050" y="200" fill={textMain} fontSize="9.2" fontWeight="700" fontFamily="monospace">
        MPCB (Bảo vệ ngắn mạch)
      </text>
      <line x1="948" y1="240" x2="1038" y2="240" stroke={textSub} strokeDasharray="3,2" />
      <text x="1050" y="244" fill={textMain} fontSize="9.2" fontWeight="700" fontFamily="monospace">
        Contactor K (Đóng cắt DOL)
      </text>
      <text x="1050" y="280" fill={textMain} fontSize="9.2" fontWeight="700" fontFamily="monospace">
        Rơ-le nhiệt OL (Chỉnh = In)
      </text>
      {/* Motor Circle */}
      <circle cx="994" cy="316" r="18" fill={cardBg} stroke={wireAmber} strokeWidth="2" />
      <text x="994" y="320" textAnchor="middle" fill={textMain} fontSize="10" fontWeight="700" fontFamily="monospace">
        M 3~
      </text>
      <text x="1050" y="315" fill={textSub} fontSize="9" fontFamily="sans-serif">
        Động cơ bơm / thổi khí 3P-380V
      </text>
      <text x="1050" y="329" fill={wireGreen} fontSize="9" fontWeight="600" fontFamily="sans-serif">
        + Nối đất PE vỏ máy (Dây vàng-xanh)
      </text>

      {/* Bottom Sub-box: 220VAC Control Circuit (MAN - 0 - AUTO + OL 95-96 + PLC Q) */}
      <rect x="910" y="352" width="368" height="306" rx="4" fill={bg} stroke={gridSub} />
      <text x="922" y="370" fill={wireBlue} fontSize="10" fontWeight="700" fontFamily="monospace">
        2. MẠCH ĐIỀU KHIỂN 220VAC (MAN – 0 – AUTO &amp; BẢO VỆ CỨNG)
      </text>

      {/* Top Rail L (220VAC) & Bottom Rail N */}
      <line x1="924" y1="388" x2="1264" y2="388" stroke={wireRed} strokeWidth="2" />
      <text x="926" y="384" fill={wireRed} fontSize="8.5" fontWeight="700" fontFamily="monospace">
        L (220VAC sau MCB 6A &amp; E-STOP &amp; PFR)
      </text>

      <line x1="924" y1="636" x2="1264" y2="636" stroke={wireBlue} strokeWidth="2" />
      <text x="926" y="650" fill={wireBlue} fontSize="8.5" fontWeight="700" fontFamily="monospace">
        N (Trung tính chung 220VAC — Dây 00)
      </text>

      {/* Branch 1: MAN Branch (x=965) */}
      <line x1="965" y1="388" x2="965" y2="418" stroke={wireAmber} strokeWidth="1.6" />
      <rect x="932" y="418" width="66" height="24" rx="3" fill={cardBg} stroke={wireAmber} />
      <text x="965" y="433" textAnchor="middle" fill={wireAmber} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        SW: MAN
      </text>
      <line x1="965" y1="442" x2="965" y2="466" stroke={wireAmber} strokeWidth="1.6" />
      <rect x="932" y="466" width="66" height="24" rx="3" fill={cardBg} stroke={textSub} />
      <text x="965" y="481" textAnchor="middle" fill={textMain} fontSize="8.5" fontFamily="monospace">
        ON/OFF
      </text>
      <line x1="965" y1="490" x2="965" y2="512" stroke={wireAmber} strokeWidth="1.6" />

      {/* Branch 2: AUTO Branch (x=1065) */}
      <line x1="1065" y1="388" x2="1065" y2="418" stroke={wireGreen} strokeWidth="1.6" />
      <rect x="1028" y="418" width="74" height="24" rx="3" fill={cardBg} stroke={wireGreen} />
      <text x="1065" y="433" textAnchor="middle" fill={wireGreen} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        SW: AUTO
      </text>
      <line x1="1065" y1="442" x2="1065" y2="466" stroke={wireGreen} strokeWidth="1.6" />
      <rect x="1022" y="466" width="86" height="24" rx="3" fill={isDark ? '#064e3b' : '#dcfce7'} stroke={wireGreen} />
      <text x="1065" y="481" textAnchor="middle" fill={wireGreen} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        PLC DO (Q)
      </text>
      <line x1="1065" y1="490" x2="1065" y2="512" stroke={wireGreen} strokeWidth="1.6" />

      {/* Merge MAN + AUTO -> Hardwired OL 95-96 -> Coil K */}
      <line x1="965" y1="512" x2="1065" y2="512" stroke={textMain} strokeWidth="1.8" />
      <line x1="1015" y1="512" x2="1015" y2="532" stroke={textMain} strokeWidth="1.8" />
      <rect x="964" y="532" width="102" height="24" rx="3" fill={isDark ? '#2a1215' : '#fef2f2'} stroke={wireRed} />
      <text x="1015" y="547" textAnchor="middle" fill={wireRed} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        OL (95-96 NC)
      </text>
      <line x1="1015" y1="556" x2="1015" y2="578" stroke={textMain} strokeWidth="1.8" />
      <rect x="975" y="578" width="80" height="30" rx="4" fill={isDark ? '#172554' : '#dbeafe'} stroke={wireBlue} strokeWidth="1.5" />
      <text x="1015" y="597" textAnchor="middle" fill={wireBlue} fontSize="10" fontWeight="700" fontFamily="monospace">
        CUỘN K (A1-A2)
      </text>
      <line x1="1015" y1="608" x2="1015" y2="636" stroke={wireBlue} strokeWidth="1.8" />

      {/* Branch 3: Pilot Lamps RUN (K-NO) & TRIP (OL 97-98) */}
      <line x1="1158" y1="388" x2="1158" y2="466" stroke={wireGreen} strokeWidth="1.5" />
      <rect x="1128" y="466" width="60" height="24" rx="3" fill={cardBg} stroke={wireGreen} />
      <text x="1158" y="481" textAnchor="middle" fill={wireGreen} fontSize="8.5" fontFamily="monospace">
        K (13-14)
      </text>
      <line x1="1158" y1="490" x2="1158" y2="564" stroke={wireGreen} strokeWidth="1.5" />
      <circle cx="1158" cy="582" r="16" fill={isDark ? '#064e3b' : '#dcfce7'} stroke={wireGreen} strokeWidth="1.6" />
      <text x="1158" y="585.5" textAnchor="middle" fill={wireGreen} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        RUN
      </text>
      <line x1="1158" y1="598" x2="1158" y2="636" stroke={wireBlue} strokeWidth="1.5" />

      <line x1="1232" y1="388" x2="1232" y2="466" stroke={wireRed} strokeWidth="1.5" />
      <rect x="1198" y="466" width="68" height="24" rx="3" fill={cardBg} stroke={wireRed} />
      <text x="1232" y="481" textAnchor="middle" fill={wireRed} fontSize="8.5" fontFamily="monospace">
        OL (97-98)
      </text>
      <line x1="1232" y1="490" x2="1232" y2="564" stroke={wireRed} strokeWidth="1.5" />
      <circle cx="1232" cy="582" r="16" fill={isDark ? '#2a1215' : '#fee2e2'} stroke={wireRed} strokeWidth="1.6" />
      <text x="1232" y="585.5" textAnchor="middle" fill={wireRed} fontSize="8.5" fontWeight="700" fontFamily="monospace">
        TRIP
      </text>
      <line x1="1232" y1="598" x2="1232" y2="636" stroke={wireBlue} strokeWidth="1.5" />

      {/* ==================== BOTTOM NOTES & TCVN TITLE BLOCK ==================== */}
      <rect x="28" y="684" width="760" height="108" rx="4" fill={cardBg} stroke={gridSub} />
      <text x="40" y="702" fill={textMain} fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        QUY CÁCH ĐẤU DÂY &amp; AN TOÀN MẠCH ĐIỀU KHIỂN TỦ EP:
      </text>
      <text x="40" y="719" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        • Dây mạch lực 3P: Đỏ (L1), Vàng (L2), Xanh dương (L3), Đen (N), Vàng-Xanh (PE); bấm đầu cốt ép thủy lực &amp; bọc ống co nhiệt.
      </text>
      <text x="40" y="735" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        • Dây mạch điều khiển 220VAC: Dây đồng mềm CV 0,75–1,0 mm² màu đỏ/đen; mạch 24VDC PLC màu xanh dương/trắng, đánh số ống lồng khớp 100% cầu đấu X1–X3.
      </text>
      <text x="40" y="751" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        • Tiếp điểm thường đóng OL (95-96) đấu nối tiếp CỨNG trước cuộn hút K để bảo vệ động cơ ngay cả khi đang gạt chế độ chạy tay (MAN).
      </text>
      <text x="40" y="767" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        • Tiếp điểm thường mở OL (97-98) đấu song song đèn báo TRIP vàng trên mặt tủ và đưa tín hiệu về PLC (I2.2–I2.7) để tự động gọi bơm dự phòng.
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
        HẠNG MỤC: TỦ ĐIỆN ĐIỀU KHIỂN PLC S7-1200 (EP) — 52,8 m³/NGÀY
      </text>
      <text x="812" y="739" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Tên bản vẽ: Sơ đồ đấu nối chân PLC &amp; Mạch điều khiển điển hình DOL
      </text>
      <text x="812" y="760" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Đơn vị: {PROJECT_INFO.contractor}
      </text>
      <text x="812" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Tiêu chuẩn: IEC 60617 · IEC 61131-3
      </text>
      <text x="1090" y="760" fill={wireBlue} fontSize="10" fontWeight="700" fontFamily="monospace">
        SỐ HIỆU: {PROJECT_INFO.drawingCode}-WIR-02
      </text>
      <text x="1090" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        TỶ LỆ: NTS · TỜ 02/06
      </text>
    </svg>
  );
};

export interface PlcIoRow {
  address: string;
  channelType: 'DI' | 'DO' | 'AI' | 'COM';
  signalName: string;
  deviceCode: string;
  starter: string;
  interlockRule: string;
  entityId?: string;
}

export const PLC_IO_LIST: PlcIoRow[] = [
  {
    address: 'I0.0',
    channelType: 'DI',
    signalName: 'Công tắc chọn chế độ AUTO / MAN',
    deviceCode: 'SS-MODE',
    starter: '24VDC',
    interlockRule: 'AUTO: PLC tự động luân phiên; MAN: Nút nhấn chạy thử từng thiết bị khi T&C',
    entityId: 'EP',
  },
  {
    address: 'I0.1',
    channelType: 'DI',
    signalName: 'Nút dừng khẩn cấp & Bảo vệ mất pha',
    deviceCode: 'E-STOP / PFR',
    starter: 'NC 24VDC',
    interlockRule: 'Ngắt toàn bộ cuộn hút Contactor K1–K18 khi mất pha, đảo pha hoặc nhấn E-STOP',
    entityId: 'EP',
  },
  {
    address: 'I0.2 – I0.4',
    channelType: 'DI',
    signalName: 'Phao mức bể T01-B (Cạn / Chạy / Đầy tràn)',
    deviceCode: 'LS-01B (L/H/HH)',
    starter: 'Tiếp điểm khô',
    interlockRule: 'H: Chạy luân phiên WP01B-A/B; HH: Chạy cả 2 bơm + báo còi; L: Cắt chống chạy khô',
    entityId: 'T01-B',
  },
  {
    address: 'I0.5 – I0.7',
    channelType: 'DI',
    signalName: 'Phao mức bể điều hòa T02 (Cạn / Chạy / Đầy)',
    deviceCode: 'LS-02 (L/H/HH)',
    starter: 'Tiếp điểm khô',
    interlockRule: 'H: Chạy luân phiên WP02-A/B (8h đổi bơm); L: Cắt WP02 & ĐL-01/03/04',
    entityId: 'T02',
  },
  {
    address: 'I1.0 – I1.2',
    channelType: 'DI',
    signalName: 'Phao mức bể đệm T07A (Cạn / Chạy / Đầy)',
    deviceCode: 'LS-07A (L/H/HH)',
    starter: 'Tiếp điểm khô',
    interlockRule: 'H: Chạy luân phiên bơm lọc FP07A-A/B + liên động ĐL-02 Chlorine; L: Cắt bảo vệ',
    entityId: 'T07A',
  },
  {
    address: 'I1.3 – I1.5',
    channelType: 'DI',
    signalName: 'Phao mức bể khử trùng T07B (Cạn / Chạy / Đầy)',
    deviceCode: 'LS-07B (L/H/HH)',
    starter: 'Tiếp điểm khô',
    interlockRule: 'H: Chạy luân phiên WP07B-A/B xả sạch ra HG-02; L: Cắt chống chạy khô',
    entityId: 'T07B',
  },
  {
    address: 'I1.6 – I2.1',
    channelType: 'DI',
    signalName: 'Phao báo cạn 04 bồn hóa chất ChT01–04',
    deviceCode: 'LS-ChT01..04',
    starter: 'Tiếp điểm khô',
    interlockRule: 'Cắt bơm định lượng tương ứng và báo cảnh báo "Hết hóa chất" trên HMI Kaman KIH-G070-W (DB13.DBX0.13)',
    entityId: 'ChT',
  },
  {
    address: 'I2.2 – I2.7',
    channelType: 'DI',
    signalName: 'Tiếp điểm báo quá tải Rơ-le nhiệt các cụm động cơ',
    deviceCode: 'OL1 – OL18',
    starter: '95-96 / 97-98',
    interlockRule: 'Khi bơm A báo Trip quá tải → PLC lập tức chuyển sang bơm B dự phòng, hú còi & log Alarm HMI',
    entityId: 'EP',
  },
  {
    address: 'IW64',
    channelType: 'AI',
    signalName: 'Lưu lượng tức thời dự phòng kép (4–20mA)',
    deviceCode: 'FLOWTECH R250',
    starter: '4–20mA / 24VDC',
    interlockRule: 'Tín hiệu song song/dự phòng với RS485 ID 1; kiểm chuẩn lưu lượng bơm T&C và cảnh báo >52,8 m³/ng',
    entityId: 'FLOWTECH',
  },
  {
    address: 'CB 1241 (RS485)',
    channelType: 'COM',
    signalName: 'Bus RS485 Modbus RTU (ID 1 FLOWTECH + ID 2 EM-3P)',
    deviceCode: 'FLOWTECH + EM-3P',
    starter: '9600 8-N-1 · 120Ω',
    interlockRule: 'Đọc trực tiếp m³/h, m³ tổng (DB10) & kW, kWh, PF, U/I tủ EP (DB14); PLC tính SEC = kWh/m³ lên HMI',
    entityId: 'FLOWTECH',
  },
  {
    address: 'Q0.0 – Q0.1',
    channelType: 'DO',
    signalName: 'Đóng Contactor DOL Bơm thô WP01B-A / B',
    deviceCode: 'K1 / K2 (0,4 kW)',
    starter: 'DOL 380V (50Hz)',
    interlockRule: 'Luân phiên theo chu kỳ phao LS-01B; lưu lượng khống chế 3,41 m³/h bằng Bypass DN34',
    entityId: 'T01-B',
  },
  {
    address: 'Q0.2 – Q0.3',
    channelType: 'DO',
    signalName: 'Đóng Contactor DOL Bơm điều hòa WP02-A / B',
    deviceCode: 'K3 / K4 (0,4 kW)',
    starter: 'DOL 380V (50Hz)',
    interlockRule: 'Luân phiên 8h/lượt khi LS-02 đủ mức; lưu lượng khống chế 2,20 m³/h bằng van Bypass BV-02',
    entityId: 'T02',
  },
  {
    address: 'Q0.4 – Q0.5',
    channelType: 'DO',
    signalName: 'Đóng Contactor DOL Khuấy chìm MX03-A / B',
    deviceCode: 'K5 / K6 (0,25 kW)',
    starter: 'DOL 380V (50Hz)',
    interlockRule: 'Chạy luân phiên 24/24h trong bể Anoxic T03 (đã bỏ bơm WP03)',
    entityId: 'T03',
  },
  {
    address: 'Q0.6 – Q0.7',
    channelType: 'DO',
    signalName: 'Đóng Contactor DOL Bơm tuần hoàn Nitrate WP04-A / B',
    deviceCode: 'K7 / K8 (0,75 kW)',
    starter: 'DOL 380V (50Hz)',
    interlockRule: 'Chạy liên động cùng WP02; khống chế IR = 3,0–3,5 m³/h bằng nhánh Bypass hồi T04',
    entityId: 'T04',
  },
  {
    address: 'Q1.0 – Q1.1',
    channelType: 'DO',
    signalName: 'Đóng Contactor DOL Bơm bùn RAS/WAS WP05-A / B',
    deviceCode: 'K9 / K10 (0,4 kW)',
    starter: 'DOL 380V (50Hz)',
    interlockRule: 'Luân phiên 8h; điều tiết RAS 3,0 m³/h và xả dư WAS bằng cụm van tay/bypass',
    entityId: 'T05',
  },
  {
    address: 'Q1.2 – Q1.3',
    channelType: 'DO',
    signalName: 'Đóng Contactor DOL Bơm cấp lọc áp lực FP07A-A / B',
    deviceCode: 'K11 / K12 (0,9 kW)',
    starter: 'DOL 380V (50Hz)',
    interlockRule: 'Chạy theo phao LS-07A; khống chế áp lọc 1,5–2,5 bar qua van Bypass hồi T07A',
    entityId: 'FP07A',
  },
  {
    address: 'Q1.4 – Q1.5',
    channelType: 'DO',
    signalName: 'Đóng Contactor DOL Bơm xả sạch WP07B-A / B',
    deviceCode: 'K13 / K14 (0,75 kW)',
    starter: 'DOL 380V (50Hz)',
    interlockRule: 'Luân phiên theo phao LS-07B bơm nước chuẩn A ra HG-02',
    entityId: 'T07B',
  },
  {
    address: 'Q1.6 – Q1.7',
    channelType: 'DO',
    signalName: 'Đóng Contactor DOL Máy thổi khí AB04-A / B',
    deviceCode: 'K15 / K16 (2,2 kW)',
    starter: 'DOL 380V (50Hz)',
    interlockRule: 'Luân phiên 8h liên tục 24/24h; cân bằng khí T02/T04/T06 bằng van bướm & van xả PRV',
    entityId: 'AB04',
  },
  {
    address: 'Q2.0 – Q2.3',
    channelType: 'DO',
    signalName: 'Relay ON/OFF 04 Bơm định lượng ĐL01–04 + Quạt mùi QH + Bơm DP',
    deviceCode: 'R1–R4 / K17–K18',
    starter: 'ON/OFF · DOL',
    interlockRule: 'ĐL01/03/04 liên động WP02; ĐL02 liên động FP07A; QH/DP chạy liên tục khử mùi; chỉnh cơ Stroke %',
    entityId: 'ChT',
  },
];

/**
 * TỜ 03: SƠ ĐỒ KIẾN TRÚC ĐIỀU KHIỂN PLC S7-1200 & CỤM BYPASS T&C (MMQN-1025-PLC-03)
 */
export const PlcArchitectureSvg: React.FC<SvgSheetProps> = ({
  theme,
  svgRef,
  onSelectEntity,
}) => {
  const isDark = theme === 'dark-studio';
  const bgCanvas = isDark ? '#0b1220' : '#f8fafc';
  const cardFill = isDark ? '#111c32' : '#ffffff';
  const cardStroke = isDark ? '#334155' : '#cbd5e1';
  const textMain = isDark ? '#f1f5f9' : '#0f172a';
  const textSub = isDark ? '#94a3b8' : '#475569';
  const accentBlue = isDark ? '#38bdf8' : '#0284c7';
  const accentEmerald = isDark ? '#34d399' : '#059669';
  const accentAmber = isDark ? '#fbbf24' : '#d97706';
  const accentRed = isDark ? '#f87171' : '#dc2626';
  const accentPurple = isDark ? '#c084fc' : '#7c3aed';

  const jump = (id?: string) => {
    if (id && onSelectEntity) onSelectEntity(id);
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1180 710"
      className="w-full h-auto block select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <marker
          id="plc-arrow-blue"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={accentBlue} />
        </marker>
        <marker
          id="plc-arrow-amber"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={accentAmber} />
        </marker>
        <marker
          id="plc-arrow-green"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={accentEmerald} />
        </marker>
      </defs>

      <rect x="0" y="0" width="1180" height="710" rx="8" fill={bgCanvas} />

      <rect x="16" y="14" width="1148" height="44" rx="5" fill={cardFill} stroke={cardStroke} />
      <text x="30" y="33" fill={textMain} fontSize="13" fontWeight="700" fontFamily="sans-serif">
        TỜ 03 · KIẾN TRÚC ĐIỀU KHIỂN PLC S7-1200, KHỞI ĐỘNG TRỰC TIẾP DOL &amp; CỤM BYPASS T&amp;C
      </text>
      <text x="30" y="49" fill={textSub} fontSize="10" fontFamily="monospace">
        HTXLNT 52,8 m³/ngày · Mã bản vẽ: {PROJECT_INFO.drawingCode}-PLC-03 · 3P-380V/50Hz · 0% VFD · Bấm khối thiết bị để xem 3D
      </text>
      <rect
        x="928"
        y="22"
        width="222"
        height="28"
        rx="4"
        fill={isDark ? '#1e293b' : '#fef2f2'}
        stroke={accentRed}
      />
      <text
        x="1039"
        y="40"
        textAnchor="middle"
        fill={accentRed}
        fontSize="10.5"
        fontWeight="700"
        fontFamily="monospace"
      >
        KHÔNG BIẾN TẦN · 100% DOL
      </text>

      {/* ZONE 1 */}
      <rect x="16" y="72" width="275" height="190" rx="6" fill={cardFill} stroke={cardStroke} />
      <text x="28" y="92" fill={accentRed} fontSize="11" fontWeight="700" fontFamily="sans-serif">
        1. NGUỒN ĐỘNG LỰC &amp; BẢO VỆ (TỦ EP)
      </text>
      <line x1="28" y1="99" x2="278" y2="99" stroke={cardStroke} />

      <g className="cursor-pointer" onClick={() => jump('EP')}>
        <rect x="28" y="110" width="250" height="36" rx="4" fill={isDark ? '#1e293b' : '#fff7ed'} stroke={accentAmber} />
        <text x="38" y="126" fill={textMain} fontSize="10.5" fontWeight="700" fontFamily="monospace">
          NGUỒN 3P-380V + MCCB TỔNG 63A
        </text>
        <text x="38" y="140" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
          Công tơ EM · Bảo vệ mất pha / đảo pha (PFR)
        </text>
      </g>

      <rect x="28" y="156" width="120" height="44" rx="4" fill={isDark ? '#172554' : '#eff6ff'} stroke={accentBlue} />
      <text x="88" y="175" textAnchor="middle" fill={textMain} fontSize="10" fontWeight="700" fontFamily="monospace">
        PSU 24VDC / 5A
      </text>
      <text x="88" y="190" textAnchor="middle" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Cấp PLC, HMI, Phao
      </text>

      <rect x="158" y="156" width="120" height="44" rx="4" fill={isDark ? '#2a1215' : '#fef2f2'} stroke={accentRed} />
      <text x="218" y="175" textAnchor="middle" fill={accentRed} fontSize="10" fontWeight="700" fontFamily="monospace">
        E-STOP / MAN-AUTO
      </text>
      <text x="218" y="190" textAnchor="middle" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Dừng khẩn &amp; Chế độ
      </text>

      <rect x="28" y="210" width="250" height="42" rx="4" fill={isDark ? '#0f172a' : '#f1f5f9'} stroke={cardStroke} />
      <text x="38" y="227" fill={textMain} fontSize="10" fontWeight="700" fontFamily="sans-serif">
        Thanh cái 380V → 18 bộ khởi động DOL
      </text>
      <text x="38" y="242" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Mỗi động cơ: MPCB + Contactor K + OL
      </text>

      {/* ZONE 2 */}
      <rect x="16" y="276" width="275" height="236" rx="6" fill={cardFill} stroke={cardStroke} />
      <text x="28" y="296" fill={accentEmerald} fontSize="11" fontWeight="700" fontFamily="sans-serif">
        2. TÍN HIỆU HIỆN TRƯỜNG (DI / AI)
      </text>
      <line x1="28" y1="303" x2="278" y2="303" stroke={cardStroke} />

      {[
        { y: 314, code: 'LS-01B (I0.2–I0.4)', desc: 'Phao T01-B (Cạn / Chạy / Đầy tràn)', id: 'T01-B', c: accentEmerald },
        { y: 350, code: 'LS-02 (I0.5–I0.7)', desc: 'Phao T02 Điều hòa (Chạy WP02 / Cạn)', id: 'T02', c: accentEmerald },
        { y: 386, code: 'LS-07A/B (I1.0–I1.5)', desc: 'Phao T07A (FP07A) & T07B (WP07B)', id: 'T07A', c: accentEmerald },
        { y: 422, code: 'LS-ChT + OL (I1.6–I2.7)', desc: 'Báo cạn 4 bồn HC & Quá tải nhiệt OL', id: 'ChT', c: accentAmber },
        { y: 458, code: 'FLOWTECH + EM-3P (RS485)', desc: 'CB 1241 ID 1–2 (+ IW64 dự phòng) · DB10/DB14', id: 'FLOWTECH', c: accentBlue },
      ].map((s) => (
        <g key={s.code} className="cursor-pointer" onClick={() => jump(s.id)}>
          <rect x="28" y={s.y} width="250" height="30" rx="4" fill={isDark ? '#0f172a' : '#f8fafc'} stroke={s.c} strokeWidth="1.2" />
          <text x="36" y={s.y + 13} fill={s.c} fontSize="9.8" fontWeight="700" fontFamily="monospace">
            {s.code}
          </text>
          <text x="36" y={s.y + 25} fill={textSub} fontSize="9.2" fontFamily="sans-serif">
            {s.desc}
          </text>
        </g>
      ))}

      <path d="M 291 390 L 340 390" stroke={accentEmerald} strokeWidth="2" markerEnd="url(#plc-arrow-green)" />
      <text x="315" y="382" textAnchor="middle" fill={accentEmerald} fontSize="9.5" fontFamily="monospace" fontWeight="700">
        DI/AI
      </text>
      <path d="M 291 178 L 340 178" stroke={accentBlue} strokeWidth="2" markerEnd="url(#plc-arrow-blue)" />
      <text x="315" y="170" textAnchor="middle" fill={accentBlue} fontSize="9.5" fontFamily="monospace" fontWeight="700">
        24VDC
      </text>

      {/* ZONE 3 */}
      <rect x="344" y="72" width="266" height="440" rx="6" fill={cardFill} stroke={accentBlue} strokeWidth="1.8" />
      <rect x="344" y="72" width="266" height="34" rx="5" fill={isDark ? '#0c4a6e' : '#0284c7'} />
      <text x="477" y="93" textAnchor="middle" fill="#ffffff" fontSize="11.2" fontWeight="700" fontFamily="sans-serif">
        3. BỘ ĐIỀU KHIỂN TRUNG TÂM PLC &amp; HMI
      </text>

      <rect x="358" y="118" width="238" height="66" rx="5" fill={isDark ? '#0f172a' : '#f0f9ff'} stroke={accentBlue} />
      <text x="477" y="135" textAnchor="middle" fill={textMain} fontSize="10" fontWeight="700" fontFamily="monospace">
        IOT HMI KAMAN KIH-G070-W (7&quot;)
      </text>
      <text x="477" y="151" textAnchor="middle" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        LAN Modbus TCP (Port 502 · MB_SERVER) + Wi-Fi EdgeAccess2
      </text>
      <text x="477" y="167" textAnchor="middle" fill={accentBlue} fontSize="8.8" fontFamily="monospace">
        Trend eMMC · kW/kWh · SEC (kWh/m³) · Báo &gt;52,8 m³
      </text>

      <line x1="477" y1="184" x2="477" y2="206" stroke={accentBlue} strokeWidth="2" markerEnd="url(#plc-arrow-blue)" />

      <rect x="358" y="210" width="238" height="148" rx="5" fill={isDark ? '#1e293b' : '#ffffff'} stroke={accentBlue} strokeWidth="1.5" />
      <text x="477" y="229" textAnchor="middle" fill={accentBlue} fontSize="10.8" fontWeight="700" fontFamily="monospace">
        PLC SIEMENS S7-1200 (1214C)
      </text>
      <text x="477" y="245" textAnchor="middle" fill={textSub} fontSize="9" fontFamily="monospace">
        + CB 1241 RS485 + SM1223 (16DI/16DO)
      </text>
      <line x1="368" y1="254" x2="586" y2="254" stroke={cardStroke} />
      <text x="368" y="272" fill={textMain} fontSize="9.4" fontWeight="600" fontFamily="sans-serif">
        • Luân phiên Duty / Standby tự động (8h)
      </text>
      <text x="368" y="289" fill={textMain} fontSize="9.4" fontWeight="600" fontFamily="sans-serif">
        • Tự chuyển bơm dự phòng khi OL Trip
      </text>
      <text x="368" y="306" fill={textMain} fontSize="9.4" fontWeight="600" fontFamily="sans-serif">
        • Liên động 4 bơm hóa chất theo bơm
      </text>
      <text x="368" y="323" fill={textMain} fontSize="9.4" fontWeight="600" fontFamily="sans-serif">
        • Chống chạy khô theo phao LS (trễ 3s)
      </text>
      <text x="368" y="340" fill={accentRed} fontSize="9.4" fontWeight="700" fontFamily="sans-serif">
        • Xuất lệnh ON/OFF DOL — KHÔNG VFD
      </text>

      <rect x="358" y="372" width="238" height="126" rx="5" fill={isDark ? '#0f172a' : '#f8fafc'} stroke={cardStroke} />
      <text x="477" y="390" textAnchor="middle" fill={textMain} fontSize="10" fontWeight="700" fontFamily="monospace">
        KHỐI NGÕ RA RELAY (DO)
      </text>
      <text x="368" y="409" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Q0.0–0.3: WP01B · WP02 (DOL)
      </text>
      <text x="368" y="426" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Q0.4–0.7: MX03 · WP04 (DOL)
      </text>
      <text x="368" y="443" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Q1.0–1.5: WP05 · FP07A · WP07B
      </text>
      <text x="368" y="460" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Q1.6–1.7: Root Blower AB04-A/B
      </text>
      <text x="368" y="477" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Q2.0–2.3: ĐL01–04 · QH · DP
      </text>

      <path d="M 610 280 L 664 280" stroke={accentAmber} strokeWidth="2.2" markerEnd="url(#plc-arrow-amber)" />
      <text x="637" y="270" textAnchor="middle" fill={accentAmber} fontSize="9.5" fontFamily="monospace" fontWeight="700">
        DO 220V
      </text>
      <text x="637" y="294" textAnchor="middle" fill={textSub} fontSize="9" fontFamily="monospace">
        Cuộn K
      </text>

      {/* ZONE 4 */}
      <rect x="668" y="72" width="496" height="440" rx="6" fill={cardFill} stroke={cardStroke} />
      <text x="682" y="92" fill={accentAmber} fontSize="10.8" fontWeight="700" fontFamily="sans-serif">
        4. KHỐI KHỞI ĐỘNG TRỰC TIẾP DOL (MPCB + K + OL) — 0% VFD
      </text>
      <line x1="682" y1="99" x2="1150" y2="99" stroke={cardStroke} />

      {[
        {
          y: 112,
          tag: 'WP01B-A/B (0,4kW)',
          k: 'DOL K1/K2',
          sub: 'Bơm thô T01-B → T02 · Q_tk = 3,41 m³/h',
          byp: 'Bypass DN34 hồi T01-B',
          id: 'T01-B',
          c: accentAmber,
        },
        {
          y: 162,
          tag: 'WP02-A/B (0,4kW)',
          k: 'DOL K3/K4',
          sub: 'Bơm điều hòa T02 → T03 · Q_tk = 2,20 m³/h',
          byp: 'Bypass DN34 hồi T02',
          id: 'T02',
          c: accentBlue,
        },
        {
          y: 212,
          tag: 'WP04-A/B (0,75kW)',
          k: 'DOL K7/K8',
          sub: 'Bơm tuần hoàn Nitrate T04 → T03 · 3,5–4,0 m³/h',
          byp: 'Bypass DN34 hồi T04',
          id: 'T04',
          c: accentBlue,
        },
        {
          y: 262,
          tag: 'WP05-A/B (0,4kW)',
          k: 'DOL K9/K10',
          sub: 'Bơm bùn RAS (T03) & WAS (T06) · 3,0 m³/h',
          byp: 'Van nhánh RAS/WAS/Byp',
          id: 'T05',
          c: accentAmber,
        },
        {
          y: 312,
          tag: 'FP07A-A/B (0,9kW)',
          k: 'DOL K11/K12',
          sub: 'Bơm ly tâm cấp lọc FT07 · 3,0–3,5 m³/h',
          byp: 'Bypass DN34 hồi T07A',
          id: 'FP07A',
          c: accentBlue,
        },
        {
          y: 362,
          tag: 'AB04-A/B (2,2kW)',
          k: 'DOL K15/K16',
          sub: 'Máy thổi khí Root Blower · 112,72 m³/h',
          byp: 'Van xả PRV + Van nhánh',
          id: 'AB04',
          c: accentPurple,
        },
        {
          y: 412,
          tag: 'WP07B · MX03 · QH/DP',
          k: 'DOL K5–K18',
          sub: 'Xả sạch T07B · Khuấy T03 · Tháp mùi BH',
          byp: 'Byp WP07B · Bỏ WP03',
          id: 'T07B',
          c: accentEmerald,
        },
        {
          y: 462,
          tag: 'ĐL01 – ĐL04 (4×42W)',
          k: 'ON/OFF R1–R4',
          sub: 'Mật rỉ · Chlorine · Na2CO3 · PAC (liên động)',
          byp: 'Chỉnh cơ Stroke 0–100%',
          id: 'ChT',
          c: accentEmerald,
        },
      ].map((m) => (
        <g key={m.tag} className="cursor-pointer" onClick={() => jump(m.id)}>
          <rect x="682" y={m.y} width="468" height="40" rx="4" fill={isDark ? '#0f172a' : '#f8fafc'} stroke={cardStroke} />
          <rect x="688" y={m.y + 6} width="92" height="28" rx="3" fill={isDark ? '#1e293b' : '#e2e8f0'} />
          <text x="734" y={m.y + 24} textAnchor="middle" fill={m.c} fontSize="9.8" fontWeight="700" fontFamily="monospace">
            {m.k}
          </text>
          <text x="790" y={m.y + 17} fill={textMain} fontSize="10.5" fontWeight="700" fontFamily="monospace">
            {m.tag}
          </text>
          <text x="790" y={m.y + 32} fill={textSub} fontSize="9.3" fontFamily="sans-serif">
            {m.sub}
          </text>
          <rect
            x="992"
            y={m.y + 7}
            width="150"
            height="26"
            rx="3"
            fill={isDark ? '#064e3b' : '#ecfdf5'}
            stroke={accentEmerald}
            strokeWidth="0.9"
          />
          <text x="1067" y={m.y + 23} textAnchor="middle" fill={accentEmerald} fontSize="9.2" fontWeight="700" fontFamily="monospace">
            {m.byp}
          </text>
        </g>
      ))}

      {/* ZONE 5 */}
      <rect x="16" y="528" width="1148" height="166" rx="6" fill={cardFill} stroke={accentEmerald} strokeWidth="1.5" />
      <text x="30" y="549" fill={accentEmerald} fontSize="11.5" fontWeight="700" fontFamily="sans-serif">
        5. SƠ ĐỒ NGUYÊN LÝ CỤM ĐƯỜNG ỐNG BYPASS CÂN CHỈNH &amp; KHỐNG CHẾ LƯU LƯỢNG BƠM KHI T&amp;C (THAY THẾ BIẾN TẦN)
      </text>
      <line x1="30" y1="556" x2="1150" y2="556" stroke={cardStroke} />

      <rect x="34" y="574" width="142" height="96" rx="4" fill={isDark ? '#172554' : '#e0f2fe'} stroke={accentBlue} />
      <text x="105" y="596" textAnchor="middle" fill={accentBlue} fontSize="10.5" fontWeight="700" fontFamily="monospace">
        BỂ HÚT (T01B/T02...)
      </text>
      <text x="105" y="614" textAnchor="middle" fill={textSub} fontSize="9.5" fontFamily="sans-serif">
        Mực nước làm việc WL
      </text>
      <text x="105" y="632" textAnchor="middle" fill={accentEmerald} fontSize="9.2" fontWeight="700" fontFamily="monospace">
        Nhận nước hồi Bypass
      </text>
      <text x="105" y="654" textAnchor="middle" fill={textSub} fontSize="9" fontFamily="sans-serif">
        (khuấy nhẹ, chống cặn)
      </text>

      <line x1="176" y1="628" x2="236" y2="628" stroke={accentBlue} strokeWidth="3.5" />
      <circle cx="262" cy="628" r="24" fill={isDark ? '#1e293b' : '#ffffff'} stroke={accentBlue} strokeWidth="2.5" />
      <polygon points="255,616 277,628 255,640" fill={accentBlue} />
      <text x="262" y="669" textAnchor="middle" fill={textMain} fontSize="9.8" fontWeight="700" fontFamily="monospace">
        BƠM CHẠY DOL 50Hz
      </text>
      <text x="262" y="683" textAnchor="middle" fill={textSub} fontSize="9" fontFamily="sans-serif">
        (Q_bơm cố định, 0 VFD)
      </text>

      <line x1="286" y1="628" x2="348" y2="628" stroke={accentBlue} strokeWidth="3.5" />
      <rect x="348" y="616" width="38" height="24" rx="3" fill={cardFill} stroke={textMain} strokeWidth="1.4" />
      <text x="367" y="632" textAnchor="middle" fill={textMain} fontSize="10" fontWeight="700" fontFamily="monospace">
        CV
      </text>
      <text x="367" y="654" textAnchor="middle" fill={textSub} fontSize="9" fontFamily="sans-serif">
        Van 1 chiều
      </text>

      <line x1="386" y1="628" x2="452" y2="628" stroke={accentBlue} strokeWidth="3.5" />
      <line x1="420" y1="628" x2="420" y2="594" stroke={textMain} strokeWidth="1.5" />
      <circle cx="420" cy="582" r="13" fill={cardFill} stroke={accentAmber} strokeWidth="1.6" />
      <text x="420" y="586" textAnchor="middle" fill={accentAmber} fontSize="9.5" fontWeight="700" fontFamily="monospace">
        PI
      </text>

      <circle cx="468" cy="628" r="6" fill={accentEmerald} />
      <line x1="452" y1="628" x2="554" y2="628" stroke={accentBlue} strokeWidth="3.5" />

      <rect x="554" y="616" width="46" height="24" rx="3" fill={cardFill} stroke={accentBlue} strokeWidth="1.6" />
      <text x="577" y="632" textAnchor="middle" fill={accentBlue} fontSize="10" fontWeight="700" fontFamily="monospace">
        MV
      </text>
      <text x="577" y="654" textAnchor="middle" fill={textSub} fontSize="9" fontFamily="sans-serif">
        Van chặn chính
      </text>
      <text x="577" y="667" textAnchor="middle" fill={textSub} fontSize="8.8" fontFamily="sans-serif">
        (Mở 100%)
      </text>

      <line x1="600" y1="628" x2="682" y2="628" stroke={accentBlue} strokeWidth="3.5" markerEnd="url(#plc-arrow-blue)" />
      <rect x="688" y="602" width="178" height="52" rx="4" fill={isDark ? '#0f172a' : '#f0f9ff'} stroke={accentBlue} />
      <text x="777" y="622" textAnchor="middle" fill={accentBlue} fontSize="10.2" fontWeight="700" fontFamily="monospace">
        Q_THIẾT KẾ CHUẨN
      </text>
      <text x="777" y="638" textAnchor="middle" fill={textMain} fontSize="9.6" fontFamily="monospace">
        2,20 m³/h · 3,8 m³/h
      </text>
      <text x="777" y="650" textAnchor="middle" fill={textSub} fontSize="8.6" fontFamily="sans-serif">
        (Kiểm chứng FLOWTECH / FM07B)
      </text>

      <path d="M 468 622 L 468 584 L 330 584" fill="none" stroke={accentEmerald} strokeWidth="2.8" />
      <rect x="242" y="571" width="88" height="26" rx="4" fill={isDark ? '#064e3b' : '#dcfce7'} stroke={accentEmerald} strokeWidth="1.6" />
      <text x="286" y="588" textAnchor="middle" fill={accentEmerald} fontSize="9.8" fontWeight="700" fontFamily="monospace">
        BV-T&amp;C (DN34)
      </text>
      <path d="M 242 584 L 105 584 L 105 574" fill="none" stroke={accentEmerald} strokeWidth="2.8" markerEnd="url(#plc-arrow-green)" />
      <text x="372" y="578" textAnchor="middle" fill={accentEmerald} fontSize="9.2" fontWeight="700" fontFamily="monospace">
        Q_bypass hồi lưu
      </text>

      <rect x="884" y="568" width="266" height="114" rx="5" fill={isDark ? '#0f172a' : '#f8fafc'} stroke={cardStroke} />
      <text x="896" y="586" fill={textMain} fontSize="10.2" fontWeight="700" fontFamily="sans-serif">
        Nguyên tắc vận hành Bypass khi T&amp;C:
      </text>
      <text x="896" y="604" fill={textSub} fontSize="9.4" fontFamily="sans-serif">
        1. Giữ van chính MV mở 100% tránh ép bơm.
      </text>
      <text x="896" y="620" fill={textSub} fontSize="9.4" fontFamily="sans-serif">
        2. Mở dần van bypass BV-T&amp;C xả bớt lưu
      </text>
      <text x="896" y="634" fill={textSub} fontSize="9.4" fontFamily="sans-serif">
        lượng dư về bể hút đến khi đạt Q_thiết kế.
      </text>
      <text x="896" y="650" fill={textSub} fontSize="9.4" fontFamily="sans-serif">
        3. Đánh dấu &amp; khóa chốt tay van BV cố định.
      </text>
      <text x="896" y="668" fill={accentEmerald} fontSize="9.5" fontWeight="700" fontFamily="monospace">
        Q_thực = Q_bơm(50Hz) − Q_bypass
      </text>
    </svg>
  );
};

/**
 * TỜ 04: SƠ ĐỒ ĐẤU NỐI & CÀI ĐẶT IOT HMI KAMAN KIH-G070-W ↔ PLC S7-1200 (MMQN-1025-HMI-04)
 */
export const KamanHmiWiringSvg: React.FC<SvgSheetProps> = ({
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
  const wireRed = isDark ? '#f87171' : '#dc2626';
  const wireBlue = isDark ? '#38bdf8' : '#0284c7';
  const wireGreen = isDark ? '#34d399' : '#059669';
  const wireAmber = isDark ? '#fbbf24' : '#d97706';
  const wirePurple = isDark ? '#c084fc' : '#7c3aed';
  const cardBg = isDark ? '#111c32' : '#f8fafc';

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
        <marker id="hmi-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wireBlue} />
        </marker>
        <marker id="hmi-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wireGreen} />
        </marker>
        <marker id="hmi-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wireAmber} />
        </marker>
        <marker id="hmi-arr-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={wirePurple} />
        </marker>
      </defs>

      {/* Outer CAD Border */}
      <rect x="0" y="0" width="1320" height="820" fill={bg} />
      <rect x="12" y="12" width="1296" height="796" fill="none" stroke={frameStroke} strokeWidth="2" />
      <rect x="18" y="18" width="1284" height="784" fill="none" stroke={gridSub} strokeWidth="0.8" />

      {/* Header */}
      <text x="32" y="42" fill={textMain} fontSize="14" fontWeight="700" fontFamily="sans-serif">
        TỜ 04 · SƠ ĐỒ ĐẤU NỐI &amp; CẤU HÌNH IOT HMI KAMAN KIH-G070-W ↔ PLC SIEMENS S7-1200 (CPU 1214C)
      </text>
      <text x="32" y="59" fill={textSub} fontSize="9.9" fontFamily="monospace">
        Mạng LAN Modbus TCP/IP (Port 502 · MB_SERVER) · CB 1241 RS485 (ID 1 FLOWTECH + ID 2 EM-3P) · Wi-Fi EdgeAccess2 · DB14 (40001–40026)
      </text>
      <rect x="1030" y="25" width="256" height="32" rx="4" fill={isDark ? '#172554' : '#eff6ff'} stroke={wireBlue} />
      <text x="1158" y="45" textAnchor="middle" fill={wireBlue} fontSize="11" fontWeight="700" fontFamily="monospace">
        MÃ BẢN VẼ: {PROJECT_INFO.drawingCode}-HMI-04
      </text>
      <line x1="18" y1="68" x2="1302" y2="68" stroke={gridSub} strokeWidth="1" />

      {/* ==================== COLUMN 1: POWER & FIELD INTERFACES ==================== */}
      <rect x="28" y="82" width="320" height="588" rx="5" fill={cardBg} stroke={wireGreen} strokeWidth="1.4" />
      <rect x="28" y="82" width="320" height="28" rx="4" fill={isDark ? '#064e3b' : '#059669'} />
      <text x="40" y="100" fill="#ffffff" fontSize="10.8" fontWeight="700" fontFamily="sans-serif">
        A. NGUỒN 24VDC &amp; THIẾT BỊ HIỆN TRƯỜNG
      </text>

      {/* PSU 24VDC + Fuse 2A */}
      <g className="cursor-pointer" onClick={() => jump('EP')}>
        <rect x="42" y="124" width="292" height="106" rx="4" fill={bg} stroke={wireRed} strokeWidth="1.3" />
        <text x="54" y="143" fill={wireRed} fontSize="10" fontWeight="700" fontFamily="monospace">
          1. NGUỒN PSU 24VDC / 5A (CẦU ĐẤU X1)
        </text>
        <text x="54" y="160" fill={textMain} fontSize="9.2" fontFamily="sans-serif">
          • MCB 2P-10A (220VAC) → PSU 24VDC / 5A
        </text>
        <text x="54" y="176" fill={textMain} fontSize="9.2" fontFamily="sans-serif">
          • Nhánh riêng Cầu chì ống 2A → KIH-G070-W
        </text>
        <text x="54" y="192" fill={textSub} fontSize="8.8" fontFamily="monospace">
          X1:1 (+24V Dây 01) · X1:2 (0V Dây 02) · PE
        </text>
        <text x="54" y="210" fill={wireGreen} fontSize="8.6" fontWeight="700" fontFamily="monospace">
          Tiêu thụ HMI: 4,2W (0,18A @ 24V · Dải 10,8–28V)
        </text>
      </g>

      {/* FLOWTECH R250 */}
      <g className="cursor-pointer" onClick={() => jump('FLOWTECH')}>
        <rect x="42" y="246" width="292" height="96" rx="4" fill={bg} stroke={wireBlue} strokeWidth="1.3" />
        <text x="54" y="265" fill={wireBlue} fontSize="9.8" fontWeight="700" fontFamily="monospace">
          2. ĐỒNG HỒ LƯU LƯỢNG FLOWTECH R250
        </text>
        <text x="54" y="282" fill={textMain} fontSize="9.1" fontFamily="sans-serif">
          • Chính: RS485 Slave ID 1 → PLC CB 1241 (DB10)
        </text>
        <text x="54" y="298" fill={textSub} fontSize="8.7" fontFamily="monospace">
          • Kép: 4–20mA (Dây 151/152) → AI0 IW64 + R=500Ω
        </text>
        <text x="54" y="315" fill={wireBlue} fontSize="8.5" fontWeight="700" fontFamily="monospace">
          Đọc m³/h (DB10.DBD0) &amp; m³ tổng (DB10.DBD4)
        </text>
        <text x="54" y="330" fill={textSub} fontSize="8.4" fontFamily="sans-serif">
          Cộng dồn ngày, cảnh báo &gt;52,8 m³/ng &amp; chuẩn T&amp;C
        </text>
      </g>

      {/* Energy Meter EM-3P RS485 */}
      <g className="cursor-pointer" onClick={() => jump('EP')}>
        <rect x="42" y="358" width="292" height="96" rx="4" fill={bg} stroke={wireAmber} strokeWidth="1.3" />
        <text x="54" y="377" fill={wireAmber} fontSize="9.8" fontWeight="700" fontFamily="monospace">
          3. ĐỒNG HỒ ĐIỆN TỦ EP (EM-3P · RS485)
        </text>
        <text x="54" y="394" fill={textMain} fontSize="9.1" fontFamily="sans-serif">
          • Đo P (kW), kWh, U/I, cosφ → PLC tính SEC (kWh/m³)
        </text>
        <text x="54" y="410" fill={textSub} fontSize="8.7" fontFamily="monospace">
          Bus RS485 CB 1241 (Slave ID 2 · DB14) · 9600 8-N-1
        </text>
        <text x="54" y="427" fill={wireAmber} fontSize="8.5" fontWeight="700" fontFamily="monospace">
          Dự phòng đấu thẳng HMI COM1 (Pin 1: A+ / Pin 6: B-)
        </text>
        <text x="54" y="442" fill={textSub} fontSize="8.4" fontFamily="sans-serif">
          Điện trở cuối tuyến R = 120Ω · Cáp LiYCY 2×0,75 STP
        </text>
      </g>

      {/* Wi-Fi Router / Cloud */}
      <rect x="42" y="470" width="292" height="114" rx="4" fill={isDark ? '#2e1065' : '#faf5ff'} stroke={wirePurple} strokeWidth="1.3" />
      <text x="54" y="489" fill={wirePurple} fontSize="10" fontWeight="700" fontFamily="monospace">
        4. MẠNG WI-FI TTTM &amp; CLOUD EDGEACCESS2
      </text>
      <text x="54" y="506" fill={textMain} fontSize="9.2" fontFamily="sans-serif">
        • Kết nối không dây IEEE 802.11 b/g/n (2,4 GHz)
      </text>
      <text x="54" y="522" fill={textSub} fontSize="8.8" fontFamily="monospace">
        DHCP / VLAN IoT TTTM (Khác dải 192.168.0.x)
      </text>
      <text x="54" y="539" fill={wirePurple} fontSize="8.6" fontWeight="700" fontFamily="sans-serif">
        • EdgeAccess2: Xem VNC &amp; Nạp PLC TIA từ xa
      </text>
      <text x="54" y="555" fill={wirePurple} fontSize="8.6" fontWeight="700" fontFamily="sans-serif">
        • M-IoT: Đẩy cảnh báo sự cố &amp; lưu lượng về App
      </text>
      <text x="54" y="572" fill={textSub} fontSize="8.3" fontFamily="monospace">
        * Yêu cầu cường độ sóng tại tủ EP ≥ -70 dBm
      </text>

      {/* Safety Interlock Box */}
      <rect x="42" y="596" width="292" height="60" rx="4" fill={isDark ? '#2a1215' : '#fef2f2'} stroke={wireRed} />
      <text x="54" y="614" fill={wireRed} fontSize="9.6" fontWeight="700" fontFamily="monospace">
        NGUYÊN TẮC AN TOÀN HMI ↔ PHẦN CỨNG:
      </text>
      <text x="54" y="630" fill={textSub} fontSize="8.8" fontFamily="sans-serif">
        Nút nhấn mềm trên KIH-G070-W chỉ hiệu lực khi tủ
      </text>
      <text x="54" y="644" fill={textSub} fontSize="8.8" fontFamily="sans-serif">
        ở AUTO; E-STOP, PFR &amp; OL 95-96 luôn cắt cứng!
      </text>

      {/* ==================== COLUMN 2: S7-1200 <-> KAMAN KIH-G070-W WIRING ==================== */}
      <rect x="366" y="82" width="520" height="588" rx="5" fill={cardBg} stroke={wireBlue} strokeWidth="1.6" />
      <rect x="366" y="82" width="520" height="28" rx="4" fill={isDark ? '#0c4a6e' : '#0284c7'} />
      <text x="378" y="100" fill="#ffffff" fontSize="10.8" fontWeight="700" fontFamily="sans-serif">
        B. SƠ ĐỒ ĐẤU NỐI TRỰC TIẾP S7-1200 ↔ IOT HMI KAMAN KIH-G070-W
      </text>

      {/* PLC S7-1200 Box */}
      <rect x="384" y="124" width="484" height="170" rx="5" fill={bg} stroke={wireBlue} strokeWidth="1.5" />
      <rect x="384" y="124" width="484" height="26" rx="4" fill={isDark ? '#172554' : '#dbeafe'} />
      <text x="626" y="141" textAnchor="middle" fill={wireBlue} fontSize="10.5" fontWeight="700" fontFamily="monospace">
        PLC SIEMENS S7-1200 · CPU 1214C DC/DC/RLY + SM1223
      </text>
      <text x="398" y="169" fill={textMain} fontSize="9.6" fontWeight="700" fontFamily="monospace">
        IP Tĩnh: 192.168.0.1 / 255.255.255.0 · PROFINET X1 P1 (Port 502)
      </text>
      <text x="398" y="187" fill={textSub} fontSize="9" fontFamily="sans-serif">
        1. Khối MB_SERVER (TCON_IP_v4): InterfaceId 64 · ID 1 · LocalPort 502 · Unit ID 1
      </text>
      <text x="398" y="204" fill={textSub} fontSize="9" fontFamily="sans-serif">
        2. DB14 (MB_HOLD_REG): Bỏ &quot;Optimized block access&quot; · P#DB14.DBX0.0 WORD 30 (40001–40026)
      </text>
      <text x="398" y="221" fill={textSub} fontSize="9" fontFamily="sans-serif">
        3. CB 1241 RS485 (MB_MASTER): Poll FLOWTECH (ID 1) + EM-3P (ID 2) · Tính SEC (kWh/m³)
      </text>

      {/* Bottom Pins on PLC */}
      <rect x="402" y="242" width="130" height="40" rx="3" fill={isDark ? '#1e293b' : '#f1f5f9'} stroke={wireRed} />
      <text x="467" y="258" textAnchor="middle" fill={wireRed} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        L+ / M / PE
      </text>
      <text x="467" y="273" textAnchor="middle" fill={textSub} fontSize="8.2" fontFamily="monospace">
        24VDC (X1:1-2)
      </text>

      <rect x="556" y="242" width="150" height="40" rx="3" fill={isDark ? '#172554' : '#e0f2fe'} stroke={wireBlue} strokeWidth="1.5" />
      <text x="631" y="258" textAnchor="middle" fill={wireBlue} fontSize="9" fontWeight="700" fontFamily="monospace">
        PROFINET X1 P1
      </text>
      <text x="631" y="273" textAnchor="middle" fill={textMain} fontSize="8.4" fontFamily="monospace">
        RJ45 · 192.168.0.1
      </text>

      <rect x="730" y="242" width="124" height="40" rx="3" fill={isDark ? '#064e3b' : '#ecfdf5'} stroke={wireGreen} />
      <text x="792" y="258" textAnchor="middle" fill={wireGreen} fontSize="8.6" fontWeight="700" fontFamily="monospace">
        CB 1241 RS485 + AI0
      </text>
      <text x="792" y="273" textAnchor="middle" fill={textSub} fontSize="8.1" fontFamily="monospace">
        ID1 FLOWTECH · ID2 EM
      </text>

      {/* Interconnecting Wires between PLC and HMI */}
      {/* Power 24VDC line */}
      <path d="M 467 282 L 467 398" stroke={wireRed} strokeWidth="2.4" markerEnd="url(#hmi-arr-amber)" />
      <rect x="384" y="320" width="166" height="46" rx="3" fill={bg} stroke={wireRed} />
      <text x="467" y="337" textAnchor="middle" fill={wireRed} fontSize="8.6" fontWeight="700" fontFamily="monospace">
        NGUỒN 24VDC + PE
      </text>
      <text x="467" y="351" textAnchor="middle" fill={textSub} fontSize="8" fontFamily="monospace">
        Dây 01/02 (1,0mm²) · Fuse 2A
      </text>
      <text x="467" y="362" textAnchor="middle" fill={wireGreen} fontSize="7.8" fontFamily="monospace">
        FG → Thanh PE (R ≤ 4Ω)
      </text>

      {/* Ethernet Cat6A STP line */}
      <path d="M 631 282 L 631 398" stroke={wireBlue} strokeWidth="3" markerStart="url(#hmi-arr-blue)" markerEnd="url(#hmi-arr-blue)" />
      <rect x="556" y="314" width="152" height="58" rx="3" fill={isDark ? '#172554' : '#f0f9ff'} stroke={wireBlue} strokeWidth="1.3" />
      <text x="632" y="331" textAnchor="middle" fill={wireBlue} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        CAT6A STP (T568B)
      </text>
      <text x="632" y="346" textAnchor="middle" fill={textMain} fontSize="8.2" fontFamily="monospace">
        MODBUS TCP (PORT 502)
      </text>
      <text x="632" y="360" textAnchor="middle" fill={wireBlue} fontSize="8.2" fontWeight="700" fontFamily="monospace">
        Unit ID 1 · Word ABCD
      </text>

      {/* RS485 + WiFi indicator */}
      <path d="M 792 314 L 792 398" stroke={wireAmber} strokeWidth="2" strokeDasharray="4,2" markerEnd="url(#hmi-arr-amber)" />
      <rect x="720" y="320" width="144" height="46" rx="3" fill={bg} stroke={wireAmber} />
      <text x="792" y="337" textAnchor="middle" fill={wireAmber} fontSize="8.4" fontWeight="700" fontFamily="monospace">
        COM1 DỰ PHÒNG + WI-FI
      </text>
      <text x="792" y="351" textAnchor="middle" fill={textSub} fontSize="7.9" fontFamily="monospace">
        Chính: CB 1241 → DB10/14
      </text>
      <text x="792" y="362" textAnchor="middle" fill={wirePurple} fontSize="7.8" fontFamily="monospace">
        Wi-Fi → EdgeAccess2 Cloud
      </text>

      {/* Kaman KIH-G070-W Box */}
      <rect x="384" y="400" width="484" height="256" rx="6" fill={bg} stroke={wireAmber} strokeWidth="1.8" />
      <rect x="384" y="400" width="484" height="28" rx="5" fill={isDark ? '#78350f' : '#d97706'} />
      <text x="626" y="418" textAnchor="middle" fill="#ffffff" fontSize="10.8" fontWeight="700" fontFamily="monospace">
        IOT HMI KAMAN KIH-G070-W (7&quot; TFT · 1024×600 · IP65 MẶT TRƯỚC)
      </text>

      {/* Top ports of Kaman HMI */}
      <rect x="402" y="438" width="130" height="36" rx="3" fill={isDark ? '#2a1215' : '#fef2f2'} stroke={wireRed} />
      <text x="467" y="453" textAnchor="middle" fill={wireRed} fontSize="8.6" fontWeight="700" fontFamily="monospace">
        DC24V (+ / - / FG)
      </text>
      <text x="467" y="467" textAnchor="middle" fill={textSub} fontSize="8" fontFamily="monospace">
        10,8–28VDC · 4,2W
      </text>

      <rect x="556" y="438" width="150" height="36" rx="3" fill={isDark ? '#172554' : '#e0f2fe'} stroke={wireBlue} strokeWidth="1.4" />
      <text x="631" y="453" textAnchor="middle" fill={wireBlue} fontSize="8.8" fontWeight="700" fontFamily="monospace">
        LAN RJ45 (10/100M)
      </text>
      <text x="631" y="467" textAnchor="middle" fill={textMain} fontSize="8.2" fontFamily="monospace">
        IP: 192.168.0.2
      </text>

      <rect x="720" y="438" width="134" height="36" rx="3" fill={isDark ? '#2e1065' : '#faf5ff'} stroke={wirePurple} />
      <text x="787" y="453" textAnchor="middle" fill={wirePurple} fontSize="8.5" fontWeight="700" fontFamily="monospace">
        COM0/1 + WI-FI + USB
      </text>
      <text x="787" y="467" textAnchor="middle" fill={textSub} fontSize="7.9" fontFamily="monospace">
        RS485 Pin1/6 · EdgeAccess2
      </text>

      {/* Inside Kaman HMI Configuration Summary */}
      <line x1="398" y1="484" x2="854" y2="484" stroke={gridSub} />
      <text x="398" y="502" fill={wireAmber} fontSize="9.8" fontWeight="700" fontFamily="monospace">
        CÀI ĐẶT TRÊN PHẦN MỀM KAMAN DESIGNER 2 &amp; PHẦN CỨNG:
      </text>
      <text x="398" y="520" fill={textMain} fontSize="9.1" fontFamily="sans-serif">
        • Phần cứng: ARM 2×1GHz · 256MB RAM · 4GB eMMC · Khoét lỗ cánh tủ EP: 192 × 138 mm
      </text>
      <text x="398" y="537" fill={textMain} fontSize="9" fontFamily="sans-serif">
        • Driver PLC: Modbus TCP/IP Master · IP 192.168.0.1 · Port 502 · Unit ID 1 · ABCD · Poll 300ms
      </text>
      <text x="398" y="554" fill={textMain} fontSize="9" fontFamily="sans-serif">
        • Dữ liệu năng lượng &amp; lưu lượng: Đọc đồng bộ thanh ghi 40001–40026 (DB14) · COM1 dự phòng RTU
      </text>
      <text x="398" y="571" fill={textMain} fontSize="9.1" fontFamily="sans-serif">
        • Lưu trữ cục bộ: Data Logger chu kỳ 60s &amp; Lịch sử Alarm ≥ 365 ngày trên Flash 4GB eMMC
      </text>
      <text x="398" y="588" fill={wirePurple} fontSize="9.1" fontWeight="700" fontFamily="sans-serif">
        • Mạng IoT kép: Cổng LAN giữ cố định cho PLC; Wi-Fi kết nối Internet chạy EdgeAccess2/M-IoT
      </text>
      <text x="398" y="606" fill={wireGreen} fontSize="9.1" fontWeight="700" fontFamily="sans-serif">
        • T&amp;C từ xa: Hỗ trợ VPN Pass-through nạp sửa Logic S7-1200 qua TIA Portal mà không cần mở tủ
      </text>
      <rect x="398" y="616" width="456" height="28" rx="3" fill={isDark ? '#0f172a' : '#f1f5f9'} stroke={gridSub} />
      <text x="626" y="634" textAnchor="middle" fill={textSub} fontSize="8.8" fontFamily="monospace">
        USB Type-C (Nạp offline) · USB Host (Xuất báo cáo lưu lượng CSV ra USB)
      </text>

      {/* ==================== COLUMN 3: 5 HMI SCREENS & DB TAG MAP ==================== */}
      <rect x="902" y="82" width="390" height="588" rx="5" fill={cardBg} stroke={wireAmber} strokeWidth="1.4" />
      <rect x="902" y="82" width="390" height="28" rx="4" fill={isDark ? '#78350f' : '#d97706'} />
      <text x="914" y="100" fill="#ffffff" fontSize="10.6" fontWeight="700" fontFamily="sans-serif">
        C. KIẾN TRÚC 5 MÀN HÌNH &amp; THANH GHI MODBUS TCP
      </text>

      <text x="914" y="128" fill={wireBlue} fontSize="9.8" fontWeight="700" fontFamily="monospace">
        1. CẤU TRÚC 05 MÀN HÌNH HMI (1024 × 600 px):
      </text>
      {[
        { id: 'SCR-01', title: 'Tổng quan P&ID (T01A→T07B)', desc: 'Trạng thái bơm/khí, phao L/H/HH, FLOWTECH m³/h & m³/ng' },
        { id: 'SCR-02', title: 'Điều khiển & Luân phiên Duty/Standby', desc: 'Chọn ưu tiên A/B, bật/tắt mềm (AUTO), tổng giờ chạy' },
        { id: 'SCR-03', title: 'Cài đặt Timer & Eco Ban đêm', desc: 'Chu kỳ 8h (480p), AB04 Eco 45p/15p, trễ phao 3s, 52,8 m³' },
        { id: 'SCR-04', title: 'Hóa chất, Điện năng & SEC (kWh/m³)', desc: 'Mức 4 bồn ChT01–04, P(kW)/kWh EM-3P, tối ưu Eco & Trend 24h' },
        { id: 'SCR-05', title: 'Nhật ký Sự cố & IoT EdgeAccess2', desc: 'Lịch sử OL/PFR/HH/Hết HC, ACK còi, trạng thái Cloud' },
      ].map((sc, idx) => {
        const sy = 138 + idx * 48;
        return (
          <g key={sc.id}>
            <rect x="914" y={sy} width="366" height="42" rx="3" fill={bg} stroke={gridSub} />
            <rect x="920" y={sy + 7} width="52" height="26" rx="2" fill={isDark ? '#172554' : '#dbeafe'} />
            <text x="946" y={sy + 24} textAnchor="middle" fill={wireBlue} fontSize="8.8" fontWeight="700" fontFamily="monospace">
              {sc.id}
            </text>
            <text x="980" y={sy + 17} fill={textMain} fontSize="9.2" fontWeight="700" fontFamily="sans-serif">
              {sc.title}
            </text>
            <text x="980" y={sy + 32} fill={textSub} fontSize="8.2" fontFamily="sans-serif">
              {sc.desc}
            </text>
          </g>
        );
      })}

      <line x1="914" y1="386" x2="1280" y2="386" stroke={gridSub} />
      <text x="914" y="404" fill={wireGreen} fontSize="9.6" fontWeight="700" fontFamily="monospace">
        2. BẢNG THANH GHI MODBUS TCP (DB14 · 40001–40026 &amp; 0x):
      </text>
      {[
        { addr: '4x40001..06', type: 'REAL32', desc: 'FLOWTECH (ID 1): m³/h, m³/ng, m³ tổng (DB14.DBD0..8)' },
        { addr: '4x40007..09', type: 'UINT16', desc: 'Trạng thái 18 động cơ, AUTO/MAN & 18 phao (DBW12..16)' },
        { addr: '4x40010', type: 'UINT16', desc: 'Bit Alarm: E-STOP/PFR, OL Trip, Tràn HH, Cạn HC (DBW18)' },
        { addr: '4x40011', type: 'UINT16', desc: 'Lệnh HMI R/W: Ưu tiên A/B, Start/Stop, ACK (DBW20)' },
        { addr: '4x40012..16', type: 'INT/RL', desc: 'Timer 480p · Eco AB04 · Trễ 3s · 52,8 m³ (DBW22..DBD28)' },
        { addr: '4x40017..24', type: 'REAL32', desc: 'Công tơ EM-3P (ID 2): kW, kWh, I_tb, cosφ (DBD32..44)' },
        { addr: '4x40025..26', type: 'REAL32', desc: 'Suất tiêu hao điện SEC = kWh / m³ (DB14.DBD48)' },
        { addr: '0x00001..02', type: 'BOOL', desc: 'Coil R/W: Start/Stop AUTO (M10.0) & ACK Còi (M10.1)' },
      ].map((t, idx) => {
        const ty = 414 + idx * 31;
        return (
          <g key={t.addr}>
            <rect x="914" y={ty} width="366" height="27" rx="2" fill={bg} stroke={gridSub} />
            <text x="920" y={ty + 17} fill={wireBlue} fontSize="8" fontWeight="700" fontFamily="monospace">
              {t.addr}
            </text>
            <text x="984" y={ty + 17} fill={wireAmber} fontSize="7.6" fontWeight="700" fontFamily="monospace">
              {t.type}
            </text>
            <text x="1022" y={ty + 17} fill={textSub} fontSize="7.7" fontFamily="sans-serif">
              {t.desc}
            </text>
          </g>
        );
      })}

      {/* ==================== BOTTOM NOTES & TCVN TITLE BLOCK ==================== */}
      <rect x="28" y="684" width="760" height="108" rx="4" fill={cardBg} stroke={gridSub} />
      <text x="40" y="702" fill={textMain} fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
        QUY TRÌNH NGHIỆM THU ĐẤU NỐI &amp; KIỂM TRA TRUYỀN THÔNG HMI KAMAN KIH-G070-W ↔ S7-1200:
      </text>
      <text x="40" y="719" fill={textSub} fontSize="9.3" fontFamily="sans-serif">
        1. Kiểm tra cực tính +24V / 0V và nối đất FG trước khi đóng cầu chì 2A; đo cách ly nhiễu cáp Cat6A STP &amp; LiYCY về thanh PE.
      </text>
      <text x="40" y="735" fill={textSub} fontSize="9.1" fontFamily="sans-serif">
        2. Trên TIA Portal, xác nhận khối MB_SERVER mở LocalPort 502 (Unit ID 1) &amp; DB14 bỏ &quot;Optimized block access&quot; (Word Order ABCD).
      </text>
      <text x="40" y="751" fill={textSub} fontSize="9.3" fontFamily="sans-serif">
        3. Kiểm tra bus RS485 CB 1241 đọc đúng FLOWTECH (ID 1, DB10) &amp; công tơ EM-3P (ID 2, DB14), tính chuẩn SEC (kWh/m³).
      </text>
      <text x="40" y="767" fill={textSub} fontSize="9.3" fontFamily="sans-serif">
        4. Kết nối Wi-Fi TTTM trên KIH-G070-W, kiểm tra trạng thái Online trên EdgeAccess2 &amp; xác nhận thông báo Alarm về điện thoại.
      </text>
      <text x="40" y="783" fill={wireBlue} fontSize="9.2" fontWeight="600" fontFamily="monospace">
        * Lưu ý: Khi tủ gạt sang MAN để test bơm/chỉnh van Bypass T&amp;C, HMI chỉ hiển thị trạng thái và KHÔNG can thiệp lệnh chạy tay.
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
        HẠNG MỤC: IOT HMI KAMAN KIH-G070-W &amp; PLC S7-1200 (EP)
      </text>
      <text x="812" y="739" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Tên bản vẽ: Sơ đồ đấu nối, cài đặt &amp; ánh xạ Tag HMI ↔ PLC
      </text>
      <text x="812" y="760" fill={textSub} fontSize="9.2" fontFamily="sans-serif">
        Đơn vị: {PROJECT_INFO.contractor}
      </text>
      <text x="812" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        Tiêu chuẩn: IEC 61131-3 · Modbus TCP · Modbus RTU
      </text>
      <text x="1090" y="760" fill={wireBlue} fontSize="10" fontWeight="700" fontFamily="monospace">
        SỐ HIỆU: {PROJECT_INFO.drawingCode}-HMI-04
      </text>
      <text x="1090" y="784" fill={textSub} fontSize="9.2" fontFamily="monospace">
        TỶ LỆ: NTS · TỜ 04/06
      </text>
    </svg>
  );
};



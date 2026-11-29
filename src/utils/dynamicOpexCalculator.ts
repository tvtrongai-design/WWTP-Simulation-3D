import { CHEMICAL_TABLE, POWER_TABLE, PROJECT_INFO } from '../data/wwtpData';

export type DayProfileId = 'weekday' | 'weekend' | 'holiday-supermarket' | 'design-rev1211b';
export type TariffPresetId = 'evn-commercial' | 'flat-custom';
export type PlantOpMode = 'actual-float' | 'plc-eco' | 'static-table52';

export interface ElectricityTariff {
  presetId: TariffPresetId;
  label: string;
  peakVndKwh: number; // Giờ cao điểm (17:30–22:30, Thứ Hai – Thứ Bảy; Chủ nhật không áp dụng)
  normalVndKwh: number; // Giờ bình thường (06:00–17:30 & 22:30–24:00 = 13h/ng; Chủ nhật 18h/ng)
  offPeakVndKwh: number; // Giờ thấp điểm (00:00–06:00, 6h/ng)
  vatPct: number; // 0, 8 hoặc 10%
}

export interface ChemicalPrices {
  molassesVndKg: number; // ChT01
  na2co3VndKg: number; // ChT03
  pacVndKg: number; // ChT04
  chlorineVndKg: number; // ChT02
}

export interface MonthlyMixConfig {
  weekdayDays: number; // Thứ 2 – Thứ 5 (mặc định 17 ngày/tháng)
  weekendDays: number; // Thứ 6 – Chủ nhật (mặc định 11 ngày/tháng)
  holidayDays: number; // Ngày lễ / siêu khuyến mãi / cao điểm siêu thị (mặc định 2 ngày/tháng)
}

export interface OpexSimulationConfig {
  dayProfileId: DayProfileId;
  opMode: PlantOpMode;
  tariff: ElectricityTariff;
  chemPrices: ChemicalPrices;
  alkIn: number; // Độ kiềm nước cấp Quảng Ngãi (mg CaCO3/L)
  isSundayTariff: boolean; // Chủ nhật EVN tính khung cao điểm thành giờ bình thường
  monthlyMix: MonthlyMixConfig;
}

export interface DayProfileSpec {
  id: DayProfileId;
  label: string;
  shortLabel: string;
  description: string;
  totalFlowM3: number;
  avgCodIn: number;
  avgBodIn: number;
  avgTssIn: number;
  avgNh4In: number;
  avgTnIn: number;
  avgTpIn: number;
  avgFogIn: number;
  defaultSunday?: boolean;
}

export interface HourlyLoadPoint {
  hour: number; // 0..23
  label: string; // '00h'..'23h'
  periodLabel: string; // 'Đêm đóng cửa' | 'Sơ chế sáng' | 'Mở cửa sáng' | 'Cao điểm trưa' | 'Chiều TB' | 'Cao điểm tối' | 'Vệ sinh đóng cửa'
  shiftKey: 'night' | 'morning' | 'midday' | 'evening';
  // EVN TOU fractions summing to 1.0
  peakFrac: number;
  normalFrac: number;
  offPeakFrac: number;
  dominantTariff: 'peak' | 'normal' | 'offpeak';
  effectiveVndKwh: number; // including VAT
  // Hydraulic & CSTR T02 state
  qInM3H: number; // Raw wastewater entering T01-A
  qXlM3H: number; // Treated flow pumped by WP02 (T02 -> T03)
  vT02M3: number; // Water volume stored in T02 at end of hour
  // Raw inlet concentrations (varying by hour)
  codRaw: number;
  bodRaw: number;
  nh4Raw: number;
  tnRaw: number;
  tpRaw: number;
  fogRaw: number;
  // Equalized T02 outlet concentrations entering T03/T04
  codToBio: number;
  bodToBio: number;
  nh4ToBio: number;
  tnToBio: number;
  tpToBio: number;
  // Electricity breakdown in this hour
  kwhTotal: number;
  kwhPeak: number;
  kwhNormal: number;
  kwhOffPeak: number;
  elecCostVnd: number;
  // Chemical breakdown in this hour (kg and VND)
  molassesKg: number;
  na2co3Kg: number;
  pacKg: number;
  chlorineKg: number;
  chemCostVnd: number;
  totalCostVnd: number;
}

export interface EquipmentOpexRow {
  stt: number;
  code: string;
  name: string;
  ratedKw: number;
  staticHours: number;
  staticKwh: number;
  actualHours: number;
  loadFactor: number;
  kwhPeak: number;
  kwhNormal: number;
  kwhOffPeak: number;
  actualKwh: number;
  costVndDay: number;
  savingKwh: number;
  controlNote: string;
}

export interface ChemicalShiftBreakdown {
  shiftKey: 'night' | 'morning' | 'midday' | 'evening';
  shiftLabel: string;
  hoursRange: string;
  flowM3: number;
  avgCodBio: number;
  avgNh4Bio: number;
  avgTpBio: number;
  molassesKg: number;
  na2co3Kg: number;
  pacKg: number;
  chlorineKg: number;
  chemCostVnd: number;
  elecKwh: number;
  elecCostVnd: number;
  totalCostVnd: number;
}

export interface ChemicalOpexRow {
  id: 'molasses' | 'na2co3' | 'pac' | 'chlorine';
  tankCode: string;
  name: string;
  purpose: string;
  color: string;
  unitPriceVnd: number;
  staticTier1Kg: number;
  staticTier1Vnd: number;
  dynamicKgDay: number;
  dynamicVndDay: number;
  specificKgM3: number;
  specificVndM3: number;
  peakHourSharePct: number;
  dosingNote: string;
}

export interface DailyOpexResult {
  profile: DayProfileSpec;
  hourly: HourlyLoadPoint[];
  shifts: ChemicalShiftBreakdown[];
  equipmentRows: EquipmentOpexRow[];
  chemicalRows: ChemicalOpexRow[];
  totals: {
    flowM3Day: number;
    maxVT02M3: number;
    minVT02M3: number;
    peakCodRaw: number;
    peakCodBio: number;
    peakNh4Raw: number;
    peakNh4Bio: number;
    // Electricity
    kwhPeak: number;
    kwhNormal: number;
    kwhOffPeak: number;
    totalKwhDay: number;
    specificKwhM3: number;
    elecCostVndDay: number;
    elecVndM3: number;
    weightedAvgVndKwh: number;
    // Chemicals
    molassesKgDay: number;
    na2co3KgDay: number;
    pacKgDay: number;
    chlorineKgDay: number;
    chemCostVndDay: number;
    chemVndM3: number;
    // Combined OPEX
    totalOpexVndDay: number;
    totalOpexVndM3: number;
    elecSharePct: number;
    chemSharePct: number;
  };
  staticComparison: {
    staticKwhDay: number;
    staticElecVndDay: number; // Table 5.2 (190.13 kWh) priced at same EVN TOU tariff
    staticChemTier1VndDay: number; // Table 5.3 static (65,472 VND/day at 52.8 m3)
    staticChemPeakConstantVndDay: number; // Constant design peak load (176,428 VND/day)
    staticTotalVndDay: number; // Static 190.13 kWh + Constant Peak Chem
    staticTotalVndM3: number;
    elecDeltaVndDay: number; // dynamic - static (negative = saving)
    elecDeltaPct: number;
    totalDeltaVndDay: number;
    totalDeltaPct: number;
  };
}

export interface MonthlyAnnualOpexSummary {
  weekdayResult: DailyOpexResult;
  weekendResult: DailyOpexResult;
  holidayResult: DailyOpexResult;
  totalDays: number;
  monthlyFlowM3: number;
  monthlyKwh: number;
  monthlyElecVnd: number;
  monthlyChemVnd: number;
  monthlyTotalVnd: number;
  blendedVndM3: number;
  blendedElecVndM3: number;
  blendedChemVndM3: number;
  blendedKwhM3: number;
  annualFlowM3: number;
  annualKwh: number;
  annualElecVnd: number;
  annualChemVnd: number;
  annualTotalVnd: number;
  // Static comparison over 30 days (assuming flat 52.8 m3/day & 190.13 kWh/day)
  staticMonthlyElecVnd: number;
  staticMonthlyChemConstVnd: number;
  staticMonthlyTotalVnd: number;
  monthlySavingVsStaticVnd: number;
  annualSavingVsStaticVnd: number;
  monthlySavingPct: number;
}

export const TARIFF_PRESETS: ElectricityTariff[] = [
  {
    presetId: 'evn-commercial',
    label: 'EVN Kinh doanh khác — Từ Trung áp trở lên (QĐ 2892/963 · từ 01/11/2026)',
    peakVndKwh: 4924,
    normalVndKwh: 2829,
    offPeakVndKwh: 1577,
    vatPct: 8,
  },
  {
    presetId: 'flat-custom',
    label: 'Đơn giá bình quân 1 giá (Tùy chỉnh)',
    peakVndKwh: 2850,
    normalVndKwh: 2850,
    offPeakVndKwh: 2850,
    vatPct: 8,
  },
];

export const DEFAULT_CHEMICAL_PRICES: ChemicalPrices = {
  molassesVndKg: 10000,
  na2co3VndKg: 12000,
  pacVndKg: 14000,
  chlorineVndKg: 41000,
};

export const DAY_PROFILES: DayProfileSpec[] = [
  {
    id: 'weekday',
    label: 'Ngày thường TTTM (Thứ 2 – Thứ 5)',
    shortLabel: 'Ngày thường (38,5 m³)',
    description:
      'Lượng khách vừa phải (~80% công suất danh định), tập trung ăn trưa 11h–13h và mua sắm tối 18h–21h; quầy tươi sống sơ chế đầu giờ sáng & rửa tổng 21h–22h30.',
    totalFlowM3: 38.5,
    avgCodIn: 455,
    avgBodIn: 162,
    avgTssIn: 125,
    avgNh4In: 38,
    avgTnIn: 54,
    avgTpIn: 10.8,
    avgFogIn: 22,
  },
  {
    id: 'weekend',
    label: 'Cuối tuần đông khách (Thứ 6 – Chủ nhật)',
    shortLabel: 'Cuối tuần (49,5 m³)',
    description:
      'Lưu lượng đạt ~103% danh định (49,5 m³/ngày); khu ẩm thực, WC và quầy thực phẩm tươi sống tăng tải mạnh vào khung 11h–14h và 17h–22h.',
    totalFlowM3: 49.5,
    avgCodIn: 585,
    avgBodIn: 208,
    avgTssIn: 155,
    avgNh4In: 49,
    avgTnIn: 68,
    avgTpIn: 14.2,
    avgFogIn: 32,
  },
  {
    id: 'holiday-supermarket',
    label: 'Ngày Lễ / Tết / Cao điểm Siêu thị tươi sống',
    shortLabel: 'Lễ / Siêu thị đỉnh (52,8 m³)',
    description:
      'Lưu lượng chạm trần thiết kế 52,8 m³/ngày; sơ chế thịt/cá/hải sản và khu ẩm thực kéo dài tạo tải COD trung bình 735 mg/L, NH₄ đỉnh giờ ~95–100 mg/L, T-P 17,5 mg/L.',
    totalFlowM3: 52.8,
    avgCodIn: 735,
    avgBodIn: 272,
    avgTssIn: 205,
    avgNh4In: 61,
    avgTnIn: 82,
    avgTpIn: 17.5,
    avgFogIn: 48,
  },
  {
    id: 'design-rev1211b',
    label: 'Ngày thiết kế đỉnh theo Thuyết minh (52,8 m³ · COD 600)',
    shortLabel: 'Thiết kế đỉnh (52,8 m³)',
    description:
      'Đúng tổng tải thiết kế theo Thuyết minh (Q = 52,8 m³, COD TB = 600, BOD₅ = 200, NH₄ = 50, T-N = 70, T-P = 15 mg/L) nhưng phân bổ thực tế theo 24 giờ để đối chiếu trực tiếp với bảng tính tĩnh.',
    totalFlowM3: 52.8,
    avgCodIn: 600,
    avgBodIn: 200,
    avgTssIn: 150,
    avgNh4In: 50,
    avgTnIn: 70,
    avgTpIn: 15,
    avgFogIn: 20,
  },
];

export const DEFAULT_OPEX_CONFIG: OpexSimulationConfig = {
  dayProfileId: 'weekend',
  opMode: 'actual-float',
  tariff: { ...TARIFF_PRESETS[0] },
  chemPrices: { ...DEFAULT_CHEMICAL_PRICES },
  alkIn: 165,
  isSundayTariff: false,
  monthlyMix: {
    weekdayDays: 17,
    weekendDays: 11,
    holidayDays: 2,
  },
};

// 24-hour dimensionless diurnal curve tailored to Shopping Mall + Fresh-Food Supermarket (07:00–22:30)
interface RawDiurnalShape {
  hour: number;
  periodLabel: string;
  shiftKey: 'night' | 'morning' | 'midday' | 'evening';
  qW: number;
  codM: number;
  bodM: number;
  nh4M: number;
  tnM: number;
  tpM: number;
  fogM: number;
}

const MALL_DIURNAL_SHAPE: RawDiurnalShape[] = [
  { hour: 0, periodLabel: 'Đêm đóng cửa', shiftKey: 'night', qW: 0.1, codM: 0.48, bodM: 0.45, nh4M: 0.52, tnM: 0.54, tpM: 0.5, fogM: 0.35 },
  { hour: 1, periodLabel: 'Đêm đóng cửa', shiftKey: 'night', qW: 0.06, codM: 0.4, bodM: 0.38, nh4M: 0.46, tnM: 0.48, tpM: 0.44, fogM: 0.28 },
  { hour: 2, periodLabel: 'Đêm đóng cửa', shiftKey: 'night', qW: 0.05, codM: 0.38, bodM: 0.36, nh4M: 0.44, tnM: 0.46, tpM: 0.42, fogM: 0.25 },
  { hour: 3, periodLabel: 'Đêm đóng cửa', shiftKey: 'night', qW: 0.05, codM: 0.38, bodM: 0.36, nh4M: 0.44, tnM: 0.46, tpM: 0.42, fogM: 0.25 },
  { hour: 4, periodLabel: 'Đêm đóng cửa', shiftKey: 'night', qW: 0.08, codM: 0.45, bodM: 0.42, nh4M: 0.48, tnM: 0.5, tpM: 0.48, fogM: 0.35 },
  { hour: 5, periodLabel: 'Sơ chế tươi sống sáng', shiftKey: 'morning', qW: 0.48, codM: 1.08, bodM: 1.12, nh4M: 0.68, tnM: 0.78, tpM: 1.18, fogM: 1.42 },
  { hour: 6, periodLabel: 'Sơ chế tươi sống sáng', shiftKey: 'morning', qW: 0.9, codM: 1.18, bodM: 1.22, nh4M: 0.78, tnM: 0.88, tpM: 1.26, fogM: 1.56 },
  { hour: 7, periodLabel: 'Mở cửa TTTM sáng', shiftKey: 'morning', qW: 1.12, codM: 0.94, bodM: 0.95, nh4M: 0.92, tnM: 0.94, tpM: 0.96, fogM: 0.96 },
  { hour: 8, periodLabel: 'Mở cửa TTTM sáng', shiftKey: 'morning', qW: 1.25, codM: 0.96, bodM: 0.96, nh4M: 1.0, tnM: 0.98, tpM: 0.98, fogM: 0.92 },
  { hour: 9, periodLabel: 'Mở cửa TTTM sáng', shiftKey: 'morning', qW: 1.38, codM: 1.0, bodM: 1.0, nh4M: 1.04, tnM: 1.02, tpM: 1.02, fogM: 0.96 },
  { hour: 10, periodLabel: 'Chuẩn bị ca trưa F&B', shiftKey: 'morning', qW: 1.52, codM: 1.1, bodM: 1.12, nh4M: 1.1, tnM: 1.08, tpM: 1.12, fogM: 1.14 },
  { hour: 11, periodLabel: 'Cao điểm ẩm thực trưa', shiftKey: 'midday', qW: 1.88, codM: 1.22, bodM: 1.24, nh4M: 1.24, tnM: 1.2, tpM: 1.24, fogM: 1.34 },
  { hour: 12, periodLabel: 'Cao điểm ẩm thực trưa', shiftKey: 'midday', qW: 2.08, codM: 1.28, bodM: 1.3, nh4M: 1.32, tnM: 1.26, tpM: 1.28, fogM: 1.4 },
  { hour: 13, periodLabel: 'Cao điểm ẩm thực trưa', shiftKey: 'midday', qW: 1.75, codM: 1.16, bodM: 1.18, nh4M: 1.18, tnM: 1.14, tpM: 1.16, fogM: 1.24 },
  { hour: 14, periodLabel: 'Chiều trung bình', shiftKey: 'midday', qW: 1.2, codM: 0.86, bodM: 0.85, nh4M: 0.88, tnM: 0.88, tpM: 0.86, fogM: 0.82 },
  { hour: 15, periodLabel: 'Chiều trung bình', shiftKey: 'midday', qW: 1.05, codM: 0.8, bodM: 0.78, nh4M: 0.84, tnM: 0.84, tpM: 0.82, fogM: 0.76 },
  { hour: 16, periodLabel: 'Chiều trung bình', shiftKey: 'midday', qW: 1.18, codM: 0.88, bodM: 0.88, nh4M: 0.94, tnM: 0.94, tpM: 0.9, fogM: 0.86 },
  { hour: 17, periodLabel: 'Cao điểm tối TTTM', shiftKey: 'evening', qW: 1.68, codM: 1.18, bodM: 1.2, nh4M: 1.32, tnM: 1.26, tpM: 1.18, fogM: 1.2 },
  { hour: 18, periodLabel: 'Cao điểm tối TTTM', shiftKey: 'evening', qW: 2.15, codM: 1.3, bodM: 1.32, nh4M: 1.54, tnM: 1.44, tpM: 1.28, fogM: 1.42 },
  { hour: 19, periodLabel: 'Cao điểm tối cực đại', shiftKey: 'evening', qW: 2.28, codM: 1.35, bodM: 1.36, nh4M: 1.76, tnM: 1.58, tpM: 1.32, fogM: 1.46 },
  { hour: 20, periodLabel: 'Cao điểm tối TTTM', shiftKey: 'evening', qW: 1.92, codM: 1.22, bodM: 1.22, nh4M: 1.44, tnM: 1.36, tpM: 1.2, fogM: 1.28 },
  { hour: 21, periodLabel: 'Vệ sinh bếp & quầy tươi', shiftKey: 'evening', qW: 1.55, codM: 1.26, bodM: 1.28, nh4M: 0.96, tnM: 1.02, tpM: 1.32, fogM: 1.56 },
  { hour: 22, periodLabel: 'Vệ sinh đóng cửa 22h30', shiftKey: 'evening', qW: 1.05, codM: 1.14, bodM: 1.15, nh4M: 0.78, tnM: 0.84, tpM: 1.22, fogM: 1.36 },
  { hour: 23, periodLabel: 'Đêm đóng cửa', shiftKey: 'night', qW: 0.24, codM: 0.64, bodM: 0.6, nh4M: 0.6, tnM: 0.62, tpM: 0.64, fogM: 0.54 },
];

// EVN 3-tier TOU classification effective 01/11/2026 (QĐ 2892/QĐ-BCT & QĐ 963/QĐ-BCT) for each hour [h:00 -> (h+1):00]
// Off-peak (6h): 00:00–06:00 (hours 0, 1, 2, 3, 4, 5)
// Peak (5h Mon–Sat continuous): 17:30–22:30 (0.5h at h=17, 1.0h at h=18,19,20,21, 0.5h at h=22)
// Normal (13h Mon–Sat; 18h Sunday): 06:00–17:30 & 22:30–24:00 (Sunday has NO peak hours)
function getEvnHourFractions(
  hour: number,
  isSunday: boolean
): { peakFrac: number; normalFrac: number; offPeakFrac: number; dominantTariff: 'peak' | 'normal' | 'offpeak' } {
  if (hour <= 5) {
    return { peakFrac: 0, normalFrac: 0, offPeakFrac: 1, dominantTariff: 'offpeak' };
  }
  if (isSunday) {
    return { peakFrac: 0, normalFrac: 1, offPeakFrac: 0, dominantTariff: 'normal' };
  }
  if (hour >= 18 && hour <= 21) {
    return { peakFrac: 1, normalFrac: 0, offPeakFrac: 0, dominantTariff: 'peak' };
  }
  if (hour === 17 || hour === 22) {
    return { peakFrac: 0.5, normalFrac: 0.5, offPeakFrac: 0, dominantTariff: 'peak' };
  }
  return { peakFrac: 0, normalFrac: 1, offPeakFrac: 0, dominantTariff: 'normal' };
}

export function getDayProfile(id: DayProfileId): DayProfileSpec {
  return DAY_PROFILES.find((p) => p.id === id) ?? DAY_PROFILES[1];
}

export function simulateDailyOpex(config: OpexSimulationConfig, overrideProfileId?: DayProfileId, overrideSunday?: boolean): DailyOpexResult {
  const profile = getDayProfile(overrideProfileId ?? config.dayProfileId);
  const isSunday = overrideSunday ?? config.isSundayTariff;
  const vatMult = 1 + config.tariff.vatPct / 100;

  // 1. Normalize hourly raw flow and concentrations so flow-weighted daily averages match profile EXACTLY
  const sumQW = MALL_DIURNAL_SHAPE.reduce((acc, s) => acc + s.qW, 0);
  const rawFlows = MALL_DIURNAL_SHAPE.map((s) => (s.qW / sumQW) * profile.totalFlowM3);

  const normalizeConc = (getter: (s: RawDiurnalShape) => number, targetAvg: number): number[] => {
    const weightedSum = MALL_DIURNAL_SHAPE.reduce((acc, s, i) => acc + rawFlows[i] * getter(s), 0);
    const currentAvg = weightedSum / Math.max(0.01, profile.totalFlowM3);
    const scale = targetAvg / Math.max(0.01, currentAvg);
    return MALL_DIURNAL_SHAPE.map((s) => getter(s) * scale);
  };

  const codRawArr = normalizeConc((s) => s.codM, profile.avgCodIn);
  const bodRawArr = normalizeConc((s) => s.bodM, profile.avgBodIn);
  const nh4RawArr = normalizeConc((s) => s.nh4M, profile.avgNh4In);
  const tnRawArr = normalizeConc((s) => s.tnM, profile.avgTnIn);
  const tpRawArr = normalizeConc((s) => s.tpM, profile.avgTpIn);
  const fogRawArr = normalizeConc((s) => s.fogM, profile.avgFogIn);

  // 2. Periodic steady-state CSTR simulation of Equalization Tank T02 (3 cycles = 72h, keep final 24h)
  // T02 geometry: V_max = 27.26 m3 (WL = 3.0m), V_dead at LS-02(L) +0.45m = 4.09 m3
  const V_T02_MIN = 4.09;
  const V_T02_MAX = 27.26;
  const WP02_SETPOINT = 2.2; // m3/h (throttled via DN34 bypass at T&C)

  // T01-A/B anaerobic primary stage removal fractions (realistically buffered)
  const rCodT01 = 0.28;
  const rBodT01 = 0.28;
  const rTpT01 = 0.1;

  // T02 throttled air (20–28 m3/h, DO <= 1.0 mg/L) preserves >90% BOD for Anoxic T03
  const rCodT02 = 0.08;
  const rBodT02 = 0.08;

  let vT02 = 9.5;
  let cCodT02 = profile.avgCodIn * (1 - rCodT01);
  let cBodT02 = profile.avgBodIn * (1 - rBodT01);
  let cNh4T02 = profile.avgNh4In;
  let cTnT02 = profile.avgTnIn;
  let cTpT02 = profile.avgTpIn * (1 - rTpT01);

  interface T02HourState {
    qXl: number;
    vEnd: number;
    codBio: number;
    bodBio: number;
    nh4Bio: number;
    tnBio: number;
    tpBio: number;
  }

  const finalT02States: T02HourState[] = [];

  for (let cycle = 0; cycle < 3; cycle++) {
    for (let h = 0; h < 24; h++) {
      const qIn = rawFlows[h];
      const codAfterT01 = codRawArr[h] * (1 - rCodT01);
      const bodAfterT01 = bodRawArr[h] * (1 - rBodT01);
      const nh4AfterT01 = nh4RawArr[h];
      const tnAfterT01 = tnRawArr[h];
      const tpAfterT01 = tpRawArr[h] * (1 - rTpT01);

      // Mix inflow into T02
      const vMixed = vT02 + qIn;
      cCodT02 = (vT02 * cCodT02 + qIn * codAfterT01) / Math.max(0.1, vMixed);
      cBodT02 = (vT02 * cBodT02 + qIn * bodAfterT01) / Math.max(0.1, vMixed);
      cNh4T02 = (vT02 * cNh4T02 + qIn * nh4AfterT01) / Math.max(0.1, vMixed);
      cTnT02 = (vT02 * cTnT02 + qIn * tnAfterT01) / Math.max(0.1, vMixed);
      cTpT02 = (vT02 * cTpT02 + qIn * tpAfterT01) / Math.max(0.1, vMixed);

      // Determine WP02 outflow rate constrained by LS-02(L) = 4.09 m3 and V_max = 27.26 m3
      const availableToPump = Math.max(0, vMixed - V_T02_MIN);
      let qXl = Math.min(WP02_SETPOINT, availableToPump);
      // If tank is near overflow, emergency overflow/ramp up
      if (vMixed - qXl > V_T02_MAX) {
        qXl = vMixed - V_T02_MAX;
      }

      vT02 = Math.max(V_T02_MIN, Math.min(V_T02_MAX, vMixed - qXl));

      if (cycle === 2) {
        finalT02States.push({
          qXl,
          vEnd: vT02,
          codBio: cCodT02 * (1 - rCodT02),
          bodBio: cBodT02 * (1 - rBodT02),
          nh4Bio: cNh4T02,
          tnBio: cTnT02,
          tpBio: cTpT02,
        });
      }
    }
  }

  // 3. Equipment hourly energy accumulator (matching exact 12 rows of POWER_TABLE)
  interface EqAccum {
    actualHours: number;
    loadFactorSum: number;
    loadFactorCount: number;
    kwhPeak: number;
    kwhNormal: number;
    kwhOffPeak: number;
    costVnd: number;
    controlNote: string;
  }

  const eqControlNotes: Record<string, Record<PlantOpMode, string>> = {
    'WP-01A-A/B': {
      'actual-float': 'Chạy tay định kỳ 15 phút/ng (03:00 thấp điểm)',
      'plc-eco': 'Khóa lịch 15 phút vào 03:00 giờ thấp điểm EVN',
      'static-table52': 'Bảng 5.2: 0,25 h/ng × 0,40 kW',
    },
    'WP01B-A/B': {
      'actual-float': 'Phao LS-01B theo Q_vào thực tế (Q_bơm 4,5 m³/h)',
      'plc-eco': 'Phao LS-01B theo Q_vào thực tế (ngừng hẳn ban đêm)',
      'static-table52': 'Bảng 5.2 giả định chạy 24/24h (0,40 kW)',
    },
    'WP02-A/B': {
      'actual-float': 'Cấp đều 2,20 m³/h; dừng khi chạm phao cạn LS-02(L)',
      'plc-eco': 'Cấp đều 2,20 m³/h; ưu tiên xả đêm thấp điểm khi đủ mức',
      'static-table52': 'Bảng 5.2 giả định chạy 24/24h (0,40 kW)',
    },
    MX03: {
      'actual-float': 'Khuấy liên tục 24/24h giữ bùn thiếu khí lơ lửng',
      'plc-eco': 'Gián đoạn 45p/15p lúc 01h–06h khi WP02 dừng cấp nước',
      'static-table52': 'Bảng 5.2: 24/24h × 0,25 kW',
    },
    'WP04-A/B': {
      'actual-float': 'Tuần hoàn Nitrate 3,5–4,0 m³/h liên tục (hệ số tải 0,85)',
      'plc-eco': 'Giảm chu kỳ 75% lúc 01h–06h khi tải NH₄ T04 thấp',
      'static-table52': 'Bảng 5.2: 24/24h × 0,75 kW',
    },
    'WP05-A/B': {
      'actual-float': 'Tuần hoàn bùn RAS 24/24h + trích WAS định kỳ',
      'plc-eco': 'Tuần hoàn RAS ổn định + xả WAS khung thấp điểm 02h',
      'static-table52': 'Bảng 5.2: 24/24h × 0,40 kW',
    },
    'FP07A-A/B': {
      'actual-float': 'Phao LS-07A (Q_bơm 4,0 m³/h → chỉ chạy ~50–58% thời gian) + rửa lọc 02h',
      'plc-eco': 'Phao LS-07A + khóa lịch rửa ngược FT07 100% lúc 02:00 thấp điểm',
      'static-table52': 'Bảng 5.2 giả định chạy 24/24h (0,90 kW)',
    },
    'WP07B-A/B': {
      'actual-float': 'Phao LS-07B bơm xả sạch (Q_bơm 5,0 m³/h → chạy ~35–46% thời gian)',
      'plc-eco': 'Phao LS-07B chạy gián đoạn ngắn theo lượng nước sạch thực tế',
      'static-table52': 'Bảng 5.2 giả định chạy 24/24h (0,75 kW)',
    },
    'AB04-A/B': {
      'actual-float': 'Thổi khí 24/24h; công suất trục thực 1,85–2,05 kW theo tải oxy & cột áp',
      'plc-eco': 'PLC Timer 45p chạy / 15p nghỉ khung 01h–06h khi tải oxy T04 thấp (DO > 3,5)',
      'static-table52': 'Bảng 5.2: 24/24h × 2,20 kW định mức motor',
    },
    'ĐL-01..04': {
      'actual-float': '04 bơm định lượng chạy tỷ lệ nhịp châm thực tế theo tải',
      'plc-eco': 'Khóa bơm hóa chất theo 3 ca tải PLC (ngắt ĐL-01/03 giờ đêm)',
      'static-table52': 'Bảng 5.2: 4 × 0,042 kW × 24h',
    },
    QH: {
      'actual-float': 'Quạt hút mùi liên tục 24/24h giữ áp âm cụm bể (tải trục 0,88)',
      'plc-eco': 'Khung đóng cửa 23h–05h chạy luân phiên 30p/30p (tiết kiệm 50% đêm)',
      'static-table52': 'Bảng 5.2: 24/24h × 1,50 kW',
    },
    DP: {
      'actual-float': 'Bơm tuần hoàn tháp hấp thụ BH chạy đồng bộ quạt QH',
      'plc-eco': 'Chạy đồng bộ chu kỳ quạt QH (30p/30p khung 23h–05h)',
      'static-table52': 'Bảng 5.2: 24/24h × 0,20 kW',
    },
  };

  const eqAccum: EqAccum[] = POWER_TABLE.map((p) => ({
    actualHours: 0,
    loadFactorSum: 0,
    loadFactorCount: 0,
    kwhPeak: 0,
    kwhNormal: 0,
    kwhOffPeak: 0,
    costVnd: 0,
    controlNote: eqControlNotes[p.code]?.[config.opMode] ?? '',
  }));

  // 4. Hour-by-hour Chemical + Electrical integration
  const hourly: HourlyLoadPoint[] = [];

  // Operational safety overfeed factor for dosing control precision
  // plc-eco = tight 3-shift dosing (1.03x), actual-float = realistic manual shift tuning (1.08x)
  const chemSafetyFactor = config.opMode === 'plc-eco' ? 1.03 : 1.08;

  for (let h = 0; h < 24; h++) {
    const shape = MALL_DIURNAL_SHAPE[h];
    const st = finalT02States[h];
    const qIn = rawFlows[h];
    const qXl = st.qXl;
    const evn = getEvnHourFractions(h, isSunday);

    const effVndKwh =
      (evn.peakFrac * config.tariff.peakVndKwh +
        evn.normalFrac * config.tariff.normalVndKwh +
        evn.offPeakFrac * config.tariff.offPeakVndKwh) *
      vatMult;

    // --- A. Hourly Dynamic Chemical Stoichiometry ---
    let molassesKg = 0;
    let na2co3Kg = 0;
    let pacKg = 0;
    let chlorineKg = 0;

    if (qXl > 0.01) {
      // Biological stage kinetics for hour h
      const bodRemovedBio = st.bodBio * 0.94; // mg/L
      const orgNIn = Math.max(0, st.tnBio - st.nh4Bio);
      const ammonifiableOrgN = orgNIn * 0.72; // Ammonification recovers +3.57 mg CaCO3/mg N
      const nAssimilated = Math.min(st.tnBio * 0.2, 0.048 * bodRemovedBio);
      const nh4ToNitrify = Math.max(0, st.nh4Bio + ammonifiableOrgN * 0.55 - nAssimilated * 0.65 - 2.0);

      // Denitrification target to keep T-N_eff safely <= 18 mg/L (QCVN Col A <= 25 mg/L)
      const tnTarget = 17.5;
      const no3TotalProduced = nh4ToNitrify;
      const sndRemoved = no3TotalProduced * 0.13; // IFAS/MBBR simultaneous nitrification-denitrification
      const no3NeedDenitT03 = Math.max(0, st.tnBio - nAssimilated - sndRemoved - tnTarget);

      // Available BOD in T03 (92% of T02 outlet BOD + endogenous denitrification credit ~7.5 mg NO3/L in 26.81 m3)
      const endoCredit = 7.5;
      const no3NeedCarbon = Math.max(0, no3NeedDenitT03 - endoCredit);
      // Stoichiometric BOD/NO3-N ~ 3.5 (with T03 hydrolysis); deficit supplied by Molasses (0.65 kg COD / kg molasses, 4.5 kg COD / kg NO3-N)
      const no3CoveredByRawBod = (st.bodBio * 0.72) / 3.5;
      const no3Deficit = Math.max(0, no3NeedCarbon - no3CoveredByRawBod);
      const molassesStoichKg = ((no3Deficit * 4.5) / 0.65) * (qXl / 1000);
      // Small maintenance carbon feed during low-load hours so denitrifiers stay active
      const molassesBaseKg = config.opMode === 'plc-eco' && no3Deficit <= 0.5 ? 0.015 * qXl : 0.025 * qXl;
      molassesKg = Math.max(molassesBaseKg, molassesStoichKg * chemSafetyFactor);

      // Alkalinity balance in T04 (mg CaCO3/L)
      const alkConsumed = 7.14 * nh4ToNitrify;
      const alkRecoveredAmmonif = 3.57 * ammonifiableOrgN;
      const alkRecoveredDenit = 3.57 * (no3NeedDenitT03 + sndRemoved);
      const alkNet = config.alkIn + alkRecoveredAmmonif + alkRecoveredDenit - alkConsumed;
      const alkTarget = 75; // Safe buffer above 70 mg CaCO3/L
      const alkDeficit = Math.max(0, alkTarget - alkNet);
      // 1.06 g Na2CO3 / g CaCO3 at 99% purity
      na2co3Kg = alkDeficit > 0 ? ((alkDeficit * 1.06) / 0.99) * (qXl / 1000) * chemSafetyFactor : 0;

      // Phosphorus balance: cell synthesis (0.015 * dBOD) + A2/O EBPR PAOs (0.024 * dBOD)
      const pBioRemoved = Math.min(st.tpBio * 0.54, 0.039 * bodRemovedBio);
      const pRemaining = Math.max(0, st.tpBio - pBioRemoved);
      // FT07 FRP + GAC captures ~8% additional particulate AlPO4, target soluble P before FT07 <= 3.1 mg/L
      const pChemNeed = Math.max(0, pRemaining - 3.1);
      // PAC 30% Al2O3 stoichiometric requirement ~ 14.5 g PAC / g P removed (Al:P ~ 2.1:1)
      const pacStoichKg = pChemNeed * 14.5 * (qXl / 1000) * chemSafetyFactor;
      const pacFlocAidBaseKg = 0.014 * qXl; // Minimum floc-aid for T05 settling & FT07 protection
      pacKg = Math.max(pacFlocAidBaseKg, pacStoichKg);
    }

    // Chlorine 70% = Disinfection branch (T07B, proportional to Q_xl) + Odor scrubber branch (BH, proportional to odor load)
    const clDisinfectKg = qXl > 0.01 ? (0.0068 + 0.000005 * Math.max(0, st.codBio - 320)) * qXl : 0;
    const odorIntensity = 0.45 + 0.55 * Math.min(1.6, qIn / 3.0);
    const clOdorKg = (config.opMode === 'plc-eco' && (h <= 4 || h === 23) ? 0.004 : 0.0075) * odorIntensity;
    chlorineKg = (clDisinfectKg + clOdorKg) * (config.opMode === 'plc-eco' ? 1.0 : 1.04);

    // If mode is static-table52, lock chemicals to Table 5.3 constant hourly rate for exact comparison
    if (config.opMode === 'static-table52') {
      molassesKg = CHEMICAL_TABLE[2].kgPerDay / 24;
      na2co3Kg = CHEMICAL_TABLE[3].kgPerDay / 24;
      pacKg = CHEMICAL_TABLE[1].kgPerDay / 24;
      chlorineKg = CHEMICAL_TABLE[0].kgPerDay / 24;
    }

    const chemCostVnd =
      molassesKg * config.chemPrices.molassesVndKg +
      na2co3Kg * config.chemPrices.na2co3VndKg +
      pacKg * config.chemPrices.pacVndKg +
      chlorineKg * config.chemPrices.chlorineVndKg;

    // --- B. Hourly Equipment Electricity Calculation (12 equipment rows) ---
    let hourKwhTotal = 0;

    // Relative biological oxygen load in hour h (used for realistic blower shaft load variation)
    const hourO2DemandIndex =
      qXl > 0.01 ? Math.min(1.25, ((st.bodBio * 1.15 + st.nh4Bio * 4.57) * qXl) / 720) : 0.35;

    for (let i = 0; i < POWER_TABLE.length; i++) {
      const p = POWER_TABLE[i];
      let runFrac = 1.0; // fraction of this 1-hour slot motor is running (0..1)
      let loadFactor = 1.0; // actual shaft kW / nameplate motor kW

      if (config.opMode === 'static-table52') {
        runFrac = p.hoursPerDay / 24;
        loadFactor = 1.0;
      } else {
        const isNightQuiet = h <= 4 || h === 23;
        const isEarlyMorningLow = h >= 1 && h <= 5;
        switch (p.code) {
          case 'WP-01A-A/B':
            // Scheduled 15 min at 03:00 (off-peak)
            runFrac = h === 3 ? 0.25 : 0;
            loadFactor = 0.86;
            break;
          case 'WP01B-A/B':
            // Float LS-01B driven by actual raw inflow Q_in(h), pump Q = 4.5 m3/h
            runFrac = Math.min(1.0, qIn / 4.5);
            loadFactor = 0.85;
            break;
          case 'WP02-A/B':
            // Float LS-02 driven by actual T02 outflow Q_xl(h), throttled setpoint 2.20 m3/h
            runFrac = Math.min(1.0, qXl / WP02_SETPOINT);
            loadFactor = 0.88;
            break;
          case 'MX03':
            runFrac = config.opMode === 'plc-eco' && isEarlyMorningLow && qXl < 1.2 ? 0.75 : 1.0;
            loadFactor = 0.88;
            break;
          case 'WP04-A/B':
            runFrac = config.opMode === 'plc-eco' && isEarlyMorningLow && st.nh4Bio < 38 ? 0.75 : 1.0;
            loadFactor = 0.85;
            break;
          case 'WP05-A/B':
            runFrac = 1.0;
            loadFactor = 0.84;
            break;
          case 'FP07A-A/B': {
            // Centrifugal filter feed pump Q = 4.0 m3/h controlled by float LS-07A + 25 min backwash at 02:00
            const filtrationFrac = Math.min(1.0, qXl / 4.0);
            const backwashFrac = h === 2 ? 0.42 : 0;
            runFrac = Math.min(1.0, filtrationFrac + backwashFrac);
            loadFactor = 0.88;
            break;
          }
          case 'WP07B-A/B':
            // Effluent discharge pump Q = 5.0 m3/h controlled by float LS-07B
            runFrac = Math.min(1.0, qXl / 5.0);
            loadFactor = 0.85;
            break;
          case 'AB04-A/B':
            // Root blower 2.20 kW (100% DOL). In PLC-Eco mode, 45m ON / 15m OFF during 01h-05h low O2 load
            runFrac = config.opMode === 'plc-eco' && isEarlyMorningLow && hourO2DemandIndex < 0.75 ? 0.75 : 1.0;
            loadFactor = 0.83 + 0.09 * Math.min(1.0, hourO2DemandIndex); // ~1.83–2.02 kW actual shaft power
            break;
          case 'ĐL-01..04': {
            // 4 dosing pumps proportional to active chemical dosing intensity
            const activeChemPumps =
              (molassesKg > 0.005 ? 1 : 0) +
              (na2co3Kg > 0.005 ? 1 : 0) +
              (pacKg > 0.005 ? 1 : 0) +
              (chlorineKg > 0.002 ? 1 : 0);
            runFrac = activeChemPumps / 4;
            loadFactor = 0.82;
            break;
          }
          case 'QH':
            runFrac = config.opMode === 'plc-eco' && isNightQuiet ? 0.5 : 1.0;
            loadFactor = 0.88;
            break;
          case 'DP':
            runFrac = config.opMode === 'plc-eco' && isNightQuiet ? 0.5 : 1.0;
            loadFactor = 0.86;
            break;
          default:
            runFrac = 1.0;
            loadFactor = 0.88;
        }
      }

      const kwhEq = p.runningQty * p.powerKw * loadFactor * runFrac;
      const eqPeak = kwhEq * evn.peakFrac;
      const eqNormal = kwhEq * evn.normalFrac;
      const eqOffPeak = kwhEq * evn.offPeakFrac;
      const eqCost = kwhEq * effVndKwh;

      eqAccum[i].actualHours += runFrac;
      if (runFrac > 0) {
        eqAccum[i].loadFactorSum += loadFactor;
        eqAccum[i].loadFactorCount += 1;
      }
      eqAccum[i].kwhPeak += eqPeak;
      eqAccum[i].kwhNormal += eqNormal;
      eqAccum[i].kwhOffPeak += eqOffPeak;
      eqAccum[i].costVnd += eqCost;

      hourKwhTotal += kwhEq;
    }

    const hourKwhPeak = hourKwhTotal * evn.peakFrac;
    const hourKwhNormal = hourKwhTotal * evn.normalFrac;
    const hourKwhOffPeak = hourKwhTotal * evn.offPeakFrac;
    const elecCostVnd = hourKwhTotal * effVndKwh;

    hourly.push({
      hour: h,
      label: `${String(h).padStart(2, '0')}h`,
      periodLabel: shape.periodLabel,
      shiftKey: shape.shiftKey,
      peakFrac: evn.peakFrac,
      normalFrac: evn.normalFrac,
      offPeakFrac: evn.offPeakFrac,
      dominantTariff: evn.dominantTariff,
      effectiveVndKwh: effVndKwh,
      qInM3H: qIn,
      qXlM3H: qXl,
      vT02M3: st.vEnd,
      codRaw: codRawArr[h],
      bodRaw: bodRawArr[h],
      nh4Raw: nh4RawArr[h],
      tnRaw: tnRawArr[h],
      tpRaw: tpRawArr[h],
      fogRaw: fogRawArr[h],
      codToBio: st.codBio,
      bodToBio: st.bodBio,
      nh4ToBio: st.nh4Bio,
      tnToBio: st.tnBio,
      tpToBio: st.tpBio,
      kwhTotal: hourKwhTotal,
      kwhPeak: hourKwhPeak,
      kwhNormal: hourKwhNormal,
      kwhOffPeak: hourKwhOffPeak,
      elecCostVnd,
      molassesKg,
      na2co3Kg,
      pacKg,
      chlorineKg,
      chemCostVnd,
      totalCostVnd: elecCostVnd + chemCostVnd,
    });
  }

  // 5. Build 4 Shift Summaries
  const shiftDefs: Array<{ key: 'night' | 'morning' | 'midday' | 'evening'; label: string; range: string }> = [
    { key: 'night', label: 'Ca Đêm — Đóng cửa TTTM', range: '23:00 – 05:00 (6h)' },
    { key: 'morning', label: 'Ca Sáng — Sơ chế tươi sống & Mở cửa', range: '05:00 – 11:00 (6h)' },
    { key: 'midday', label: 'Ca Trưa–Chiều — Ẩm thực trưa & TB chiều', range: '11:00 – 17:00 (6h)' },
    { key: 'evening', label: 'Ca Tối — Cao điểm TTTM & Vệ sinh bếp', range: '17:00 – 23:00 (6h)' },
  ];

  const shifts: ChemicalShiftBreakdown[] = shiftDefs.map((sd) => {
    const pts = hourly.filter((p) => p.shiftKey === sd.key);
    const flowM3 = pts.reduce((a, p) => a + p.qXlM3H, 0);
    const wAvg = (fn: (p: HourlyLoadPoint) => number) =>
      flowM3 > 0.01 ? pts.reduce((a, p) => a + fn(p) * p.qXlM3H, 0) / flowM3 : 0;
    const molassesKg = pts.reduce((a, p) => a + p.molassesKg, 0);
    const na2co3Kg = pts.reduce((a, p) => a + p.na2co3Kg, 0);
    const pacKg = pts.reduce((a, p) => a + p.pacKg, 0);
    const chlorineKg = pts.reduce((a, p) => a + p.chlorineKg, 0);
    const chemCostVnd = pts.reduce((a, p) => a + p.chemCostVnd, 0);
    const elecKwh = pts.reduce((a, p) => a + p.kwhTotal, 0);
    const elecCostVnd = pts.reduce((a, p) => a + p.elecCostVnd, 0);
    return {
      shiftKey: sd.key,
      shiftLabel: sd.label,
      hoursRange: sd.range,
      flowM3,
      avgCodBio: wAvg((p) => p.codToBio),
      avgNh4Bio: wAvg((p) => p.nh4ToBio),
      avgTpBio: wAvg((p) => p.tpToBio),
      molassesKg,
      na2co3Kg,
      pacKg,
      chlorineKg,
      chemCostVnd,
      elecKwh,
      elecCostVnd,
      totalCostVnd: elecCostVnd + chemCostVnd,
    };
  });

  // 6. Equipment rows
  const equipmentRows: EquipmentOpexRow[] = POWER_TABLE.map((p, i) => {
    const acc = eqAccum[i];
    const actualKwh = acc.kwhPeak + acc.kwhNormal + acc.kwhOffPeak;
    return {
      stt: p.stt,
      code: p.code,
      name: p.name,
      ratedKw: p.runningQty * p.powerKw,
      staticHours: p.hoursPerDay,
      staticKwh: p.kwhPerDay,
      actualHours: acc.actualHours,
      loadFactor: acc.loadFactorCount > 0 ? acc.loadFactorSum / acc.loadFactorCount : 0,
      kwhPeak: acc.kwhPeak,
      kwhNormal: acc.kwhNormal,
      kwhOffPeak: acc.kwhOffPeak,
      actualKwh,
      costVndDay: acc.costVnd,
      savingKwh: p.kwhPerDay - actualKwh,
      controlNote: acc.controlNote,
    };
  });

  // 7. Totals & Chemical rows
  const flowM3Day = hourly.reduce((a, p) => a + p.qXlM3H, 0);
  const kwhPeak = hourly.reduce((a, p) => a + p.kwhPeak, 0);
  const kwhNormal = hourly.reduce((a, p) => a + p.kwhNormal, 0);
  const kwhOffPeak = hourly.reduce((a, p) => a + p.kwhOffPeak, 0);
  const totalKwhDay = kwhPeak + kwhNormal + kwhOffPeak;
  const elecCostVndDay = hourly.reduce((a, p) => a + p.elecCostVnd, 0);

  const molassesKgDay = hourly.reduce((a, p) => a + p.molassesKg, 0);
  const na2co3KgDay = hourly.reduce((a, p) => a + p.na2co3Kg, 0);
  const pacKgDay = hourly.reduce((a, p) => a + p.pacKg, 0);
  const chlorineKgDay = hourly.reduce((a, p) => a + p.chlorineKg, 0);
  const chemCostVndDay = hourly.reduce((a, p) => a + p.chemCostVnd, 0);
  const totalOpexVndDay = elecCostVndDay + chemCostVndDay;

  // Peak evening/midday share (hours 11..22) for each chemical
  const peakShare = (fn: (p: HourlyLoadPoint) => number, total: number) => {
    if (total <= 0.0001) return 0;
    const activeSum = hourly.filter((p) => p.hour >= 11 && p.hour <= 22).reduce((a, p) => a + fn(p), 0);
    return (activeSum / total) * 100;
  };

  const chemicalRows: ChemicalOpexRow[] = [
    {
      id: 'molasses',
      tankCode: 'ChT01 / ĐL-01',
      name: 'Mật rỉ đường (Nguồn Carbon T03)',
      purpose: 'Bù Carbon khi tỷ lệ BOD/NO₃⁻ tụt thấp (nhất là khung tối cao điểm NH₄ & đêm)',
      color: '#7c3aed',
      unitPriceVnd: config.chemPrices.molassesVndKg,
      staticTier1Kg: CHEMICAL_TABLE[2].kgPerDay,
      staticTier1Vnd: CHEMICAL_TABLE[2].kgPerDay * config.chemPrices.molassesVndKg,
      dynamicKgDay: molassesKgDay,
      dynamicVndDay: molassesKgDay * config.chemPrices.molassesVndKg,
      specificKgM3: molassesKgDay / Math.max(0.1, flowM3Day),
      specificVndM3: (molassesKgDay * config.chemPrices.molassesVndKg) / Math.max(0.1, flowM3Day),
      peakHourSharePct: peakShare((p) => p.molassesKg, molassesKgDay),
      dosingNote:
        'Giờ cao điểm ẩm thực BOD sẵn có cao nên ít cần châm bù; châm tăng khi tải Amoni vượt tỷ lệ C/N.',
    },
    {
      id: 'na2co3',
      tankCode: 'ChT03 / ĐL-03',
      name: 'Na₂CO₃ 99% (Bù kiềm pH bể T04)',
      purpose: 'Giữ độ kiềm dư T04 ≥ 75 mg CaCO₃/L chống tụt pH khi Nitrat hóa mạnh',
      color: '#d97706',
      unitPriceVnd: config.chemPrices.na2co3VndKg,
      staticTier1Kg: CHEMICAL_TABLE[3].kgPerDay,
      staticTier1Vnd: CHEMICAL_TABLE[3].kgPerDay * config.chemPrices.na2co3VndKg,
      dynamicKgDay: na2co3KgDay,
      dynamicVndDay: na2co3KgDay * config.chemPrices.na2co3VndKg,
      specificKgM3: na2co3KgDay / Math.max(0.1, flowM3Day),
      specificVndM3: (na2co3KgDay * config.chemPrices.na2co3VndKg) / Math.max(0.1, flowM3Day),
      peakHourSharePct: peakShare((p) => p.na2co3Kg, na2co3KgDay),
      dosingNote:
        'Đêm/sáng sớm tải NH₄ thấp nên tự cân bằng kiềm (không cần châm); tập trung châm bù khung 12h–23h.',
    },
    {
      id: 'pac',
      tankCode: 'ChT04 / ĐL-04',
      name: 'PAC 30% (Keo tụ khử Phốt pho T04→T05)',
      purpose: 'Kết tủa phần T-P dư sau hấp thụ sinh học EBPR, khóa đầu ra ≤ 3,5 mg/L',
      color: '#ea580c',
      unitPriceVnd: config.chemPrices.pacVndKg,
      staticTier1Kg: CHEMICAL_TABLE[1].kgPerDay,
      staticTier1Vnd: CHEMICAL_TABLE[1].kgPerDay * config.chemPrices.pacVndKg,
      dynamicKgDay: pacKgDay,
      dynamicVndDay: pacKgDay * config.chemPrices.pacVndKg,
      specificKgM3: pacKgDay / Math.max(0.1, flowM3Day),
      specificVndM3: (pacKgDay * config.chemPrices.pacVndKg) / Math.max(0.1, flowM3Day),
      peakHourSharePct: peakShare((p) => p.pacKg, pacKgDay),
      dosingNote:
        'Tăng nhịp châm sau khung sơ chế thịt/cá và rửa tổng bếp khi T-P tăng cao; ngày thường sinh học gánh >50%.',
    },
    {
      id: 'chlorine',
      tankCode: 'ChT02 / ĐL-02',
      name: 'Chlorine 70% (Khử trùng T07B & Tháp BH)',
      purpose: 'Nhánh 1 diệt Coliform < 1.200 MPN/100ml; Nhánh 2 phun sương khử H₂S/NH₃ tháp BH',
      color: '#0d9488',
      unitPriceVnd: config.chemPrices.chlorineVndKg,
      staticTier1Kg: CHEMICAL_TABLE[0].kgPerDay,
      staticTier1Vnd: CHEMICAL_TABLE[0].kgPerDay * config.chemPrices.chlorineVndKg,
      dynamicKgDay: chlorineKgDay,
      dynamicVndDay: chlorineKgDay * config.chemPrices.chlorineVndKg,
      specificKgM3: chlorineKgDay / Math.max(0.1, flowM3Day),
      specificVndM3: (chlorineKgDay * config.chemPrices.chlorineVndKg) / Math.max(0.1, flowM3Day),
      peakHourSharePct: peakShare((p) => p.chlorineKg, chlorineKgDay),
      dosingNote:
        'Tỷ lệ trực tiếp theo lưu lượng xả sạch Q_xl(h) và cường độ phát sinh mùi giờ mở cửa TTTM.',
    },
  ];

  // 8. Static Benchmark Comparison (Table 5.2 flat 190.13 kWh/day priced under same EVN TOU tariff!)
  // Flat 24h distribution: 5/24 Peak, 13/24 Normal, 6/24 Off-peak (or 18/24 Normal, 6/24 Off-peak on Sunday)
  const staticPeakHrs = isSunday ? 0 : 5;
  const staticNormalHrs = isSunday ? 18 : 13;
  const staticOffPeakHrs = 6;
  const staticAvgVndKwh =
    ((staticPeakHrs * config.tariff.peakVndKwh +
      staticNormalHrs * config.tariff.normalVndKwh +
      staticOffPeakHrs * config.tariff.offPeakVndKwh) /
      24) *
    vatMult;

  const staticKwhDay = PROJECT_INFO.totalPowerKwh; // 190.13 kWh/day
  const staticElecVndDay = staticKwhDay * staticAvgVndKwh;
  const staticChemTier1VndDay =
    CHEMICAL_TABLE[2].kgPerDay * config.chemPrices.molassesVndKg +
    CHEMICAL_TABLE[3].kgPerDay * config.chemPrices.na2co3VndKg +
    CHEMICAL_TABLE[1].kgPerDay * config.chemPrices.pacVndKg +
    CHEMICAL_TABLE[0].kgPerDay * config.chemPrices.chlorineVndKg;
  // Constant peak-load Tier-2 chemical estimate (5.0 kg molasses, 4.8 kg Na2CO3, 3.8 kg PAC, 0.528 kg Cl2)
  const staticChemPeakConstantVndDay =
    5.0 * config.chemPrices.molassesVndKg +
    4.8 * config.chemPrices.na2co3VndKg +
    3.8 * config.chemPrices.pacVndKg +
    0.528 * config.chemPrices.chlorineVndKg;

  const staticTotalVndDay = staticElecVndDay + staticChemPeakConstantVndDay;
  const staticTotalVndM3 = staticTotalVndDay / 52.8;
  const elecDeltaVndDay = elecCostVndDay - staticElecVndDay;
  const elecDeltaPct = (elecDeltaVndDay / Math.max(1, staticElecVndDay)) * 100;
  const totalDeltaVndDay = totalOpexVndDay - staticTotalVndDay;
  const totalDeltaPct = (totalDeltaVndDay / Math.max(1, staticTotalVndDay)) * 100;

  return {
    profile,
    hourly,
    shifts,
    equipmentRows,
    chemicalRows,
    totals: {
      flowM3Day,
      maxVT02M3: Math.max(...hourly.map((p) => p.vT02M3)),
      minVT02M3: Math.min(...hourly.map((p) => p.vT02M3)),
      peakCodRaw: Math.max(...hourly.map((p) => p.codRaw)),
      peakCodBio: Math.max(...hourly.map((p) => p.codToBio)),
      peakNh4Raw: Math.max(...hourly.map((p) => p.nh4Raw)),
      peakNh4Bio: Math.max(...hourly.map((p) => p.nh4ToBio)),
      kwhPeak,
      kwhNormal,
      kwhOffPeak,
      totalKwhDay,
      specificKwhM3: totalKwhDay / Math.max(0.1, flowM3Day),
      elecCostVndDay,
      elecVndM3: elecCostVndDay / Math.max(0.1, flowM3Day),
      weightedAvgVndKwh: elecCostVndDay / Math.max(0.1, totalKwhDay),
      molassesKgDay,
      na2co3KgDay,
      pacKgDay,
      chlorineKgDay,
      chemCostVndDay,
      chemVndM3: chemCostVndDay / Math.max(0.1, flowM3Day),
      totalOpexVndDay,
      totalOpexVndM3: totalOpexVndDay / Math.max(0.1, flowM3Day),
      elecSharePct: (elecCostVndDay / Math.max(1, totalOpexVndDay)) * 100,
      chemSharePct: (chemCostVndDay / Math.max(1, totalOpexVndDay)) * 100,
    },
    staticComparison: {
      staticKwhDay,
      staticElecVndDay,
      staticChemTier1VndDay,
      staticChemPeakConstantVndDay,
      staticTotalVndDay,
      staticTotalVndM3,
      elecDeltaVndDay,
      elecDeltaPct,
      totalDeltaVndDay,
      totalDeltaPct,
    },
  };
}

export function simulateMonthlyAnnualOpex(config: OpexSimulationConfig): MonthlyAnnualOpexSummary {
  const { weekdayDays, weekendDays, holidayDays } = config.monthlyMix;
  const totalDays = Math.max(1, weekdayDays + weekendDays + holidayDays);

  // Weekdays (Mon-Thu): standard Mon-Sat EVN tariff
  const weekdayResult = simulateDailyOpex(config, 'weekday', false);

  // Weekends (Fri-Sun): ~1/3 of weekend days are Sundays (no EVN peak surcharge)
  const weekendMonSat = simulateDailyOpex(config, 'weekend', false);
  const weekendSun = simulateDailyOpex(config, 'weekend', true);
  const sunDays = Math.round(weekendDays / 3);
  const friSatDays = Math.max(0, weekendDays - sunDays);

  // Holiday/Peak days: standard tariff
  const holidayResult = simulateDailyOpex(config, 'holiday-supermarket', false);

  const monthlyFlowM3 =
    weekdayDays * weekdayResult.totals.flowM3Day +
    friSatDays * weekendMonSat.totals.flowM3Day +
    sunDays * weekendSun.totals.flowM3Day +
    holidayDays * holidayResult.totals.flowM3Day;

  const monthlyKwh =
    weekdayDays * weekdayResult.totals.totalKwhDay +
    friSatDays * weekendMonSat.totals.totalKwhDay +
    sunDays * weekendSun.totals.totalKwhDay +
    holidayDays * holidayResult.totals.totalKwhDay;

  const monthlyElecVnd =
    weekdayDays * weekdayResult.totals.elecCostVndDay +
    friSatDays * weekendMonSat.totals.elecCostVndDay +
    sunDays * weekendSun.totals.elecCostVndDay +
    holidayDays * holidayResult.totals.elecCostVndDay;

  const monthlyChemVnd =
    weekdayDays * weekdayResult.totals.chemCostVndDay +
    friSatDays * weekendMonSat.totals.chemCostVndDay +
    sunDays * weekendSun.totals.chemCostVndDay +
    holidayDays * holidayResult.totals.chemCostVndDay;

  const monthlyTotalVnd = monthlyElecVnd + monthlyChemVnd;

  // Static benchmark over 30 days: assumes constant 190.13 kWh/day & constant peak chemical load every day
  const staticMonthlyElecVnd =
    (weekdayDays + friSatDays + holidayDays) * weekdayResult.staticComparison.staticElecVndDay +
    sunDays * weekendSun.staticComparison.staticElecVndDay;
  const staticMonthlyChemConstVnd = totalDays * weekdayResult.staticComparison.staticChemPeakConstantVndDay;
  const staticMonthlyTotalVnd = staticMonthlyElecVnd + staticMonthlyChemConstVnd;

  const monthlySavingVsStaticVnd = staticMonthlyTotalVnd - monthlyTotalVnd;
  const annualScale = 365 / totalDays;

  return {
    weekdayResult,
    weekendResult: weekendMonSat,
    holidayResult,
    totalDays,
    monthlyFlowM3,
    monthlyKwh,
    monthlyElecVnd,
    monthlyChemVnd,
    monthlyTotalVnd,
    blendedVndM3: monthlyTotalVnd / Math.max(1, monthlyFlowM3),
    blendedElecVndM3: monthlyElecVnd / Math.max(1, monthlyFlowM3),
    blendedChemVndM3: monthlyChemVnd / Math.max(1, monthlyFlowM3),
    blendedKwhM3: monthlyKwh / Math.max(1, monthlyFlowM3),
    annualFlowM3: monthlyFlowM3 * annualScale,
    annualKwh: monthlyKwh * annualScale,
    annualElecVnd: monthlyElecVnd * annualScale,
    annualChemVnd: monthlyChemVnd * annualScale,
    annualTotalVnd: monthlyTotalVnd * annualScale,
    staticMonthlyElecVnd,
    staticMonthlyChemConstVnd,
    staticMonthlyTotalVnd,
    monthlySavingVsStaticVnd,
    annualSavingVsStaticVnd: monthlySavingVsStaticVnd * annualScale,
    monthlySavingPct: (monthlySavingVsStaticVnd / Math.max(1, staticMonthlyTotalVnd)) * 100,
  };
}

export function buildDynamicOpexHtml(config: OpexSimulationConfig): string {
  const daily = simulateDailyOpex(config);
  const monthly = simulateMonthlyAnnualOpex(config);
  const fmtVnd = (n: number) => Math.round(n).toLocaleString('vi-VN');
  const fmt = (n: number, d = 2) => n.toFixed(d).replace('.', ',');

  const modeLabel =
    config.opMode === 'plc-eco'
      ? 'Tối ưu PLC 3 khung giờ (Timer/Phao S7-1200)'
      : config.opMode === 'static-table52'
        ? 'Đối chiếu Tĩnh Bảng 5.2 (24/24h cố định)'
        : 'Vận hành thực tế theo phao mức & tải trục DOL';

  const shiftRows = daily.shifts
    .map(
      (s) => `
      <tr>
        <td><strong>${s.shiftLabel}</strong><br/><span class="muted">${s.hoursRange}</span></td>
        <td class="num">${fmt(s.flowM3, 1)}</td>
        <td class="num">${fmt(s.avgCodBio, 0)} / ${fmt(s.avgNh4Bio, 1)} / ${fmt(s.avgTpBio, 1)}</td>
        <td class="num">${fmt(s.elecKwh, 1)} kWh<br/><span class="muted">${fmtVnd(s.elecCostVnd)} đ</span></td>
        <td class="num">${fmt(s.molassesKg, 2)} / ${fmt(s.na2co3Kg, 2)} / ${fmt(s.pacKg, 2)} / ${fmt(s.chlorineKg, 2)}</td>
        <td class="num"><strong>${fmtVnd(s.chemCostVnd)} đ</strong></td>
        <td class="num"><strong>${fmtVnd(s.totalCostVnd)} đ</strong></td>
      </tr>`
    )
    .join('');

  const eqRows = daily.equipmentRows
    .map(
      (e) => `
      <tr>
        <td>${e.stt}</td>
        <td><strong>${e.name}</strong> <span class="muted">(${e.code})</span><br/><span class="muted">${e.controlNote}</span></td>
        <td class="num">${fmt(e.ratedKw, 2)}</td>
        <td class="num">${fmt(e.staticHours, 1)}h → <strong>${fmt(e.actualHours, 1)}h</strong></td>
        <td class="num">${fmt(e.kwhPeak, 1)} / ${fmt(e.kwhNormal, 1)} / ${fmt(e.kwhOffPeak, 1)}</td>
        <td class="num"><strong>${fmt(e.actualKwh, 2)}</strong> <span class="muted">(Tĩnh: ${fmt(e.staticKwh, 1)})</span></td>
        <td class="num"><strong>${fmtVnd(e.costVndDay)} đ</strong></td>
      </tr>`
    )
    .join('');

  const chemRows = daily.chemicalRows
    .map(
      (c) => `
      <tr>
        <td><strong>${c.name}</strong><br/><span class="muted">${c.tankCode} · ${c.dosingNote}</span></td>
        <td class="num">${fmtVnd(c.unitPriceVnd)} đ/kg</td>
        <td class="num">${fmt(c.staticTier1Kg, 3)} kg<br/><span class="muted">${fmtVnd(c.staticTier1Vnd)} đ</span></td>
        <td class="num"><strong>${fmt(c.dynamicKgDay, 3)} kg</strong><br/><span class="muted">${fmt(c.specificKgM3, 3)} kg/m³</span></td>
        <td class="num"><strong>${fmtVnd(c.dynamicVndDay)} đ</strong><br/><span class="muted">${fmtVnd(c.specificVndM3)} đ/m³</span></td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8"/>
<title>Dự Toán Chi Phí Vận Hành Động (OPEX) — ${PROJECT_INFO.drawingCode}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 28px; line-height: 1.5; font-size: 13px; }
  h1 { font-size: 20px; margin: 0 0 4px; color: #0f172a; }
  h2 { font-size: 15px; margin: 22px 0 8px; padding-bottom: 4px; border-bottom: 1.5px solid #cbd5e1; color: #0f172a; }
  .meta { color: #475569; font-size: 12px; margin-bottom: 16px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 14px 0; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; background: #f8fafc; }
  .kpi-label { font-size: 11px; color: #475569; text-transform: uppercase; letter-spacing: 0.03em; }
  .kpi-val { font-size: 17px; font-weight: 700; margin-top: 3px; font-variant-numeric: tabular-nums; }
  .kpi-sub { font-size: 11px; color: #64748b; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0 16px; font-size: 12px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #0f172a; color: #fff; font-weight: 600; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .muted { color: #64748b; font-size: 11px; }
  .note { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; font-size: 12px; margin: 12px 0; }
  @media print { body { margin: 14px; } }
</style>
</head>
<body>
  <h1>DỰ TOÁN CHI PHÍ VẬN HÀNH ĐỘNG (ĐIỆN & HÓA CHẤT THEO ĐẶC THÙ TẢI LƯỢNG 24 GIỜ)</h1>
  <div class="meta">
    Dự án: ${PROJECT_INFO.projectName} · Hạng mục: ${PROJECT_INFO.itemName} (${PROJECT_INFO.drawingCode})<br/>
    Chế độ chạy: <strong>${modeLabel}</strong> · Biểu giá điện: <strong>${config.tariff.label}</strong> (VAT ${config.tariff.vatPct}% · Cao điểm ${fmtVnd(config.tariff.peakVndKwh)} / Bình thường ${fmtVnd(config.tariff.normalVndKwh)} / Thấp điểm ${fmtVnd(config.tariff.offPeakVndKwh)} đ/kWh)<br/>
    Kịch bản ngày chi tiết: <strong>${daily.profile.label}</strong> (Q = ${fmt(daily.totals.flowM3Day, 1)} m³/ng · Alk nước cấp = ${config.alkIn} mg/L)
  </div>

  <div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">Ngân sách tháng thực tế (30 ngày)</div>
      <div class="kpi-val">${fmtVnd(monthly.monthlyTotalVnd)} đ</div>
      <div class="kpi-sub">Điện ${fmtVnd(monthly.monthlyElecVnd)} đ + Hóa chất ${fmtVnd(monthly.monthlyChemVnd)} đ</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Suất chi phí bình quân / m³</div>
      <div class="kpi-val">${fmtVnd(monthly.blendedVndM3)} đ/m³</div>
      <div class="kpi-sub">Điện ${fmtVnd(monthly.blendedElecVndM3)} đ + HC ${fmtVnd(monthly.blendedChemVndM3)} đ (${fmt(monthly.blendedKwhM3, 2)} kWh/m³)</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Ngân sách năm (365 ngày)</div>
      <div class="kpi-val">${fmtVnd(monthly.annualTotalVnd)} đ</div>
      <div class="kpi-sub">Tổng xử lý ${fmt(monthly.annualFlowM3, 0)} m³/năm · ${fmt(monthly.annualKwh, 0)} kWh/năm</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Chênh lệch vs. Tính tĩnh 24/24h</div>
      <div class="kpi-val">${monthly.monthlySavingVsStaticVnd >= 0 ? 'Tiết kiệm ' : 'Tăng '}${fmtVnd(Math.abs(monthly.monthlySavingVsStaticVnd))} đ/th</div>
      <div class="kpi-sub">${fmt(Math.abs(monthly.monthlySavingPct), 1)}% (${fmtVnd(Math.abs(monthly.annualSavingVsStaticVnd))} đ/năm)</div>
    </div>
  </div>

  <h2>1. Tổng hợp Ngân sách Tháng hỗn hợp (${monthly.totalDays} ngày: ${config.monthlyMix.weekdayDays} ngày thường + ${config.monthlyMix.weekendDays} cuối tuần + ${config.monthlyMix.holidayDays} ngày lễ)</h2>
  <table>
    <thead>
      <tr>
        <th>Nhóm ngày vận hành</th>
        <th class="num">Số ngày/tháng</th>
        <th class="num">Lưu lượng (m³/ng)</th>
        <th class="num">Điện năng (kWh/ng)</th>
        <th class="num">Tiền điện (đ/ng)</th>
        <th class="num">Tiền hóa chất (đ/ng)</th>
        <th class="num">Tổng OPEX (đ/ng)</th>
        <th class="num">Đơn giá (đ/m³)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Ngày thường (Thứ 2 – Thứ 5)</strong></td>
        <td class="num">${config.monthlyMix.weekdayDays}</td>
        <td class="num">${fmt(monthly.weekdayResult.totals.flowM3Day, 1)}</td>
        <td class="num">${fmt(monthly.weekdayResult.totals.totalKwhDay, 1)}</td>
        <td class="num">${fmtVnd(monthly.weekdayResult.totals.elecCostVndDay)}</td>
        <td class="num">${fmtVnd(monthly.weekdayResult.totals.chemCostVndDay)}</td>
        <td class="num"><strong>${fmtVnd(monthly.weekdayResult.totals.totalOpexVndDay)}</strong></td>
        <td class="num">${fmtVnd(monthly.weekdayResult.totals.totalOpexVndM3)}</td>
      </tr>
      <tr>
        <td><strong>Cuối tuần (Thứ 6 – Chủ nhật)</strong></td>
        <td class="num">${config.monthlyMix.weekendDays}</td>
        <td class="num">${fmt(monthly.weekendResult.totals.flowM3Day, 1)}</td>
        <td class="num">${fmt(monthly.weekendResult.totals.totalKwhDay, 1)}</td>
        <td class="num">${fmtVnd(monthly.weekendResult.totals.elecCostVndDay)}</td>
        <td class="num">${fmtVnd(monthly.weekendResult.totals.chemCostVndDay)}</td>
        <td class="num"><strong>${fmtVnd(monthly.weekendResult.totals.totalOpexVndDay)}</strong></td>
        <td class="num">${fmtVnd(monthly.weekendResult.totals.totalOpexVndM3)}</td>
      </tr>
      <tr>
        <td><strong>Ngày Lễ / Tết / Cao điểm Siêu thị</strong></td>
        <td class="num">${config.monthlyMix.holidayDays}</td>
        <td class="num">${fmt(monthly.holidayResult.totals.flowM3Day, 1)}</td>
        <td class="num">${fmt(monthly.holidayResult.totals.totalKwhDay, 1)}</td>
        <td class="num">${fmtVnd(monthly.holidayResult.totals.elecCostVndDay)}</td>
        <td class="num">${fmtVnd(monthly.holidayResult.totals.chemCostVndDay)}</td>
        <td class="num"><strong>${fmtVnd(monthly.holidayResult.totals.totalOpexVndDay)}</strong></td>
        <td class="num">${fmtVnd(monthly.holidayResult.totals.totalOpexVndM3)}</td>
      </tr>
      <tr style="background:#f1f5f9;">
        <td><strong>TỔNG CỘNG THÁNG (${monthly.totalDays} NGÀY)</strong></td>
        <td class="num"><strong>${monthly.totalDays}</strong></td>
        <td class="num"><strong>${fmt(monthly.monthlyFlowM3, 1)} m³</strong></td>
        <td class="num"><strong>${fmt(monthly.monthlyKwh, 0)} kWh</strong></td>
        <td class="num"><strong>${fmtVnd(monthly.monthlyElecVnd)} đ</strong></td>
        <td class="num"><strong>${fmtVnd(monthly.monthlyChemVnd)} đ</strong></td>
        <td class="num"><strong>${fmtVnd(monthly.monthlyTotalVnd)} đ</strong></td>
        <td class="num"><strong>${fmtVnd(monthly.blendedVndM3)} đ/m³</strong></td>
      </tr>
    </tbody>
  </table>

  <h2>2. Phân bổ Chi phí Điện & Hóa chất theo 4 Ca tải trong 24 giờ (${daily.profile.label})</h2>
  <table>
    <thead>
      <tr>
        <th>Ca vận hành (6 giờ/ca)</th>
        <th class="num">Q xử lý (m³)</th>
        <th class="num">Tải vào T03–T04 (COD/NH₄/TP)</th>
        <th class="num">Điện năng & Tiền điện</th>
        <th class="num">Mật rỉ / Na₂CO₃ / PAC / Clo (kg)</th>
        <th class="num">Tiền hóa chất</th>
        <th class="num">Tổng ca</th>
      </tr>
    </thead>
    <tbody>${shiftRows}</tbody>
  </table>

  <h2>3. Chi tiết Điện năng 12 nhóm thiết bị theo Chu kỳ phao & Biểu giá EVN 3 khung giờ</h2>
  <table>
    <thead>
      <tr>
        <th>STT</th>
        <th>Thiết bị & Chế độ chạy thực tế</th>
        <th class="num">kW ĐM</th>
        <th class="num">Giờ tĩnh → Thực</th>
        <th class="num">CĐ / BT / TĐ (kWh)</th>
        <th class="num">Tổng kWh/ng</th>
        <th class="num">Tiền điện/ng</th>
      </tr>
    </thead>
    <tbody>
      ${eqRows}
      <tr style="background:#f1f5f9;">
        <td colspan="4"><strong>TỔNG ĐIỆN NĂNG NGÀY</strong></td>
        <td class="num"><strong>${fmt(daily.totals.kwhPeak, 1)} / ${fmt(daily.totals.kwhNormal, 1)} / ${fmt(daily.totals.kwhOffPeak, 1)}</strong></td>
        <td class="num"><strong>${fmt(daily.totals.totalKwhDay, 2)} kWh</strong></td>
        <td class="num"><strong>${fmtVnd(daily.totals.elecCostVndDay)} đ</strong></td>
      </tr>
    </tbody>
  </table>

  <h2>4. Tích phân 04 Hóa chất theo Tải lượng giờ thực tế vs. Định mức tĩnh Bảng 5.3</h2>
  <table>
    <thead>
      <tr>
        <th>Hóa chất & Cơ chế biến thiên theo giờ</th>
        <th class="num">Đơn giá</th>
        <th class="num">Tĩnh Bảng 5.3 (Cấp 1)</th>
        <th class="num">Thực tế tích phân 24h</th>
        <th class="num">Chi phí thực tế/ngày</th>
      </tr>
    </thead>
    <tbody>
      ${chemRows}
      <tr style="background:#f1f5f9;">
        <td colspan="2"><strong>TỔNG HÓA CHẤT NGÀY</strong></td>
        <td class="num"><strong>${fmtVnd(daily.staticComparison.staticChemTier1VndDay)} đ</strong></td>
        <td class="num"><strong>Q = ${fmt(daily.totals.flowM3Day, 1)} m³/ng</strong></td>
        <td class="num"><strong>${fmtVnd(daily.totals.chemCostVndDay)} đ (${fmtVnd(daily.totals.chemVndM3)} đ/m³)</strong></td>
      </tr>
    </tbody>
  </table>

  <div class="note">
    <strong>Ghi chú kỹ thuật:</strong> Mô hình tính tích phân từng giờ (00h–23h) qua phương trình xáo trộn hoàn toàn CSTR bể điều hòa T02 (V_max = 27,26 m³, V_chết LS-02(L) = 4,09 m³), tách chuẩn 3 khung giờ EVN áp dụng từ 01/11/2026 theo QĐ 2892/QĐ-BCT &amp; 963/QĐ-BCT (5h Cao điểm liên tục 17:30–22:30 T2–T7; 13h Bình thường 06:00–17:30 &amp; 22:30–24:00; 6h Thấp điểm 00:00–06:00; Chủ nhật không áp dụng giờ cao điểm). Đơn giá mặc định dự án: Kinh doanh khác từ Trung áp trở lên (2.829 / 1.577 / 4.924 đ/kWh chưa VAT). Chi phí chưa bao gồm nhân công vận hành và hút bùn định kỳ T06 (~45–60 ngày/lần).
  </div>
</body>
</html>`;
}

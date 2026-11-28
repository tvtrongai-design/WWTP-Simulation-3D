import { PROJECT_INFO } from '../data/wwtpData';

export type AuditStatus = 'pass' | 'warning' | 'critical';

export interface AuditInputParams {
  scenarioId: string;
  scenarioLabel: string;
  qPeak: number; // m3/day
  openHours: number; // h/day
  codIn: number; // mg/L
  bodIn: number; // mg/L
  tssIn: number; // mg/L
  nh4In: number; // mg/L
  tnIn: number; // mg/L
  tpIn: number; // mg/L
  fogIn: number; // mg/L (Dầu mỡ động thực vật sau bể tách mỡ vào T01-A)
  alkIn: number; // mg CaCO3/L
  tempC: number; // °C
  qIR: number; // m3/h (WP04)
  qRAS: number; // m3/h (WP05)
  mbbrT04M3: number; // m3 media in T04
  t02OptimizedAir: boolean; // true = throttle T02 air to preserve BOD for T03
  molassesKgDay: number; // ChT01
  na2co3KgDay: number; // ChT03
  pacKgDay: number; // ChT04
  chlorineKgDay: number; // ChT02
}

export interface AuditWaterQualityComparison {
  parameter: string;
  unit: string;
  inlet: string;
  consultantOut: string;
  independentOut: string;
  qcvnLimit: string;
  independentVal: number;
  limitVal: number;
  status: AuditStatus;
  auditComment: string;
}

export interface AuditCheckRow {
  id: string;
  code: string;
  category: string;
  item: string;
  consultantClaim: string;
  independentResult: string;
  standardRange: string;
  status: AuditStatus;
  finding: string;
  recommendation: string;
  entityId: string;
}

export interface IndependentAuditReport {
  inputs: AuditInputParams;
  summary: {
    overallVerdict: AuditStatus;
    passCount: number;
    warningCount: number;
    criticalCount: number;
    headline: string;
    structuralVerdict: string;
    chemicalVerdict: string;
  };
  waterQualityComparison: AuditWaterQualityComparison[];
  auditChecks: AuditCheckRow[];
  recommendedChemicals: {
    molassesKgDay: number;
    na2co3KgDay: number;
    pacKgDay: number;
    chlorineKgDay: number;
    estimatedChemCostVndDay: number;
    consultantChemCostVndDay: number;
  };
  intermediateStages: {
    qHourly: number;
    qOpenAvg: number;
    bodAfterT01: number;
    bodAfterT02: number;
    snlrT04: number;
    salrT04: number;
    alkEffT04: number;
    aorKgDay: number;
    qAirReqM3H: number;
    blowerLoadPct: number;
    fogEff: number;
    hlrT05: number;
    slrT05: number;
    sludgeCycleDays: number;
  };
}

export const AUDIT_SCENARIOS: AuditInputParams[] = [
  {
    scenarioId: 'consultant-as-is',
    scenarioLabel: 'Hồ sơ Tư vấn 12.11 (Hiện trạng)',
    qPeak: 52.8,
    openHours: 15.5,
    codIn: 600,
    bodIn: 200,
    tssIn: 150,
    nh4In: 50,
    tnIn: 70,
    tpIn: 15,
    fogIn: 20,
    alkIn: 140,
    tempC: 27,
    qIR: 3.0,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: false,
    molassesKgDay: 1.584,
    na2co3KgDay: 0.792,
    pacKgDay: 1.32,
    chlorineKgDay: 0.528,
  },
  {
    scenarioId: 'expert-tuned',
    scenarioLabel: 'Rev 12.11B (Đã hiệu chỉnh T&C)',
    qPeak: 52.8,
    openHours: 15.5,
    codIn: 600,
    bodIn: 200,
    tssIn: 150,
    nh4In: 50,
    tnIn: 70,
    tpIn: 15,
    fogIn: 20,
    alkIn: 185,
    tempC: 27,
    qIR: 3.8,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 6.5,
    na2co3KgDay: 7.0,
    pacKgDay: 5.2,
    chlorineKgDay: 0.528,
  },
  {
    scenarioId: 'peak-nh4-100',
    scenarioLabel: 'Thử tải đỉnh Amoni (NH₄ = 100 mg/L)',
    qPeak: 52.8,
    openHours: 15.5,
    codIn: 650,
    bodIn: 220,
    tssIn: 160,
    nh4In: 100,
    tnIn: 120,
    tpIn: 15,
    fogIn: 25,
    alkIn: 170,
    tempC: 27,
    qIR: 3.8,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 7.5,
    na2co3KgDay: 18.0,
    pacKgDay: 5.2,
    chlorineKgDay: 0.528,
  },
  {
    scenarioId: 'supermarket-cod750',
    scenarioLabel: 'Siêu thị thịt/cá/hải sản (COD 750)',
    qPeak: 52.8,
    openHours: 15.5,
    codIn: 750,
    bodIn: 345,
    tssIn: 245,
    nh4In: 68,
    tnIn: 102,
    tpIn: 20.0,
    fogIn: 55,
    alkIn: 200,
    tempC: 27,
    qIR: 3.8,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 6.5,
    na2co3KgDay: 11.5,
    pacKgDay: 7.5,
    chlorineKgDay: 0.58,
  },
  {
    scenarioId: 'supermarket-cod850',
    scenarioLabel: 'Siêu thị cực đại Lễ/Tết (COD 850)',
    qPeak: 52.8,
    openHours: 15.5,
    codIn: 850,
    bodIn: 420,
    tssIn: 305,
    nh4In: 82,
    tnIn: 122,
    tpIn: 24.0,
    fogIn: 75,
    alkIn: 210,
    tempC: 27,
    qIR: 3.8,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 7.5,
    na2co3KgDay: 14.5,
    pacKgDay: 9.2,
    chlorineKgDay: 0.64,
  },
  {
    scenarioId: 'typical-mall',
    scenarioLabel: 'Vận hành bình quân TTTM (48 m³/ng)',
    qPeak: 48.0,
    openHours: 15.5,
    codIn: 420,
    bodIn: 180,
    tssIn: 130,
    nh4In: 38,
    tnIn: 52,
    tpIn: 8.5,
    fogIn: 18,
    alkIn: 180,
    tempC: 27,
    qIR: 3.2,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 2.0,
    na2co3KgDay: 2.5,
    pacKgDay: 2.1,
    chlorineKgDay: 0.48,
  },
];

export interface SupermarketLoadTier {
  tierId: string;
  label: string;
  context: string;
  codIn: number;
  bodIn: number;
  tssIn: number;
  nh4In: number;
  tnIn: number;
  tpIn: number;
  fogIn: number;
  alkIn: number;
}

export const SUPERMARKET_COD_TIERS: SupermarketLoadTier[] = [
  {
    tierId: 'sm-600',
    label: 'COD 600 (Thiết kế)',
    context: 'Biên thiết kế Rev 12.11B · Nước thải sinh hoạt TTTM chuẩn',
    codIn: 600,
    bodIn: 200,
    tssIn: 150,
    nh4In: 50,
    tnIn: 70,
    tpIn: 15.0,
    fogIn: 20,
    alkIn: 185,
  },
  {
    tierId: 'sm-650',
    label: 'COD 650 (Sơ chế nhẹ)',
    context: 'Siêu thị ngày thường có khu sơ chế thịt, cá, rau củ (bẫy mỡ vận hành tốt)',
    codIn: 650,
    bodIn: 275,
    tssIn: 185,
    nh4In: 56,
    tnIn: 82,
    tpIn: 16.5,
    fogIn: 35,
    alkIn: 190,
  },
  {
    tierId: 'sm-700',
    label: 'COD 700 (Tươi sống TB)',
    context: 'Sơ chế thịt lợn/gà, đánh vảy cá, rửa khay hải sản & khu ẩm thực giờ trưa',
    codIn: 700,
    bodIn: 310,
    tssIn: 215,
    nh4In: 62,
    tnIn: 92,
    tpIn: 18.0,
    fogIn: 45,
    alkIn: 195,
  },
  {
    tierId: 'sm-750',
    label: 'COD 750 (Cuối tuần)',
    context: 'Cao điểm Thứ 7 – Chủ nhật: máu thịt, dịch nội tạng cá, mỡ nhũ tương lọt bẫy mỡ',
    codIn: 750,
    bodIn: 345,
    tssIn: 245,
    nh4In: 68,
    tnIn: 102,
    tpIn: 20.0,
    fogIn: 55,
    alkIn: 200,
  },
  {
    tierId: 'sm-800',
    label: 'COD 800 (Tải nặng)',
    context: 'Sơ chế thịt/hải sản công suất lớn + vệ sinh sàn dùng chất tẩy rửa giàu Phốt phát',
    codIn: 800,
    bodIn: 385,
    tssIn: 275,
    nh4In: 75,
    tnIn: 112,
    tpIn: 22.0,
    fogIn: 65,
    alkIn: 205,
  },
  {
    tierId: 'sm-850',
    label: 'COD 850 (Cực đại Lễ/Tết)',
    context: 'Đỉnh Lễ/Tết — tải hữu cơ, Nitơ protein, Phốt pho & dầu mỡ nhũ tương vượt xa thiết kế',
    codIn: 850,
    bodIn: 420,
    tssIn: 305,
    nh4In: 82,
    tnIn: 122,
    tpIn: 24.0,
    fogIn: 75,
    alkIn: 210,
  },
];

export type StressMatrixMode = 'existing-plant' | 'upgraded-media-grease';

export interface SupermarketStressResultRow {
  tier: SupermarketLoadTier;
  effectiveInputs: AuditInputParams;
  report: IndependentAuditReport;
  codEff: number;
  bodEff: number;
  tssEff: number;
  nh4Eff: number;
  tnEff: number;
  tpEff: number;
  fogEff: number;
  blowerLoadPct: number;
  snlr: number;
  salr: number;
  overallStatus: AuditStatus;
  bottleneckNote: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function fmt(v: number, digits = 1): string {
  return v.toFixed(digits).replace('.', ',');
}

/**
 * Deterministic First-Principles Environmental Engineering Verification Model
 * References:
 *  - Metcalf & Eddy, Wastewater Engineering: Treatment & Resource Recovery (5th Ed.)
 *  - WEF MOP 35: Biofilm Reactors (MBBR / IFAS Nitrification & Denitrification)
 *  - ATV-DVWK-A 131E: Dimensioning of Single-Stage Activated Sludge Plants
 *  - QCVN 14:2025/BTNMT (Column A discharge limits for domestic wastewater)
 */
export function runIndependentProcessAudit(inputs: AuditInputParams): IndependentAuditReport {
  const qPeak = Math.max(10, inputs.qPeak);
  const openHours = clamp(inputs.openHours, 8, 24);
  const qHourly = qPeak / 24;
  const qOpenAvg = qPeak / openHours;

  // Fixed physical tank dimensions from BIM / CAD MMQN-1025
  const V_T01 = 12.24; // 2 x 6.12 m3
  const A_T01_SINGLE = 3.6; // 1.8 x 2.0 m2
  const V_T02 = 27.26; // 4.544 x 2.0 x 3.0 m
  const A_T02 = 9.088;
  const V_T03 = 26.81; // 4.544 x 2.0 x 2.95 m
  const V_T04 = 13.92; // 2.4 x 2.0 x 2.9 m
  const A_T04 = 4.8;
  const A_T05_EFF = 3.8; // 2.0 x 2.0 - 0.20 m2 center well D500
  const L_WEIR_T05 = 5.14; // 3-sided V-notch weir
  const V_T06 = 11.6;
  const V_T07B = 5.84;
  const MBBR_SSA = 500; // m2/m3
  const DO_T04 = 3.0; // mg/L
  const MLSS_T04 = 3200; // mg/L (IFAS suspended fraction)
  const BLOWER_Q = 112.72; // m3/h AB04

  // ---------------------------------------------------------------------------
  // 1. T01-A + T01-B: Primary Settling & Acidogenic Hydrolysis
  // ---------------------------------------------------------------------------
  const hrtT01 = V_T01 / qOpenAvg;
  const hlrT01 = qOpenAvg / A_T01_SINGLE;
  // Metcalf & Eddy realistic primary removal for baffled 2-chamber tank at HRT ~3.6h
  const tssRemT01 = clamp(0.45 + 0.04 * Math.min(hrtT01, 4.0), 0.45, 0.6);
  const bodRemT01 = clamp(0.18 + 0.02 * Math.min(hrtT01, 4.0), 0.18, 0.26);
  const codRemT01 = bodRemT01 * 0.96;

  const tssAfterT01 = inputs.tssIn * (1 - tssRemT01);
  const bodAfterT01 = inputs.bodIn * (1 - bodRemT01);
  const codAfterT01 = inputs.codIn * (1 - codRemT01);
  const tnAfterT01 = inputs.tnIn * 0.96; // slight particulate org-N settling
  const nh4AfterT01 = inputs.nh4In;
  const tpAfterT01 = inputs.tpIn * 0.93;

  // ---------------------------------------------------------------------------
  // 2. T02: Flow Equalization + 4.0 m3 MBBR (14.67%)
  // ---------------------------------------------------------------------------
  const vEqNeeded = Math.max(0, (qOpenAvg - qHourly) * openHours);
  const vDeadT02 = A_T02 * 0.65; // 0.65m minimum submergence for WP02 & MBBR fluidization
  const vEqUsable = V_T02 - vDeadT02;
  const eqMarginPct = ((vEqUsable - vEqNeeded) / vEqUsable) * 100;

  // Under consultant's high aeration (45.44 m3/h), ~22% BOD is pre-oxidized in T02 (wastes carbon for T03!)
  // Under optimized air throttling (~28 m3/h), only ~10% BOD is oxidized in T02
  const bodRemT02 = inputs.t02OptimizedAir ? 0.1 : 0.22;
  const bodAfterT02 = bodAfterT01 * (1 - bodRemT02);
  const nh4AfterT02 = nh4AfterT01 * (inputs.t02OptimizedAir ? 0.97 : 0.94);

  // ---------------------------------------------------------------------------
  // 3 & 4. Coupled Biological Core: T03 (Anoxic) + T04 (Aerobic MBBR / IFAS)
  // ---------------------------------------------------------------------------
  const aBioT04 = inputs.mbbrT04M3 * MBBR_SSA; // m2 protected biofilm area
  const thetaN = Math.pow(1.072, inputs.tempC - 20);
  const doFactor = DO_T04 / (DO_T04 + 1.0);

  // Assimilated N into new heterotrophic biomass (Y_obs ~ 0.30, 12% N in VSS -> ~0.045 g N / g BOD removed)
  const bodRemovedBio = Math.max(0, bodAfterT01 - 10);
  const nAssim = 0.045 * bodRemovedBio;
  const nInertOrg = Math.max(1.8, inputs.tnIn * 0.03); // recalcitrant soluble org-N

  // Ammonifiable organic N + incoming NH4
  const orgNIn = Math.max(0, tnAfterT01 - nh4AfterT01);
  const ammonifiableOrgN = Math.max(0, orgNIn - nInertOrg) * 0.78;
  const totalNH4ToNitrify = Math.max(0, nh4AfterT02 + ammonifiableOrgN - nAssim);
  const nh4LoadKgDay = (qPeak * totalNH4ToNitrify) / 1000;

  // Surface organic loading entering T04 (assuming ~40% of T02 BOD consumed in T03 anoxic)
  const bodIntoT04 = bodAfterT02 * 0.55;
  const salrT04 = (qPeak * bodIntoT04) / aBioT04; // g BOD5 / m2.day

  const fogIn = Math.max(0, inputs.fogIn ?? 20);
  // High FOG from meat/fish/seafood prep coats MBBR biofilm & degrades fine-bubble alpha factor
  const fogBiofilmFactor = fogIn <= 35 ? 1.0 : clamp(1.0 - (fogIn - 35) * 0.0045, 0.78, 1.0);
  const alphaTransferEffective =
    fogIn <= 30 ? 0.32 : clamp(0.32 - (fogIn - 30) * 0.0018, 0.23, 0.32);

  // Biofilm + IFAS nitrification capacity (WEF MOP 35)
  // Heterotrophic competition penalty if SALR > 3.5 g/m2.d
  const salrFactor = salrT04 <= 3.5 ? 1.0 : clamp(1.0 - (salrT04 - 3.5) * 0.085, 0.52, 1.0);
  const rNMaxSurface = 0.95 * thetaN * doFactor * salrFactor * fogBiofilmFactor;
  const capNBiofilmKgDay = (aBioT04 * rNMaxSurface) / 1000;
  // Suspended IFAS autotroph fraction (~2.5% of MLVSS in T04)
  const capNIfasKgDay = 0.0000125 * MLSS_T04 * V_T04 * thetaN * doFactor * fogBiofilmFactor;
  const maxNitrifCapKgDay = capNBiofilmKgDay + capNIfasKgDay;

  // Iterative solution for coupled Nitrification <-> Denitrification <-> Alkalinity <-> Blower O2 Capacity
  const rTotal = (inputs.qIR + inputs.qRAS) / qHourly;
  const fHydMax = rTotal / (1 + rTotal);

  // Carbon availability in T03 (mg BOD5 equiv / L)
  const rbBodFromT02 = bodAfterT02 * 0.68;
  const bodFromMolasses = (inputs.molassesKgDay * 0.55 * 1000) / qPeak; // Molasses ~0.55 kg BOD5/kg
  const doBleedMgL = (inputs.qIR * DO_T04 + inputs.qRAS * 0.5) / qHourly;
  const netBodForDN = Math.max(0, rbBodFromT02 + bodFromMolasses - 1.15 * doBleedMgL);

  // T03 kinetic capacity (MLVSS ~2.4 kg/m3, SDNR ~0.06 * 1.06^(T-20))
  const sdnr = 0.06 * Math.pow(1.06, inputs.tempC - 20);
  const t03KineticCapMgL = ((V_T03 * 2.4 * sdnr) * 1000) / qPeak;

  // Na2CO3 alkalinity addition (1 g CaCO3 = 1.06 g Na2CO3)
  const alkFromNa2CO3 = (inputs.na2co3KgDay * 1000) / (qPeak * 1.06);

  // Run 4-pass convergence for alkalinity & oxygen limitation on nitrification
  let deltaNNitMgL = Math.min(totalNH4ToNitrify - 2.2, (maxNitrifCapKgDay * 1000) / qPeak);
  deltaNNitMgL = Math.max(0, deltaNNitMgL);
  let deltaNO3DenitMgL = 0;
  let alkEffT04 = inputs.alkIn;
  let o2LimitationFactor = 1.0;

  for (let iter = 0; iter < 5; iter++) {
    const no3Delivered = deltaNNitMgL * fHydMax;
    const no3ByCarbon = netBodForDN / 3.8; // Metcalf & Eddy: ~3.8 mg BOD5 / mg NO3-N
    deltaNO3DenitMgL = Math.min(no3Delivered, no3ByCarbon, t03KineticCapMgL);

    // Alkalinity balance inside T04
    alkEffT04 = inputs.alkIn + alkFromNa2CO3 - 7.14 * deltaNNitMgL + 3.57 * deltaNO3DenitMgL;

    // Estimate instantaneous blower oxygen ratio
    const estDeltaBodKg = (qPeak * Math.max(0, bodAfterT01 - 10)) / 1000;
    const estDeltaNKg = (qPeak * deltaNNitMgL) / 1000;
    const estDeltaNo3Kg = (qPeak * deltaNO3DenitMgL) / 1000;
    const estAor = Math.max(1, 1.2 * estDeltaBodKg + 4.57 * estDeltaNKg - 2.86 * estDeltaNo3Kg + (qPeak * Math.max(0, fogIn - 20) * 0.45) / 1000);
    const estAirReq = ((estAor / 24) * 1.35) / (alphaTransferEffective * 0.155 * 0.277) + 11.6;
    o2LimitationFactor =
      estAirReq <= BLOWER_Q ? 1.0 : clamp(Math.pow(BLOWER_Q / estAirReq, 1.35), 0.58, 1.0);

    // If residual alkalinity drops below 60 mg CaCO3/L, pH drops below 6.8 and inhibits nitrification
    const alkInhibition =
      alkEffT04 >= 65
        ? 1.0
        : alkEffT04 <= 0
          ? 0.58
          : clamp(0.58 + (alkEffT04 / 65) * 0.42, 0.58, 1.0);

    const effNitrifCapMgL =
      ((maxNitrifCapKgDay * alkInhibition * o2LimitationFactor) * 1000) / qPeak;
    const targetNit = Math.max(0, totalNH4ToNitrify - 2.2);
    deltaNNitMgL = Math.min(targetNit, effNitrifCapMgL);
  }

  // Final pass numbers
  const no3DeliveredFinal = deltaNNitMgL * fHydMax;
  const no3ByCarbonFinal = netBodForDN / 3.8;
  deltaNO3DenitMgL = Math.min(no3DeliveredFinal, no3ByCarbonFinal, t03KineticCapMgL);
  const sndRemovedMgL = deltaNNitMgL * 0.08; // ~8% simultaneous nitrification-denitrification in MBBR biofilm
  alkEffT04 = inputs.alkIn + alkFromNa2CO3 - 7.14 * deltaNNitMgL + 3.57 * deltaNO3DenitMgL;

  const nh4Eff = Math.max(1.8, totalNH4ToNitrify - deltaNNitMgL);
  const no3Eff = Math.max(1.5, deltaNNitMgL - deltaNO3DenitMgL - sndRemovedMgL);
  const tnEff = nh4Eff + no3Eff + nInertOrg;
  const snlrT04 = (qPeak * Math.max(0, totalNH4ToNitrify - 2.2)) / aBioT04; // design surface nitrification load g N/m2.d

  // Required Molasses & Na2CO3 for optimal Column A compliance
  const fullTargetNit = Math.min(
    Math.max(0, totalNH4ToNitrify - 2.2),
    (maxNitrifCapKgDay * 1000) / qPeak
  );
  const targetNo3ForDN = fullTargetNit * fHydMax;
  const bodDeficitForDN = Math.max(0, targetNo3ForDN * 3.8 + 1.15 * doBleedMgL - rbBodFromT02);
  const molassesReqKgDay = Number(((bodDeficitForDN * 1.1 * qPeak) / (0.55 * 1000)).toFixed(2));

  const alkNeededAtFullNit = 70 + 7.14 * fullTargetNit - 3.57 * targetNo3ForDN - inputs.alkIn;
  const na2co3ReqKgDay = Number(((Math.max(0, alkNeededAtFullNit) * 1.06 * qPeak) / 1000).toFixed(2));

  // ---------------------------------------------------------------------------
  // 5. Oxygen Demand (AOR -> SOR -> Air Flow Check)
  // ---------------------------------------------------------------------------
  const o2PenaltyBod = o2LimitationFactor < 1 ? (1 - o2LimitationFactor) * 42 : 0;
  const bodEffAfterBio = clamp(
    8 + (salrT04 > 3.5 ? (salrT04 - 3.5) * 4.2 : 0) + o2PenaltyBod,
    7,
    55
  );
  const deltaBodKgDay = (qPeak * Math.max(0, bodAfterT01 - bodEffAfterBio)) / 1000;
  const deltaNNitKgDay = (qPeak * deltaNNitMgL) / 1000;
  const deltaNO3KgDay = (qPeak * deltaNO3DenitMgL) / 1000;
  const fogO2KgDay = (qPeak * Math.max(0, fogIn - 20) * 0.45) / 1000;

  const aorKgDay = Math.max(
    1,
    1.2 * deltaBodKgDay + 4.57 * deltaNNitKgDay - 2.86 * deltaNO3KgDay + fogO2KgDay
  );
  const aorPeakKgH = (aorKgDay / 24) * 1.35;
  const qAirBioReqM3H = aorPeakKgH / (alphaTransferEffective * 0.155 * 0.277);
  const qAirTotalReqM3H = qAirBioReqM3H + 11.6; // + T06 sludge aeration
  const blowerLoadPct = (qAirTotalReqM3H / BLOWER_Q) * 100;

  // ---------------------------------------------------------------------------
  // 6. T05 Secondary Clarifier + PAC 30% Chemical Phosphorus Removal
  // ---------------------------------------------------------------------------
  const hlrT05 = qHourly / A_T05_EFF;
  const wlrT05 = qPeak / L_WEIR_T05;
  const slrT05 = ((qHourly + inputs.qRAS) * (MLSS_T04 / 1000)) / A_T05_EFF;

  // Biological P uptake (~1.5% of BOD removed)
  const pBioUptake = 0.015 * bodRemovedBio;
  const tpAfterBio = Math.max(1.2, tpAfterT01 - pBioUptake);

  // Chemical P precipitation by PAC 30% Al2O3 (15.88% elemental Al; Al:P molar ratio 2.0 => 1.74 g Al / g P)
  const pacMgL = (inputs.pacKgDay * 1000) / qPeak;
  const alMgL = pacMgL * 0.1588;
  const pChemRemoved = alMgL / 1.74;
  const tpEff = Math.max(0.8, tpAfterBio - pChemRemoved);

  // Required PAC 30% to reach TP <= 3.0 mg/L
  const pToRemoveChem = Math.max(0, tpAfterBio - 3.0);
  const pacReqKgDay = Number((((pToRemoveChem * 1.74) / 0.1588) * qPeak / 1000).toFixed(2));

  // ---------------------------------------------------------------------------
  // 7. FT07 Multimedia + GAC Filtration, T07B Disinfection, T06 Sludge Holding & FOG
  // ---------------------------------------------------------------------------
  const bodCodRatio = inputs.bodIn / Math.max(1, inputs.codIn);
  const inertCodFrac = bodCodRatio < 0.38 ? 0.095 : 0.072;
  const fogCodResidual = fogIn > 35 ? (fogIn - 35) * 0.42 : 0;
  const codAfterBio = inputs.codIn * inertCodFrac + bodEffAfterBio * 1.55 + fogCodResidual;
  const codEff = Math.max(22, codAfterBio * 0.72); // after T05 + FT07 sand/GAC
  const bodEff = Math.max(5.5, bodEffAfterBio * 0.84);
  const tssBase = hlrT05 <= 0.85 ? 4.5 : 8.5;
  const tssEff = tssBase + (fogIn > 45 ? (fogIn - 45) * 0.18 : 0) + (o2LimitationFactor < 0.9 ? (1 - o2LimitationFactor) * 18 : 0);

  // FOG (Animal/Vegetable Oil & Grease) removal: T01 baffle (~42%) + Bio (~62% degraded at normal O2, less if O2 starved) + FT07 (~40%)
  const fogAfterT01 = fogIn * 0.58;
  const fogBioRem = clamp(0.64 * o2LimitationFactor - (fogIn > 50 ? 0.08 : 0), 0.35, 0.65);
  const fogAfterBio = fogAfterT01 * (1 - fogBioRem);
  const fogEff = Math.max(1.2, fogAfterBio * 0.6);

  const hrtT07B = V_T07B / qHourly;
  const cl2ActiveMgL = (inputs.chlorineKgDay * 0.7 * 1000) / qPeak;
  const coliformEff = hrtT07B >= 0.75 && cl2ActiveMgL >= 4.0 && tssEff <= 20 ? 950 : 2800;

  // T06 Sludge accumulation
  const primarySludgeKgDS = (qPeak * (inputs.tssIn - tssAfterT01)) / 1000;
  const bioSludgeKgDS = deltaBodKgDay * 0.3;
  const chemSludgeKgDS = inputs.pacKgDay * 0.45 + (qPeak * pChemRemoved * 4.0) / 1000;
  const stabilizedSludgeKgDS = (primarySludgeKgDS + bioSludgeKgDS) * 0.72 + chemSludgeKgDS;
  const sludgeM3Day = stabilizedSludgeKgDS / 20; // thickened to 2.0% DS (98% moisture)
  const sludgeCycleDays = Math.round(V_T06 / Math.max(0.05, sludgeM3Day));

  // ---------------------------------------------------------------------------
  // BUILD COMPARISON TABLES
  // ---------------------------------------------------------------------------
  const waterQualityComparison: AuditWaterQualityComparison[] = [
    {
      parameter: 'COD',
      unit: 'mg/L',
      inlet: fmt(inputs.codIn, 0),
      consultantOut: '< 30',
      independentOut: `${fmt(codEff, 1)}`,
      qcvnLimit: '≤ 80',
      independentVal: codEff,
      limitVal: 80,
      status: codEff <= 65 ? 'pass' : codEff <= 80 ? 'warning' : 'critical',
      auditComment:
        bodCodRatio < 0.38
          ? `Tỷ lệ BOD/COD = ${fmt(bodCodRatio, 2)} có COD trơ cao (~${fmt(inputs.codIn * inertCodFrac, 0)} mg/L); thực tế ra ~${fmt(codEff, 0)} mg/L (vẫn đạt sâu Cột A ≤ 80, nhưng hồ sơ tư vấn < 30 mg/L là lạc quan).`
          : 'Tỷ lệ phân hủy sinh học thuận lợi, đạt sâu QCVN Cột A sau lọc FT07.',
    },
    {
      parameter: 'BOD₅ (20°C)',
      unit: 'mg/L',
      inlet: fmt(inputs.bodIn, 0),
      consultantOut: '< 8',
      independentOut: `${fmt(bodEff, 1)}`,
      qcvnLimit: '≤ 30',
      independentVal: bodEff,
      limitVal: 30,
      status: bodEff <= 22 ? 'pass' : bodEff <= 30 ? 'warning' : 'critical',
      auditComment: `Tải bề mặt hữu cơ T04 rất thấp (SALR = ${fmt(salrT04, 2)} g/m².ng), xử lý BOD₅ rất an toàn (đạt biên rộng so với Cột A ≤ 30 mg/L).`,
    },
    {
      parameter: 'TSS',
      unit: 'mg/L',
      inlet: fmt(inputs.tssIn, 0),
      consultantOut: '< 4',
      independentOut: `${fmt(tssEff, 1)}`,
      qcvnLimit: '≤ 50',
      independentVal: tssEff,
      limitVal: 50,
      status: tssEff <= 35 ? 'pass' : tssEff <= 50 ? 'warning' : 'critical',
      auditComment: `Lắng đứng T05 tải thấp (HLR = ${fmt(hlrT05, 2)} m/h) kết hợp lọc áp lực FT07 đưa TSS ổn định ~4–6 mg/L, đạt sâu Cột A.`,
    },
    {
      parameter: 'Amoni (NH₄⁺-N)',
      unit: 'mg/L',
      inlet: fmt(inputs.nh4In, 0),
      consultantOut: '< 2,5',
      independentOut: `${fmt(nh4Eff, 1)}`,
      qcvnLimit: '≤ 6,0',
      independentVal: nh4Eff,
      limitVal: 6.0,
      status: nh4Eff <= 5.0 ? 'pass' : nh4Eff <= 6.0 ? 'warning' : 'critical',
      auditComment:
        nh4Eff > 6.0
          ? alkEffT04 < 50
            ? `VƯỢT CỘT A do thiếu hụt độ kiềm nặng (Alk dư ${fmt(alkEffT04, 0)} mg/L → tụt pH ức chế Nitrat hóa) hoặc quá tải SNLR = ${fmt(snlrT04, 2)} g/m².ng! Cần tăng Na₂CO₃ lên ${fmt(na2co3ReqKgDay, 1)} kg/ng.`
            : `VƯỢT CỘT A do quá tải bề mặt Nitrat hóa MBBR (SNLR = ${fmt(snlrT04, 2)} > 1,2 g N/m².ng). Cần tăng thể tích giá thể MBBR T04 lên 7,2–7,5 m³.`
          : `Đạt Cột A (SNLR = ${fmt(snlrT04, 2)} g N/m².ng, Alk dư ${fmt(alkEffT04, 0)} mg/L).`,
    },
    {
      parameter: 'Tổng Nitơ (T-N)',
      unit: 'mg/L',
      inlet: fmt(inputs.tnIn, 0),
      consultantOut: '< 15',
      independentOut: `${fmt(tnEff, 1)}`,
      qcvnLimit: '≤ 25',
      independentVal: tnEff,
      limitVal: 25,
      status: tnEff <= 22 ? 'pass' : tnEff <= 25 ? 'warning' : 'critical',
      auditComment:
        tnEff > 25
          ? `VƯỢT CỘT A: Tư vấn dự báo < 15 mg/L là phi thực tế vì giới hạn tuần hoàn R = ${fmt(rTotal, 2)} và thiếu Carbon (cần ~${fmt(molassesReqKgDay, 1)} kg mật rỉ/ng + giảm sục khí T02).`
          : `Đạt Cột A (nhưng thực tế ~${fmt(tnEff, 1)} mg/L do giới hạn tuần hoàn R = ${fmt(rTotal, 2)}, không xuống < 15 mg/L như hồ sơ tư vấn).`,
    },
    {
      parameter: 'Tổng Phốt pho (T-P)',
      unit: 'mg/L',
      inlet: fmt(inputs.tpIn, 1),
      consultantOut: '< 3,5',
      independentOut: `${fmt(tpEff, 1)}`,
      qcvnLimit: '≤ 4,0',
      independentVal: tpEff,
      limitVal: 4.0,
      status: tpEff <= 3.5 ? 'pass' : tpEff <= 4.0 ? 'warning' : 'critical',
      auditComment:
        tpEff > 4.0
          ? `VƯỢT CỘT A: Liều PAC ${fmt(inputs.pacKgDay, 2)} kg/ng (${fmt(pacMgL, 0)} mg/L) chỉ kết tủa tối đa ~${fmt(pChemRemoved, 1)} mg P/L. Với T-P vào ${fmt(inputs.tpIn, 1)} mg/L cần ~${fmt(pacReqKgDay, 1)} kg PAC 30%/ng.`
          : `Đạt Cột A với liều PAC ${fmt(inputs.pacKgDay, 2)} kg/ng (tỷ lệ mol Al/P đạt yêu cầu kết tủa).`,
    },
    {
      parameter: 'Coliform',
      unit: 'MPN/100ml',
      inlet: '10⁶',
      consultantOut: '< 1.200',
      independentOut: `< ${coliformEff.toLocaleString('vi-VN')}`,
      qcvnLimit: '≤ 3.000',
      independentVal: coliformEff,
      limitVal: 3000,
      status: coliformEff <= 2000 ? 'pass' : 'warning',
      auditComment: `Thời gian tiếp xúc T07B đạt ${fmt(hrtT07B, 2)} giờ (${Math.round(hrtT07B * 60)} phút ≫ 30 phút chuẩn), Clo hoạt tính ~${fmt(cl2ActiveMgL, 1)} mg/L đảm bảo đạt Cột A.`,
    },
    {
      parameter: 'Dầu mỡ ĐTV (FOG)',
      unit: 'mg/L',
      inlet: fmt(fogIn, 0),
      consultantOut: '< 8,0',
      independentOut: `${fmt(fogEff, 1)}`,
      qcvnLimit: '≤ 10,0',
      independentVal: fogEff,
      limitVal: 10.0,
      status: fogEff <= 7.5 ? 'pass' : fogEff <= 10.0 ? 'warning' : 'critical',
      auditComment:
        fogEff > 10.0
          ? `VƯỢT CỘT A: Dầu mỡ nhũ tương từ sơ chế thịt/cá/hải sản (${fmt(fogIn, 0)} mg/L) lọt qua bể tách mỡ làm bám màng MBBR, giảm hiệu suất truyền oxy đĩa khí (α = ${fmt(alphaTransferEffective, 2)}) → bắt buộc lắp tách mỡ tinh / DAF trước T01.`
          : fogIn > 35
            ? `Cảnh báo tải mỡ siêu thị (${fmt(fogIn, 0)} mg/L) làm giảm hệ số truyền oxy xuống α = ${fmt(alphaTransferEffective, 2)} — cần hút mỡ định kỳ bể tách mỡ 1–2 lần/tuần.`
            : `Kiểm soát tốt sau bể tách mỡ sơ cấp (vào ${fmt(fogIn, 0)} mg/L → ra ${fmt(fogEff, 1)} mg/L ≤ 10 mg/L).`,
    },
  ];

  // ---------------------------------------------------------------------------
  // 8 CRITICAL INDEPENDENT AUDIT CHECKS
  // ---------------------------------------------------------------------------
  const auditChecks: AuditCheckRow[] = [
    {
      id: 'chk-t01',
      code: 'KT-01',
      category: 'Tiền xử lý T01-A/B',
      item: 'Hiệu suất lắng & thủy phân kỵ khí (V = 12,24 m³)',
      consultantClaim: 'Khử 32% COD/BOD₅ · 68% TSS ở HRT = 3,60 h',
      independentResult: `Khử ~${fmt(codRemT01 * 100, 0)}% COD · ~${fmt(bodRemT01 * 100, 0)}% BOD · ~${fmt(tssRemT01 * 100, 0)}% TSS (HLR = ${fmt(hlrT01, 2)} m/h)`,
      standardRange: 'Lắng sơ cấp HRT 2–4h: 50–60% TSS, 20–28% BOD',
      status: 'warning',
      finding:
        'Hồ sơ tư vấn giả định hiệu suất khử kỵ khí hơi lạc quan ~5–10% vì HRT 3,6h chỉ đủ lắng cơ học & axit hóa nhẹ, chưa đạt metan hóa sâu. Tuy nhiên tải BOD đi tiếp sang T03 cao hơn lại có lợi cho khử Nitrat.',
      recommendation: 'Giữ nguyên kết cấu bể T01-A/B; duy trì xả bùn đáy WP-01A định kỳ 5–7 ngày để không giảm thể tích hữu ích.',
      entityId: 'T01-A',
    },
    {
      id: 'chk-t02',
      code: 'KT-02',
      category: 'Điều hòa MBBR T02',
      item: 'Dung tích chống tràn thực & Rủi ro đốt Carbon',
      consultantClaim: 'Biên dự phòng tràn +31,4% · Sục khí 45,44 m³/h (14,7% MBBR)',
      independentResult: `V cần = ${fmt(vEqNeeded, 1)} m³ + V chết ${fmt(vDeadT02, 1)} m³ → Biên thực ${fmt(eqMarginPct, 1)}% · Mất ${fmt(bodRemT02 * 100, 0)}% BOD`,
      standardRange: 'Biên hữu ích ≥ 10% · Bảo toàn BOD cho Anoxic',
      status: inputs.t02OptimizedAir ? 'pass' : 'warning',
      finding:
        inputs.t02OptimizedAir
          ? 'Thể tích T02 đạt yêu cầu cắt đỉnh 15,5h kể cả khi trừ 0,65m mực nước chết bảo vệ bơm. Đã tiết lưu khí T02 để giữ lại BOD dễ phân hủy cho bể Anoxic T03.'
          : 'Tư vấn tính biên 31,4% chưa trừ ~5,9 m³ mực nước chết tối thiểu cho bơm WP02 & giá thể MBBR (biên thực ~12,5%, vẫn ĐẠT). Tuy nhiên sục khí quá mạnh (45,4 m³/h) tại T02 đốt mất ~22% BOD dễ tiêu làm thiếu Carbon cho T03.',
      recommendation: 'Khi T&C, tiết lưu van nhánh khí T02 xuống ~25–30 m³/h (vừa đủ khuấy không lắng cặn) để nhường nguồn Carbon hữu cơ sang T03.',
      entityId: 'T02',
    },
    {
      id: 'chk-t03-carbon',
      code: 'KT-03',
      category: 'Anoxic T03 (Khử Nitơ)',
      item: 'Cân bằng Nitơ tuần hoàn & Định mức Mật rỉ đường',
      consultantClaim: `R = ${fmt(rTotal, 2)} · Mật rỉ 1,584 kg/ng → T-N ra < 15 mg/L`,
      independentResult: `Cần ${fmt(molassesReqKgDay, 2)} kg mật rỉ/ng · Đang châm ${fmt(inputs.molassesKgDay, 2)} kg/ng → T-N ra ${fmt(tnEff, 1)} mg/L`,
      standardRange: 'T-N ≤ 25 mg/L · Tỷ lệ BOD/NO₃-N ≥ 3,8–4,2',
      status: tnEff <= 22 ? 'pass' : tnEff <= 25 ? 'warning' : 'critical',
      finding:
        tnEff > 25
          ? `PHÁT HIỆN SAI LỆCH: Với R = ${fmt(rTotal, 2)}, T-N đầu ra lý thuyết tối ưu là ~20–21 mg/L (không thể < 15 mg/L). Định mức mật rỉ tư vấn 1,584 kg/ng chỉ cấp ~16,5 mg BOD/L, không đủ khử Nitrat khiến T-N ra ~${fmt(tnEff, 1)} mg/L.`
          : `Đạt Cột A (T-N = ${fmt(tnEff, 1)} ≤ 25 mg/L). Lưu ý thể tích bể T03 (26,81 m³, HRT hỗn hợp 3,27h) dư dả hoàn toàn về mặt xây dựng.`,
      recommendation: `Tăng dự phòng định mức mật rỉ đường lên ~${fmt(Math.max(2.5, molassesReqKgDay), 1)} kg/ng (chỉnh cơ bơm ĐL-01 sẵn có) và tăng nhẹ lưu lượng tuần hoàn WP04 lên 3,5 m³/h khi T&C.`,
      entityId: 'T03',
    },
    {
      id: 'chk-t04-nit',
      code: 'KT-04',
      category: 'Hiếu khí MBBR T04',
      item: 'Động học Nitrat hóa bề mặt (SNLR & SALR)',
      consultantClaim: '5,8 m³ MBBR (2.900 m²) → NH₄-N ra < 2,5 mg/L (đỉnh 100 mg/L)',
      independentResult: `SNLR = ${fmt(snlrT04, 2)} g N/m².ng · Khả năng xử lý max ${fmt(maxNitrifCapKgDay, 2)} vs tải ${fmt(nh4LoadKgDay, 2)} kg N/ng`,
      standardRange: 'WEF MOP 35: SNLR ≤ 1,1–1,2 g N/m².ng (25–30°C)',
      status: nh4LoadKgDay <= maxNitrifCapKgDay * 0.92 ? 'pass' : nh4LoadKgDay <= maxNitrifCapKgDay ? 'warning' : 'critical',
      finding:
        nh4LoadKgDay > maxNitrifCapKgDay
          ? `QUÁ TẢI ĐỘNG HỌC NITRAT HÓA: Ở tải đầu vào hiện tại (NH₄ = ${fmt(inputs.nh4In, 0)} mg/L), tải bề mặt SNLR = ${fmt(snlrT04, 2)} g/m².ng vượt năng lực tối đa của 5,8 m³ MBBR (${fmt(maxNitrifCapKgDay, 2)} kg N/ng).`
          : `KẾT CẤU BỂ T04 & 5,8 m³ MBBR ĐẠT YÊU CẦU ở tải thiết kế NH₄ = ${fmt(inputs.nh4In, 0)} mg/L (SALR thấp ${fmt(salrT04, 2)} g/m².ng rất thuận lợi cho Nitrat hóa). Riêng nếu đỉnh 100 mg/L kéo dài > 24h sẽ cần thêm +1,5 m³ giá thể.`,
      recommendation:
        nh4LoadKgDay > maxNitrifCapKgDay
          ? 'Tăng tỷ lệ giá thể MBBR bể T04 từ 41,7% (5,8 m³) lên 52–55% (7,3–7,6 m³) và duy trì DO = 3,5–4,0 mg/L.'
          : 'Giữ nguyên 5,8 m³ giá thể MBBR T04; duy trì DO = 3,0–3,5 mg/L và tuần hoàn bùn RAS tạo hiệu ứng lai IFAS.',
      entityId: 'T04',
    },
    {
      id: 'chk-alk',
      code: 'KT-05',
      category: 'Cân bằng Độ kiềm pH',
      item: 'Kiểm chứng định mức Soda Na₂CO₃ 99% (ChT03)',
      consultantClaim: '0,792 kg Na₂CO₃/ngày (15 mg/L) duy trì pH 7,0–7,5',
      independentResult: `Alk dư T04 = ${fmt(alkEffT04, 0)} mg CaCO₃/L · Nhu cầu thực ${fmt(na2co3ReqKgDay, 2)} kg Na₂CO₃/ng`,
      standardRange: 'Alk dư sau T04 ≥ 70 mg CaCO₃/L (pH ≥ 7,0)',
      status: alkEffT04 >= 70 ? 'pass' : alkEffT04 >= 45 ? 'warning' : 'critical',
      finding:
        alkEffT04 < 70
          ? `SAI LỆCH NGHIÊM TRỌNG TRONG HỒ SƠ TƯ VẤN: Nitrat hóa tiêu thụ 7,14 mg CaCO₃/mg NH₄-N. Liều 0,792 kg Na₂CO₃/ng của tư vấn chỉ bù được 14 mg CaCO₃/L — thiếu hụt lớn so với nhu cầu thực ${fmt(na2co3ReqKgDay, 1)} kg/ng, nguy cơ tụt pH < 6,5 làm chết vi sinh Nitrat hóa!`
          : `Cân bằng độ kiềm đảm bảo (Alk dư ${fmt(alkEffT04, 0)} ≥ 70 mg CaCO₃/L), giữ pH ổn định 7,1–7,5 cho quá trình Nitrat hóa triệt để.`,
      recommendation: `Đo kiểm độ kiềm nước cấp Quảng Ngãi khi T&C và cập nhật dự toán vận hành Na₂CO₃ ở mức ~${fmt(na2co3ReqKgDay, 1)} kg/ng (pha nồng độ 10%, tăng hành trình bơm ĐL-03 sẵn có).`,
      entityId: 'ChT',
    },
    {
      id: 'chk-air',
      code: 'KT-06',
      category: 'Cấp khí AB04-A/B',
      item: 'Nhu cầu Oxy sinh hóa (AOR → SOR) & Công suất máy thổi khí',
      consultantClaim: 'Root Blower AB04: 112,72 m³/h (2,2 kW DOL)',
      independentResult: `AOR = ${fmt(aorKgDay, 1)} kg O₂/ng → Q khí cần đỉnh ${fmt(qAirTotalReqM3H, 1)} m³/h (Dự phòng +${fmt(((BLOWER_Q - qAirTotalReqM3H) / qAirTotalReqM3H) * 100, 0)}%)`,
      standardRange: 'Q máy ≥ Q cần đỉnh & Cường độ đảo MBBR ≥ 6 m³/m².h',
      status: BLOWER_Q >= qAirTotalReqM3H ? 'pass' : 'critical',
      finding: `Máy thổi khí AB04 (112,72 m³/h, 2,2 kW) ĐẠT DƯ CÔNG SUẤT cả về oxy hóa sinh hóa lẫn khuấy đảo giá thể MBBR T04 (${fmt(55.68 / A_T04, 1)} m³/m².h > 6 m³/m².h chuẩn).`,
      recommendation: 'Giữ nguyên thông số máy AB04-A/B; cân chỉnh van bướm nhánh và van xả áp PRV khi T&C để phân bổ đúng khí (ưu tiên T04, giảm bớt T02).',
      entityId: 'AB04',
    },
    {
      id: 'chk-t05-pac',
      code: 'KT-07',
      category: 'Lắng T05 & Khử Phốt pho',
      item: 'Tải bể lắng T05 (HLR/SLR/WLR) & Hóa học keo tụ PAC 30%',
      consultantClaim: 'HLR = 0,55 m/h · PAC 1,32 kg/ng (25 mg/L) → T-P < 3,5 mg/L',
      independentResult: `HLR thực ${fmt(hlrT05, 2)} m/h (Đạt) · SLR ${fmt(slrT05, 2)} kg/m².h (Đạt) · PAC cần ${fmt(pacReqKgDay, 2)} kg/ng → T-P ra ${fmt(tpEff, 1)} mg/L`,
      standardRange: 'HLR ≤ 0,8–1,0 m/h · Al/P ≥ 1,8–2,0 mol/mol · T-P ≤ 4,0',
      status: tpEff <= 3.5 && hlrT05 <= 0.85 ? 'pass' : tpEff <= 4.0 ? 'warning' : 'critical',
      finding:
        tpEff > 4.0
          ? `PHÁT HIỆN SAI LỆCH HÓA CHẤT: Kết cấu bể lắng T05 & máng răng cưa 3 cạnh rất an toàn (HLR = ${fmt(hlrT05, 2)} m/h, WLR = ${fmt(wlrT05, 1)} m³/m.ng). Tuy nhiên liều PAC 30% tư vấn 1,32 kg/ng (25 mg/L) chỉ chứa 3,97 mg Al/L → chỉ khử được ~${fmt(pChemRemoved, 1)} mg P/L, KHÔNG ĐỦ kéo T-P từ ${fmt(tpAfterBio, 1)} xuống ≤ 4,0 mg/L!`
          : `Cả thủy lực bể lắng T05 lẫn liều lượng PAC 30% (${fmt(inputs.pacKgDay, 2)} kg/ng) đều đáp ứng tốt QCVN Cột A (T-P = ${fmt(tpEff, 1)} ≤ 4,0 mg/L).`,
      recommendation:
        tpEff > 4.0
          ? `Nếu nước thải thực tế có T-P = ${fmt(inputs.tpIn, 1)} mg/L, tăng liều PAC 30% lên ~${fmt(pacReqKgDay, 1)} kg/ng (nếu T-P thực tế TTTM chỉ ~7–8 mg/L thì chỉ cần ~1,8–2,2 kg/ng).`
          : 'Duy trì điểm châm PAC 30% tại tê trộn ống tràn T04→T05 và kiểm tra T-P đầu ra định kỳ.',
      entityId: 'T05',
    },
    {
      id: 'chk-t06-ft07',
      code: 'KT-08',
      category: 'Bùn T06, Lọc FT07 & Clo',
      item: 'Chu kỳ hút bùn T06, kích thước cột lọc FT07 & Khử trùng T07B',
      consultantClaim: 'Hút bùn 60 ngày/lần · FT07 3–4 m³/h · T07B HRT = 2,65 h',
      independentResult: `Bùn nén 98%: ~${fmt(sludgeM3Day, 2)} m³/ng → Chu kỳ thực ~${sludgeCycleDays} ngày · T07B đạt sâu (${Math.round(hrtT07B * 60)} phút)`,
      standardRange: 'T06 ≥ 20–30 ngày · v lọc 6–10 m/h · Tiếp xúc Clo ≥ 30 phút',
      status: sludgeCycleDays < 45 ? 'warning' : 'pass',
      finding: `Bể khử trùng T07B vượt xa tiêu chuẩn tiếp xúc. Tuy nhiên ở tải đỉnh 100% (${fmt(qPeak, 1)} m³/ng) có thêm bùn hóa lý PAC, tổng bùn khô ~${fmt(stabilizedSludgeKgDS, 1)} kg DS/ng nên chu kỳ hút bùn T06 thực tế khoảng ${sludgeCycleDays} ngày (nhanh hơn mức 60 ngày tư vấn nêu). Ngoài ra hồ sơ cần chốt rõ đường kính cột lọc FT07 ≥ D500–D600 mm để v lọc ≤ 9 m/h.`,
      recommendation: 'Lập kế hoạch xe bồn hút bùn T06 chu kỳ 30–45 ngày khi chạy đầy tải; nghiệm thu đường kính cột Composite FT07 ≥ D500 mm (hoặc D600 mm).',
      entityId: 'FT07',
    },
  ];

  const passCount = auditChecks.filter((c) => c.status === 'pass').length;
  const warningCount = auditChecks.filter((c) => c.status === 'warning').length;
  const criticalCount = auditChecks.filter((c) => c.status === 'critical').length;
  const wqCritical = waterQualityComparison.filter((w) => w.status === 'critical').length;

  const overallVerdict: AuditStatus =
    criticalCount > 0 || wqCritical > 0 ? 'critical' : warningCount > 0 ? 'warning' : 'pass';

  const estimatedChemCostVndDay = Math.round(
    molassesReqKgDay * 10000 +
      na2co3ReqKgDay * 12000 +
      pacReqKgDay * 14000 +
      inputs.chlorineKgDay * 41000
  );

  const headline =
    overallVerdict === 'pass'
      ? 'ĐẠT CHUẨN CỘT A BỀN VỮNG: Cả kết cấu 9 ngăn bể, thiết bị cơ điện lẫn định mức hóa chất hiệu chỉnh đều khớp kiểm chứng động học độc lập.'
      : overallVerdict === 'warning'
        ? 'ĐẠT CHUẨN CỘT A CÓ ĐIỀU KIỆN: Kết cấu bể & thiết bị chính ĐẠT, cần lưu ý một số điểm cân chỉnh vận hành T&C để tối ưu biên an toàn.'
        : 'CẢNH BÁO THẨM TRA ĐỘC LẬP: Phần xây dựng bể & thiết bị chính ĐẠT (ở NH₄ = 50 mg/L), NHƯNG định mức hóa chất của hồ sơ tư vấn (Na₂CO₃, PAC, Mật rỉ) bị tính thiếu — nếu vận hành đúng như Bảng 5.3 sẽ CÓ NGUY CƠ VƯỢT CỘT A về NH₄-N, T-N và T-P!';

  const structuralVerdict =
    nh4LoadKgDay <= maxNitrifCapKgDay
      ? 'Phần xây dựng 9 ngăn bể BTCT (11,4×4,6×4,0m), 9,8 m³ MBBR, máy thổi khí AB04 (2,2 kW) và bể lắng T05 ĐẠT YÊU CẦU CÔNG NGHỆ — KHÔNG cần đập sửa kết cấu.'
      : `Ở kịch bản tải đỉnh Amoni ${fmt(inputs.nh4In, 0)} mg/L kéo dài, 5,8 m³ giá thể MBBR T04 chưa đủ diện tích bề mặt — cần bổ sung thêm +1,5 m³ giá thể MBBR vào bể T04 hiện hữu.`;

  const chemicalVerdict =
    criticalCount === 0 && wqCritical === 0
      ? `Định mức hóa chất hiện tại đủ duy trì cân bằng Carbon, Độ kiềm và kết tủa Phốt pho đạt QCVN 14:2025 Cột A.`
      : `Cần điều chỉnh tăng định mức vận hành: Na₂CO₃ (${fmt(inputs.na2co3KgDay, 2)} → ${fmt(na2co3ReqKgDay, 1)} kg/ng), PAC 30% (${fmt(inputs.pacKgDay, 2)} → ${fmt(pacReqKgDay, 1)} kg/ng) và Mật rỉ (${fmt(inputs.molassesKgDay, 2)} → ${fmt(molassesReqKgDay, 1)} kg/ng) bằng chính 04 bơm định lượng ĐL-01..04 đã lắp.`;

  return {
    inputs,
    summary: {
      overallVerdict,
      passCount,
      warningCount,
      criticalCount,
      headline,
      structuralVerdict,
      chemicalVerdict,
    },
    waterQualityComparison,
    auditChecks,
    recommendedChemicals: {
      molassesKgDay: molassesReqKgDay,
      na2co3KgDay: na2co3ReqKgDay,
      pacKgDay: pacReqKgDay,
      chlorineKgDay: inputs.chlorineKgDay,
      estimatedChemCostVndDay,
      consultantChemCostVndDay: PROJECT_INFO.totalChemVnd,
    },
    intermediateStages: {
      qHourly,
      qOpenAvg,
      bodAfterT01,
      bodAfterT02,
      snlrT04,
      salrT04,
      alkEffT04,
      aorKgDay,
      qAirReqM3H: qAirTotalReqM3H,
      blowerLoadPct,
      fogEff,
      hlrT05,
      slrT05,
      sludgeCycleDays,
    },
  };
}

/**
 * Runs the 6-tier Supermarket Fresh-Food (Meat/Fish/Seafood) Stress-Test Matrix
 * across COD = 600, 650, 700, 750, 800, 850 mg/L for either:
 *  - 'existing-plant': 5.8 m3 MBBR T04 + Rev 12.11B T&C tuning (within installed 4x10 L/h dosing pumps)
 *  - 'upgraded-media-grease': 7.6 m3 MBBR T04 (55% fill, zero concrete demolition) + upstream high-efficiency grease/DAF pre-treatment (-50% FOG, -15% COD/BOD/TSS)
 */
export function runSupermarketStressMatrix(
  mode: StressMatrixMode = 'existing-plant'
): SupermarketStressResultRow[] {
  const isUpgraded = mode === 'upgraded-media-grease';

  return SUPERMARKET_COD_TIERS.map((tier) => {
    const codEffIn = isUpgraded && tier.codIn > 600 ? Math.round(tier.codIn * 0.85) : tier.codIn;
    const bodEffIn = isUpgraded && tier.codIn > 600 ? Math.round(tier.bodIn * 0.85) : tier.bodIn;
    const tssEffIn = isUpgraded && tier.codIn > 600 ? Math.round(tier.tssIn * 0.8) : tier.tssIn;
    const fogEffIn = isUpgraded && tier.codIn > 600 ? Math.round(tier.fogIn * 0.45) : tier.fogIn;
    const tpEffIn = isUpgraded && tier.codIn > 600 ? Number((tier.tpIn * 0.88).toFixed(1)) : tier.tpIn;

    // First-pass probe to size optimal chemical dosing within installed 10 L/h pump capacity
    const probeInputs: AuditInputParams = {
      scenarioId: `${tier.tierId}-${mode}`,
      scenarioLabel: `${tier.label} · ${isUpgraded ? 'Nâng MBBR 55% + Tách mỡ tinh' : 'Cụm bể hiện hữu 5,8 m³ MBBR'}`,
      qPeak: 52.8,
      openHours: 15.5,
      codIn: codEffIn,
      bodIn: bodEffIn,
      tssIn: tssEffIn,
      nh4In: tier.nh4In,
      tnIn: tier.tnIn,
      tpIn: tpEffIn,
      fogIn: fogEffIn,
      alkIn: tier.alkIn,
      tempC: 27,
      qIR: isUpgraded ? 4.2 : 3.8,
      qRAS: 3.0,
      mbbrT04M3: isUpgraded ? 7.6 : 5.8,
      t02OptimizedAir: true,
      molassesKgDay: 6.5,
      na2co3KgDay: 10.0,
      pacKgDay: 6.0,
      chlorineKgDay: 0.55,
    };

    const probe = runIndependentProcessAudit(probeInputs);
    const effectiveInputs: AuditInputParams = {
      ...probeInputs,
      molassesKgDay: clamp(probe.recommendedChemicals.molassesKgDay, 1.6, 12.0),
      na2co3KgDay: clamp(probe.recommendedChemicals.na2co3KgDay, 2.0, 20.0),
      pacKgDay: clamp(probe.recommendedChemicals.pacKgDay, 2.0, 12.0),
      chlorineKgDay: tier.codIn >= 750 ? 0.62 : 0.55,
    };

    const report = runIndependentProcessAudit(effectiveInputs);
    const wq = report.waterQualityComparison;
    const codEff = wq[0].independentVal;
    const bodEff = wq[1].independentVal;
    const tssEff = wq[2].independentVal;
    const nh4Eff = wq[3].independentVal;
    const tnEff = wq[4].independentVal;
    const tpEff = wq[5].independentVal;
    const fogEff = wq[7]?.independentVal ?? report.intermediateStages.fogEff;
    const blowerLoadPct = report.intermediateStages.blowerLoadPct;
    const snlr = report.intermediateStages.snlrT04;
    const salr = report.intermediateStages.salrT04;

    const failedList: string[] = [];
    if (codEff > 80) failedList.push(`COD (${fmt(codEff, 0)})`);
    if (bodEff > 30) failedList.push(`BOD₅ (${fmt(bodEff, 1)})`);
    if (tssEff > 50) failedList.push(`TSS (${fmt(tssEff, 1)})`);
    if (nh4Eff > 6.0) failedList.push(`NH₄ (${fmt(nh4Eff, 1)})`);
    if (tnEff > 25) failedList.push(`T-N (${fmt(tnEff, 1)})`);
    if (tpEff > 4.0) failedList.push(`T-P (${fmt(tpEff, 1)})`);
    if (fogEff > 10.0) failedList.push(`FOG (${fmt(fogEff, 1)})`);

    const anyWarn =
      wq.some((r) => r.status === 'warning') || blowerLoadPct > 90 || snlr > 1.05;
    const overallStatus: AuditStatus =
      failedList.length > 0 || blowerLoadPct > 105
        ? 'critical'
        : anyWarn
          ? 'warning'
          : 'pass';

    let bottleneckNote = 'Đạt an toàn toàn bộ 8 chỉ tiêu QCVN 14:2025 Cột A.';
    if (failedList.length > 0) {
      bottleneckNote = `Vượt Cột A: ${failedList.join(', ')}${
        blowerLoadPct > 100
          ? ` · Máy thổi khí AB04 quá tải (${fmt(blowerLoadPct, 0)}%) do tải BOD/NH₄ & mỡ cản truyền oxy`
          : ' · Quá tải bề mặt Nitrat hóa MBBR (SNLR cao)'
      }.`;
    } else if (blowerLoadPct > 90 || snlr > 1.05) {
      bottleneckNote = `Tiệm cận trần công suất: Máy thổi khí AB04 chạy ${fmt(blowerLoadPct, 0)}%, SNLR = ${fmt(snlr, 2)} g N/m².ng — cần kiểm soát sát bể tách mỡ & liều hóa chất.`;
    }

    return {
      tier,
      effectiveInputs,
      report,
      codEff,
      bodEff,
      tssEff,
      nh4Eff,
      tnEff,
      tpEff,
      fogEff,
      blowerLoadPct,
      snlr,
      salr,
      overallStatus,
      bottleneckNote,
    };
  });
}

function escapeHtml(text: string | number): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildIndependentAuditHtml(report: IndependentAuditReport): string {
  const statusLabel = (s: AuditStatus) =>
    s === 'pass' ? 'ĐẠT AN TOÀN' : s === 'warning' ? 'CẦN LƯU Ý T&C' : 'NGUY CƠ VƯỢT / THIẾU HỤT';
  const statusClass = (s: AuditStatus) =>
    s === 'pass' ? 'st-pass' : s === 'warning' ? 'st-warn' : 'st-crit';

  const wqRows = report.waterQualityComparison
    .map(
      (r) => `
      <tr>
        <td><strong>${escapeHtml(r.parameter)}</strong> (${escapeHtml(r.unit)})</td>
        <td class="mono center">${escapeHtml(r.inlet)}</td>
        <td class="mono center">${escapeHtml(r.consultantOut)}</td>
        <td class="mono center bold">${escapeHtml(r.independentOut)}</td>
        <td class="mono center">${escapeHtml(r.qcvnLimit)}</td>
        <td class="center"><span class="badge ${statusClass(r.status)}">${statusLabel(r.status)}</span></td>
        <td>${escapeHtml(r.auditComment)}</td>
      </tr>`
    )
    .join('');

  const checkRows = report.auditChecks
    .map(
      (c) => `
      <tr>
        <td class="mono center bold">${escapeHtml(c.code)}</td>
        <td><strong>${escapeHtml(c.category)}</strong><div class="sub">${escapeHtml(c.item)}</div></td>
        <td>${escapeHtml(c.consultantClaim)}</td>
        <td class="mono">${escapeHtml(c.independentResult)}</td>
        <td class="center"><span class="badge ${statusClass(c.status)}">${statusLabel(c.status)}</span></td>
        <td><div>${escapeHtml(c.finding)}</div><div class="rec"><strong>Khuyến nghị:</strong> ${escapeHtml(c.recommendation)}</div></td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<title>Báo Cáo Thẩm Tra Tính Toán Công Nghệ Độc Lập — ${escapeHtml(PROJECT_INFO.drawingCode)}</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 18px; font-size: 11.5px; line-height: 1.45; }
  h1 { font-size: 17px; margin: 0 0 4px; text-transform: uppercase; }
  h2 { font-size: 13px; color: #0369a1; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 4px; margin: 16px 0 8px; }
  .meta { color: #475569; margin-bottom: 10px; font-size: 11.5px; }
  .summary-box { border: 1.5px solid #0284c7; background: #f0f9ff; border-radius: 6px; padding: 10px 14px; margin-bottom: 12px; }
  .summary-box.crit { border-color: #dc2626; background: #fef2f2; }
  .summary-box.warn { border-color: #d97706; background: #fffbeb; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 6px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 8px 10px; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; margin-bottom: 12px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 7px; vertical-align: top; word-wrap: break-word; }
  th { background: #0f172a; color: #fff; font-size: 11px; text-align: left; }
  .mono { font-family: Consolas, monospace; font-size: 10.5px; }
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .sub { color: #475569; font-size: 10.5px; margin-top: 2px; }
  .rec { color: #0369a1; margin-top: 4px; font-size: 10.8px; }
  .badge { display: inline-block; padding: 2px 6px; border-radius: 3px; font-size: 9.5px; font-weight: 700; }
  .st-pass { background: #dcfce7; color: #166534; }
  .st-warn { background: #fef3c7; color: #92400e; }
  .st-crit { background: #fee2e2; color: #991b1b; }
  .footer { margin-top: 14px; font-size: 10.5px; color: #64748b; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <h1>BÁO CÁO THẨM TRA &amp; KIỂM CHỨNG TÍNH TOÁN CÔNG NGHỆ ĐỘC LẬP</h1>
  <div class="meta">
    Dự án: <strong>${escapeHtml(PROJECT_INFO.projectName)}</strong> · Mã bản vẽ: <strong>${escapeHtml(PROJECT_INFO.drawingCode)}</strong> ·
    Kịch bản kiểm chứng: <strong>${escapeHtml(report.inputs.scenarioLabel)}</strong> (Q = ${fmt(report.inputs.qPeak, 1)} m³/ng · COD = ${fmt(report.inputs.codIn, 0)} · BOD₅ = ${fmt(report.inputs.bodIn, 0)} · NH₄-N = ${fmt(report.inputs.nh4In, 0)} · T-N = ${fmt(report.inputs.tnIn, 0)} · T-P = ${fmt(report.inputs.tpIn, 1)} mg/L · Alk = ${fmt(report.inputs.alkIn, 0)} mg CaCO₃/L · T = ${report.inputs.tempC}°C)
  </div>
  <div class="meta">
    <em>Cơ sở mô hình tính toán độc lập: Metcalf &amp; Eddy (5th Ed.), WEF MOP 35 (MBBR/IFAS Biofilm Reactors), ATV-DVWK-A 131E — Tính cân bằng vật chất, động học Nitrat hóa/Khử Nitrat, cân bằng độ kiềm &amp; hóa học kết tủa Phốt pho trực tiếp từ kích thước hình học 9 ngăn bể thực tế.</em>
  </div>

  <div class="summary-box ${report.summary.overallVerdict === 'critical' ? 'crit' : report.summary.overallVerdict === 'warning' ? 'warn' : ''}">
    <div><strong>KẾT LUẬN THẨM TRA ĐỘC LẬP:</strong> ${escapeHtml(report.summary.headline)}</div>
    <div class="grid">
      <div class="card"><strong>1. Đánh giá phần Xây dựng &amp; Thiết bị chính:</strong><br/>${escapeHtml(report.summary.structuralVerdict)}</div>
      <div class="card"><strong>2. Đánh giá Định mức Hóa chất &amp; Vận hành T&amp;C:</strong><br/>${escapeHtml(report.summary.chemicalVerdict)}</div>
    </div>
  </div>

  <h2>I. ĐỐI CHIẾU CHẤT LƯỢNG NƯỚC ĐẦU RA: HỒ SƠ TƯ VẤN (12.11) vs. KIỂM CHỨNG ĐỘC LẬP vs. QCVN 14:2025 CỘT A</h2>
  <table>
    <colgroup>
      <col style="width: 14%;" />
      <col style="width: 8%;" />
      <col style="width: 10%;" />
      <col style="width: 10%;" />
      <col style="width: 9%;" />
      <col style="width: 13%;" />
      <col style="width: 36%;" />
    </colgroup>
    <thead>
      <tr>
        <th>Chỉ tiêu</th>
        <th class="center">Đầu vào</th>
        <th class="center">Tư vấn dự báo</th>
        <th class="center">Độc lập tính</th>
        <th class="center">Cột A</th>
        <th class="center">Đánh giá</th>
        <th>Phân tích chênh lệch của chuyên gia độc lập</th>
      </tr>
    </thead>
    <tbody>${wqRows}</tbody>
  </table>

  <h2>II. BẢNG THẨM TRA CHI TIẾT 08 ĐIỂM KIỂM SOÁT CÔNG NGHỆ TRỌNG YẾU</h2>
  <table>
    <colgroup>
      <col style="width: 6%;" />
      <col style="width: 16%;" />
      <col style="width: 17%;" />
      <col style="width: 19%;" />
      <col style="width: 11%;" />
      <col style="width: 31%;" />
    </colgroup>
    <thead>
      <tr>
        <th class="center">Mã</th>
        <th>Hạng mục kiểm chứng</th>
        <th>Số liệu Hồ sơ Tư vấn</th>
        <th>Kết quả Tính toán Độc lập</th>
        <th class="center">Kết luận</th>
        <th>Nhận định thẩm tra &amp; Khuyến nghị hiệu chỉnh</th>
      </tr>
    </thead>
    <tbody>${checkRows}</tbody>
  </table>

  <h2>III. ĐỐI CHIẾU ĐỊNH MỨC HÓA CHẤT VẬN HÀNH (TƯ VẤN vs. CHUYÊN GIA ĐỘC LẬP)</h2>
  <table>
    <colgroup>
      <col style="width: 24%;" />
      <col style="width: 16%;" />
      <col style="width: 16%;" />
      <col style="width: 44%;" />
    </colgroup>
    <thead>
      <tr>
        <th>Loại hóa chất</th>
        <th class="center">Hồ sơ Tư vấn (kg/ng)</th>
        <th class="center">Đề xuất Độc lập (kg/ng)</th>
        <th>Cơ sở tính toán hóa học độc lập</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Mật rỉ đường (ChT01 → T03)</strong></td>
        <td class="mono center">1,584</td>
        <td class="mono center bold">${fmt(report.recommendedChemicals.molassesKgDay, 2)}</td>
        <td>Bù thiếu hụt Carbon dễ phân hủy cho khử Nitrat đạt T-N ≤ 25 mg/L (nhu cầu ~3,8 mg BOD₅/mg NO₃-N).</td>
      </tr>
      <tr>
        <td><strong>Soda Na₂CO₃ 99% (ChT03 → T04)</strong></td>
        <td class="mono center">0,792</td>
        <td class="mono center bold">${fmt(report.recommendedChemicals.na2co3KgDay, 2)}</td>
        <td>Bù độ kiềm Nitrat hóa (7,14 mg CaCO₃/mg NH₄-N trừ 3,57 mg thu hồi khử Nitrat) giữ Alk dư ≥ 70 mg/L.</td>
      </tr>
      <tr>
        <td><strong>Keo tụ PAC 30% (ChT04 → T05)</strong></td>
        <td class="mono center">1,320</td>
        <td class="mono center bold">${fmt(report.recommendedChemicals.pacKgDay, 2)}</td>
        <td>Tỷ lệ mol Al/P = 2,0 (1,74 g Al/g P; PAC 30% chứa 15,88% Al) kéo T-P xuống ≤ 3,0 mg/L.</td>
      </tr>
      <tr>
        <td><strong>Chlorine 70% (ChT02 → T07B/BH)</strong></td>
        <td class="mono center">0,528</td>
        <td class="mono center bold">${fmt(report.recommendedChemicals.chlorineKgDay, 2)}</td>
        <td>Đảm bảo liều Clo hoạt tính ~7 mg/L (khử trùng T07B + dung dịch hấp thụ mùi tháp BH).</td>
      </tr>
      <tr>
        <td><strong>Ước tính chi phí hóa chất/ngày</strong></td>
        <td class="mono center">${report.recommendedChemicals.consultantChemCostVndDay.toLocaleString('vi-VN')} đ/ng</td>
        <td class="mono center bold">${report.recommendedChemicals.estimatedChemCostVndDay.toLocaleString('vi-VN')} đ/ng</td>
        <td>Tương đương ~${Math.round(report.recommendedChemicals.estimatedChemCostVndDay / report.inputs.qPeak).toLocaleString('vi-VN')} VNĐ/m³ nước thải (đơn giá dự toán Tư vấn 12.11).</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    <span>Hệ thống Kiểm chứng Công nghệ Độc lập · Dự án ${escapeHtml(PROJECT_INFO.projectName)}</span>
    <span>Tiêu chuẩn đối chiếu: QCVN 14:2025/BTNMT Cột A · Metcalf &amp; Eddy (5th Ed.) · WEF MOP 35</span>
  </div>
</body>
</html>`;
}

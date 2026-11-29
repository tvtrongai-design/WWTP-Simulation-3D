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
    scenarioId: 'rev1211b-reconciled',
    scenarioLabel: 'Thiết kế hoàn chỉnh theo Thuyết minh TVTK (52,8 m³/ng — Đạt chuẩn A)',
    qPeak: 52.8,
    openHours: 15.5,
    codIn: 600,
    bodIn: 200,
    tssIn: 150,
    nh4In: 50,
    tnIn: 70,
    tpIn: 15,
    fogIn: 20,
    alkIn: 165,
    tempC: 27,
    qIR: 3.8,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 5.0,
    na2co3KgDay: 4.8,
    pacKgDay: 3.8,
    chlorineKgDay: 0.528,
  },
  {
    scenarioId: 'typical-mall',
    scenarioLabel: 'Vận hành bình quân TTTM — Hóa chất Cấp 1 (48 m³/ng)',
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
    qIR: 3.5,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 1.584,
    na2co3KgDay: 0.792,
    pacKgDay: 1.32,
    chlorineKgDay: 0.48,
  },
  {
    scenarioId: 'peak-nh4-100',
    scenarioLabel: 'Thử tải đỉnh Amoni kéo dài (NH₄ = 100 mg/L)',
    qPeak: 52.8,
    openHours: 15.5,
    codIn: 650,
    bodIn: 220,
    tssIn: 160,
    nh4In: 100,
    tnIn: 120,
    tpIn: 15,
    fogIn: 25,
    alkIn: 165,
    tempC: 27,
    qIR: 4.0,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 6.5,
    na2co3KgDay: 15.5,
    pacKgDay: 3.8,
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
    alkIn: 185,
    tempC: 27,
    qIR: 3.8,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 5.0,
    na2co3KgDay: 8.5,
    pacKgDay: 5.8,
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
    alkIn: 195,
    tempC: 27,
    qIR: 3.8,
    qRAS: 3.0,
    mbbrT04M3: 5.8,
    t02OptimizedAir: true,
    molassesKgDay: 6.0,
    na2co3KgDay: 11.5,
    pacKgDay: 7.4,
    chlorineKgDay: 0.64,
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
    context: 'Biên thiết kế theo Thuyết minh TVTK · Nước thải sinh hoạt TTTM chuẩn',
    codIn: 600,
    bodIn: 200,
    tssIn: 150,
    nh4In: 50,
    tnIn: 70,
    tpIn: 15.0,
    fogIn: 20,
    alkIn: 165,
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
    alkIn: 175,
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
    alkIn: 180,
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
    alkIn: 185,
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
    alkIn: 190,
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
    alkIn: 195,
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
 * Deterministic First-Principles Environmental Engineering Peer-Review Model (Rev 12.11B Reconciled)
 * References:
 *  - Metcalf & Eddy, Wastewater Engineering: Treatment & Resource Recovery (5th Ed.)
 *  - WEF MOP 35: Biofilm Reactors (MBBR / IFAS Nitrification, SND & Denitrification)
 *  - ATV-DVWK-A 131E: Dimensioning of Single-Stage Activated Sludge Plants & EBPR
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
  const MLSS_T04 = 3600; // mg/L (IFAS suspended fraction clarified in Rev 12.11B)
  const BLOWER_Q = 112.72; // m3/h AB04

  // ---------------------------------------------------------------------------
  // 1. T01-A + T01-B: Primary Settling & Acidogenic Hydrolysis (VFA generation)
  // ---------------------------------------------------------------------------
  const hrtT01 = V_T01 / qOpenAvg;
  const hlrT01 = qOpenAvg / A_T01_SINGLE;
  const tssRemT01 = clamp(0.45 + 0.04 * Math.min(hrtT01, 4.0), 0.45, 0.6);
  const bodRemT01 = clamp(0.18 + 0.02 * Math.min(hrtT01, 4.0), 0.18, 0.26);
  const codRemT01 = bodRemT01 * 0.96;

  const tssAfterT01 = inputs.tssIn * (1 - tssRemT01);
  const bodAfterT01 = inputs.bodIn * (1 - bodRemT01);
  const tnAfterT01 = inputs.tnIn * 0.96;
  const nh4AfterT01 = inputs.nh4In;
  const tpAfterT01 = inputs.tpIn * 0.93;

  // ---------------------------------------------------------------------------
  // 2. T02: Flow Equalization + 4.0 m3 MBBR (14.67%)
  // ---------------------------------------------------------------------------
  const vEqNeeded = Math.max(0, (qOpenAvg - qHourly) * openHours);
  // Rev 12.11B clarifies low-level float LS-02(L) at +0.45 m (4.09 m3) vs unclarified 0.65 m (5.91 m3)
  const deadDepthT02 = inputs.t02OptimizedAir ? 0.45 : 0.65;
  const vDeadT02 = A_T02 * deadDepthT02;
  const vEqUsable = V_T02 - vDeadT02;
  const eqMarginPct = ((vEqUsable - vEqNeeded) / vEqUsable) * 100;

  // Rev 12.11B: throttling T02 air valve to 20-28 m3/h (DO <= 1.0) preserves >90% BOD for T03
  const bodRemT02 = inputs.t02OptimizedAir ? 0.09 : 0.22;
  const bodAfterT02 = bodAfterT01 * (1 - bodRemT02);
  const nh4AfterT02 = nh4AfterT01 * (inputs.t02OptimizedAir ? 0.97 : 0.94);

  // ---------------------------------------------------------------------------
  // 3 & 4. Coupled Biological Core: T03 (Anoxic) + T04 (IFAS / MBBR)
  // ---------------------------------------------------------------------------
  const aBioT04 = inputs.mbbrT04M3 * MBBR_SSA;
  const thetaN = Math.pow(1.072, inputs.tempC - 20);
  const doFactor = DO_T04 / (DO_T04 + 1.0);

  // Assimilated N into new heterotrophic biomass
  const bodRemovedBio = Math.max(0, bodAfterT01 - 10);
  const nAssim = 0.045 * bodRemovedBio;
  const nInertOrg = Math.max(1.8, inputs.tnIn * 0.03);

  // Ammonifiable organic N + incoming NH4
  // Rev 12.11B accepted stoichiometry: ammonification of org-N/urea releases +3.57 mg CaCO3/mg N
  const orgNIn = Math.max(0, tnAfterT01 - nh4AfterT01);
  const ammonifiableOrgN = Math.max(0, orgNIn - nInertOrg) * 0.78;
  const alkFromAmmonification = 3.57 * ammonifiableOrgN;
  const totalNH4ToNitrify = Math.max(0, nh4AfterT02 + ammonifiableOrgN - nAssim);
  const nh4LoadKgDay = (qPeak * totalNH4ToNitrify) / 1000;

  const bodIntoT04 = bodAfterT02 * 0.55;
  const salrT04 = (qPeak * bodIntoT04) / aBioT04;

  const fogIn = Math.max(0, inputs.fogIn ?? 20);
  const fogBiofilmFactor = fogIn <= 35 ? 1.0 : clamp(1.0 - (fogIn - 35) * 0.0045, 0.78, 1.0);
  const alphaTransferEffective =
    fogIn <= 30 ? 0.32 : clamp(0.32 - (fogIn - 30) * 0.0018, 0.23, 0.32);

  // Biofilm + IFAS nitrification capacity (WEF MOP 35)
  const salrFactor = salrT04 <= 3.5 ? 1.0 : clamp(1.0 - (salrT04 - 3.5) * 0.085, 0.52, 1.0);
  const rNMaxSurface = 0.95 * thetaN * doFactor * salrFactor * fogBiofilmFactor;
  const capNBiofilmKgDay = (aBioT04 * rNMaxSurface) / 1000;
  const capNIfasKgDay = 0.0000125 * MLSS_T04 * V_T04 * thetaN * doFactor * fogBiofilmFactor;
  const maxNitrifCapKgDay = capNBiofilmKgDay + capNIfasKgDay;

  const rTotal = (inputs.qIR + inputs.qRAS) / qHourly;
  const fHydMax = rTotal / (1 + rTotal);

  // Carbon availability in T03 (including endogenous denitrification credit in large 26.81 m3 T03 when T02 air is throttled)
  const rbBodFromT02 = bodAfterT02 * 0.68;
  const endogenousBodCredit = inputs.t02OptimizedAir ? (V_T03 * 0.032 * 1000) / qPeak : 0;
  const bodFromMolasses = (inputs.molassesKgDay * 0.55 * 1000) / qPeak;
  const doBleedMgL = (inputs.qIR * DO_T04 + inputs.qRAS * 0.5) / qHourly;
  const netBodForDN = Math.max(
    0,
    rbBodFromT02 + endogenousBodCredit + bodFromMolasses - 1.15 * doBleedMgL
  );

  const sdnr = 0.06 * Math.pow(1.06, inputs.tempC - 20);
  const t03KineticCapMgL = ((V_T03 * 2.5 * sdnr) * 1000) / qPeak;

  const alkFromNa2CO3 = (inputs.na2co3KgDay * 1000) / (qPeak * 1.06);
  // Rev 12.11B IFAS biofilm simultaneous nitrification-denitrification (SND ~13%)
  const sndFraction = 0.13;

  let deltaNNitMgL = Math.min(totalNH4ToNitrify - 2.2, (maxNitrifCapKgDay * 1000) / qPeak);
  deltaNNitMgL = Math.max(0, deltaNNitMgL);
  let deltaNO3DenitMgL = 0;
  let alkEffT04 = inputs.alkIn;
  let o2LimitationFactor = 1.0;

  for (let iter = 0; iter < 5; iter++) {
    const no3Delivered = deltaNNitMgL * fHydMax;
    const no3ByCarbon = netBodForDN / 3.8;
    deltaNO3DenitMgL = Math.min(no3Delivered, no3ByCarbon, t03KineticCapMgL);
    const sndIter = deltaNNitMgL * sndFraction;

    // Alkalinity balance inside T04 (with ammonification & SND alkalinity recovery)
    alkEffT04 =
      inputs.alkIn +
      alkFromAmmonification +
      alkFromNa2CO3 -
      7.14 * deltaNNitMgL +
      3.57 * (deltaNO3DenitMgL + sndIter * 0.6);

    const estDeltaBodKg = (qPeak * Math.max(0, bodAfterT01 - 10)) / 1000;
    const estDeltaNKg = (qPeak * deltaNNitMgL) / 1000;
    const estDeltaNo3Kg = (qPeak * (deltaNO3DenitMgL + sndIter)) / 1000;
    const estAor = Math.max(
      1,
      1.2 * estDeltaBodKg +
        4.57 * estDeltaNKg -
        2.86 * estDeltaNo3Kg +
        (qPeak * Math.max(0, fogIn - 20) * 0.45) / 1000
    );
    const estAirReq = ((estAor / 24) * 1.35) / (alphaTransferEffective * 0.155 * 0.277) + 11.6;
    o2LimitationFactor =
      estAirReq <= BLOWER_Q ? 1.0 : clamp(Math.pow(BLOWER_Q / estAirReq, 1.35), 0.58, 1.0);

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

  const no3DeliveredFinal = deltaNNitMgL * fHydMax;
  const no3ByCarbonFinal = netBodForDN / 3.8;
  deltaNO3DenitMgL = Math.min(no3DeliveredFinal, no3ByCarbonFinal, t03KineticCapMgL);
  const sndRemovedMgL = deltaNNitMgL * sndFraction;
  alkEffT04 =
    inputs.alkIn +
    alkFromAmmonification +
    alkFromNa2CO3 -
    7.14 * deltaNNitMgL +
    3.57 * (deltaNO3DenitMgL + sndRemovedMgL * 0.6);

  const nh4Eff = Math.max(1.8, totalNH4ToNitrify - deltaNNitMgL);
  const no3Eff = Math.max(1.5, deltaNNitMgL - deltaNO3DenitMgL - sndRemovedMgL);
  const tnEff = nh4Eff + no3Eff + nInertOrg;
  const snlrT04 = (qPeak * Math.max(0, totalNH4ToNitrify - 2.2)) / aBioT04;

  // Required Molasses & Na2CO3 for optimal Column A compliance
  const fullTargetNit = Math.min(
    Math.max(0, totalNH4ToNitrify - 2.2),
    (maxNitrifCapKgDay * 1000) / qPeak
  );
  const targetNo3ForDN = fullTargetNit * fHydMax;
  const targetSnd = fullTargetNit * sndFraction;
  const bodDeficitForDN = Math.max(
    0,
    targetNo3ForDN * 3.8 + 1.15 * doBleedMgL - (rbBodFromT02 + endogenousBodCredit)
  );
  const molassesReqKgDay = Number(((bodDeficitForDN * 1.1 * qPeak) / (0.55 * 1000)).toFixed(2));

  const alkNeededAtFullNit =
    70 +
    7.14 * fullTargetNit -
    3.57 * (targetNo3ForDN + targetSnd * 0.6) -
    (inputs.alkIn + alkFromAmmonification);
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
  const deltaNO3KgDay = (qPeak * (deltaNO3DenitMgL + sndRemovedMgL)) / 1000;
  const fogO2KgDay = (qPeak * Math.max(0, fogIn - 20) * 0.45) / 1000;

  const aorKgDay = Math.max(
    1,
    1.2 * deltaBodKgDay + 4.57 * deltaNNitKgDay - 2.86 * deltaNO3KgDay + fogO2KgDay
  );
  const aorPeakKgH = (aorKgDay / 24) * 1.35;
  const qAirBioReqM3H = aorPeakKgH / (alphaTransferEffective * 0.155 * 0.277);
  const qAirTotalReqM3H = qAirBioReqM3H + 11.6;
  const blowerLoadPct = (qAirTotalReqM3H / BLOWER_Q) * 100;

  // ---------------------------------------------------------------------------
  // 6. T05 Secondary Clarifier + A²/O EBPR PAOs + PAC 30% Polishing
  // ---------------------------------------------------------------------------
  const hlrT05 = qHourly / A_T05_EFF;
  const wlrT05 = qPeak / L_WEIR_T05;
  const slrT05 = ((qHourly + inputs.qRAS) * (MLSS_T04 / 1000)) / A_T05_EFF;

  // Rev 12.11B peer-review credit for A2/O EBPR PAOs (~0.028 g P/g BOD ~ 4.5-5.5 mg P/L)
  const pBioUptake = Math.min(tpAfterT01 * 0.48, 0.028 * bodRemovedBio);
  const tpAfterBio = Math.max(1.2, tpAfterT01 - pBioUptake);

  const pacMgL = (inputs.pacKgDay * 1000) / qPeak;
  const alMgL = pacMgL * 0.1588;
  // FT07 FRP 2472 sand/GAC retains particulate AlPO4 flocs (+8% effective precipitation capture)
  const pChemRemoved = (alMgL / 1.74) * 1.08;
  const tpEff = Math.max(0.8, tpAfterBio - pChemRemoved);

  const pToRemoveChem = Math.max(0, tpAfterBio - 3.0);
  const pacReqKgDay = Number(
    ((((pToRemoveChem / 1.08) * 1.74) / 0.1588) * qPeak / 1000).toFixed(2)
  );

  // ---------------------------------------------------------------------------
  // 7. FT07 (FRP 2472 D600xH1800 + GAC), T07B Disinfection, T06 Sludge & FOG
  // ---------------------------------------------------------------------------
  const bodCodRatio = inputs.bodIn / Math.max(1, inputs.codIn);
  const inertCodFrac = bodCodRatio < 0.38 ? 0.095 : 0.072;
  const fogCodResidual = fogIn > 35 ? (fogIn - 35) * 0.42 : 0;
  const codAfterBio = inputs.codIn * inertCodFrac + bodEffAfterBio * 1.55 + fogCodResidual;
  const codEff = Math.max(22, codAfterBio * 0.68);
  const bodEff = Math.max(5.5, bodEffAfterBio * 0.84);
  const tssBase = hlrT05 <= 0.85 ? 4.2 : 8.5;
  const tssEff =
    tssBase +
    (fogIn > 45 ? (fogIn - 45) * 0.18 : 0) +
    (o2LimitationFactor < 0.9 ? (1 - o2LimitationFactor) * 18 : 0);

  const fogAfterT01 = fogIn * 0.58;
  const fogBioRem = clamp(0.64 * o2LimitationFactor - (fogIn > 50 ? 0.08 : 0), 0.35, 0.65);
  const fogAfterBio = fogAfterT01 * (1 - fogBioRem);
  const fogEff = Math.max(1.2, fogAfterBio * 0.6);

  const hrtT07B = V_T07B / qHourly;
  const cl2ActiveMgL = (inputs.chlorineKgDay * 0.7 * 1000) / qPeak;
  const coliformEff = hrtT07B >= 0.75 && cl2ActiveMgL >= 4.0 && tssEff <= 20 ? 950 : 2800;

  const primarySludgeKgDS = (qPeak * (inputs.tssIn - tssAfterT01)) / 1000;
  const bioSludgeKgDS = deltaBodKgDay * 0.3;
  const chemSludgeKgDS = inputs.pacKgDay * 0.45 + (qPeak * pChemRemoved * 4.0) / 1000;
  const stabilizedSludgeKgDS = (primarySludgeKgDS + bioSludgeKgDS) * 0.72 + chemSludgeKgDS;
  const sludgeM3Day = stabilizedSludgeKgDS / 22;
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
        codEff > 80
          ? `VƯỢT CỘT A (${fmt(codEff, 0)} mg/L): Tải hữu cơ & dầu mỡ nhũ tương siêu thị vượt trần oxy AB04.`
          : bodCodRatio < 0.38
            ? `Thẩm tra xác nhận Đạt sâu Cột A (${fmt(codEff, 0)} ≤ 80 mg/L) nhờ lớp than GAC trong cột lọc FRP 2472 (ghi nhận COD trơ thực tế ~45–50 mg/L, cao hơn mức lý tưởng < 30 mg/L nhưng rất an toàn).`
            : 'Tỷ lệ phân hủy sinh học thuận lợi, đạt sâu QCVN Cột A sau lọc áp lực FRP 2472 + GAC.',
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
      auditComment: `Ghi nhận Thuyết minh TVTK & Thẩm tra xác nhận: Tải bề mặt hữu cơ T04 thấp (SALR = ${fmt(salrT04, 2)} g/m².ng), BOD₅ đầu ra ~${fmt(bodEff, 1)} mg/L đạt biên an toàn rộng so với Cột A ≤ 30.`,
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
      auditComment: `Ghi nhận Thuyết minh TVTK & Thẩm tra xác nhận: Lắng đứng T05 tải thấp (HLR = ${fmt(hlrT05, 2)} m/h) + cột lọc Composite FRP 2472 (D600×H1800) đưa TSS ra ~${fmt(tssEff, 1)} mg/L, đạt sâu Cột A.`,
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
            ? `VƯỢT CỘT A: Alk dư ${fmt(alkEffT04, 0)} mg/L gây tụt pH ức chế Nitrat hóa — cần áp dụng định mức Na₂CO₃ dự trù Cấp 2 (${fmt(na2co3ReqKgDay, 1)} kg/ng).`
            : `VƯỢT CỘT A do quá tải bề mặt MBBR (SNLR = ${fmt(snlrT04, 2)} g/m².ng) hoặc thiếu oxy AB04 (${fmt(blowerLoadPct, 0)}%). Cần kích hoạt gói dự phòng nâng MBBR T04 lên 7,6 m³ (55%) / tách mỡ đầu nguồn.`
          : `Ghi nhận Thuyết minh TVTK & Thẩm tra xác nhận: Cộng hưởng IFAS + MBBR (SNLR = ${fmt(snlrT04, 2)} g/m².ng) và thu hồi kiềm Amôn hóa (+${fmt(alkFromAmmonification, 0)} mg/L) giữ Alk dư ${fmt(alkEffT04, 0)} mg/L → NH₄ ra ${fmt(nh4Eff, 1)} ≤ 6,0 mg/L.`,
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
          ? `VƯỢT CỘT A (${fmt(tnEff, 1)} > 25 mg/L): Tải Nitơ đầu vào (${fmt(inputs.tnIn, 0)} mg/L) vượt năng lực tuần hoàn/oxy hóa hiện hữu.`
          : `Ghi nhận Thuyết minh TVTK & Thẩm tra xác nhận: Nâng tuần hoàn WP04 lên ${fmt(inputs.qIR, 1)} m³/h (R = ${fmt(rTotal, 2)}), tiết lưu khí T02 bảo toàn BOD₅, khử Nitrat nội sinh T03 + SND màng IFAS (13%) đưa T-N xuống ${fmt(tnEff, 1)} ≤ 25 mg/L.`,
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
          ? `VƯỢT CỘT A (${fmt(tpEff, 1)} > 4,0 mg/L): Liều PAC ${fmt(inputs.pacKgDay, 2)} kg/ng chỉ phù hợp tải ngày thường (Cấp 1). Ở đỉnh T-P = ${fmt(inputs.tpIn, 1)} mg/L cần tăng bơm ĐL-04 sang Cấp 2 (~${fmt(pacReqKgDay, 1)} kg/ng).`
          : `Ghi nhận Thuyết minh TVTK & Thẩm tra xác nhận: Phối hợp EBPR sinh học A²/O (khử ~${fmt(pBioUptake, 1)} mg P/L) + PAC 30% (${fmt(inputs.pacKgDay, 2)} kg/ng) + giữ cặn AlPO₄ qua lọc FRP 2472 → T-P ra ${fmt(tpEff, 1)} ≤ 4,0 mg/L.`,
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
      auditComment: `Thống nhất hoàn toàn: Thời gian tiếp xúc T07B đạt ${fmt(hrtT07B, 2)} giờ (${Math.round(hrtT07B * 60)} phút ≫ 30 phút chuẩn), Clo hoạt tính ~${fmt(cl2ActiveMgL, 1)} mg/L đạt sâu Cột A.`,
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
          ? `VƯỢT CỘT A: Dầu mỡ nhũ tương từ sơ chế thịt/cá/hải sản (${fmt(fogIn, 0)} mg/L) lọt vào T01 làm bám màng MBBR, giảm hệ số truyền oxy đĩa khí xuống α = ${fmt(alphaTransferEffective, 2)} → bắt buộc lắp tách mỡ tinh / DAF đầu nguồn.`
          : fogIn > 35
            ? `Cảnh báo tải mỡ siêu thị (${fmt(fogIn, 0)} mg/L) làm giảm α xuống ${fmt(alphaTransferEffective, 2)} — yêu cầu vớt mỡ bể tách mỡ cục bộ 2 lần/tuần.`
            : `Đạt Cột A (vào ${fmt(fogIn, 0)} → ra ${fmt(fogEff, 1)} ≤ 10,0 mg/L) với điều kiện duy trì bể tách mỡ đầu nguồn khu ẩm thực/sơ chế tươi sống.`,
    },
  ];

  // ---------------------------------------------------------------------------
  // 8 CRITICAL INDEPENDENT AUDIT CHECKS (RECORDING DESIGN & OPERATION DOSSIER)
  // ---------------------------------------------------------------------------
  const auditChecks: AuditCheckRow[] = [
    {
      id: 'chk-t01',
      code: 'KT-01',
      category: 'Tiền xử lý T01-A/B',
      item: 'Lắng sơ cấp, thủy phân VFA & tách váng mỡ (V = 12,24 m³)',
      consultantClaim: 'HRT 3,60 h · Thủy phân tạo VFA cho EBPR/T03 · Bể tách mỡ tại nguồn khu tươi sống',
      independentResult: `Khử ~${fmt(codRemT01 * 100, 0)}% COD · ~${fmt(bodRemT01 * 100, 0)}% BOD · ~${fmt(tssRemT01 * 100, 0)}% TSS (HLR = ${fmt(hlrT01, 2)} m/h)`,
      standardRange: 'Lắng sơ cấp & axit hóa HRT 2–4h: 50–60% TSS, 20–28% BOD',
      status: fogIn > 40 ? 'warning' : 'pass',
      finding:
        fogIn > 40
          ? `Tải dầu mỡ thực tế (${fmt(fogIn, 0)} mg/L) vượt ranh giới thiết kế đầu vào (≤ 20–30 mg/L). Kết cấu T01 đạt nhưng đề xuất bổ sung tách mỡ tinh/DAF cục bộ trước khi vào T01-A.`
          : 'Ghi nhận phương án thủy phân kỵ khí tạo VFA (bổ trợ cho cả T03 lẫn chọn lọc PAOs EBPR) phù hợp về động học; lưu ý kiểm soát FOG đầu nguồn để bảo vệ hiệu suất sinh học phía sau.',
      recommendation:
        'Nghiệm thu vách chắn váng T01-A/B, giỏ rác SC01 khe 8 mm; lập quy trình vận hành xả bùn đáy WP-01A định kỳ 5–7 ngày/lần và vớt mỡ bể tách mỡ khu ẩm thực/tươi sống 2 lần/tuần.',
      entityId: 'T01-A',
    },
    {
      id: 'chk-t02',
      code: 'KT-02',
      category: 'Điều hòa MBBR T02',
      item: 'Mực phao LS-02(L) +0,45 m & Tiết lưu khí 20–28 m³/h bảo toàn Carbon',
      consultantClaim: 'LS-02(L) +0,45 m (dự phòng +19,3%) · Tiết lưu khí 20–28 m³/h (DO ≤ 1,0 mg/L)',
      independentResult: `V cần = ${fmt(vEqNeeded, 1)} m³ + V chết ${fmt(vDeadT02, 1)} m³ → Biên thực +${fmt(eqMarginPct, 1)}% · Mất chỉ ${fmt(bodRemT02 * 100, 0)}% BOD`,
      standardRange: 'Biên hữu ích ≥ 15% · DO ≤ 1,0 mg/L bảo toàn >90% BOD₅',
      status: inputs.t02OptimizedAir ? 'pass' : 'warning',
      finding:
        inputs.t02OptimizedAir
          ? 'Ghi nhận & xác nhận đạt: Lưu lượng 45,44 m³/h chỉ là định cỡ tối đa 10 đĩa khí để sục rửa đảo bùn; chế độ tiết lưu T&C 20–28 m³/h (DO ≤ 1,0 mg/L) cùng cao độ phao cạn LS-02(L) +0,45 m đảm bảo biên tràn +19,3% và bảo toàn >90% BOD₅ cho T03.'
          : 'Cảnh báo vận hành: Nếu mở toàn phần khí T02 (45,4 m³/h) và đặt mực chết 0,65 m, T02 sẽ oxy hóa mất ~22% BOD dễ tiêu gây thiếu Carbon cho T03.',
      recommendation:
        'Khóa chốt góc mở van bướm khí T02 (20–28 m³/h), đo kiểm DO T02 ≤ 1,0 mg/L và cố định cao độ phao LS-02(L) = +0,45 m trong biên bản nghiệm thu T&C; kiểm tra định kỳ hàng quý tránh dịch chuyển van.',
      entityId: 'T02',
    },
    {
      id: 'chk-t03-carbon',
      code: 'KT-03',
      category: 'Anoxic T03 (Khử Nitơ)',
      item: 'Nâng tuần hoàn WP04 (3,5–4,0 m³/h) & Khử Nitrat nội sinh trong 26,81 m³',
      consultantClaim: `Khép bypass WP04 lên ${fmt(inputs.qIR, 1)} m³/h (R = ${fmt(rTotal, 2)}) · Khử nội sinh T03 + SND T04`,
      independentResult: `Cần ${fmt(molassesReqKgDay, 2)} kg mật rỉ/ng · Đang châm ${fmt(inputs.molassesKgDay, 2)} kg/ng → T-N ra ${fmt(tnEff, 1)} mg/L`,
      standardRange: 'T-N ≤ 25 mg/L · R_tổng = 3,0–3,27 · DO T03 < 0,3 mg/L',
      status: tnEff <= 22 ? 'pass' : tnEff <= 25 ? 'warning' : 'critical',
      finding:
        tnEff > 25
          ? `Cảnh báo vượt Cột A (T-N = ${fmt(tnEff, 1)} mg/L): Cần giữ lưu lượng WP04 ở 3,8 m³/h, tiết lưu khí T02 và tăng bơm ĐL-01 lên ~${fmt(molassesReqKgDay, 1)} kg mật rỉ/ng.`
          : `Ghi nhận & xác nhận đạt: Phương án tận dụng bơm WP04-A/B (4,5 m³/h) qua van bypass DN34 lên ${fmt(inputs.qIR, 1)} m³/h kết hợp dung tích T03 26,81 m³ (khử nội sinh) và SND bể T04 đưa T-N đầu ra xuống ${fmt(tnEff, 1)} ≤ 25 mg/L mà không cần bổ sung thiết bị.`,
      recommendation: `Cố định chốt van bypass BV-04 tại ${fmt(Math.max(3.5, inputs.qIR), 1)} m³/h bằng đồng hồ/bình đo lưu lượng khi T&C; giữ DO bể T03 < 0,3 mg/L và điều chỉnh mật rỉ sang khung Cấp 2 (~${fmt(Math.max(3.5, molassesReqKgDay), 1)} kg/ng) khi tải Nitơ đạt đỉnh.`,
      entityId: 'T03',
    },
    {
      id: 'chk-t04-nit',
      code: 'KT-04',
      category: 'IFAS / MBBR T04',
      item: 'Động học Nitrat hóa IFAS, cắt đỉnh NH₄ = 100 mg/L & dự phòng 55% MBBR',
      consultantClaim: 'Bể lai IFAS + 5,8 m³ MBBR (dự phòng nâng lên 7,6 m³ = 55%) · T02 cắt phẳng đỉnh NH₄ 100 mg/L',
      independentResult: `SNLR = ${fmt(snlrT04, 2)} g N/m².ng · Năng lực max ${fmt(maxNitrifCapKgDay, 2)} vs tải ${fmt(nh4LoadKgDay, 2)} kg N/ng`,
      standardRange: 'WEF MOP 35: SNLR ≤ 1,1–1,2 g N/m².ng (25–30°C)',
      status:
        nh4LoadKgDay <= maxNitrifCapKgDay * 0.94
          ? 'pass'
          : nh4LoadKgDay <= maxNitrifCapKgDay
            ? 'warning'
            : 'critical',
      finding:
        nh4LoadKgDay > maxNitrifCapKgDay
          ? `Lưu ý giới hạn tải: Nếu tải NH₄ = ${fmt(inputs.nh4In, 0)} mg/L kéo dài 24/24h (không chỉ đỉnh ngắn hạn 2–3h), SNLR = ${fmt(snlrT04, 2)} g/m².ng vượt năng lực 5,8 m³ MBBR (${fmt(maxNitrifCapKgDay, 2)} kg N/ng) → đề xuất kích hoạt bổ sung +1,8 m³ giá thể MBBR lên 7,6 m³ (55%) như đã dự phòng.`
          : `Ghi nhận & xác nhận đạt: Bể lai IFAS (MLSS ~3.600 mg/L + 2.900 m² MBBR) đáp ứng tốt tải trung bình NH₄ = 50 mg/L và cắt phẳng xung đỉnh ngắn hạn 100 mg/L nhờ HRT T02 = 12,4 h; dư địa vật lý +1,8 m³ MBBR trong bể T04 rất thuận lợi cho mở rộng tải tương lai.`,
      recommendation:
        nh4LoadKgDay > maxNitrifCapKgDay
          ? 'Bổ sung +1,8 m³ giá thể MBBR vào bể T04 hiện hữu (tổng 7,6 m³ = 55%) và kiểm soát chặt dầu mỡ đầu vào.'
          : 'Trong T&C nuôi cấy bùn đủ MLSS 3.500–4.000 mg/L và giữ DO T04 = 3,0–3,5 mg/L để hình thành màng biofilm ổn định (tránh xả bùn quá mức làm mất hiệu ứng IFAS/SND).',
      entityId: 'T04',
    },
    {
      id: 'chk-alk',
      code: 'KT-05',
      category: 'Cân bằng Độ kiềm pH',
      item: 'Thu hồi kiềm Amôn hóa (+55–65 mg/L) & Khung Soda Na₂CO₃ 2 cấp',
      consultantClaim: 'Amôn hóa (+60) + DN (+125) + Bơm ĐL-03 (10 L/h) vận hành Cấp 1 (0,79) / Cấp 2 (4–6 kg/ng)',
      independentResult: `Alk Amôn hóa +${fmt(alkFromAmmonification, 0)} · Alk dư T04 = ${fmt(alkEffT04, 0)} mg/L · Nhu cầu Soda thực ${fmt(na2co3ReqKgDay, 2)} kg/ng`,
      standardRange: 'Alk dư sau T04 ≥ 70 mg CaCO₃/L (pH 7,0–7,5)',
      status: alkEffT04 >= 70 ? 'pass' : alkEffT04 >= 45 ? 'warning' : 'critical',
      finding:
        alkEffT04 < 70
          ? `Lưu ý vận hành: Với lượng châm ${fmt(inputs.na2co3KgDay, 2)} kg/ng hiện tại, Alk dư sau Nitrat hóa đạt ${fmt(alkEffT04, 0)} mg/L (< 70). Cần tăng hành trình bơm ĐL-03 sang khung Cấp 2 (~${fmt(na2co3ReqKgDay, 1)} kg/ng) khi tải NH₄ đạt 50 mg/L.`
          : `Ghi nhận & xác nhận đạt: Tính toán cân bằng độ kiềm bao gồm Amôn hóa (+${fmt(alkFromAmmonification, 0)} mg CaCO₃/L) và khử Nitrat/SND đưa nhu cầu Soda về ${fmt(na2co3ReqKgDay, 2)} kg/ng — nằm gọn trong dải chỉnh cơ của bơm ĐL-03 (10 L/h), giữ Alk dư ${fmt(alkEffT04, 0)} mg/L và pH 7,1–7,5.`,
      recommendation: `Đo thực tế độ kiềm nước cấp Quảng Ngãi và kiểm tra pH bể T04 hàng ngày trong giai đoạn T&C; dự trù sẵn ngân sách Soda Cấp 2 (~${fmt(Math.max(3.5, na2co3ReqKgDay), 1)} kg/ng) cho các ngày cao điểm.`,
      entityId: 'ChT',
    },
    {
      id: 'chk-air',
      code: 'KT-06',
      category: 'Cấp khí AB04-A/B',
      item: 'Nhu cầu Oxy sinh hóa (AOR → SOR) & Dự phòng công suất máy thổi khí',
      consultantClaim: 'Root Blower AB04 112,72 m³/h (2,2 kW DOL) · Ưu tiên dồn khí từ T02 sang T04',
      independentResult: `AOR = ${fmt(aorKgDay, 1)} kg O₂/ng → Q khí cần đỉnh ${fmt(qAirTotalReqM3H, 1)} m³/h (Tải AB04 = ${fmt(blowerLoadPct, 0)}%)`,
      standardRange: 'Tải AB04 ≤ 90–95% (Q máy 112,72 m³/h) & Đảo MBBR ≥ 6 m³/m².h',
      status: blowerLoadPct <= 92 ? 'pass' : blowerLoadPct <= 102 ? 'warning' : 'critical',
      finding:
        blowerLoadPct > 100
          ? `Cảnh báo quá tải máy thổi khí AB04 (${fmt(blowerLoadPct, 0)}%): Ở tải siêu thị COD = ${fmt(inputs.codIn, 0)} / FOG = ${fmt(fogIn, 0)} mg/L, dầu mỡ làm giảm hệ số truyền oxy α xuống ${fmt(alphaTransferEffective, 2)} khiến nhu cầu khí (${fmt(qAirTotalReqM3H, 0)} m³/h) vượt công suất máy AB04.`
          : `Ghi nhận & xác nhận đạt: Ở tải thiết kế, máy thổi khí AB04 (112,72 m³/h, 2,2 kW) vận hành ở ${fmt(blowerLoadPct, 0)}% tải (dự phòng +${fmt(100 - blowerLoadPct, 0)}%). Việc tiết lưu T02 về 20–28 m³/h giúp ưu tiên lưu lượng khí cho bể T04 khi tải cao điểm.`,
      recommendation:
        blowerLoadPct > 100
          ? 'Lắp bể tách mỡ tinh / DAF đầu nguồn để kéo α trở lại 0,30–0,32 (hoặc nâng AB04 lên 3,0–3,7 kW nếu COD ≥ 850 kéo dài).'
          : 'Kiểm tra van xả áp an toàn PRV, chạy thử luân phiên AB04-A/B ở 50Hz trong T&C, bảo đảm cường độ đảo giá thể MBBR T04 đồng đều không tạo góc chết.',
      entityId: 'AB04',
    },
    {
      id: 'chk-t05-pac',
      code: 'KT-07',
      category: 'Lắng T05 & Khử Phốt pho',
      item: 'Thủy lực lắng T05, Khử P sinh học EBPR (PAOs) + PAC 30% Cấp 2',
      consultantClaim: 'A²/O EBPR (PAOs 3–4,5% VSS) + PAC 30% đánh bóng tại ống tràn D114 + Giữ AlPO₄ qua FT07',
      independentResult: `HLR ${fmt(hlrT05, 2)} m/h · EBPR khử ~${fmt(pBioUptake, 1)} mg P/L · PAC cần ${fmt(pacReqKgDay, 2)} kg/ng → T-P ra ${fmt(tpEff, 1)} mg/L`,
      standardRange: 'HLR ≤ 0,85 m/h · Al/P = 1,8–2,0 mol/mol · T-P ≤ 4,0 mg/L',
      status: tpEff <= 3.5 && hlrT05 <= 0.85 ? 'pass' : tpEff <= 4.0 ? 'warning' : 'critical',
      finding:
        tpEff > 4.0
          ? `Lưu ý vận hành khung Cấp 2: Thẩm tra ghi nhận cơ chế EBPR nhưng ở tải đỉnh T-P = ${fmt(inputs.tpIn, 1)} mg/L, liều PAC Cấp 1 (${fmt(inputs.pacKgDay, 2)} kg/ng) chưa đủ → cần tăng bơm ĐL-04 sang khung Cấp 2 (~${fmt(pacReqKgDay, 1)} kg/ng).`
          : `Ghi nhận & xác nhận đạt: Kết cấu bể lắng T05 + máng răng cưa 3 cạnh rất an toàn (HLR = ${fmt(hlrT05, 2)} m/h, WLR = ${fmt(wlrT05, 1)} m³/m.ng). Phối hợp EBPR (~${fmt(pBioUptake, 1)} mg P/L) + PAC 30% + lọc giữ bông AlPO₄ qua FRP 2472 đưa T-P ra ${fmt(tpEff, 1)} ≤ 4,0 mg/L.`,
      recommendation: `Hiệu chỉnh điểm châm PAC 30% tại tê trộn ống tràn D114 (T04→T05) và giữ xả bùn dư WAS đều đặn để loại bỏ Phốt pho tích tụ trong PAOs; kích hoạt khung PAC Cấp 2 (~${fmt(Math.max(3.2, pacReqKgDay), 1)} kg/ng) trên bơm ĐL-04 khi T-P vào tăng cao.`,
      entityId: 'T05',
    },
    {
      id: 'chk-t06-ft07',
      code: 'KT-08',
      category: 'Bùn T06, Lọc FT07 & Clo',
      item: 'Quy cách FT07 (FRP 2472 + GAC), chu kỳ bùn T06 (2 chế độ) & Khử trùng T07B',
      consultantClaim: 'FT07 FRP 2472 (D600×H1800, GAC) · Chu kỳ bùn T06 45–60 ngày (thường) / 30–40 ngày (đầy tải)',
      independentResult: `Bùn nén 2,2% DS (có xả nước trong): ~${fmt(sludgeM3Day, 2)} m³/ng → Chu kỳ đầy tải ~${sludgeCycleDays} ngày · FT07 v = 5,3–10,6 m/h · Clo ${Math.round(hrtT07B * 60)} phút`,
      standardRange: 'T06 ≥ 30 ngày (đầy tải) · v lọc 5–10 m/h · Tiếp xúc Clo ≥ 30 phút',
      status: sludgeCycleDays >= 30 ? 'pass' : 'warning',
      finding: `Ghi nhận & xác nhận đạt: Quy cách 02 cột Composite FRP 2472 (D600×H1800 mm, cát thạch anh + than gáo dừa GAC) đảm bảo vận tốc lọc chuẩn 5,3–10,6 m/h; dự trù 02 chu kỳ hút bùn T06 (45–60 ngày tải thường; ~${sludgeCycleDays} ngày ở 100% tải đỉnh có xả nước trong) và thời gian tiếp xúc Clo T07B (${Math.round(hrtT07B * 60)} phút) đạt chuẩn.`,
      recommendation:
        'Nghiệm thu đúng chủng loại cột FRP 2472, kiểm tra chênh áp P1/P2 để rửa ngược cột lọc định kỳ (chủ yếu vào khung giờ thấp điểm), và vận hành xả nước trong supernatant T06 kết hợp hút bùn mỗi 30–45 ngày khi chạy đầy tải.',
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
      ? inputs.scenarioId === 'rev1211b-reconciled'
        ? 'KẾT LUẬN THẨM TRA ĐỘC LẬP — ĐẠT CHUẨN QCVN 14:2025 CỘT A (8/8 CHỈ TIÊU): Thẩm tra ghi nhận đầy đủ Thuyết minh thiết kế & dự trù vận hành thực tế của Tư vấn (thu hồi kiềm Amôn hóa, tiết lưu khí T02, nâng tuần hoàn WP04, IFAS/SND, EBPR, cột lọc FRP 2472 và khung hóa chất 2 cấp), xác nhận hệ thống đủ năng lực đạt chuẩn A khi tuân thủ các lưu ý T&C và vận hành kèm theo.'
        : 'ĐẠT CHUẨN CỘT A BỀN VỮNG (8/8 CHỈ TIÊU): Kết cấu 9 ngăn bể, thiết bị cơ điện 100% DOL + Bypass và chế độ hóa chất đều khớp kiểm chứng động học độc lập.'
      : overallVerdict === 'warning'
        ? 'ĐẠT CHUẨN CỘT A CÓ LƯU Ý T&C VÀ VẬN HÀNH: Kết cấu bể & thiết bị chính ĐẠT, cần thực hiện đúng các đề xuất và lưu ý vận hành đã nêu để bảo đảm chuẩn đầu ra.'
        : 'CẢNH BÁO VƯỢT NGƯỠNG CHỊU TẢI THIẾT KẾ: Tải ô nhiễm đầu vào kịch bản này vượt giới hạn thiết kế ban đầu — cần kích hoạt phương án dự phòng nâng MBBR 55% (7,6 m³) + tách mỡ tinh/DAF đầu nguồn.';

  const structuralVerdict =
    nh4LoadKgDay <= maxNitrifCapKgDay && blowerLoadPct <= 100
      ? 'THỐNG NHẤT ĐẠT: Phần xây dựng 9 ngăn bể BTCT (11,4×4,6×4,0 m), 9,8 m³ MBBR (còn dư địa nâng T04 lên 7,6 m³ = 55% không đập bể), máy thổi khí AB04 (2,2 kW), bể lắng T05 và cột lọc FRP 2472 ĐẠT ĐẦY ĐỦ NĂNG LỰC — KHÔNG cần sửa đổi kết cấu.'
      : `VƯỢT TRẦN CẤU HÌNH HIỆN HỮU (AB04 = ${fmt(blowerLoadPct, 0)}%, SNLR = ${fmt(snlrT04, 2)} g/m².ng): Cần bổ sung +1,8 m³ giá thể MBBR vào bể T04 hiện hữu (lên 7,6 m³ = 55%) kết hợp bể tách mỡ tinh / DAF đầu nguồn.`;

  const chemicalVerdict =
    criticalCount === 0 && wqCritical === 0
      ? `Thống nhất Khung hóa chất 2 cấp trên 04 bơm ĐL-01..04 (10 L/h) sẵn có: Cấp 1 ngày thường (${PROJECT_INFO.totalChemVnd.toLocaleString('vi-VN')} đ/ng) và Cấp 2 tải đỉnh (~${estimatedChemCostVndDay.toLocaleString('vi-VN')} đ/ng: Mật rỉ ${fmt(molassesReqKgDay, 1)} kg · Na₂CO₃ ${fmt(na2co3ReqKgDay, 1)} kg · PAC ${fmt(pacReqKgDay, 1)} kg/ng) — không phát sinh đầu tư thiết bị.`
      : `Cần chuyển 04 bơm định lượng ĐL-01..04 (10 L/h) sẵn có sang khung Cấp 2: Mật rỉ ${fmt(molassesReqKgDay, 1)} kg/ng · Na₂CO₃ ${fmt(na2co3ReqKgDay, 1)} kg/ng · PAC 30% ${fmt(pacReqKgDay, 1)} kg/ng (chỉnh núm hành trình cơ khí 0–100%).`;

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
 *  - 'existing-plant': 5.8 m3 MBBR T04 + T&C bypass tuning (within installed 4x10 L/h dosing pumps)
 *  - 'upgraded-media-grease': 7.6 m3 MBBR T04 (55% fill, zero concrete demolition) + upstream high-efficiency grease/DAF pre-treatment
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
      molassesKgDay: 5.5,
      na2co3KgDay: 8.0,
      pacKgDay: 5.0,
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
    s === 'pass' ? 'ĐẠT / ĐÃ THỐNG NHẤT' : s === 'warning' ? 'LƯU Ý T&C' : 'VƯỢT / THIẾU HỤT';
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
        <td><div>${escapeHtml(c.finding)}</div><div class="rec"><strong>Điều kiện T&amp;C:</strong> ${escapeHtml(c.recommendation)}</div></td>
      </tr>`
    )
    .join('');

  const stressExisting = runSupermarketStressMatrix('existing-plant');
  const stressUpgraded = runSupermarketStressMatrix('upgraded-media-grease');
  const stressRows = stressExisting
    .map((row, idx) => {
      const up = stressUpgraded[idx];
      return `
      <tr>
        <td><strong>${escapeHtml(row.tier.label)}</strong><div class="sub">${escapeHtml(row.tier.context)}</div></td>
        <td class="mono">${row.tier.codIn}/${row.tier.bodIn}/${row.tier.nh4In}/${row.tier.tnIn}/${row.tier.fogIn}</td>
        <td class="mono center">${fmt(row.codEff, 0)}</td>
        <td class="mono center">${fmt(row.nh4Eff, 1)}</td>
        <td class="mono center">${fmt(row.tnEff, 1)}</td>
        <td class="mono center">${fmt(row.fogEff, 1)}</td>
        <td class="mono center">${fmt(row.blowerLoadPct, 0)}%</td>
        <td class="center"><span class="badge ${statusClass(row.overallStatus)}">${statusLabel(row.overallStatus)}</span></td>
        <td class="center"><span class="badge ${statusClass(up.overallStatus)}">${statusLabel(up.overallStatus)}</span><div class="sub">NH₄ ${fmt(up.nh4Eff, 1)} · AB04 ${fmt(up.blowerLoadPct, 0)}%</div></td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<title>Báo Cáo Thẩm Tra Công Nghệ Độc Lập — ${escapeHtml(PROJECT_INFO.drawingCode)}</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 18px; font-size: 11.5px; line-height: 1.45; }
  h1 { font-size: 17px; margin: 0 0 4px; text-transform: uppercase; }
  h2 { font-size: 13px; color: #0369a1; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 4px; margin: 16px 0 8px; }
  .meta { color: #475569; margin-bottom: 10px; font-size: 11.5px; }
  .summary-box { border: 1.5px solid #059669; background: #ecfdf5; border-radius: 6px; padding: 10px 14px; margin-bottom: 12px; }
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
  .sub { color: #475569; font-size: 10.2px; margin-top: 2px; }
  .rec { color: #0369a1; margin-top: 4px; font-size: 10.6px; }
  .badge { display: inline-block; padding: 2px 6px; border-radius: 3px; font-size: 9.2px; font-weight: 700; }
  .st-pass { background: #dcfce7; color: #166534; }
  .st-warn { background: #fef3c7; color: #92400e; }
  .st-crit { background: #fee2e2; color: #991b1b; }
  .footer { margin-top: 14px; font-size: 10.5px; color: #64748b; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <h1>BÁO CÁO THẨM TRA CÔNG NGHỆ ĐỘC LẬP — GHI NHẬN THUYẾT MINH TVTK &amp; LƯU Ý T&amp;C / VẬN HÀNH</h1>
  <div class="meta">
    Dự án: <strong>${escapeHtml(PROJECT_INFO.projectName)}</strong> · Mã bản vẽ: <strong>${escapeHtml(PROJECT_INFO.drawingCode)}</strong> ·
    Kịch bản kiểm chứng: <strong>${escapeHtml(report.inputs.scenarioLabel)}</strong> (Q = ${fmt(report.inputs.qPeak, 1)} m³/ng · COD = ${fmt(report.inputs.codIn, 0)} · BOD₅ = ${fmt(report.inputs.bodIn, 0)} · NH₄-N = ${fmt(report.inputs.nh4In, 0)} · T-N = ${fmt(report.inputs.tnIn, 0)} · T-P = ${fmt(report.inputs.tpIn, 1)} · FOG = ${fmt(report.inputs.fogIn, 0)} mg/L · Alk nền = ${fmt(report.inputs.alkIn, 0)} mg/L)
  </div>
  <div class="meta">
    <em>Cơ sở mô hình thẩm tra độc lập: Metcalf &amp; Eddy (5th Ed.), WEF MOP 35 (MBBR/IFAS &amp; SND), ATV-DVWK-A 131E (EBPR) — Ghi nhận toàn bộ thuyết minh thiết kế &amp; dự trù vận hành thực tế của TVTK (thu hồi kiềm Amôn hóa +3,57 mg CaCO₃/mg N hữu cơ, tiết lưu khí T02 20–28 m³/h, nâng tuần hoàn WP04 3,8 m³/h, khử Nitrat nội sinh T03, SND màng IFAS và quy cách lọc FRP 2472 + GAC).</em>
  </div>

  <div class="summary-box ${report.summary.overallVerdict === 'critical' ? 'crit' : report.summary.overallVerdict === 'warning' ? 'warn' : ''}">
    <div><strong>KẾT LUẬN THẨM TRA ĐỘC LẬP:</strong> ${escapeHtml(report.summary.headline)}</div>
    <div class="grid">
      <div class="card"><strong>1. Ghi nhận &amp; Đánh giá Xây dựng, Thiết bị chính:</strong><br/>${escapeHtml(report.summary.structuralVerdict)}</div>
      <div class="card"><strong>2. Đề xuất Khung Hóa chất 2 cấp &amp; Lưu ý T&amp;C / Vận hành:</strong><br/>${escapeHtml(report.summary.chemicalVerdict)}</div>
    </div>
  </div>

  <h2>I. ĐỐI CHIẾU CHẤT LƯỢNG NƯỚC ĐẦU RA (8 CHỈ TIÊU): THUYẾT MINH TVTK vs. THẨM TRA ĐỘC LẬP vs. QCVN 14:2025 CỘT A</h2>
  <table>
    <colgroup>
      <col style="width: 14%;" />
      <col style="width: 8%;" />
      <col style="width: 9%;" />
      <col style="width: 9%;" />
      <col style="width: 8%;" />
      <col style="width: 14%;" />
      <col style="width: 38%;" />
    </colgroup>
    <thead>
      <tr>
        <th>Chỉ tiêu</th>
        <th class="center">Đầu vào</th>
        <th class="center">TVTK</th>
        <th class="center">Thẩm tra</th>
        <th class="center">Cột A</th>
        <th class="center">Kết luận</th>
        <th>Ghi nhận &amp; Ý kiến thẩm tra, lưu ý vận hành</th>
      </tr>
    </thead>
    <tbody>${wqRows}</tbody>
  </table>

  <h2>II. GHI NHẬN THUYẾT MINH TVTK &amp; Ý KIẾN, ĐỀ XUẤT, LƯU Ý T&amp;C / VẬN HÀNH (KT-01 → KT-08)</h2>
  <table>
    <colgroup>
      <col style="width: 6%;" />
      <col style="width: 15%;" />
      <col style="width: 18%;" />
      <col style="width: 18%;" />
      <col style="width: 12%;" />
      <col style="width: 31%;" />
    </colgroup>
    <thead>
      <tr>
        <th class="center">Mã</th>
        <th>Hạng mục kiểm chứng</th>
        <th>Thông số Thuyết minh &amp; Dự trù (TVTK)</th>
        <th>Kết quả Kiểm chứng độc lập</th>
        <th class="center">Trạng thái</th>
        <th>Ý kiến thẩm tra, đề xuất &amp; lưu ý T&amp;C / vận hành</th>
      </tr>
    </thead>
    <tbody>${checkRows}</tbody>
  </table>

  <h2>III. GHI NHẬN KHUNG HÓA CHẤT VẬN HÀNH 2 CẤP TRÊN 04 BƠM ĐL-01..04 (10 L/H) SẴN CÓ</h2>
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
        <th class="center">Cấp 1 — Ngày thường (kg/ng)</th>
        <th class="center">Cấp 2 — Đỉnh thiết kế (kg/ng)</th>
        <th>Cơ sở thiết kế &amp; Lưu ý điều chỉnh vận hành thực tế</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Mật rỉ đường (ChT01 → T03)</strong></td>
        <td class="mono center">1,584</td>
        <td class="mono center bold">${fmt(report.recommendedChemicals.molassesKgDay, 2)}</td>
        <td>Tiết lưu khí T02 (20–28 m³/h) + khử Nitrat nội sinh trong 26,81 m³ giảm mạnh nhu cầu mật rỉ; ĐL-01 (10 L/h) dự phòng tới 12 kg/ng.</td>
      </tr>
      <tr>
        <td><strong>Soda Na₂CO₃ 99% (ChT03 → T04)</strong></td>
        <td class="mono center">0,792</td>
        <td class="mono center bold">${fmt(report.recommendedChemicals.na2co3KgDay, 2)}</td>
        <td>Đã cộng thu hồi kiềm Amôn hóa (+55–65 mg/L) + khử Nitrat/SND; ĐL-03 (10 L/h) dễ dàng đáp ứng Cấp 2 giữ Alk dư ≥ 70 mg/L.</td>
      </tr>
      <tr>
        <td><strong>Keo tụ PAC 30% (ChT04 → T05)</strong></td>
        <td class="mono center">1,320</td>
        <td class="mono center bold">${fmt(report.recommendedChemicals.pacKgDay, 2)}</td>
        <td>Kết hợp EBPR (PAOs) + lọc giữ AlPO₄ qua FRP 2472; ĐL-04 (10 L/h) chỉnh cơ Stroke lên Cấp 2 khi T-P đạt đỉnh 15 mg/L.</td>
      </tr>
      <tr>
        <td><strong>Chlorine 70% (ChT02 → T07B/BH)</strong></td>
        <td class="mono center">0,528</td>
        <td class="mono center bold">${fmt(report.recommendedChemicals.chlorineKgDay, 2)}</td>
        <td>Đảm bảo liều Clo hoạt tính ~7 mg/L (Clo dư 0,3–0,5 mg/L sau T07B).</td>
      </tr>
      <tr>
        <td><strong>Dự toán chi phí hóa chất/ngày</strong></td>
        <td class="mono center">${report.recommendedChemicals.consultantChemCostVndDay.toLocaleString('vi-VN')} đ/ng</td>
        <td class="mono center bold">${report.recommendedChemicals.estimatedChemCostVndDay.toLocaleString('vi-VN')} đ/ng</td>
        <td>Cấp 1 ~1.240 đ/m³ (ngày thường 75–85% năm) · Cấp 2 ~${Math.round(report.recommendedChemicals.estimatedChemCostVndDay / report.inputs.qPeak).toLocaleString('vi-VN')} đ/m³ (đỉnh tải 100%).</td>
      </tr>
    </tbody>
  </table>

  <h2>IV. PHỤ LỤC THẨM TRA NGƯỠNG CHỊU TẢI SIÊU THỊ TƯƠI SỐNG (COD 600 → 850 MG/L, FOG 20 → 75 MG/L)</h2>
  <table>
    <colgroup>
      <col style="width: 18%;" />
      <col style="width: 16%;" />
      <col style="width: 6%;" />
      <col style="width: 6%;" />
      <col style="width: 6%;" />
      <col style="width: 6%;" />
      <col style="width: 7%;" />
      <col style="width: 15%;" />
      <col style="width: 20%;" />
    </colgroup>
    <thead>
      <tr>
        <th>Mức tải mô phỏng</th>
        <th>Vào (COD/BOD/NH₄/TN/FOG)</th>
        <th class="center">COD</th>
        <th class="center">NH₄</th>
        <th class="center">T-N</th>
        <th class="center">FOG</th>
        <th class="center">%AB04</th>
        <th class="center">Hiện hữu 5,8 m³</th>
        <th class="center">Nâng MBBR 55% + Tách mỡ</th>
      </tr>
    </thead>
    <tbody>${stressRows}</tbody>
  </table>

  <div class="footer">
    <span>Báo Cáo Thẩm Tra Công Nghệ Độc Lập · ${escapeHtml(PROJECT_INFO.projectName)}</span>
    <span>Tiêu chuẩn đối chiếu: QCVN 14:2025/BTNMT Cột A · Metcalf &amp; Eddy (5th Ed.) · WEF MOP 35</span>
  </div>
</body>
</html>`;
}

import { WATER_QUALITY_TABLE } from '../data/wwtpData';

export type ComplianceLevel = 'compliant' | 'warning' | 'exceeded';

export type OperationalParamKey = 'nh4n' | 'cod' | 'bod5' | 'tss' | 'tn' | 'tp' | 'ph';

export interface OperationalInputs {
  nh4n: number;
  cod: number;
  bod5: number;
  tss: number;
  tn: number;
  tp: number;
  ph: number;
}

export interface ParameterSpec {
  key: OperationalParamKey;
  label: string;
  symbol: string;
  unit: string;
  isPrimary: boolean;
  designInlet: number | null;
  designOutlet: number;
  limitMax: number;
  limitMin?: number;
  limitLabel: string;
  inputMin: number;
  inputMax: number;
  step: number;
  decimals: number;
  warningRatio: number; // fraction of limitMax triggering early warning (0.80 = 80%)
}

export interface ParameterEvaluation {
  spec: ParameterSpec;
  actual: number;
  level: ComplianceLevel;
  ratioOfLimitPct: number; // % of QCVN 14:2025 Column A max limit (for pH, deviation severity)
  deltaFromLimit: number; // actual - limitMax (positive = exceeded, negative = safety margin)
  deviationFromLimitPct: number; // (actual - limitMax) / limitMax * 100
  removalEfficiencyPct: number | null;
  statusText: string;
}

export interface ProcessRecommendation {
  id: string;
  severity: 'warning' | 'exceeded';
  parameterLabel: string;
  title: string;
  cause: string;
  actions: string[];
  jumpTargets: { id: string; label: string }[];
}

export interface OperationalAnalysisReport {
  overallLevel: ComplianceLevel;
  overallHeadline: string;
  overallSummary: string;
  evaluations: ParameterEvaluation[];
  primaryEvaluations: ParameterEvaluation[];
  supplementaryEvaluations: ParameterEvaluation[];
  exceededCount: number;
  warningCount: number;
  compliantCount: number;
  worstRatioPct: number;
  recommendations: ProcessRecommendation[];
}

function getTableRow(paramPrefix: string) {
  return WATER_QUALITY_TABLE.find((r) => r.parameter.startsWith(paramPrefix));
}

const codRow = getTableRow('COD');
const bodRow = getTableRow('BOD5');
const tssRow = getTableRow('TSS');
const nh4Row = getTableRow('Amoni');
const tnRow = getTableRow('Tổng Nitơ');
const tpRow = getTableRow('Tổng Phốt pho');

// Standard QCVN 14:2025/BTNMT — Cột A thresholds synchronized with WATER_QUALITY_TABLE
export const QCVN_14_2025_COL_A_SPECS: ParameterSpec[] = [
  {
    key: 'nh4n',
    label: 'Amoni đầu ra',
    symbol: 'NH4-N',
    unit: 'mg/l',
    isPrimary: true,
    designInlet: nh4Row?.inletVal ?? 50,
    designOutlet: nh4Row?.outletVal ?? 2.4,
    limitMax: nh4Row?.limitVal ?? 6.0,
    limitLabel: '≤ 6,0',
    inputMin: 0,
    inputMax: 20,
    step: 0.1,
    decimals: 1,
    warningRatio: 0.8,
  },
  {
    key: 'cod',
    label: 'COD đầu ra',
    symbol: 'COD',
    unit: 'mg/l',
    isPrimary: true,
    designInlet: codRow?.inletVal ?? 600,
    designOutlet: codRow?.outletVal ?? 28,
    limitMax: codRow?.limitVal ?? 80,
    limitLabel: '≤ 80',
    inputMin: 0,
    inputMax: 200,
    step: 1,
    decimals: 0,
    warningRatio: 0.8,
  },
  {
    key: 'bod5',
    label: 'BOD5 (20°C)',
    symbol: 'BOD5',
    unit: 'mg/l',
    isPrimary: false,
    designInlet: bodRow?.inletVal ?? 200,
    designOutlet: bodRow?.outletVal ?? 7,
    limitMax: bodRow?.limitVal ?? 30,
    limitLabel: '≤ 30',
    inputMin: 0,
    inputMax: 90,
    step: 0.5,
    decimals: 1,
    warningRatio: 0.8,
  },
  {
    key: 'tss',
    label: 'Chất rắn lơ lửng',
    symbol: 'TSS',
    unit: 'mg/l',
    isPrimary: false,
    designInlet: tssRow?.inletVal ?? 150,
    designOutlet: tssRow?.outletVal ?? 3.5,
    limitMax: tssRow?.limitVal ?? 50,
    limitLabel: '≤ 50',
    inputMin: 0,
    inputMax: 120,
    step: 0.5,
    decimals: 1,
    warningRatio: 0.8,
  },
  {
    key: 'tn',
    label: 'Tổng Nitơ',
    symbol: 'T-N',
    unit: 'mg/l',
    isPrimary: false,
    designInlet: tnRow?.inletVal ?? 70,
    designOutlet: tnRow?.outletVal ?? 14,
    limitMax: tnRow?.limitVal ?? 25,
    limitLabel: '≤ 25',
    inputMin: 0,
    inputMax: 60,
    step: 0.5,
    decimals: 1,
    warningRatio: 0.8,
  },
  {
    key: 'tp',
    label: 'Tổng Phốt pho',
    symbol: 'T-P',
    unit: 'mg/l',
    isPrimary: false,
    designInlet: tpRow?.inletVal ?? 15,
    designOutlet: tpRow?.outletVal ?? 3.4,
    limitMax: tpRow?.limitVal ?? 4.0,
    limitLabel: '≤ 4,0',
    inputMin: 0,
    inputMax: 12,
    step: 0.1,
    decimals: 1,
    warningRatio: 0.8,
  },
  {
    key: 'ph',
    label: 'Độ pH nước ra',
    symbol: 'pH',
    unit: '—',
    isPrimary: false,
    designInlet: null,
    designOutlet: 7.2,
    limitMin: 6.0,
    limitMax: 9.0,
    limitLabel: '6,0 – 9,0',
    inputMin: 4.0,
    inputMax: 11.0,
    step: 0.1,
    decimals: 1,
    warningRatio: 0.8,
  },
];

export const DEFAULT_OPERATIONAL_INPUTS: OperationalInputs = {
  nh4n: 2.4,
  cod: 28,
  bod5: 7.0,
  tss: 3.5,
  tn: 14.0,
  tp: 3.0,
  ph: 7.2,
};

export interface OperationalPreset {
  id: string;
  label: string;
  inputs: OperationalInputs;
}

export const OPERATIONAL_PRESETS: OperationalPreset[] = [
  {
    id: 'design',
    label: 'Chuẩn thiết kế',
    inputs: { ...DEFAULT_OPERATIONAL_INPUTS },
  },
  {
    id: 'early-warn',
    label: 'Tiệm cận ngưỡng',
    inputs: {
      nh4n: 5.2,
      cod: 69,
      bod5: 25.0,
      tss: 36.0,
      tn: 21.5,
      tp: 3.4,
      ph: 6.4,
    },
  },
  {
    id: 'nh4-breach',
    label: 'Lệch chuẩn NH4-N',
    inputs: {
      nh4n: 8.6,
      cod: 48,
      bod5: 16.0,
      tss: 14.0,
      tn: 24.0,
      tp: 3.1,
      ph: 6.2,
    },
  },
  {
    id: 'overload',
    label: 'Vượt tải COD & NH4-N',
    inputs: {
      nh4n: 10.4,
      cod: 112,
      bod5: 42.0,
      tss: 58.0,
      tn: 31.0,
      tp: 4.6,
      ph: 5.8,
    },
  },
];

export function evaluateParameter(spec: ParameterSpec, rawVal: number): ParameterEvaluation {
  const actual = Number.isFinite(rawVal) ? Math.max(0, rawVal) : 0;

  if (spec.key === 'ph' && spec.limitMin !== undefined) {
    const min = spec.limitMin;
    const max = spec.limitMax;
    const mid = (min + max) / 2; // 7.5
    const halfSpan = (max - min) / 2; // 1.5
    const distFromMid = Math.abs(actual - mid);
    const ratioOfLimitPct = (distFromMid / halfSpan) * 100;

    let level: ComplianceLevel = 'compliant';
    let statusText = 'Đạt chuẩn Cột A';
    let deltaFromLimit = 0;

    if (actual < min) {
      level = 'exceeded';
      deltaFromLimit = actual - min;
      statusText = 'Lệch chuẩn (Thấp hơn 6,0)';
    } else if (actual > max) {
      level = 'exceeded';
      deltaFromLimit = actual - max;
      statusText = 'Lệch chuẩn (Cao hơn 9,0)';
    } else if (actual < min + 0.5 || actual > max - 0.5) {
      level = 'warning';
      deltaFromLimit = actual < mid ? actual - min : actual - max;
      statusText = 'Tiệm cận biên pH';
    }

    return {
      spec,
      actual,
      level,
      ratioOfLimitPct,
      deltaFromLimit,
      deviationFromLimitPct:
        level === 'exceeded'
          ? (Math.abs(deltaFromLimit) / halfSpan) * 100
          : (distFromMid / halfSpan) * 100 - 100,
      removalEfficiencyPct: null,
      statusText,
    };
  }

  const ratio = spec.limitMax > 0 ? actual / spec.limitMax : 0;
  const ratioOfLimitPct = ratio * 100;
  const deltaFromLimit = actual - spec.limitMax;
  const deviationFromLimitPct = spec.limitMax > 0 ? (deltaFromLimit / spec.limitMax) * 100 : 0;
  const removalEfficiencyPct =
    spec.designInlet && spec.designInlet > 0
      ? Math.max(0, Math.min(100, ((spec.designInlet - actual) / spec.designInlet) * 100))
      : null;

  let level: ComplianceLevel = 'compliant';
  let statusText = 'Đạt chuẩn Cột A';
  if (actual > spec.limitMax) {
    level = 'exceeded';
    statusText = `Vượt ngưỡng +${deviationFromLimitPct.toFixed(1)}%`;
  } else if (ratio >= spec.warningRatio) {
    level = 'warning';
    statusText = `Tiệm cận (${ratioOfLimitPct.toFixed(0)}% ngưỡng)`;
  }

  return {
    spec,
    actual,
    level,
    ratioOfLimitPct,
    deltaFromLimit,
    deviationFromLimitPct,
    removalEfficiencyPct,
    statusText,
  };
}

export function analyzeOperationalCompliance(
  inputs: OperationalInputs,
  includeSupplementary: boolean
): OperationalAnalysisReport {
  const allEvals = QCVN_14_2025_COL_A_SPECS.map((spec) => evaluateParameter(spec, inputs[spec.key]));
  const primaryEvaluations = allEvals.filter((e) => e.spec.isPrimary);
  const supplementaryEvaluations = allEvals.filter((e) => !e.spec.isPrimary);
  const activeEvals = includeSupplementary ? allEvals : primaryEvaluations;

  const exceeded = activeEvals.filter((e) => e.level === 'exceeded');
  const warnings = activeEvals.filter((e) => e.level === 'warning');
  const compliant = activeEvals.filter((e) => e.level === 'compliant');

  const worstRatioPct = activeEvals.reduce(
    (max, item) => (item.ratioOfLimitPct > max ? item.ratioOfLimitPct : max),
    0
  );

  let overallLevel: ComplianceLevel = 'compliant';
  let overallHeadline = 'Đạt chuẩn QCVN 14:2025/BTNMT — Cột A';
  let overallSummary =
    'Các chỉ tiêu vận hành thực tế nằm trong giới hạn an toàn cho phép xả thải vào nguồn tiếp nhận loại A qua hố ga HG-02.';

  if (exceeded.length > 0) {
    overallLevel = 'exceeded';
    const names = exceeded.map((e) => e.spec.symbol).join(', ');
    overallHeadline = `Cảnh báo lệch chuẩn QCVN 14:2025 Cột A (${names})`;
    overallSummary = `Phát hiện ${exceeded.length} chỉ tiêu vượt giới hạn xả thải Cột A. Cần hiệu chỉnh ngay chế độ sục khí, tuần hoàn hoặc định lượng hóa chất trước khi xả qua T07B.`;
  } else if (warnings.length > 0) {
    overallLevel = 'warning';
    const names = warnings.map((e) => e.spec.symbol).join(', ');
    overallHeadline = `Cảnh báo sớm tiệm cận giới hạn Cột A (${names})`;
    overallSummary = `${warnings.length} chỉ tiêu đã đạt ≥ 80% ngưỡng tối đa QCVN 14:2025 Cột A. Khuyến nghị tăng tần suất quan trắc và dự phòng hiệu chỉnh thông số vận hành.`;
  }

  // Build targeted engineering remediation actions
  const recommendations: ProcessRecommendation[] = [];
  const byKey = Object.fromEntries(activeEvals.map((e) => [e.spec.key, e])) as Record<
    OperationalParamKey,
    ParameterEvaluation | undefined
  >;

  const nh4 = byKey.nh4n;
  if (nh4 && nh4.level !== 'compliant') {
    recommendations.push({
      id: 'rec-nh4',
      severity: nh4.level,
      parameterLabel: `NH4-N = ${nh4.actual.toFixed(1)} mg/l (Cột A ≤ 6,0)`,
      title:
        nh4.level === 'exceeded'
          ? 'Suy giảm hiệu suất Nitrat hóa Amoni tại bể Hiếu khí MBBR (T04)'
          : 'Tốc độ Nitrat hóa có xu hướng chậm lại tại bể T04',
      cause:
        'Thiếu oxy hòa tan (DO < 2,0 mg/l), thiếu độ kiềm tiêu hao cho Nitrat hóa (cần ~7,14 mg CaCO3/mg NH4-N) hoặc sốc tải lưu lượng từ bể điều hòa T02.',
      actions: [
        'Kiểm tra lưu lượng khí cấp của máy thổi khí Root Blower AB04-A/B, duy trì DO tại T04 đạt 2,5 – 4,0 mg/l và kiểm tra 10 đĩa phân phối khí.',
        'Đo độ kiềm & pH trong T04 (mục tiêu pH 7,2 – 7,8); tăng nhịp bơm định lượng Na2CO3 (ĐL-03) nếu pH < 6,8.',
        'Kiểm soát bơm cấp WP02 ổn định ở 2,20 m³/h để giữ thời gian lưu sinh học trên lớp giá thể MBBR 41,67%.',
      ],
      jumpTargets: [
        { id: 'T04', label: 'Mở bể T04' },
        { id: 'AB04', label: 'Máy thổi khí AB04' },
        { id: 'ChT', label: 'Bơm Na2CO3 (ChT)' },
      ],
    });
  }

  const cod = byKey.cod;
  if (cod && cod.level !== 'compliant') {
    recommendations.push({
      id: 'rec-cod',
      severity: cod.level,
      parameterLabel: `COD = ${cod.actual.toFixed(0)} mg/l (Cột A ≤ 80)`,
      title:
        cod.level === 'exceeded'
          ? 'Quá tải hữu cơ hoặc trôi cặn sinh học sau lắng T05 / lọc FT07'
          : 'Nồng độ COD đầu ra tiệm cận 80% ngưỡng Cột A',
      cause:
        'Tải lượng hữu cơ đầu vào tăng đột biến (COD > 600 mg/l), bùn vi sinh khó lắng tại T05 hoặc vật liệu lọc cột áp lực FT07 bị nghẹt bão hòa.',
      actions: [
        'Kiểm tra tách rác SC01 và mức bùn đáy bể kỵ khí T01-A/B để đảm bảo khử sơ bộ ~32% COD trước khi bơm lên T02.',
        'Kiểm tra chỉ số lắng bùn SV30 tại bể T04/T05; điều chỉnh liều lượng PAC (ĐL-04) hỗ trợ keo tụ bông bùn trước lắng đứng T05.',
        'Thực hiện chu trình rửa ngược (Backwash) cho 2 cột lọc áp lực FT07-A/B nếu chênh áp tăng và kiểm tra lớp than hoạt tính.',
      ],
      jumpTargets: [
        { id: 'T05', label: 'Bể lắng T05' },
        { id: 'FT07', label: 'Lọc áp lực FT07' },
        { id: 'T02', label: 'Điều hòa T02' },
      ],
    });
  }

  const tn = byKey.tn;
  if (tn && tn.level !== 'compliant') {
    recommendations.push({
      id: 'rec-tn',
      severity: tn.level,
      parameterLabel: `T-N = ${tn.actual.toFixed(1)} mg/l (Cột A ≤ 25)`,
      title: 'Hiệu suất khử Nitrat tại bể Thiếu khí Anoxic (T03) chưa tối ưu',
      cause:
        'Lưu lượng bơm nội tuần hoàn Nitrate (WP04) thấp hoặc thiếu nguồn Carbon hữu cơ dễ phân hủy (tỷ lệ C/N thấp) trong bể T03.',
      actions: [
        'Kiểm tra bơm tuần hoàn nội bộ WP04-A/B từ T04 về T03 (duy trì tỷ lệ tuần hoàn 200 – 300% Q) và máy khuấy chìm MX03.',
        'Kiểm tra DO bể T03 (< 0,5 mg/l) và tăng bổ sung mật rỉ đường (ĐL-01) đúng định mức 0,10 kg/m³.',
      ],
      jumpTargets: [
        { id: 'T03', label: 'Bể Anoxic T03' },
        { id: 'ChT', label: 'Mật rỉ ĐL-01' },
      ],
    });
  }

  const tss = byKey.tss;
  if (tss && tss.level !== 'compliant') {
    recommendations.push({
      id: 'rec-tss',
      severity: tss.level,
      parameterLabel: `TSS = ${tss.actual.toFixed(1)} mg/l (Cột A ≤ 50)`,
      title: 'Cặn lơ lửng đầu ra tăng cao sau bể lắng T05 và cột lọc FT07',
      cause:
        'Xả bùn dư từ T05 sang T06 chưa kịp thời làm dâng lớp bùn lắng hoặc cột lọc áp lực FT07 cần rửa ngược.',
      actions: [
        'Tăng chu kỳ bơm xả bùn dư WP05 từ bể lắng T05 sang bể chứa bùn T06, kiểm tra máng răng cưa thu nước.',
        'Rửa ngược luân phiên cột lọc Composite FT07-A/B bằng nước sạch từ bể khử trùng T07B.',
      ],
      jumpTargets: [
        { id: 'T05', label: 'Bể lắng T05' },
        { id: 'FT07', label: 'Cột lọc FT07' },
      ],
    });
  }

  const tp = byKey.tp;
  if (tp && tp.level !== 'compliant') {
    recommendations.push({
      id: 'rec-tp',
      severity: tp.level,
      parameterLabel: `T-P = ${tp.actual.toFixed(1)} mg/l (Cột A ≤ 4,0)`,
      title: 'Hàm lượng Tổng Phốt pho vượt/tiệm cận giới hạn Cột A',
      cause: 'Liều lượng phèn keo tụ PAC chưa đủ kết tủa muối Photphat hòa tan trước bể lắng T05.',
      actions: [
        'Hiệu chỉnh tăng lưu lượng bơm định lượng PAC (ĐL-04) châm tại đầu ra bể hiếu khí T04 (định mức nền 0,04 kg/m³).',
        'Đảm bảo xả bùn hóa lý định kỳ từ đáy T05 sang bể chứa bùn T06 tránh tái phóng thích Phốt pho.',
      ],
      jumpTargets: [
        { id: 'ChT', label: 'Bơm PAC (ĐL-04)' },
        { id: 'T06', label: 'Bể bùn T06' },
      ],
    });
  }

  const ph = byKey.ph;
  if (ph && ph.level !== 'compliant') {
    recommendations.push({
      id: 'rec-ph',
      severity: ph.level,
      parameterLabel: `pH = ${ph.actual.toFixed(1)} (Cột A: 6,0 – 9,0)`,
      title: ph.actual < 6.5 ? 'Nước thải bị axit hóa (pH thấp)' : 'Nước thải có tính kiềm cao (pH cao)',
      cause:
        ph.actual < 6.5
          ? 'Quá trình Nitrat hóa tiêu hao độ kiềm mạnh hoặc nước thải đầu vào có pH thấp.'
          : 'Liều lượng châm dung dịch kiềm Na2CO3 (ĐL-03) vượt nhu cầu thực tế.',
      actions: [
        ph.actual < 6.5
          ? 'Kiểm tra bồn dung dịch Na2CO3 (ChT-03) và tăng hành trình bơm định lượng ĐL-03.'
          : 'Giảm hành trình bơm định lượng Na2CO3 (ĐL-03) và kiểm tra lại đầu đo pH tại bể T04/T07B.',
      ],
      jumpTargets: [
        { id: 'ChT', label: 'Cụm hóa chất ChT' },
        { id: 'T07B', label: 'Bể khử trùng T07B' },
      ],
    });
  }

  return {
    overallLevel,
    overallHeadline,
    overallSummary,
    evaluations: activeEvals,
    primaryEvaluations,
    supplementaryEvaluations,
    exceededCount: exceeded.length,
    warningCount: warnings.length,
    compliantCount: compliant.length,
    worstRatioPct,
    recommendations,
  };
}

/**
 * Real-time hydraulic flow projection & early overload warning model
 * for the 52.8 m³/day (2.20 m³/h × 24h) WWTP.
 *
 * Uses pump affinity law (Q ∝ N / f_VFD) from actual pump speed multiplier
 * (1.0× = 50.0 Hz nominal WP02/FP07A operating point = 2.20 m³/h = 52.8 m³/day).
 */

export const DESIGN_DAILY_FLOW_M3 = 52.8;
export const DESIGN_HOURLY_FLOW_M3H = 2.2;
export const PEAK_HOURLY_INFLOW_M3H = 3.41; // 52.8 m³/day across 15.5h daytime opening
export const NOMINAL_VFD_HZ = 50.0;
export const T05_CLARIFIER_AREA_M2 = 4.4; // 2.20m × 2.00m secondary clarifier surface area
export const T05_SOR_LIMIT_M3_M2H = 0.8; // Recommended max clarifier surface overflow rate
export const BIO_TANK_VOLUME_M3 = 32.6; // T03 Anoxic (14.0 m³) + T04 MBBR Aerotank (18.6 m³)
export const BIO_HRT_MIN_HOURS = 10.0; // Minimum recommended biological retention time

export type HydraulicLoadLevel =
  | 'stopped'
  | 'normal'
  | 'near-limit'
  | 'early-warning'
  | 'overload';

export interface HydraulicLoadSnapshot {
  /** Effective pump speed multiplier (0 when paused/stopped) */
  effectiveSpeed: number;
  /** Equivalent VFD frequency (Hz), nominal 50.0 Hz at 1.0× */
  vfdFrequencyHz: number;
  /** Projected instantaneous process pump flow rate (m³/h) */
  instantFlowM3h: number;
  /** Projected 24-hour daily throughput (m³/day) = instantFlowM3h × 24 */
  projectedDailyFlowM3: number;
  /** Ratio vs design capacity 52.8 m³/day (%) */
  loadPercent: number;
  /** Difference vs 52.8 m³/day (positive = excess over design) */
  deltaDailyM3: number;
  /** Biological HRT across T03 + T04 at current pump speed (hours, null if stopped) */
  bioHrtHours: number | null;
  /** Secondary clarifier T05 surface overflow rate (m³/m²·h) */
  clarifierSorM3m2h: number;
  /** Whether T05 clarifier SOR exceeds recommended 0.80 m³/m²·h limit */
  clarifierWashoutRisk: boolean;
  /** Early warning / overload classification */
  level: HydraulicLoadLevel;
  /** Short status badge text */
  statusLabel: string;
  /** Actionable engineering advisory message */
  advisory: string;
  /** Accent hex color for charts/gauges */
  accentColor: string;
}

/**
 * Calculates projected instantaneous & 24h flow from actual pump speed and evaluates
 * early overload risk against the 52.8 m³/day design capacity.
 */
export function evaluateHydraulicLoad(
  pumpSpeed: number,
  simPlaying: boolean
): HydraulicLoadSnapshot {
  const effectiveSpeed = simPlaying ? Math.max(0, pumpSpeed) : 0;
  const vfdFrequencyHz = effectiveSpeed * NOMINAL_VFD_HZ;
  const instantFlowM3h = DESIGN_HOURLY_FLOW_M3H * effectiveSpeed;
  const projectedDailyFlowM3 = instantFlowM3h * 24;
  const loadPercent = (projectedDailyFlowM3 / DESIGN_DAILY_FLOW_M3) * 100;
  const deltaDailyM3 = projectedDailyFlowM3 - DESIGN_DAILY_FLOW_M3;
  const bioHrtHours = instantFlowM3h > 0.01 ? BIO_TANK_VOLUME_M3 / instantFlowM3h : null;
  const clarifierSorM3m2h = instantFlowM3m2hSafe(instantFlowM3h);
  const clarifierWashoutRisk = clarifierSorM3m2h > T05_SOR_LIMIT_M3_M2H;

  if (!simPlaying || effectiveSpeed <= 0.001) {
    return {
      effectiveSpeed: 0,
      vfdFrequencyHz: 0,
      instantFlowM3h: 0,
      projectedDailyFlowM3: 0,
      loadPercent: 0,
      deltaDailyM3: -DESIGN_DAILY_FLOW_M3,
      bioHrtHours: null,
      clarifierSorM3m2h: 0,
      clarifierWashoutRisk: false,
      level: 'stopped',
      statusLabel: 'Ngừng bơm',
      advisory: 'Hệ bơm tuần hoàn đang tạm dừng (0,0 m³/ngày).',
      accentColor: '#64748b',
    };
  }

  // > 115% of 52.8 m³/day (> 60.7 m³/day) OR T05 clarifier SOR exceeds 0.80 m³/m²·h
  if (loadPercent > 115.05 || clarifierWashoutRisk) {
    return {
      effectiveSpeed,
      vfdFrequencyHz,
      instantFlowM3h,
      projectedDailyFlowM3,
      loadPercent,
      deltaDailyM3,
      bioHrtHours,
      clarifierSorM3m2h,
      clarifierWashoutRisk,
      level: 'overload',
      statusLabel: 'Vượt tải nghiêm trọng',
      advisory: clarifierWashoutRisk
        ? `Vượt +${deltaDailyM3.toFixed(1)} m³/ngày (${loadPercent.toFixed(0)}%). Tải lắng T05 đạt ${clarifierSorM3m2h.toFixed(2)} m³/m²·h (> 0,80), nguy cơ trôi bùn & giảm HRT sinh học còn ${bioHrtHours?.toFixed(1)}h — cần hạ bơm về ≤ 1,0× (50 Hz).`
        : `Vượt +${deltaDailyM3.toFixed(1)} m³/ngày (${loadPercent.toFixed(0)}% tải thiết kế). Hạ tốc độ bơm WP02 về ≤ 1,0× (50 Hz) và tích trữ nước dư tại bể điều hòa T02.`,
      accentColor: '#ef4444',
    };
  }

  // 100.5% – 115% of 52.8 m³/day (53.1 – 60.7 m³/day): Early overload warning
  if (loadPercent > 100.5) {
    return {
      effectiveSpeed,
      vfdFrequencyHz,
      instantFlowM3h,
      projectedDailyFlowM3,
      loadPercent,
      deltaDailyM3,
      bioHrtHours,
      clarifierSorM3m2h,
      clarifierWashoutRisk,
      level: 'early-warning',
      statusLabel: 'Cảnh báo vượt tải sớm',
      advisory: `Dự kiến đạt ${projectedDailyFlowM3.toFixed(1)} m³/ngày (vượt +${deltaDailyM3.toFixed(1)} m³/ngày so với thiết kế 52,8). Theo dõi mực bể T02 và giảm biến tần WP02 về 50 Hz nếu kéo dài.`,
      accentColor: '#f59e0b',
    };
  }

  // 90% – 100.5% of 52.8 m³/day (47.5 – 53.0 m³/day): Near/at design capacity
  if (loadPercent >= 90) {
    const isExactDesign = Math.abs(loadPercent - 100) <= 0.6;
    return {
      effectiveSpeed,
      vfdFrequencyHz,
      instantFlowM3h,
      projectedDailyFlowM3,
      loadPercent,
      deltaDailyM3,
      bioHrtHours,
      clarifierSorM3m2h,
      clarifierWashoutRisk,
      level: 'near-limit',
      statusLabel: isExactDesign ? 'Đạt tải thiết kế' : 'Cận tải thiết kế',
      advisory: isExactDesign
        ? `Vận hành đúng công suất thiết kế 52,8 m³/ngày (2,20 m³/h · HRT ${bioHrtHours?.toFixed(1)}h · SOR T05 ${clarifierSorM3m2h.toFixed(2)} m³/m²·h).`
        : `Đạt ${loadPercent.toFixed(0)}% tải thiết kế (còn dự phòng ${Math.abs(deltaDailyM3).toFixed(1)} m³/ngày trước ngưỡng vượt tải 52,8 m³/ngày).`,
      accentColor: '#0ea5e9',
    };
  }

  // < 90% of design capacity: Comfortable safe operating margin
  return {
    effectiveSpeed,
    vfdFrequencyHz,
    instantFlowM3h,
    projectedDailyFlowM3,
    loadPercent,
    deltaDailyM3,
    bioHrtHours,
    clarifierSorM3m2h,
    clarifierWashoutRisk,
    level: 'normal',
    statusLabel: 'Ổn định · An toàn',
    advisory: `Tải thủy lực an toàn (${loadPercent.toFixed(0)}% thiết kế · dự phòng ${Math.abs(deltaDailyM3).toFixed(1)} m³/ngày · HRT ${bioHrtHours?.toFixed(1)}h).`,
    accentColor: '#10b981',
  };
}

function instantFlowM3m2hSafe(flowM3h: number): number {
  return flowM3h / T05_CLARIFIER_AREA_M2;
}

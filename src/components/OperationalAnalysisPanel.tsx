import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPlus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ThemeMode } from '../data/wwtpData';
import {
  analyzeOperationalCompliance,
  ComplianceLevel,
  DEFAULT_OPERATIONAL_INPUTS,
  OPERATIONAL_PRESETS,
  OperationalInputs,
  OperationalParamKey,
  ParameterEvaluation,
  QCVN_14_2025_COL_A_SPECS,
} from '../utils/qcvnCompliance';
import {
  AUDIT_SCENARIOS,
  AuditStatus,
  runIndependentProcessAudit,
} from '../utils/independentProcessAudit';

interface SampleRecord {
  id: string;
  timestamp: string;
  inputs: OperationalInputs;
  includeSupplementary: boolean;
  overallLevel: ComplianceLevel;
  exceededCount: number;
  warningCount: number;
}

interface OperationalAnalysisPanelProps {
  theme: ThemeMode;
  onSelectEntity: (id: string) => void;
  onOpenProcessCalc?: () => void;
}

interface ConsultantBenchmark {
  paramKey: 'cod' | 'bod5' | 'tss' | 'nh4n' | 'tn' | 'tp' | 'coliform' | 'fog';
  consultantNum: number;
  decimals: number;
}

const CONSULTANT_BENCHMARKS: ConsultantBenchmark[] = [
  { paramKey: 'cod', consultantNum: 30, decimals: 1 },
  { paramKey: 'bod5', consultantNum: 8, decimals: 1 },
  { paramKey: 'tss', consultantNum: 4, decimals: 1 },
  { paramKey: 'nh4n', consultantNum: 2.5, decimals: 1 },
  { paramKey: 'tn', consultantNum: 15, decimals: 1 },
  { paramKey: 'tp', consultantNum: 3.5, decimals: 1 },
  { paramKey: 'coliform', consultantNum: 1200, decimals: 0 },
  { paramKey: 'fog', consultantNum: 8.0, decimals: 1 },
];

function formatNum(val: number, decimals: number): string {
  return val.toFixed(decimals).replace('.', ',');
}

function getAuditBadgeStyles(status: AuditStatus, isDark: boolean) {
  if (status === 'critical') {
    return {
      text: isDark ? 'text-rose-400' : 'text-rose-700',
      bg: isDark ? 'bg-rose-950/40' : 'bg-rose-50',
      border: isDark ? 'border-rose-500/45' : 'border-rose-300',
      label: 'Vượt Cột A',
    };
  }
  if (status === 'warning') {
    return {
      text: isDark ? 'text-amber-300' : 'text-amber-700',
      bg: isDark ? 'bg-amber-950/35' : 'bg-amber-50',
      border: isDark ? 'border-amber-500/45' : 'border-amber-300',
      label: 'Cảnh báo biên',
    };
  }
  return {
    text: isDark ? 'text-emerald-400' : 'text-emerald-700',
    bg: isDark ? 'bg-emerald-950/30' : 'bg-emerald-50',
    border: isDark ? 'border-emerald-500/40' : 'border-emerald-300',
    label: 'Đạt chuẩn A',
  };
}

function getLevelStyles(level: ComplianceLevel, isDark: boolean) {
  if (level === 'exceeded') {
    return {
      text: isDark ? 'text-rose-400' : 'text-rose-700',
      border: isDark ? 'border-rose-500/45' : 'border-rose-300',
      surface: isDark ? 'bg-rose-950/35' : 'bg-rose-50/80',
      bar: '#e11d48',
    };
  }
  if (level === 'warning') {
    return {
      text: isDark ? 'text-amber-300' : 'text-amber-700',
      border: isDark ? 'border-amber-500/45' : 'border-amber-300',
      surface: isDark ? 'bg-amber-950/30' : 'bg-amber-50/80',
      bar: '#d97706',
    };
  }
  return {
    text: isDark ? 'text-emerald-400' : 'text-emerald-700',
    border: isDark ? 'border-emerald-500/40' : 'border-emerald-300',
    surface: isDark ? 'bg-emerald-950/25' : 'bg-emerald-50/70',
    bar: '#059669',
  };
}

export const OperationalAnalysisPanel: React.FC<OperationalAnalysisPanelProps> = ({
  theme,
  onSelectEntity,
  onOpenProcessCalc,
}) => {
  const isDark = theme === 'dark-studio';
  const [inputs, setInputs] = useState<OperationalInputs>(() => ({ ...DEFAULT_OPERATIONAL_INPUTS }));
  const [includeSupplementary, setIncludeSupplementary] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>('design');
  const [samples, setSamples] = useState<SampleRecord[]>([]);
  const [auditScenarioId, setAuditScenarioId] = useState<string>('rev1211b-reconciled');

  const report = useMemo(
    () => analyzeOperationalCompliance(inputs, includeSupplementary),
    [inputs, includeSupplementary]
  );

  const selectedAuditScenario = useMemo(
    () => AUDIT_SCENARIOS.find((s) => s.scenarioId === auditScenarioId) ?? AUDIT_SCENARIOS[0],
    [auditScenarioId]
  );

  const auditReport = useMemo(
    () => runIndependentProcessAudit(selectedAuditScenario),
    [selectedAuditScenario]
  );

  const comparisonRows = useMemo(() => {
    const inletsByKey: Record<ConsultantBenchmark['paramKey'], number> = {
      cod: selectedAuditScenario.codIn,
      bod5: selectedAuditScenario.bodIn,
      tss: selectedAuditScenario.tssIn,
      nh4n: selectedAuditScenario.nh4In,
      tn: selectedAuditScenario.tnIn,
      tp: selectedAuditScenario.tpIn,
      coliform: 1_000_000,
      fog: selectedAuditScenario.fogIn,
    };

    return auditReport.waterQualityComparison.map((row, idx) => {
      const bench = CONSULTANT_BENCHMARKS[idx] ?? {
        paramKey: 'cod' as const,
        consultantNum: 0,
        decimals: 1,
      };
      const inletVal = inletsByKey[bench.paramKey];
      const consultantEffPct =
        inletVal > 0 ? Math.max(0, ((inletVal - bench.consultantNum) / inletVal) * 100) : 0;
      const aiEffPct =
        inletVal > 0 ? Math.max(0, ((inletVal - row.independentVal) / inletVal) * 100) : 0;
      const deltaEffPct = aiEffPct - consultantEffPct;
      const deltaConc = row.independentVal - bench.consultantNum;
      return {
        ...row,
        bench,
        inletVal,
        consultantEffPct,
        aiEffPct,
        deltaEffPct,
        deltaConc,
      };
    });
  }, [auditReport, selectedAuditScenario]);

  const handleLoadAuditIntoOperational = () => {
    const mapByIdx = auditReport.waterQualityComparison;
    setInputs((prev) => ({
      ...prev,
      cod: Number((mapByIdx[0]?.independentVal ?? prev.cod).toFixed(1)),
      bod5: Number((mapByIdx[1]?.independentVal ?? prev.bod5).toFixed(1)),
      tss: Number((mapByIdx[2]?.independentVal ?? prev.tss).toFixed(1)),
      nh4n: Number((mapByIdx[3]?.independentVal ?? prev.nh4n).toFixed(1)),
      tn: Number((mapByIdx[4]?.independentVal ?? prev.tn).toFixed(1)),
      tp: Number((mapByIdx[5]?.independentVal ?? prev.tp).toFixed(1)),
      ph: auditReport.intermediateStages.alkEffT04 < 50 ? 6.1 : 7.2,
    }));
    setIncludeSupplementary(true);
    setActivePresetId(null);
  };

  const primarySpecs = useMemo(
    () => QCVN_14_2025_COL_A_SPECS.filter((s) => s.isPrimary),
    []
  );
  const supplementarySpecs = useMemo(
    () => QCVN_14_2025_COL_A_SPECS.filter((s) => !s.isPrimary),
    []
  );

  const handleFieldChange = (key: OperationalParamKey, rawValue: string) => {
    const normalized = rawValue.replace(',', '.');
    const parsed = normalized === '' ? 0 : Number(normalized);
    if (!Number.isFinite(parsed)) return;
    setActivePresetId(null);
    setInputs((prev) => ({ ...prev, [key]: Math.max(0, parsed) }));
  };

  const handlePreset = (presetId: string) => {
    const found = OPERATIONAL_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setInputs({ ...found.inputs });
    setActivePresetId(found.id);
  };

  const handleReset = () => {
    setInputs({ ...DEFAULT_OPERATIONAL_INPUTS });
    setActivePresetId('design');
  };

  const handleCaptureSample = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const rec: SampleRecord = {
      id: `${now.getTime()}`,
      timestamp: `${hh}:${mm}:${ss}`,
      inputs: { ...inputs },
      includeSupplementary,
      overallLevel: report.overallLevel,
      exceededCount: report.exceededCount,
      warningCount: report.warningCount,
    };
    setSamples((prev) => [rec, ...prev].slice(0, 8));
  };

  const verdictStyle = getLevelStyles(report.overallLevel, isDark);

  const renderPrimaryGaugeCard = (ev: ParameterEvaluation) => {
    const st = getLevelStyles(ev.level, isDark);
    // Gauge spans 0 -> 150% of QCVN limit (so 100% QCVN limit sits cleanly at 66.7%, 80% warning at 53.3%)
    const scaleMax = ev.spec.limitMax * 1.5;
    const fillPct = Math.min(100, Math.max(0, (ev.actual / scaleMax) * 100));
    const designTickPct = Math.min(100, (ev.spec.designOutlet / scaleMax) * 100);
    const warnTickPct = (0.8 / 1.5) * 100; // 53.33%
    const limitTickPct = (1 / 1.5) * 100; // 66.67%

    return (
      <div
        key={ev.spec.key}
        className={`p-4 rounded-md border ${
          isDark ? 'border-slate-800 bg-slate-900/55' : 'border-slate-200 bg-slate-50/60'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-semibold tracking-tight">
              {ev.spec.label}{' '}
              <span className="font-mono text-slate-500 dark:text-slate-400">
                ({ev.spec.symbol})
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              Giới hạn QCVN 14:2025 Cột A: {ev.spec.limitLabel} {ev.spec.unit} · Thiết kế:{' '}
              {formatNum(ev.spec.designOutlet, ev.spec.decimals)} {ev.spec.unit}
            </div>
          </div>

          <div className={`flex items-center gap-1 text-xs font-semibold shrink-0 ${st.text}`}>
            {ev.level === 'exceeded' && <XCircle className="w-3.5 h-3.5" />}
            {ev.level === 'warning' && <AlertTriangle className="w-3.5 h-3.5" />}
            {ev.level === 'compliant' && <CheckCircle2 className="w-3.5 h-3.5" />}
            <span className="font-mono tabular-nums">{ev.statusText}</span>
          </div>
        </div>

        {/* Big tabular numeric readout */}
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline">
            <span className={`text-3xl font-mono font-bold tabular-nums leading-none ${st.text}`}>
              {formatNum(ev.actual, ev.spec.decimals)}
            </span>
            <span className="ml-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
              {ev.spec.unit}
            </span>
          </div>

          <div className="text-right font-mono tabular-nums text-[11px] leading-snug">
            <div className={`font-semibold ${st.text}`}>
              {ev.deltaFromLimit > 0 ? '+' : ''}
              {formatNum(ev.deltaFromLimit, ev.spec.decimals)} {ev.spec.unit} so với Cột A (
              {ev.ratioOfLimitPct.toFixed(0)}%)
            </div>
            {ev.removalEfficiencyPct !== null && (
              <div className="text-slate-500 dark:text-slate-400">
                Hiệu suất xử lý ước tính (so với đầu vào {ev.spec.designInlet}):{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {ev.removalEfficiencyPct.toFixed(1).replace('.', ',')}%
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Calibrated threshold scale (0% -> 150% of QCVN limit) */}
        <div className="mt-3.5">
          <div className="relative h-2.5 w-full rounded-sm overflow-hidden bg-slate-200 dark:bg-slate-800">
            {/* Exceeded zone subtle shading beyond 100% limit */}
            <div
              className="absolute top-0 bottom-0 right-0 bg-rose-500/15"
              style={{ left: `${limitTickPct}%` }}
            />
            {/* Actual fill bar */}
            <div
              className="h-full transition-[width] duration-150"
              style={{ width: `${fillPct}%`, backgroundColor: st.bar }}
            />
            {/* Design outlet tick */}
            <div
              title={`Thiết kế sau T07B: ${formatNum(ev.spec.designOutlet, ev.spec.decimals)} ${ev.spec.unit}`}
              className="absolute top-0 bottom-0 w-px bg-sky-500"
              style={{ left: `${designTickPct}%` }}
            />
            {/* 80% warning threshold tick */}
            <div
              title={`Ngưỡng cảnh báo sớm 80%: ${formatNum(ev.spec.limitMax * 0.8, ev.spec.decimals)} ${ev.spec.unit}`}
              className="absolute top-0 bottom-0 w-px bg-amber-500/90"
              style={{ left: `${warnTickPct}%` }}
            />
            {/* 100% QCVN Column A ceiling tick */}
            <div
              title={`Trần QCVN 14:2025 Cột A: ${formatNum(ev.spec.limitMax, ev.spec.decimals)} ${ev.spec.unit}`}
              className="absolute top-0 bottom-0 w-0.5 bg-rose-600 dark:bg-rose-400"
              style={{ left: `${limitTickPct}%` }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span>0</span>
            <span>
              Cảnh báo 80%: {formatNum(ev.spec.limitMax * 0.8, ev.spec.decimals)}
            </span>
            <span className="font-semibold text-rose-600 dark:text-rose-400">
              Cột A: {formatNum(ev.spec.limitMax, ev.spec.decimals)}
            </span>
            <span>{formatNum(scaleMax, ev.spec.decimals)}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Calibration & Scenario Preset Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 pb-3 border-b ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div>
          <h3 className="text-sm font-semibold tracking-tight">
            Đối chiếu kết quả vận hành thực tế theo QCVN 14:2025/BTNMT — Cột A
          </h3>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span>Công suất thiết kế 52,8 m³/ngày</span>
            <span aria-hidden="true">·</span>
            <span>Ngưỡng cảnh báo sớm ≥ 80% giới hạn Cột A</span>
            <span aria-hidden="true">·</span>
            <span>Cảnh báo lệch chuẩn khi vượt 100%</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {OPERATIONAL_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreset(preset.id)}
                className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? isDark
                      ? 'border-sky-500 bg-sky-600 text-white'
                      : 'border-slate-900 bg-slate-900 text-white'
                    : isDark
                      ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Split Console: Left Parameter Input Column | Right Compliance & Diagnostic Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5 items-start">
        {/* LEFT COLUMN: Real-Time Operational Parameter Entry */}
        <div
          className={`p-4 rounded-md border space-y-4 ${
            isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold">01. Nhập số liệu mẫu nước đầu ra (T07B / HG-02)</h4>
            <button
              type="button"
              onClick={handleReset}
              title="Khôi phục về thông số thiết kế chuẩn"
              className={`flex items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                isDark
                  ? 'text-slate-400 hover:text-sky-300'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Đặt lại</span>
            </button>
          </div>

          {/* Primary Required Inputs: NH4-N and COD */}
          <div className="space-y-4">
            {primarySpecs.map((spec) => {
              const val = inputs[spec.key];
              const ev = report.primaryEvaluations.find((e) => e.spec.key === spec.key)!;
              const st = getLevelStyles(ev.level, isDark);

              return (
                <div
                  key={spec.key}
                  className={`p-3 rounded-md border ${
                    ev.level === 'compliant'
                      ? isDark
                        ? 'border-slate-700/80 bg-slate-950/60'
                        : 'border-slate-200 bg-white'
                      : `${st.border} ${st.surface}`
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`op-input-${spec.key}`}
                      className="text-xs font-semibold cursor-pointer"
                    >
                      {spec.label}{' '}
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        ({spec.symbol})
                      </span>
                    </label>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      Cột A {spec.limitLabel} {spec.unit}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <input
                      id={`op-input-${spec.key}`}
                      type="number"
                      min={0}
                      max={spec.inputMax * 2}
                      step={spec.step}
                      value={val}
                      onChange={(e) => handleFieldChange(spec.key, e.target.value)}
                      className={`w-24 px-2.5 py-1.5 text-sm font-mono font-semibold tabular-nums rounded border focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 text-white'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {spec.unit}
                    </span>
                    <input
                      type="range"
                      aria-label={`Điều chỉnh ${spec.label}`}
                      min={spec.inputMin}
                      max={spec.inputMax}
                      step={spec.step}
                      value={Math.min(spec.inputMax, val)}
                      onChange={(e) => handleFieldChange(spec.key, e.target.value)}
                      className="flex-1 accent-sky-600 cursor-pointer"
                    />
                  </div>

                  <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400">
                      Thiết kế: {formatNum(spec.designOutlet, spec.decimals)} {spec.unit}
                    </span>
                    <span className={`font-semibold ${st.text}`}>
                      {ev.ratioOfLimitPct.toFixed(0)}% ngưỡng
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Toggleable Supplementary Lab Parameters */}
          <div className={`pt-3 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <button
              type="button"
              onClick={() => setIncludeSupplementary((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-medium text-left cursor-pointer py-1"
            >
              <span>Chỉ tiêu kiểm soát mở rộng (BOD5, TSS, T-N, T-P, pH)</span>
              <span className="flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 shrink-0">
                <span>{includeSupplementary ? 'Đang đối chiếu' : 'Mở rộng'}</span>
                {includeSupplementary ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </span>
            </button>

            {includeSupplementary && (
              <div className="mt-3 space-y-2.5">
                {supplementarySpecs.map((spec) => {
                  const val = inputs[spec.key];
                  return (
                    <div
                      key={spec.key}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <label
                        htmlFor={`op-input-${spec.key}`}
                        className="text-slate-600 dark:text-slate-300 truncate"
                      >
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                          {spec.symbol}
                        </span>{' '}
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          ({spec.limitLabel})
                        </span>
                      </label>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          id={`op-input-${spec.key}`}
                          type="number"
                          min={0}
                          max={spec.inputMax * 2}
                          step={spec.step}
                          value={val}
                          onChange={(e) => handleFieldChange(spec.key, e.target.value)}
                          className={`w-20 px-2 py-1 text-xs font-mono font-semibold tabular-nums text-right rounded border focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                            isDark
                              ? 'bg-slate-900 border-slate-700 text-white'
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        />
                        <span className="w-8 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {spec.unit === '—' ? '' : spec.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Capture Sample Action */}
          <div className={`pt-3 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <button
              type="button"
              onClick={handleCaptureSample}
              className={`w-full flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                isDark
                  ? 'bg-sky-600 text-white hover:bg-sky-500'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <ClipboardPlus className="w-3.5 h-3.5" />
              <span>Lưu mẫu vào nhật ký đối chiếu phiên</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Compliance Verdict, Gauges, Matrix, & Process Remediation */}
        <div className="space-y-5">
          {/* Overall Compliance Verdict Card */}
          <div className={`p-4 rounded-md border ${verdictStyle.border} ${verdictStyle.surface}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {report.overallLevel === 'exceeded' && (
                  <XCircle className={`w-5 h-5 mt-0.5 shrink-0 ${verdictStyle.text}`} />
                )}
                {report.overallLevel === 'warning' && (
                  <AlertTriangle className={`w-5 h-5 mt-0.5 shrink-0 ${verdictStyle.text}`} />
                )}
                {report.overallLevel === 'compliant' && (
                  <CheckCircle2 className={`w-5 h-5 mt-0.5 shrink-0 ${verdictStyle.text}`} />
                )}
                <div>
                  <div className={`text-sm font-semibold ${verdictStyle.text}`}>
                    {report.overallHeadline}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {report.overallSummary}
                  </p>
                </div>
              </div>

              <div className="text-right font-mono tabular-nums text-xs shrink-0">
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                  Mức tải cao nhất / Cột A
                </div>
                <div className={`text-lg font-bold ${verdictStyle.text}`}>
                  {report.worstRatioPct.toFixed(0)}%
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {report.compliantCount} đạt · {report.warningCount} cảnh báo ·{' '}
                  {report.exceededCount} vượt
                </div>
              </div>
            </div>
          </div>

          {/* Primary Spotlight Gauges: NH4-N & COD */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {report.primaryEvaluations.map((ev) => renderPrimaryGaugeCard(ev))}
          </div>

          {/* Detailed Comparison Table */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <h4 className="text-xs font-semibold">
                02. Bảng đối chiếu sai lệch chi tiết (Thực tế vs Thiết kế vs QCVN 14:2025 Cột A)
              </h4>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {includeSupplementary ? 'Đầy đủ 7 chỉ tiêu' : '2 chỉ tiêu trọng tâm (NH4-N, COD)'}
              </span>
            </div>

            <div
              className={`overflow-x-auto rounded-md border ${
                isDark ? 'border-slate-800' : 'border-slate-200'
              }`}
            >
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800/90 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-3 py-2 text-left font-semibold">Chỉ tiêu</th>
                    <th className="px-2.5 py-2 text-right font-semibold">Thực tế đo</th>
                    <th className="px-2.5 py-2 text-right font-semibold">Thiết kế</th>
                    <th className="px-2.5 py-2 text-right font-semibold">QCVN 14 Cột A</th>
                    <th className="px-2.5 py-2 text-right font-semibold">Chênh lệch</th>
                    <th className="px-3 py-2 text-left font-semibold">Đánh giá</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                  {report.evaluations.map((ev) => {
                    const st = getLevelStyles(ev.level, isDark);
                    const unitStr = ev.spec.unit === '—' ? '' : ` ${ev.spec.unit}`;
                    return (
                      <tr
                        key={ev.spec.key}
                        className={
                          ev.level === 'exceeded'
                            ? isDark
                              ? 'bg-rose-950/20'
                              : 'bg-rose-50/50'
                            : ev.level === 'warning'
                              ? isDark
                                ? 'bg-amber-950/15'
                                : 'bg-amber-50/40'
                              : isDark
                                ? 'hover:bg-slate-800/35'
                                : 'hover:bg-slate-50'
                        }
                      >
                        <td className="px-3 py-2 font-sans font-medium">
                          {ev.spec.symbol}{' '}
                          <span className="text-slate-400 font-normal">({ev.spec.unit})</span>
                        </td>
                        <td className={`px-2.5 py-2 text-right font-bold ${st.text}`}>
                          {formatNum(ev.actual, ev.spec.decimals)}
                        </td>
                        <td className="px-2.5 py-2 text-right text-slate-500 dark:text-slate-400">
                          {formatNum(ev.spec.designOutlet, ev.spec.decimals)}
                        </td>
                        <td className="px-2.5 py-2 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                          {ev.spec.limitLabel}
                        </td>
                        <td className={`px-2.5 py-2 text-right font-semibold ${st.text}`}>
                          {ev.spec.key === 'ph'
                            ? ev.level === 'exceeded'
                              ? `${ev.deltaFromLimit > 0 ? '+' : ''}${formatNum(ev.deltaFromLimit, 1)}`
                              : 'Trong biên'
                            : `${ev.deltaFromLimit > 0 ? '+' : ''}${formatNum(
                                ev.deltaFromLimit,
                                ev.spec.decimals
                              )}${unitStr}`}
                        </td>
                        <td className={`px-3 py-2 font-sans font-semibold ${st.text}`}>
                          {ev.statusText}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Targeted Engineering Remediation Actions */}
          <div>
            <h4 className="text-xs font-semibold mb-2">
              03. Chẩn đoán kỹ thuật & Khuyến nghị hiệu chỉnh thiết bị
            </h4>

            {report.recommendations.length === 0 ? (
              <div
                className={`p-3.5 rounded-md border text-xs flex flex-wrap items-center justify-between gap-3 ${
                  isDark
                    ? 'border-slate-800 bg-slate-900/50 text-slate-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <span>
                  Hệ thống vận hành ổn định trong biên an toàn QCVN 14:2025 Cột A. Tiếp tục duy trì
                  chế độ sục khí DO = 2,0–4,0 mg/l tại T04 và rửa ngược định kỳ cột lọc FT07.
                </span>
                <button
                  type="button"
                  onClick={() => onSelectEntity('T07B')}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isDark
                      ? 'border-slate-700 text-sky-300 hover:border-sky-400'
                      : 'border-slate-300 text-sky-700 hover:border-sky-600 bg-white'
                  }`}
                >
                  <span>Xem bể xả T07B trên 3D</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {report.recommendations.map((rec) => {
                  const st = getLevelStyles(rec.severity, isDark);
                  return (
                    <div
                      key={rec.id}
                      className={`p-3.5 rounded-md border space-y-2 ${st.border} ${st.surface}`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className={`text-xs font-semibold ${st.text}`}>{rec.title}</div>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {rec.parameterLabel}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          Nguyên nhân khả dĩ:
                        </span>{' '}
                        {rec.cause}
                      </p>

                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
                        {rec.actions.map((act, idx) => (
                          <li key={idx}>{act}</li>
                        ))}
                      </ul>

                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        {rec.jumpTargets.map((target) => (
                          <button
                            key={target.id}
                            type="button"
                            onClick={() => onSelectEntity(target.id)}
                            className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded border transition-colors whitespace-nowrap cursor-pointer ${
                              isDark
                                ? 'border-slate-700 bg-slate-900/80 text-sky-300 hover:border-sky-400'
                                : 'border-slate-300 bg-white text-sky-700 hover:border-sky-600'
                            }`}
                          >
                            <span>{target.label}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* In-Session Captured Sample Comparison Log */}
          {samples.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold">
                  04. Nhật ký mẫu đối chiếu trong phiên ({samples.length})
                </h4>
                <button
                  type="button"
                  onClick={() => setSamples([])}
                  className="text-[11px] text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  Xóa toàn bộ
                </button>
              </div>
              <div
                className={`overflow-x-auto rounded-md border ${
                  isDark ? 'border-slate-800' : 'border-slate-200'
                }`}
              >
                <table className="w-full text-xs border-collapse font-mono tabular-nums">
                  <thead>
                    <tr
                      className={
                        isDark
                          ? 'bg-slate-800/90 border-b border-slate-700'
                          : 'bg-slate-100 border-b border-slate-200'
                      }
                    >
                      <th className="px-3 py-1.5 text-left font-sans font-semibold">Giờ ghi</th>
                      <th className="px-2.5 py-1.5 text-right font-semibold">NH4-N (mg/l)</th>
                      <th className="px-2.5 py-1.5 text-right font-semibold">COD (mg/l)</th>
                      <th className="px-3 py-1.5 text-left font-sans font-semibold">Kết luận</th>
                      <th className="px-2 py-1.5 text-right font-sans font-semibold">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {samples.map((s) => {
                      const st = getLevelStyles(s.overallLevel, isDark);
                      return (
                        <tr key={s.id}>
                          <td className="px-3 py-1.5 text-slate-500 dark:text-slate-400">
                            {s.timestamp}
                          </td>
                          <td
                            className={`px-2.5 py-1.5 text-right font-semibold ${
                              s.inputs.nh4n > 6
                                ? isDark
                                  ? 'text-rose-400'
                                  : 'text-rose-700'
                                : ''
                            }`}
                          >
                            {formatNum(s.inputs.nh4n, 1)}
                          </td>
                          <td
                            className={`px-2.5 py-1.5 text-right font-semibold ${
                              s.inputs.cod > 80
                                ? isDark
                                  ? 'text-rose-400'
                                  : 'text-rose-700'
                                : ''
                            }`}
                          >
                            {formatNum(s.inputs.cod, 0)}
                          </td>
                          <td className={`px-3 py-1.5 font-sans font-semibold ${st.text}`}>
                            {s.overallLevel === 'exceeded'
                              ? `Lệch chuẩn (${s.exceededCount} vượt)`
                              : s.overallLevel === 'warning'
                                ? `Tiệm cận (${s.warningCount} cảnh báo)`
                                : 'Đạt QCVN 14 Cột A'}
                          </td>
                          <td className="px-2 py-1.5 text-right font-sans">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setInputs({ ...s.inputs });
                                  setIncludeSupplementary(s.includeSupplementary);
                                  setActivePresetId(null);
                                }}
                                className="text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                              >
                                Nạp lại
                              </button>
                              <button
                                type="button"
                                aria-label="Xóa mẫu"
                                onClick={() =>
                                  setSamples((prev) => prev.filter((item) => item.id !== s.id))
                                }
                                className="text-slate-400 hover:text-rose-500 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 05: TECHNICAL VERIFICATION TABLE — CONSULTANT DOSSIER vs. INDEPENDENT AI AUDIT */}
      <div
        className={`pt-5 border-t space-y-4 ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold tracking-tight">
              05. Bảng So Sánh Kỹ Thuật: Thuyết Minh Thiết Kế (TVTK) vs. Thẩm Tra Độc Lập Kiểm Chứng Chuẩn A
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Đối chiếu trực tiếp nồng độ đầu ra và hiệu suất xử lý (%) giữa số liệu thuyết minh tư vấn TONA và mô hình cân bằng vật chất – động học độc lập (Metcalf &amp; Eddy 5th Ed. / WEF MOP 35) trên cùng kích thước cụm bể thực tế.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleLoadAuditIntoOperational}
              title="Đưa kết quả đầu ra tính toán độc lập lên bảng đo vận hành phía trên để xem đồng hồ đánh giá"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDark
                  ? 'border-sky-500/50 bg-sky-950/50 text-sky-300 hover:bg-sky-900/60'
                  : 'border-sky-600/40 bg-sky-50 text-sky-800 hover:bg-sky-100'
              }`}
            >
              <ArrowDownToLine className="w-3.5 h-3.5 rotate-180" />
              <span>Nạp kết quả độc lập lên bảng đo</span>
            </button>
            {onOpenProcessCalc && (
              <button
                type="button"
                onClick={onOpenProcessCalc}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isDark
                    ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400 hover:text-sky-300'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-sky-600 hover:text-sky-700'
                }`}
              >
                <span>Mở toàn bộ Thẩm tra &amp; Thuyết minh</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scenario Selector for Independent Verification */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mr-1">
            Kịch bản kiểm chứng:
          </span>
          {AUDIT_SCENARIOS.map((sc) => {
            const active = sc.scenarioId === auditScenarioId;
            return (
              <button
                key={sc.scenarioId}
                type="button"
                onClick={() => setAuditScenarioId(sc.scenarioId)}
                className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? isDark
                      ? 'border-sky-500 bg-sky-600 text-white'
                      : 'border-slate-900 bg-slate-900 text-white'
                    : isDark
                      ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900'
                }`}
              >
                {sc.scenarioLabel}
              </button>
            );
          })}
        </div>

        {/* 3-Card Reconciliation Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(() => {
            const overallSt = getAuditBadgeStyles(auditReport.summary.overallVerdict, isDark);
            const totalWq = auditReport.waterQualityComparison.length;
            const passWq = auditReport.waterQualityComparison.filter((w) => w.status === 'pass').length;
            const warnWq = auditReport.waterQualityComparison.filter((w) => w.status === 'warning').length;
            const critWq = auditReport.waterQualityComparison.filter((w) => w.status === 'critical').length;
            return (
              <>
                <div className={`p-3 rounded-md border ${overallSt.border} ${overallSt.bg}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Kiểm chứng chuẩn A ({totalWq} chỉ tiêu)
                    </span>
                    {auditReport.summary.overallVerdict === 'pass' ? (
                      <ShieldCheck className={`w-4 h-4 ${overallSt.text}`} />
                    ) : (
                      <ShieldAlert className={`w-4 h-4 ${overallSt.text}`} />
                    )}
                  </div>
                  <div className={`mt-1 text-sm font-bold font-mono tabular-nums ${overallSt.text}`}>
                    {passWq}/{totalWq} Đạt · {warnWq} Cảnh báo · {critWq} Vượt Cột A
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {critWq > 0
                      ? 'Phát hiện chỉ tiêu vượt QCVN Cột A ở tải/chế độ hóa chất đang chọn — cần hiệu chỉnh T&C hoặc tiền xử lý tách mỡ.'
                      : `Tất cả ${totalWq}/${totalWq} chỉ tiêu đầu ra sau T07B (gồm Dầu mỡ FOG) được xác nhận đạt chuẩn QCVN 14:2025 Cột A.`}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-md border ${
                    isDark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Năng lực kết cấu cụm bể (T01–T07B)
                  </div>
                  <div className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                    SNLR = {formatNum(auditReport.intermediateStages.snlrT04, 2)} g N/m².ng · Alk dư{' '}
                    {formatNum(auditReport.intermediateStages.alkEffT04, 0)} mg/L
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {auditReport.summary.structuralVerdict}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-md border ${
                    isDark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Khung hóa chất Cấp 2 vs. Cấp 1 (Dự trù TVTK)
                  </div>
                  <div className="mt-1 text-sm font-bold text-sky-600 dark:text-sky-400 font-mono tabular-nums">
                    {auditReport.recommendedChemicals.estimatedChemCostVndDay.toLocaleString('vi-VN')} đ/ng{' '}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      (TV: {auditReport.recommendedChemicals.consultantChemCostVndDay.toLocaleString('vi-VN')} đ/ng)
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    Đề xuất T&amp;C: Mật rỉ {formatNum(auditReport.recommendedChemicals.molassesKgDay, 1)} kg · Na₂CO₃{' '}
                    {formatNum(auditReport.recommendedChemicals.na2co3KgDay, 1)} kg · PAC{' '}
                    {formatNum(auditReport.recommendedChemicals.pacKgDay, 1)} kg/ngày.
                  </div>
                </div>
              </>
            );
          })()}
        </div>

        {/* Full Technical Comparison Table */}
        <div
          className={`overflow-x-auto rounded-md border ${
            isDark ? 'border-slate-700' : 'border-slate-300'
          }`}
        >
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr
                className={
                  isDark
                    ? 'bg-slate-800 text-slate-100 border-b border-slate-700'
                    : 'bg-slate-900 text-white border-b border-slate-700'
                }
              >
                <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap">Chỉ tiêu</th>
                <th className="px-2.5 py-2.5 text-right font-semibold whitespace-nowrap">Đầu vào</th>
                <th className="px-2.5 py-2.5 text-right font-semibold whitespace-nowrap">
                  Thuyết minh Thiết kế (TVTK)
                  <div className="text-[10px] font-normal text-slate-300">Đầu ra · Hiệu suất η</div>
                </th>
                <th className="px-2.5 py-2.5 text-right font-semibold whitespace-nowrap">
                  Tính toán độc lập (AI)
                  <div className="text-[10px] font-normal text-sky-300">Đầu ra · Hiệu suất η</div>
                </th>
                <th className="px-2.5 py-2.5 text-right font-semibold whitespace-nowrap">
                  Sai lệch Δη
                  <div className="text-[10px] font-normal text-slate-300">(Độc lập − TV)</div>
                </th>
                <th className="px-2.5 py-2.5 text-right font-semibold whitespace-nowrap">
                  QCVN 14
                  <div className="text-[10px] font-normal text-emerald-300">Cột A</div>
                </th>
                <th className="px-2.5 py-2.5 text-center font-semibold whitespace-nowrap">
                  Kiểm chứng
                </th>
                <th className="px-3 py-2.5 text-left font-semibold min-w-[240px]">
                  Nhận định nguyên nhân sai lệch &amp; Độ tin cậy
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {comparisonRows.map((row) => {
                const st = getAuditBadgeStyles(row.status, isDark);
                const isColiform = row.bench.paramKey === 'coliform';
                const effDecimals = isColiform ? 2 : 1;
                const deltaSign = row.deltaEffPct > 0.05 ? '+' : '';
                const deltaColor =
                  row.status === 'critical'
                    ? isDark
                      ? 'text-rose-400'
                      : 'text-rose-700'
                    : row.deltaEffPct < -2.5
                      ? isDark
                        ? 'text-amber-300'
                        : 'text-amber-700'
                      : isDark
                        ? 'text-emerald-400'
                        : 'text-emerald-700';

                return (
                  <tr
                    key={row.parameter}
                    className={
                      row.status === 'critical'
                        ? isDark
                          ? 'bg-rose-950/25'
                          : 'bg-rose-50/60'
                        : row.status === 'warning'
                          ? isDark
                            ? 'bg-amber-950/15'
                            : 'bg-amber-50/40'
                          : isDark
                            ? 'hover:bg-slate-800/40'
                            : 'hover:bg-slate-50'
                    }
                  >
                    <td className="px-3 py-2.5 align-top font-semibold whitespace-nowrap">
                      <div>{row.parameter}</div>
                      <div className="text-[10px] font-mono font-normal text-slate-400">
                        ({row.unit})
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top text-right font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.inlet}
                    </td>
                    <td className="px-2.5 py-2.5 align-top text-right font-mono tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-slate-700 dark:text-slate-200">
                        {row.consultantOut}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        η = {formatNum(row.consultantEffPct, effDecimals)}%
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top text-right font-mono tabular-nums whitespace-nowrap">
                      <div className={`font-bold ${st.text}`}>{row.independentOut}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        η = {formatNum(row.aiEffPct, effDecimals)}%
                      </div>
                    </td>
                    <td className={`px-2.5 py-2.5 align-top text-right font-mono font-semibold tabular-nums whitespace-nowrap ${deltaColor}`}>
                      <div>
                        {deltaSign}
                        {formatNum(row.deltaEffPct, effDecimals)}%
                      </div>
                      {!isColiform && (
                        <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                          {row.deltaConc > 0 ? '+' : ''}
                          {formatNum(row.deltaConc, 1)} mg/L
                        </div>
                      )}
                    </td>
                    <td className="px-2.5 py-2.5 align-top text-right font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {row.qcvnLimit}
                    </td>
                    <td className="px-2.5 py-2.5 align-top text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${st.border} ${st.bg} ${st.text}`}
                      >
                        {st.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 align-top text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {row.auditComment}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  FileCode2,
  Info,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BYPASS_CALIBRATION_SPECS,
  PROCESS_EXECUTIVE_METRICS,
  UNIT_PROCESS_CALCULATIONS,
  buildProcessMemoHtml,
  downloadTextFile,
} from '../data/boqAndProcessData';
import { PROJECT_INFO, ThemeMode } from '../data/wwtpData';
import {
  AUDIT_SCENARIOS,
  AuditInputParams,
  AuditStatus,
  StressMatrixMode,
  buildIndependentAuditHtml,
  runIndependentProcessAudit,
  runSupermarketStressMatrix,
} from '../utils/independentProcessAudit';

interface ProcessCalculationPanelProps {
  theme: ThemeMode;
  onSelectEntity?: (id: string) => void;
}

type PanelMode = 'independent-audit' | 'consultant-memo';

export const ProcessCalculationPanel: React.FC<ProcessCalculationPanelProps> = ({
  theme,
  onSelectEntity,
}) => {
  const isDark = theme === 'dark-studio';
  const [panelMode, setPanelMode] = useState<PanelMode>('independent-audit');
  const [activeStageId, setActiveStageId] = useState<string>('all');
  const [exportedMsg, setExportedMsg] = useState<string | null>(null);
  const [showCustomInputs, setShowCustomInputs] = useState<boolean>(false);
  const [auditInputs, setAuditInputs] = useState<AuditInputParams>(AUDIT_SCENARIOS[0]);
  const [stressMode, setStressMode] = useState<StressMatrixMode>('existing-plant');

  const auditReport = useMemo(() => runIndependentProcessAudit(auditInputs), [auditInputs]);
  const supermarketStressRows = useMemo(
    () => runSupermarketStressMatrix(stressMode),
    [stressMode]
  );

  const visibleUnits =
    activeStageId === 'all'
      ? UNIT_PROCESS_CALCULATIONS
      : UNIT_PROCESS_CALCULATIONS.filter((u) => u.id === activeStageId);

  const handleSelectScenario = (scenario: AuditInputParams) => {
    setAuditInputs({ ...scenario });
  };

  const handleInputChange = <K extends keyof AuditInputParams>(
    key: K,
    value: AuditInputParams[K]
  ) => {
    setAuditInputs((prev) => ({
      ...prev,
      scenarioId: 'custom',
      scenarioLabel: 'Kịch bản tùy chỉnh bởi kỹ sư thẩm tra',
      [key]: value,
    }));
  };

  const handleExportIndependentAudit = () => {
    const html = buildIndependentAuditHtml(auditReport);
    downloadTextFile(
      html,
      `ThamTra_CongNghe_DocLap_52.8m3_${PROJECT_INFO.drawingCode}.html`,
      'text/html;charset=utf-8;'
    );
    setExportedMsg('Đã tải Báo cáo Thẩm tra Độc lập (.html)');
    window.setTimeout(() => setExportedMsg(null), 2800);
  };

  const handleExportConsultantMemo = () => {
    const html = buildProcessMemoHtml();
    downloadTextFile(
      html,
      `ThuyetMinh_ThietKe_CongNghe_52.8m3_${PROJECT_INFO.drawingCode}.html`,
      'text/html;charset=utf-8;'
    );
    setExportedMsg('Đã tải Thuyết minh Thiết kế & Dự trù Vận hành (.html)');
    window.setTimeout(() => setExportedMsg(null), 2800);
  };

  const renderStatusBadge = (status: AuditStatus) => {
    if (status === 'pass') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 whitespace-nowrap">
          <CheckCircle2 className="w-3 h-3 shrink-0" />
          Đạt an toàn
        </span>
      );
    }
    if (status === 'warning') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 whitespace-nowrap">
          <AlertTriangle className="w-3 h-3 shrink-0" />
          Cần lưu ý T&amp;C
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 whitespace-nowrap">
        <ShieldAlert className="w-3 h-3 shrink-0" />
        Nguy cơ vượt / Thiếu
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header & Top Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">
            Thẩm Tra Công Nghệ Độc Lập &amp; Thuyết Minh Tính Toán (Q = 52,8 m³/ngày)
          </h3>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span>Thuyết minh thiết kế công nghệ &amp; Báo cáo thẩm tra độc lập (Metcalf &amp; Eddy / WEF MOP 35)</span>
            <span aria-hidden="true">·</span>
            <span>{PROJECT_INFO.waterStandard}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {exportedMsg && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {exportedMsg}
            </span>
          )}
          <button
            type="button"
            onClick={
              panelMode === 'independent-audit'
                ? handleExportIndependentAudit
                : handleExportConsultantMemo
            }
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>
              {panelMode === 'independent-audit'
                ? 'Xuất Báo Cáo Thẩm Tra (.html)'
                : 'Xuất Thuyết Minh Thiết Kế (.html)'}
            </span>
          </button>
        </div>
      </div>

      {/* Mode Switcher Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 p-1.5 rounded-md border ${
          isDark ? 'border-slate-700 bg-slate-900/70' : 'border-slate-200 bg-slate-100/80'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPanelMode('independent-audit')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              panelMode === 'independent-audit'
                ? isDark
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-900 text-white'
                : isDark
                  ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  : 'text-slate-700 hover:bg-white'
            }`}
          >
            A. Thẩm Tra Độc Lập &amp; Mô Phỏng Siêu Thị (COD 600–850)
          </button>
          <button
            type="button"
            onClick={() => setPanelMode('consultant-memo')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              panelMode === 'consultant-memo'
                ? isDark
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-900 text-white'
                : isDark
                  ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  : 'text-slate-700 hover:bg-white'
            }`}
          >
            B. Thuyết Minh Thiết Kế Công Nghệ &amp; Dự Trù Vận Hành Thực Tế (TVTK)
          </button>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 px-2">
          {panelMode === 'independent-audit'
            ? 'Ghi nhận thuyết minh TVTK, kiểm chứng QCVN Cột A & đề xuất lưu ý T&C / vận hành'
            : 'Thuyết minh thiết kế hoàn chỉnh & dự trù vận hành thực tế T&C Bypass'}
        </div>
      </div>

      {/* Transparency Source Notice */}
      <div
        className={`flex items-start gap-2.5 p-3 rounded-md border text-xs leading-relaxed ${
          isDark
            ? 'border-slate-700 bg-slate-900/50 text-slate-300'
            : 'border-slate-200 bg-slate-50 text-slate-700'
        }`}
      >
        <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">
            Hồ sơ dự án phát hành chính thức:{' '}
          </span>
          Phần <strong>(B)</strong> là <strong>Thuyết minh thiết kế công nghệ &amp; dự trù vận hành thực tế</strong> hoàn chỉnh của Tư vấn thiết kế.
          Phần <strong>(A)</strong> là <strong>Báo cáo Thẩm tra Độc lập</strong> ghi nhận toàn bộ thông tin thuyết minh của Tư vấn thiết kế, kiểm chứng năng lực đạt chuẩn QCVN 14:2025/BTNMT Cột A và bổ sung ý kiến, đề xuất, lưu ý trong quá trình T&amp;C và vận hành (kèm mô phỏng tải thực tế siêu thị COD 600–850 mg/L).
        </div>
      </div>

      {panelMode === 'independent-audit' ? (
        <div className="space-y-5">
          {/* Scenario Selector + Custom Tuning Toggle */}
          <section
            className={`p-4 rounded-md border space-y-3 ${
              isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold">
                Chọn kịch bản thẩm tra độc lập (tự động tính lại toàn bộ cân bằng vật chất):
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomInputs((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                    showCustomInputs
                      ? isDark
                        ? 'border-sky-500 bg-sky-950/60 text-sky-300'
                        : 'border-sky-600 bg-sky-50 text-sky-800'
                      : isDark
                        ? 'border-slate-700 text-slate-300 hover:text-white'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{showCustomInputs ? 'Ẩn bảng chỉnh thông số' : 'Tùy chỉnh thông số vào & hóa chất'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectScenario(AUDIT_SCENARIOS[0])}
                  title="Đặt lại về kịch bản thiết kế chính thức theo Thuyết minh TVTK"
                  className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded border transition-colors cursor-pointer ${
                    isDark
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Mặc định Thiết kế</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {AUDIT_SCENARIOS.map((sc) => {
                const active = auditInputs.scenarioId === sc.scenarioId;
                return (
                  <button
                    key={sc.scenarioId}
                    type="button"
                    onClick={() => handleSelectScenario(sc)}
                    className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      active
                        ? isDark
                          ? 'bg-sky-600 border-sky-500 text-white'
                          : 'bg-slate-900 border-slate-900 text-white'
                        : isDark
                          ? 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {sc.scenarioLabel}
                  </button>
                );
              })}
            </div>

            {showCustomInputs && (
              <div
                className={`grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 pt-3 border-t ${
                  isDark ? 'border-slate-800' : 'border-slate-200'
                }`}
              >
                {(
                  [
                    { key: 'qPeak', label: 'Q đỉnh (m³/ng)', step: 1 },
                    { key: 'codIn', label: 'COD vào (mg/L)', step: 25 },
                    { key: 'bodIn', label: 'BOD₅ vào (mg/L)', step: 10 },
                    { key: 'tssIn', label: 'TSS vào (mg/L)', step: 10 },
                    { key: 'nh4In', label: 'NH₄-N vào (mg/L)', step: 5 },
                    { key: 'tnIn', label: 'T-N vào (mg/L)', step: 5 },
                    { key: 'tpIn', label: 'T-P vào (mg/L)', step: 0.5 },
                    { key: 'fogIn', label: 'Dầu mỡ FOG (mg/L)', step: 5 },
                    { key: 'alkIn', label: 'Độ kiềm nền (mg/L)', step: 10 },
                    { key: 'mbbrT04M3', label: 'Giá thể T04 (m³)', step: 0.5 },
                    { key: 'qIR', label: 'Tuần hoàn IR (m³/h)', step: 0.2 },
                    { key: 'molassesKgDay', label: 'Mật rỉ (kg/ng)', step: 0.2 },
                    { key: 'na2co3KgDay', label: 'Na₂CO₃ (kg/ng)', step: 0.5 },
                    { key: 'pacKgDay', label: 'PAC 30% (kg/ng)', step: 0.2 },
                  ] as const
                ).map((field) => (
                  <label key={field.key} className="block text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">
                      {field.label}
                    </span>
                    <input
                      type="number"
                      step={field.step}
                      min={0}
                      value={auditInputs[field.key]}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!Number.isNaN(val)) handleInputChange(field.key, val);
                      }}
                      className={`w-full px-2 py-1 rounded border font-mono text-xs tabular-nums ${
                        isDark
                          ? 'bg-slate-950 border-slate-700 text-slate-100'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </label>
                ))}
                <label className="col-span-2 sm:col-span-4 lg:col-span-6 flex items-center gap-2 text-xs pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={auditInputs.t02OptimizedAir}
                    onChange={(e) => handleInputChange('t02OptimizedAir', e.target.checked)}
                    className="rounded border-slate-400"
                  />
                  <span>
                    Tiết lưu khí bể điều hòa T02 (từ 45,4 xuống ~28 m³/h) để bảo toàn nguồn Carbon
                    BOD₅ cho bể Anoxic T03
                  </span>
                </label>
              </div>
            )}
          </section>

          {/* Independent Audit Executive Verdict Banner */}
          <section
            className={`p-4 rounded-md border space-y-3 ${
              auditReport.summary.overallVerdict === 'critical'
                ? isDark
                  ? 'border-rose-700/70 bg-rose-950/30'
                  : 'border-rose-300 bg-rose-50/70'
                : auditReport.summary.overallVerdict === 'warning'
                  ? isDark
                    ? 'border-amber-700/70 bg-amber-950/30'
                    : 'border-amber-300 bg-amber-50/70'
                  : isDark
                    ? 'border-emerald-700/70 bg-emerald-950/30'
                    : 'border-emerald-300 bg-emerald-50/70'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                {auditReport.summary.overallVerdict === 'pass' ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : auditReport.summary.overallVerdict === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide">
                    Kết luận thẩm tra độc lập — Kịch bản: {auditInputs.scenarioLabel}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed font-medium">
                    {auditReport.summary.headline}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono tabular-nums shrink-0">
                <span className="px-2 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 font-semibold">
                  Đạt: {auditReport.summary.passCount}/8
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-600/15 text-amber-700 dark:text-amber-300 font-semibold">
                  Lưu ý: {auditReport.summary.warningCount}/8
                </span>
                <span className="px-2 py-0.5 rounded bg-rose-600/15 text-rose-700 dark:text-rose-300 font-semibold">
                  Nguy cơ: {auditReport.summary.criticalCount}/8
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div
                className={`p-3 rounded border ${
                  isDark ? 'border-slate-700 bg-slate-900/70' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="font-semibold text-sky-700 dark:text-sky-400 mb-1">
                  1. Đánh giá phần Xây dựng 9 ngăn bể &amp; Thiết bị cơ điện chính:
                </div>
                <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {auditReport.summary.structuralVerdict}
                </div>
              </div>
              <div
                className={`p-3 rounded border ${
                  isDark ? 'border-slate-700 bg-slate-900/70' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="font-semibold text-amber-700 dark:text-amber-400 mb-1">
                  2. Đánh giá Định mức Hóa chất &amp; Chế độ Vận hành T&amp;C:
                </div>
                <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {auditReport.summary.chemicalVerdict}
                </div>
              </div>
            </div>
          </section>

          {/* Table 1: Side-by-Side Water Quality Audit vs Consultant vs QCVN 14:2025 */}
          <section
            className={`p-4 rounded-md border space-y-3 ${
              isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'
            }`}
          >
            <div>
              <h4 className="text-sm font-semibold">
                Bảng 1. Đối Chiếu Chất Lượng Nước Đầu Ra (8 Chỉ Tiêu): Thuyết Minh TVTK vs. Thẩm Tra Độc Lập vs. QCVN 14:2025 Cột A
              </h4>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Ghi nhận thông số đầu ra theo Thuyết minh TVTK và kiểm chứng 08 chỉ tiêu (bao gồm Dầu mỡ ĐTV FOG) trên mô hình động học độc lập.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded">
              <table className="w-full min-w-[860px] table-fixed text-xs text-left border-collapse">
                <colgroup>
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '35%' }} />
                </colgroup>
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-3 py-2 font-semibold">Chỉ tiêu</th>
                    <th className="px-2 py-2 font-semibold text-center">Đầu vào</th>
                    <th className="px-2 py-2 font-semibold text-center">Tư vấn</th>
                    <th className="px-2 py-2 font-semibold text-center">Thẩm tra lại</th>
                    <th className="px-2 py-2 font-semibold text-center">Cột A</th>
                    <th className="px-2 py-2 font-semibold text-center">Kết luận</th>
                    <th className="px-3 py-2 font-semibold">Ghi nhận &amp; Ý kiến thẩm tra, lưu ý vận hành</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  {auditReport.waterQualityComparison.map((row) => (
                    <tr key={row.parameter}>
                      <td className="px-3 py-2 font-medium break-words">
                        {row.parameter}
                        <span className="text-[11px] text-slate-500 ml-1">({row.unit})</span>
                      </td>
                      <td className="px-2 py-2 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {row.inlet}
                      </td>
                      <td className="px-2 py-2 text-center font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {row.consultantOut}
                      </td>
                      <td
                        className={`px-2 py-2 text-center font-mono font-bold tabular-nums ${
                          row.status === 'critical'
                            ? 'text-rose-600 dark:text-rose-400'
                            : row.status === 'warning'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {row.independentOut}
                      </td>
                      <td className="px-2 py-2 text-center font-mono tabular-nums font-semibold">
                        {row.qcvnLimit}
                      </td>
                      <td className="px-2 py-2 text-center">{renderStatusBadge(row.status)}</td>
                      <td className="px-3 py-2 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300 break-words">
                        {row.auditComment}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Table 2: 8 Critical Engineering Audit Checkpoints */}
          <section
            className={`p-4 rounded-md border space-y-3 ${
              isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'
            }`}
          >
            <div>
              <h4 className="text-sm font-semibold">
                Bảng 2. Ghi Nhận Thuyết Minh TVTK &amp; Ý Kiến, Đề Xuất, Lưu Ý Quá Trình T&amp;C / Vận Hành (KT-01 → KT-08)
              </h4>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Tổng hợp toàn bộ thiết kế và dự trù vận hành của Tư vấn thiết kế, đối chiếu kiểm chứng độc lập và bổ sung các lưu ý quan trọng khi chạy thử T&amp;C và vận hành thực tế.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded">
              <table className="w-full min-w-[900px] table-fixed text-xs text-left border-collapse">
                <colgroup>
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '17%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '13%' }} />
                  <col style={{ width: '35%' }} />
                </colgroup>
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-3 py-2 font-semibold">Mã &amp; Hạng mục</th>
                    <th className="px-2.5 py-2 font-semibold">Thuyết minh &amp; Dự trù (TVTK)</th>
                    <th className="px-2.5 py-2 font-semibold">Kết quả Kiểm chứng độc lập</th>
                    <th className="px-2 py-2 font-semibold text-center">Trạng thái</th>
                    <th className="px-3 py-2 font-semibold">Ý kiến thẩm tra, đề xuất &amp; lưu ý T&amp;C / vận hành</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  {auditReport.auditChecks.map((chk) => (
                    <tr key={chk.id}>
                      <td className="px-3 py-2 break-words">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                            {chk.code}
                          </span>
                          {onSelectEntity && (
                            <button
                              type="button"
                              onClick={() => onSelectEntity(chk.entityId)}
                              title="Xem công trình này trên mô hình 3D"
                              className="text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center cursor-pointer"
                            >
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <div className="font-semibold mt-0.5">{chk.category}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {chk.item}
                        </div>
                      </td>
                      <td className="px-2.5 py-2 text-[11.5px] text-slate-600 dark:text-slate-300 break-words leading-snug">
                        {chk.consultantClaim}
                      </td>
                      <td className="px-2.5 py-2 font-mono text-[11px] tabular-nums break-words leading-snug">
                        <div className="font-semibold">{chk.independentResult}</div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 font-sans">
                          Chuẩn: {chk.standardRange}
                        </div>
                      </td>
                      <td className="px-2 py-2 text-center">{renderStatusBadge(chk.status)}</td>
                      <td className="px-3 py-2 text-[11.5px] leading-relaxed break-words space-y-1.5">
                        <div className="text-slate-700 dark:text-slate-200">{chk.finding}</div>
                        <div className="text-sky-700 dark:text-sky-300 font-medium">
                          Khuyến nghị: {chk.recommendation}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Table 3: Chemical Dosing Reconciliation (Consultant vs Independent Engineer) */}
          <section
            className={`p-4 rounded-md border space-y-3 ${
              isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold">
                  Bảng 3. Thống Nhất Khung Hóa Chất Vận Hành 2 Cấp Trên 04 Bơm ĐL-01..04 (10 L/h) Sẵn Có
                </h4>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Cấp 1 (Bảng 5.3) áp dụng ngày thường (75–85% năm); Cấp 2 áp dụng tải đỉnh thiết kế / cuối tuần bằng cách tăng hành trình cơ khí (Stroke 0–100%) trên chính 04 bơm đã lắp.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded">
              <table className="w-full min-w-[780px] table-fixed text-xs text-left border-collapse">
                <colgroup>
                  <col style={{ width: '24%' }} />
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '48%' }} />
                </colgroup>
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-3 py-2 font-semibold">Hóa chất &amp; Vị trí châm</th>
                    <th className="px-2.5 py-2 font-semibold text-center">Cấp 1 (Ngày thường)</th>
                    <th className="px-2.5 py-2 font-semibold text-center">Cấp 2 (Tải đỉnh)</th>
                    <th className="px-3 py-2 font-semibold">Cơ sở thống nhất giữa Tư vấn &amp; Thẩm tra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  <tr>
                    <td className="px-3 py-2 font-medium">Mật rỉ đường (ChT01 → T03)</td>
                    <td className="px-2.5 py-2 text-center font-mono tabular-nums">1,584 kg/ng</td>
                    <td className="px-2.5 py-2 text-center font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
                      {auditReport.recommendedChemicals.molassesKgDay.toFixed(2).replace('.', ',')} kg/ng
                    </td>
                    <td className="px-3 py-2 text-[11.5px] text-slate-600 dark:text-slate-300">
                      Tiết lưu khí T02 (20–28 m³/h) bảo toàn &gt;90% BOD₅ + khử Nitrat nội sinh trong 26,81 m³ T03 giúp giảm nhu cầu mật rỉ; bơm ĐL-01 (10 L/h) sẵn sàng đáp ứng Cấp 2 khi tải Nitơ đạt đỉnh.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Soda Na₂CO₃ 99% (ChT03 → T04)</td>
                    <td className="px-2.5 py-2 text-center font-mono tabular-nums">0,792 kg/ng</td>
                    <td className="px-2.5 py-2 text-center font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
                      {auditReport.recommendedChemicals.na2co3KgDay.toFixed(2).replace('.', ',')} kg/ng
                    </td>
                    <td className="px-3 py-2 text-[11.5px] text-slate-600 dark:text-slate-300">
                      Đã tính đầy đủ thu hồi kiềm từ Amôn hóa (+55–65 mg CaCO₃/L) và khử Nitrat/SND; bơm ĐL-03 (10 L/h) dễ dàng chỉnh cơ sang Cấp 2 giữ Alk dư ≥ 70 mg/L (pH 7,1–7,5).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Keo tụ PAC 30% (ChT04 → T05)</td>
                    <td className="px-2.5 py-2 text-center font-mono tabular-nums">1,320 kg/ng</td>
                    <td className="px-2.5 py-2 text-center font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
                      {auditReport.recommendedChemicals.pacKgDay.toFixed(2).replace('.', ',')} kg/ng
                    </td>
                    <td className="px-3 py-2 text-[11.5px] text-slate-600 dark:text-slate-300">
                      Phối hợp khử Phốt pho sinh học EBPR (PAOs) + lọc giữ bông AlPO₄ qua FRP 2472; ngày thường dùng Cấp 1, khi T-P đạt đỉnh 15 mg/L chỉnh cơ bơm ĐL-04 (10 L/h) lên Cấp 2.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Chlorine 70% (ChT02 → T07B/BH)</td>
                    <td className="px-2.5 py-2 text-center font-mono tabular-nums">0,528 kg/ng</td>
                    <td className="px-2.5 py-2 text-center font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {auditReport.recommendedChemicals.chlorineKgDay.toFixed(2).replace('.', ',')} kg/ng
                    </td>
                    <td className="px-3 py-2 text-[11.5px] text-slate-600 dark:text-slate-300">
                      Phù hợp (liều Clo hoạt tính ~7 mg/L); kiểm soát Clo dư sau bể T07B đạt 0,3–0,5 mg/L khi T&amp;C.
                    </td>
                  </tr>
                  <tr className={isDark ? 'bg-slate-800/60 font-semibold' : 'bg-slate-50 font-semibold'}>
                    <td className="px-3 py-2">Dự toán chi phí hóa chất/ngày</td>
                    <td className="px-2.5 py-2 text-center font-mono tabular-nums">
                      {auditReport.recommendedChemicals.consultantChemCostVndDay.toLocaleString('vi-VN')} đ
                    </td>
                    <td className="px-2.5 py-2 text-center font-mono tabular-nums text-sky-600 dark:text-sky-400">
                      {auditReport.recommendedChemicals.estimatedChemCostVndDay.toLocaleString('vi-VN')} đ
                    </td>
                    <td className="px-3 py-2 text-[11.5px] font-normal text-slate-600 dark:text-slate-300">
                      Cấp 1 ~1.240 đ/m³ (ngày thường 75–85% năm) · Cấp 2 ~
                      <strong className="font-mono">
                        {Math.round(
                          auditReport.recommendedChemicals.estimatedChemCostVndDay / auditInputs.qPeak
                        ).toLocaleString('vi-VN')}{' '}
                        VNĐ/m³
                      </strong>{' '}
                      ở kịch bản đang chọn (0% chi phí thay thiết bị).
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Table 4: Supermarket Fresh-Food Stress Test Simulation (COD 600 -> 650 -> 700 -> 750 -> 800 -> 850 mg/L) */}
          <section
            className={`p-4 rounded-md border space-y-3 ${
              isDark ? 'border-sky-800/70 bg-slate-900/50' : 'border-sky-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold">
                  Bảng 4. Mô Phỏng Chịu Tải Thực Tế Siêu Thị Có Sơ Chế Thịt, Cá, Hải Sản (COD 600 → 650 → 700 → 750 → 800 → 850 mg/L)
                </h4>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Đánh giá giới hạn chịu tải của cụm bể hiện hữu khi nước thải siêu thị tươi sống có BOD₅, TSS, NH₄-N, T-N, T-P và Dầu mỡ động thực vật (FOG 35–75 mg/L) cao hơn đề bài thiết kế (Q = 52,8 m³/ngày).
                </p>
              </div>

              <div
                className={`inline-flex rounded-md border p-0.5 text-xs shrink-0 ${
                  isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setStressMode('existing-plant')}
                  className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer ${
                    stressMode === 'existing-plant'
                      ? isDark
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-900 text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Cụm bể hiện hữu (5,8 m³ MBBR)
                </button>
                <button
                  type="button"
                  onClick={() => setStressMode('upgraded-media-grease')}
                  className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer ${
                    stressMode === 'upgraded-media-grease'
                      ? isDark
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-700 text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Nâng cấp không đập bể (7,6 m³ MBBR 55% + Tách mỡ tinh/DAF)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded">
              <table className="w-full min-w-[960px] table-fixed text-xs text-left border-collapse">
                <colgroup>
                  <col style={{ width: '16%' }} />
                  <col style={{ width: '16%' }} />
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '13%' }} />
                </colgroup>
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-2.5 py-2 font-semibold">Mức tải COD (Siêu thị)</th>
                    <th className="px-2 py-2 font-semibold">
                      Đầu vào thực tế
                      <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                        BOD · TSS · NH₄ · TN · TP · FOG
                      </div>
                    </th>
                    <th className="px-1.5 py-2 font-semibold text-center">
                      COD
                      <div className="text-[10px] font-normal text-slate-500">≤80</div>
                    </th>
                    <th className="px-1.5 py-2 font-semibold text-center">
                      BOD₅
                      <div className="text-[10px] font-normal text-slate-500">≤30</div>
                    </th>
                    <th className="px-1.5 py-2 font-semibold text-center">
                      NH₄
                      <div className="text-[10px] font-normal text-slate-500">≤6,0</div>
                    </th>
                    <th className="px-1.5 py-2 font-semibold text-center">
                      T-N
                      <div className="text-[10px] font-normal text-slate-500">≤25</div>
                    </th>
                    <th className="px-1.5 py-2 font-semibold text-center">
                      T-P
                      <div className="text-[10px] font-normal text-slate-500">≤4,0</div>
                    </th>
                    <th className="px-1.5 py-2 font-semibold text-center">
                      FOG
                      <div className="text-[10px] font-normal text-slate-500">≤10</div>
                    </th>
                    <th className="px-1.5 py-2 font-semibold text-center">
                      % AB04
                      <div className="text-[10px] font-normal text-slate-500">SNLR</div>
                    </th>
                    <th className="px-1.5 py-2 font-semibold text-center">Kết luận</th>
                    <th className="px-2 py-2 font-semibold text-center">Mô phỏng chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  {supermarketStressRows.map((row) => {
                    const fmt1 = (v: number) => v.toFixed(1).replace('.', ',');
                    const cellColor = (val: number, lim: number) =>
                      val > lim
                        ? 'text-rose-600 dark:text-rose-400 font-bold'
                        : val > lim * 0.85
                          ? 'text-amber-600 dark:text-amber-400 font-semibold'
                          : 'text-emerald-700 dark:text-emerald-400 font-semibold';

                    return (
                      <tr
                        key={row.tier.tierId}
                        className={
                          row.overallStatus === 'critical'
                            ? isDark
                              ? 'bg-rose-950/20'
                              : 'bg-rose-50/40'
                            : row.overallStatus === 'warning'
                              ? isDark
                                ? 'bg-amber-950/15'
                                : 'bg-amber-50/35'
                              : ''
                        }
                      >
                        <td className="px-2.5 py-2 break-words">
                          <div className="font-semibold">{row.tier.label}</div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                            {row.tier.context}
                          </div>
                        </td>
                        <td className="px-2 py-2 font-mono text-[10.5px] tabular-nums text-slate-600 dark:text-slate-300 leading-snug">
                          <div>
                            BOD {row.tier.bodIn} · TSS {row.tier.tssIn}
                          </div>
                          <div>
                            NH₄ {row.tier.nh4In} · TN {row.tier.tnIn}
                          </div>
                          <div>
                            TP {fmt1(row.tier.tpIn)} · <strong className="text-amber-700 dark:text-amber-400">FOG {row.tier.fogIn}</strong>
                          </div>
                        </td>
                        <td className={`px-1.5 py-2 text-center font-mono tabular-nums ${cellColor(row.codEff, 80)}`}>
                          {row.codEff.toFixed(0)}
                        </td>
                        <td className={`px-1.5 py-2 text-center font-mono tabular-nums ${cellColor(row.bodEff, 30)}`}>
                          {fmt1(row.bodEff)}
                        </td>
                        <td className={`px-1.5 py-2 text-center font-mono tabular-nums ${cellColor(row.nh4Eff, 6)}`}>
                          {fmt1(row.nh4Eff)}
                        </td>
                        <td className={`px-1.5 py-2 text-center font-mono tabular-nums ${cellColor(row.tnEff, 25)}`}>
                          {fmt1(row.tnEff)}
                        </td>
                        <td className={`px-1.5 py-2 text-center font-mono tabular-nums ${cellColor(row.tpEff, 4)}`}>
                          {fmt1(row.tpEff)}
                        </td>
                        <td className={`px-1.5 py-2 text-center font-mono tabular-nums ${cellColor(row.fogEff, 10)}`}>
                          {fmt1(row.fogEff)}
                        </td>
                        <td className="px-1.5 py-2 text-center font-mono text-[11px] tabular-nums">
                          <div
                            className={
                              row.blowerLoadPct > 100
                                ? 'text-rose-600 dark:text-rose-400 font-bold'
                                : row.blowerLoadPct > 90
                                  ? 'text-amber-600 dark:text-amber-400 font-semibold'
                                  : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            }
                          >
                            {row.blowerLoadPct.toFixed(0)}%
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {row.snlr.toFixed(2).replace('.', ',')} g/m²
                          </div>
                        </td>
                        <td className="px-1.5 py-2 text-center">{renderStatusBadge(row.overallStatus)}</td>
                        <td className="px-2 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleSelectScenario(row.effectiveInputs)}
                            className="px-2 py-1 text-[11px] font-semibold rounded border border-sky-500/50 text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Nạp tải này ↑
                          </button>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 text-left leading-tight">
                            {row.bottleneckNote}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div
              className={`px-3 py-2.5 rounded border text-xs leading-relaxed ${
                isDark
                  ? 'border-slate-700 bg-slate-900/80 text-slate-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              <strong className="text-slate-900 dark:text-white">Nhận định ngưỡng chịu tải thực tế siêu thị tươi sống:</strong>{' '}
              (1) <strong>Cụm bể hiện hữu (5,8 m³ MBBR + Quy trình T&amp;C Bypass)</strong> vận hành an toàn đạt 8/8 chuẩn A đến mức{' '}
              <strong>COD 650–700 mg/L</strong> (BOD 310, NH₄ 62, FOG 45 mg/L), tuy nhiên tại COD 700 máy thổi khí AB04 đã chạm 102% trần oxy. Từ{' '}
              <strong>COD ≥ 750 mg/L</strong> trở lên (FOG ≥ 55, NH₄ ≥ 68 mg/L), mỡ bám màng MBBR cản truyền oxy gây quá tải AB04 (111–132%) và làm vượt Cột A ở NH₄-N, T-N, FOG (và COD ở mức 850).{' '}
              (2) <strong>Phương án nâng cấp không đập bể</strong> (bổ sung +1,8 m³ MBBR vào T04 lên 55% + lắp bể tách mỡ tinh/DAF cục bộ tại khu sơ chế thịt/cá/hải sản) giải cứu hoàn toàn mức{' '}
              <strong>COD 750–800 mg/L</strong> đạt chuẩn A; riêng mức cực đoan <strong>COD 850 mg/L</strong> kéo dài cần nâng thêm máy thổi khí AB04 lên 3,0–3,7 kW.
            </div>
          </section>
        </div>
      ) : (
        /* ==================== MODE B: UNIFIED CONSULTANT MEMO + OPERATION PLAN ==================== */
        <div className="space-y-5">
          {/* Key Engineering Design Metrics */}
          <div
            className={`grid grid-cols-2 md:grid-cols-4 gap-3 p-3.5 rounded-md border ${
              isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Lưu lượng đỉnh / Thiết kế</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                {PROCESS_EXECUTIVE_METRICS.qPeakM3Day.toFixed(1)} m³/ng ·{' '}
                {PROCESS_EXECUTIVE_METRICS.qHourlyDesign.toFixed(2)} m³/h
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Tải lượng BOD5 / Amoni</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                {PROCESS_EXECUTIVE_METRICS.bodLoadKgDay} kg BOD · {PROCESS_EXECUTIVE_METRICS.nh4LoadKgDay} kg N
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Tổng V hữu ích 9 ngăn bể</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                {PROCESS_EXECUTIVE_METRICS.totalUsefulVolumeM3} m³ (HRT {PROCESS_EXECUTIVE_METRICS.totalHydraulicRetentionH} h)
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Tổng khí cấp &amp; Khởi động</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-sky-600 dark:text-sky-400">
                {PROCESS_EXECUTIVE_METRICS.totalAirM3H} m³/h · 100% DOL
              </div>
            </div>
          </div>

          {/* Quick Stage Filter — wrapping cleanly */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveStageId('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeStageId === 'all'
                  ? isDark
                    ? 'bg-sky-600 border-sky-500 text-white'
                    : 'bg-slate-900 border-slate-900 text-white'
                  : isDark
                    ? 'border-slate-700 text-slate-300 hover:text-white'
                    : 'border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              Toàn bộ 08 hạng mục thiết kế &amp; vận hành
            </button>
            {UNIT_PROCESS_CALCULATIONS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setActiveStageId(u.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeStageId === u.id
                    ? isDark
                      ? 'bg-sky-600 border-sky-500 text-white'
                      : 'bg-slate-900 border-slate-900 text-white'
                    : isDark
                      ? 'border-slate-700 text-slate-300 hover:text-white'
                      : 'border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {u.stageNum}. {u.title.split('(')[1]?.replace(')', '') || 'Cơ sở thiết kế'}
              </button>
            ))}
          </div>

          {/* Unit Process Calculation Sheets */}
          <div className="space-y-5">
            {visibleUnits.map((unit) => (
              <section
                key={unit.id}
                className={`p-4 rounded-md border space-y-3 ${
                  isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold">
                      {unit.stageNum}. {unit.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {unit.roleSummary}
                    </p>
                  </div>
                  {onSelectEntity && (
                    <button
                      type="button"
                      onClick={() => onSelectEntity(unit.entityId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-sky-500/40 text-sky-600 dark:text-sky-400 hover:bg-sky-500/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Xem trên 3D</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded">
                  <table className="w-full min-w-[780px] table-fixed text-xs text-left border-collapse">
                    <colgroup>
                      <col style={{ width: '21%' }} />
                      <col style={{ width: '20%' }} />
                      <col style={{ width: '23%' }} />
                      <col style={{ width: '16%' }} />
                      <col style={{ width: '20%' }} />
                    </colgroup>
                    <thead>
                      <tr
                        className={
                          isDark
                            ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                            : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                        }
                      >
                        <th className="px-3 py-2 font-semibold">Thông số Thiết kế &amp; Vận hành</th>
                        <th className="px-2.5 py-2 font-semibold">Công thức</th>
                        <th className="px-2.5 py-2 font-semibold">Thay số thực tế</th>
                        <th className="px-2.5 py-2 font-semibold">Kết quả thiết kế</th>
                        <th className="px-3 py-2 font-semibold">Tiêu chuẩn kiểm chứng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                      {unit.checks.map((chk) => (
                        <tr key={chk.label}>
                          <td className="px-3 py-2 font-medium break-words">{chk.label}</td>
                          <td className="px-2.5 py-2 font-mono text-[11px] text-slate-600 dark:text-slate-300 break-words">
                            {chk.formula}
                          </td>
                          <td className="px-2.5 py-2 font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300 break-words">
                            {chk.substitution}
                          </td>
                          <td className="px-2.5 py-2 font-mono font-semibold tabular-nums text-sky-600 dark:text-sky-400 break-words">
                            {chk.result}
                          </td>
                          <td className="px-3 py-2 break-words">
                            <span className="inline-flex items-start gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{chk.criterion}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div
                  className={`px-3 py-2 rounded text-xs leading-relaxed border ${
                    isDark
                      ? 'border-sky-900/60 bg-sky-950/30 text-slate-200'
                      : 'border-sky-200 bg-sky-50/70 text-slate-700'
                  }`}
                >
                  <span className="font-semibold text-sky-700 dark:text-sky-300">
                    Ghi chú kỹ thuật vận hành:{' '}
                  </span>
                  {unit.expertNote}
                </div>
              </section>
            ))}
          </div>

          {/* T&C Bypass Calibration Table (No VFD Architecture) */}
          <section
            className={`p-4 rounded-md border space-y-3 ${
              isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'
            }`}
          >
            <div>
              <h4 className="text-sm font-semibold">
                09. Quy Trình T&amp;C Cân Chỉnh Lưu Lượng Bằng Đường Ống Bypass (Không Dùng Biến Tần)
              </h4>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Do công suất từng thiết bị nhỏ (0,20 – 2,20 kW), toàn bộ hệ thống sử dụng khởi động trực tiếp DOL
                chạy cố định 50 Hz nhằm tối ưu chi phí đầu tư, giảm nhiệt phát sinh trong tủ điện và nâng cao độ tin cậy.
                Việc khống chế đúng lưu lượng thiết kế được thực hiện bằng cụm đường ống bypass hồi lưu gắn van tiết lưu tay
                có chốt khóa vị trí trong giai đoạn chạy thử T&amp;C:
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded">
              <table className="w-full min-w-[820px] table-fixed text-xs text-left border-collapse">
                <colgroup>
                  <col style={{ width: '17%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '21%' }} />
                  <col style={{ width: '37%' }} />
                </colgroup>
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-2.5 py-2 font-semibold">Thiết bị</th>
                    <th className="px-2.5 py-2 font-semibold">Khởi động</th>
                    <th className="px-2.5 py-2 font-semibold">Q bơm → Q thiết kế</th>
                    <th className="px-2.5 py-2 font-semibold">Cơ cấu Bypass T&amp;C</th>
                    <th className="px-3 py-2 font-semibold">Phương pháp cân chỉnh khi T&amp;C</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  {BYPASS_CALIBRATION_SPECS.map((b) => (
                    <tr key={b.pumpCode}>
                      <td className="px-2.5 py-2 break-words">
                        {onSelectEntity ? (
                          <button
                            type="button"
                            onClick={() => onSelectEntity(b.entityId)}
                            className="font-mono font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{b.pumpCode}</span>
                            <ArrowUpRight className="w-3 h-3 opacity-70 shrink-0" />
                          </button>
                        ) : (
                          <span className="font-mono font-semibold">{b.pumpCode}</span>
                        )}
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {b.tankName}
                        </div>
                      </td>
                      <td className="px-2.5 py-2 font-mono text-[11px] break-words">
                        <div>{b.powerKw}</div>
                        <div className="text-slate-500 dark:text-slate-400 mt-0.5">{b.starterType}</div>
                      </td>
                      <td className="px-2.5 py-2 font-mono text-[11px] tabular-nums break-words">
                        <div className="text-slate-500">{b.ratedPumpQ}</div>
                        <div className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                          → {b.targetDesignQ}
                        </div>
                      </td>
                      <td className="px-2.5 py-2 text-[11px] break-words">
                        <div className="font-medium leading-snug">{b.bypassPipe}</div>
                        <div className="text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {b.instrumentCheck}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 break-words">
                        {b.tcProcedure}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

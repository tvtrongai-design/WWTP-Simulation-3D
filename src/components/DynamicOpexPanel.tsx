import React, { useMemo, useState } from 'react';
import {
  Download,
  RotateCcw,
  SlidersHorizontal,
  Zap,
  FlaskConical,
  TrendingDown,
  Clock,
} from 'lucide-react';
import { ThemeMode } from '../data/wwtpData';
import {
  buildDynamicOpexHtml,
  DAY_PROFILES,
  DayProfileId,
  DEFAULT_OPEX_CONFIG,
  OpexSimulationConfig,
  PlantOpMode,
  simulateDailyOpex,
  simulateMonthlyAnnualOpex,
  TARIFF_PRESETS,
  TariffPresetId,
} from '../utils/dynamicOpexCalculator';

interface DynamicOpexPanelProps {
  theme: ThemeMode;
}

type ChartViewMode = 'cost' | 'hydraulic' | 'concentration';

function fmtVnd(val: number): string {
  return Math.round(val).toLocaleString('vi-VN');
}

function fmtNum(val: number, decimals = 1): string {
  return val.toFixed(decimals).replace('.', ',');
}

function fmtMillion(val: number): string {
  return `${(val / 1_000_000).toFixed(2).replace('.', ',')} tr`;
}

export const DynamicOpexPanel: React.FC<DynamicOpexPanelProps> = ({ theme }) => {
  const isDark = theme === 'dark-studio';
  const [config, setConfig] = useState<OpexSimulationConfig>(() => ({
    ...DEFAULT_OPEX_CONFIG,
    tariff: { ...DEFAULT_OPEX_CONFIG.tariff },
    chemPrices: { ...DEFAULT_OPEX_CONFIG.chemPrices },
    monthlyMix: { ...DEFAULT_OPEX_CONFIG.monthlyMix },
  }));
  const [chartView, setChartView] = useState<ChartViewMode>('cost');
  const [hoveredHour, setHoveredHour] = useState<number | null>(19);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const daily = useMemo(() => simulateDailyOpex(config), [config]);
  const monthly = useMemo(() => simulateMonthlyAnnualOpex(config), [config]);

  const activeHourPoint = daily.hourly[hoveredHour ?? 19] ?? daily.hourly[19];

  const handleSelectTariffPreset = (presetId: TariffPresetId) => {
    const preset = TARIFF_PRESETS.find((t) => t.presetId === presetId) ?? TARIFF_PRESETS[0];
    setConfig((prev) => ({
      ...prev,
      tariff: { ...preset, vatPct: prev.tariff.vatPct },
    }));
  };

  const handleExportHtml = () => {
    const html = buildDynamicOpexHtml(config);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DuToan_OPEX_Dong_24h_${config.dayProfileId}_MMQN1025.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleReset = () => {
    setConfig({
      ...DEFAULT_OPEX_CONFIG,
      tariff: { ...DEFAULT_OPEX_CONFIG.tariff },
      chemPrices: { ...DEFAULT_OPEX_CONFIG.chemPrices },
      monthlyMix: { ...DEFAULT_OPEX_CONFIG.monthlyMix },
    });
  };

  const surface = isDark
    ? 'bg-slate-900/70 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const mutedSurface = isDark
    ? 'bg-slate-900/40 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const tableHead = isDark
    ? 'bg-slate-800/90 text-slate-200 border-b border-slate-700'
    : 'bg-slate-100 text-slate-800 border-b border-slate-200';
  const rowDivide = isDark ? 'divide-slate-800' : 'divide-slate-200';
  const inputCls = isDark
    ? 'w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded border border-slate-700 bg-slate-950 text-slate-100 focus:outline-none focus:border-sky-500'
    : 'w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-sky-600';

  // Chart geometry
  const svgW = 860;
  const svgH = 250;
  const padL = 52;
  const padR = 46;
  const padT = 20;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const colW = plotW / 24;

  // Scales for each chart view
  const maxHourCost = Math.max(
    10000,
    ...daily.hourly.map((p) => p.totalCostVnd)
  ) * 1.12;
  const maxHourFlow = Math.max(
    5.5,
    ...daily.hourly.map((p) => Math.max(p.qInM3H, p.qXlM3H))
  ) * 1.15;
  const maxCodScale = Math.max(
    800,
    ...daily.hourly.map((p) => p.codRaw)
  ) * 1.1;
  const maxNh4Scale = Math.max(
    100,
    ...daily.hourly.map((p) => p.nh4Raw)
  ) * 1.15;

  const xCenter = (h: number) => padL + (h + 0.5) * colW;

  const polylinePath = (values: number[], maxVal: number) =>
    values
      .map((v, i) => {
        const x = xCenter(i);
        const y = padT + plotH - (Math.min(maxVal, Math.max(0, v)) / maxVal) * plotH;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="space-y-6">
      {/* Header & Action Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <h3 className="text-base font-bold tracking-tight">
            Dự toán Chi phí Vận hành Động (Điện &amp; Hóa chất theo Biểu đồ tải lượng 24 giờ)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Tính tích phân từng khung giờ (00h–23h) theo đặc thù xả thải TTTM &amp; Siêu thị mở cửa 15,5h
            (07:00–22:30), mô phỏng xáo trộn CSTR bể điều hòa T02, chu kỳ chạy phao thực tế của bơm (WP01B, WP02,
            FP07A, WP07B), biểu giá điện EVN 3 khung giờ và cơ cấu ngày thường / cuối tuần / lễ trong tháng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              showAdvanced
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-sky-600 dark:border-sky-600'
                : isDark
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Tùy chỉnh đơn giá &amp; cơ cấu tháng
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Mặc định
          </button>
          <button
            type="button"
            onClick={handleExportHtml}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-sky-600 hover:bg-sky-700 text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất Dự toán OPEX (.html)
          </button>
        </div>
      </div>

      {/* Interactive Control Strip */}
      <div className={`p-4 rounded-lg border space-y-3.5 ${mutedSurface}`}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Control 1: Operating Mode */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              1. Chế độ vận hành thiết bị &amp; châm hóa chất
            </div>
            <div className={`grid grid-cols-3 gap-1 p-1 rounded-md ${isDark ? 'bg-slate-950' : 'bg-slate-200/75'}`}>
              {(
                [
                  { id: 'actual-float', label: 'Phao thực tế' },
                  { id: 'plc-eco', label: 'Tối ưu PLC' },
                  { id: 'static-table52', label: 'Tĩnh Bảng 5.2' },
                ] as Array<{ id: PlantOpMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, opMode: m.id }))}
                  className={`px-2 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap truncate ${
                    config.opMode === m.id
                      ? isDark
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Control 2: EVN Electricity Tariff */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              2. Biểu giá EVN từ 01/11/2026 (QĐ 2892/963 · VAT {config.tariff.vatPct}%)
            </div>
            <div className={`grid grid-cols-2 gap-1 p-1 rounded-md ${isDark ? 'bg-slate-950' : 'bg-slate-200/75'}`}>
              {(
                [
                  { id: 'evn-commercial', label: 'KD Trung áp+' },
                  { id: 'flat-custom', label: '1 giá cố định' },
                ] as Array<{ id: TariffPresetId; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTariffPreset(t.id)}
                  className={`px-2 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap truncate ${
                    config.tariff.presetId === t.id
                      ? isDark
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Control 3: Day Profile Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span>3. Kịch bản ngày phân tích chi tiết 24h</span>
              <label className="inline-flex items-center gap-1.5 font-normal cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.isSundayTariff}
                  onChange={(e) => setConfig((prev) => ({ ...prev, isSundayTariff: e.target.checked }))}
                  className="rounded border-slate-400"
                />
                <span>Biểu giá Chủ nhật</span>
              </label>
            </div>
            <select
              value={config.dayProfileId}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, dayProfileId: e.target.value as DayProfileId }))
              }
              className={inputCls}
            >
              {DAY_PROFILES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} — Q = {fmtNum(p.totalFlowM3, 1)} m³ · COD TB {p.avgCodIn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Day Profile Description Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
          <span>{daily.profile.description}</span>
          <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
            TB theo lưu lượng: COD {daily.profile.avgCodIn} · BOD₅ {daily.profile.avgBodIn} · NH₄{' '}
            {daily.profile.avgNh4In} · T-P {fmtNum(daily.profile.avgTpIn, 1)} mg/L
          </span>
        </div>

        {/* Collapsible Advanced Tariff / Chemical / Monthly Mix Editor */}
        {showAdvanced && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold">Đơn giá điện EVN (VNĐ/kWh trước VAT)</div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Cao điểm (5h · 17h30–22h30)
                  <input
                    type="number"
                    min={500}
                    max={10000}
                    step={50}
                    value={config.tariff.peakVndKwh}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        tariff: { ...prev.tariff, peakVndKwh: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Bình thường (13h)
                  <input
                    type="number"
                    min={500}
                    max={10000}
                    step={50}
                    value={config.tariff.normalVndKwh}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        tariff: { ...prev.tariff, normalVndKwh: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Thấp điểm (6h · 00h–06h)
                  <input
                    type="number"
                    min={500}
                    max={10000}
                    step={50}
                    value={config.tariff.offPeakVndKwh}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        tariff: { ...prev.tariff, offPeakVndKwh: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Thuế VAT (%)
                  <select
                    value={config.tariff.vatPct}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        tariff: { ...prev.tariff, vatPct: Number(e.target.value) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  >
                    <option value={0}>0% (Chưa VAT)</option>
                    <option value={8}>8% (Hiện hành)</option>
                    <option value={10}>10% (Chuẩn)</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold">Đơn giá 04 Hóa chất (VNĐ/kg)</div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Mật rỉ (ChT01)
                  <input
                    type="number"
                    step={500}
                    value={config.chemPrices.molassesVndKg}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        chemPrices: { ...prev.chemPrices, molassesVndKg: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Na₂CO₃ 99% (ChT03)
                  <input
                    type="number"
                    step={500}
                    value={config.chemPrices.na2co3VndKg}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        chemPrices: { ...prev.chemPrices, na2co3VndKg: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  PAC 30% (ChT04)
                  <input
                    type="number"
                    step={500}
                    value={config.chemPrices.pacVndKg}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        chemPrices: { ...prev.chemPrices, pacVndKg: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Chlorine 70% (ChT02)
                  <input
                    type="number"
                    step={1000}
                    value={config.chemPrices.chlorineVndKg}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        chemPrices: { ...prev.chemPrices, chlorineVndKg: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold">Cơ cấu ngày/tháng &amp; Độ kiềm nước cấp</div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Ngày thường (ng/th)
                  <input
                    type="number"
                    min={0}
                    max={31}
                    value={config.monthlyMix.weekdayDays}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        monthlyMix: { ...prev.monthlyMix, weekdayDays: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Cuối tuần (ng/th)
                  <input
                    type="number"
                    min={0}
                    max={31}
                    value={config.monthlyMix.weekendDays}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        monthlyMix: { ...prev.monthlyMix, weekendDays: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Lễ / Siêu thị đỉnh (ng)
                  <input
                    type="number"
                    min={0}
                    max={31}
                    value={config.monthlyMix.holidayDays}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        monthlyMix: { ...prev.monthlyMix, holidayDays: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Alk nước cấp (mg/L)
                  <input
                    type="number"
                    min={80}
                    max={250}
                    step={5}
                    value={config.alkIn}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, alkIn: Math.max(60, Number(e.target.value) || 165) }))
                    }
                    className={`mt-0.5 ${inputCls}`}
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4 Key KPI Cards (Full-Width 4-Column Strip) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className={`p-3.5 rounded-lg border ${surface}`}>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Ngân sách tháng thực tế ({monthly.totalDays} ngày)
          </div>
          <div className="mt-1 text-lg font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
            {fmtVnd(monthly.monthlyTotalVnd)} đ
          </div>
          <div className="mt-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Điện {fmtMillion(monthly.monthlyElecVnd)} · HC {fmtMillion(monthly.monthlyChemVnd)} · Năm{' '}
            {fmtMillion(monthly.annualTotalVnd)}
          </div>
        </div>

        <div className={`p-3.5 rounded-lg border ${surface}`}>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Suất chi phí bình quân tháng
          </div>
          <div className="mt-1 text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {fmtVnd(monthly.blendedVndM3)} đ/m³
          </div>
          <div className="mt-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Điện {fmtVnd(monthly.blendedElecVndM3)} đ + HC {fmtVnd(monthly.blendedChemVndM3)} đ ·{' '}
            {fmtNum(monthly.blendedKwhM3, 2)} kWh/m³
          </div>
        </div>

        <div className={`p-3.5 rounded-lg border ${surface}`}>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Ngày đang chọn ({daily.profile.shortLabel})
          </div>
          <div className="mt-1 text-lg font-bold font-mono tabular-nums">
            {fmtVnd(daily.totals.totalOpexVndDay)} đ/ng
          </div>
          <div className="mt-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Điện {fmtNum(daily.totals.totalKwhDay, 1)} kWh ({fmtNum(daily.totals.elecSharePct, 0)}%) · HC{' '}
            {fmtVnd(daily.totals.chemCostVndDay)} đ ({fmtNum(daily.totals.chemSharePct, 0)}%)
          </div>
        </div>

        <div className={`p-3.5 rounded-lg border ${surface}`}>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            So với tính tĩnh 24/24h (190,1 kWh + tải đỉnh)
          </div>
          <div
            className={`mt-1 text-lg font-bold font-mono tabular-nums ${
              monthly.monthlySavingVsStaticVnd >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {monthly.monthlySavingVsStaticVnd >= 0 ? 'Giảm ' : 'Tăng '}
            {fmtMillion(Math.abs(monthly.monthlySavingVsStaticVnd))}/th
          </div>
          <div className="mt-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {fmtNum(Math.abs(monthly.monthlySavingPct), 1)}% thực tế hơn · Chênh{' '}
            {fmtMillion(Math.abs(monthly.annualSavingVsStaticVnd))}/năm
          </div>
        </div>
      </div>

      {/* Section 1: 24-Hour Interactive Diurnal Profile Chart */}
      <div className={`p-4 rounded-lg border space-y-3 ${surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold">
              01. Biểu đồ Diễn biến 24 giờ ({daily.profile.label})
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Di chuột hoặc chạm vào từng cột giờ (00h–23h) để xem chính xác lưu lượng, mức bể T02, nồng độ vào sinh học,
              điện năng và 04 hóa chất tại khung giờ đó.
            </p>
          </div>
          <div className={`flex items-center gap-1 p-1 rounded-md ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>
            {(
              [
                { id: 'cost', label: 'Chi phí Điện + HC (đ/h)' },
                { id: 'hydraulic', label: 'Lưu lượng & Mức T02' },
                { id: 'concentration', label: 'Cắt đỉnh COD & NH₄' },
              ] as Array<{ id: ChartViewMode; label: string }>
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setChartView(v.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  chartView === v.id
                    ? isDark
                      ? 'bg-sky-600 text-white'
                      : 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Hover Readout Strip */}
        <div
          className={`px-3 py-2 rounded-md border text-[11px] flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono tabular-nums ${mutedSurface}`}
        >
          <span className="font-sans font-semibold text-xs">
            Khung {activeHourPoint.label}–{String((activeHourPoint.hour + 1) % 24).padStart(2, '0')}h ·{' '}
            {activeHourPoint.periodLabel} ·{' '}
            <span
              className={
                activeHourPoint.dominantTariff === 'peak'
                  ? 'text-rose-600 dark:text-rose-400'
                  : activeHourPoint.dominantTariff === 'offpeak'
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-sky-600 dark:text-sky-400'
              }
            >
              EVN{' '}
              {activeHourPoint.dominantTariff === 'peak'
                ? 'Cao điểm'
                : activeHourPoint.dominantTariff === 'offpeak'
                  ? 'Thấp điểm'
                  : 'Bình thường'}{' '}
              ({fmtVnd(activeHourPoint.effectiveVndKwh)} đ/kWh)
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-slate-600 dark:text-slate-300">
            <span>
              Q_vào {fmtNum(activeHourPoint.qInM3H, 2)} → Q_xl {fmtNum(activeHourPoint.qXlM3H, 2)} m³/h (V_T02{' '}
              {fmtNum(activeHourPoint.vT02M3, 1)} m³)
            </span>
            <span>·</span>
            <span>
              COD {fmtNum(activeHourPoint.codRaw, 0)}→{fmtNum(activeHourPoint.codToBio, 0)} · NH₄{' '}
              {fmtNum(activeHourPoint.nh4Raw, 0)}→{fmtNum(activeHourPoint.nh4ToBio, 0)} mg/L
            </span>
            <span>·</span>
            <span className="font-semibold text-sky-600 dark:text-sky-400">
              Điện {fmtNum(activeHourPoint.kwhTotal, 2)} kWh ({fmtVnd(activeHourPoint.elecCostVnd)} đ)
            </span>
            <span>·</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              HC {fmtVnd(activeHourPoint.chemCostVnd)} đ
            </span>
          </div>
        </div>

        {/* SVG 24-Hour Chart */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full min-w-[680px] h-auto select-none"
            role="img"
            aria-label="Biểu đồ 24 giờ tải lượng và chi phí vận hành"
          >
            {/* EVN Tariff Background Bands */}
            {daily.hourly.map((pt, i) => {
              const x = padL + i * colW;
              const fill =
                pt.dominantTariff === 'peak'
                  ? isDark
                    ? 'rgba(225, 29, 72, 0.13)'
                    : 'rgba(225, 29, 72, 0.08)'
                  : pt.dominantTariff === 'offpeak'
                    ? isDark
                      ? 'rgba(13, 148, 136, 0.12)'
                      : 'rgba(13, 148, 136, 0.07)'
                    : 'transparent';
              return (
                <rect
                  key={`bg-${i}`}
                  x={x}
                  y={padT}
                  width={colW}
                  height={plotH}
                  fill={fill}
                />
              );
            })}

            {/* Horizontal Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const y = padT + plotH * (1 - frac);
              const leftLabel =
                chartView === 'cost'
                  ? `${Math.round((maxHourCost * frac) / 1000)}k`
                  : chartView === 'hydraulic'
                    ? fmtNum(maxHourFlow * frac, 1)
                    : `${Math.round(maxCodScale * frac)}`;
              const rightLabel =
                chartView === 'hydraulic'
                  ? `${Math.round(28 * frac)} m³`
                  : chartView === 'concentration'
                    ? `${Math.round(maxNh4Scale * frac)}`
                    : '';
              return (
                <g key={`grid-${frac}`}>
                  <line
                    x1={padL}
                    x2={svgW - padR}
                    y1={y}
                    y2={y}
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                    strokeWidth={1}
                  />
                  <text
                    x={padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    fontSize={10}
                    fill={isDark ? '#94a3b8' : '#64748b'}
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {leftLabel}
                  </text>
                  {rightLabel && (
                    <text
                      x={svgW - padR + 6}
                      y={y + 3}
                      textAnchor="start"
                      fontSize={10}
                      fill={isDark ? '#94a3b8' : '#64748b'}
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {rightLabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* View 1: Stacked Hourly Electricity + Chemical Cost Bars */}
            {chartView === 'cost' &&
              daily.hourly.map((pt, i) => {
                const barW = colW * 0.66;
                const x = padL + i * colW + (colW - barW) / 2;
                const elecH = (pt.elecCostVnd / maxHourCost) * plotH;
                const chemH = (pt.chemCostVnd / maxHourCost) * plotH;
                const yElec = padT + plotH - elecH;
                const yChem = yElec - chemH;
                const elecColor =
                  pt.dominantTariff === 'peak'
                    ? '#e11d48'
                    : pt.dominantTariff === 'offpeak'
                      ? '#0d9488'
                      : '#0284c7';
                const isActive = (hoveredHour ?? 19) === i;
                return (
                  <g key={`cost-${i}`}>
                    <rect
                      x={x}
                      y={yElec}
                      width={barW}
                      height={Math.max(0, elecH)}
                      fill={elecColor}
                      opacity={isActive ? 1 : 0.82}
                      rx={1.5}
                    />
                    <rect
                      x={x}
                      y={yChem}
                      width={barW}
                      height={Math.max(0, chemH)}
                      fill="#16a34a"
                      opacity={isActive ? 1 : 0.88}
                      rx={1.5}
                    />
                  </g>
                );
              })}

            {/* View 2: Hydraulic Q_in vs Q_xl & T02 Volume Buffer */}
            {chartView === 'hydraulic' && (
              <>
                {daily.hourly.map((pt, i) => {
                  const barW = colW * 0.62;
                  const x = padL + i * colW + (colW - barW) / 2;
                  const qH = (pt.qInM3H / maxHourFlow) * plotH;
                  const isActive = (hoveredHour ?? 19) === i;
                  return (
                    <rect
                      key={`qin-${i}`}
                      x={x}
                      y={padT + plotH - qH}
                      width={barW}
                      height={Math.max(0, qH)}
                      fill="#0284c7"
                      opacity={isActive ? 0.88 : 0.55}
                      rx={1.5}
                    />
                  );
                })}
                {/* Q_xl treated flow line (WP02) */}
                <path
                  d={polylinePath(
                    daily.hourly.map((p) => p.qXlM3H),
                    maxHourFlow
                  )}
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth={2.5}
                />
                {/* V_T02 stored volume line (Right axis 0..28 m3) */}
                <path
                  d={polylinePath(
                    daily.hourly.map((p) => p.vT02M3),
                    28
                  )}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                />
                {/* T02 Max capacity reference 27.26 m3 */}
                <line
                  x1={padL}
                  x2={svgW - padR}
                  y1={padT + plotH - (27.26 / 28) * plotH}
                  y2={padT + plotH - (27.26 / 28) * plotH}
                  stroke="#dc2626"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  opacity={0.65}
                />
              </>
            )}

            {/* View 3: COD & NH4 Raw vs Equalized T02 Outlet */}
            {chartView === 'concentration' && (
              <>
                <path
                  d={polylinePath(
                    daily.hourly.map((p) => p.codRaw),
                    maxCodScale
                  )}
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={1.75}
                  strokeDasharray="4 3"
                  opacity={0.75}
                />
                <path
                  d={polylinePath(
                    daily.hourly.map((p) => p.codToBio),
                    maxCodScale
                  )}
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={2.5}
                />
                <path
                  d={polylinePath(
                    daily.hourly.map((p) => p.nh4Raw),
                    maxNh4Scale
                  )}
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth={1.75}
                  strokeDasharray="4 3"
                  opacity={0.75}
                />
                <path
                  d={polylinePath(
                    daily.hourly.map((p) => p.nh4ToBio),
                    maxNh4Scale
                  )}
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth={2.5}
                />
              </>
            )}

            {/* Interactive Hover Columns & X-Axis Hour Labels */}
            {daily.hourly.map((pt, i) => {
              const x = padL + i * colW;
              const isActive = (hoveredHour ?? 19) === i;
              return (
                <g
                  key={`hit-${i}`}
                  onMouseEnter={() => setHoveredHour(i)}
                  onClick={() => setHoveredHour(i)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <rect
                      x={x}
                      y={padT}
                      width={colW}
                      height={plotH}
                      fill={isDark ? 'rgba(56, 189, 248, 0.10)' : 'rgba(15, 23, 42, 0.05)'}
                      stroke={isDark ? '#38bdf8' : '#0f172a'}
                      strokeWidth={1}
                      strokeDasharray="2 2"
                    />
                  )}
                  <rect x={x} y={padT} width={colW} height={plotH + padB} fill="transparent" />
                  {(i % 2 === 0 || isActive) && (
                    <text
                      x={x + colW / 2}
                      y={svgH - 12}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={isActive ? 700 : 500}
                      fill={
                        isActive
                          ? isDark
                            ? '#38bdf8'
                            : '#0f172a'
                          : isDark
                            ? '#94a3b8'
                            : '#64748b'
                      }
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {pt.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Clean Typographic Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          {chartView === 'cost' && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" /> Điện Cao điểm EVN (5h · 17h30–22h30)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-sky-600 inline-block" /> Điện Bình thường (13h)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-teal-600 inline-block" /> Điện Thấp điểm (6h · 00h–06h)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-green-600 inline-block" /> Hóa chất giờ (04 loại)
              </span>
            </div>
          )}
          {chartView === 'hydraulic' && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-sky-600/70 inline-block" /> Lưu lượng vào Q_vào (m³/h)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-green-600 inline-block" /> Bơm xử lý đều Q_xl (WP02)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-amber-600 inline-block" /> Mức tích lũy bể T02 (trục phải, max{' '}
                {fmtNum(daily.totals.maxVT02M3, 1)} / 27,26 m³)
              </span>
            </div>
          )}
          {chartView === 'concentration' && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-sky-600 inline-block" /> COD vào sinh học (nét đứt: COD thô, đỉnh{' '}
                {fmtNum(daily.totals.peakCodRaw, 0)} → {fmtNum(daily.totals.peakCodBio, 0)} mg/L)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-rose-600 inline-block" /> NH₄ vào sinh học (trục phải, đỉnh{' '}
                {fmtNum(daily.totals.peakNh4Raw, 0)} → {fmtNum(daily.totals.peakNh4Bio, 0)} mg/L)
              </span>
            </div>
          )}
          <span>Nền hồng nhạt: Giờ Cao điểm EVN (17h30–22h30 T2–T7) · Nền xanh lục nhạt: Giờ Thấp điểm 00h–06h</span>
        </div>
      </div>

      {/* Section 2: Monthly & Annual Blended Budget Table */}
      <div className={`p-4 rounded-lg border space-y-3 ${surface}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold">
              02. Tổng hợp Ngân sách Vận hành Tháng ({monthly.totalDays} ngày hỗn hợp) &amp; Năm (365 ngày)
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Ghép đúng cơ cấu vận hành thực tế của TTTM ({config.monthlyMix.weekdayDays} ngày thường +{' '}
              {config.monthlyMix.weekendDays} cuối tuần có tính giảm giá điện Chủ nhật + {config.monthlyMix.holidayDays}{' '}
              ngày lễ/siêu thị cao điểm).
            </p>
          </div>
          <span className="text-xs font-mono font-semibold tabular-nums text-sky-600 dark:text-sky-400">
            Tổng lưu lượng tháng: {fmtNum(monthly.monthlyFlowM3, 1)} m³ · {fmtNum(monthly.annualFlowM3, 0)} m³/năm
          </span>
        </div>

        <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className={tableHead}>
                <th className="px-3 py-2 text-left font-semibold">Nhóm ngày vận hành</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Ngày/th</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Q (m³/ng)</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">kWh/ng</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Tiền điện/ng</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Hóa chất/ng</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Tổng/ng</th>
                <th className="px-3 py-2 text-right font-semibold whitespace-nowrap">Suất (đ/m³)</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${rowDivide} font-mono tabular-nums`}>
              <tr>
                <td className="px-3 py-2 font-sans">
                  <div className="font-medium">Ngày thường (Thứ 2 – Thứ 5)</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    COD TB 455 · NH₄ 38 · T-P 10,8 mg/L
                  </div>
                </td>
                <td className="px-2.5 py-2 text-right">{config.monthlyMix.weekdayDays}</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(monthly.weekdayResult.totals.flowM3Day, 1)}</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(monthly.weekdayResult.totals.totalKwhDay, 1)}</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.weekdayResult.totals.elecCostVndDay)} đ</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.weekdayResult.totals.chemCostVndDay)} đ</td>
                <td className="px-2.5 py-2 text-right font-semibold">
                  {fmtVnd(monthly.weekdayResult.totals.totalOpexVndDay)} đ
                </td>
                <td className="px-3 py-2 text-right">{fmtVnd(monthly.weekdayResult.totals.totalOpexVndM3)} đ</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans">
                  <div className="font-medium">Cuối tuần (Thứ 6 – Chủ nhật)</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    COD TB 585 · NH₄ 49 · T-P 14,2 mg/L (Chủ nhật không tính giá Cao điểm)
                  </div>
                </td>
                <td className="px-2.5 py-2 text-right">{config.monthlyMix.weekendDays}</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(monthly.weekendResult.totals.flowM3Day, 1)}</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(monthly.weekendResult.totals.totalKwhDay, 1)}</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.weekendResult.totals.elecCostVndDay)} đ</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.weekendResult.totals.chemCostVndDay)} đ</td>
                <td className="px-2.5 py-2 text-right font-semibold">
                  {fmtVnd(monthly.weekendResult.totals.totalOpexVndDay)} đ
                </td>
                <td className="px-3 py-2 text-right">{fmtVnd(monthly.weekendResult.totals.totalOpexVndM3)} đ</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans">
                  <div className="font-medium">Ngày Lễ / Tết / Siêu thị tươi sống cực đại</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    COD TB 735 · NH₄ 61 (đỉnh 92) · T-P 17,5 · FOG 48 mg/L
                  </div>
                </td>
                <td className="px-2.5 py-2 text-right">{config.monthlyMix.holidayDays}</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(monthly.holidayResult.totals.flowM3Day, 1)}</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(monthly.holidayResult.totals.totalKwhDay, 1)}</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.holidayResult.totals.elecCostVndDay)} đ</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.holidayResult.totals.chemCostVndDay)} đ</td>
                <td className="px-2.5 py-2 text-right font-semibold">
                  {fmtVnd(monthly.holidayResult.totals.totalOpexVndDay)} đ
                </td>
                <td className="px-3 py-2 text-right">{fmtVnd(monthly.holidayResult.totals.totalOpexVndM3)} đ</td>
              </tr>
              <tr className={isDark ? 'bg-slate-800/70' : 'bg-slate-100/90'}>
                <td className="px-3 py-2.5 font-sans font-bold">
                  TỔNG THÁNG THỰC TẾ ({monthly.totalDays} NGÀY)
                </td>
                <td className="px-2.5 py-2.5 text-right font-bold">{monthly.totalDays}</td>
                <td className="px-2.5 py-2.5 text-right font-bold">{fmtNum(monthly.monthlyFlowM3, 0)} m³</td>
                <td className="px-2.5 py-2.5 text-right font-bold">{fmtNum(monthly.monthlyKwh, 0)} kWh</td>
                <td className="px-2.5 py-2.5 text-right font-bold text-sky-600 dark:text-sky-400">
                  {fmtVnd(monthly.monthlyElecVnd)} đ
                </td>
                <td className="px-2.5 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                  {fmtVnd(monthly.monthlyChemVnd)} đ
                </td>
                <td className="px-2.5 py-2.5 text-right font-bold">
                  {fmtVnd(monthly.monthlyTotalVnd)} đ
                </td>
                <td className="px-3 py-2.5 text-right font-bold">{fmtVnd(monthly.blendedVndM3)} đ</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans font-semibold text-slate-600 dark:text-slate-300">
                  DỰ TOÁN CẢ NĂM (365 NGÀY)
                </td>
                <td className="px-2.5 py-2 text-right">365</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(monthly.annualFlowM3, 0)} m³</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(monthly.annualKwh, 0)} kWh</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.annualElecVnd)} đ</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.annualChemVnd)} đ</td>
                <td className="px-2.5 py-2 text-right font-bold text-sky-600 dark:text-sky-400">
                  {fmtVnd(monthly.annualTotalVnd)} đ
                </td>
                <td className="px-3 py-2 text-right">{fmtVnd(monthly.blendedVndM3)} đ</td>
              </tr>
              <tr className="text-slate-500 dark:text-slate-400">
                <td className="px-3 py-2 font-sans">
                  Đối chiếu: Tính tĩnh 30 ngày (190,13 kWh/ng + Hóa chất tải đỉnh cố định)
                </td>
                <td className="px-2.5 py-2 text-right">{monthly.totalDays}</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(52.8 * monthly.totalDays, 0)} m³</td>
                <td className="px-2.5 py-2 text-right">{fmtNum(190.13 * monthly.totalDays, 0)} kWh</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.staticMonthlyElecVnd)} đ</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.staticMonthlyChemConstVnd)} đ</td>
                <td className="px-2.5 py-2 text-right">{fmtVnd(monthly.staticMonthlyTotalVnd)} đ</td>
                <td className="px-3 py-2 text-right">
                  {fmtVnd(monthly.staticMonthlyTotalVnd / (52.8 * monthly.totalDays))} đ
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: 4-Shift Breakdown (6h shifts showing how load drives cost) */}
      <div className={`p-4 rounded-lg border space-y-3 ${surface}`}>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <h4 className="text-sm font-semibold">
            03. Phân bổ Chi phí Điện &amp; 04 Hóa chất theo 4 Ca tải trong ngày ({daily.profile.shortLabel})
          </h4>
        </div>

        <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className={tableHead}>
                <th className="px-3 py-2 text-left font-semibold">Ca vận hành (6 giờ)</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Q_xl (m³)</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">COD / NH₄ / TP vào T03</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Điện (kWh · đ)</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Mật rỉ (kg)</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Na₂CO₃ (kg)</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">PAC (kg)</th>
                <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Clo 70% (kg)</th>
                <th className="px-3 py-2 text-right font-semibold whitespace-nowrap">Tổng ca (đ)</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${rowDivide} font-mono tabular-nums`}>
              {daily.shifts.map((s) => (
                <tr key={s.shiftKey}>
                  <td className="px-3 py-2 font-sans">
                    <div className="font-medium">{s.shiftLabel}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{s.hoursRange}</div>
                  </td>
                  <td className="px-2.5 py-2 text-right">{fmtNum(s.flowM3, 1)}</td>
                  <td className="px-2.5 py-2 text-right text-slate-600 dark:text-slate-300">
                    {fmtNum(s.avgCodBio, 0)} / {fmtNum(s.avgNh4Bio, 1)} / {fmtNum(s.avgTpBio, 1)}
                  </td>
                  <td className="px-2.5 py-2 text-right">
                    <div>{fmtNum(s.elecKwh, 1)} kWh</div>
                    <div className="text-[11px] text-sky-600 dark:text-sky-400">{fmtVnd(s.elecCostVnd)} đ</div>
                  </td>
                  <td className="px-2.5 py-2 text-right">{fmtNum(s.molassesKg, 2)}</td>
                  <td className="px-2.5 py-2 text-right">{fmtNum(s.na2co3Kg, 2)}</td>
                  <td className="px-2.5 py-2 text-right">{fmtNum(s.pacKg, 2)}</td>
                  <td className="px-2.5 py-2 text-right">{fmtNum(s.chlorineKg, 2)}</td>
                  <td className="px-3 py-2 text-right font-semibold">
                    <div>{fmtVnd(s.totalCostVnd)} đ</div>
                    <div className="text-[11px] font-normal text-emerald-600 dark:text-emerald-400">
                      HC: {fmtVnd(s.chemCostVnd)} đ
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 4: Detailed Equipment Power & Chemical Stoichiometric Integration */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* 4A: Electricity by 12 Equipment Groups */}
        <div className={`xl:col-span-7 p-4 rounded-lg border space-y-3 ${surface}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h4 className="text-sm font-semibold">
                04A. Điện năng 12 nhóm thiết bị (Chu kỳ phao &amp; 3 khung giờ EVN)
              </h4>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
              {fmtNum(daily.totals.totalKwhDay, 1)} kWh/ng · {fmtVnd(daily.totals.elecCostVndDay)} đ/ng
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span>
              Cao điểm: <strong className="text-rose-600 dark:text-rose-400">{fmtNum(daily.totals.kwhPeak, 1)} kWh</strong>
            </span>
            <span>·</span>
            <span>
              Bình thường: <strong className="text-sky-600 dark:text-sky-400">{fmtNum(daily.totals.kwhNormal, 1)} kWh</strong>
            </span>
            <span>·</span>
            <span>
              Thấp điểm: <strong className="text-teal-600 dark:text-teal-400">{fmtNum(daily.totals.kwhOffPeak, 1)} kWh</strong>
            </span>
            <span>·</span>
            <span>
              Giá điện BQ thực tế: <strong>{fmtVnd(daily.totals.weightedAvgVndKwh)} đ/kWh</strong>
            </span>
          </div>

          <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className={tableHead}>
                  <th className="px-2.5 py-2 text-left font-semibold">Thiết bị</th>
                  <th className="px-2 py-2 text-right font-semibold whitespace-nowrap">kW ĐM</th>
                  <th className="px-2 py-2 text-right font-semibold whitespace-nowrap">Giờ tĩnh → Thực</th>
                  <th className="px-2 py-2 text-right font-semibold whitespace-nowrap">kWh thực (Tĩnh)</th>
                  <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">Tiền điện/ng</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${rowDivide} font-mono tabular-nums`}>
                {daily.equipmentRows.map((eq) => (
                  <tr key={eq.stt}>
                    <td className="px-2.5 py-1.5 font-sans">
                      <div className="font-medium leading-snug">
                        {eq.name} <span className="font-mono text-[11px] text-slate-400">({eq.code})</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{eq.controlNote}</div>
                    </td>
                    <td className="px-2 py-1.5 text-right">{fmtNum(eq.ratedKw, 2)}</td>
                    <td className="px-2 py-1.5 text-right whitespace-nowrap">
                      <span className="text-slate-400">{fmtNum(eq.staticHours, 1)}h → </span>
                      <span className="font-semibold">{fmtNum(eq.actualHours, 1)}h</span>
                    </td>
                    <td className="px-2 py-1.5 text-right whitespace-nowrap">
                      <span className="font-semibold">{fmtNum(eq.actualKwh, 1)}</span>{' '}
                      <span className="text-[11px] text-slate-400">({fmtNum(eq.staticKwh, 1)})</span>
                    </td>
                    <td className="px-2.5 py-1.5 text-right font-semibold whitespace-nowrap">
                      {fmtVnd(eq.costVndDay)} đ
                    </td>
                  </tr>
                ))}
                <tr className={isDark ? 'bg-slate-800/70 font-bold' : 'bg-slate-100 font-bold'}>
                  <td className="px-2.5 py-2 font-sans" colSpan={3}>
                    Tổng cộng (Đã lược bỏ bơm WP03 tiết kiệm 9,60 kWh/ng)
                  </td>
                  <td className="px-2 py-2 text-right whitespace-nowrap">
                    {fmtNum(daily.totals.totalKwhDay, 1)} ({fmtNum(daily.staticComparison.staticKwhDay, 1)})
                  </td>
                  <td className="px-2.5 py-2 text-right text-sky-600 dark:text-sky-400 whitespace-nowrap">
                    {fmtVnd(daily.totals.elecCostVndDay)} đ
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 4B: 4 Chemicals Dynamic Stoichiometric Integration */}
        <div className={`xl:col-span-5 p-4 rounded-lg border space-y-3 ${surface}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-sm font-semibold">04B. Tích phân 04 Hóa chất theo giờ</h4>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {fmtVnd(daily.totals.chemCostVndDay)} đ/ng · {fmtVnd(daily.totals.chemVndM3)} đ/m³
            </span>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Thay vì nhân 1 định mức tĩnh cho cả 24 giờ, lượng hóa chất được tích phân theo đúng nồng độ tức thời ra khỏi
            bể điều hòa T02 (đối chiếu với Định mức Cấp 1 Bảng 5.3 ={' '}
            <span className="font-mono tabular-nums font-medium">
              {fmtVnd(daily.staticComparison.staticChemTier1VndDay)} đ/ng
            </span>
            ).
          </p>

          <div className="space-y-2.5">
            {daily.chemicalRows.map((c) => {
              const share =
                daily.totals.chemCostVndDay > 0
                  ? Math.round((c.dynamicVndDay / daily.totals.chemCostVndDay) * 100)
                  : 0;
              return (
                <div
                  key={c.id}
                  className={`p-3 rounded-md border ${mutedSurface} space-y-1.5`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold">
                        {c.name}{' '}
                        <span className="font-mono text-[11px] font-normal text-slate-400">({c.tankCode})</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{c.dosingNote}</div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="text-xs font-bold">{fmtVnd(c.dynamicVndDay)} đ/ng</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {fmtVnd(c.specificVndM3)} đ/m³
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span>
                      Thực tế: <strong className="text-slate-800 dark:text-slate-200">{fmtNum(c.dynamicKgDay, 2)} kg/ng</strong>{' '}
                      ({fmtNum(c.specificKgM3, 3)} kg/m³) · Tĩnh 5.3: {fmtNum(c.staticTier1Kg, 2)} kg
                    </span>
                    <span>
                      {share}% HC · {Math.round(c.peakHourSharePct)}% ở ca 11h–22h
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded transition-all duration-200"
                      style={{ width: `${Math.min(100, Math.max(2, share))}%`, backgroundColor: c.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`p-3 rounded-md border text-[11px] leading-relaxed ${mutedSurface} text-slate-600 dark:text-slate-300`}>
            <strong className="text-slate-800 dark:text-slate-100">Phạm vi dự toán OPEX:</strong> Bao gồm 100% tiền điện
            động lực (12 nhóm thiết bị) và 04 hóa chất công nghệ theo tải lượng biến thiên. Chưa bao gồm nhân công vận
            hành kiêm nhiệm kỹ thuật tòa nhà, vật tư thay thế định kỳ và chi phí xe bồn hút bùn bể T06 (~10–11 m³/lần,
            chu kỳ 45–60 ngày ở chế độ thường hoặc 30–40 ngày khi đầy tải).
          </div>
        </div>
      </div>
    </div>
  );
};

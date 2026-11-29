import {
  CAMERA_PRESETS,
  CHEMICAL_TABLE,
  ConcreteMode,
  EQUIPMENT_ITEMS,
  PIPE_LEGEND,
  POWER_TABLE,
  PROJECT_INFO,
  TANKS,
  ThemeMode,
  WATER_QUALITY_TABLE,
} from '../data/wwtpData';
import {
  BYPASS_CALIBRATION_SPECS,
  UNIT_PROCESS_CALCULATIONS,
} from '../data/boqAndProcessData';
import { ANNOTATION_CATEGORIES, FieldAnnotation } from '../types/annotations';
import {
  DistanceMeasurement,
  MeasureUnit,
  formatDistanceValue,
  formatSignedElevationDelta,
} from '../types/measurements';
import {
  AUDIT_SCENARIOS,
  AuditInputParams,
  AuditStatus,
  runIndependentProcessAudit,
  runSupermarketStressMatrix,
} from './independentProcessAudit';
import {
  DEFAULT_OPEX_CONFIG,
  simulateDailyOpex,
  simulateMonthlyAnnualOpex,
} from './dynamicOpexCalculator';

function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtNum(val: number, decimals = 1): string {
  return val.toFixed(decimals).replace('.', ',');
}

function fmtVnd(val: number): string {
  return Math.round(val).toLocaleString('vi-VN');
}

function auditStatusBadgeHtml(status: AuditStatus): string {
  if (status === 'pass') {
    return '<span class="badge badge-green">Đạt an toàn</span>';
  }
  if (status === 'warning') {
    return '<span class="badge badge-amber">Lưu ý T&amp;C</span>';
  }
  return '<span class="badge badge-red">Vượt / Cảnh báo</span>';
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(''));
}

export function downloadHtmlFile(filename: string, htmlContent: string): void {
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const CONCRETE_MODE_LABELS: Record<ConcreteMode, string> = {
  xray: 'X-Ray xuyên thấu kết cấu',
  cutaway: 'Cắt dọc trục 7-7',
  solid: 'Bê tông đặc hoàn chỉnh',
};

export interface TechnicalReportExportParams {
  snapshotDataUrl: string | null;
  activePresetLabel: string;
  concreteMode: ConcreteMode;
  theme: ThemeMode;
  measurements: DistanceMeasurement[];
  measureUnit: MeasureUnit;
  annotations: FieldAnnotation[];
  auditScenario?: AuditInputParams;
}

export function buildTechnicalReportHtml(params: TechnicalReportExportParams): string {
  const {
    snapshotDataUrl,
    activePresetLabel,
    concreteMode,
    measurements,
    measureUnit,
    annotations,
    auditScenario,
  } = params;

  const exportedAtLabel = new Date().toLocaleString('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

  // Single authoritative final Peer-Review Report integrating Consultant Rev 12.11B clarifications
  const activeScenario = auditScenario ?? AUDIT_SCENARIOS[0];
  const auditReport = runIndependentProcessAudit(activeScenario);
  const stressExisting = runSupermarketStressMatrix('existing-plant');
  const stressUpgraded = runSupermarketStressMatrix('upgraded-media-grease');

  // Dynamic 24-hour load-based OPEX summary (real float duty cycles + EVN 3-tier TOU + 30-day blended mix)
  const opexMonthly = simulateMonthlyAnnualOpex(DEFAULT_OPEX_CONFIG);
  const opexPeakDay = simulateDailyOpex(DEFAULT_OPEX_CONFIG, 'design-rev1211b', false);

  // Key Consultant Rev 12.11B clarifications consolidated from design memo
  const clarificationStage = UNIT_PROCESS_CALCULATIONS.find((s) => s.stageNum === '08');

  const tankRowsHtml = TANKS.map((t) => {
    const badge = t.isUpdated1211
      ? '<span class="badge badge-sky">Tự chảy tràn (Bỏ WP03)</span>'
      : '';
    return `
      <tr>
        <td class="mono bold">${escapeHtml(t.code)}</td>
        <td>
          <div class="bold">${escapeHtml(t.name)} ${badge}</div>
          <div class="muted small">${escapeHtml(t.hydraulicsNote)}</div>
        </td>
        <td class="mono num">${t.lengthMm.toLocaleString('vi-VN')} × ${t.widthMm.toLocaleString('vi-VN')}</td>
        <td class="mono num">${t.wlM.toFixed(2)} m</td>
        <td class="mono num bold">${t.volumeM3.toFixed(2)} m³</td>
        <td class="mono">${escapeHtml(t.hrtLabel)}</td>
      </tr>`;
  }).join('');

  const wlBarsHtml = TANKS.map((t) => {
    const pct = Math.round((t.wlM / 3.2) * 100);
    return `
      <div class="wl-col">
        <div class="wl-top mono">${t.wlM.toFixed(2)}m</div>
        <div class="wl-track">
          <div class="wl-fill ${t.id === 'T03' ? 'wl-fill-hi' : ''}" style="height:${pct}%">
            <span>${t.volumeM3.toFixed(1)}</span>
          </div>
        </div>
        <div class="wl-code mono">${escapeHtml(t.code)}</div>
      </div>`;
  }).join('');

  const equipRowsHtml = EQUIPMENT_ITEMS.map(
    (eq) => `
      <tr>
        <td class="mono bold">${escapeHtml(eq.code)}</td>
        <td>
          <div class="bold">${escapeHtml(eq.name)}</div>
          <div class="muted small">${escapeHtml(eq.specs)}</div>
        </td>
        <td>${escapeHtml(eq.location)}</td>
        <td>${escapeHtml(eq.quantity)}</td>
        <td class="mono">${escapeHtml(eq.powerKw)}</td>
      </tr>`
  ).join('');

  const wqStageRowsHtml = WATER_QUALITY_TABLE.map(
    (row) => `
      <tr>
        <td>${escapeHtml(row.parameter)} <span class="muted">(${escapeHtml(row.unit)})</span></td>
        <td class="mono num">${escapeHtml(row.inlet)}</td>
        <td class="mono num">${escapeHtml(row.afterT01)}</td>
        <td class="mono num">${escapeHtml(row.afterT02)}</td>
        <td class="mono num">${escapeHtml(row.afterT03)}</td>
        <td class="mono num">${escapeHtml(row.afterT04)}</td>
        <td class="mono num">${escapeHtml(row.afterT05FT07)}</td>
        <td class="mono num bold text-sky">${escapeHtml(row.afterT07B)}</td>
        <td class="mono num bold text-emerald">${escapeHtml(row.qcvnLimit)}</td>
      </tr>`
  ).join('');

  const auditWqRowsHtml = auditReport.waterQualityComparison
    .map(
      (w) => `
      <tr>
        <td class="bold">${escapeHtml(w.parameter)} <span class="muted">(${escapeHtml(w.unit)})</span></td>
        <td class="mono num">${escapeHtml(w.inlet)}</td>
        <td class="mono num">${escapeHtml(w.consultantOut)}</td>
        <td class="mono num bold text-sky">${escapeHtml(w.independentOut)}</td>
        <td class="mono num bold text-emerald">${escapeHtml(w.qcvnLimit)}</td>
        <td class="center">${auditStatusBadgeHtml(w.status)}</td>
        <td class="small">${escapeHtml(w.auditComment)}</td>
      </tr>`
    )
    .join('');

  const auditCheckRowsHtml = auditReport.auditChecks
    .map(
      (c) => `
      <tr>
        <td class="mono bold text-sky">${escapeHtml(c.code)}</td>
        <td>
          <div class="bold">${escapeHtml(c.item)}</div>
          <div class="muted small">${escapeHtml(c.category)}</div>
        </td>
        <td class="small">${escapeHtml(c.consultantClaim)}</td>
        <td class="small">
          <div class="bold">${escapeHtml(c.independentResult)}</div>
          <div class="muted">Ngưỡng: ${escapeHtml(c.standardRange)}</div>
        </td>
        <td class="center">${auditStatusBadgeHtml(c.status)}</td>
        <td class="small">
          <div>${escapeHtml(c.finding)}</div>
          <div class="tc-note"><strong>Điều kiện T&amp;C:</strong> ${escapeHtml(c.recommendation)}</div>
        </td>
      </tr>`
    )
    .join('');

  const clarificationChecksHtml = (clarificationStage?.checks ?? [])
    .map(
      (ch) => `
      <tr>
        <td class="bold">${escapeHtml(ch.label)}</td>
        <td class="mono small">${escapeHtml(ch.formula)}</td>
        <td class="small">${escapeHtml(ch.substitution)}</td>
        <td class="bold text-sky small">${escapeHtml(ch.result)}</td>
        <td class="small">${escapeHtml(ch.criterion)}</td>
      </tr>`
    )
    .join('');

  const bypassRowsHtml = BYPASS_CALIBRATION_SPECS.map(
    (b) => `
      <tr>
        <td class="mono bold text-sky">${escapeHtml(b.pumpCode)}</td>
        <td>
          <div class="bold">${escapeHtml(b.tankName)}</div>
          <div class="muted small">${escapeHtml(b.powerKw)} · ${escapeHtml(b.starterType)}</div>
        </td>
        <td class="mono small">${escapeHtml(b.targetDesignQ)}</td>
        <td class="small">${escapeHtml(b.bypassPipe)}</td>
        <td class="small">${escapeHtml(b.tcProcedure)}</td>
      </tr>`
  ).join('');

  const stressRowsHtml = stressExisting
    .map((ex, idx) => {
      const up = stressUpgraded[idx];
      return `
      <tr>
        <td>
          <div class="bold">${escapeHtml(ex.tier.label)}</div>
          <div class="muted small">${escapeHtml(ex.tier.context)}</div>
        </td>
        <td class="mono num small">
          COD ${ex.tier.codIn} · BOD ${ex.tier.bodIn}<br/>
          NH₄ ${ex.tier.nh4In} · T-P ${ex.tier.tpIn} · FOG ${ex.tier.fogIn}
        </td>
        <td class="mono num small">
          NH₄: ${fmtNum(ex.nh4Eff, 1)} · T-N: ${fmtNum(ex.tnEff, 1)}<br/>
          T-P: ${fmtNum(ex.tpEff, 1)} · FOG: ${fmtNum(ex.fogEff, 1)} · Khí ${fmtNum(ex.blowerLoadPct, 0)}%<br/>
          ${auditStatusBadgeHtml(ex.overallStatus)}
        </td>
        <td class="mono num small">
          NH₄: ${fmtNum(up.nh4Eff, 1)} · T-N: ${fmtNum(up.tnEff, 1)}<br/>
          T-P: ${fmtNum(up.tpEff, 1)} · FOG: ${fmtNum(up.fogEff, 1)} · Khí ${fmtNum(up.blowerLoadPct, 0)}%<br/>
          ${auditStatusBadgeHtml(up.overallStatus)}
        </td>
      </tr>`;
    })
    .join('');

  const powerRowsHtml = POWER_TABLE.map(
    (p) => `
      <tr>
        <td class="mono num">${p.stt}</td>
        <td>${escapeHtml(p.name)} <span class="mono muted">(${escapeHtml(p.code)})</span></td>
        <td class="mono num">${p.runningQty}</td>
        <td class="mono num">${p.powerKw.toFixed(2)}</td>
        <td class="mono num">${p.hoursPerDay}</td>
        <td class="mono num bold">${p.kwhPerDay.toFixed(2)}</td>
      </tr>`
  ).join('');

  const chemRowsHtml = CHEMICAL_TABLE.map((c) => {
    const share = Math.round((c.costPerDayVnd / PROJECT_INFO.totalChemVnd) * 100);
    return `
      <tr>
        <td class="mono num">${c.stt}</td>
        <td>
          <span class="dot" style="background:${escapeHtml(c.color)}"></span>
          <span class="bold">${escapeHtml(c.name)}</span>
          <span class="mono muted">(${escapeHtml(c.tankCode)})</span>
        </td>
        <td class="mono num">${c.dosageKgM3.toFixed(3)}</td>
        <td class="mono num">${c.kgPerDay.toFixed(3)}</td>
        <td class="mono num">${c.unitPriceVnd.toLocaleString('vi-VN')} đ</td>
        <td class="mono num bold">${c.costPerDayVnd.toLocaleString('vi-VN')} đ (${share}%)</td>
      </tr>`;
  }).join('');

  const measurementsHtml =
    measurements.length === 0
      ? '<p class="empty">Chưa có phép đo khoảng cách 3D nào được ghi nhận khi xuất file.</p>'
      : `
      <table>
        <thead>
          <tr>
            <th>Mã</th>
            <th>Điểm A (X, Y, Z)</th>
            <th>Điểm B (X, Y, Z)</th>
            <th class="num">Khoảng cách 3D</th>
            <th class="num">Mặt bằng ΔXZ</th>
            <th class="num">Chênh cao ΔY</th>
          </tr>
        </thead>
        <tbody>
          ${measurements
            .map(
              (m) => `
            <tr>
              <td class="mono bold text-teal">M${m.index}</td>
              <td>
                <div class="bold">${escapeHtml(m.p1.zoneLabel)}</div>
                <div class="mono small muted">(${m.p1.position.map((v) => v.toFixed(2)).join(', ')}) m</div>
              </td>
              <td>
                <div class="bold">${escapeHtml(m.p2.zoneLabel)}</div>
                <div class="mono small muted">(${m.p2.position.map((v) => v.toFixed(2)).join(', ')}) m</div>
              </td>
              <td class="mono num bold">${escapeHtml(formatDistanceValue(m.distanceM, measureUnit))}</td>
              <td class="mono num">${escapeHtml(formatDistanceValue(m.horizDistM, measureUnit))}</td>
              <td class="mono num">${escapeHtml(formatSignedElevationDelta(m.dyM, measureUnit))}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>`;

  const annotationsHtml =
    annotations.length === 0
      ? '<p class="empty">Chưa có ghim ghi chú hiện trường 3D nào khi xuất file.</p>'
      : `
      <table>
        <thead>
          <tr>
            <th>Mã</th>
            <th>Phân loại</th>
            <th>Khu vực</th>
            <th>Nội dung ghi chú</th>
            <th>Người lập</th>
            <th>Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          ${annotations
            .map((a) => {
              const cat = ANNOTATION_CATEGORIES[a.category];
              return `
              <tr>
                <td class="mono bold">#${a.index}</td>
                <td><span class="dot" style="background:${escapeHtml(cat.color)}"></span>${escapeHtml(cat.label)}</td>
                <td>
                  <div class="bold">${escapeHtml(a.zoneLabel)}</div>
                  <div class="mono small muted">(${a.position.map((v) => v.toFixed(2)).join(', ')})</div>
                </td>
                <td>
                  <div class="bold">${escapeHtml(a.title)}</div>
                  ${a.note ? `<div class="muted small">${escapeHtml(a.note)}</div>` : ''}
                </td>
                <td>${escapeHtml(a.author || 'Kỹ sư')}</td>
                <td>${
                  a.resolved
                    ? '<span class="badge badge-green">Đã xử lý</span>'
                    : '<span class="badge badge-amber">Đang mở</span>'
                }</td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>`;

  const pipeLegendHtml = PIPE_LEGEND.map(
    (p) => `
      <div class="legend-item">
        <span class="legend-swatch" style="background:${escapeHtml(p.color)}"></span>
        <span>${escapeHtml(p.label)}</span>
      </div>`
  ).join('');

  const passWqCount = auditReport.waterQualityComparison.filter((w) => w.status === 'pass').length;
  const totalWqCount = auditReport.waterQualityComparison.length;

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Hồ sơ Thiết kế Công nghệ &amp; Báo cáo Thẩm tra Độc lập · ${escapeHtml(PROJECT_INFO.drawingCode)}</title>
  <style>
    :root {
      --bg: #f8fafc;
      --card: #ffffff;
      --border: #cbd5e1;
      --border-soft: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
      --sky: #0284c7;
      --teal: #0f766e;
      --emerald: #059669;
      --amber: #b45309;
      --rose: #be123c;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .container { max-width: 1180px; margin: 0 auto; }
    .topbar {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start;
      gap: 16px; background: var(--card); border: 1px solid var(--border);
      border-radius: 10px; padding: 18px 22px; margin-bottom: 16px;
    }
    .topbar h1 { margin: 0; font-size: 20px; font-weight: 700; }
    .topbar .sub { margin-top: 4px; font-size: 13px; color: var(--muted); }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .btn {
      border: 1px solid var(--border); background: #fff; color: var(--text);
      padding: 8px 14px; border-radius: 7px; font-size: 12px; font-weight: 600;
      cursor: pointer; text-decoration: none;
    }
    .btn-primary { background: var(--sky); border-color: var(--sky); color: #fff; }
    .btn-primary:hover { background: #0369a1; }
    .tabs {
      display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px;
    }
    .tab-btn {
      border: 1px solid var(--border); background: var(--card); color: var(--muted);
      padding: 7px 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .tab-btn.active { background: #0f172a; border-color: #0f172a; color: #fff; }
    .kpi-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px; margin-bottom: 16px;
    }
    .kpi {
      background: var(--card); border: 1px solid var(--border); border-radius: 9px; padding: 14px 16px;
    }
    .kpi-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); font-weight: 600; }
    .kpi-val { margin-top: 4px; font-size: 17px; font-weight: 700; color: var(--text); }
    .kpi-sub { margin-top: 2px; font-size: 11px; color: var(--muted); }
    .card {
      background: var(--card); border: 1px solid var(--border); border-radius: 10px;
      padding: 18px 20px; margin-bottom: 16px;
    }
    .card h2 {
      margin: 0 0 12px 0; font-size: 15px; font-weight: 700;
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;
      border-bottom: 1px solid var(--border-soft); padding-bottom: 8px;
    }
    .card h3 { margin: 14px 0 8px; font-size: 13.5px; font-weight: 700; color: #1e293b; }
    .verdict-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 10px; margin-bottom: 14px;
    }
    .verdict-box {
      background: #f8fafc; border: 1px solid var(--border-soft); border-radius: 8px; padding: 12px 14px;
      font-size: 12.5px;
    }
    .verdict-box.ok { background: #ecfdf5; border-color: #a7f3d0; }
    .tc-note {
      margin-top: 5px; padding-top: 4px; border-top: 1px dashed var(--border-soft); color: #334155;
    }
    .snapshot-wrap { text-align: center; }
    .snapshot-wrap img {
      max-width: 100%; max-height: 520px; border-radius: 8px;
      border: 1px solid var(--border-soft); display: block; margin: 0 auto;
    }
    .snapshot-caption { margin-top: 8px; font-size: 12px; color: var(--muted); }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { padding: 7px 9px; border-bottom: 1px solid var(--border-soft); text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 700; font-size: 11.5px; color: #334155; }
    .num { text-align: right; white-space: nowrap; }
    .center { text-align: center; white-space: nowrap; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
    .bold { font-weight: 600; }
    .small { font-size: 11.2px; }
    .muted { color: var(--muted); }
    .text-sky { color: var(--sky); }
    .text-teal { color: var(--teal); }
    .text-emerald { color: var(--emerald); }
    .badge {
      display: inline-block; padding: 1px 7px; border-radius: 4px; font-size: 10.5px; font-weight: 600;
    }
    .badge-sky { background: #e0f2fe; color: #0369a1; }
    .badge-green { background: #dcfce7; color: #166534; }
    .badge-amber { background: #fef3c7; color: #92400e; }
    .badge-red { background: #ffe4e6; color: #9f1239; }
    .dot {
      display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 6px; vertical-align: middle;
    }
    .wl-chart {
      display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 10px;
      align-items: end; height: 180px; padding: 12px 8px 4px; background: #f8fafc;
      border: 1px solid var(--border-soft); border-radius: 8px;
    }
    .wl-col { display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
    .wl-top { font-size: 10.5px; color: var(--sky); margin-bottom: 4px; }
    .wl-track { width: 100%; flex: 1; display: flex; align-items: flex-end; }
    .wl-fill {
      width: 100%; background: #0ea5e9; border-radius: 4px 4px 0 0;
      display: flex; align-items: flex-end; justify-content: center; padding-bottom: 4px;
      color: #fff; font-size: 10px; font-weight: 700;
    }
    .wl-fill-hi { background: #0284c7; }
    .wl-code { margin-top: 6px; font-size: 11px; font-weight: 700; }
    .legend-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px; margin-top: 10px; }
    .legend-item { display: flex; align-items: center; gap: 8px; font-size: 12px; }
    .legend-swatch { width: 16px; height: 6px; border-radius: 2px; flex-shrink: 0; }
    .empty { margin: 4px 0; font-size: 12.5px; color: var(--muted); font-style: italic; }
    .section.hidden { display: none; }
    .footer { text-align: center; font-size: 11.5px; color: var(--muted); margin-top: 20px; }
    @media print {
      body { background: #fff; padding: 0; }
      .tabs, .actions { display: none !important; }
      .section.hidden { display: block !important; }
      .card, .topbar, .kpi, tr { break-inside: avoid; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header class="topbar">
      <div>
        <h1>Hồ Sơ Thiết Kế Công Nghệ &amp; Báo Cáo Thẩm Tra Độc Lập — ${escapeHtml(PROJECT_INFO.itemName)}</h1>
        <div class="sub">
          ${escapeHtml(PROJECT_INFO.projectName)} · ${escapeHtml(PROJECT_INFO.address)}<br/>
          Chủ đầu tư: <strong>${escapeHtml(PROJECT_INFO.investor)}</strong> · Tư vấn thiết kế &amp; Nhà thầu: <strong>${escapeHtml(PROJECT_INFO.contractor)}</strong> · Hồ sơ: <span class="mono bold">${escapeHtml(PROJECT_INFO.drawingCode)}</span>
        </div>
      </div>
      <div class="actions">
        <span class="muted small">Xuất lúc: ${escapeHtml(exportedAtLabel)} · Hồ sơ phát hành chính thức</span>
        <button class="btn btn-primary" onclick="window.print()">In / Lưu PDF</button>
      </div>
    </header>

    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">Kết luận Thẩm tra Độc lập</div>
        <div class="kpi-val text-emerald">${auditReport.summary.passCount}/${auditReport.auditChecks.length} Hạng mục Đạt</div>
        <div class="kpi-sub">${passWqCount}/${totalWqCount} chỉ tiêu ${escapeHtml(PROJECT_INFO.waterStandard)} · Kèm đề xuất &amp; lưu ý T&amp;C</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Công suất &amp; Thủy lực</div>
        <div class="kpi-val">${escapeHtml(PROJECT_INFO.peakCapacity)}</div>
        <div class="kpi-sub">Danh định: ${escapeHtml(PROJECT_INFO.nominalCapacity)} · Qxl = ${escapeHtml(PROJECT_INFO.qxl)}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Cụm bể hợp khối BTCT</div>
        <div class="kpi-val mono">${escapeHtml(PROJECT_INFO.tankOuterDims)}</div>
        <div class="kpi-sub">${escapeHtml(PROJECT_INFO.slabElevations)}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Dự toán OPEX Động (30 ngày)</div>
        <div class="kpi-val mono">${fmtVnd(opexMonthly.monthlyTotalVnd)} đ/th</div>
        <div class="kpi-sub">Suất BQ ${fmtVnd(opexMonthly.blendedVndM3)} đ/m³ · Điện ${fmtNum(opexMonthly.blendedKwhM3, 2)} kWh/m³ (EVN 3 giá + 8% VAT)</div>
      </div>
    </div>

    <nav class="tabs" id="report-tabs">
      <button class="tab-btn active" data-filter="all">Tất cả nội dung</button>
      <button class="tab-btn" data-filter="audit">Thuyết minh TVTK &amp; Báo cáo Thẩm tra</button>
      <button class="tab-btn" data-filter="overview">Ảnh 3D, Cụm bể &amp; Thiết bị</button>
      <button class="tab-btn" data-filter="opex">OPEX Động 24h &amp; Cân chỉnh T&amp;C</button>
      <button class="tab-btn" data-filter="field">Đo 3D (${measurements.length}) &amp; Ghi chú (${annotations.length})</button>
    </nav>

    <!-- UNIFIED FINAL PROJECT DOSSIER: CONSULTANT DESIGN MEMO + INDEPENDENT PEER REVIEW -->
    <section class="card section" data-group="audit">
      <h2>
        <span>01. Báo Cáo Thẩm Tra Độc Lập — Ghi Nhận Thuyết Minh TVTK &amp; Đề Xuất Lưu Ý T&amp;C / Vận Hành</span>
        ${auditStatusBadgeHtml(auditReport.summary.overallVerdict)}
      </h2>
      <p class="small muted" style="margin-top:0;">
        Tài liệu tổng hợp toàn bộ <strong>Thuyết minh thiết kế &amp; dự trù vận hành thực tế</strong> của Tư vấn thiết kế (${escapeHtml(PROJECT_INFO.contractor)}) kết hợp kết quả kiểm chứng độc lập theo <em>Metcalf &amp; Eddy (5th Ed.) / WEF MOP 35</em> cùng các ý kiến, đề xuất và lưu ý T&amp;C / vận hành tại kịch bản chính thức: <strong>${escapeHtml(activeScenario.scenarioLabel)}</strong>.
      </p>

      <div class="verdict-grid">
        <div class="verdict-box ok">
          <div class="bold text-emerald">Kết luận tổng thể thẩm tra (${auditReport.summary.passCount}/${auditReport.auditChecks.length} hạng mục · ${passWqCount}/${totalWqCount} chỉ tiêu Cột A)</div>
          <div style="margin-top:4px;">${escapeHtml(auditReport.summary.headline)}</div>
        </div>
        <div class="verdict-box">
          <div class="bold">1. Kết luận kết cấu cụm bể &amp; công nghệ (T01–T07B)</div>
          <div style="margin-top:4px;">${escapeHtml(auditReport.summary.structuralVerdict)}</div>
        </div>
        <div class="verdict-box">
          <div class="bold">2. Kết luận khung hóa chất 2 cấp &amp; Điều kiện T&amp;C</div>
          <div style="margin-top:4px;">${escapeHtml(auditReport.summary.chemicalVerdict)}</div>
        </div>
      </div>

      <h3>1.1. Ghi Nhận Thuyết Minh TVTK &amp; Ý Kiến Thẩm Tra 08 Hạng Mục Công Nghệ (KT-01 → KT-08)</h3>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th style="width:58px;">Mã</th>
              <th style="width:170px;">Hạng mục thẩm tra</th>
              <th style="width:230px;">Nội dung thuyết minh &amp; dự trù vận hành (TVTK)</th>
              <th style="width:185px;">Kiểm chứng độc lập &amp; Ngưỡng</th>
              <th class="center" style="width:92px;">Kết quả</th>
              <th>Ý kiến thẩm tra, đề xuất &amp; lưu ý T&amp;C / vận hành</th>
            </tr>
          </thead>
          <tbody>${auditCheckRowsHtml}</tbody>
        </table>
      </div>

      <h3>1.2. Đối Chiếu Chất Lượng Nước Đầu Ra QCVN 14:2025/BTNMT Cột A (08 Chỉ Tiêu — Gồm FOG)</h3>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Chỉ tiêu</th>
              <th class="num">Đầu vào</th>
              <th class="num">Thuyết minh TVTK</th>
              <th class="num text-sky">Kiểm chứng độc lập</th>
              <th class="num text-emerald">QCVN 14 Cột A</th>
              <th class="center">Đánh giá</th>
              <th>Ghi nhận &amp; Nhận xét thẩm tra, lưu ý vận hành</th>
            </tr>
          </thead>
          <tbody>${auditWqRowsHtml}</tbody>
        </table>
      </div>

      ${
        clarificationChecksHtml
          ? `
      <h3>1.3. Tổng Hợp Nội Dung Thuyết Minh Thiết Kế &amp; Dự Trù Vận Hành Thực Tế (TVTK)</h3>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Hạng mục / Phương án vận hành</th>
              <th>Công thức / Cơ chế</th>
              <th>Diễn giải áp dụng thực tế</th>
              <th>Thông số khóa thiết kế</th>
              <th>Tiêu chí kiểm soát</th>
            </tr>
          </thead>
          <tbody>${clarificationChecksHtml}</tbody>
        </table>
      </div>`
          : ''
      }
    </section>

    <section class="card section" data-group="audit">
      <h2>
        <span>02. Mô Phỏng Biên Chịu Tải Thực Tế Siêu Thị Sơ Chế Thịt, Cá, Hải Sản (COD 600 → 850 mg/L)</span>
        <span class="small muted">Đối chiếu Cụm bể hiện hữu (5,8 m³ MBBR) vs. Nâng cấp không đập bể (7,6 m³ MBBR + Tách mỡ tinh)</span>
      </h2>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th style="width:220px;">Mức tải siêu thị &amp; Bối cảnh</th>
              <th class="num">Thông số đầu vào (mg/L)</th>
              <th class="num">Cụm bể hiện hữu (5,8 m³ MBBR · AB04 112,7 m³/h)</th>
              <th class="num">Nâng cấp không đập bể (7,6 m³ MBBR 55% + Tách mỡ tinh/DAF)</th>
            </tr>
          </thead>
          <tbody>${stressRowsHtml}</tbody>
        </table>
      </div>
    </section>

    ${
      snapshotDataUrl
        ? `
    <section class="card section" data-group="overview">
      <h2>
        <span>03. Ảnh Chụp Hiện Trạng Mô Hình 3D</span>
        <span class="small muted">${escapeHtml(activePresetLabel)} · ${escapeHtml(CONCRETE_MODE_LABELS[concreteMode])}</span>
      </h2>
      <div class="snapshot-wrap">
        <img src="${snapshotDataUrl}" alt="Ảnh chụp mô hình 3D HTXLNT ${escapeHtml(PROJECT_INFO.drawingCode)}" />
        <div class="snapshot-caption">Góc nhìn xuất trực tiếp từ mô hình 3D BIM/P&amp;ID tại thời điểm xuất báo cáo.</div>
      </div>
      <div class="legend-grid">${pipeLegendHtml}</div>
    </section>`
        : ''
    }

    <section class="card section" data-group="overview">
      <h2>
        <span>04. Bậc Thang Thủy Lực (WL), Thông Số 9 Ngăn Bể &amp; Diễn Biến Từng Công Đoạn</span>
        <span class="small muted">Tự chảy tràn T03 (2,95m) → T04 (2,90m) → T05 (2,80m)</span>
      </h2>
      <div class="wl-chart">${wlBarsHtml}</div>
      <div style="margin-top:14px; overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Mã bể</th>
              <th>Chức năng &amp; Thủy lực</th>
              <th class="num">Dài × Rộng (mm)</th>
              <th class="num">Mực nước WL</th>
              <th class="num">Thể tích hữu dụng</th>
              <th>HRT</th>
            </tr>
          </thead>
          <tbody>${tankRowsHtml}</tbody>
        </table>
      </div>

      <h3>4.1. Cân Bằng Vật Chất Theo Từng Ngăn Bể (Bảng 4.3 — Thuyết Minh Thiết Kế)</h3>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Chỉ tiêu</th>
              <th class="num">Đầu vào</th>
              <th class="num">T01A/B</th>
              <th class="num">T02</th>
              <th class="num">T03</th>
              <th class="num">T04</th>
              <th class="num">T05+FT07</th>
              <th class="num text-sky">Sau T07B</th>
              <th class="num text-emerald">QCVN 14 Cột A</th>
            </tr>
          </thead>
          <tbody>${wqStageRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section class="card section" data-group="overview">
      <h2><span>05. Danh Mục Thiết Bị Chính &amp; Hạ Tầng</span></h2>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Mã</th>
              <th>Thiết bị &amp; Thông số kỹ thuật</th>
              <th>Vị trí lắp đặt</th>
              <th>Số lượng</th>
              <th>Công suất / Áp lực</th>
            </tr>
          </thead>
          <tbody>${equipRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section class="card section" data-group="opex">
      <h2>
        <span>06. Dự Toán Chi Phí Vận Hành Động (24 giờ · EVN 3 Khung Giờ) &amp; Thông Số Cân Chỉnh Bypass T&amp;C</span>
        <span class="mono small text-sky bold">${fmtVnd(opexMonthly.monthlyTotalVnd)} đ/tháng · ${fmtVnd(opexMonthly.blendedVndM3)} đ/m³</span>
      </h2>

      <h3>6.1. Tổng Hợp Ngân Sách Vận Hành Động Tháng Hỗn Hợp (30 ngày: 17 ngày thường + 11 cuối tuần + 2 ngày lễ)</h3>
      <div style="overflow-x:auto; margin-bottom:14px;">
        <table>
          <thead>
            <tr>
              <th>Nhóm ngày vận hành</th>
              <th class="num">Số ngày/th</th>
              <th class="num">Lưu lượng (m³/ng)</th>
              <th class="num">Điện (kWh/ng)</th>
              <th class="num">Tiền điện (đ/ng)</th>
              <th class="num">Tiền hóa chất (đ/ng)</th>
              <th class="num">Tổng OPEX (đ/ng)</th>
              <th class="num">Suất (đ/m³)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="bold">Ngày thường (T2–T5)</td>
              <td class="mono num">${DEFAULT_OPEX_CONFIG.monthlyMix.weekdayDays}</td>
              <td class="mono num">${fmtNum(opexMonthly.weekdayResult.totals.flowM3Day, 1)}</td>
              <td class="mono num">${fmtNum(opexMonthly.weekdayResult.totals.totalKwhDay, 1)}</td>
              <td class="mono num">${fmtVnd(opexMonthly.weekdayResult.totals.elecCostVndDay)} đ</td>
              <td class="mono num">${fmtVnd(opexMonthly.weekdayResult.totals.chemCostVndDay)} đ</td>
              <td class="mono num bold">${fmtVnd(opexMonthly.weekdayResult.totals.totalOpexVndDay)} đ</td>
              <td class="mono num">${fmtVnd(opexMonthly.weekdayResult.totals.totalOpexVndM3)} đ</td>
            </tr>
            <tr>
              <td class="bold">Cuối tuần (T6–CN)</td>
              <td class="mono num">${DEFAULT_OPEX_CONFIG.monthlyMix.weekendDays}</td>
              <td class="mono num">${fmtNum(opexMonthly.weekendResult.totals.flowM3Day, 1)}</td>
              <td class="mono num">${fmtNum(opexMonthly.weekendResult.totals.totalKwhDay, 1)}</td>
              <td class="mono num">${fmtVnd(opexMonthly.weekendResult.totals.elecCostVndDay)} đ</td>
              <td class="mono num">${fmtVnd(opexMonthly.weekendResult.totals.chemCostVndDay)} đ</td>
              <td class="mono num bold">${fmtVnd(opexMonthly.weekendResult.totals.totalOpexVndDay)} đ</td>
              <td class="mono num">${fmtVnd(opexMonthly.weekendResult.totals.totalOpexVndM3)} đ</td>
            </tr>
            <tr>
              <td class="bold">Ngày Lễ / Cao điểm Siêu thị</td>
              <td class="mono num">${DEFAULT_OPEX_CONFIG.monthlyMix.holidayDays}</td>
              <td class="mono num">${fmtNum(opexMonthly.holidayResult.totals.flowM3Day, 1)}</td>
              <td class="mono num">${fmtNum(opexMonthly.holidayResult.totals.totalKwhDay, 1)}</td>
              <td class="mono num">${fmtVnd(opexMonthly.holidayResult.totals.elecCostVndDay)} đ</td>
              <td class="mono num">${fmtVnd(opexMonthly.holidayResult.totals.chemCostVndDay)} đ</td>
              <td class="mono num bold">${fmtVnd(opexMonthly.holidayResult.totals.totalOpexVndDay)} đ</td>
              <td class="mono num">${fmtVnd(opexMonthly.holidayResult.totals.totalOpexVndM3)} đ</td>
            </tr>
            <tr style="background:#f1f5f9;">
              <td class="bold">TỔNG THÁNG THỰC TẾ (30 NGÀY · EVN KD TRUNG ÁP 01/11/2026: 2.829/1.577/4.924 đ + 8% VAT)</td>
              <td class="mono num bold">30</td>
              <td class="mono num bold">${fmtNum(opexMonthly.monthlyFlowM3, 0)} m³</td>
              <td class="mono num bold">${fmtNum(opexMonthly.monthlyKwh, 0)} kWh</td>
              <td class="mono num bold text-sky">${fmtVnd(opexMonthly.monthlyElecVnd)} đ</td>
              <td class="mono num bold text-emerald">${fmtVnd(opexMonthly.monthlyChemVnd)} đ</td>
              <td class="mono num bold">${fmtVnd(opexMonthly.monthlyTotalVnd)} đ</td>
              <td class="mono num bold">${fmtVnd(opexMonthly.blendedVndM3)} đ</td>
            </tr>
            <tr>
              <td class="muted">Ngày thiết kế đỉnh 52,8 m³ theo Thuyết minh (chạy phao thực tế)</td>
              <td class="mono num muted">—</td>
              <td class="mono num muted">${fmtNum(opexPeakDay.totals.flowM3Day, 1)}</td>
              <td class="mono num muted">${fmtNum(opexPeakDay.totals.totalKwhDay, 1)}</td>
              <td class="mono num muted">${fmtVnd(opexPeakDay.totals.elecCostVndDay)} đ</td>
              <td class="mono num muted">${fmtVnd(opexPeakDay.totals.chemCostVndDay)} đ</td>
              <td class="mono num muted">${fmtVnd(opexPeakDay.totals.totalOpexVndDay)} đ</td>
              <td class="mono num muted">${fmtVnd(opexPeakDay.totals.totalOpexVndM3)} đ</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>6.2. Bảng Điện Năng Định Mức Tĩnh (Bảng 5.2) &amp; Khung Hóa Chất Cấp 1 (Bảng 5.3) Để Đối Chiếu</h3>
      <div style="overflow-x:auto; margin-bottom:14px;">
        <table>
          <thead>
            <tr>
              <th class="num">STT</th>
              <th>Thiết bị tiêu thụ điện</th>
              <th class="num">SL chạy</th>
              <th class="num">kW</th>
              <th class="num">Giờ/ngày</th>
              <th class="num">kWh/ngày (ĐM tĩnh)</th>
            </tr>
          </thead>
          <tbody>${powerRowsHtml}</tbody>
        </table>
      </div>
      <div style="overflow-x:auto; margin-bottom:14px;">
        <table>
          <thead>
            <tr>
              <th class="num">STT</th>
              <th>Hóa chất vận hành (Định mức Cấp 1 — Bảng 5.3)</th>
              <th class="num">Định mức (kg/m³)</th>
              <th class="num">Khối lượng (kg/ngày)</th>
              <th class="num">Đơn giá</th>
              <th class="num">Chi phí/ngày</th>
            </tr>
          </thead>
          <tbody>${chemRowsHtml}</tbody>
        </table>
      </div>

      <h3>6.3. Quy Trình Cân Chỉnh Lưu Lượng Nhánh Bypass DOL &amp; Khóa T&amp;C</h3>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Mã thiết bị</th>
              <th>Cụm thiết bị &amp; Khởi động</th>
              <th>Lưu lượng chốt T&amp;C</th>
              <th>Cơ cấu tiết lưu / Bypass</th>
              <th>Quy trình hiệu chỉnh &amp; nghiệm thu T&amp;C</th>
            </tr>
          </thead>
          <tbody>${bypassRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section class="card section" data-group="field">
      <h2>
        <span>07. Bảng Phép Đo Khoảng Cách Thực Tế Trên Mô Hình 3D</span>
        <span class="mono small muted">Tổng số: ${measurements.length} phép đo</span>
      </h2>
      <div style="overflow-x:auto;">${measurementsHtml}</div>
    </section>

    <section class="card section" data-group="field">
      <h2>
        <span>08. Danh Sách Ghim Ghi Chú Hiện Trường 3D</span>
        <span class="mono small muted">Tổng số: ${annotations.length} ghim</span>
      </h2>
      <div style="overflow-x:auto;">${annotationsHtml}</div>
    </section>

    <footer class="footer">
      Hồ sơ Thiết kế Công nghệ &amp; Báo cáo Thẩm tra Độc lập · HTXLNT ${escapeHtml(PROJECT_INFO.drawingCode)} · ${escapeHtml(PROJECT_INFO.contractor)}
    </footer>
  </div>

  <script>
    (function () {
      var tabs = document.querySelectorAll('#report-tabs .tab-btn');
      var sections = document.querySelectorAll('.section');
      tabs.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var filter = btn.getAttribute('data-filter');
          tabs.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          sections.forEach(function (sec) {
            if (filter === 'all' || sec.getAttribute('data-group') === filter) {
              sec.classList.remove('hidden');
            } else {
              sec.classList.add('hidden');
            }
          });
        });
      });
    })();
  </script>
</body>
</html>`;
}

export interface Interactive3DExportParams {
  glbBase64: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  theme: ThemeMode;
}

export function buildInteractive3DViewerHtml(params: Interactive3DExportParams): string {
  const { glbBase64, cameraPosition, cameraTarget, theme } = params;
  const presetsJson = JSON.stringify(
    CAMERA_PRESETS.map((p) => ({
      id: p.id,
      label: p.label,
      position: p.position,
      target: p.target,
    }))
  );
  const tanksJson = JSON.stringify(
    TANKS.map((t) => ({
      code: t.code,
      name: t.shortName,
      wl: `${t.wlM.toFixed(2)}m`,
      vol: `${t.volumeM3.toFixed(2)} m³`,
    }))
  );
  const initialTheme = theme === 'dark-studio' ? 'dark' : 'light';
  const exportedAtLabel = new Date().toLocaleString('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Mô Hình 3D HTXLNT 52,8 m³/ngày · ${escapeHtml(PROJECT_INFO.drawingCode)}</title>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; font-family: 'Segoe UI', system-ui, sans-serif; }
    body.light { background: #eef2f6; color: #0f172a; }
    body.dark { background: #0b1220; color: #f8fafc; }
    #viewport { position: fixed; inset: 0; }
    .hud-top {
      position: fixed; top: 12px; left: 12px; right: 12px; z-index: 10;
      display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; pointer-events: none;
    }
    .panel {
      pointer-events: auto; border-radius: 10px; padding: 10px 14px;
      border: 1px solid rgba(148,163,184,0.4); box-shadow: 0 4px 16px rgba(15,23,42,0.12);
    }
    body.light .panel { background: rgba(255,255,255,0.93); }
    body.dark .panel { background: rgba(15,23,42,0.93); border-color: rgba(51,65,85,0.9); }
    .title { font-size: 14px; font-weight: 700; margin: 0; }
    .sub { font-size: 11px; opacity: 0.72; margin-top: 2px; }
    .btn-row { display: flex; flex-wrap: wrap; gap: 6px; pointer-events: auto; }
    .btn {
      border: 1px solid rgba(148,163,184,0.45); border-radius: 7px; padding: 7px 12px;
      font-size: 12px; font-weight: 600; cursor: pointer;
    }
    body.light .btn { background: #fff; color: #0f172a; }
    body.dark .btn { background: #0f172a; color: #f8fafc; border-color: #334155; }
    .btn.active { background: #0284c7; border-color: #0284c7; color: #fff; }
    .hud-bottom {
      position: fixed; bottom: 14px; left: 50%; transform: translateX(-50%); z-index: 10;
      max-width: 94vw; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
    }
    .tank-strip {
      position: fixed; right: 12px; top: 76px; z-index: 10; width: 220px; max-height: 60vh; overflow-y: auto;
    }
    .tank-item { display: flex; justify-content: space-between; font-size: 11.5px; padding: 4px 0; border-bottom: 1px solid rgba(148,163,184,0.2); }
    .mono { font-family: ui-monospace, Menlo, monospace; font-variant-numeric: tabular-nums; }
    #status {
      position: fixed; inset: 0; display: flex; align-items: center; justify-content: center;
      font-size: 14px; font-weight: 600; z-index: 20; pointer-events: none;
    }
  </style>
  <script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"
    }
  }
  </script>
</head>
<body class="${initialTheme}">
  <div id="viewport"></div>
  <div id="status">Đang giải mã và khởi tạo mô hình 3D...</div>

  <div class="hud-top">
    <div class="panel">
      <h1 class="title">Mô Hình 3D HTXLNT 52,8 m³/ngày · ${escapeHtml(PROJECT_INFO.drawingCode)}</h1>
      <div class="sub">${escapeHtml(PROJECT_INFO.projectName)} · Xuất lúc ${escapeHtml(exportedAtLabel)}</div>
    </div>
    <div class="btn-row">
      <button class="btn" id="toggle-theme">Đổi nền Sáng / Tối</button>
      <button class="btn" id="reset-cam">Đặt lại góc nhìn</button>
    </div>
  </div>

  <div class="panel tank-strip">
    <div style="font-size:12px;font-weight:700;margin-bottom:6px;">Thông số 9 ngăn bể</div>
    <div id="tank-list"></div>
  </div>

  <div class="panel hud-bottom" id="preset-bar"></div>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
    import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

    const GLB_BASE64 = "${glbBase64}";
    const PRESETS = ${presetsJson};
    const TANKS = ${tanksJson};
    const INIT_POS = ${JSON.stringify(cameraPosition)};
    const INIT_TARGET = ${JSON.stringify(cameraTarget)};

    const statusEl = document.getElementById('status');
    const container = document.getElementById('viewport');
    const tankList = document.getElementById('tank-list');
    const presetBar = document.getElementById('preset-bar');

    TANKS.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'tank-item';
      row.innerHTML = '<span class="mono"><strong>' + t.code + '</strong> · ' + t.name + '</span><span class="mono">' + t.wl + '</span>';
      tankList.appendChild(row);
    });

    try {
      const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const applyBg = () => {
        const dark = document.body.classList.contains('dark');
        scene.background = new THREE.Color(dark ? 0x0b1220 : 0xeef2f6);
      };
      applyBg();

      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 140);
      camera.position.set(...INIT_POS);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...INIT_TARGET);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = true;
      controls.screenSpacePanning = true;
      controls.panSpeed = 1.15;
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      };
      renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
      controls.update();

      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x94a3b8, 0.9);
      scene.add(hemi);
      const dir1 = new THREE.DirectionalLight(0xfff7ed, 1.5);
      dir1.position.set(14, 22, 16);
      scene.add(dir1);
      const dir2 = new THREE.DirectionalLight(0x93c5fd, 0.65);
      dir2.position.set(-14, 10, -14);
      scene.add(dir2);

      // Decode embedded GLB
      const binStr = atob(GLB_BASE64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);

      const loader = new GLTFLoader();
      loader.parse(bytes.buffer, '', (gltf) => {
        scene.add(gltf.scene);
        statusEl.style.display = 'none';
      }, (err) => {
        statusEl.textContent = 'Không thể giải mã dữ liệu 3D GLB: ' + (err?.message || err);
      });

      PRESETS.forEach((p, idx) => {
        const b = document.createElement('button');
        b.className = 'btn' + (idx === 0 ? ' active' : '');
        b.textContent = p.label;
        b.addEventListener('click', () => {
          document.querySelectorAll('#preset-bar .btn').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          camera.position.set(...p.position);
          controls.target.set(...p.target);
          controls.update();
        });
        presetBar.appendChild(b);
      });

      document.getElementById('toggle-theme').addEventListener('click', () => {
        document.body.classList.toggle('dark');
        document.body.classList.toggle('light');
        applyBg();
      });

      document.getElementById('reset-cam').addEventListener('click', () => {
        camera.position.set(...INIT_POS);
        controls.target.set(...INIT_TARGET);
        controls.update();
      });

      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const animate = () => {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();
    } catch (err) {
      statusEl.textContent = 'Cần kết nối Internet để tải thư viện hiển thị Three.js cho file 3D tương tác (lưu ý: file Báo cáo Kỹ thuật HTML hoạt động 100% offline).';
    }
  </script>
</body>
</html>`;
}

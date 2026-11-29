import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  FileCode2,
  FileDown,
  GitBranch,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { downloadTextFile } from '../data/boqAndProcessData';
import {
  KAMAN_HARDWARE_SPECS,
  KAMAN_HMI_SCREENS,
  KAMAN_NETWORK_PARAMS,
  KAMAN_WIRING_TERMINALS,
  PLC_HMI_TAG_MAP,
  SYSTEM_SETUP_STEPS,
} from '../data/kamanHmiConfigData';
import { PROJECT_INFO, ThemeMode } from '../data/wwtpData';
import { exportElectricalDrawingsPdf } from '../utils/electricalPdfExporter';
import {
  KamanHmiWiringSvg,
  PLC_IO_LIST,
  POWER_FEEDERS_TABLE,
  PlcArchitectureSvg,
  PlcWiringSchematicSvg,
  SingleLineDiagramSvg,
} from './ElectricalSingleLineSvg';
import {
  KamanHmiHardwareWiringSvg,
  PlcS71200HardwareWiringSvg,
} from './HardwareWiringDetailSvgs';

interface PlcControlDiagramPanelProps {
  theme: ThemeMode;
  onSelectEntity?: (id: string) => void;
  onOpenPid?: () => void;
  requestedSheet?: { sheet: DrawingSheetId; seq: number } | null;
}

export type DrawingSheetId = 'sld' | 'wiring' | 'arch' | 'hmi' | 'plc-detail' | 'hmi-detail';
type BottomTabId = 'feeders' | 'io' | 'hmi-config' | 'logic';

export const PlcControlDiagramPanel: React.FC<PlcControlDiagramPanelProps> = ({
  theme,
  onSelectEntity,
  onOpenPid,
  requestedSheet = null,
}) => {
  const isDark = theme === 'dark-studio';
  const [sheet, setSheet] = useState<DrawingSheetId>('sld');
  const [zoom, setZoom] = useState<number>(1);
  const [bottomTab, setBottomTab] = useState<BottomTabId>('feeders');
  const [ioFilter, setIoFilter] = useState<'ALL' | 'DI' | 'DO' | 'AI' | 'COM'>('ALL');
  const [exportedNote, setExportedNote] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  useEffect(() => {
    if (requestedSheet) {
      setSheet(requestedSheet.sheet);
      if (requestedSheet.sheet === 'hmi' || requestedSheet.sheet === 'hmi-detail') {
        setBottomTab('hmi-config');
      }
    }
  }, [requestedSheet]);

  const sldRef = useRef<SVGSVGElement | null>(null);
  const wiringRef = useRef<SVGSVGElement | null>(null);
  const archRef = useRef<SVGSVGElement | null>(null);
  const hmiRef = useRef<SVGSVGElement | null>(null);
  const plcDetailRef = useRef<SVGSVGElement | null>(null);
  const hmiDetailRef = useRef<SVGSVGElement | null>(null);

  const filteredIo =
    ioFilter === 'ALL' ? PLC_IO_LIST : PLC_IO_LIST.filter((r) => r.channelType === ioFilter);

  const activeSvgRef =
    sheet === 'sld'
      ? sldRef
      : sheet === 'wiring'
        ? wiringRef
        : sheet === 'arch'
          ? archRef
          : sheet === 'hmi'
            ? hmiRef
            : sheet === 'plc-detail'
              ? plcDetailRef
              : hmiDetailRef;
  const activeSheetCode =
    sheet === 'sld'
      ? 'SLD-01'
      : sheet === 'wiring'
        ? 'WIR-02'
        : sheet === 'arch'
          ? 'PLC-03'
          : sheet === 'hmi'
            ? 'HMI-04'
            : sheet === 'plc-detail'
              ? 'PLC-05'
              : 'KMN-06';

  const handleDownloadSvg = () => {
    if (!activeSvgRef.current) return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(activeSvgRef.current);
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>\n${raw}`;
    downloadTextFile(
      svgContent,
      `BanVe_${activeSheetCode}_${PROJECT_INFO.drawingCode}.svg`,
      'image/svg+xml;charset=utf-8;'
    );
    setExportedNote(`Đã tải bản vẽ vector ${activeSheetCode}.svg`);
    window.setTimeout(() => setExportedNote(null), 2600);
  };

  const handleExportDrawingsPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      await exportElectricalDrawingsPdf();
      setExportedNote('Đã xuất trọn bộ hồ sơ PDF Sơ đồ 1 sợi & PLC (Khổ A2 ngang siêu nét)');
      window.setTimeout(() => setExportedNote(null), 3200);
    } catch {
      setExportedNote('Lỗi khi xuất PDF bản vẽ điện — vui lòng thử lại');
      window.setTimeout(() => setExportedNote(null), 3200);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadFullDrawingSet = () => {
    const serializer = new XMLSerializer();
    const sldSvg = sldRef.current ? serializer.serializeToString(sldRef.current) : '';
    const wiringSvg = wiringRef.current ? serializer.serializeToString(wiringRef.current) : '';
    const archSvg = archRef.current ? serializer.serializeToString(archRef.current) : '';
    const hmiSvg = hmiRef.current ? serializer.serializeToString(hmiRef.current) : '';
    const plcDetailSvg = plcDetailRef.current
      ? serializer.serializeToString(plcDetailRef.current)
      : '';
    const hmiDetailSvg = hmiDetailRef.current
      ? serializer.serializeToString(hmiDetailRef.current)
      : '';

    const feederRowsHtml = POWER_FEEDERS_TABLE.map(
      (f) => `
      <tr>
        <td style="font-family:Consolas,monospace;font-weight:700;text-align:center">${f.feederId}</td>
        <td style="font-family:Consolas,monospace;font-weight:700">${f.tag}</td>
        <td>${f.loadName}</td>
        <td style="font-family:Consolas,monospace;text-align:center">${f.powerKw} kW</td>
        <td style="font-family:Consolas,monospace;text-align:center">${f.ratedCurrentA}</td>
        <td style="font-family:Consolas,monospace">${f.breakerSpec}</td>
        <td style="font-family:Consolas,monospace">${f.contactorSpec}</td>
        <td style="font-family:Consolas,monospace">${f.cableSpec}</td>
        <td>${f.controlNote}</td>
      </tr>`
    ).join('');

    const ioRowsHtml = PLC_IO_LIST.map(
      (r) => `
      <tr>
        <td style="font-family:Consolas,monospace;font-weight:700">${r.address}</td>
        <td style="text-align:center;font-family:Consolas,monospace;font-weight:700">${r.channelType}</td>
        <td><strong>${r.signalName}</strong></td>
        <td style="font-family:Consolas,monospace">${r.deviceCode}</td>
        <td style="font-family:Consolas,monospace">${r.starter}</td>
        <td>${r.interlockRule}</td>
      </tr>`
    ).join('');

    const hmiWiringHtml = KAMAN_WIRING_TERMINALS.map(
      (w) => `
      <tr>
        <td><strong>${w.hmiPort}</strong></td>
        <td style="font-family:Consolas,monospace">${w.pinDetail}</td>
        <td style="font-family:Consolas,monospace">${w.cableSpec}</td>
        <td>${w.targetDevice}</td>
        <td style="font-family:Consolas,monospace">${w.targetTerminal}</td>
        <td>${w.purpose}</td>
      </tr>`
    ).join('');

    const setupStepsHtml = SYSTEM_SETUP_STEPS.map(
      (s) => `
      <tr>
        <td style="font-family:Consolas,monospace;font-weight:700;text-align:center">${s.stepNo}</td>
        <td><strong>${s.software}</strong></td>
        <td><strong>${s.title}</strong><br/><span style="color:#475569;font-size:10.5px">${s.settingPath}</span></td>
        <td style="font-family:Consolas,monospace">${s.exactValue}</td>
        <td>${s.criticalNote}</td>
      </tr>`
    ).join('');

    const tagMapHtml = PLC_HMI_TAG_MAP.map(
      (t) => `
      <tr>
        <td style="font-family:Consolas,monospace;font-weight:700">${t.tagName}</td>
        <td style="font-family:Consolas,monospace;font-weight:700;color:#0369a1">${t.plcAddress}</td>
        <td style="font-family:Consolas,monospace;text-align:center">${t.dataType}</td>
        <td style="font-family:Consolas,monospace;text-align:center">${t.access}</td>
        <td>${t.scaleOrBit}</td>
        <td>${t.hmiUsage}</td>
      </tr>`
    ).join('');

    const html = `<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"/><title>Bộ Bản Vẽ Đấu Nối Tủ PLC &amp; IoT HMI Kaman KIH-G070-W — ${PROJECT_INFO.drawingCode}</title>
<style>
  @page { size: A2 landscape; margin: 10mm; }
  body { font-family: "Segoe UI", Arial, sans-serif; color:#0f172a; margin:16px; font-size:11.5px; }
  h1 { font-size:17px; margin:0 0 4px; text-transform:uppercase; }
  h2 { font-size:13px; color:#0369a1; border-bottom:1.5px solid #cbd5e1; padding-bottom:4px; margin:18px 0 8px; }
  .note { background:#f0f9ff; border:1px solid #bae6fd; padding:9px 12px; border-radius:6px; margin:10px 0 14px; }
  .sheet { border:1px solid #cbd5e1; border-radius:6px; padding:8px; background:#fff; margin-bottom:16px; page-break-inside: avoid; }
  .sheet svg { width: 100%; height: auto; display: block; }
  .page-break { page-break-before: always; }
  table { width:100%; border-collapse:collapse; margin-top:8px; table-layout:fixed; }
  th, td { border:1px solid #cbd5e1; padding:5px 7px; text-align:left; vertical-align:top; word-wrap:break-word; }
  th { background:#0f172a; color:#fff; font-size:10.5px; }
</style></head><body>
  <h1>BỘ BẢN VẼ CHI TIẾT ĐẤU NỐI TỦ PLC S7-1200 &amp; IOT HMI KAMAN KIH-G070-W — HTXLNT 52,8 m³/NGÀY</h1>
  <div><strong>Dự án:</strong> ${PROJECT_INFO.projectName} · <strong>Mã hồ sơ:</strong> ${PROJECT_INFO.drawingCode} · <strong>Đơn vị:</strong> ${PROJECT_INFO.contractor}</div>
  <div class="note"><strong>Quy cách hệ thống:</strong> Nguồn 3P+N+PE 380/220V-50Hz · MCCB Tổng 63A · 100% Khởi động trực tiếp DOL (KHÔNG biến tần) · PLC Siemens S7-1200 CPU 1214C + CB 1241 RS485 (FLOWTECH R250 ID 1 &amp; EM-3P ID 2) + SM1223 + IoT HMI Kaman KIH-G070-W 7&quot; (LAN Modbus TCP Port 502 · MB_SERVER DB14 + Wi-Fi EdgeAccess2 + COM1 RS485 dự phòng) · Cân chỉnh lưu lượng bơm bằng đường ống Bypass DN34 khi T&amp;C.</div>

  <h2>TỜ 01: SƠ ĐỒ NGUYÊN LÝ MỘT SỢI TỦ ĐỘNG LỰC &amp; ĐIỀU KHIỂN EP (${PROJECT_INFO.drawingCode}-SLD-01)</h2>
  <div class="sheet">${sldSvg}</div>

  <h2 class="page-break">TỜ 02: SƠ ĐỒ ĐẤU NỐI CHÂN PLC S7-1200 &amp; MẠCH ĐIỂN HÌNH DOL (${PROJECT_INFO.drawingCode}-WIR-02)</h2>
  <div class="sheet">${wiringSvg}</div>

  <h2 class="page-break">TỜ 03: SƠ ĐỒ KIẾN TRÚC ĐIỀU KHIỂN PLC &amp; CỤM BYPASS T&amp;C (${PROJECT_INFO.drawingCode}-PLC-03)</h2>
  <div class="sheet">${archSvg}</div>

  <h2 class="page-break">TỜ 04: CẤU HÌNH PHẦN MỀM, MÀN HÌNH &amp; ÁNH XẠ TAG IOT HMI KAMAN KIH-G070-W (${PROJECT_INFO.drawingCode}-HMI-04)</h2>
  <div class="sheet">${hmiSvg}</div>

  <h2 class="page-break">TỜ 05: BẢN VẼ CHI TIẾT ĐẤU NỐI PHẦN CỨNG PLC S7-1200 &amp; BUS RS485 (${PROJECT_INFO.drawingCode}-PLC-05)</h2>
  <div class="sheet">${plcDetailSvg}</div>

  <h2 class="page-break">TỜ 06: BẢN VẼ CHI TIẾT ĐẤU NỐI MẶT SAU &amp; CỔNG GIAO TIẾP IOT HMI KAMAN KIH-G070-W (${PROJECT_INFO.drawingCode}-KMN-06)</h2>
  <div class="sheet">${hmiDetailSvg}</div>

  <h2 class="page-break">PHỤ LỤC 1: BẢNG CHỌN THIẾT BỊ ĐÓNG CẮT &amp; CỠ CÁP ĐỘNG LỰC (12 LỘ F1–F12)</h2>
  <table>
    <thead><tr><th style="width:5%;text-align:center">Lộ</th><th style="width:11%">Mã TB</th><th style="width:16%">Tên phụ tải</th><th style="width:8%;text-align:center">P (kW)</th><th style="width:7%;text-align:center">In</th><th style="width:14%">MPCB / MCB</th><th style="width:12%">Contactor</th><th style="width:11%">Cáp CXV</th><th style="width:16%">Điều khiển &amp; T&amp;C</th></tr></thead>
    <tbody>${feederRowsHtml}</tbody>
  </table>

  <h2>PHỤ LỤC 2: BẢNG PHÂN CÔNG ĐỊA CHỈ I/O PLC SIEMENS S7-1200 &amp; LIÊN ĐỘNG</h2>
  <table>
    <thead><tr><th style="width:10%">Địa chỉ</th><th style="width:6%;text-align:center">Kênh</th><th style="width:22%">Tín hiệu điều khiển</th><th style="width:13%">Thiết bị</th><th style="width:12%">Khởi động</th><th style="width:37%">Logic liên động &amp; Cân chỉnh Bypass T&amp;C</th></tr></thead>
    <tbody>${ioRowsHtml}</tbody>
  </table>

  <h2 class="page-break">PHỤ LỤC 3A: ĐẤU NỐI PHẦN CỨNG IOT HMI KAMAN KIH-G070-W ↔ S7-1200</h2>
  <table>
    <thead><tr><th style="width:16%">Cổng HMI Kaman</th><th style="width:17%">Chi tiết chân (Pin)</th><th style="width:16%">Chủng loại cáp</th><th style="width:15%">Thiết bị đích</th><th style="width:18%">Cầu đấu / IP đích</th><th style="width:18%">Chức năng</th></tr></thead>
    <tbody>${hmiWiringHtml}</tbody>
  </table>

  <h2>PHỤ LỤC 3B: QUY TRÌNH CÀI ĐẶT TIA PORTAL (S7-1200), KAMAN DESIGNER 2 &amp; EDGEACCESS2</h2>
  <table>
    <thead><tr><th style="width:5%;text-align:center">Bước</th><th style="width:15%">Phần mềm</th><th style="width:26%">Hạng mục &amp; Đường dẫn cài đặt</th><th style="width:27%">Giá trị cấu hình bắt buộc</th><th style="width:27%">Lưu ý kỹ thuật</th></tr></thead>
    <tbody>${setupStepsHtml}</tbody>
  </table>

  <h2>PHỤ LỤC 3C: BẢNG ÁNH XẠ THANH GHI MODBUS TCP (DB14 · 40001–40026) GIỮA S7-1200 &amp; KIH-G070-W</h2>
  <table>
    <thead><tr><th style="width:15%">Tên Tag HMI</th><th style="width:13%">Địa chỉ PLC</th><th style="width:8%;text-align:center">Kiểu</th><th style="width:7%;text-align:center">Quyền</th><th style="width:28%">Quy đổi / Bit</th><th style="width:29%">Hiển thị &amp; Điều khiển trên KIH-G070-W</th></tr></thead>
    <tbody>${tagMapHtml}</tbody>
  </table>
</body></html>`;

    downloadTextFile(
      html,
      `BoBanVe_DauNoi_SLD_PLC_HMI_${PROJECT_INFO.drawingCode}.html`,
      'text/html;charset=utf-8;'
    );
    setExportedNote('Đã xuất trọn bộ 06 bản vẽ + cấu hình Kaman HMI, RS485 & I/O (.html)');
    window.setTimeout(() => setExportedNote(null), 2800);
  };

  const jump = (id?: string) => {
    if (id && onSelectEntity) onSelectEntity(id);
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Actions */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">
            Bộ Bản Vẽ Chi Tiết Đấu Nối Tủ Điều Khiển PLC (EP) — Sơ Đồ 1 Sợi, Đấu Nối Chân PLC &amp; Bypass T&amp;C
          </h3>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span>Nguồn 3P-380V/50Hz · MCCB Tổng 63A</span>
            <span aria-hidden="true">·</span>
            <span>PLC S7-1200 CPU 1214C + SM1223 + IoT HMI Kaman KIH-G070-W</span>
            <span aria-hidden="true">·</span>
            <span>100% DOL (0% VFD)</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {exportedNote && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mr-1">
              {exportedNote}
            </span>
          )}
          {onOpenPid && (
            <button
              type="button"
              onClick={onOpenPid}
              title="Chuyển nhanh sang bản vẽ Sơ đồ P&ID toàn cụm bể để đối chiếu"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDark
                  ? 'border-emerald-600/60 bg-emerald-950/50 text-emerald-300 hover:bg-emerald-900/60'
                  : 'border-emerald-600/40 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Đối chiếu Sơ đồ P&amp;ID</span>
            </button>
          )}
          <div
            className={`flex items-center border rounded-md overflow-hidden ${
              isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-300 bg-white'
            }`}
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              title="Thu nhỏ bản vẽ"
              className="p-1.5 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono tabular-nums">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
              title="Phóng to bản vẽ"
              className="p-1.5 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isDark
                ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>Tải SVG ({activeSheetCode})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              void handleExportDrawingsPdf();
            }}
            disabled={exportingPdf}
            title="Xuất trực tiếp trọn bộ 06 tờ bản vẽ Sơ đồ 1 sợi (SLD-01), Đấu nối PLC (WIR-02), Kiến trúc Bypass (PLC-03), Cấu hình HMI (HMI-04), Chi tiết phần cứng PLC S7-1200 (PLC-05) & Chi tiết mặt sau HMI Kaman (KMN-06) ra file PDF khổ A2 ngang (594×420 mm) siêu nét"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{exportingPdf ? 'Đang xuất PDF...' : 'Xuất PDF Bộ Bản Vẽ (A2)'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadFullDrawingSet}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Xuất Trọn Bộ (.html)</span>
          </button>
        </div>
      </div>

      {/* 6-Sheet Electrical & Hardware Detail Drawing Selector */}
      <div
        className={`flex flex-wrap items-center gap-1.5 p-1.5 rounded-md border ${
          isDark ? 'border-slate-700 bg-slate-900/70' : 'border-slate-200 bg-slate-100/80'
        }`}
      >
        {(
          [
            {
              id: 'sld',
              label: 'Tờ 01 · Sơ đồ 1 sợi Tủ EP (SLD-01)',
            },
            {
              id: 'wiring',
              label: 'Tờ 02 · Sơ đồ đấu nối chân PLC & Mạch DOL (WIR-02)',
            },
            {
              id: 'arch',
              label: 'Tờ 03 · Kiến trúc PLC & Cụm Bypass T&C (PLC-03)',
            },
            {
              id: 'hmi',
              label: 'Tờ 04 · Đấu nối & Cài đặt HMI Kaman (HMI-04)',
            },
            {
              id: 'plc-detail',
              label: 'Tờ 05 · Chi tiết đấu nối PLC S7-1200 & RS485 (PLC-05)',
            },
            {
              id: 'hmi-detail',
              label: 'Tờ 06 · Chi tiết đấu nối mặt sau HMI Kaman (KMN-06)',
            },
          ] as { id: DrawingSheetId; label: string }[]
        ).map((tabItem) => (
          <button
            key={tabItem.id}
            type="button"
            onClick={() => setSheet(tabItem.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              sheet === tabItem.id
                ? isDark
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-900 text-white'
                : isDark
                  ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  : 'text-slate-700 hover:bg-white'
            }`}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {/* Drawing Viewport (All 6 SVG refs stay mounted so Full Drawing Package exports all 6 sheets cleanly!) */}
      <div
        className={`border rounded-md overflow-auto ${
          isDark ? 'border-slate-700 bg-[#0b1220]' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div
          style={{ width: `${Math.round((sheet === 'arch' ? 1180 : 1320) * zoom)}px`, minWidth: '100%' }}
          className="p-2"
        >
          {/* Sheet 01: IEC 60617 Single-Line Diagram */}
          <div className={sheet === 'sld' ? 'block' : 'hidden'}>
            <SingleLineDiagramSvg theme={theme} svgRef={sldRef} onSelectEntity={onSelectEntity} />
          </div>

          {/* Sheet 02: PLC S7-1200 Terminal Wiring & Typical DOL Schematic */}
          <div className={sheet === 'wiring' ? 'block' : 'hidden'}>
            <PlcWiringSchematicSvg theme={theme} svgRef={wiringRef} onSelectEntity={onSelectEntity} />
          </div>

          {/* Sheet 03: PLC Control Architecture + T&C Bypass Hydraulic Detail */}
          <div className={sheet === 'arch' ? 'block' : 'hidden'}>
            <PlcArchitectureSvg theme={theme} svgRef={archRef} onSelectEntity={onSelectEntity} />
          </div>

          {/* Sheet 04: Kaman KIH-G070-W IoT HMI + S7-1200 Wiring & Setup */}
          <div className={sheet === 'hmi' ? 'block' : 'hidden'}>
            <KamanHmiWiringSvg theme={theme} svgRef={hmiRef} onSelectEntity={onSelectEntity} />
          </div>

          {/* Sheet 05: Detailed Hardware Terminal & RS485 Wiring for Siemens S7-1200 */}
          <div className={sheet === 'plc-detail' ? 'block' : 'hidden'}>
            <PlcS71200HardwareWiringSvg
              theme={theme}
              svgRef={plcDetailRef}
              onSelectEntity={onSelectEntity}
            />
          </div>

          {/* Sheet 06: Detailed Rear Terminal & Telemetry Wiring for Kaman KIH-G070-W */}
          <div className={sheet === 'hmi-detail' ? 'block' : 'hidden'}>
            <KamanHmiHardwareWiringSvg
              theme={theme}
              svgRef={hmiDetailRef}
              onSelectEntity={onSelectEntity}
            />
          </div>
        </div>
      </div>

      {/* Bottom Technical Schedules Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={`flex flex-wrap items-center gap-1 p-1 rounded-md border ${
            isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-100'
          }`}
        >
          <button
            type="button"
            onClick={() => setBottomTab('feeders')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              bottomTab === 'feeders'
                ? isDark
                  ? 'bg-sky-600 text-white'
                  : 'bg-white text-slate-900 shadow-xs'
                : isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bảng chọn CB / Contactor / Cáp CXV ({POWER_FEEDERS_TABLE.length} lộ F1–F12)
          </button>
          <button
            type="button"
            onClick={() => setBottomTab('io')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              bottomTab === 'io'
                ? isDark
                  ? 'bg-sky-600 text-white'
                  : 'bg-white text-slate-900 shadow-xs'
                : isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bảng địa chỉ I/O PLC S7-1200 ({PLC_IO_LIST.length} nhóm)
          </button>
          <button
            type="button"
            onClick={() => setBottomTab('hmi-config')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              bottomTab === 'hmi-config'
                ? isDark
                  ? 'bg-sky-600 text-white'
                  : 'bg-white text-slate-900 shadow-xs'
                : isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cấu hình Kaman KIH-G070-W &amp; S7-1200
          </button>
          <button
            type="button"
            onClick={() => setBottomTab('logic')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              bottomTab === 'logic'
                ? isDark
                  ? 'bg-sky-600 text-white'
                  : 'bg-white text-slate-900 shadow-xs'
                : isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Nguyên lý luân phiên &amp; Bảo vệ an toàn
          </button>
        </div>

        {bottomTab === 'io' && (
          <div className="flex items-center gap-1">
            {(['ALL', 'DI', 'DO', 'AI', 'COM'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setIoFilter(t)}
                className={`px-2.5 py-1 text-[11px] font-mono font-semibold rounded border transition-colors cursor-pointer ${
                  ioFilter === t
                    ? isDark
                      ? 'bg-sky-600 border-sky-500 text-white'
                      : 'bg-slate-900 border-slate-900 text-white'
                    : isDark
                      ? 'border-slate-700 text-slate-300 hover:text-white'
                      : 'border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'ALL' ? 'Tất cả I/O' : t === 'COM' ? 'RS485' : t}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Tab Content */}
      {bottomTab === 'feeders' ? (
        <div
          className={`overflow-x-auto border rounded-md ${
            isDark ? 'border-slate-700' : 'border-slate-200'
          }`}
        >
          <table className="w-full min-w-[900px] table-fixed text-xs text-left border-collapse">
            <colgroup>
              <col style={{ width: '5%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '16%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '16%' }} />
            </colgroup>
            <thead>
              <tr
                className={
                  isDark
                    ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                    : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                }
              >
                <th className="px-2 py-2 font-semibold text-center">Lộ</th>
                <th className="px-2.5 py-2 font-semibold">Mã TB</th>
                <th className="px-2.5 py-2 font-semibold">Tên phụ tải</th>
                <th className="px-2 py-2 font-semibold text-center">P (kW)</th>
                <th className="px-2 py-2 font-semibold text-center">In</th>
                <th className="px-2.5 py-2 font-semibold">MPCB / MCB</th>
                <th className="px-2.5 py-2 font-semibold">Contactor / OL</th>
                <th className="px-2.5 py-2 font-semibold">Cỡ cáp CXV</th>
                <th className="px-2.5 py-2 font-semibold">Điều khiển &amp; T&amp;C</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
              {POWER_FEEDERS_TABLE.map((f) => (
                <tr
                  key={f.feederId}
                  className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}
                >
                  <td className="px-2 py-2 text-center font-mono font-bold text-sky-600 dark:text-sky-400">
                    {f.feederId}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-[11px] font-semibold">
                    {onSelectEntity ? (
                      <button
                        type="button"
                        onClick={() => onSelectEntity(f.entityId)}
                        className="inline-flex items-center gap-0.5 text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <span>{f.tag}</span>
                        <ArrowUpRight className="w-3 h-3 opacity-70 shrink-0" />
                      </button>
                    ) : (
                      f.tag
                    )}
                  </td>
                  <td className="px-2.5 py-2 font-medium break-words">
                    <div>{f.loadName}</div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400">{f.qtyMode}</div>
                  </td>
                  <td className="px-2 py-2 text-center font-mono tabular-nums">{f.powerKw}</td>
                  <td className="px-2 py-2 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {f.ratedCurrentA}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-[11px] break-words">{f.breakerSpec}</td>
                  <td className="px-2.5 py-2 font-mono text-[11px] break-words">
                    <div>{f.contactorSpec}</div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      {f.overloadSpec}
                    </div>
                  </td>
                  <td className="px-2.5 py-2 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                    {f.cableSpec}
                  </td>
                  <td className="px-2.5 py-2 text-[11px] text-slate-600 dark:text-slate-300 break-words">
                    {f.controlNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : bottomTab === 'io' ? (
        <div
          className={`overflow-x-auto border rounded-md ${
            isDark ? 'border-slate-700' : 'border-slate-200'
          }`}
        >
          <table className="w-full min-w-[820px] table-fixed text-xs text-left border-collapse">
            <colgroup>
              <col style={{ width: '10%' }} />
              <col style={{ width: '6%' }} />
              <col style={{ width: '21%' }} />
              <col style={{ width: '13%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '38%' }} />
            </colgroup>
            <thead>
              <tr
                className={
                  isDark
                    ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                    : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                }
              >
                <th className="px-2.5 py-2 font-semibold">Địa chỉ PLC</th>
                <th className="px-2 py-2 font-semibold text-center">Kênh</th>
                <th className="px-3 py-2 font-semibold">Tín hiệu điều khiển</th>
                <th className="px-2.5 py-2 font-semibold">Thiết bị</th>
                <th className="px-2.5 py-2 font-semibold">Khởi động</th>
                <th className="px-3 py-2 font-semibold">Logic liên động &amp; T&amp;C Bypass</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
              {filteredIo.map((row) => (
                <tr
                  key={row.address}
                  className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}
                >
                  <td className="px-2.5 py-2 font-mono font-semibold tabular-nums whitespace-nowrap text-sky-600 dark:text-sky-400">
                    {row.address}
                  </td>
                  <td className="px-2 py-2 text-center font-mono font-bold">
                    <span
                      className={
                        row.channelType === 'DI'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : row.channelType === 'DO'
                            ? 'text-amber-600 dark:text-amber-400'
                            : row.channelType === 'COM'
                              ? 'text-violet-600 dark:text-violet-400'
                              : 'text-sky-600 dark:text-sky-400'
                      }
                    >
                      {row.channelType}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-medium break-words">{row.signalName}</td>
                  <td className="px-2.5 py-2 font-mono text-[11px] break-words">
                    {row.entityId && onSelectEntity ? (
                      <button
                        type="button"
                        onClick={() => onSelectEntity(row.entityId!)}
                        className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <span>{row.deviceCode}</span>
                        <ArrowUpRight className="w-3 h-3 opacity-70 shrink-0" />
                      </button>
                    ) : (
                      row.deviceCode
                    )}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-[11px] text-slate-600 dark:text-slate-300 break-words">
                    {row.starter}
                  </td>
                  <td className="px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300 break-words">
                    {row.interlockRule}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : bottomTab === 'hmi-config' ? (
        <div className="space-y-4">
          {/* Network & Hardware Parameters Strip */}
          <div
            className={`p-3.5 rounded-md border grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs ${
              isDark ? 'border-slate-700 bg-slate-900/60' : 'border-sky-200 bg-sky-50/70'
            }`}
          >
            <div>
              <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                Thiết bị HMI &amp; PLC
              </div>
              <div className="font-mono font-semibold mt-0.5">{KAMAN_NETWORK_PARAMS.hmiModel}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {KAMAN_NETWORK_PARAMS.plcModel}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                Địa chỉ IP &amp; Cổng Modbus TCP
              </div>
              <div className="font-mono font-semibold mt-0.5">
                PLC: {KAMAN_NETWORK_PARAMS.plcIp} ↔ HMI: {KAMAN_NETWORK_PARAMS.hmiLanIp}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                Port {KAMAN_NETWORK_PARAMS.s7Port} · {KAMAN_NETWORK_PARAMS.rackSlot}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                Truyền thông RS485 &amp; IoT Wi-Fi
              </div>
              <div className="font-mono font-semibold mt-0.5">
                CB1241: ID1 FLOWTECH + ID2 EM-3P
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {KAMAN_NETWORK_PARAMS.wifiMode}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                Nguồn cấp &amp; Khoét lỗ tủ EP
              </div>
              <div className="font-mono font-semibold mt-0.5">24 VDC (4,2 W) · Fuse 2A</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                {KAMAN_NETWORK_PARAMS.cutoutMm}
              </div>
            </div>
          </div>

          {/* 1. Hardware Wiring Terminals */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              1. Bảng đấu nối phần cứng &amp; chân tín hiệu IoT HMI Kaman KIH-G070-W ↔ PLC S7-1200
            </h4>
            <div
              className={`overflow-x-auto border rounded-md ${
                isDark ? 'border-slate-700' : 'border-slate-200'
              }`}
            >
              <table className="w-full min-w-[900px] table-fixed text-xs text-left border-collapse">
                <colgroup>
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '18%' }} />
                  <col style={{ width: '17%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '18%' }} />
                  <col style={{ width: '17%' }} />
                </colgroup>
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-2.5 py-2 font-semibold">Cổng HMI Kaman</th>
                    <th className="px-2.5 py-2 font-semibold">Chi tiết chân (Pin)</th>
                    <th className="px-2.5 py-2 font-semibold">Chủng loại cáp</th>
                    <th className="px-2.5 py-2 font-semibold">Thiết bị đích</th>
                    <th className="px-2.5 py-2 font-semibold">Cầu đấu / IP đích</th>
                    <th className="px-2.5 py-2 font-semibold">Chức năng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  {KAMAN_WIRING_TERMINALS.map((row) => (
                    <tr
                      key={row.hmiPort}
                      className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}
                    >
                      <td className="px-2.5 py-2 font-semibold text-sky-600 dark:text-sky-400">
                        {row.hmiPort}
                      </td>
                      <td className="px-2.5 py-2 font-mono text-[11px] break-words">
                        {row.pinDetail}
                      </td>
                      <td className="px-2.5 py-2 font-mono text-[11px] text-emerald-700 dark:text-emerald-400 break-words">
                        {row.cableSpec}
                      </td>
                      <td className="px-2.5 py-2 font-medium break-words">{row.targetDevice}</td>
                      <td className="px-2.5 py-2 font-mono text-[11px] break-words">
                        {row.targetTerminal}
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-slate-600 dark:text-slate-300 break-words">
                        {row.purpose}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. TIA Portal + Kaman Designer 2 + EdgeAccess2 Setup Steps */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              2. Quy trình cài đặt hệ thống (TIA Portal S7-1200 · Kaman Designer 2 · EdgeAccess2 IoT)
            </h4>
            <div
              className={`overflow-x-auto border rounded-md ${
                isDark ? 'border-slate-700' : 'border-slate-200'
              }`}
            >
              <table className="w-full min-w-[900px] table-fixed text-xs text-left border-collapse">
                <colgroup>
                  <col style={{ width: '6%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '26%' }} />
                  <col style={{ width: '27%' }} />
                  <col style={{ width: '26%' }} />
                </colgroup>
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-2 py-2 font-semibold text-center">Bước</th>
                    <th className="px-2.5 py-2 font-semibold">Phần mềm</th>
                    <th className="px-2.5 py-2 font-semibold">Hạng mục &amp; Đường dẫn menu</th>
                    <th className="px-2.5 py-2 font-semibold">Giá trị cài đặt bắt buộc</th>
                    <th className="px-2.5 py-2 font-semibold">Lưu ý kỹ thuật &amp; T&amp;C</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  {SYSTEM_SETUP_STEPS.map((st) => (
                    <tr
                      key={st.stepNo}
                      className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}
                    >
                      <td className="px-2 py-2 text-center font-mono font-bold text-sky-600 dark:text-sky-400">
                        {st.stepNo}
                      </td>
                      <td className="px-2.5 py-2 font-semibold">{st.software}</td>
                      <td className="px-2.5 py-2 break-words">
                        <div className="font-semibold">{st.title}</div>
                        <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          {st.settingPath}
                        </div>
                      </td>
                      <td className="px-2.5 py-2 font-mono text-[11px] text-amber-700 dark:text-amber-300 break-words">
                        {st.exactValue}
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-slate-600 dark:text-slate-300 break-words">
                        {st.criticalNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. DB10-DB13 Tag Mapping */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              3. Bảng ánh xạ thanh ghi Modbus TCP (DB14 Non-Optimized · 40001–40026) S7-1200 ↔ Kaman KIH-G070-W
            </h4>
            <div
              className={`overflow-x-auto border rounded-md ${
                isDark ? 'border-slate-700' : 'border-slate-200'
              }`}
            >
              <table className="w-full min-w-[880px] table-fixed text-xs text-left border-collapse">
                <colgroup>
                  <col style={{ width: '16%' }} />
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '7%' }} />
                  <col style={{ width: '27%' }} />
                  <col style={{ width: '28%' }} />
                </colgroup>
                <thead>
                  <tr
                    className={
                      isDark
                        ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                        : 'bg-slate-100 text-slate-800 border-b border-slate-200'
                    }
                  >
                    <th className="px-2.5 py-2 font-semibold">Tên Tag HMI</th>
                    <th className="px-2.5 py-2 font-semibold">Địa chỉ PLC</th>
                    <th className="px-2 py-2 font-semibold text-center">Kiểu</th>
                    <th className="px-2 py-2 font-semibold text-center">Quyền</th>
                    <th className="px-2.5 py-2 font-semibold">Quy đổi / Bit chi tiết</th>
                    <th className="px-2.5 py-2 font-semibold">Hiển thị &amp; Điều khiển HMI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  {PLC_HMI_TAG_MAP.map((t) => (
                    <tr
                      key={t.tagName}
                      className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}
                    >
                      <td className="px-2.5 py-2 font-mono text-[11px] font-semibold">
                        {t.entityId && onSelectEntity ? (
                          <button
                            type="button"
                            onClick={() => jump(t.entityId)}
                            className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            <span>{t.tagName}</span>
                            <ArrowUpRight className="w-3 h-3 opacity-70 shrink-0" />
                          </button>
                        ) : (
                          t.tagName
                        )}
                      </td>
                      <td className="px-2.5 py-2 font-mono font-bold text-sky-600 dark:text-sky-400">
                        {t.plcAddress}
                      </td>
                      <td className="px-2 py-2 text-center font-mono text-[11px]">{t.dataType}</td>
                      <td className="px-2 py-2 text-center font-mono text-[11px] font-semibold">
                        <span
                          className={
                            t.access === 'R/W'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }
                        >
                          {t.access}
                        </span>
                      </td>
                      <td className="px-2.5 py-2 text-[11px] font-mono text-slate-600 dark:text-slate-300 break-words">
                        {t.scaleOrBit}
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-slate-600 dark:text-slate-300 break-words">
                        {t.hmiUsage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. 5 HMI Screens & Hardware Spec Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                4. Cấu trúc 05 màn hình hiển thị &amp; điều khiển trên KIH-G070-W (1024×600)
              </h4>
              <div className="space-y-2">
                {KAMAN_HMI_SCREENS.map((sc) => (
                  <div
                    key={sc.screenId}
                    className={`p-2.5 rounded-md border text-xs ${
                      isDark ? 'border-slate-700 bg-slate-900/50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="px-1.5 py-0.5 rounded text-[10.5px] font-mono bg-sky-600/15 text-sky-600 dark:text-sky-400">
                        {sc.screenId}
                      </span>
                      <span>{sc.screenName}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                      <strong>Hiển thị:</strong> {sc.mainWidgets}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <strong>Thao tác:</strong> {sc.operatorActions}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                5. Thông số kỹ thuật &amp; lắp đặt cơ điện Kaman KIH-G070-W
              </h4>
              <div className="space-y-2">
                {KAMAN_HARDWARE_SPECS.map((sp) => (
                  <div
                    key={sp.parameter}
                    className={`p-2.5 rounded-md border text-xs ${
                      isDark ? 'border-slate-700 bg-slate-900/50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {sp.parameter}
                      </span>
                      <span className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
                        {sp.category}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[11px]">{sp.specification}</div>
                    <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                      {sp.projectNote}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className={`p-3.5 rounded-md border space-y-1.5 ${
              isDark ? 'border-slate-700 bg-slate-900/50' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              01. Chế độ AUTO — Luân phiên Duty / Standby
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Mọi cụm bơm đôi (WP01B, WP02, WP04, WP05, FP07A, WP07B), máy khuấy MX03 và máy thổi khí
              AB04 tự động luân phiên 08 giờ/lượt (chỉnh được trên Kaman KIH-G070-W) hoặc theo chu kỳ phao.
              Khi mực nước đạt mức tràn HH, PLC gọi đồng thời cả 02 bơm chạy song song và kích còi/Alarm HMI.
            </p>
          </div>
          <div
            className={`p-3.5 rounded-md border space-y-1.5 ${
              isDark ? 'border-slate-700 bg-slate-900/50' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              02. Khởi động DOL &amp; Chống quá tải / Khô bể
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              100% động cơ dùng khởi động trực tiếp DOL (MPCB + Contactor + Rơ-le nhiệt). Tiếp điểm
              OL 95-96 cắt cứng cuộn hút K ngay cả khi chạy MAN; tiếp điểm OL 97-98 báo về PLC để tự
              động chuyển sang bơm dự phòng trong 2 giây. Phao mức cạn L ngắt sau độ trễ 3 giây chống cháy phớt.
            </p>
          </div>
          <div
            className={`p-3.5 rounded-md border space-y-1.5 ${
              isDark ? 'border-slate-700 bg-slate-900/50' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              03. Chế độ MANUAL — Hiệu chuẩn Bypass khi T&amp;C
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Khi chạy thử T&amp;C, kỹ sư gạt công tắc sang MAN để chạy từng bơm ở tốc độ định mức 50 Hz,
              mở dần van bypass DN34 hồi về bể hút trong khi quan sát áp kế PI và giá trị FLOWTECH R250 trên HMI Kaman KIH-G070-W.
              Khi đạt đúng lưu lượng thiết kế (ví dụ 2,20 m³/h cho WP02), chốt cố định góc mở van bypass rồi chuyển về AUTO.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

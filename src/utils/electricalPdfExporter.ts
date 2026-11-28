import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PROJECT_INFO } from '../data/wwtpData';
import {
  PLC_IO_LIST,
  POWER_FEEDERS_TABLE,
  PlcArchitectureSvg,
  PlcWiringSchematicSvg,
  SingleLineDiagramSvg,
} from '../components/ElectricalSingleLineSvg';
import { uint8ArrayToBase64 } from './htmlExporter';

interface JsPDFWithAutoTable extends jsPDF {
  lastAutoTable?: {
    finalY: number;
  };
}

interface CachedUnicodeFonts {
  regular: string;
  bold: string;
}

const COLOR_NAVY: [number, number, number] = [15, 23, 42];
const COLOR_SLATE: [number, number, number] = [51, 65, 85];
const COLOR_MUTED: [number, number, number] = [100, 116, 139];
const COLOR_BORDER: [number, number, number] = [203, 213, 225];
const COLOR_SURFACE: [number, number, number] = [248, 250, 252];
const COLOR_SKY: [number, number, number] = [2, 132, 199];

let cachedFontsPromise: Promise<CachedUnicodeFonts | null> | null = null;

async function fetchFontBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Không thể tải font ${url} (HTTP ${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  return uint8ArrayToBase64(new Uint8Array(buffer));
}

function loadUnicodeFonts(): Promise<CachedUnicodeFonts | null> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = Promise.all([
      fetchFontBase64('/fonts/DejaVuSans.ttf'),
      fetchFontBase64('/fonts/DejaVuSans-Bold.ttf'),
    ])
      .then(([regular, bold]) => ({ regular, bold }))
      .catch(() => null);
  }
  return cachedFontsPromise;
}

/**
 * Renders any pure light-mode React SVG drawing component offscreen into a crisp
 * 2x high-DPI PNG data URL suitable for embedding directly into an A4 Landscape PDF page.
 */
async function renderReactSvgToPngDataUrl(
  element: React.ReactElement,
  widthPx: number,
  heightPx: number,
  scale = 2
): Promise<string> {
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-99999px';
  host.style.top = '-99999px';
  host.style.width = `${widthPx}px`;
  host.style.height = `${heightPx}px`;
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);

  const root = createRoot(host);
  let serializedSvg = '';
  try {
    flushSync(() => {
      root.render(element);
    });
    const svgEl = host.querySelector('svg');
    if (!svgEl) {
      throw new Error('Không tìm thấy phần tử SVG bản vẽ để kết xuất PDF.');
    }
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(widthPx));
    clone.setAttribute('height', String(heightPx));
    serializedSvg = new XMLSerializer().serializeToString(clone);
  } finally {
    root.unmount();
    document.body.removeChild(host);
  }

  const svgBlob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${serializedSvg}`], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = blobUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(widthPx * scale);
    canvas.height = Math.round(heightPx * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Trình duyệt không hỗ trợ Canvas 2D để kết xuất bản vẽ PDF.');
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

function addFullSheetLandscapePage(
  doc: JsPDFWithAutoTable,
  fontFamily: string,
  pngDataUrl: string,
  imgAspect: number,
  sheetCode: string,
  sheetTitle: string,
  isFirstPageOfStandalone = false
) {
  if (!isFirstPageOfStandalone) {
    doc.addPage('a4', 'landscape');
  }

  const pageW = doc.internal.pageSize.getWidth(); // 297 mm
  const pageH = doc.internal.pageSize.getHeight(); // 210 mm
  const marginX = 9;
  const topY = 14.5;
  const bottomMargin = 13;

  // Compact top bar for each CAD sheet
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_NAVY[0], COLOR_NAVY[1], COLOR_NAVY[2]);
  doc.text(`${sheetCode} · ${sheetTitle}`, marginX, 10);

  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(COLOR_MUTED[0], COLOR_MUTED[1], COLOR_MUTED[2]);
  doc.text(`HTXLNT 52,8 m³/ngày · Khổ A4 ngang · 100% DOL (0% VFD)`, pageW - marginX, 10, {
    align: 'right',
  });

  const availW = pageW - marginX * 2;
  const availH = pageH - topY - bottomMargin;
  let drawW = availW;
  let drawH = drawW / imgAspect;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH * imgAspect;
  }
  const drawX = marginX + (availW - drawW) / 2;
  const drawY = topY + (availH - drawH) / 2;

  doc.addImage(pngDataUrl, 'PNG', drawX, drawY, drawW, drawH, undefined, 'FAST');
}

/**
 * Appends the complete 3-sheet Electrical & PLC Drawing Set (A4 Landscape) +
 * 12-Feeder Power/Cable Schedule + PLC I/O Schedule into an existing jsPDF document.
 */
export async function appendElectricalDrawingsToPdf(
  doc: JsPDFWithAutoTable,
  fontFamily: string,
  startOnExistingFirstPage = false
): Promise<void> {
  // Rasterize all 3 light-mode CAD drawings in crisp 2x resolution
  const [sldPng, wiringPng, archPng] = await Promise.all([
    renderReactSvgToPngDataUrl(
      React.createElement(SingleLineDiagramSvg, { theme: 'light-bim' }),
      1320,
      820,
      2
    ),
    renderReactSvgToPngDataUrl(
      React.createElement(PlcWiringSchematicSvg, { theme: 'light-bim' }),
      1320,
      820,
      2
    ),
    renderReactSvgToPngDataUrl(
      React.createElement(PlcArchitectureSvg, { theme: 'light-bim' }),
      1180,
      710,
      2
    ),
  ]);

  // Sheet 01: Single-Line Diagram (SLD-01)
  addFullSheetLandscapePage(
    doc,
    fontFamily,
    sldPng,
    1320 / 820,
    `${PROJECT_INFO.drawingCode}-SLD-01`,
    'TỜ 01: SƠ ĐỒ NGUYÊN LÝ MỘT SỢI TỦ ĐỘNG LỰC & ĐIỀU KHIỂN PLC (EP)',
    startOnExistingFirstPage
  );

  // Sheet 02: PLC Wiring & Typical DOL Schematic (WIR-02)
  addFullSheetLandscapePage(
    doc,
    fontFamily,
    wiringPng,
    1320 / 820,
    `${PROJECT_INFO.drawingCode}-WIR-02`,
    'TỜ 02: SƠ ĐỒ ĐẤU NỐI CHÂN PLC S7-1200 & MẠCH ĐIỂN HÌNH DOL',
    false
  );

  // Sheet 03: PLC Control Architecture & T&C Bypass Detail (PLC-03)
  addFullSheetLandscapePage(
    doc,
    fontFamily,
    archPng,
    1180 / 710,
    `${PROJECT_INFO.drawingCode}-PLC-03`,
    'TỜ 03: KIẾN TRÚC ĐIỀU KHIỂN PLC & CỤM ĐƯỜNG ỐNG BYPASS T&C',
    false
  );

  // Appendix Page (A4 Landscape): 12-Feeder Power/Cable Schedule + PLC I/O Table
  doc.addPage('a4', 'landscape');
  const marginX = 11;
  const topSafeY = 16;

  doc.setFillColor(COLOR_SKY[0], COLOR_SKY[1], COLOR_SKY[2]);
  doc.rect(marginX, 14, 2.2, 5.5, 'F');
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(10);
  doc.setTextColor(COLOR_NAVY[0], COLOR_NAVY[1], COLOR_NAVY[2]);
  doc.text(
    'PHỤ LỤC ĐIỆN 01 · BẢNG CHỌN THIẾT BỊ ĐÓNG CẮT, CONTACTOR & CỠ CÁP ĐỘNG LỰC TỦ EP (12 LỘ F1–F12)',
    marginX + 4.5,
    18
  );

  autoTable(doc, {
    startY: 22,
    margin: { left: marginX, right: marginX, top: topSafeY, bottom: 14 },
    head: [[
      'Lộ',
      'Mã TB',
      'Tên phụ tải & Chế độ',
      'P (kW)',
      'In',
      'MPCB / MCB',
      'Contactor / OL',
      'Cỡ cáp CXV',
      'Điều khiển & Cân chỉnh T&C',
    ]],
    body: POWER_FEEDERS_TABLE.map((f) => [
      f.feederId,
      f.tag,
      `${f.loadName} (${f.qtyMode})`,
      f.powerKw,
      f.ratedCurrentA,
      f.breakerSpec,
      `${f.contactorSpec}\n${f.overloadSpec}`,
      f.cableSpec,
      f.controlNote,
    ]),
    theme: 'grid',
    styles: {
      font: fontFamily,
      fontSize: 7.2,
      cellPadding: 2,
      textColor: COLOR_NAVY,
      lineColor: COLOR_BORDER,
      lineWidth: 0.18,
      valign: 'middle',
    },
    headStyles: {
      font: fontFamily,
      fontStyle: 'bold',
      fillColor: COLOR_NAVY,
      textColor: [255, 255, 255],
      fontSize: 7.2,
    },
    alternateRowStyles: {
      fillColor: COLOR_SURFACE,
    },
    columnStyles: {
      0: { cellWidth: 11, halign: 'center', fontStyle: 'bold', textColor: COLOR_SKY },
      1: { cellWidth: 26, fontStyle: 'bold' },
      2: { cellWidth: 50 },
      3: { cellWidth: 18, halign: 'center' },
      4: { cellWidth: 15, halign: 'center' },
      5: { cellWidth: 35 },
      6: { cellWidth: 38 },
      7: { cellWidth: 30 },
      8: { cellWidth: 52 },
    },
  });

  // Appendix 02: PLC S7-1200 I/O Table
  doc.addPage('a4', 'landscape');
  doc.setFillColor(COLOR_SKY[0], COLOR_SKY[1], COLOR_SKY[2]);
  doc.rect(marginX, 14, 2.2, 5.5, 'F');
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(10);
  doc.setTextColor(COLOR_NAVY[0], COLOR_NAVY[1], COLOR_NAVY[2]);
  doc.text(
    'PHỤ LỤC ĐIỆN 02 · BẢNG PHÂN CÔNG ĐỊA CHỈ I/O PLC SIEMENS S7-1200 (CPU 1214C + SM1223) & LIÊN ĐỘNG',
    marginX + 4.5,
    18
  );

  autoTable(doc, {
    startY: 22,
    margin: { left: marginX, right: marginX, top: topSafeY, bottom: 14 },
    head: [[
      'Địa chỉ PLC',
      'Kênh',
      'Tín hiệu điều khiển',
      'Mã thiết bị',
      'Khởi động',
      'Logic liên động & Cân chỉnh Bypass T&C (Không dùng biến tần)',
    ]],
    body: PLC_IO_LIST.map((r) => [
      r.address,
      r.channelType,
      r.signalName,
      r.deviceCode,
      r.starter,
      r.interlockRule,
    ]),
    theme: 'grid',
    styles: {
      font: fontFamily,
      fontSize: 7.2,
      cellPadding: 1.9,
      textColor: COLOR_NAVY,
      lineColor: COLOR_BORDER,
      lineWidth: 0.18,
      valign: 'middle',
    },
    headStyles: {
      font: fontFamily,
      fontStyle: 'bold',
      fillColor: COLOR_SLATE,
      textColor: [255, 255, 255],
      fontSize: 7.2,
    },
    alternateRowStyles: {
      fillColor: COLOR_SURFACE,
    },
    columnStyles: {
      0: { cellWidth: 26, fontStyle: 'bold', textColor: COLOR_SKY },
      1: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
      2: { cellWidth: 64, fontStyle: 'bold' },
      3: { cellWidth: 34 },
      4: { cellWidth: 30 },
      5: { cellWidth: 107 },
    },
  });
}

function buildTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
}

/**
 * Exports a dedicated, print-ready A4 Landscape PDF package containing:
 *  - Sheet 01: Single-Line Diagram (SLD-01)
 *  - Sheet 02: PLC S7-1200 Terminal Wiring & Typical DOL Schematic (WIR-02)
 *  - Sheet 03: PLC Architecture & Bypass T&C Detail (PLC-03)
 *  - Appendix 01: 12-Feeder Power/Cable Schedule
 *  - Appendix 02: PLC S7-1200 I/O Address Schedule
 */
export async function exportElectricalDrawingsPdf(): Promise<void> {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  }) as JsPDFWithAutoTable;

  const fonts = await loadUnicodeFonts();
  const fontFamily = fonts ? 'DejaVuSans' : 'helvetica';
  if (fonts) {
    doc.addFileToVFS('DejaVuSans.ttf', fonts.regular);
    doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');
    doc.addFileToVFS('DejaVuSans-Bold.ttf', fonts.bold);
    doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');
  }

  doc.setProperties({
    title: `Bộ Bản Vẽ Sơ Đồ 1 Sợi & Đấu Nối PLC S7-1200 — ${PROJECT_INFO.drawingCode}`,
    subject: `${PROJECT_INFO.itemName} - ${PROJECT_INFO.projectName}`,
    author: PROJECT_INFO.contractor,
    creator: 'Hệ thống mô phỏng BIM/P&ID 3D HTXLNT',
  });

  await appendElectricalDrawingsToPdf(doc, fontFamily, true);

  const exportedAt = new Date().toLocaleString('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();
    const marginX = 10;
    const footerY = ph - 5.5;

    doc.setDrawColor(COLOR_BORDER[0], COLOR_BORDER[1], COLOR_BORDER[2]);
    doc.setLineWidth(0.2);
    doc.line(marginX, footerY - 3.2, pw - marginX, footerY - 3.2);

    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(COLOR_MUTED[0], COLOR_MUTED[1], COLOR_MUTED[2]);
    doc.text(
      `Bộ Bản Vẽ Điện & PLC (SLD-01 / WIR-02 / PLC-03) · ${PROJECT_INFO.contractor} · ${PROJECT_INFO.projectName} · Xuất lúc ${exportedAt}`,
      marginX,
      footerY
    );
    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(7.0);
    doc.setTextColor(COLOR_SLATE[0], COLOR_SLATE[1], COLOR_SLATE[2]);
    doc.text(`Trang ${p} / ${totalPages}`, pw - marginX, footerY, { align: 'right' });
  }

  doc.save(`HoSo_BanVe_SoDo1Soi_PLC_${PROJECT_INFO.drawingCode}_${buildTimestamp()}.pdf`);
}

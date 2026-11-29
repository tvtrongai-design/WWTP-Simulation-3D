import ExcelJS from 'exceljs';
import {
  BOQ_CATEGORY_META,
  BOQ_ITEMS,
  BYPASS_CALIBRATION_SPECS,
  BoqCategory,
  BoqItem,
} from '../data/boqAndProcessData';
import { PROJECT_INFO } from '../data/wwtpData';

const FONT_NAME = 'Times New Roman';

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
};

const HEADER_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'medium', color: { argb: 'FF0F172A' } },
  left: { style: 'thin', color: { argb: 'FF334155' } },
  bottom: { style: 'medium', color: { argb: 'FF0F172A' } },
  right: { style: 'thin', color: { argb: 'FF334155' } },
};

const SECTION_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FF64748B' } },
  left: { style: 'thin', color: { argb: 'FF94A3B8' } },
  bottom: { style: 'thin', color: { argb: 'FF64748B' } },
  right: { style: 'thin', color: { argb: 'FF94A3B8' } },
};

/**
 * Estimates wrapped visual row height (in Excel points) so long Vietnamese technical specs
 * never clip or overlap when printed to A4 Landscape.
 */
function estimateRowHeight(
  cells: { text: string; colWidth: number }[],
  minHeight = 22,
  lineHeight = 14.5
): number {
  let maxLines = 1;
  for (const { text, colWidth } of cells) {
    if (!text) continue;
    const effectiveCharsPerLine = Math.max(8, Math.floor(colWidth * 0.88));
    const paragraphs = text.split(/\r?\n/);
    let totalLines = 0;
    for (const p of paragraphs) {
      totalLines += Math.max(1, Math.ceil(p.length / effectiveCharsPerLine));
    }
    if (totalLines > maxLines) maxLines = totalLines;
  }
  return Math.max(minHeight, Math.ceil(maxLines * lineHeight + 8));
}

function applyA4LandscapeFitOnePageWidth(
  ws: ExcelJS.Worksheet,
  printTitlesRow: string,
  footerLeft: string
): void {
  ws.pageSetup = {
    paperSize: 9, // ISO A4 (210 × 297 mm)
    orientation: 'landscape',
    fitToPage: true,
    fitToWidth: 1, // Fit all columns strictly onto 1 page wide
    fitToHeight: 0, // Automatic vertical pagination
    horizontalCentered: true,
    verticalCentered: false,
    margins: {
      left: 0.32,
      right: 0.32,
      top: 0.45,
      bottom: 0.48,
      header: 0.22,
      footer: 0.24,
    },
    printTitlesRow,
  };
  ws.headerFooter = {
    oddHeader: `&L&"Times New Roman,Regular"&8${PROJECT_INFO.itemName} (${PROJECT_INFO.drawingCode})&R&"Times New Roman,Regular"&8${PROJECT_INFO.peakCapacity}`,
    oddFooter: `&L&"Times New Roman,Italic"&8${footerLeft}&R&"Times New Roman,Regular"&8Trang &P / &N`,
  };
}

/**
 * Generates a fully formatted Excel (.xlsx) BOQ workbook configured for A4 Landscape
 * with Fit-All-Columns-On-1-Page print setup, repeating headers, auto row heights,
 * real numeric quantities, formulas, and a secondary T&C Bypass Calibration sheet.
 */
export async function buildBoqWorkbookBuffer(items: BoqItem[] = BOQ_ITEMS): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = PROJECT_INFO.contractor;
  wb.created = new Date();
  wb.modified = new Date();

  // =========================================================================
  // SHEET 1: BẢNG TỔNG HỢP KHỐI LƯỢNG (BOQ) — A4 NẰM NGANG, FIT 1 TRANG NGANG
  // =========================================================================
  const ws = wb.addWorksheet('BOQ_TongHop', {
    views: [{ state: 'frozen', ySplit: 7, showGridLines: true }],
    properties: { defaultRowHeight: 22 },
  });

  // 8 balanced columns engineered for A4 Landscape (total ~148 char units)
  const colWidths = [6, 15, 32, 36, 17, 8, 10, 29];
  ws.columns = [
    { key: 'stt', width: colWidths[0] },
    { key: 'code', width: colWidths[1] },
    { key: 'name', width: colWidths[2] },
    { key: 'spec', width: colWidths[3] },
    { key: 'material', width: colWidths[4] },
    { key: 'unit', width: colWidths[5] },
    { key: 'qty', width: colWidths[6] },
    { key: 'note', width: colWidths[7] },
  ];

  // Row 1: Corporate Title Banner
  ws.mergeCells('A1:H1');
  const titleCell = ws.getCell('A1');
  titleCell.value = 'BẢNG TỔNG HỢP KHỐI LƯỢNG THIẾT BỊ, VẬT TƯ ĐƯỜNG ỐNG & PHỤ KIỆN (BOQ)';
  titleCell.font = { name: FONT_NAME, size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  ws.getRow(1).height = 30;

  // Row 2: Project & Investor Info
  ws.mergeCells('A2:H2');
  const info1 = ws.getCell('A2');
  info1.value = `Dự án: ${PROJECT_INFO.projectName}  |  Hạng mục: ${PROJECT_INFO.itemName}  |  Mã hồ sơ: ${PROJECT_INFO.drawingCode}`;
  info1.font = { name: FONT_NAME, size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
  info1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
  info1.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
  ws.getRow(2).height = 20;

  // Row 3: Location, Capacity & Standard
  ws.mergeCells('A3:H3');
  const info2 = ws.getCell('A3');
  info2.value = `Địa điểm: ${PROJECT_INFO.address}  |  Công suất đỉnh: ${PROJECT_INFO.peakCapacity} (${PROJECT_INFO.qxl})  |  Quy chuẩn: ${PROJECT_INFO.waterStandard}`;
  info2.font = { name: FONT_NAME, size: 10, color: { argb: 'FF334155' } };
  info2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
  info2.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
  ws.getRow(3).height = 19;

  // Row 4: Engineering Control Principle Note (Zero VFD / 100% DOL + Bypass T&C)
  ws.mergeCells('A4:H4');
  const info3 = ws.getCell('A4');
  info3.value =
    'Nguyên tắc kỹ thuật: 100% thiết bị động cơ khởi động trực tiếp DOL (KHÔNG dùng biến tần). Các cụm bơm bố trí nhánh Bypass DN34 gắn van tiết lưu tay có khóa chốt để cân chỉnh & khống chế đúng lưu lượng thiết kế khi T&C. Đường ống lắp cùm Inox 304 lót EPDM & ty ren tiêu chuẩn.';
  info3.font = { name: FONT_NAME, size: 9.5, italic: true, color: { argb: 'FF0369A1' } };
  info3.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F9FF' } };
  info3.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
  info3.border = {
    top: { style: 'thin', color: { argb: 'FFBAE6FD' } },
    left: { style: 'thin', color: { argb: 'FFBAE6FD' } },
    bottom: { style: 'thin', color: { argb: 'FFBAE6FD' } },
    right: { style: 'thin', color: { argb: 'FFBAE6FD' } },
  };
  ws.getRow(4).height = 28;

  // Row 5: Summary KPI strip
  const eqCount = items.filter((i) => i.category === 'equipment').length;
  const pipeItems = items.filter((i) => i.category === 'piping');
  const totalPipeM = pipeItems.reduce((s, i) => s + i.quantity, 0);
  const fitCount = items.filter((i) => i.category === 'fittings').length;
  const cableItems = items.filter((i) => i.category === 'cables');
  const totalCableM = cableItems.reduce((s, i) => s + i.quantity, 0);

  ws.mergeCells('A5:C5');
  ws.getCell('A5').value = `Tổng BOQ: ${items.length} mục (Thiết bị: ${eqCount} · Ống: ${pipeItems.length} · Phụ kiện: ${fitCount} · Cáp điện: ${cableItems.length})`;
  ws.mergeCells('D5:E5');
  ws.getCell('D5').value = `Tổng chiều dài: Ống ${totalPipeM} m · Cáp điện & ĐK ${totalCableM} m`;
  ws.mergeCells('F5:H5');
  ws.getCell('F5').value = `Khổ giấy in: A4 Nằm ngang (Landscape) · Fit All Columns on 1 Page`;
  for (const addr of ['A5', 'D5', 'F5']) {
    const c = ws.getCell(addr);
    c.font = { name: FONT_NAME, size: 9.5, bold: true, color: { argb: 'FF1E293B' } };
    c.alignment = {
      horizontal: addr === 'F5' ? 'right' : 'left',
      vertical: 'middle',
    };
  }
  ws.getRow(5).height = 19;

  // Row 6: Thin spacer
  ws.getRow(6).height = 6;

  // Row 7: Table Column Headers (Repeated on every printed page)
  const headerLabels = [
    'STT',
    'MÃ HIỆU',
    'TÊN THIẾT BỊ / VẬT TƯ / PHỤ KIỆN',
    'QUY CÁCH KỸ THUẬT',
    'VẬT LIỆU',
    'ĐVT',
    'KHỐI LƯỢNG',
    'GHI CHÚ KỸ THUẬT & T&C',
  ];
  const headerRow = ws.getRow(7);
  headerRow.height = 28;
  headerLabels.forEach((label, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = label;
    cell.font = { name: FONT_NAME, size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  // Populate Categorized Rows
  let currentRowIdx = 8;
  const categories: BoqCategory[] = ['equipment', 'piping', 'fittings', 'cables'];
  const dataRowIndicesByCat: Record<BoqCategory, number[]> = {
    equipment: [],
    piping: [],
    fittings: [],
    cables: [],
  };

  for (const cat of categories) {
    const catItems = items.filter((i) => i.category === cat);
    if (catItems.length === 0) continue;

    const meta = BOQ_CATEGORY_META[cat];
    ws.mergeCells(currentRowIdx, 1, currentRowIdx, 8);
    const secRow = ws.getRow(currentRowIdx);
    secRow.height = 23;
    const secCell = secRow.getCell(1);
    secCell.value = `PHẦN ${meta.roman}: ${meta.title.toUpperCase()}  (${catItems.length} hạng mục — ${meta.subtitle})`;
    secCell.font = { name: FONT_NAME, size: 10, bold: true, color: { argb: 'FF0F172A' } };
    secCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
    secCell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
    for (let c = 1; c <= 8; c++) {
      secRow.getCell(c).border = SECTION_BORDER;
      secRow.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
    }
    currentRowIdx++;

    catItems.forEach((item, rowOffset) => {
      const row = ws.getRow(currentRowIdx);
      const isAlt = rowOffset % 2 === 1;
      const bgArgb = isAlt ? 'FFF8FAFC' : 'FFFFFFFF';

      row.getCell(1).value = item.stt;
      row.getCell(2).value = item.code;
      row.getCell(3).value = item.name;
      row.getCell(4).value = item.spec;
      row.getCell(5).value = item.material;
      row.getCell(6).value = item.unit;
      row.getCell(7).value = item.quantity;
      row.getCell(8).value = item.note;

      row.height = estimateRowHeight(
        [
          { text: item.name, colWidth: colWidths[2] },
          { text: item.spec, colWidth: colWidths[3] },
          { text: item.material, colWidth: colWidths[4] },
          { text: item.note, colWidth: colWidths[7] },
        ],
        22,
        14
      );

      for (let c = 1; c <= 8; c++) {
        const cell = row.getCell(c);
        cell.border = THIN_BORDER;
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
        cell.font = {
          name: FONT_NAME,
          size: 10,
          bold: c === 2 || c === 7,
          color: { argb: c === 2 ? 'FF0369A1' : 'FF0F172A' },
        };
        if (c === 1 || c === 2 || c === 6) {
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        } else if (c === 7) {
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
          cell.numFmt = Number.isInteger(item.quantity) ? '#,##0' : '#,##0.##';
        } else {
          cell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
        }
      }

      dataRowIndicesByCat[cat].push(currentRowIdx);
      currentRowIdx++;
    });

    // Category Subtotal Row
    const subRow = ws.getRow(currentRowIdx);
    subRow.height = 21;
    ws.mergeCells(currentRowIdx, 1, currentRowIdx, 5);
    const subLabel = subRow.getCell(1);
    const firstR = dataRowIndicesByCat[cat][0];
    const lastR = dataRowIndicesByCat[cat][dataRowIndicesByCat[cat].length - 1];

    if (cat === 'piping') {
      subLabel.value = `Cộng Phần ${meta.roman} — Tổng chiều dài toàn bộ các tuyến đường ống & ống luồn cáp:`;
      subRow.getCell(6).value = 'm';
      subRow.getCell(7).value = { formula: `SUM(G${firstR}:G${lastR})`, result: totalPipeM };
      subRow.getCell(7).numFmt = '#,##0.##';
      subRow.getCell(8).value = 'Đã bao gồm 5% hao hụt cắt nối & nhánh Bypass DN34';
    } else if (cat === 'cables') {
      subLabel.value = `Cộng Phần ${meta.roman} — Tổng chiều dài cáp động lực, điều khiển, tín hiệu & tiếp địa:`;
      subRow.getCell(6).value = 'm';
      subRow.getCell(7).value = { formula: `SUM(G${firstR}:G${lastR})`, result: totalCableM };
      subRow.getCell(7).numFmt = '#,##0.##';
      subRow.getCell(8).value = 'Đã gồm ~10% dự phòng uốn vòng mương KT & đấu đầu tủ EP';
    } else {
      subLabel.value = `Cộng Phần ${meta.roman} — Số lượng danh mục:`;
      subRow.getCell(6).value = 'Mục';
      subRow.getCell(7).value = { formula: `COUNTA(B${firstR}:B${lastR})`, result: catItems.length };
      subRow.getCell(7).numFmt = '#,##0';
      subRow.getCell(8).value =
        cat === 'equipment'
          ? 'Toàn bộ động cơ chạy DOL 50Hz (không dùng biến tần)'
          : 'Đầy đủ van bypass T&C, hộp nối IP68, co lơi, co 45° & cùm Inox 304';
    }

    for (let c = 1; c <= 8; c++) {
      const cell = subRow.getCell(c);
      cell.border = SECTION_BORDER;
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
      cell.font = {
        name: FONT_NAME,
        size: 10,
        bold: c === 1 || c === 7,
        italic: c === 8,
        color: { argb: c === 7 ? 'FF0369A1' : 'FF0F172A' },
      };
      if (c === 1) cell.alignment = { horizontal: 'right', vertical: 'middle' };
      else if (c === 6) cell.alignment = { horizontal: 'center', vertical: 'middle' };
      else if (c === 7) cell.alignment = { horizontal: 'right', vertical: 'middle' };
      else cell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
    }
    currentRowIdx++;
  }

  // Grand Summary Row
  const totalRow = ws.getRow(currentRowIdx);
  totalRow.height = 24;
  ws.mergeCells(currentRowIdx, 1, currentRowIdx, 5);
  totalRow.getCell(1).value = 'TỔNG CỘNG DANH MỤC HỒ SƠ BOQ TOÀN TRẠM (52,8 m³/NGÀY.ĐÊM):';
  totalRow.getCell(6).value = 'Hạng mục';
  totalRow.getCell(7).value = items.length;
  totalRow.getCell(7).numFmt = '#,##0';
  totalRow.getCell(8).value = `Đạt ${PROJECT_INFO.waterStandard} & ${PROJECT_INFO.odorStandard}`;
  for (let c = 1; c <= 8; c++) {
    const cell = totalRow.getCell(c);
    cell.border = HEADER_BORDER;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    cell.font = { name: FONT_NAME, size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    if (c === 1) cell.alignment = { horizontal: 'right', vertical: 'middle' };
    else if (c === 6) cell.alignment = { horizontal: 'center', vertical: 'middle' };
    else if (c === 7) cell.alignment = { horizontal: 'right', vertical: 'middle' };
    else cell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
  }
  currentRowIdx += 2;

  // Signature Block (3 clean columns fitting inside A..H)
  ws.mergeCells(currentRowIdx, 1, currentRowIdx, 3);
  ws.mergeCells(currentRowIdx, 4, currentRowIdx, 5);
  ws.mergeCells(currentRowIdx, 6, currentRowIdx, 8);
  const sigTitleRow = ws.getRow(currentRowIdx);
  sigTitleRow.height = 20;
  sigTitleRow.getCell(1).value = 'ĐẠI DIỆN CHỦ ĐẦU TƯ';
  sigTitleRow.getCell(4).value = 'CHUYÊN GIA CÔNG NGHỆ MÔI TRƯỜNG';
  sigTitleRow.getCell(6).value = 'NHÀ THẦU THI CÔNG MEP';
  for (const col of [1, 4, 6]) {
    const cell = sigTitleRow.getCell(col);
    cell.font = { name: FONT_NAME, size: 10, bold: true, color: { argb: 'FF0F172A' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  }

  currentRowIdx++;
  ws.mergeCells(currentRowIdx, 1, currentRowIdx, 3);
  ws.mergeCells(currentRowIdx, 4, currentRowIdx, 5);
  ws.mergeCells(currentRowIdx, 6, currentRowIdx, 8);
  const sigSubRow = ws.getRow(currentRowIdx);
  sigSubRow.height = 18;
  sigSubRow.getCell(1).value = PROJECT_INFO.investor;
  sigSubRow.getCell(4).value = '(Ký, ghi rõ họ tên)';
  sigSubRow.getCell(6).value = PROJECT_INFO.contractor;
  for (const col of [1, 4, 6]) {
    const cell = sigSubRow.getCell(col);
    cell.font = { name: FONT_NAME, size: 9.5, italic: true, color: { argb: 'FF475569' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  }

  // Reserve clean signature space rows
  ws.getRow(currentRowIdx + 1).height = 42;

  // Enforce strict A4 Landscape + Fit All Columns on 1 Page Wide
  applyA4LandscapeFitOnePageWidth(
    ws,
    '7:7',
    `${PROJECT_INFO.contractor} — Bảng khối lượng thiết bị & vật tư (BOQ) · Khổ giấy A4 Nằm ngang`
  );

  // =========================================================================
  // SHEET 2: QUY TRÌNH CÂN CHỈNH VAN BYPASS T&C (100% DOL — KHÔNG BIẾN TẦN)
  // =========================================================================
  const ws2 = wb.addWorksheet('CanChinh_Bypass_TC', {
    views: [{ state: 'frozen', ySplit: 5, showGridLines: true }],
    properties: { defaultRowHeight: 24 },
  });

  const colWidths2 = [6, 15, 24, 16, 20, 26, 44];
  ws2.columns = [
    { key: 'stt', width: colWidths2[0] },
    { key: 'code', width: colWidths2[1] },
    { key: 'tank', width: colWidths2[2] },
    { key: 'starter', width: colWidths2[3] },
    { key: 'flow', width: colWidths2[4] },
    { key: 'bypass', width: colWidths2[5] },
    { key: 'proc', width: colWidths2[6] },
  ];

  ws2.mergeCells('A1:G1');
  const s2Title = ws2.getCell('A1');
  s2Title.value = 'BẢNG HƯỚNG DẪN CÂN CHỈNH LƯU LƯỢNG BẰNG ĐƯỜNG ỐNG BYPASS KHI T&C (KHÔNG DÙNG BIẾN TẦN)';
  s2Title.font = { name: FONT_NAME, size: 13.5, bold: true, color: { argb: 'FFFFFFFF' } };
  s2Title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  s2Title.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  ws2.getRow(1).height = 28;

  ws2.mergeCells('A2:G2');
  const s2Sub = ws2.getCell('A2');
  s2Sub.value = `Dự án: ${PROJECT_INFO.projectName}  |  Công suất: ${PROJECT_INFO.peakCapacity}  |  Điều khiển PLC Siemens S7-1200 · 100% Khởi động trực tiếp DOL`;
  s2Sub.font = { name: FONT_NAME, size: 10, italic: true, color: { argb: 'FF334155' } };
  s2Sub.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F9FF' } };
  s2Sub.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
  ws2.getRow(2).height = 20;

  ws2.mergeCells('A3:G3');
  const s2Rule = ws2.getCell('A3');
  s2Rule.value =
    'Nguyên tắc: Giữ van chặn tuyến chính mở 100% (tránh ép đầu bơm gây nóng/xâm thực), mở dần van tiết lưu nhánh Bypass DN34 hồi về bể hút để đạt đúng Q_thiết kế theo đồng hồ FLOWTECH / FM07B / áp kế PI, sau đó khóa chốt cố định vị trí tay van.';
  s2Rule.font = { name: FONT_NAME, size: 9.5, color: { argb: 'FF0369A1' } };
  s2Rule.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
  ws2.getRow(3).height = 26;
  ws2.getRow(4).height = 6;

  const s2Headers = [
    'STT',
    'MÃ THIẾT BỊ',
    'VỊ TRÍ CÔNG TRÌNH',
    'CÔNG SUẤT / KHỞI ĐỘNG',
    'Q ĐỊNH MỨC → Q THIẾT KẾ',
    'CƠ CẤU BYPASS & ĐO KIỂM',
    'QUY TRÌNH CÂN CHỈNH KHI T&C',
  ];
  const s2HeadRow = ws2.getRow(5);
  s2HeadRow.height = 28;
  s2Headers.forEach((h, idx) => {
    const cell = s2HeadRow.getCell(idx + 1);
    cell.value = h;
    cell.font = { name: FONT_NAME, size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = HEADER_BORDER;
  });

  BYPASS_CALIBRATION_SPECS.forEach((b, idx) => {
    const r = ws2.getRow(6 + idx);
    const bgArgb = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
    const col4Val = `${b.powerKw}\n${b.starterType}`;
    const col5Val = `${b.ratedPumpQ}\n→ ${b.targetDesignQ}`;
    const col6Val = `${b.bypassPipe}\n(${b.instrumentCheck})`;

    r.getCell(1).value = idx + 1;
    r.getCell(2).value = b.pumpCode;
    r.getCell(3).value = b.tankName;
    r.getCell(4).value = col4Val;
    r.getCell(5).value = col5Val;
    r.getCell(6).value = col6Val;
    r.getCell(7).value = b.tcProcedure;

    r.height = estimateRowHeight(
      [
        { text: b.tankName, colWidth: colWidths2[2] },
        { text: col4Val, colWidth: colWidths2[3] },
        { text: col5Val, colWidth: colWidths2[4] },
        { text: col6Val, colWidth: colWidths2[5] },
        { text: b.tcProcedure, colWidth: colWidths2[6] },
      ],
      30,
      14.5
    );

    for (let c = 1; c <= 7; c++) {
      const cell = r.getCell(c);
      cell.border = THIN_BORDER;
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
      cell.font = {
        name: FONT_NAME,
        size: 10,
        bold: c === 2,
        color: { argb: c === 2 ? 'FF0369A1' : 'FF0F172A' },
      };
      cell.alignment = {
        horizontal: c === 1 || c === 2 || c === 4 ? 'center' : 'left',
        vertical: 'middle',
        wrapText: true,
      };
    }
  });

  applyA4LandscapeFitOnePageWidth(
    ws2,
    '5:5',
    `${PROJECT_INFO.contractor} — Quy trình T&C cân chỉnh van Bypass (100% DOL, Không biến tần)`
  );

  return wb.xlsx.writeBuffer();
}

export async function exportBoqExcelXlsx(
  items: BoqItem[] = BOQ_ITEMS,
  filenameSuffix?: string
): Promise<void> {
  const buffer = await buildBoqWorkbookBuffer(items);
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const suffix = filenameSuffix ? `_${filenameSuffix}` : '';
  a.href = url;
  a.download = `BOQ_HTXLNT_52.8m3_${PROJECT_INFO.drawingCode}${suffix}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

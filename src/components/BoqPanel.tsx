import React, { useMemo, useState } from 'react';
import { ArrowUpRight, FileCode2, FileSpreadsheet, Search } from 'lucide-react';
import {
  BOQ_CATEGORY_META,
  BOQ_ITEMS,
  BoqCategory,
  buildBoqHtml,
  downloadTextFile,
} from '../data/boqAndProcessData';
import { exportBoqExcelXlsx } from '../utils/boqExcelExporter';
import { PROJECT_INFO, ThemeMode } from '../data/wwtpData';

interface BoqPanelProps {
  theme: ThemeMode;
  onSelectEntity?: (id: string) => void;
}

type FilterMode = 'all' | BoqCategory;

export const BoqPanel: React.FC<BoqPanelProps> = ({ theme, onSelectEntity }) => {
  const isDark = theme === 'dark-studio';
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const [exportingXlsx, setExportingXlsx] = useState(false);
  const [exportedNote, setExportedNote] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BOQ_ITEMS.filter((item) => {
      if (filter !== 'all' && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.spec.toLowerCase().includes(q) ||
        item.material.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const counts = useMemo(() => {
    const eq = BOQ_ITEMS.filter((i) => i.category === 'equipment').length;
    const pipe = BOQ_ITEMS.filter((i) => i.category === 'piping').length;
    const fit = BOQ_ITEMS.filter((i) => i.category === 'fittings').length;
    const cab = BOQ_ITEMS.filter((i) => i.category === 'cables').length;
    const totalPipeMeters = BOQ_ITEMS.filter((i) => i.category === 'piping').reduce(
      (sum, i) => sum + i.quantity,
      0
    );
    const totalCableMeters = BOQ_ITEMS.filter((i) => i.category === 'cables').reduce(
      (sum, i) => sum + i.quantity,
      0
    );
    return { eq, pipe, fit, cab, total: BOQ_ITEMS.length, totalPipeMeters, totalCableMeters };
  }, []);

  const handleExportExcel = async () => {
    if (exportingXlsx) return;
    setExportingXlsx(true);
    try {
      const suffix = filter === 'all' ? undefined : filter.toUpperCase();
      await exportBoqExcelXlsx(filteredItems.length > 0 ? filteredItems : BOQ_ITEMS, suffix);
      setExportedNote('Đã tải file Excel (.xlsx) khổ A4 nằm ngang, fit 1 trang');
      window.setTimeout(() => setExportedNote(null), 3200);
    } finally {
      setExportingXlsx(false);
    }
  };

  const handleExportHtml = () => {
    const html = buildBoqHtml(filteredItems.length > 0 ? filteredItems : BOQ_ITEMS);
    downloadTextFile(
      html,
      `BOQ_HTXLNT_52.8m3_${PROJECT_INFO.drawingCode}.html`,
      'text/html;charset=utf-8;'
    );
    setExportedNote('Đã tải bảng BOQ khổ A4 ngang (.html)');
    window.setTimeout(() => setExportedNote(null), 2600);
  };

  const categoriesToRender: BoqCategory[] =
    filter === 'all' ? ['equipment', 'piping', 'fittings', 'cables'] : [filter];

  return (
    <div className="space-y-4">
      {/* Header & Export Actions */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">
            Bảng Tổng Hợp Khối Lượng Thiết Bị, Đường Ống, Phụ Kiện &amp; Cáp Điện (BOQ)
          </h3>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span className="font-mono tabular-nums">{counts.total} hạng mục</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {counts.totalPipeMeters} m đường ống · {counts.totalCableMeters} m cáp điện &amp; điều khiển
            </span>
            <span aria-hidden="true">·</span>
            <span>Xuất Excel (.xlsx) định dạng chuẩn A4 nằm ngang, fit 1 trang ngang</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {exportedNote && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {exportedNote}
            </span>
          )}
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={exportingXlsx}
            title="Xuất file Excel (.xlsx) đã định dạng hoàn chỉnh, khổ giấy A4 nằm ngang, các cột fit gọn trong 1 trang giấy"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{exportingXlsx ? 'Đang tạo Excel...' : 'Xuất Excel (.xlsx · A4 ngang)'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportHtml}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isDark
                ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>Xuất Bảng BOQ (.html)</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div
        className={`grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-md border ${
          isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50/70'
        }`}
      >
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Phần I · Thiết bị &amp; Tủ PLC</div>
          <div className="mt-0.5 text-sm font-mono font-semibold tabular-nums">{counts.eq} nhóm</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Phần II · Đường ống &amp; Bảo vệ</div>
          <div className="mt-0.5 text-sm font-mono font-semibold tabular-nums">
            {counts.pipe} tuyến ({counts.totalPipeMeters} m)
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Phần III · Van, Phụ kiện &amp; Cùm</div>
          <div className="mt-0.5 text-sm font-mono font-semibold tabular-nums">{counts.fit} chủng loại</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Phần IV · Cáp điện &amp; Điều khiển</div>
          <div className="mt-0.5 text-sm font-mono font-semibold tabular-nums text-sky-600 dark:text-sky-400">
            {counts.cab} loại ({counts.totalCableMeters} m)
          </div>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className={`flex flex-wrap items-center gap-1 p-1 rounded-md border ${
            isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-100'
          }`}
        >
          {(
            [
              { id: 'all', label: `Tất cả (${counts.total})` },
              { id: 'equipment', label: `I. Thiết bị (${counts.eq})` },
              { id: 'piping', label: `II. Đường ống (${counts.pipe})` },
              { id: 'fittings', label: `III. Van & Phụ kiện (${counts.fit})` },
              { id: 'cables', label: `IV. Cáp điện & ĐK (${counts.cab})` },
            ] as { id: FilterMode; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === f.id
                  ? isDark
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-slate-900 shadow-xs'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[220px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mã hiệu, vật tư, DN, bypass..."
            className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-md border outline-none transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-sky-500'
                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-sky-600'
            }`}
          />
        </div>
      </div>

      {/* High-Density BOQ Table */}
      <div
        className={`overflow-x-auto border rounded-md ${
          isDark ? 'border-slate-700' : 'border-slate-200'
        }`}
      >
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr
              className={
                isDark
                  ? 'bg-slate-800 text-slate-200 border-b border-slate-700'
                  : 'bg-slate-100 text-slate-800 border-b border-slate-200'
              }
            >
              <th className="px-2.5 py-2.5 font-semibold text-right w-10">STT</th>
              <th className="px-2.5 py-2.5 font-semibold whitespace-nowrap w-28">Mã hiệu</th>
              <th className="px-3 py-2.5 font-semibold">Tên thiết bị / Vật tư &amp; Quy cách</th>
              <th className="px-2.5 py-2.5 font-semibold whitespace-nowrap">Vật liệu</th>
              <th className="px-2 py-2.5 font-semibold text-center whitespace-nowrap">ĐVT</th>
              <th className="px-2.5 py-2.5 font-semibold text-right whitespace-nowrap">KL</th>
              <th className="px-3 py-2.5 font-semibold">Ghi chú kỹ thuật</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                  Không tìm thấy hạng mục nào khớp với từ khóa &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              categoriesToRender.map((cat) => {
                const catRows = filteredItems.filter((i) => i.category === cat);
                if (catRows.length === 0) return null;
                const meta = BOQ_CATEGORY_META[cat];
                return (
                  <React.Fragment key={cat}>
                    <tr className={isDark ? 'bg-slate-800/70' : 'bg-slate-50'}>
                      <td colSpan={7} className="px-3 py-2 font-semibold">
                        <span>
                          Phần {meta.roman}. {meta.title}
                        </span>
                        <span className="ml-2 font-normal text-[11px] text-slate-500 dark:text-slate-400">
                          {meta.subtitle}
                        </span>
                      </td>
                    </tr>
                    {catRows.map((item) => (
                      <tr
                        key={item.stt}
                        className={
                          isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/80'
                        }
                      >
                        <td className="px-2.5 py-2 text-right font-mono tabular-nums text-slate-500">
                          {item.stt}
                        </td>
                        <td className="px-2.5 py-2 font-mono font-semibold text-sky-600 dark:text-sky-400 whitespace-nowrap">
                          {item.entityId && onSelectEntity ? (
                            <button
                              type="button"
                              onClick={() => onSelectEntity(item.entityId!)}
                              title="Xem vị trí trên mô hình 3D"
                              className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                            >
                              <span>{item.code}</span>
                              <ArrowUpRight className="w-3 h-3 opacity-70" />
                            </button>
                          ) : (
                            item.code
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <div className="font-medium">{item.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {item.spec}
                          </div>
                        </td>
                        <td className="px-2.5 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {item.material}
                        </td>
                        <td className="px-2 py-2 text-center whitespace-nowrap">{item.unit}</td>
                        <td className="px-2.5 py-2 text-right font-mono font-semibold tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300">
                          {item.note}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

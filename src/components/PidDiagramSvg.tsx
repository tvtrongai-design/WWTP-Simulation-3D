import React, { useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  Download,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  PROJECT_INFO,
  ThemeMode,
  getEntityInfo,
  isTankSpec,
} from '../data/wwtpData';

interface PidDiagramSvgProps {
  theme: ThemeMode;
  selectedId: string | null;
  onSelectEntity: (id: string) => void;
}

type PidLayerKey = 'water' | 'sludge' | 'air' | 'chemical' | 'odor' | 'control';

interface PidLayerConfig {
  key: PidLayerKey;
  label: string;
  color: string;
}

const PID_LAYERS: PidLayerConfig[] = [
  { key: 'water', label: 'Nước thải & Nước sạch', color: '#2563eb' },
  { key: 'sludge', label: 'Bùn & Rửa lọc', color: '#b45309' },
  { key: 'air', label: 'Khí nén (Inox / HDPE)', color: '#ec4899' },
  { key: 'chemical', label: '04 Hóa chất (ĐL01–04)', color: '#10b981' },
  { key: 'odor', label: 'Thu gom khí mùi (BH)', color: '#9333ea' },
  { key: 'control', label: 'Tín hiệu & Điện (PLC)', color: '#dc2626' },
];

// Reusable ISO 10628 Gate Valve (bowtie symbol)
const GateValve: React.FC<{
  x: number;
  y: number;
  vertical?: boolean;
  color: string;
  bg: string;
}> = ({ x, y, vertical = false, color, bg }) => (
  <g transform={`translate(${x},${y}) ${vertical ? 'rotate(90)' : ''}`}>
    <polygon
      points="-8,-5 0,0 -8,5 8,-5 0,0 8,5"
      fill={bg}
      stroke={color}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
    <line x1={0} y1={0} x2={0} y2={-9} stroke={color} strokeWidth={1.4} />
    <line x1={-5} y1={-9} x2={5} y2={-9} stroke={color} strokeWidth={1.8} />
  </g>
);

// Reusable ISO 10628 Check Valve (non-return symbol)
const CheckValve: React.FC<{
  x: number;
  y: number;
  angle?: number;
  color: string;
  bg: string;
}> = ({ x, y, angle = 0, color, bg }) => (
  <g transform={`translate(${x},${y}) rotate(${angle})`}>
    <polygon
      points="-7,-5 6,0 -7,5"
      fill={bg}
      stroke={color}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
    <line x1={6} y1={-5.5} x2={6} y2={5.5} stroke={color} strokeWidth={2} />
  </g>
);

// Reusable ISA-5.1 Instrument Bubble (LS, FT, PI, FM)
const InstrumentBubble: React.FC<{
  x: number;
  y: number;
  topText: string;
  botText: string;
  color: string;
  bg: string;
  textColor: string;
}> = ({ x, y, topText, botText, color, bg, textColor }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={13} fill={bg} stroke={color} strokeWidth={1.4} />
    <line x1={-12} y1={0} x2={12} y2={0} stroke={color} strokeWidth={0.9} />
    <text
      x={0}
      y={-3}
      textAnchor="middle"
      fontSize={7.5}
      fontWeight={700}
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      fill={textColor}
    >
      {topText}
    </text>
    <text
      x={0}
      y={8.5}
      textAnchor="middle"
      fontSize={7}
      fontWeight={600}
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      fill={textColor}
    >
      {botText}
    </text>
  </g>
);

// Reusable Pump Symbol (circle + discharge tangent triangle)
const PumpSymbol: React.FC<{
  x: number;
  y: number;
  r?: number;
  dir?: 'right' | 'up' | 'left';
  color: string;
  bg: string;
  label?: string;
  labelY?: number;
  textColor: string;
}> = ({ x, y, r = 11, dir = 'up', color, bg, label, labelY = 22, textColor }) => {
  const rot = dir === 'right' ? 0 : dir === 'left' ? 180 : -90;
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r={r} fill={bg} stroke={color} strokeWidth={1.8} />
      <g transform={`rotate(${rot})`}>
        <polygon
          points={`${-r * 0.45},${-r * 0.65} ${r * 0.78},0 ${-r * 0.45},${r * 0.65}`}
          fill={color}
        />
      </g>
      {label && (
        <text
          x={0}
          y={labelY}
          textAnchor="middle"
          fontSize={8.5}
          fontWeight={700}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fill={textColor}
        >
          {label}
        </text>
      )}
    </g>
  );
};

export const PidDiagramSvg: React.FC<PidDiagramSvgProps> = ({
  theme,
  selectedId,
  onSelectEntity,
}) => {
  const isDark = theme === 'dark-studio';
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOriginRef = useRef<{ mx: number; my: number; px: number; py: number }>({
    mx: 0,
    my: 0,
    px: 0,
    py: 0,
  });
  const [visibleLayers, setVisibleLayers] = useState<Record<PidLayerKey, boolean>>({
    water: true,
    sludge: true,
    air: true,
    chemical: true,
    odor: true,
    control: true,
  });

  const palette = useMemo(
    () =>
      isDark
        ? {
            canvasBg: '#0b1120',
            gridMajor: '#1e293b',
            gridMinor: '#131d33',
            zoneFill: '#0f172a',
            zoneStroke: '#334155',
            tankFill: '#111c32',
            tankStroke: '#64748b',
            waterTint: 'rgba(14, 165, 233, 0.16)',
            t01aTint: 'rgba(92, 68, 48, 0.34)',
            t01bTint: 'rgba(130, 102, 72, 0.26)',
            t02Tint: 'rgba(100, 128, 125, 0.24)',
            t03Tint: 'rgba(138, 118, 64, 0.26)',
            t04Tint: 'rgba(184, 150, 62, 0.24)',
            t05Tint: 'rgba(38, 155, 152, 0.20)',
            t07aTint: 'rgba(26, 168, 198, 0.20)',
            rawTint: 'rgba(180, 83, 9, 0.22)',
            sludgeTint: 'rgba(72, 50, 34, 0.40)',
            cleanTint: 'rgba(14, 165, 233, 0.22)',
            equipFill: '#152036',
            equipStroke: '#475569',
            textMain: '#f1f5f9',
            textMuted: '#94a3b8',
            textAccent: '#38bdf8',
            surfaceBg: '#0f172a',
            trenchFill: 'rgba(30, 41, 59, 0.65)',
            titleFill: '#0f172a',
          }
        : {
            canvasBg: '#fcfdff',
            gridMajor: '#e2e8f0',
            gridMinor: '#f1f5f9',
            zoneFill: '#f8fafc',
            zoneStroke: '#94a3b8',
            tankFill: '#ffffff',
            tankStroke: '#334155',
            waterTint: 'rgba(14, 165, 233, 0.12)',
            t01aTint: 'rgba(92, 68, 48, 0.22)',
            t01bTint: 'rgba(130, 102, 72, 0.16)',
            t02Tint: 'rgba(92, 118, 116, 0.16)',
            t03Tint: 'rgba(128, 110, 62, 0.18)',
            t04Tint: 'rgba(176, 144, 58, 0.18)',
            t05Tint: 'rgba(38, 155, 152, 0.15)',
            t07aTint: 'rgba(26, 168, 198, 0.14)',
            rawTint: 'rgba(180, 83, 9, 0.13)',
            sludgeTint: 'rgba(68, 48, 34, 0.26)',
            cleanTint: 'rgba(14, 165, 233, 0.16)',
            equipFill: '#ffffff',
            equipStroke: '#475569',
            textMain: '#0f172a',
            textMuted: '#475569',
            textAccent: '#0284c7',
            surfaceBg: '#ffffff',
            trenchFill: 'rgba(226, 232, 240, 0.45)',
            titleFill: '#f8fafc',
          },
    [isDark]
  );

  const toggleLayer = (key: PidLayerKey) => {
    setVisibleLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleDownloadSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgEl);
    if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
      source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${source}`], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PID_${PROJECT_INFO.drawingCode}_52.8m3_day.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-pid-interactive="true"]')) return;
    setDragging(true);
    dragOriginRef.current = { mx: e.clientX, my: e.clientY, px: pan.x, py: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setPan({
      x: dragOriginRef.current.px + (e.clientX - dragOriginRef.current.mx),
      y: dragOriginRef.current.py + (e.clientY - dragOriginRef.current.my),
    });
  };

  const handlePointerUp = () => setDragging(false);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setZoom((z) => Math.max(0.7, Math.min(2.6, +(z + delta).toFixed(2))));
  };

  const activeInspectId = hoveredId ?? selectedId;
  const activeInfo = activeInspectId ? getEntityInfo(activeInspectId) : null;

  const isHighlighted = (id: string) => selectedId === id || hoveredId === id;

  const nodeStroke = (id: string, fallback: string) =>
    selectedId === id ? '#0284c7' : hoveredId === id ? '#0ea5e9' : fallback;

  const nodeStrokeWidth = (id: string, fallback = 1.8) =>
    isHighlighted(id) ? 3 : fallback;

  const interactiveProps = (id: string) => ({
    'data-pid-interactive': 'true',
    className: 'cursor-pointer transition-opacity',
    onMouseEnter: () => setHoveredId(id),
    onMouseLeave: () => setHoveredId((curr) => (curr === id ? null : curr)),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelectEntity(id);
    },
  });

  // Pipe colors aligned 1:1 with 3D model PIPE_LEGEND
  const C_RAW = '#b45309';
  const C_PROC = '#2563eb';
  const C_CLEAN = '#06b6d4';
  const C_AIR = '#ec4899';
  const C_INOX = '#ca8a04';
  const C_ODOR = '#9333ea';
  const C_CHEM_MOL = '#6b3a19';
  const C_CHEM_CL = '#14b8a6';
  const C_CHEM_NA = '#64748b';
  const C_CHEM_PAC = '#d97706';
  const C_ELEC = '#dc2626';

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Engineering Toolbar: Layer Toggles + Zoom/Export */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md border ${
          isDark
            ? 'border-slate-800 bg-slate-900/70 text-slate-200'
            : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {PID_LAYERS.map((layer) => {
            const on = visibleLayers[layer.key];
            return (
              <button
                key={layer.key}
                type="button"
                onClick={() => toggleLayer(layer.key)}
                className={`flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                  on
                    ? isDark
                      ? 'bg-slate-800 border-slate-600 text-slate-100'
                      : 'bg-white border-slate-300 text-slate-900'
                    : isDark
                      ? 'bg-slate-950/50 border-slate-800 text-slate-500 line-through'
                      : 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                }`}
              >
                <span
                  className="w-3 h-1 rounded-xs shrink-0"
                  style={{ backgroundColor: layer.color, opacity: on ? 1 : 0.35 }}
                />
                <span>{layer.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.2).toFixed(2)))}
            title="Thu nhỏ sơ đồ P&ID"
            className={`p-1.5 rounded border transition-colors cursor-pointer ${
              isDark
                ? 'border-slate-700 bg-slate-800 hover:border-sky-400 text-slate-200'
                : 'border-slate-300 bg-white hover:border-sky-600 text-slate-700'
            }`}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[11px] font-semibold tabular-nums w-11 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.2).toFixed(2)))}
            title="Phóng to sơ đồ P&ID"
            className={`p-1.5 rounded border transition-colors cursor-pointer ${
              isDark
                ? 'border-slate-700 bg-slate-800 hover:border-sky-400 text-slate-200'
                : 'border-slate-300 bg-white hover:border-sky-600 text-slate-700'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetView}
            title="Đưa sơ đồ về vừa khung 100%"
            className={`flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
              isDark
                ? 'border-slate-700 bg-slate-800 hover:border-sky-400 text-slate-200'
                : 'border-slate-300 bg-white hover:border-sky-600 text-slate-700'
            }`}
          >
            {zoom === 1 && pan.x === 0 && pan.y === 0 ? (
              <Maximize2 className="w-3.5 h-3.5" />
            ) : (
              <RotateCcw className="w-3.5 h-3.5" />
            )}
            <span>Vừa khung</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            title="Tải xuống sơ đồ P&ID dạng vector SVG sắc nét"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded border transition-colors whitespace-nowrap cursor-pointer ${
              isDark
                ? 'border-sky-500/60 bg-sky-950/60 text-sky-200 hover:bg-sky-900'
                : 'border-sky-600/40 bg-sky-50 text-sky-800 hover:bg-sky-100'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải SVG</span>
          </button>
        </div>
      </div>

      {/* Interactive Pan/Zoom CAD SVG Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        className={`relative w-full h-[540px] sm:h-[600px] overflow-hidden rounded-md border select-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${isDark ? 'border-slate-700 bg-[#0b1120]' : 'border-slate-300 bg-[#fcfdff]'}`}
      >
        <div
          className="w-full h-full flex items-center justify-center origin-center"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transition: dragging ? 'none' : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 1560 940"
            className="w-full h-full max-w-full max-h-full"
            role="img"
            aria-label="Sơ đồ công nghệ P&ID hệ thống xử lý nước thải sinh hoạt 52,8 m³/ngày"
          >
            <defs>
              {/* Engineering blueprint grid */}
              <pattern id="pid-grid-minor" width="20" height="20" patternUnits="userSpaceOnUse">
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke={palette.gridMinor}
                  strokeWidth="0.8"
                />
              </pattern>
              <pattern id="pid-grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
                <rect width="100" height="100" fill="url(#pid-grid-minor)" />
                <path
                  d="M 100 0 L 0 0 0 100"
                  fill="none"
                  stroke={palette.gridMajor}
                  strokeWidth="1"
                />
              </pattern>

              {/* MBBR media stipple pattern */}
              <pattern id="pid-mbbr-media" width="12" height="12" patternUnits="userSpaceOnUse">
                <circle
                  cx="4"
                  cy="4"
                  r="2.2"
                  fill="none"
                  stroke="#0284c7"
                  strokeOpacity={isDark ? 0.55 : 0.45}
                  strokeWidth="1"
                />
                <circle
                  cx="10"
                  cy="9"
                  r="1.9"
                  fill="none"
                  stroke="#38bdf8"
                  strokeOpacity={isDark ? 0.5 : 0.45}
                  strokeWidth="0.9"
                />
              </pattern>

              {/* Colored arrowheads for every fluid class */}
              {[
                { id: 'arr-raw', color: C_RAW },
                { id: 'arr-proc', color: C_PROC },
                { id: 'arr-clean', color: C_CLEAN },
                { id: 'arr-air', color: C_AIR },
                { id: 'arr-inox', color: C_INOX },
                { id: 'arr-odor', color: C_ODOR },
                { id: 'arr-mol', color: C_CHEM_MOL },
                { id: 'arr-cl', color: C_CHEM_CL },
                { id: 'arr-na', color: C_CHEM_NA },
                { id: 'arr-pac', color: C_CHEM_PAC },
                { id: 'arr-elec', color: C_ELEC },
              ].map((m) => (
                <marker
                  key={m.id}
                  id={m.id}
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill={m.color} />
                </marker>
              ))}
            </defs>

            {/* Full CAD Drawing Frame */}
            <rect x="0" y="0" width="1560" height="940" fill={palette.canvasBg} />
            <rect x="14" y="14" width="1532" height="912" fill="url(#pid-grid-major)" stroke={palette.zoneStroke} strokeWidth="2" />
            <rect x="20" y="20" width="1520" height="900" fill="none" stroke={palette.zoneStroke} strokeWidth="0.8" />

            {/* Drawing Header Strip */}
            <text
              x="36"
              y="44"
              fontSize="14"
              fontWeight="700"
              fill={palette.textMain}
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              SƠ ĐỒ CÔNG NGHỆ &amp; ĐƯỜNG ỐNG P&amp;ID — HỆ THỐNG XỬ LÝ NƯỚC THẢI SINH HOẠT 52,8 m³/NGÀY.ĐÊM (QCVN 14:2025 CỘT A)
            </text>
            <text
              x="1524"
              y="44"
              textAnchor="end"
              fontSize="11"
              fontWeight="600"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fill={palette.textMuted}
            >
              BẢN VẼ: {PROJECT_INFO.drawingCode} · Bấm vào bất kỳ bể/thiết bị để đối chiếu 3D
            </text>
            <line x1="20" y1="54" x2="1540" y2="54" stroke={palette.zoneStroke} strokeWidth="1" />

            {/* ============================================================== */}
            {/* ZONE 1: NHÀ ĐIỀU HÀNH (CONTROL HOUSE, +0.000)                  */}
            {/* ============================================================== */}
            <rect
              x="36"
              y="68"
              width="1488"
              height="242"
              rx="6"
              fill={palette.zoneFill}
              stroke={palette.zoneStroke}
              strokeWidth="1.3"
              strokeDasharray="6 4"
            />
            <text
              x="50"
              y="88"
              fontSize="11"
              fontWeight="700"
              letterSpacing="0.06em"
              fill={palette.textAccent}
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              KHU VỰC 01 · NHÀ ĐIỀU HÀNH (CỐT +0.000) — TỦ ĐIỆN PLC, MÁY THỔI KHÍ, HÓA CHẤT, LỌC ÁP LỰC &amp; KHỬ MÙI
            </text>

            {/* 1A. EP/EM PLC Control Cabinet */}
            <g {...interactiveProps('EP')}>
              <rect
                x="56"
                y="108"
                width="148"
                height="168"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('EP', C_ELEC)}
                strokeWidth={nodeStrokeWidth('EP', 1.8)}
              />
              <rect x="68" y="122" width="124" height="36" rx="2" fill={isDark ? '#1e293b' : '#f1f5f9'} stroke={palette.equipStroke} strokeWidth="1" />
              <text x="130" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textAccent}>
                HMI / PLC · SCADA
              </text>
              <text x="130" y="151" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                380V/3P · 50Hz · EM
              </text>
              <text x="130" y="182" textAnchor="middle" fontSize="12" fontWeight="700" fill={palette.textMain}>
                TỦ ĐIỆN EP / EM
              </text>
              <text x="130" y="199" textAnchor="middle" fontSize="9.5" fill={palette.textMuted}>
                Luân phiên Auto/Man
              </text>
              <text x="130" y="214" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                190,13 kWh/ngày
              </text>
              <text x="130" y="232" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={C_ELEC}>
                Nhận 4–20mA R250 &amp; LS
              </text>
              <text x="130" y="256" textAnchor="middle" fontSize="8.5" fill={palette.textMuted}>
                Cáp uPVC D90/D32 âm nắp bể
              </text>
            </g>

            {/* 1B. AB04-A/B Root Blowers */}
            <g {...interactiveProps('AB04')}>
              <rect
                x="232"
                y="108"
                width="224"
                height="168"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('AB04', C_INOX)}
                strokeWidth={nodeStrokeWidth('AB04', 1.8)}
              />
              <text x="344" y="127" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={palette.textMain}>
                MÁY THỔI KHÍ AB04-A/B
              </text>
              <text x="344" y="141" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                02×2,20 kW (1 chạy/1 dự phòng) · 112,72 m³/h
              </text>
              {/* Blower A & B */}
              <g transform="translate(292,204)">
                <circle r="20" fill={palette.canvasBg} stroke={C_INOX} strokeWidth="2" />
                <path d="M -9 -8 C -2 -14, 2 14, 9 8 M -9 8 C -2 14, 2 -14, 9 -8" stroke={C_INOX} strokeWidth="1.6" fill="none" />
                <text x="0" y="34" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                  AB04-A
                </text>
              </g>
              <g transform="translate(396,204)">
                <circle r="20" fill={palette.canvasBg} stroke={C_INOX} strokeWidth="2" />
                <path d="M -9 -8 C -2 -14, 2 14, 9 8 M -9 8 C -2 14, 2 -14, 9 -8" stroke={C_INOX} strokeWidth="1.6" fill="none" />
                <text x="0" y="34" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                  AB04-B
                </text>
              </g>
              {/* Inox 304 Hot Air Header */}
              <path d="M 292 184 L 292 162 L 434 162 L 434 268" fill="none" stroke={C_INOX} strokeWidth="3.2" />
              <path d="M 396 184 L 396 162" fill="none" stroke={C_INOX} strokeWidth="3.2" />
              <CheckValve x={292} y={173} angle={-90} color={C_INOX} bg={palette.equipFill} />
              <CheckValve x={396} y={173} angle={-90} color={C_INOX} bg={palette.equipFill} />
              <GateValve x={434} y={208} vertical color={C_INOX} bg={palette.equipFill} />
              <InstrumentBubble x={344} y={162} topText="PI" botText="PRV" color={C_INOX} bg={palette.equipFill} textColor={palette.textMain} />
              <text x="344" y="264" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={C_INOX} fontWeight="700">
                Ống góp Inox 304 D80/D90 (~85°C) → Bích HDPE D60
              </text>
            </g>

            {/* 1C. ChT01–04 Chemical Dosing System */}
            <g {...interactiveProps('ChT')}>
              <rect
                x="484"
                y="108"
                width="318"
                height="168"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('ChT', '#10b981')}
                strokeWidth={nodeStrokeWidth('ChT', 1.8)}
              />
              <text x="643" y="127" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={palette.textMain}>
                04 HỆ BỒN &amp; BƠM ĐỊNH LƯỢNG HÓA CHẤT (ĐL-01..04)
              </text>
              <text x="643" y="141" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                04 tuyến HDPE D25 độc lập · Khay chống tràn · 65.472 đ/ngày
              </text>

              {[
                { x: 525, code: 'ChT01', pump: 'ĐL-01', chem: 'Mật rỉ', dest: '→ T03', c: C_CHEM_MOL },
                { x: 604, code: 'ChT02', pump: 'ĐL-02', chem: 'Chlorine', dest: '→ T07B/BH', c: C_CHEM_CL },
                { x: 683, code: 'ChT03', pump: 'ĐL-03', chem: 'Na₂CO₃', dest: '→ T04', c: C_CHEM_NA },
                { x: 762, code: 'ChT04', pump: 'ĐL-04', chem: 'PAC 30%', dest: '→ T04/T05', c: C_CHEM_PAC },
              ].map((ch) => (
                <g key={ch.code} transform={`translate(${ch.x},156)`}>
                  <rect x="-26" y="0" width="52" height="50" rx="4" fill={palette.canvasBg} stroke={ch.c} strokeWidth="1.6" />
                  <rect x="-24" y="18" width="48" height="30" rx="2" fill={ch.c} fillOpacity="0.18" />
                  <text x="0" y="14" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                    {ch.code}
                  </text>
                  <text x="0" y="34" textAnchor="middle" fontSize="8.5" fontWeight="600" fill={palette.textMain}>
                    {ch.chem}
                  </text>
                  <line x1="0" y1="50" x2="0" y2="66" stroke={ch.c} strokeWidth="1.8" />
                  <PumpSymbol x={0} y={76} r={9} dir="right" color={ch.c} bg={palette.equipFill} label={ch.pump} labelY={21} textColor={ch.c} />
                  <text x="0" y="110" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                    {ch.dest}
                  </text>
                </g>
              ))}
            </g>

            {/* 1D. FP07A-A/B & FT07-A/B Pressure Filtration */}
            <g {...interactiveProps('FP07A')}>
              <rect
                x="830"
                y="108"
                width="148"
                height="168"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('FP07A', C_PROC)}
                strokeWidth={nodeStrokeWidth('FP07A', 1.8)}
              />
              <text x="904" y="127" textAnchor="middle" fontSize="11" fontWeight="700" fill={palette.textMain}>
                BƠM LỌC FP07A
              </text>
              <text x="904" y="141" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                02×0,90 kW · 4,0 m³/h
              </text>
              <PumpSymbol x={872} y={196} r={13} dir="right" color={C_PROC} bg={palette.equipFill} label="FP07A-A" labelY={26} textColor={palette.textMain} />
              <PumpSymbol x={936} y={196} r={13} dir="right" color={C_PROC} bg={palette.equipFill} label="FP07A-B" labelY={26} textColor={palette.textMain} />
              <text x="904" y="254" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                Ống hút âm sàn chống e khí
              </text>
              <text x="904" y="266" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_PROC}>
                Van chặn + Van 1 chiều
              </text>
            </g>

            <g {...interactiveProps('FT07')}>
              <rect
                x="1002"
                y="108"
                width="230"
                height="168"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('FT07', C_CLEAN)}
                strokeWidth={nodeStrokeWidth('FT07', 1.8)}
              />
              <text x="1117" y="127" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={palette.textMain}>
                LỌC ÁP LỰC FT07-A/B
              </text>
              <text x="1117" y="141" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                Composite FRP 10 bar · Cát + Than hoạt tính
              </text>
              {/* Pressure Vessel A */}
              <g transform="translate(1056,162)">
                <rect x="-24" y="8" width="48" height="68" rx="14" fill={palette.canvasBg} stroke={C_CLEAN} strokeWidth="1.8" />
                <line x1="-22" y1="30" x2="22" y2="30" stroke={palette.equipStroke} strokeDasharray="3 2" />
                <line x1="-22" y1="54" x2="22" y2="54" stroke={palette.equipStroke} strokeDasharray="3 2" />
                <text x="0" y="24" textAnchor="middle" fontSize="7.5" fill={palette.textMuted}>Than</text>
                <text x="0" y="46" textAnchor="middle" fontSize="7.5" fill={palette.textMuted}>Cát</text>
                <text x="0" y="68" textAnchor="middle" fontSize="7.5" fill={palette.textMuted}>Sỏi</text>
                <text x="0" y="92" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                  FT07-A
                </text>
              </g>
              {/* Pressure Vessel B */}
              <g transform="translate(1144,162)">
                <rect x="-24" y="8" width="48" height="68" rx="14" fill={palette.canvasBg} stroke={C_CLEAN} strokeWidth="1.8" />
                <line x1="-22" y1="30" x2="22" y2="30" stroke={palette.equipStroke} strokeDasharray="3 2" />
                <line x1="-22" y1="54" x2="22" y2="54" stroke={palette.equipStroke} strokeDasharray="3 2" />
                <text x="0" y="24" textAnchor="middle" fontSize="7.5" fill={palette.textMuted}>Than</text>
                <text x="0" y="46" textAnchor="middle" fontSize="7.5" fill={palette.textMuted}>Cát</text>
                <text x="0" y="68" textAnchor="middle" fontSize="7.5" fill={palette.textMuted}>Sỏi</text>
                <text x="0" y="92" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                  FT07-B
                </text>
              </g>
              {/* FM07B Flowmeter & Pressure Gauge */}
              <InstrumentBubble x={1204} y={178} topText="PI" botText="1/2" color={C_PROC} bg={palette.equipFill} textColor={palette.textMain} />
              <InstrumentBubble x={1204} y={230} topText="FM" botText="07B" color={C_CLEAN} bg={palette.equipFill} textColor={palette.textMain} />
              <text x="1117" y="268" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                Xả rửa ngược PVC D48 → Hồi về T01-B
              </text>
            </g>

            {/* 1E. BH / QH / DP Odor Scrubber */}
            <g {...interactiveProps('BH')}>
              <rect
                x="1258"
                y="108"
                width="248"
                height="168"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('BH', C_ODOR)}
                strokeWidth={nodeStrokeWidth('BH', 1.8)}
              />
              <text x="1382" y="127" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={palette.textMain}>
                THÁP KHỬ MÙI BH / QH / DP
              </text>
              <text x="1382" y="141" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                D500×H2100 · QCVN 05:2023/BTNMT
              </text>
              {/* Scrubber Column */}
              <g transform="translate(1418,154)">
                <rect x="-26" y="6" width="52" height="94" rx="8" fill={palette.canvasBg} stroke={C_ODOR} strokeWidth="2" />
                <line x1="-22" y1="26" x2="22" y2="26" stroke={C_CHEM_CL} strokeWidth="1.4" strokeDasharray="2 2" />
                <rect x="-20" y="34" width="40" height="36" fill={C_ODOR} fillOpacity="0.14" stroke={C_ODOR} strokeWidth="0.9" strokeDasharray="3 2" />
                <text x="0" y="55" textAnchor="middle" fontSize="8" fontWeight="600" fill={palette.textMain}>
                  Đệm PP
                </text>
                <text x="0" y="88" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                  Bồn tuần hoàn
                </text>
                {/* Clean Air Exhaust Stack */}
                <path d="M 0 6 L 0 -16" stroke="#10b981" strokeWidth="2.2" markerEnd="url(#arr-cl)" />
                <text x="34" y="-4" fontSize="8" fontWeight="700" fill="#10b981">
                  Khí sạch mái
                </text>
              </g>
              {/* QH Centrifugal Fan & DP Recirculation Pump */}
              <PumpSymbol x={1314} y={190} r={14} dir="right" color={C_ODOR} bg={palette.equipFill} label="QH 1,5kW" labelY={27} textColor={palette.textMain} />
              <PumpSymbol x={1314} y={244} r={10} dir="right" color={C_CHEM_CL} bg={palette.equipFill} label="DP 0,2kW" labelY={20} textColor={C_CHEM_CL} />
              <path d="M 1328 190 L 1392 190" stroke={C_ODOR} strokeWidth="2.2" markerEnd="url(#arr-odor)" />
              <path d="M 1392 244 L 1324 244" stroke={C_CHEM_CL} strokeWidth="1.5" />
              <path d="M 1314 234 L 1314 218 L 1372 218 L 1372 178 L 1392 178" fill="none" stroke={C_CHEM_CL} strokeWidth="1.5" markerEnd="url(#arr-cl)" />
            </g>

            {/* ============================================================== */}
            {/* ZONE 2: MƯƠNG KỸ THUẬT ÂM SÀN & FLOWTECH R250                  */}
            {/* ============================================================== */}
            <g {...interactiveProps('TRENCH')}>
              <rect
                x="36"
                y="328"
                width="1488"
                height="96"
                rx="5"
                fill={palette.trenchFill}
                stroke={nodeStroke('TRENCH', palette.zoneStroke)}
                strokeWidth={nodeStrokeWidth('TRENCH', 1.4)}
              />
              <text
                x="50"
                y="346"
                fontSize="10.5"
                fontWeight="700"
                letterSpacing="0.05em"
                fill={palette.textMain}
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                KHU VỰC 02 · MƯƠNG KỸ THUẬT ÂM SÀN CHỊU TẢI (600×700 mm · CỐT +0.000 → -0.700) — PHÂN TẦNG ỐNG NƯỚC / KHÍ / HÓA CHẤT / MÙI / ĐIỆN
              </text>
            </g>

            {/* FLOWTECH R250 Electromagnetic Flowmeter inside Trench */}
            <g {...interactiveProps('FLOWTECH')}>
              <rect
                x="370"
                y="356"
                width="146"
                height="56"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('FLOWTECH', C_RAW)}
                strokeWidth={nodeStrokeWidth('FLOWTECH', 2)}
              />
              <InstrumentBubble x={402} y={384} topText="FT" botText="R250" color={C_RAW} bg={palette.canvasBg} textColor={palette.textMain} />
              <text x="424" y="376" fontSize="9.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                FLOWTECH R250
              </text>
              <text x="424" y="390" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                Đo lưu lượng vào
              </text>
              <text x="424" y="402" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_ELEC}>
                4–20mA → Tủ EP
              </text>
            </g>

            {/* ============================================================== */}
            {/* ZONE 3: CỤM BỂ XỬ LÝ NƯỚC THẢI BTCT 9 NGĂN + ĐẦU VÀO / ĐẦU RA */}
            {/* ============================================================== */}
            <rect
              x="36"
              y="442"
              width="1488"
              height="392"
              rx="6"
              fill={palette.zoneFill}
              stroke={palette.zoneStroke}
              strokeWidth="1.3"
            />
            <text
              x="50"
              y="462"
              fontSize="11"
              fontWeight="700"
              letterSpacing="0.06em"
              fill={palette.textAccent}
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              KHU VỰC 03 · CỤM BỂ XỬ LÝ NƯỚC THẢI BTCT 9 NGĂN (11.400 × 4.600 × 4.000 mm · ĐÁY -3.750 · NẮP +0.000)
            </text>

            {/* 3.0 PROJECT INLET (HG-01) */}
            <g {...interactiveProps('PROJECT_INLET')}>
              <rect
                x="50"
                y="494"
                width="96"
                height="134"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('PROJECT_INLET', C_RAW)}
                strokeWidth={nodeStrokeWidth('PROJECT_INLET', 1.8)}
              />
              <text x="98" y="514" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                ĐẦU VÀO
              </text>
              <text x="98" y="529" textAnchor="middle" fontSize="11" fontWeight="700" fill={palette.textMain}>
                HG-01
              </text>
              <text x="98" y="547" textAnchor="middle" fontSize="8.5" fill={palette.textMuted}>
                WC TTTM D200
              </text>
              <text x="98" y="560" textAnchor="middle" fontSize="8.5" fill={palette.textMuted}>
                + Bể tách mỡ
              </text>
              <text x="98" y="576" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                Q = 52,8 m³/ng
              </text>
              <text x="98" y="590" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                3,41 m³/h (15,5h)
              </text>
              <text x="98" y="612" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                HDPE D300/D168
              </text>
            </g>

            {/* Main 8 Process Tanks Left → Right (T01-A, T01-B, T02, T03, T04, T05, T07A, T07B) */}
            {/* T01-A */}
            <g {...interactiveProps('T01-A')}>
              <path
                d="M 176 494 L 296 494 L 296 616 L 254 646 L 218 646 L 176 616 Z"
                fill={palette.tankFill}
                stroke={nodeStroke('T01-A', palette.tankStroke)}
                strokeWidth={nodeStrokeWidth('T01-A', 2)}
              />
              <path
                d="M 178 552 L 294 552 L 294 615 L 253 644 L 219 644 L 178 615 Z"
                fill={palette.t01aTint}
              />
              {/* SC01 Trash Basket */}
              <rect x="184" y="520" width="22" height="32" fill="none" stroke="#64748b" strokeWidth="1.4" strokeDasharray="2 2" />
              <text x="195" y="539" textAnchor="middle" fontSize="7" fontFamily="ui-monospace, monospace" fill={palette.textMuted}>
                SC01
              </text>
              <text x="236" y="512" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T01-A
              </text>
              <text x="236" y="526" textAnchor="middle" fontSize="9" fill={palette.textMuted}>
                Kỵ khí 1 (Lắng thô)
              </text>
              <text x="236" y="544" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                WL 1,70m · 6,12 m³
              </text>
              <PumpSymbol x={236} y={620} r={10} dir="up" color={C_RAW} bg={palette.tankFill} label="WP01A" labelY={20} textColor={palette.textMain} />
              <InstrumentBubble x={278} y={512} topText="LS" botText="01A" color={C_ELEC} bg={palette.tankFill} textColor={palette.textMain} />
            </g>

            {/* T01-B */}
            <g {...interactiveProps('T01-B')}>
              <rect
                x="324"
                y="494"
                width="120"
                height="152"
                rx="3"
                fill={palette.tankFill}
                stroke={nodeStroke('T01-B', palette.tankStroke)}
                strokeWidth={nodeStrokeWidth('T01-B', 2)}
              />
              <rect x="326" y="552" width="116" height="92" fill={palette.t01bTint} />
              <text x="384" y="512" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T01-B
              </text>
              <text x="384" y="526" textAnchor="middle" fontSize="9" fill={palette.textMuted}>
                Kỵ khí 2 tăng cường
              </text>
              <text x="384" y="544" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                WL 1,70m · 6,12 m³
              </text>
              <PumpSymbol x={384} y={616} r={10} dir="up" color={C_RAW} bg={palette.tankFill} label="WP01B-A/B" labelY={20} textColor={palette.textMain} />
              {/* Bypass DN34 inside T01-B */}
              {visibleLayers.water && (
                <path d="M 384 584 L 352 584 L 352 634" fill="none" stroke={C_RAW} strokeWidth="1.3" strokeDasharray="3 2" markerEnd="url(#arr-raw)" />
              )}
              <text x="352" y="579" textAnchor="middle" fontSize="7" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                DN34
              </text>
              <InstrumentBubble x={426} y={512} topText="LS" botText="01B" color={C_ELEC} bg={palette.tankFill} textColor={palette.textMain} />
            </g>

            {/* T02 Equalization MBBR */}
            <g {...interactiveProps('T02')}>
              <rect
                x="472"
                y="494"
                width="148"
                height="152"
                rx="3"
                fill={palette.tankFill}
                stroke={nodeStroke('T02', palette.tankStroke)}
                strokeWidth={nodeStrokeWidth('T02', 2)}
              />
              <rect x="474" y="526" width="144" height="118" fill={palette.t02Tint} />
              <rect x="476" y="546" width="102" height="70" fill="url(#pid-mbbr-media)" />
              {/* 10 Diffusers AD-02 */}
              <line x1="484" y1="632" x2="578" y2="632" stroke={C_AIR} strokeWidth="2.2" />
              {[492, 512, 532, 552, 572].map((dx) => (
                <circle key={dx} cx={dx} cy={628} r={3} fill={C_AIR} />
              ))}
              <text x="530" y="622" textAnchor="middle" fontSize="7.5" fontFamily="ui-monospace, monospace" fill={C_AIR}>
                10×AD-02 (45,4 m³/h)
              </text>
              <text x="546" y="512" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T02 · ĐIỀU HÒA
              </text>
              <text x="546" y="525" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textAccent}>
                WL 3,00m · 27,26 m³ · 14,7% MBBR
              </text>
              {/* WP02 in Inox 8x8mm screen cage */}
              <rect x="580" y="586" width="34" height="52" fill="none" stroke="#64748b" strokeWidth="1.2" strokeDasharray="2 2" />
              <PumpSymbol x={597} y={616} r={9.5} dir="up" color={C_PROC} bg={palette.tankFill} label="WP02" labelY={19} textColor={palette.textMain} />
              <InstrumentBubble x={604} y={548} topText="LS" botText="02" color={C_ELEC} bg={palette.tankFill} textColor={palette.textMain} />
            </g>

            {/* T03 Anoxic */}
            <g {...interactiveProps('T03')}>
              <rect
                x="648"
                y="494"
                width="136"
                height="152"
                rx="3"
                fill={palette.tankFill}
                stroke={nodeStroke('T03', palette.tankStroke)}
                strokeWidth={nodeStrokeWidth('T03', 2)}
              />
              <rect x="650" y="528" width="132" height="116" fill={palette.t03Tint} />
              <text x="716" y="512" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T03 · ANOXIC
              </text>
              <text x="716" y="525" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textAccent}>
                WL 2,95m · 26,81 m³
              </text>
              {/* Submersible Mixers MX03 */}
              <g transform="translate(716,608)">
                <line x1="-22" y1="0" x2="22" y2="0" stroke={C_PROC} strokeWidth="2" />
                <ellipse cx="-14" cy="0" rx="5" ry="11" fill={palette.tankFill} stroke={C_PROC} strokeWidth="1.6" />
                <ellipse cx="14" cy="0" rx="5" ry="11" fill={palette.tankFill} stroke={C_PROC} strokeWidth="1.6" />
                <text x="0" y="24" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                  2×MX03 (0,25kW)
                </text>
              </g>
              <text x="716" y="556" textAnchor="middle" fontSize="8" fontWeight="600" fill="#10b981">
                Tự chảy tràn (Bỏ WP03)
              </text>
            </g>

            {/* T04 MBBR Aerotank */}
            <g {...interactiveProps('T04')}>
              <rect
                x="812"
                y="494"
                width="148"
                height="152"
                rx="3"
                fill={palette.tankFill}
                stroke={nodeStroke('T04', palette.tankStroke)}
                strokeWidth={nodeStrokeWidth('T04', 2)}
              />
              <rect x="814" y="530" width="144" height="114" fill={palette.t04Tint} />
              <rect x="816" y="544" width="106" height="72" fill="url(#pid-mbbr-media)" />
              {/* 10 Diffusers AD-04 */}
              <line x1="824" y1="632" x2="918" y2="632" stroke={C_AIR} strokeWidth="2.2" />
              {[832, 852, 872, 892, 912].map((dx) => (
                <circle key={dx} cx={dx} cy={628} r={3} fill={C_AIR} />
              ))}
              <text x="870" y="622" textAnchor="middle" fontSize="7.5" fontFamily="ui-monospace, monospace" fill={C_AIR}>
                10×AD-04 (55,7 m³/h)
              </text>
              <text x="886" y="512" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T04 · MBBR
              </text>
              <text x="886" y="525" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textAccent}>
                WL 2,90m · 13,92 m³ · 41,7%
              </text>
              {/* Nitrate Recirc Pump WP04 */}
              <rect x="920" y="586" width="34" height="52" fill="none" stroke="#64748b" strokeWidth="1.2" strokeDasharray="2 2" />
              <PumpSymbol x={937} y={616} r={9.5} dir="up" color={C_PROC} bg={palette.tankFill} label="WP04" labelY={19} textColor={palette.textMain} />
            </g>

            {/* T05 Vertical Biological Clarifier */}
            <g {...interactiveProps('T05')}>
              <path
                d="M 988 494 L 1118 494 L 1118 612 L 1072 646 L 1034 646 L 988 612 Z"
                fill={palette.tankFill}
                stroke={nodeStroke('T05', palette.tankStroke)}
                strokeWidth={nodeStrokeWidth('T05', 2)}
              />
              <path
                d="M 990 534 L 1116 534 L 1116 611 L 1071 644 L 1035 644 L 990 611 Z"
                fill={palette.t05Tint}
              />
              {/* Center Stilling Well D500 & V-notch Weir */}
              <rect x="1040" y="534" width="26" height="52" fill="none" stroke="#64748b" strokeWidth="1.6" />
              <path d="M 1094 534 L 1099 540 L 1104 534 L 1109 540 L 1114 534" fill="none" stroke={C_PROC} strokeWidth="1.5" />
              <text x="1053" y="512" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T05 · LẮNG ĐỨNG
              </text>
              <text x="1053" y="525" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textAccent}>
                WL 2,80m · 11,20 m³ · D500
              </text>
              <PumpSymbol x={1053} y={620} r={10} dir="up" color={C_RAW} bg={palette.tankFill} label="WP05-A/B" labelY={20} textColor={palette.textMain} />
            </g>

            {/* T07A Intermediate Buffer Tank */}
            <g {...interactiveProps('T07A')}>
              <rect
                x="1146"
                y="494"
                width="108"
                height="152"
                rx="3"
                fill={palette.tankFill}
                stroke={nodeStroke('T07A', palette.tankStroke)}
                strokeWidth={nodeStrokeWidth('T07A', 2)}
              />
              <rect x="1148" y="534" width="104" height="110" fill={palette.t07aTint} />
              <text x="1200" y="512" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T07A
              </text>
              <text x="1200" y="526" textAnchor="middle" fontSize="9" fill={palette.textMuted}>
                Đệm trung gian
              </text>
              <text x="1200" y="548" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={palette.textAccent}>
                WL 2,80m · 5,28 m³
              </text>
              <text x="1200" y="616" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_PROC}>
                Hút → FP07A
              </text>
              <InstrumentBubble x={1234} y={572} topText="LS" botText="07A" color={C_ELEC} bg={palette.tankFill} textColor={palette.textMain} />
            </g>

            {/* T07B Disinfection Tank */}
            <g {...interactiveProps('T07B')}>
              <rect
                x="1280"
                y="494"
                width="112"
                height="152"
                rx="3"
                fill={palette.tankFill}
                stroke={nodeStroke('T07B', C_CLEAN)}
                strokeWidth={nodeStrokeWidth('T07B', 2)}
              />
              <rect x="1282" y="526" width="108" height="118" fill={palette.cleanTint} />
              <text x="1336" y="512" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T07B
              </text>
              <text x="1336" y="525" textAnchor="middle" fontSize="9" fill={palette.textMuted}>
                Khử trùng Cột A
              </text>
              <text x="1336" y="544" textAnchor="middle" fontSize="8.5" fontFamily="ui-monospace, monospace" fill={C_CLEAN}>
                WL 3,00m · 5,84 m³
              </text>
              <PumpSymbol x={1336} y={616} r={10} dir="up" color={C_CLEAN} bg={palette.tankFill} label="WP07B" labelY={20} textColor={palette.textMain} />
              <InstrumentBubble x={1374} y={564} topText="LS" botText="07B" color={C_ELEC} bg={palette.tankFill} textColor={palette.textMain} />
            </g>

            {/* 3.9 PROJECT OUTLET (HG-02 → D600) */}
            <g {...interactiveProps('PROJECT_OUTLET')}>
              <rect
                x="1416"
                y="494"
                width="96"
                height="152"
                rx="4"
                fill={palette.equipFill}
                stroke={nodeStroke('PROJECT_OUTLET', C_CLEAN)}
                strokeWidth={nodeStrokeWidth('PROJECT_OUTLET', 1.8)}
              />
              <text x="1464" y="514" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_CLEAN}>
                ĐẦU RA
              </text>
              <text x="1464" y="530" textAnchor="middle" fontSize="11" fontWeight="700" fill={palette.textMain}>
                HG-02
              </text>
              <text x="1464" y="548" textAnchor="middle" fontSize="8.5" fill={palette.textMuted}>
                Hố ga quan trắc
              </text>
              <text x="1464" y="562" textAnchor="middle" fontSize="8.5" fill={palette.textMuted}>
                &amp; lấy mẫu Cột A
              </text>
              <line x1="1430" y1="576" x2="1498" y2="576" stroke={palette.zoneStroke} strokeWidth="1" />
              <text x="1464" y="594" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#10b981">
                QCVN 14:2025
              </text>
              <text x="1464" y="608" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#10b981">
                Đạt Cột A
              </text>
              <text x="1464" y="628" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_CLEAN}>
                → Cống BTCT D600
              </text>
            </g>

            {/* T06 Aerobic Sludge Holding Tank (Positioned clearly in Lower Sludge Row) */}
            <g {...interactiveProps('T06')}>
              <rect
                x="472"
                y="704"
                width="268"
                height="112"
                rx="4"
                fill={palette.tankFill}
                stroke={nodeStroke('T06', C_RAW)}
                strokeWidth={nodeStrokeWidth('T06', 2)}
              />
              <rect x="474" y="734" width="264" height="80" fill={palette.sludgeTint} />
              <text x="606" y="724" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                T06 · BỂ CHỨA &amp; PHÂN HỦY BÙN HIẾU KHÍ
              </text>
              <text x="606" y="748" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                WL 2,90m · 11,60 m³ · Chu kỳ xe bồn hút định kỳ 2 tháng/lần
              </text>
              <text x="606" y="766" textAnchor="middle" fontSize="8.5" fill={palette.textMuted}>
                Nhận bùn kỵ khí T01-A (WP01A) + Bùn dư sinh học T05 (WAS WP05)
              </text>
              {/* AD-06 Diffuser */}
              <line x1="566" y1="798" x2="646" y2="798" stroke={C_AIR} strokeWidth="2.2" />
              <circle cx="606" cy="794" r="4" fill={C_AIR} />
              <text x="606" y="786" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_AIR}>
                01×AD-06 (11,6 m³/h)
              </text>
            </g>

            {/* ============================================================== */}
            {/* PROCESS PIPING & FLOW LINES (TOGGLEABLE BY LAYER)              */}
            {/* ============================================================== */}

            {/* LAYER 1: MAIN WATER & CLEAN EFFLUENT PIPING */}
            {visibleLayers.water && (
              <g fill="none">
                {/* HG-01 → T01-A (Raw gravity HDPE D300/D168) */}
                <path d="M 146 534 L 182 534" stroke={C_RAW} strokeWidth="3" markerEnd="url(#arr-raw)" />
                <text x="161" y="527" textAnchor="middle" fontSize="7.5" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                  D168
                </text>

                {/* T01-A → T01-B (3×PVC D114) */}
                <path d="M 296 564 L 324 564" stroke={C_RAW} strokeWidth="2.8" markerEnd="url(#arr-raw)" />
                <text x="310" y="556" textAnchor="middle" fontSize="7.5" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                  3×D114
                </text>

                {/* T01-B WP01B → Trench FLOWTECH R250 → T02 */}
                <path
                  d="M 384 606 L 384 422 L 350 422 L 350 384 L 370 384"
                  stroke={C_RAW}
                  strokeWidth="2.6"
                  markerEnd="url(#arr-raw)"
                />
                <CheckValve x={384} y={482} angle={-90} color={C_RAW} bg={palette.canvasBg} />
                <GateValve x={358} y={384} color={C_RAW} bg={palette.canvasBg} />

                <path
                  d="M 516 384 L 548 384 L 548 494"
                  stroke={C_RAW}
                  strokeWidth="2.6"
                  markerEnd="url(#arr-raw)"
                />
                <GateValve x={534} y={384} color={C_RAW} bg={palette.canvasBg} />
                <text x="532" y="372" textAnchor="middle" fontSize="7.5" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                  D60
                </text>

                {/* T02 WP02 → T03 (2.20 m³/h) */}
                <path
                  d="M 597 606 L 597 476 L 672 476 L 672 494"
                  stroke={C_PROC}
                  strokeWidth="2.8"
                  markerEnd="url(#arr-proc)"
                />
                <CheckValve x={597} y={504} angle={-90} color={C_PROC} bg={palette.canvasBg} />
                <GateValve x={634} y={476} color={C_PROC} bg={palette.canvasBg} />
                <text x="634" y="465" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_PROC}>
                  2,20 m³/h (D60)
                </text>
                {/* Emergency overflow T02 → T03 */}
                <path d="M 620 532 L 648 532" stroke={C_PROC} strokeWidth="1.6" strokeDasharray="4 2" markerEnd="url(#arr-proc)" />

                {/* T03 → T04 Gravity Overflow (D114/D140, ΔH = 50mm) */}
                <path d="M 784 540 L 812 540" stroke={C_PROC} strokeWidth="3.2" markerEnd="url(#arr-proc)" />
                <text x="798" y="531" textAnchor="middle" fontSize="7.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_PROC}>
                  D140
                </text>

                {/* T04 WP04 Nitrate Recirculation → T03 (3.8 m³/h - Rev 12.11B) */}
                <path
                  d="M 937 606 L 937 474 L 748 474 L 748 494"
                  stroke={C_PROC}
                  strokeWidth="2.2"
                  strokeDasharray="6 3"
                  markerEnd="url(#arr-proc)"
                />
                <CheckValve x={937} y={504} angle={-90} color={C_PROC} bg={palette.canvasBg} />
                <GateValve x={858} y={474} color={C_PROC} bg={palette.canvasBg} />
                <text x="858" y="463" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_PROC}>
                  Tuần hoàn NO₃⁻ (3,8 m³/h)
                </text>

                {/* T04 → T05 Gravity Overflow D114 into Center Well */}
                <path d="M 960 546 L 1040 546" stroke={C_PROC} strokeWidth="3.2" markerEnd="url(#arr-proc)" />
                <text x="974" y="538" textAnchor="middle" fontSize="7.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_PROC}>
                  D114
                </text>

                {/* T05 V-notch Weir → T07A */}
                <path d="M 1118 544 L 1146 544" stroke={C_PROC} strokeWidth="3" markerEnd="url(#arr-proc)" />
                <text x="1132" y="536" textAnchor="middle" fontSize="7.5" fontFamily="ui-monospace, monospace" fill={C_PROC}>
                  D114
                </text>

                {/* T07A → Trench → FP07A Suction (Anti-airlock) */}
                <path
                  d="M 1184 636 L 1184 662 L 1134 662 L 1134 366 L 904 366 L 904 276"
                  stroke={C_PROC}
                  strokeWidth="2.5"
                  markerEnd="url(#arr-proc)"
                />
                <GateValve x={904} y={298} vertical color={C_PROC} bg={palette.canvasBg} />
                <text x="1020" y="361" textAnchor="middle" fontSize="8" fontWeight="600" fontFamily="ui-monospace, monospace" fill={C_PROC}>
                  Ống hút bơm lọc 2×PVC D60 (đi thấp chống e khí)
                </text>

                {/* FP07A Discharge → FT07 Top Manifold */}
                <path d="M 978 196 L 1002 196" stroke={C_PROC} strokeWidth="2.8" markerEnd="url(#arr-proc)" />
                <CheckValve x={988} y={196} angle={0} color={C_PROC} bg={palette.canvasBg} />

                {/* FT07 Clean Water Outlet → FM07B → Trench → T07B */}
                <path
                  d="M 1218 230 L 1244 230 L 1244 398 L 1316 398 L 1316 494"
                  stroke={C_CLEAN}
                  strokeWidth="2.8"
                  markerEnd="url(#arr-clean)"
                />
                <GateValve x={1244} y={296} vertical color={C_CLEAN} bg={palette.canvasBg} />
                <text x="1282" y="392" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_CLEAN}>
                  Nước sau lọc D60
                </text>

                {/* T07B WP07B → Trench → HG-02 → D600 */}
                <path
                  d="M 1336 606 L 1336 474 L 1464 474 L 1464 494"
                  stroke={C_CLEAN}
                  strokeWidth="3"
                  markerEnd="url(#arr-clean)"
                />
                <CheckValve x={1336} y={504} angle={-90} color={C_CLEAN} bg={palette.canvasBg} />
                <GateValve x={1404} y={474} color={C_CLEAN} bg={palette.canvasBg} />
                <text x="1404" y="463" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_CLEAN}>
                  Đầu ra Cột A (D60)
                </text>
              </g>
            )}

            {/* LAYER 2: SLUDGE (RAS / WAS / WP01A / SUPERNATANT) & BACKWASH */}
            {visibleLayers.sludge && (
              <g fill="none">
                {/* T01-A WP01A → T06 Sludge Line */}
                <path
                  d="M 236 646 L 236 742 L 472 742"
                  stroke={C_RAW}
                  strokeWidth="2.4"
                  markerEnd="url(#arr-raw)"
                />
                <CheckValve x={236} y={672} angle={90} color={C_RAW} bg={palette.canvasBg} />
                <GateValve x={236} y={704} vertical color={C_RAW} bg={palette.canvasBg} />
                <text x="352" y="735" textAnchor="middle" fontSize="8" fontWeight="600" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                  Xả bùn đáy kỵ khí WP01A (D60)
                </text>

                {/* T05 WP05 → RAS (to T03) & WAS (to T06) */}
                <path
                  d="M 1053 646 L 1053 680 L 716 680 L 716 646"
                  stroke={C_RAW}
                  strokeWidth="2.4"
                  markerEnd="url(#arr-raw)"
                />
                <CheckValve x={1053} y={662} angle={90} color={C_RAW} bg={palette.canvasBg} />
                <GateValve x={888} y={680} color={C_RAW} bg={palette.canvasBg} />
                <text x="888" y="670" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                  Tuần hoàn bùn RAS (3,0 m³/h · D60)
                </text>

                {/* WAS Branch from T05 Tee → T06 */}
                <path
                  d="M 800 680 L 800 760 L 740 760"
                  stroke={C_RAW}
                  strokeWidth="2.4"
                  markerEnd="url(#arr-raw)"
                />
                <circle cx="800" cy="680" r="3.5" fill={C_RAW} />
                <GateValve x={800} y={722} vertical color={C_RAW} bg={palette.canvasBg} />
                <text x="844" y="746" fontSize="8" fontWeight="600" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                  Bùn dư WAS
                </text>

                {/* T06 Supernatant Overflow → T01-B */}
                <path
                  d="M 472 782 L 384 782 L 384 646"
                  stroke={C_RAW}
                  strokeWidth="2"
                  strokeDasharray="5 3"
                  markerEnd="url(#arr-raw)"
                />
                <text x="424" y="796" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                  Nước tách bùn D114 → T01-B
                </text>

                {/* FT07 Backwash Return → Trench → T01-B */}
                <path
                  d="M 1098 276 L 1098 318 L 328 318 L 328 494"
                  stroke={C_RAW}
                  strokeWidth="1.9"
                  strokeDasharray="6 3"
                  markerEnd="url(#arr-raw)"
                />
                <GateValve x={1098} y={298} vertical color={C_RAW} bg={palette.canvasBg} />
                <text x="720" y="313" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill={C_RAW}>
                  Xả rửa lọc ngược FT07 (PVC D48 sát tường → Mương → T01-B)
                </text>
              </g>
            )}

            {/* LAYER 3: COMPRESSED AIR DISTRIBUTION (AB04 → T02, T04, T06) */}
            {visibleLayers.air && (
              <g fill="none">
                {/* Main HDPE D60 Air Header from AB04 Inox Flange through Trench */}
                <path
                  d="M 434 268 L 434 338 L 434 352"
                  stroke={C_INOX}
                  strokeWidth="3"
                />
                <path
                  d="M 434 352 L 434 380 L 870 380"
                  stroke={C_AIR}
                  strokeWidth="2.4"
                />
                {/* Branch to T02 (AD-02) */}
                <path
                  d="M 508 380 L 508 494 L 508 626"
                  stroke={C_AIR}
                  strokeWidth="2"
                  markerEnd="url(#arr-air)"
                />
                <GateValve x={508} y={410} vertical color={C_AIR} bg={palette.canvasBg} />
                {/* Branch to T04 (AD-04) */}
                <path
                  d="M 870 380 L 870 494 L 870 626"
                  stroke={C_AIR}
                  strokeWidth="2"
                  markerEnd="url(#arr-air)"
                />
                <GateValve x={870} y={410} vertical color={C_AIR} bg={palette.canvasBg} />
                {/* Branch to T06 (AD-06, D25) */}
                <path
                  d="M 456 380 L 456 798 L 566 798"
                  stroke={C_AIR}
                  strokeWidth="1.8"
                  markerEnd="url(#arr-air)"
                />
                <GateValve x={456} y={410} vertical color={C_AIR} bg={palette.canvasBg} />
                <text x="688" y="375" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_AIR}>
                  Khí nén sục khí HDPE D60/D25 (112,72 m³/h → T02, T04, T06)
                </text>
              </g>
            )}

            {/* LAYER 4: 04 INDEPENDENT CHEMICAL DOSING LINES */}
            {visibleLayers.chemical && (
              <g fill="none">
                {/* ĐL-01 Molasses → T03 */}
                <path
                  d="M 525 268 L 525 392 L 694 392 L 694 494"
                  stroke={C_CHEM_MOL}
                  strokeWidth="1.7"
                  markerEnd="url(#arr-mol)"
                />
                {/* ĐL-02 Chlorine → T07B + High Branch to BH */}
                <path
                  d="M 604 268 L 604 398 L 1300 398 L 1300 494"
                  stroke={C_CHEM_CL}
                  strokeWidth="1.7"
                  markerEnd="url(#arr-cl)"
                />
                <path
                  d="M 604 276 L 604 294 L 1272 294 L 1272 244 L 1302 244"
                  stroke={C_CHEM_CL}
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                  markerEnd="url(#arr-cl)"
                />
                {/* ĐL-03 Na2CO3 → T04 */}
                <path
                  d="M 683 268 L 683 386 L 836 386 L 836 494"
                  stroke={C_CHEM_NA}
                  strokeWidth="1.7"
                  markerEnd="url(#arr-na)"
                />
                {/* ĐL-04 PAC 30% → T04→T05 Overflow Tee */}
                <path
                  d="M 762 268 L 762 404 L 976 404 L 976 544"
                  stroke={C_CHEM_PAC}
                  strokeWidth="1.7"
                  markerEnd="url(#arr-pac)"
                />
              </g>
            )}

            {/* LAYER 5: ODOR EXTRACTION HEADER (ALL TANKS → QH → BH) */}
            {visibleLayers.odor && (
              <g fill="none">
                {/* Main Odor Trench Collector Z = -2.99 */}
                <path
                  d="M 218 494 L 218 416 L 1314 416 L 1314 206"
                  stroke={C_ODOR}
                  strokeWidth="2.1"
                  strokeDasharray="7 3"
                  markerEnd="url(#arr-odor)"
                />
                {[366, 566, 732, 902, 1053, 1200, 1356].map((ox) => (
                  <g key={ox}>
                    <line x1={ox} y1={494} x2={ox} y2={416} stroke={C_ODOR} strokeWidth="1.4" strokeDasharray="4 2" />
                    <circle cx={ox} cy={416} r="2.6" fill={C_ODOR} />
                  </g>
                ))}
                {/* T06 Odor Tap */}
                <path d="M 656 704 L 656 668 L 634 668 L 634 416" stroke={C_ODOR} strokeWidth="1.4" strokeDasharray="4 2" />
                <GateValve x={1314} y={302} vertical color={C_ODOR} bg={palette.canvasBg} />
                <text x="1150" y="411" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="ui-monospace, monospace" fill={C_ODOR}>
                  Thu gom khí mùi 100% cụm bể (HDPE D90/D114 + Van cân bằng mương) → QH → BH
                </text>
              </g>
            )}

            {/* LAYER 6: ELECTRICAL & PLC INSTRUMENT SIGNALS */}
            {visibleLayers.control && (
              <g fill="none">
                <path
                  d="M 130 276 L 130 356 L 370 356"
                  stroke={C_ELEC}
                  strokeWidth="1.4"
                  strokeDasharray="2 3"
                  markerEnd="url(#arr-elec)"
                />
                <path
                  d="M 130 356 L 130 486 L 1374 486"
                  stroke={C_ELEC}
                  strokeWidth="1.3"
                  strokeDasharray="2 3"
                />
                <text x="248" y="351" textAnchor="middle" fontSize="7.5" fontWeight="600" fontFamily="ui-monospace, monospace" fill={C_ELEC}>
                  Cáp 380V &amp; 4–20mA (Âm nắp BTCT)
                </text>
              </g>
            )}

            {/* ============================================================== */}
            {/* BOTTOM LEGEND & CAD TITLE BLOCK                                */}
            {/* ============================================================== */}
            <g transform="translate(36,848)">
              {/* Standard P&ID Symbol Legend */}
              <rect x="0" y="0" width="966" height="60" rx="4" fill={palette.titleFill} stroke={palette.zoneStroke} strokeWidth="1.2" />
              <text x="14" y="18" fontSize="9.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textMain}>
                KÝ HIỆU QUY ƯỚC P&amp;ID (ISO 10628 / ISA-5.1)
              </text>

              <g transform="translate(18,40)">
                <PumpSymbol x={10} y={0} r={8} dir="right" color={C_PROC} bg={palette.titleFill} textColor={palette.textMain} />
                <text x="26" y="4" fontSize="9" fill={palette.textMuted}>Bơm chìm / ly tâm</text>

                <GateValve x={150} y={0} color={C_PROC} bg={palette.titleFill} />
                <text x="166" y="4" fontSize="9" fill={palette.textMuted}>Van khóa (đoạn thẳng)</text>

                <CheckValve x={312} y={0} color={C_RAW} bg={palette.titleFill} />
                <text x="328" y="4" fontSize="9" fill={palette.textMuted}>Van 1 chiều</text>

                <InstrumentBubble x={428} y={0} topText="LS" botText="01" color={C_ELEC} bg={palette.titleFill} textColor={palette.textMain} />
                <text x="448" y="4" fontSize="9" fill={palette.textMuted}>Phao mức / Cảm biến</text>

                <line x1="576" y1="0" x2="606" y2="0" stroke={C_PROC} strokeWidth="2.8" markerEnd="url(#arr-proc)" />
                <text x="614" y="4" fontSize="9" fill={palette.textMuted}>Dòng chính / tự chảy</text>

                <line x1="744" y1="0" x2="774" y2="0" stroke={C_AIR} strokeWidth="2.2" />
                <text x="782" y="4" fontSize="9" fill={palette.textMuted}>Khí nén</text>

                <line x1="840" y1="0" x2="870" y2="0" stroke={C_ODOR} strokeWidth="2" strokeDasharray="5 3" />
                <text x="878" y="4" fontSize="9" fill={palette.textMuted}>Hút mùi</text>
              </g>

              {/* CAD Engineering Title Block */}
              <rect x="980" y="0" width="508" height="60" rx="4" fill={palette.titleFill} stroke={palette.zoneStroke} strokeWidth="1.4" />
              <line x1="1312" y1="0" x2="1312" y2="60" stroke={palette.zoneStroke} strokeWidth="1" />
              <line x1="980" y1="30" x2="1488" y2="30" stroke={palette.zoneStroke} strokeWidth="1" />
              <text x="992" y="19" fontSize="10" fontWeight="700" fill={palette.textMain}>
                CỤM BỂ XLNT SINH HOẠT — Q = 52,8 m³/NGÀY (2,20 m³/H)
              </text>
              <text x="992" y="48" fontSize="9" fill={palette.textMuted}>
                Chủ đầu tư: {PROJECT_INFO.investor} · ĐVTC: TONA
              </text>
              <text x="1324" y="19" fontSize="9.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={palette.textAccent}>
                SHBV: {PROJECT_INFO.drawingCode}
              </text>
              <text x="1324" y="48" fontSize="9" fontFamily="ui-monospace, monospace" fill="#10b981" fontWeight="700">
                QCVN 14:2025 CỘT A
              </text>
            </g>
          </svg>
        </div>

        {/* Subtle Zoom/Pan Hint */}
        <div
          className={`pointer-events-none absolute bottom-2.5 right-3 px-2 py-1 rounded text-[10px] font-mono ${
            isDark
              ? 'bg-slate-900/85 text-slate-400 border border-slate-800'
              : 'bg-white/90 text-slate-500 border border-slate-200'
          }`}
        >
          Kéo để di chuyển · Ctrl+Cuộn để thu phóng · Bấm khối để tập trung 3D
        </div>
      </div>

      {/* Live Cross-Reference Bar (Shows hovered or currently selected 3D entity details) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-md border ${
          isDark
            ? 'border-slate-800 bg-slate-900/70 text-slate-200'
            : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        {activeInfo ? (
          <>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                  {activeInfo.code}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="font-semibold truncate">{activeInfo.name}</span>
                {isTankSpec(activeInfo) && (
                  <>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      WL {activeInfo.wlM.toFixed(2)}m · {activeInfo.volumeM3.toFixed(1)} m³ · HRT {activeInfo.hrtLabel}
                    </span>
                  </>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                {activeInfo.summary}
              </p>
            </div>
            {activeInspectId && (
              <button
                type="button"
                onClick={() => onSelectEntity(activeInspectId)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Xem trên 3D</span>
              </button>
            )}
          </>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Crosshair className="w-4 h-4 text-sky-500 shrink-0" />
            <span>
              Di chuột lên bất kỳ ngăn bể (T01-A → T07B, T06) hoặc cụm thiết bị (AB04, FT07, ChT, BH, FLOWTECH R250) trên sơ đồ P&amp;ID để xem thông số, bấm trực tiếp để đối chiếu trên mô hình 3D.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

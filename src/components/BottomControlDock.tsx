import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  ChevronDown,
  ChevronUp,
  Cpu,
  Download,
  FileCode2,
  FileDown,
  FileSpreadsheet,
  Filter,
  Layers,
  MapPin,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Ruler,
  Trash2,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { IotConfigTab } from './IotConfigTab';
import {
  CAMERA_PRESETS,
  ConcreteMode,
  PIPE_ITEMS,
  PIPE_LEGEND,
  PipeCategoryId,
  PipeVisibilityMap,
  ThemeMode,
} from '../data/wwtpData';
import { ExplodeSegments, LayerVisibility } from '../three/WWTPScene';
import { ANNOTATION_CATEGORIES, FieldAnnotation } from '../types/annotations';
import {
  DistanceMeasurement,
  MeasureUnit,
  formatDistanceValue,
} from '../types/measurements';
import {
  DESIGN_DAILY_FLOW_M3,
  T05_SOR_LIMIT_M3_M2H,
  evaluateHydraulicLoad,
} from '../utils/hydraulicLoad';

type DockTab = 'camera' | 'layers' | 'simulation' | 'annotations' | 'measure' | 'iot';
type AnnotationFilter = 'all' | 'open' | 'issue' | 'maintenance' | 'check' | 'resolved';

interface BottomControlDockProps {
  theme: ThemeMode;
  collapsed: boolean;
  onToggleCollapse: () => void;
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  concreteMode: ConcreteMode;
  onChangeConcreteMode: (mode: ConcreteMode) => void;
  layers: LayerVisibility;
  onToggleLayer: (key: keyof LayerVisibility) => void;
  pipeVisibility?: PipeVisibilityMap;
  onTogglePipeCategory?: (categoryId: PipeCategoryId) => void;
  compactView: boolean;
  onToggleCompactView: () => void;
  explode: number;
  onChangeExplode: (val: number) => void;
  autoExplodeEnabled: boolean;
  explodeSegments: ExplodeSegments;
  autoExplodeActiveTankCode: string | null;
  onToggleAutoExplode: () => void;
  onToggleExplodeSegment: (seg: keyof ExplodeSegments) => void;
  simPlaying: boolean;
  onToggleSimPlaying: () => void;
  simSpeed: number;
  onChangeSimSpeed: (speed: number) => void;
  aerationBoost: boolean;
  onToggleAerationBoost: () => void;
  flowParticlesEnabled: boolean;
  onToggleFlowParticles: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  autoRotateSpeed: number;
  onChangeAutoRotateSpeed: (speed: number) => void;
  onResetAll: () => void;
  annotations: FieldAnnotation[];
  selectedPinId: string | null;
  pinPlacementMode: boolean;
  onTogglePinPlacement: () => void;
  onOpenAnnotationPanel: () => void;
  onSelectPin: (ann: FieldAnnotation) => void;
  onExportAnnotations: () => void;
  measurements: DistanceMeasurement[];
  selectedMeasureId: string | null;
  measureMode: boolean;
  measureUnit: MeasureUnit;
  onChangeMeasureUnit: (unit: MeasureUnit) => void;
  onToggleMeasureMode: () => void;
  onSelectMeasurement: (m: DistanceMeasurement) => void;
  onClearMeasurements: () => void;
  onExportMeasurementsCsv: () => void;
  onExportMeasurementsJson: () => void;
  onExportReportHtml: () => void;
  onExportReportPdf: () => void;
  exportingPdf?: boolean;
  onOpenHmiDrawing?: () => void;
}

const LAYER_LABELS: { key: keyof LayerVisibility; label: string }[] = [
  { key: 'coverSlab', label: 'Nắp bể ngầm' },
  { key: 'trenchGrating', label: 'Nắp mương ống' },
  { key: 'concrete', label: 'Kết cấu BTCT' },
  { key: 'controlHouse', label: 'Nhà điều hành' },
  { key: 'piping', label: 'Ống công nghệ' },
  { key: 'equipment', label: 'Thiết bị cơ điện' },
  { key: 'waterAndSim', label: 'Nước & Bọt/MBBR' },
  { key: 'labels', label: 'Nhãn mã bể 3D' },
  { key: 'annotations', label: 'Ghim ghi chú 3D' },
  { key: 'measurements', label: 'Đường đo kích thước' },
];

const ANNOTATION_FILTERS: { id: AnnotationFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'check', label: 'Cần kiểm tra' },
  { id: 'issue', label: 'Lỗi kỹ thuật' },
  { id: 'maintenance', label: 'Bảo trì' },
  { id: 'open', label: 'Đang mở' },
  { id: 'resolved', label: 'Đã xử lý' },
];

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  theme,
  collapsed,
  onToggleCollapse,
  activePresetId,
  onSelectPreset,
  concreteMode,
  onChangeConcreteMode,
  layers,
  onToggleLayer,
  pipeVisibility,
  onTogglePipeCategory,
  compactView,
  onToggleCompactView,
  explode,
  onChangeExplode,
  autoExplodeEnabled,
  explodeSegments,
  autoExplodeActiveTankCode,
  onToggleAutoExplode,
  onToggleExplodeSegment,
  simPlaying,
  onToggleSimPlaying,
  simSpeed,
  onChangeSimSpeed,
  aerationBoost,
  onToggleAerationBoost,
  flowParticlesEnabled,
  onToggleFlowParticles,
  autoRotate,
  onToggleAutoRotate,
  autoRotateSpeed,
  onChangeAutoRotateSpeed,
  onResetAll,
  annotations,
  selectedPinId,
  pinPlacementMode,
  onTogglePinPlacement,
  onOpenAnnotationPanel,
  onSelectPin,
  onExportAnnotations,
  measurements,
  selectedMeasureId,
  measureMode,
  measureUnit,
  onChangeMeasureUnit,
  onToggleMeasureMode,
  onSelectMeasurement,
  onClearMeasurements,
  onExportMeasurementsCsv,
  onExportMeasurementsJson,
  onExportReportHtml,
  onExportReportPdf,
  exportingPdf = false,
  onOpenHmiDrawing,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>('camera');
  const [annFilter, setAnnFilter] = useState<AnnotationFilter>('all');
  const isDark = theme === 'dark-studio';

  const filteredAnnotations = useMemo(() => {
    return annotations.filter((a) => {
      if (annFilter === 'open') return !a.resolved;
      if (annFilter === 'issue') return a.category === 'issue';
      if (annFilter === 'maintenance') return a.category === 'maintenance';
      if (annFilter === 'check') return a.category === 'check';
      if (annFilter === 'resolved') return a.resolved;
      return true;
    });
  }, [annotations, annFilter]);

  const surfaceCls = isDark
    ? 'bg-[#0f172a]/95 border-slate-700 text-slate-100'
    : 'bg-white/95 border-slate-300 text-slate-900';

  const subSurfaceCls = isDark
    ? 'bg-slate-800/90 border-slate-700'
    : 'bg-slate-100 border-slate-200';

  return (
    <div
      className="fixed bottom-4 left-1/2 z-30 flex flex-col items-center transition-[transform,width] duration-200"
      style={{
        transform: collapsed
          ? 'translate(-50%, calc(100% - 28px))'
          : 'translate(-50%, 0)',
        width: activeTab === 'iot' ? 'min(1440px, 97vw)' : 'min(1220px, 96vw)',
      }}
    >
      {/* Collapse / Expand tab handle (Shortcut: H) */}
      <button
        type="button"
        onClick={onToggleCollapse}
        title="Ẩn / Hiện bảng điều khiển (Phím H)"
        className={`flex items-center gap-1.5 px-3.5 py-1 text-xs font-medium border border-b-0 rounded-t-md cursor-pointer transition-colors whitespace-nowrap shrink-0 ${surfaceCls} hover:text-sky-600 dark:hover:text-sky-400`}
      >
        {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>{collapsed ? 'Hiện điều khiển (H)' : 'Thu gọn (H)'}</span>
      </button>

      {/* Main Dock Container */}
      <div
        className={`w-full border rounded-lg shadow-lg overflow-hidden ${surfaceCls}`}
      >
        {/* Top Row: Segmented Tab Selector + Quick Reset */}
        <div
          className={`flex items-center justify-between gap-2 px-3 py-2 border-b ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div className={`flex items-center gap-1 p-0.5 rounded-md border overflow-x-auto tech-scroll ${subSurfaceCls}`}>
            <button
              type="button"
              onClick={() => setActiveTab('camera')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'camera'
                  ? isDark
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>Mặt cắt CAD</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('layers')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'layers'
                  ? isDark
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>X-Ray & Lớp</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('simulation')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'simulation'
                  ? isDark
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Waves className="w-3.5 h-3.5 shrink-0" />
              <span>Mô phỏng & Ống</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('annotations')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'annotations'
                  ? isDark
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Ghi chú ({annotations.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('measure')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'measure'
                  ? isDark
                    ? 'bg-teal-600 text-white'
                    : 'bg-teal-700 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Ruler className="w-3.5 h-3.5 shrink-0" />
              <span>Đo 3D ({measurements.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('iot')}
              title="Thiết lập IP PLC S7-1200, cổng Modbus TCP & bảng thanh ghi HMI Kaman KIH-G070-W"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'iot'
                  ? isDark
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 shrink-0" />
              <span>Cấu hình IoT</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleAerationBoost}
              title="Turbo Sục Khí (3×): Tăng mật độ & tốc độ bong bóng trong bể hiếu khí T02 & T04 lên gấp 3 lần (Phím B)"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                aerationBoost
                  ? 'bg-cyan-600 border-cyan-400 text-white hover:bg-cyan-700'
                  : isDark
                    ? 'border-slate-700 bg-slate-800 text-cyan-300 hover:border-cyan-400'
                    : 'border-slate-300 bg-slate-50 text-cyan-800 hover:border-cyan-600'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                {aerationBoost ? 'Turbo 3×' : 'Turbo sục khí'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoRotate}
              title="Bật / Tắt tự động xoay 360° quanh tâm hệ thống (Phím R)"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoRotate
                  ? 'bg-sky-600 border-sky-500 text-white hover:bg-sky-700'
                  : isDark
                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-sky-500'
                    : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-600'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{autoRotate ? 'Đang xoay' : 'Tự xoay'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSimPlaying}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDark
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-sky-500'
                  : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-600'
              }`}
            >
              {simPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{simPlaying ? 'Tạm dừng' : 'Chạy dòng chảy'}</span>
            </button>

            <button
              type="button"
              onClick={onResetAll}
              title="Khôi phục góc nhìn & trạng thái mặc định"
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDark
                  ? 'border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:border-slate-500'
                  : 'border-slate-300 bg-slate-50 text-slate-600 hover:text-slate-900 hover:border-slate-400'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đặt lại</span>
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="px-3.5 py-2.5">
          {activeTab === 'camera' && (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {CAMERA_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectPreset(preset.id)}
                      title={`${preset.cadRef} — ${preset.description}`}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-sky-600 text-white border-sky-500'
                          : isDark
                            ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-sky-400'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-600 hover:text-slate-950'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleAutoRotate}
                    title="Tự động xoay mô hình 3D quanh tâm hệ thống (Phím R)"
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      autoRotate
                        ? 'bg-sky-600 border-sky-500 text-white hover:bg-sky-700'
                        : isDark
                          ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-sky-400'
                          : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-600'
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{autoRotate ? 'Đang tự xoay 360°' : 'Tự xoay quanh tâm (R)'}</span>
                  </button>

                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Tốc độ xoay:
                  </span>
                  <div className={`flex items-center gap-0.5 p-0.5 rounded border ${subSurfaceCls}`}>
                    {[0.5, 1.0, 1.5, 2.0, 3.0].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => onChangeAutoRotateSpeed(spd)}
                        className={`px-2 py-0.5 font-mono text-xs tabular-nums rounded transition-colors cursor-pointer ${
                          Math.abs(autoRotateSpeed - spd) < 0.05
                            ? 'bg-sky-600 text-white'
                            : isDark
                              ? 'text-slate-300 hover:text-white'
                              : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {spd.toFixed(1)}×
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-1 min-w-[180px] max-w-[260px]">
                  <input
                    type="range"
                    min={4}
                    max={35}
                    step={1}
                    aria-label="Tùy chỉnh tốc độ xoay mô hình"
                    value={Math.round(autoRotateSpeed * 10)}
                    onChange={(e) => onChangeAutoRotateSpeed(Number(e.target.value) / 10)}
                    className={`tech-slider flex-1 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}
                  />
                  <span className="font-mono text-xs tabular-nums w-10 text-right text-slate-600 dark:text-slate-300">
                    {autoRotateSpeed.toFixed(1)}×
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>Chuột trái: Xoay 3D · Chuột phải: Rê di chuyển khối · Cuộn: Thu/phóng</span>
                <span className="font-mono text-[10px] opacity-80">H: Ẩn thanh · E: Tự bung bể · R: Tự xoay · B: Turbo 3×</span>
              </div>
            </div>
          )}

          {activeTab === 'layers' && (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                {/* Concrete Rendering Mode */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Kết cấu bể:
                  </span>
                  <div className={`flex items-center gap-0.5 p-0.5 rounded border ${subSurfaceCls}`}>
                    {(
                      [
                        { id: 'xray', label: 'X-Ray' },
                        { id: 'cutaway', label: 'Cắt dọc 7-7' },
                        { id: 'solid', label: 'Bê tông đặc' },
                      ] as { id: ConcreteMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onChangeConcreteMode(m.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                          concreteMode === m.id
                            ? 'bg-sky-600 text-white'
                            : isDark
                              ? 'text-slate-300 hover:text-white'
                              : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Exploded View Slider */}
                <div className="flex items-center gap-2.5 flex-1 min-w-[210px] max-w-[340px]">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Bóc tách lớp:
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(explode * 100)}
                    onChange={(e) => onChangeExplode(Number(e.target.value) / 100)}
                    className={`tech-slider flex-1 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}
                  />
                  <span className="font-mono text-xs tabular-nums w-9 text-right text-slate-600 dark:text-slate-300">
                    {Math.round(explode * 100)}%
                  </span>
                </div>
              </div>

              {/* Segmented Auto-Explode Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleAutoExplode}
                    title="Tự động bung tách lớp theo phân đoạn (Bể, Thiết bị, Hệ thống ống) khi chọn vào cụm bể (Phím E)"
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      autoExplodeEnabled
                        ? 'bg-sky-600 border-sky-500 text-white hover:bg-sky-700'
                        : isDark
                          ? 'border-slate-700 bg-slate-800 text-slate-300 hover:border-sky-400'
                          : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-600'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {autoExplodeEnabled
                        ? 'Tự bung khi chọn bể: Bật (E)'
                        : 'Tự bung khi chọn bể: Tắt (E)'}
                    </span>
                  </button>

                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Phân đoạn bung:
                  </span>

                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { key: 'tank', label: 'Bể (Nắp)' },
                        { key: 'equipment', label: 'Thiết bị' },
                        { key: 'piping', label: 'Hệ thống ống' },
                      ] as { key: keyof ExplodeSegments; label: string }[]
                    ).map((seg) => {
                      const active = explodeSegments[seg.key];
                      return (
                        <button
                          key={seg.key}
                          type="button"
                          onClick={() => onToggleExplodeSegment(seg.key)}
                          className={`px-2 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? isDark
                                ? 'bg-sky-950 border-sky-500 text-sky-200'
                                : 'bg-sky-50 border-sky-600 text-sky-900'
                              : isDark
                                ? 'bg-slate-900 border-slate-700 text-slate-500 hover:text-slate-300'
                                : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          {active ? '✓ ' : ''}
                          {seg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {autoExplodeActiveTankCode && (
                  <span
                    className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap ${
                      isDark
                        ? 'bg-sky-950/80 border-sky-600/70 text-sky-300'
                        : 'bg-sky-50 border-sky-300 text-sky-800'
                    }`}
                  >
                    Đang bung: {autoExplodeActiveTankCode}
                  </span>
                )}
              </div>

              {/* Layer Visibility Checkboxes */}
              <div className="flex flex-wrap items-center gap-1.5">
                {LAYER_LABELS.map(({ key, label }) => {
                  const on = layers[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onToggleLayer(key)}
                      className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        on
                          ? isDark
                            ? 'bg-sky-950 border-sky-600 text-sky-200'
                            : 'bg-sky-50 border-sky-600 text-sky-900'
                          : isDark
                            ? 'bg-slate-900 border-slate-700 text-slate-500 hover:text-slate-300'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      {on ? '✓ ' : ''}
                      {label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onToggleCompactView}
                  title="Compact View: bỏ khung viền tất cả nhãn 3D (bể, thiết bị, đường đo), chỉ giữ chữ đổ bóng nhẹ và chỉ hiện kích thước chi tiết khi chọn đối tượng (Phím C)"
                  className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    compactView
                      ? isDark
                        ? 'bg-emerald-950 border-emerald-500 text-emerald-200'
                        : 'bg-emerald-50 border-emerald-600 text-emerald-900'
                      : isDark
                        ? 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                        : 'bg-white border-slate-300 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {compactView ? '✓ Compact View (C)' : 'Compact View (C)'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'simulation' && (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleFlowParticles}
                    title="Bật / Tắt hiệu ứng 1.400 hạt dòng chảy nước thải liên bể (T02 → T03 → T04 → T05 → T07A & tuần hoàn NO₃⁻/RAS)"
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      flowParticlesEnabled
                        ? 'bg-sky-600 border-sky-500 text-white hover:bg-sky-700'
                        : isDark
                          ? 'border-slate-700 bg-slate-800 text-slate-300 hover:border-sky-400'
                          : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-600'
                    }`}
                  >
                    <Waves className="w-3.5 h-3.5" />
                    <span>{flowParticlesEnabled ? 'Hạt dòng chảy: Bật' : 'Hạt dòng chảy: Tắt'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleAerationBoost}
                    title="Tăng mật độ & tốc độ bọt khí bể hiếu khí T02 & T04 lên gấp 3 lần để mô phỏng sục khí cực đại (Phím B)"
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      aerationBoost
                        ? 'bg-cyan-600 border-cyan-400 text-white hover:bg-cyan-700'
                        : isDark
                          ? 'border-slate-700 bg-slate-800 text-cyan-300 hover:border-cyan-400'
                          : 'border-slate-300 bg-slate-50 text-cyan-800 hover:border-cyan-600'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{aerationBoost ? 'Turbo Sục Khí: 3×' : 'Turbo Sục Khí 3× (B)'}</span>
                  </button>

                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Tốc độ bơm:
                  </span>
                  <div className={`flex items-center gap-0.5 p-0.5 rounded border ${subSurfaceCls}`}>
                    {[0.5, 0.85, 1.0, 1.15, 1.5, 2.0].map((spd) => {
                      const isOverPreset = spd > 1.005;
                      const isSelected = Math.abs(simSpeed - spd) < 0.03;
                      return (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => onChangeSimSpeed(spd)}
                          title={`Đặt tốc độ bơm ${spd.toFixed(2)}× (${(spd * 50).toFixed(0)} Hz · ${(2.2 * spd * 24).toFixed(1)} m³/ngày)`}
                          className={`px-1.5 py-0.5 font-mono text-[11px] tabular-nums rounded transition-colors cursor-pointer ${
                            isSelected
                              ? isOverPreset
                                ? spd > 1.15
                                  ? 'bg-red-600 text-white'
                                  : 'bg-amber-500 text-slate-950 font-bold'
                                : 'bg-sky-600 text-white'
                              : isOverPreset
                                ? isDark
                                  ? 'text-amber-300 hover:text-amber-200'
                                  : 'text-amber-700 hover:text-amber-900'
                                : isDark
                                  ? 'text-slate-300 hover:text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {spd.toFixed(spd % 0.5 === 0 ? 1 : 2)}×
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-1 min-w-[155px] max-w-[235px]">
                  <input
                    type="range"
                    min={20}
                    max={300}
                    step={5}
                    aria-label="Điều chỉnh tốc độ bơm thực tế (tần số biến tần)"
                    value={Math.round(simSpeed * 100)}
                    onChange={(e) => onChangeSimSpeed(Number(e.target.value) / 100)}
                    className={`tech-slider flex-1 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}
                  />
                  <span className="font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap text-right text-sky-600 dark:text-sky-400">
                    {simSpeed.toFixed(2)}× · {(simSpeed * 50).toFixed(0)}Hz
                  </span>
                </div>
              </div>

              {/* Projected Instantaneous/Daily Flow & Early Overload Monitor vs Design 52.8 m³/day */}
              {(() => {
                const load = evaluateHydraulicLoad(simSpeed, simPlaying);
                const isOver = load.level === 'overload';
                const isEarly = load.level === 'early-warning';
                const gaugeWidthPct = Math.max(0, Math.min(100, (load.loadPercent / 150) * 100));
                const cardCls = isOver
                  ? isDark
                    ? 'bg-red-950/40 border-red-500/75 text-red-100'
                    : 'bg-red-50/90 border-red-400 text-red-950'
                  : isEarly
                    ? isDark
                      ? 'bg-amber-950/35 border-amber-500/75 text-amber-100'
                      : 'bg-amber-50/90 border-amber-400 text-amber-950'
                    : isDark
                      ? 'bg-slate-900/70 border-slate-800 text-slate-200'
                      : 'bg-slate-50/90 border-slate-200 text-slate-800';
                return (
                  <div className={`rounded-md border px-2.5 py-2 transition-colors ${cardCls}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          {(isOver || isEarly) && (
                            <AlertTriangle
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isOver ? 'text-red-500' : 'text-amber-500'
                              }`}
                            />
                          )}
                          <span>Q tức thời:</span>
                          <strong className="text-xs">{load.instantFlowM3h.toFixed(2)} m³/h</strong>
                        </span>

                        <span>
                          Dự kiến 24h:{' '}
                          <strong
                            style={{ color: isOver || isEarly ? load.accentColor : undefined }}
                          >
                            {load.projectedDailyFlowM3.toFixed(1)}
                          </strong>
                          /{DESIGN_DAILY_FLOW_M3.toFixed(1)} m³/ngày ({load.loadPercent.toFixed(0)}%)
                        </span>

                        <span className="text-slate-500 dark:text-slate-400">
                          HRT sinh học:{' '}
                          <strong className="text-slate-700 dark:text-slate-200">
                            {load.bioHrtHours !== null ? `${load.bioHrtHours.toFixed(1)}h` : '—'}
                          </strong>
                        </span>

                        <span className="text-slate-500 dark:text-slate-400">
                          Tải lắng T05:{' '}
                          <strong
                            className={
                              load.clarifierWashoutRisk
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-slate-700 dark:text-slate-200'
                            }
                          >
                            {load.clarifierSorM3m2h.toFixed(2)}/{T05_SOR_LIMIT_M3_M2H.toFixed(2)} m³/m²·h
                          </strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-tight"
                          style={{
                            backgroundColor: `${load.accentColor}22`,
                            color: load.accentColor,
                            border: `1px solid ${load.accentColor}66`,
                          }}
                        >
                          {load.statusLabel}
                        </span>
                        {(isOver || isEarly) && (
                          <button
                            type="button"
                            onClick={() => onChangeSimSpeed(1.0)}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                              isOver
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : 'bg-amber-500 text-slate-950 hover:bg-amber-600'
                            }`}
                          >
                            Về 52,8 m³/ng (1.0×)
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Design-capacity comparison bar (0 -> 150%, 100% design tick at 66.7%) */}
                    <div
                      className={`relative mt-1.5 h-1.5 w-full rounded-xs overflow-hidden ${
                        isDark ? 'bg-slate-800' : 'bg-slate-200'
                      }`}
                    >
                      <div
                        className="h-full transition-all duration-150"
                        style={{ width: `${gaugeWidthPct.toFixed(1)}%`, backgroundColor: load.accentColor }}
                      />
                      <div
                        title="Ngưỡng thiết kế 100%: 52,8 m³/ngày (2,20 m³/h · 50 Hz)"
                        className="absolute top-0 bottom-0 w-0.5 bg-slate-950/80 dark:bg-white/90"
                        style={{ left: '66.67%' }}
                      />
                    </div>

                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] leading-snug">
                      <span
                        className={
                          isOver
                            ? 'text-red-700 dark:text-red-200 font-medium'
                            : isEarly
                              ? 'text-amber-800 dark:text-amber-200 font-medium'
                              : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {load.advisory}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                        {aerationBoost
                          ? '1.400 hạt · 6.000 bọt khí 3× · 360 giá thể'
                          : '1.400 hạt · 2.750+ bọt khí · 360 giá thể'}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Interactive P&ID Pipe Category Toggle Legend */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-2 gap-y-1 pt-1.5 border-t border-slate-200 dark:border-slate-800">
                {PIPE_LEGEND.map((item) => {
                  const catPipes = PIPE_ITEMS.filter((p) => p.categoryId === item.id);
                  const activeInCat = layers.piping
                    ? catPipes.filter((p) => (pipeVisibility ? pipeVisibility[p.id] !== false : true)).length
                    : 0;
                  const isOff = activeInCat === 0;
                  const isPartial = activeInCat > 0 && activeInCat < catPipes.length;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onTogglePipeCategory?.(item.id)}
                      title={`${isOff ? 'Bật' : 'Tắt'} nhóm: ${item.label} — ${item.spec}`}
                      className={`flex items-center gap-1.5 px-1.5 py-1 rounded text-left min-w-0 transition-colors cursor-pointer ${
                        isOff
                          ? 'opacity-45 hover:opacity-80'
                          : isDark
                            ? 'hover:bg-slate-800/80'
                            : 'hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className="w-3.5 h-2 rounded-[2px] shrink-0 border border-black/15 dark:border-white/20"
                        style={
                          item.metallic
                            ? {
                                background:
                                  'linear-gradient(180deg, #fef08a 0%, #eab308 50%, #a16207 100%)',
                              }
                            : { backgroundColor: item.color }
                        }
                      />
                      <span
                        className={`text-[11px] font-medium truncate ${
                          isOff ? 'line-through text-slate-400 dark:text-slate-500' : ''
                        }`}
                      >
                        {item.label}
                      </span>
                      {isPartial && (
                        <span className="font-mono text-[9.5px] font-semibold tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
                          {activeInCat}/{catPipes.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'annotations' && (
            <div className="flex flex-col gap-2.5">
              {/* Top Bar: Place Pin CTA + Filters + Export */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onTogglePinPlacement}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      pinPlacementMode
                        ? 'bg-amber-600 border-amber-500 text-white hover:bg-amber-700'
                        : 'bg-sky-600 border-sky-500 text-white hover:bg-sky-700'
                    }`}
                  >
                    {pinPlacementMode ? (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Đang cắm ghim · Hủy (Esc)</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Cắm ghim mới (N)</span>
                      </>
                    )}
                  </button>

                  <div className={`flex items-center gap-0.5 p-0.5 rounded border ${subSurfaceCls}`}>
                    {ANNOTATION_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAnnFilter(f.id)}
                        className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                          annFilter === f.id
                            ? isDark
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-900 text-white'
                            : isDark
                              ? 'text-slate-300 hover:text-white'
                              : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenAnnotationPanel}
                    title="Mở bảng quản lý & lọc ghi chú chi tiết theo phân loại"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDark
                        ? 'border-slate-700 bg-slate-800 text-sky-300 hover:border-sky-400'
                        : 'border-slate-300 bg-slate-50 text-sky-700 hover:border-sky-600'
                    }`}
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>Bảng lọc</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportAnnotations}
                    disabled={annotations.length === 0}
                    title="Xuất danh sách ghi chú hiện trường dạng JSON"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDark
                        ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-sky-500'
                        : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-600'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Xuất JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportReportPdf}
                    disabled={exportingPdf}
                    title="Xuất báo cáo kỹ thuật kèm danh sách ghi chú trực tiếp sang file PDF"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                      isDark
                        ? 'border-rose-500/60 bg-rose-950/60 text-rose-200 hover:border-rose-400'
                        : 'border-rose-600/40 bg-rose-50 text-rose-700 hover:border-rose-600'
                    }`}
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>{exportingPdf ? 'Đang tạo PDF...' : 'Xuất PDF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportReportHtml}
                    title="Xuất báo cáo kỹ thuật kèm danh sách ghi chú dạng HTML"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDark
                        ? 'border-slate-700 bg-slate-800 text-sky-300 hover:border-sky-500'
                        : 'border-slate-300 bg-slate-50 text-sky-700 hover:border-sky-600'
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>Xuất HTML</span>
                  </button>
                </div>
              </div>

              {/* Compact Horizontal Pin List */}
              {filteredAnnotations.length === 0 ? (
                <div className="py-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Chưa có ghi chú nào trong bộ lọc này. Bấm &ldquo;Cắm ghim mới (N)&rdquo; rồi click trực tiếp lên bề mặt 3D để đánh dấu.
                </div>
              ) : (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5 tech-scroll">
                  {filteredAnnotations.map((ann) => {
                    const active = selectedPinId === ann.id;
                    const cat =
                      ANNOTATION_CATEGORIES[ann.category] ?? ANNOTATION_CATEGORIES.check;
                    return (
                      <button
                        key={ann.id}
                        type="button"
                        onClick={() => onSelectPin(ann)}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded border text-left transition-colors shrink-0 max-w-[260px] cursor-pointer ${
                          active
                            ? 'bg-sky-600/15 border-sky-500 text-sky-900 dark:text-sky-100'
                            : isDark
                              ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-sky-400'
                              : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-sky-600'
                        } ${ann.resolved ? 'opacity-65' : ''}`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: ann.resolved ? '#10b981' : cat.color }}
                        />
                        <span className="font-mono text-[11px] font-bold tabular-nums shrink-0 text-sky-600 dark:text-sky-400">
                          #{ann.index}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-xs font-medium truncate ${
                              ann.resolved ? 'line-through' : ''
                            }`}
                          >
                            {ann.title}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                            {ann.zoneLabel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'measure' && (
            <div className="flex flex-col gap-2.5">
              {/* Top Bar: Measure CTA + Unit Toggle + Clear All */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleMeasureMode}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      measureMode
                        ? 'bg-amber-600 border-amber-500 text-white hover:bg-amber-700'
                        : 'bg-teal-600 border-teal-500 text-white hover:bg-teal-700'
                    }`}
                  >
                    {measureMode ? (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Đang đo · Hủy (Esc)</span>
                      </>
                    ) : (
                      <>
                        <Ruler className="w-3.5 h-3.5" />
                        <span>Đo khoảng cách mới (M)</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      Đơn vị:
                    </span>
                    <div className={`flex items-center gap-0.5 p-0.5 rounded border ${subSurfaceCls}`}>
                      {(['m', 'mm'] as MeasureUnit[]).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => onChangeMeasureUnit(u)}
                          className={`px-2 py-1 font-mono text-xs font-medium rounded transition-colors cursor-pointer ${
                            measureUnit === u
                              ? 'bg-teal-600 text-white'
                              : isDark
                                ? 'text-slate-300 hover:text-white'
                                : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onExportMeasurementsCsv}
                    disabled={measurements.length === 0}
                    title="Xuất bảng phép đo kích thước dạng CSV (mở trực tiếp bằng Excel cho báo cáo nghiệm thu)"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDark
                        ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-teal-400'
                        : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-teal-600'
                    }`}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    <span>Xuất CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportMeasurementsJson}
                    disabled={measurements.length === 0}
                    title="Xuất danh sách phép đo kích thước dạng JSON"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDark
                        ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-teal-400'
                        : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-teal-600'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Xuất JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportReportPdf}
                    disabled={exportingPdf}
                    title="Xuất trực tiếp báo cáo PDF gồm thông tin dự án, ảnh 3D và bảng thống kê kết quả đo"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                      isDark
                        ? 'border-rose-500/60 bg-rose-950/60 text-rose-200 hover:border-rose-400'
                        : 'border-rose-600/40 bg-rose-50 text-rose-700 hover:border-rose-600'
                    }`}
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>{exportingPdf ? 'Đang tạo PDF...' : 'Xuất PDF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportReportHtml}
                    title="Xuất báo cáo nghiệm thu & bảng phép đo 3D dạng file HTML"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDark
                        ? 'border-slate-700 bg-slate-800 text-sky-300 hover:border-sky-400'
                        : 'border-slate-300 bg-slate-50 text-sky-700 hover:border-sky-600'
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>Xuất HTML</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClearMeasurements}
                    disabled={measurements.length === 0}
                    title="Xóa tất cả các đường đo trên mô hình"
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDark
                        ? 'border-slate-700 bg-slate-800 text-red-400 hover:border-red-500'
                        : 'border-slate-300 bg-slate-50 text-red-600 hover:border-red-500'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa tất cả</span>
                  </button>
                </div>
              </div>

              {/* Compact Horizontal Measurement List */}
              {measurements.length === 0 ? (
                <div className="py-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Chưa có phép đo nào. Bấm &ldquo;Đo khoảng cách mới (M)&rdquo; rồi chọn lần lượt 2 vị trí bất kỳ trên mô hình 3D để kiểm tra kích thước lắp đặt thực tế.
                </div>
              ) : (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5 tech-scroll">
                  {measurements.map((m) => {
                    const active = selectedMeasureId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSelectMeasurement(m)}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded border text-left transition-colors shrink-0 max-w-[270px] cursor-pointer ${
                          active
                            ? 'bg-amber-500/15 border-amber-500 text-amber-900 dark:text-amber-100'
                            : isDark
                              ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-teal-400'
                              : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-teal-600'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-bold tabular-nums shrink-0 text-teal-600 dark:text-teal-400">
                          M{m.index}
                        </span>
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-semibold tabular-nums truncate">
                            {formatDistanceValue(m.distanceM, measureUnit)}
                            <span className="ml-1.5 text-[10px] font-normal text-slate-500 dark:text-slate-400">
                              (ΔY {formatDistanceValue(Math.abs(m.dyM), measureUnit)})
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                            {m.p1.zoneLabel} → {m.p2.zoneLabel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'iot' && (
            <IotConfigTab theme={theme} onOpenHmiDrawing={onOpenHmiDrawing} />
          )}
        </div>
      </div>
    </div>
  );
};


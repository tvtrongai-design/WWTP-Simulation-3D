import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Grid2x2,
  ImagePlus,
  Lock,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Unlock,
  Video,
  X,
} from 'lucide-react';
import { ConcreteMode } from '../data/wwtpData';
import { ArCameraStatus, ArFacingMode, ArSettings } from '../types/ar';

interface ArControlBarProps {
  settings: ArSettings;
  cameraStatus: ArCameraStatus;
  activeFacingMode: ArFacingMode;
  canSwitchCamera: boolean;
  hasFrozenFrame: boolean;
  hasPhotoBackdrop: boolean;
  concreteMode: ConcreteMode;
  snapshotSaved: boolean;
  gyroNote: string | null;
  onChangeOpacity: (opacity: number) => void;
  onChangeFov: (fov: number) => void;
  onChangeConcreteMode: (mode: ConcreteMode) => void;
  onToggleLock: () => void;
  onToggleGuide: () => void;
  onToggleGyro: () => void;
  onRecenterGyro: () => void;
  onToggleFreeze: () => void;
  onSwitchCamera: () => void;
  onUploadPhoto: (file: File) => void;
  onReturnToLiveCamera: () => void;
  onCaptureArPhoto: () => void;
  onResetPose: () => void;
  onExit: () => void;
}

const CONCRETE_OPTIONS: { id: ConcreteMode; label: string }[] = [
  { id: 'solid', label: 'Đặc' },
  { id: 'cutaway', label: 'Cắt' },
  { id: 'xray', label: 'X-Ray' },
];

export const ArControlBar: React.FC<ArControlBarProps> = ({
  settings,
  cameraStatus,
  activeFacingMode,
  canSwitchCamera,
  hasFrozenFrame,
  hasPhotoBackdrop,
  concreteMode,
  snapshotSaved,
  gyroNote,
  onChangeOpacity,
  onChangeFov,
  onChangeConcreteMode,
  onToggleLock,
  onToggleGuide,
  onToggleGyro,
  onRecenterGyro,
  onToggleFreeze,
  onSwitchCamera,
  onUploadPhoto,
  onReturnToLiveCamera,
  onCaptureArPhoto,
  onResetPose,
  onExit,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sourceLabel = hasPhotoBackdrop
    ? 'Ảnh nền hiện trường'
    : cameraStatus === 'active'
      ? hasFrozenFrame
        ? 'Đã đóng băng khung hình'
        : activeFacingMode === 'user'
          ? 'Camera trước'
          : 'Camera sau'
      : cameraStatus === 'requesting'
        ? 'Đang mở camera...'
        : 'Chưa kết nối camera';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadPhoto(file);
    }
    e.target.value = '';
  };

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(96vw,780px)] pointer-events-auto">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="rounded-xl border border-slate-700/90 bg-slate-950/90 text-slate-100 shadow-2xl overflow-hidden">
        {/* Compact Header Row */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-800/90">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              title={collapsed ? 'Mở rộng thanh hiệu chỉnh AR' : 'Thu gọn thanh hiệu chỉnh AR'}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {collapsed ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
              <span>AR HIỆN TRƯỜNG</span>
            </button>
            <span className="text-slate-600 select-none">|</span>
            <span className="text-[11px] text-slate-300 truncate">{sourceLabel}</span>
            <span className="hidden sm:inline font-mono text-[10.5px] text-sky-300 tabular-nums whitespace-nowrap shrink-0">
              {Math.round(settings.modelOpacity * 100)}% · FOV {settings.fov}°
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onCaptureArPhoto}
              title="Chụp ảnh đối chiếu AR (chồng lớp nền thực tế + mô hình 3D + tem kiểm tra)"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                snapshotSaved
                  ? 'bg-emerald-600 text-white'
                  : 'bg-sky-600 hover:bg-sky-500 text-white'
              }`}
            >
              {snapshotSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Đã lưu ảnh AR</span>
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5" />
                  <span>Chụp AR</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onExit}
              title="Thoát chế độ AR View và tắt camera (Esc)"
              className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-700 bg-slate-900 hover:bg-rose-950/80 hover:border-rose-500/70 text-slate-200 hover:text-rose-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Thoát AR</span>
            </button>
          </div>
        </div>

        {/* Collapsible Alignment & Field Inspection Controls */}
        {!collapsed && (
          <div className="px-3 py-2.5 space-y-2.5">
            {/* Calibration Sliders: Opacity & Camera Lens FOV */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-slate-300 font-medium">Độ mờ mô hình 3D</span>
                  <span className="font-mono text-sky-300 font-semibold tabular-nums">
                    {Math.round(settings.modelOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={1}
                  value={Math.round(settings.modelOpacity * 100)}
                  onChange={(e) => onChangeOpacity(Number(e.target.value) / 100)}
                  className="tech-slider w-full bg-slate-700"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-slate-300 font-medium">Khớp góc ống kính (FOV)</span>
                  <span className="font-mono text-emerald-300 font-semibold tabular-nums">
                    {settings.fov}°
                  </span>
                </div>
                <input
                  type="range"
                  min={35}
                  max={75}
                  step={1}
                  value={settings.fov}
                  onChange={(e) => onChangeFov(Number(e.target.value))}
                  className="tech-slider w-full bg-slate-700"
                />
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {/* Concrete Display Mode */}
              <div className="flex items-center rounded-md border border-slate-700 bg-slate-900 p-0.5 shrink-0">
                {CONCRETE_OPTIONS.map((opt) => {
                  const active = concreteMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeConcreteMode(opt.id)}
                      className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Field Alignment & Camera Tools */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleLock}
                  title="Khóa góc nhìn 3D sau khi đã căn khớp mô hình với mặt bằng hiện trường"
                  className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.lockModel
                      ? 'bg-amber-600 border-amber-400 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  {settings.lockModel ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{settings.lockModel ? 'Đã khóa 3D' : 'Khóa 3D'}</span>
                </button>

                {cameraStatus === 'active' && !hasPhotoBackdrop && (
                  <button
                    type="button"
                    onClick={onToggleFreeze}
                    title="Đóng băng khung hình camera hiện tại để căn chỉnh & so sánh chi tiết"
                    className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hasFrozenFrame
                        ? 'bg-cyan-600 border-cyan-400 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {hasFrozenFrame ? (
                      <Play className="w-3.5 h-3.5" />
                    ) : (
                      <Pause className="w-3.5 h-3.5 text-cyan-400" />
                    )}
                    <span>{hasFrozenFrame ? 'Tiếp tục cam' : 'Đóng băng'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleGyro}
                  title="Đồng bộ hướng xoay mô hình 3D theo cảm biến con quay hồi chuyển trên điện thoại/máy tính bảng"
                  className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.gyroEnabled
                      ? 'bg-emerald-600 border-emerald-400 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Con quay</span>
                </button>

                {settings.gyroEnabled && (
                  <button
                    type="button"
                    onClick={onRecenterGyro}
                    title="Đặt lại điểm gốc cảm biến con quay theo hướng cầm máy hiện tại"
                    className="flex items-center gap-1 px-2 py-1 rounded-md border border-emerald-500/70 bg-emerald-950/70 hover:bg-emerald-900 text-emerald-200 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>Cân lại</span>
                  </button>
                )}

                {cameraStatus === 'active' && !hasPhotoBackdrop && (
                  <button
                    type="button"
                    onClick={onSwitchCamera}
                    title={
                      canSwitchCamera
                        ? 'Chuyển đổi giữa camera sau và camera trước'
                        : 'Thử chuyển hướng camera trước/sau'
                    }
                    className="flex items-center gap-1 px-2 py-1 rounded-md border border-slate-700 bg-slate-900 hover:border-slate-500 text-slate-200 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
                    <span>Đổi cam</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleGuide}
                  title="Bật/tắt lưới định vị mặt bằng 3D và tâm ngắm căn chỉnh AR"
                  className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.showGuide
                      ? 'bg-sky-950 border-sky-500 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Grid2x2 className="w-3.5 h-3.5" />
                  <span>Lưới AR</span>
                </button>

                {hasPhotoBackdrop ? (
                  <button
                    type="button"
                    onClick={onReturnToLiveCamera}
                    title="Quay lại sử dụng camera trực tiếp"
                    className="flex items-center gap-1 px-2 py-1 rounded-md border border-sky-500/70 bg-sky-950/80 hover:bg-sky-900 text-sky-200 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Bật cam</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Tải ảnh chụp hiện trường làm nền để chồng lớp đối chiếu mô hình 3D"
                    className="flex items-center gap-1 px-2 py-1 rounded-md border border-slate-700 bg-slate-900 hover:border-slate-500 text-slate-200 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Ảnh nền</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onResetPose}
                  title="Đặt lại góc nhìn mô hình về toàn cảnh chuẩn"
                  className="flex items-center gap-1 px-2 py-1 rounded-md border border-slate-700 bg-slate-900 hover:border-slate-500 text-slate-300 hover:text-white text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Góc chuẩn</span>
                </button>
              </div>
            </div>

            {/* Subtle contextual engineering guidance line */}
            <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-400 pt-0.5 border-t border-slate-800/80">
              <span className="truncate">
                {gyroNote
                  ? gyroNote
                  : settings.lockModel
                    ? 'Mô hình 3D đang khóa vị trí — di chuyển góc máy để quan sát đối chiếu, bấm Mở khóa để căn chỉnh lại.'
                    : 'Kéo 1 ngón/chuột trái để xoay · 2 ngón/cuộn để thu phóng tỷ lệ · chuột phải để dịch chuyển khớp hố móng thực tế.'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Crosshair,
  Eye,
  EyeOff,
  Focus,
  ListTree,
  Search,
  X,
} from 'lucide-react';
import {
  PIPE_ITEMS,
  PIPE_LEGEND,
  PipeCategoryId,
  PipeSpec,
  PipeVisibilityMap,
  ThemeMode,
} from '../data/wwtpData';

interface PipeLegendCardProps {
  theme: ThemeMode;
  open: boolean;
  pipingVisible: boolean;
  pipeVisibility: PipeVisibilityMap;
  selectedEntityId: string | null;
  onToggle: () => void;
  onTogglePiping: () => void;
  onTogglePipeCategory: (categoryId: PipeCategoryId) => void;
  onSoloPipeCategory: (categoryId: PipeCategoryId) => void;
  onTogglePipeItem: (pipeId: string) => void;
  onSoloPipeItem: (pipeId: string) => void;
  onSetAllPipes: (visible: boolean) => void;
  onFocusPipeItem: (pipeId: string) => void;
}

const CHEM_BAND_COLOR_BY_ID: Record<string, string> = {
  PIPE_CHEM_MOLASSES: '#6b3a19',
  PIPE_CHEM_PAC: '#d97706',
  PIPE_CHEM_NA2CO3: '#94a3b8',
  PIPE_CHEM_CHLORINE: '#14b8a6',
};

const MULTI_PIPE_CATEGORIES: PipeCategoryId[] = ['raw', 'process', 'clean', 'chemical'];

export function PipeLegendCard({
  theme,
  open,
  pipingVisible,
  pipeVisibility,
  selectedEntityId,
  onToggle,
  onTogglePiping,
  onTogglePipeCategory,
  onSoloPipeCategory,
  onTogglePipeItem,
  onSoloPipeItem,
  onSetAllPipes,
  onFocusPipeItem,
}: PipeLegendCardProps) {
  const isDark = theme === 'dark-studio';
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    raw: false,
    process: false,
    clean: false,
    chemical: false,
  });

  const pipesByCategory = useMemo(() => {
    const map: Record<PipeCategoryId, PipeSpec[]> = {
      raw: [],
      process: [],
      clean: [],
      air: [],
      inox: [],
      odor: [],
      chemical: [],
      electrical: [],
    };
    for (let i = 0; i < PIPE_ITEMS.length; i++) {
      const item = PIPE_ITEMS[i];
      map[item.categoryId].push(item);
    }
    return map;
  }, []);

  const totalPipes = PIPE_ITEMS.length;
  const visiblePipeIds = useMemo(() => {
    if (!pipingVisible) return [];
    return PIPE_ITEMS.filter((p) => pipeVisibility[p.id] !== false).map((p) => p.id);
  }, [pipingVisible, pipeVisibility]);

  const visibleCount = visiblePipeIds.length;
  const isFiltered = !pipingVisible || visibleCount < totalPipes;
  const soloedSinglePipeId = visiblePipeIds.length === 1 ? visiblePipeIds[0] : null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const allMultiExpanded = MULTI_PIPE_CATEGORIES.every((c) => expandedGroups[c]);

  const toggleExpandGroup = (cat: PipeCategoryId) => {
    setExpandedGroups((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleToggleExpandAll = () => {
    const next = !allMultiExpanded;
    setExpandedGroups({
      raw: next,
      process: next,
      clean: next,
      chemical: next,
    });
  };

  if (!open) {
    return (
      <div className="fixed top-[var(--hud-left-top,72px)] left-4 z-20">
        <button
          type="button"
          onClick={onToggle}
          title="Mở bảng bật/tắt theo từng nhóm và từng tuyến đường ống trên mô hình 3D"
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border shadow-sm text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isFiltered
              ? isDark
                ? 'bg-[#0f172a]/96 border-sky-500/80 text-sky-200 hover:border-sky-400'
                : 'bg-white/96 border-sky-500 text-sky-900 hover:border-sky-600'
              : isDark
                ? 'bg-[#0f172a]/94 border-slate-700/90 text-slate-100 hover:border-sky-400'
                : 'bg-white/94 border-slate-300/90 text-slate-800 hover:border-sky-600'
          }`}
        >
          <span className="flex items-center gap-0.5" aria-hidden="true">
            <span className="w-1.5 h-3 rounded-[1px]" style={{ backgroundColor: '#2563eb' }} />
            <span className="w-1.5 h-3 rounded-[1px]" style={{ backgroundColor: '#06b6d4' }} />
            <span className="w-1.5 h-3 rounded-[1px]" style={{ backgroundColor: '#ec4899' }} />
            <span className="w-1.5 h-3 rounded-[1px]" style={{ backgroundColor: '#10b981' }} />
            <span className="w-1.5 h-3 rounded-[1px]" style={{ backgroundColor: '#dc2626' }} />
          </span>
          <span className="tabular-nums">
            Đường ống ({visibleCount}/{totalPipes})
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Quản lý hiển thị từng đường ống 3D"
      className={`fixed top-[var(--hud-left-top,72px)] left-4 z-20 w-[316px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-var(--hud-left-top,72px)-76px)] flex flex-col rounded-lg border shadow-md overflow-hidden ${
        isDark
          ? 'bg-[#0f172a]/96 border-slate-700/90 text-slate-100'
          : 'bg-white/96 border-slate-300/90 text-slate-900'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2 border-b shrink-0 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-slate-50/95'
        }`}
      >
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Hiển thị từng đường ống
          </div>
          <div className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            P&amp;ID · {visibleCount}/{totalPipes} tuyến ống ({PIPE_LEGEND.length} nhóm)
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onTogglePiping}
            title={
              pipingVisible
                ? 'Ẩn toàn bộ lớp đường ống trên mô hình 3D'
                : 'Hiện lại lớp đường ống trên mô hình 3D'
            }
            className={`p-1 rounded border transition-colors cursor-pointer ${
              pipingVisible
                ? isDark
                  ? 'border-slate-700 text-sky-400 hover:bg-slate-800'
                  : 'border-slate-200 text-sky-700 hover:bg-slate-100'
                : isDark
                  ? 'border-amber-700/70 bg-amber-950/50 text-amber-300 hover:bg-amber-950'
                  : 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            {pipingVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onToggle}
            title="Thu gọn bảng đường ống"
            className={`p-1 rounded border transition-colors cursor-pointer ${
              isDark
                ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                : 'border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bulk Actions & Tree Expand Strip */}
      <div
        className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 border-b shrink-0 ${
          isDark ? 'border-slate-800 bg-slate-900/45' : 'border-slate-200/80 bg-slate-50/60'
        }`}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSetAllPipes(true)}
            disabled={pipingVisible && visibleCount === totalPipes}
            className={`px-2 py-1 rounded border text-[10.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default ${
              isDark
                ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-sky-400 hover:text-sky-300'
                : 'border-slate-300 bg-white text-slate-700 hover:border-sky-500 hover:text-sky-700'
            }`}
          >
            Hiện tất cả
          </button>
          <button
            type="button"
            onClick={() => onSetAllPipes(false)}
            disabled={visibleCount === 0}
            className={`px-2 py-1 rounded border text-[10.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default ${
              isDark
                ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-amber-400 hover:text-amber-300'
                : 'border-slate-300 bg-white text-slate-700 hover:border-amber-500 hover:text-amber-700'
            }`}
          >
            Tắt tất cả
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleExpandAll}
          title={allMultiExpanded ? 'Thu gọn danh sách từng ống' : 'Mở rộng tất cả 25 tuyến ống'}
          className={`flex items-center gap-1 px-2 py-1 rounded border text-[10.5px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            allMultiExpanded
              ? isDark
                ? 'border-sky-500/70 bg-sky-950/70 text-sky-300'
                : 'border-sky-400 bg-sky-50 text-sky-800'
              : isDark
                ? 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-sky-400'
                : 'border-slate-300 bg-white text-slate-600 hover:border-sky-500'
          }`}
        >
          <ListTree className="w-3 h-3" />
          <span>{allMultiExpanded ? 'Thu gọn' : 'Từng ống'}</span>
        </button>
      </div>

      {/* Quick Pipe Search Filter */}
      <div
        className={`px-2.5 py-1.5 border-b shrink-0 ${
          isDark ? 'border-slate-800/90' : 'border-slate-200/80'
        }`}
      >
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm mã ống, bể, hóa chất (vd: P-WP02, PAC)..."
            className={`w-full pl-7 pr-6 py-1 rounded border text-[11px] outline-none transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-sky-500'
                : 'bg-slate-50 border-slate-300 text-slate-800 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-1.5 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {!pipingVisible && (
        <div
          className={`px-3 py-1.5 text-[10.5px] border-b flex items-center justify-between gap-2 shrink-0 ${
            isDark
              ? 'bg-amber-950/40 border-slate-800 text-amber-300'
              : 'bg-amber-50 border-amber-200/80 text-amber-800'
          }`}
        >
          <span>Lớp đường ống tổng đang tắt</span>
          <button
            type="button"
            onClick={onTogglePiping}
            className="font-semibold underline underline-offset-2 whitespace-nowrap cursor-pointer"
          >
            Bật lại
          </button>
        </div>
      )}

      {/* Pipe Groups + Expandable Individual Pipe Rows */}
      <div className="overflow-y-auto tech-scroll px-2 py-1.5 space-y-1">
        {PIPE_LEGEND.map((group) => {
          const allGroupPipes = pipesByCategory[group.id];
          const matchingPipes = normalizedQuery
            ? allGroupPipes.filter((p) => {
                const hay =
                  `${p.code} ${p.name} ${p.diameter} ${p.routeFromTo} ${group.label} ${group.spec}`.toLowerCase();
                return hay.includes(normalizedQuery);
              })
            : allGroupPipes;

          if (normalizedQuery && matchingPipes.length === 0) {
            return null;
          }

          const isMulti = allGroupPipes.length > 1;
          const singlePipe = !isMulti ? allGroupPipes[0] : null;
          const groupOnCount = pipingVisible
            ? allGroupPipes.filter((p) => pipeVisibility[p.id] !== false).length
            : 0;
          const isGroupAllOn = groupOnCount === allGroupPipes.length;
          const isGroupOff = groupOnCount === 0;
          const isGroupPartial = !isGroupAllOn && !isGroupOff;
          const isGroupSolo =
            pipingVisible &&
            groupOnCount === allGroupPipes.length &&
            visibleCount === allGroupPipes.length;

          const isExpanded = isMulti && (Boolean(normalizedQuery) || Boolean(expandedGroups[group.id]));

          return (
            <div
              key={group.id}
              className={`rounded-md border transition-colors ${
                isGroupSolo
                  ? isDark
                    ? 'border-sky-500/70 bg-sky-950/35'
                    : 'border-sky-400 bg-sky-50/75'
                  : isDark
                    ? 'border-slate-800/90 bg-slate-900/35'
                    : 'border-slate-200/80 bg-slate-50/40'
              }`}
            >
              {/* Group Row */}
              <div
                className={`flex items-start gap-1.5 px-2 py-1.5 transition-opacity ${
                  isGroupOff ? 'opacity-50' : 'opacity-100'
                }`}
              >
                {/* Expand Chevron (for multi-pipe groups) */}
                {isMulti ? (
                  <button
                    type="button"
                    onClick={() => toggleExpandGroup(group.id)}
                    title={isExpanded ? 'Thu gọn danh sách ống' : `Mở ${allGroupPipes.length} tuyến ống trong nhóm`}
                    className={`mt-0.5 p-0.5 rounded transition-colors shrink-0 cursor-pointer ${
                      isDark
                        ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </button>
                ) : (
                  <span className="w-4 shrink-0" aria-hidden="true" />
                )}

                {/* Main Group Toggle Area */}
                <button
                  type="button"
                  onClick={() => onTogglePipeCategory(group.id)}
                  title={
                    isGroupOff
                      ? `Bật hiển thị: ${group.label}`
                      : `Tắt hiển thị: ${group.label}`
                  }
                  className="flex items-start gap-2 min-w-0 flex-1 text-left cursor-pointer"
                >
                  {/* Cylindrical pipe swatch */}
                  <span
                    className="mt-1 w-5 h-2.5 rounded-[2px] shrink-0 border"
                    style={
                      group.metallic
                        ? {
                            background:
                              'linear-gradient(180deg, #fef08a 0%, #eab308 48%, #a16207 82%, #fde047 100%)',
                            borderColor: isDark ? 'rgba(250,204,21,0.6)' : 'rgba(161,98,7,0.55)',
                          }
                        : {
                            background: `linear-gradient(180deg, rgba(255,255,255,0.28) 0%, ${group.color} 38%, ${group.color} 78%, rgba(0,0,0,0.24) 100%)`,
                            backgroundColor: group.color,
                            borderColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)',
                          }
                    }
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-semibold leading-snug truncate ${
                          isGroupOff
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : isDark
                              ? 'text-slate-100'
                              : 'text-slate-800'
                        }`}
                      >
                        {group.label}
                      </span>
                      {isMulti && (
                        <span
                          className={`font-mono text-[9.5px] font-semibold tabular-nums shrink-0 ${
                            isGroupPartial
                              ? 'text-amber-600 dark:text-amber-400'
                              : isGroupOff
                                ? 'text-slate-400 dark:text-slate-500'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {groupOnCount}/{allGroupPipes.length}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono leading-tight text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {singlePipe ? `${singlePipe.code} · ${group.spec}` : group.spec}
                    </div>
                  </div>
                </button>

                {/* Group Action Icons: Eye + Solo + (Focus for single-pipe category) */}
                <div className="flex items-center gap-0.5 shrink-0 mt-0.5">
                  <button
                    type="button"
                    onClick={() => onTogglePipeCategory(group.id)}
                    title={isGroupOff ? 'Bật nhóm ống này' : 'Ẩn nhóm ống này'}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      isGroupOff
                        ? isDark
                          ? 'text-slate-500 hover:text-slate-200 hover:bg-slate-800'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/70'
                        : isGroupPartial
                          ? 'text-amber-500 hover:bg-amber-500/15'
                          : isDark
                            ? 'text-sky-400 hover:bg-slate-800'
                            : 'text-sky-700 hover:bg-sky-100'
                    }`}
                  >
                    {isGroupOff ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSoloPipeCategory(group.id)}
                    title={
                      isGroupSolo
                        ? 'Hiện lại toàn bộ hệ thống đường ống'
                        : isMulti
                          ? `Chỉ xem nhóm: ${group.label}`
                          : `Chỉ xem tuyến: ${singlePipe?.code ?? group.label}`
                    }
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      isGroupSolo
                        ? 'bg-sky-600 text-white hover:bg-sky-700'
                        : isDark
                          ? 'text-slate-400 hover:text-sky-300 hover:bg-slate-800'
                          : 'text-slate-500 hover:text-sky-700 hover:bg-slate-200/70'
                    }`}
                  >
                    <Focus className="w-3.5 h-3.5" />
                  </button>
                  {singlePipe && (
                    <button
                      type="button"
                      onClick={() => onFocusPipeItem(singlePipe.id)}
                      title={`Định vị & xem thông số ${singlePipe.code}`}
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        selectedEntityId === singlePipe.id
                          ? 'bg-sky-600 text-white'
                          : isDark
                            ? 'text-slate-400 hover:text-sky-300 hover:bg-slate-800'
                            : 'text-slate-500 hover:text-sky-700 hover:bg-slate-200/70'
                      }`}
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded Individual Pipes List */}
              {isExpanded && (
                <div
                  className={`border-t px-2 py-1 space-y-0.5 ${
                    isDark
                      ? 'border-slate-800/80 bg-slate-950/35'
                      : 'border-slate-200/70 bg-white/75'
                  }`}
                >
                  {matchingPipes.map((pipe) => {
                    const isPipeOn = pipingVisible && pipeVisibility[pipe.id] !== false;
                    const isPipeSolo = soloedSinglePipeId === pipe.id;
                    const isSelected = selectedEntityId === pipe.id;
                    const bandColor = CHEM_BAND_COLOR_BY_ID[pipe.id];

                    return (
                      <div
                        key={pipe.id}
                        className={`flex items-center gap-1.5 px-1.5 py-1 rounded transition-colors ${
                          isPipeSolo || isSelected
                            ? isDark
                              ? 'bg-sky-950/60 ring-1 ring-sky-500/60'
                              : 'bg-sky-50 ring-1 ring-sky-400/80'
                            : isDark
                              ? 'hover:bg-slate-800/65'
                              : 'hover:bg-slate-100/85'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onTogglePipeItem(pipe.id)}
                          title={
                            isPipeOn
                              ? `Ẩn tuyến ${pipe.code}: ${pipe.name}`
                              : `Hiện tuyến ${pipe.code}: ${pipe.name}`
                          }
                          className={`flex items-start gap-1.5 min-w-0 flex-1 text-left cursor-pointer ${
                            isPipeOn ? 'opacity-100' : 'opacity-45'
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">
                            {isPipeOn ? (
                              <Eye className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                            ) : (
                              <EyeOff className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              {bandColor && (
                                <span
                                  className="w-2 h-2 rounded-[2px] shrink-0 border border-black/20 dark:border-white/25"
                                  style={{ backgroundColor: bandColor }}
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={`font-mono text-[10px] font-bold shrink-0 ${
                                  isPipeOn
                                    ? 'text-sky-700 dark:text-sky-300'
                                    : 'text-slate-400 dark:text-slate-500 line-through'
                                }`}
                              >
                                {pipe.code}
                              </span>
                              <span className="text-[9.5px] font-mono text-slate-400 dark:text-slate-500 truncate">
                                {pipe.diameter}
                              </span>
                            </div>
                            <div
                              className={`text-[10.5px] leading-snug line-clamp-2 ${
                                isPipeOn
                                  ? isDark
                                    ? 'text-slate-200'
                                    : 'text-slate-700'
                                  : 'text-slate-400 dark:text-slate-500 line-through'
                              }`}
                            >
                              {pipe.name}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSoloPipeItem(pipe.id)}
                            title={
                              isPipeSolo
                                ? 'Hiện lại toàn bộ hệ thống đường ống'
                                : `Chỉ hiển thị duy nhất tuyến ${pipe.code}`
                            }
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isPipeSolo
                                ? 'bg-sky-600 text-white hover:bg-sky-700'
                                : isDark
                                  ? 'text-slate-400 hover:text-sky-300 hover:bg-slate-800'
                                  : 'text-slate-500 hover:text-sky-700 hover:bg-slate-200/80'
                            }`}
                          >
                            <Focus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onFocusPipeItem(pipe.id)}
                            title={`Định vị camera & xem thông số ${pipe.code}`}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-sky-600 text-white'
                                : isDark
                                  ? 'text-slate-400 hover:text-sky-300 hover:bg-slate-800'
                                  : 'text-slate-500 hover:text-sky-700 hover:bg-slate-200/80'
                            }`}
                          >
                            <Crosshair className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {normalizedQuery &&
          PIPE_ITEMS.every((p) => {
            const grp = PIPE_LEGEND.find((g) => g.id === p.categoryId);
            const hay =
              `${p.code} ${p.name} ${p.diameter} ${p.routeFromTo} ${grp?.label ?? ''} ${grp?.spec ?? ''}`.toLowerCase();
            return !hay.includes(normalizedQuery);
          }) && (
            <div className="px-3 py-4 text-center text-[11px] text-slate-500 dark:text-slate-400">
              Không tìm thấy tuyến ống phù hợp với "{searchQuery}".
            </div>
          )}
      </div>
    </aside>
  );
}

export type AnnotationCategory = 'check' | 'issue' | 'maintenance' | 'suggestion' | 'approved';

export const ANNOTATION_CATEGORY_ORDER: AnnotationCategory[] = [
  'check',
  'issue',
  'maintenance',
  'suggestion',
  'approved',
];

export interface FieldAnnotation {
  id: string;
  index: number;
  title: string;
  note: string;
  category: AnnotationCategory;
  author: string;
  zoneLabel: string;
  position: [number, number, number];
  resolved: boolean;
  createdAt: string;
}

export interface PendingPinDraft {
  position: [number, number, number];
  zoneLabel: string;
}

export const ANNOTATION_CATEGORIES: Record<
  AnnotationCategory,
  { label: string; color: string; hex: number; badgeBg: string; badgeText: string }
> = {
  check: {
    label: 'Cần kiểm tra',
    color: '#d97706',
    hex: 0xd97706,
    badgeBg: 'bg-amber-500/15',
    badgeText: 'text-amber-700 dark:text-amber-300',
  },
  issue: {
    label: 'Lỗi kỹ thuật',
    color: '#dc2626',
    hex: 0xdc2626,
    badgeBg: 'bg-red-500/15',
    badgeText: 'text-red-700 dark:text-red-300',
  },
  maintenance: {
    label: 'Bảo trì',
    color: '#7c3aed',
    hex: 0x7c3aed,
    badgeBg: 'bg-violet-500/15',
    badgeText: 'text-violet-700 dark:text-violet-300',
  },
  suggestion: {
    label: 'Đề xuất chỉnh sửa',
    color: '#0284c7',
    hex: 0x0284c7,
    badgeBg: 'bg-sky-500/15',
    badgeText: 'text-sky-700 dark:text-sky-300',
  },
  approved: {
    label: 'Đã xác nhận',
    color: '#059669',
    hex: 0x059669,
    badgeBg: 'bg-emerald-500/15',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
  },
};

export const STORAGE_KEY = 'htxlnt_mmqn1025_annotations_v1';

const REMOVED_SEED_ANNOTATION_IDS = new Set<string>(['ann-seed-2', 'ann-seed-3']);

export function filterRemovedSeedAnnotations(list: FieldAnnotation[]): FieldAnnotation[] {
  return list.filter((ann) => !REMOVED_SEED_ANNOTATION_IDS.has(ann.id));
}

export const DEFAULT_ANNOTATIONS: FieldAnnotation[] = [
  {
    id: 'ann-seed-1',
    index: 1,
    title: 'Xác nhận ống tràn D114/D140 T03 → T04 (bỏ WP03)',
    note: 'Kiểm tra cao độ đặt ống chờ xuyên vách tại +2,90m và cắt khe dọc 8 mm phía bể T04 ngăn giá thể MBBR trôi ngược về T03 theo thuyết minh thiết kế.',
    category: 'approved',
    author: 'KS. Công nghệ TONA',
    zoneLabel: 'T03 · Thiếu khí Anoxic',
    position: [3.4, -0.82, 0.85],
    resolved: false,
    createdAt: '2026-11-27T08:15:00.000Z',
  },
];

export function loadSavedAnnotations(): FieldAnnotation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return DEFAULT_ANNOTATIONS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_ANNOTATIONS;
    return filterRemovedSeedAnnotations(parsed as FieldAnnotation[]);
  } catch {
    return DEFAULT_ANNOTATIONS;
  }
}

export function saveAnnotations(list: FieldAnnotation[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function formatCadElevation(y: number): string {
  const sign = y >= 0 ? '+' : '';
  return `${sign}${y.toFixed(2)} m`;
}

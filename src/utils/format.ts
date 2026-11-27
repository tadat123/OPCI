import { EstimatedLevel } from '../types';

export function formatTimeMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function getSmartTimerStatus(sec: number): {
  zone: 'short' | 'sweet' | 'wrap' | 'long';
  label: string;
  badgeClass: string;
  ringClass: string;
} {
  if (sec < 75) {
    return {
      zone: 'short',
      label: 'Chưa đủ độ dài AL (< 1:15)',
      badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
      ringClass: 'text-amber-500',
    };
  }
  if (sec <= 105) {
    return {
      zone: 'sweet',
      label: 'AL Sweet Spot (1:15 – 1:45)',
      badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      ringClass: 'text-emerald-500',
    };
  }
  if (sec <= 120) {
    return {
      zone: 'wrap',
      label: 'Chuẩn bị kết câu (1:45 – 2:00)',
      badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      ringClass: 'text-emerald-500',
    };
  }
  return {
    zone: 'long',
    label: 'Quá dài / Lan man (> 2:00)',
    badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    ringClass: 'text-rose-500',
  };
}

export const LEVEL_SCORE_ORDER: Record<EstimatedLevel, number> = {
  IM1: 1,
  IM2: 2,
  IM3: 3,
  IH: 4,
  AL: 5,
};

export function getLevelBadgeClasses(level: EstimatedLevel): string {
  switch (level) {
    case 'AL':
      return 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30';
    case 'IH':
      return 'bg-indigo-500 text-white shadow-sm shadow-indigo-500/30';
    case 'IM3':
      return 'bg-amber-500 text-white';
    case 'IM2':
      return 'bg-orange-500 text-white';
    case 'IM1':
    default:
      return 'bg-rose-500 text-white';
  }
}

export function getDaysUntilExam(examIso: string): number {
  const now = new Date();
  const exam = new Date(examIso);
  const diffMs = exam.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function getTodayDayNumber(scheduleIsoDates: Array<{ day: number; isoDate: string }>): number {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;
  const match = scheduleIsoDates.find((d) => d.isoDate === todayStr);
  if (match) return match.day;
  if (todayStr < '2026-11-27') return 1;
  if (todayStr > '2026-12-20') return 24;
  return 1;
}

import { DailyWirdProgress, DailyWirdPreset } from '../types/quran';
import { getSurahForPage } from '../data/quranPageMap';

export const DAILY_WIRD_STORAGE_KEY = 'quran_daily_wird_v1';
export const DAILY_WIRD_EVENT = 'quran_daily_wird_updated';

export const DAILY_WIRD_PRESETS: DailyWirdPreset[] = [
  {
    id: 'page_1',
    title: 'صفحة واحدة',
    pages: 1,
    periodText: 'ختمة في ~20 شهراً',
    description: 'خطوة يسيرة وثابتة، أحب الأعمال إلى الله أدومها وإن قل',
  },
  {
    id: 'page_2',
    title: 'صفحتان (ورقة)',
    pages: 2,
    periodText: 'ختمة في ~10 أشهر',
    description: 'ورقة كاملة يومياً، قراءة متزنة تناسب الانشغال اليومي',
  },
  {
    id: 'page_4',
    title: '4 صفحات (مستحسن)',
    pages: 4,
    periodText: 'ختمة في ~5 أشهر',
    description: 'صفحة عقب كل صلاة مكتوبة تقريباً، إنجاز رائع وسلس',
  },
  {
    id: 'page_10',
    title: '10 صفحات (نصف جزء)',
    pages: 10,
    periodText: 'ختمة في شهرين',
    description: 'نصف جزء يومياً، وتيرة مباركة لمن أراد الاستزادة',
  },
  {
    id: 'page_20',
    title: '20 صفحة (جزء كامل)',
    pages: 20,
    periodText: 'ختمة في شهر (30 يوماً)',
    description: 'جزء يومياً، سنة النبي ﷺ والصحابة الكرام لختم القرآن شهرياً',
  },
];

/**
 * Returns today's date in local YYYY-MM-DD format
 */
export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns yesterday's date string in YYYY-MM-DD format
 */
export function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDefaultDailyWirdProgress(): DailyWirdProgress {
  return {
    date: getTodayDateString(),
    targetPages: 4,
    pagesReadToday: [],
    completedPagesCount: 0,
    currentKhatmahPage: 1,
    isCompletedToday: false,
    streak: 0,
    totalKhatmahCount: 0,
  };
}

/**
 * Retrieves current daily wird progress from localStorage.
 * Automatically handles date rollover, streak evaluation, and data validation.
 */
export function getDailyWirdProgress(): DailyWirdProgress {
  if (typeof window === 'undefined') {
    return getDefaultDailyWirdProgress();
  }

  const todayStr = getTodayDateString();
  const raw = localStorage.getItem(DAILY_WIRD_STORAGE_KEY);

  if (!raw) {
    const initial = getDefaultDailyWirdProgress();
    saveDailyWirdProgress(initial);
    return initial;
  }

  try {
    const data = JSON.parse(raw) as DailyWirdProgress;
    
    // Ensure all required fields exist
    const targetPages = Math.max(1, Math.min(100, Number(data.targetPages) || 4));
    const currentKhatmahPage = Math.max(1, Math.min(604, Number(data.currentKhatmahPage) || 1));
    const totalKhatmahCount = Math.max(0, Number(data.totalKhatmahCount) || 0);
    let streak = Math.max(0, Number(data.streak) || 0);

    // Date rollover check
    if (data.date !== todayStr) {
      const yesterdayStr = getYesterdayDateString();
      // If the last active date was not yesterday or today, streak resets
      if (data.lastCompletedDate !== yesterdayStr && data.date !== yesterdayStr) {
        streak = 0;
      }

      const rolledOver: DailyWirdProgress = {
        date: todayStr,
        targetPages,
        pagesReadToday: [],
        completedPagesCount: 0,
        currentKhatmahPage,
        isCompletedToday: false,
        streak,
        lastCompletedDate: data.lastCompletedDate,
        totalKhatmahCount,
      };

      saveDailyWirdProgress(rolledOver);
      return rolledOver;
    }

    // Today's existing record
    const pagesReadToday = Array.isArray(data.pagesReadToday)
      ? Array.from(new Set(data.pagesReadToday.map(p => Number(p)).filter(p => p >= 1 && p <= 604)))
      : [];
    const completedPagesCount = pagesReadToday.length;
    const isCompletedToday = completedPagesCount >= targetPages;

    return {
      date: todayStr,
      targetPages,
      pagesReadToday,
      completedPagesCount,
      currentKhatmahPage,
      isCompletedToday,
      streak,
      lastCompletedDate: data.lastCompletedDate,
      totalKhatmahCount,
    };
  } catch {
    const fallback = getDefaultDailyWirdProgress();
    saveDailyWirdProgress(fallback);
    return fallback;
  }
}

/**
 * Persists daily wird state to localStorage and dispatches a change event
 */
export function saveDailyWirdProgress(progress: DailyWirdProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DAILY_WIRD_STORAGE_KEY, JSON.stringify(progress));
    window.dispatchEvent(new CustomEvent(DAILY_WIRD_EVENT, { detail: progress }));
  } catch (e) {
    console.error('Failed to save daily wird progress:', e);
  }
}

/**
 * Updates target pages per day and optionally current Khatmah position
 */
export function updateDailyWirdSettings(newTarget: number, newKhatmahPage?: number): DailyWirdProgress {
  const current = getDailyWirdProgress();
  const targetPages = Math.max(1, Math.min(100, Math.round(newTarget)));
  
  let currentKhatmahPage = current.currentKhatmahPage;
  if (typeof newKhatmahPage === 'number') {
    currentKhatmahPage = Math.max(1, Math.min(604, Math.round(newKhatmahPage)));
  }

  const isCompletedToday = current.completedPagesCount >= targetPages;
  const updated: DailyWirdProgress = {
    ...current,
    targetPages,
    currentKhatmahPage,
    isCompletedToday,
  };

  saveDailyWirdProgress(updated);
  return updated;
}

/**
 * Result returned after marking/unmarking a page
 */
export interface MarkPageResult {
  justCompleted: boolean; // True if this action newly achieved 100% of today's target
  progress: DailyWirdProgress;
}

/**
 * Records that a specific Mushaf page (1-604) was read today.
 * If target is reached for the first time today, streak increments and celebration flag is set.
 */
export function markPageAsRead(pageNumber: number): MarkPageResult {
  const current = getDailyWirdProgress();
  const validPage = Math.max(1, Math.min(604, Math.round(pageNumber)));
  const todayStr = getTodayDateString();

  // If already logged today, just return current state
  if (current.pagesReadToday.includes(validPage)) {
    return { justCompleted: false, progress: current };
  }

  const pagesReadToday = [...current.pagesReadToday, validPage].sort((a, b) => a - b);
  const completedPagesCount = pagesReadToday.length;

  const wasCompleted = current.isCompletedToday;
  const isCompletedNow = completedPagesCount >= current.targetPages;
  const justCompleted = !wasCompleted && isCompletedNow;

  let streak = current.streak;
  let lastCompletedDate = current.lastCompletedDate;
  if (justCompleted) {
    streak = current.streak + 1;
    lastCompletedDate = todayStr;
  }

  // Advance Khatmah page to next page (1 -> 604 -> 1)
  let currentKhatmahPage = validPage + 1;
  let totalKhatmahCount = current.totalKhatmahCount;
  if (currentKhatmahPage > 604) {
    currentKhatmahPage = 1;
    totalKhatmahCount += 1;
  }

  const updated: DailyWirdProgress = {
    ...current,
    pagesReadToday,
    completedPagesCount,
    currentKhatmahPage,
    isCompletedToday: isCompletedNow,
    streak,
    lastCompletedDate,
    totalKhatmahCount,
  };

  saveDailyWirdProgress(updated);
  return { justCompleted, progress: updated };
}

/**
 * Removes a page from today's read list (e.g. if marked by mistake)
 */
export function unmarkPageAsRead(pageNumber: number): DailyWirdProgress {
  const current = getDailyWirdProgress();
  const validPage = Math.max(1, Math.min(604, Math.round(pageNumber)));

  if (!current.pagesReadToday.includes(validPage)) {
    return current;
  }

  const pagesReadToday = current.pagesReadToday.filter(p => p !== validPage);
  const completedPagesCount = pagesReadToday.length;
  const isCompletedToday = completedPagesCount >= current.targetPages;

  const updated: DailyWirdProgress = {
    ...current,
    pagesReadToday,
    completedPagesCount,
    isCompletedToday,
  };

  saveDailyWirdProgress(updated);
  return updated;
}

/**
 * Quick button to log +1 page from the current Khatmah position
 */
export function quickLogNextPage(): MarkPageResult {
  const current = getDailyWirdProgress();
  return markPageAsRead(current.currentKhatmahPage);
}

/**
 * Resets today's progress to 0 (for testing or restarting today's wird)
 */
export function resetTodayProgress(): DailyWirdProgress {
  const current = getDailyWirdProgress();
  const updated: DailyWirdProgress = {
    ...current,
    pagesReadToday: [],
    completedPagesCount: 0,
    isCompletedToday: false,
  };
  saveDailyWirdProgress(updated);
  return updated;
}

/**
 * Helper to calculate estimated completion time based on target pages
 */
export function calculateKhatmahEstimate(targetPages: number, currentPage = 1): {
  daysRemaining: number;
  monthsRemaining: number;
  totalDays: number;
} {
  const pagesPerDay = Math.max(1, targetPages);
  const remainingPages = Math.max(0, 604 - currentPage + 1);
  const daysRemaining = Math.ceil(remainingPages / pagesPerDay);
  const totalDays = Math.ceil(604 / pagesPerDay);
  const monthsRemaining = Number((daysRemaining / 30).toFixed(1));

  return { daysRemaining, monthsRemaining, totalDays };
}

/**
 * Subscribes a React component to daily wird updates
 */
export function subscribeToDailyWird(callback: (progress: DailyWirdProgress) => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handler = (event: Event) => {
    const custom = event as CustomEvent<DailyWirdProgress>;
    if (custom.detail) {
      callback(custom.detail);
    } else {
      callback(getDailyWirdProgress());
    }
  };

  window.addEventListener(DAILY_WIRD_EVENT, handler);
  window.addEventListener('storage', handler);

  return () => {
    window.removeEventListener(DAILY_WIRD_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

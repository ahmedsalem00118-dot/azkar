import { AppSettings, DayProgress, UserCustomZikr } from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'azkar_ios_settings',
  PROGRESS: 'azkar_ios_progress_v2',
  FAVORITES: 'azkar_ios_favorites',
  CUSTOM_AZKAR: 'azkar_ios_custom',
  TASBIH_STATS: 'azkar_ios_tasbih_stats',
  STREAK: 'azkar_ios_streak_info',
};

export const DEFAULT_SETTINGS: AppSettings = {
  fontSize: 'lg',
  fontFamily: 'cairo',
  soundEnabled: true,
  vibrationEnabled: true,
  theme: 'system',
  showIPhoneFrame: false,
  fullScreenTasbih: false,
};

export function getTodayKey(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getAppSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { 
      ...DEFAULT_SETTINGS, 
      ...parsed,
      showIPhoneFrame: typeof window !== 'undefined' && window.innerWidth > 768 ? Boolean(parsed.showIPhoneFrame) : false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAppSettings(settings: AppSettings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function getDayProgress(): DayProgress {
  const today = getTodayKey();
  const defaultProgress: DayProgress = {
    date: today,
    completedZikrIds: [],
    zikrCounts: {},
    totalTasbihCount: 0,
  };

  if (typeof window === 'undefined') return defaultProgress;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!raw) return defaultProgress;
    const parsed: DayProgress = JSON.parse(raw);
    if (parsed.date !== today) {
      // New day: archive streak and start fresh for today
      updateStreakOnNewDay(parsed.date);
      return defaultProgress;
    }
    return parsed;
  } catch {
    return defaultProgress;
  }
}

export function saveDayProgress(progress: DayProgress) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  } catch {
    // Ignore
  }
}

// Favorites
export function getFavoriteIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteId(id: string): string[] {
  const favs = getFavoriteIds();
  const index = favs.indexOf(id);
  let updated: string[];
  if (index >= 0) {
    updated = favs.filter(f => f !== id);
  } else {
    updated = [...favs, id];
  }
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

// Custom Azkar
export function getCustomAzkar(): UserCustomZikr[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_AZKAR);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomAzkar(list: UserCustomZikr[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_AZKAR, JSON.stringify(list));
  } catch {
    // Ignore
  }
}

// Streaks
interface StreakInfo {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string;
}

export function getStreakInfo(): StreakInfo {
  const defaultInfo: StreakInfo = { currentStreak: 1, bestStreak: 1, lastActiveDate: getTodayKey() };
  if (typeof window === 'undefined') return defaultInfo;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STREAK);
    if (!raw) return defaultInfo;
    return JSON.parse(raw);
  } catch {
    return defaultInfo;
  }
}

function updateStreakOnNewDay(lastDate: string) {
  try {
    const info = getStreakInfo();
    const today = getTodayKey();
    const lastD = new Date(lastDate);
    const currD = new Date(today);
    const diffDays = Math.round((currD.getTime() - lastD.getTime()) / (1000 * 3600 * 24));

    if (diffDays === 1) {
      info.currentStreak += 1;
      info.bestStreak = Math.max(info.bestStreak, info.currentStreak);
    } else if (diffDays > 1) {
      info.currentStreak = 1;
    }
    info.lastActiveDate = today;
    localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(info));
  } catch {
    // Ignore
  }
}

// Arabic & Hijri date formatted representation
export function getFormattedDates() {
  const now = new Date();
  
  // Gregorian Arabic
  const gregorianFormatter = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const gregorianStr = gregorianFormatter.format(now);

  // Hijri Arabic
  let hijriStr = '';
  try {
    const hijriFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    hijriStr = hijriFormatter.format(now);
  } catch {
    hijriStr = 'التقويم الهجري';
  }

  // Greeting by hour
  const hour = now.getHours();
  let greeting = 'السلام عليكم ورحمة الله';
  let period: 'morning' | 'evening' | 'night' = 'morning';

  if (hour >= 3 && hour < 12) {
    greeting = 'صباح مبارك بذكر الله ☀️';
    period = 'morning';
  } else if (hour >= 12 && hour < 17) {
    greeting = 'يوم عامر بالبركة والطمأنينة 🌿';
    period = 'morning';
  } else if (hour >= 17 && hour < 22) {
    greeting = 'مساء السكينة وذكر الله 🌙';
    period = 'evening';
  } else {
    greeting = 'ليلة هادئة ونوم معافى ⭐️';
    period = 'night';
  }

  return { gregorianStr, hijriStr, greeting, period };
}

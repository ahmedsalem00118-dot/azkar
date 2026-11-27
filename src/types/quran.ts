export interface SurahMeta {
  number: number;
  name: string; // Arabic name
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface AyahItem {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
  audio?: string;
}

export interface SurahDetail extends SurahMeta {
  ayahs: AyahItem[];
}

export interface QuranBookmark {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  timestamp: number;
  page?: number;
}

export interface QuranReciter {
  id: string;
  name: string;
  country: string;
  subfolder: string;
  fullSurahServer: string;
  avatarText: string;
}

/**
 * Daily Quran Wird (الورد اليومي) models
 */
export interface DailyWirdProgress {
  date: string; // YYYY-MM-DD
  targetPages: number; // User configured daily target (default: 4 pages)
  pagesReadToday: number[]; // Set of page numbers read today (e.g. [2, 3, 4, 5])
  completedPagesCount: number; // Number of pages read today
  currentKhatmahPage: number; // Current position in the 604-page Mushaf (1-604)
  isCompletedToday: boolean;
  streak: number; // Consecutive days goal was met
  lastCompletedDate?: string;
  totalKhatmahCount: number; // Completed Quran readings (1-604)
}

export interface DailyWirdPreset {
  id: string;
  title: string;
  pages: number;
  periodText: string;
  description: string;
}

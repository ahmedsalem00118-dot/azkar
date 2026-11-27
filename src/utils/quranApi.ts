import { SurahDetail, QuranBookmark, AyahItem } from '../types/quran';
import { SURAH_LIST } from '../data/quranSurahs';
import QURAN_TEXT from '../data/quranText.json';

const BOOKMARK_KEY = 'quran_last_bookmark';

// In-memory cache for fast tab-switching
const memoryCache: Record<number, SurahDetail> = {};

export async function fetchSurah(surahNumber: number): Promise<SurahDetail> {
  if (memoryCache[surahNumber]) {
    return memoryCache[surahNumber];
  }

  const meta = SURAH_LIST.find(s => s.number === surahNumber) || {
    number: surahNumber,
    name: `سورة رقم ${surahNumber}`,
    englishName: `Surah ${surahNumber}`,
    englishNameTranslation: '',
    numberOfAyahs: 0,
    revelationType: 'Meccan' as const,
  };

  // Full Quran text is bundled with the app, so no internet is needed.
  const ayahs = (QURAN_TEXT as Record<string, AyahItem[]>)[String(surahNumber)];
  if (!ayahs) {
    throw new Error('تعذر تحميل السورة.');
  }
  const detail: SurahDetail = { ...meta, numberOfAyahs: ayahs.length, ayahs };
  memoryCache[surahNumber] = detail;
  return detail;
}

// Bookmarks management
export function saveQuranBookmark(bookmark: QuranBookmark) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmark));
  } catch {
    // Ignore
  }
}

export function getQuranBookmark(): QuranBookmark | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

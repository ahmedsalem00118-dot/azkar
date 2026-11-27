import { SurahDetail, QuranBookmark } from '../types/quran';
import { SURAH_LIST } from '../data/quranSurahs';
import { OFFLINE_SURAHS } from '../data/offlineSurahs';

const QURAN_STORAGE_PREFIX = 'quran_surah_cache_';
const BOOKMARK_KEY = 'quran_last_bookmark';

// In-memory cache for fast tab-switching
const memoryCache: Record<number, SurahDetail> = {};

export async function fetchSurah(surahNumber: number): Promise<SurahDetail> {
  // 1. Check in-memory cache
  if (memoryCache[surahNumber]) {
    return memoryCache[surahNumber];
  }

  // 2. Check localStorage cache
  if (typeof window !== 'undefined') {
    try {
      const cached = localStorage.getItem(`${QURAN_STORAGE_PREFIX}${surahNumber}`);
      if (cached) {
        const parsed: SurahDetail = JSON.parse(cached);
        memoryCache[surahNumber] = parsed;
        return parsed;
      }
    } catch {
      // Ignore cache read errors
    }
  }

  const meta = SURAH_LIST.find(s => s.number === surahNumber) || {
    number: surahNumber,
    name: `سورة رقم ${surahNumber}`,
    englishName: `Surah ${surahNumber}`,
    englishNameTranslation: '',
    numberOfAyahs: 0,
    revelationType: 'Meccan' as const,
  };

  // 3. Fetch from Quran API with timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    // Using Quran Cloud public high-availability CDN
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.data) {
        const detail: SurahDetail = {
          number: data.data.number,
          name: data.data.name,
          englishName: data.data.englishName,
          englishNameTranslation: data.data.englishNameTranslation,
          numberOfAyahs: data.data.numberOfAyahs,
          revelationType: data.data.revelationType,
          ayahs: data.data.ayahs.map((a: { number: number; text: string; numberInSurah: number; juz: number; page: number }) => ({
            number: a.number,
            text: a.text,
            numberInSurah: a.numberInSurah,
            juz: a.juz,
            page: a.page,
          })),
        };

        // Cache in memory and localStorage
        memoryCache[surahNumber] = detail;
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`${QURAN_STORAGE_PREFIX}${surahNumber}`, JSON.stringify(detail));
          } catch {
            // LocalStorage might be full
          }
        }
        return detail;
      }
    }
  } catch {
    // Network or timeout failed, fallback below
  }

  // 4. Offline Fallback for bundled surahs
  if (OFFLINE_SURAHS[surahNumber]) {
    const fallbackDetail: SurahDetail = {
      ...meta,
      ayahs: OFFLINE_SURAHS[surahNumber],
    };
    memoryCache[surahNumber] = fallbackDetail;
    return fallbackDetail;
  }

  // If no internet and no offline backup, return placeholder error info
  throw new Error('يرجى التحقق من الاتصال بالإنترنت لتحميل السورة لأول مرة، وسيتم حفظها للقراءة بدون إنترنت تلقائياً.');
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

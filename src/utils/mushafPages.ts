import { getSurahForPage, PageSurahInfo } from '../data/quranPageMap';
import { getQuranBookmark, saveQuranBookmark } from './quranApi';
import { QuranBookmark } from '../types/quran';

/**
 * Returns King Fahd Complex official high-definition Madinah Mushaf page image URL
 * Cached via high-performance CDN (1024px width)
 */
export function getPageImageUrl(pageNumber: number): string {
  const p = Math.max(1, Math.min(604, Math.round(pageNumber)));
  const pageStr = String(p).padStart(3, '0');
  return `https://files.quran.app/hafs/madani/width_1024/page${pageStr}.png`;
}

/**
 * Maps page (1-604) to its Quranic Juz (1-30) and Hizb (1-60)
 */
export function getPageJuzAndHizb(pageNumber: number): { juz: number; hizb: number; hizbQuarter: number } {
  const p = Math.max(1, Math.min(604, Math.round(pageNumber)));

  // Approximate standard 20-page per Juz distribution with exact bounds
  let juz = 1;
  if (p <= 21) juz = 1;
  else if (p <= 41) juz = 2;
  else if (p <= 61) juz = 3;
  else if (p <= 81) juz = 4;
  else if (p <= 101) juz = 5;
  else if (p <= 121) juz = 6;
  else if (p <= 141) juz = 7;
  else if (p <= 161) juz = 8;
  else if (p <= 181) juz = 9;
  else if (p <= 201) juz = 10;
  else if (p <= 221) juz = 11;
  else if (p <= 241) juz = 12;
  else if (p <= 261) juz = 13;
  else if (p <= 281) juz = 14;
  else if (p <= 301) juz = 15;
  else if (p <= 321) juz = 16;
  else if (p <= 341) juz = 17;
  else if (p <= 361) juz = 18;
  else if (p <= 381) juz = 19;
  else if (p <= 401) juz = 20;
  else if (p <= 421) juz = 21;
  else if (p <= 441) juz = 22;
  else if (p <= 461) juz = 23;
  else if (p <= 481) juz = 24;
  else if (p <= 501) juz = 25;
  else if (p <= 521) juz = 26;
  else if (p <= 541) juz = 27;
  else if (p <= 561) juz = 28;
  else if (p <= 581) juz = 29;
  else juz = 30;

  // 2 Hizbs per Juz
  const pageInJuz = p - ((juz - 1) * 20 + (juz > 1 ? 2 : 1));
  const isSecondHizb = pageInJuz >= 10;
  const hizb = (juz - 1) * 2 + (isSecondHizb ? 2 : 1);
  const hizbQuarter = Math.max(1, Math.min(240, Math.ceil(p / 2.5)));

  return { juz, hizb, hizbQuarter };
}

/**
 * Preloads surrounding pages in browser cache for instantaneous turning
 */
export function preloadAdjacentMushafPages(currentPage: number) {
  if (typeof window === 'undefined') return;
  const targets = [currentPage - 1, currentPage + 1, currentPage + 2, currentPage - 2].filter(
    p => p >= 1 && p <= 604
  );

  targets.forEach(p => {
    const img = new Image();
    img.src = getPageImageUrl(p);
  });
}

/**
 * Checks if a specific page is saved as the current bookmark
 */
export function isPageSavedAsBookmark(page: number): boolean {
  const b = getQuranBookmark();
  if (!b) return false;
  if (b.page === page) return true;
  // If bookmark was saved with surah & ayah, check if it maps to this page
  const surahInfo = getSurahForPage(page);
  return b.surahNumber === surahInfo.surahNumber && (!b.page || b.page === page);
}

/**
 * Saves a page as the primary ribbon bookmark
 */
export function savePageBookmark(page: number): QuranBookmark {
  const surahInfo = getSurahForPage(page);
  const bookmark: QuranBookmark = {
    surahNumber: surahInfo.surahNumber,
    surahName: surahInfo.surahName,
    ayahNumber: surahInfo.ayahNumber,
    page,
    timestamp: Date.now(),
  };
  saveQuranBookmark(bookmark);
  return bookmark;
}

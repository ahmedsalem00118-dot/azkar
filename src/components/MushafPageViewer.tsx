import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  BookmarkCheck, 
  Play, 
  Pause, 
  Sliders, 
  Maximize2, 
  Minimize2, 
  Sun, 
  Moon, 
  Volume2, 
  Check, 
  Target, 
  RotateCcw,
  Sparkles,
  ArrowRight,
  BookOpen,
  ListFilter
} from 'lucide-react';
import { getSurahForPage, PageSurahInfo } from '../data/quranPageMap';
import { 
  getPageImageUrl, 
  getPageJuzAndHizb, 
  preloadAdjacentMushafPages,
  isPageSavedAsBookmark,
  savePageBookmark
} from '../utils/mushafPages';
import { markPageAsRead, getDailyWirdProgress, subscribeToDailyWird } from '../utils/dailyWird';
import { DailyWirdProgress, QuranBookmark } from '../types/quran';
import { useQuranAudio } from '../contexts/QuranAudioContext';
import { sound, triggerHaptic } from '../utils/haptics';

interface MushafPageViewerProps {
  initialPage?: number;
  onBackToIndex: () => void;
  onSwitchToTextView?: (surahNumber: number, ayahNumber?: number) => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

type MushafPaperTheme = 'natural' | 'sepia' | 'night';

export const MushafPageViewer: React.FC<MushafPageViewerProps> = ({
  initialPage = 1,
  onBackToIndex,
  onSwitchToTextView,
  soundEnabled,
  vibrationEnabled,
}) => {
  // Current page number in Madinah Mushaf (1 to 604)
  const [currentPage, setCurrentPage] = useState<number>(() => {
    return Math.max(1, Math.min(604, initialPage));
  });

  // Paper Theme
  const [paperTheme, setPaperTheme] = useState<MushafPaperTheme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('mushaf_paper_theme');
      if (saved === 'natural' || saved === 'sepia' || saved === 'night') return saved;
    }
    return 'sepia';
  });

  // Flip Animation state: 'none' | 'flipping-next' (swiping left, turning to next page) | 'flipping-prev' (swiping right, turning to prev page)
  const [flipDirection, setFlipDirection] = useState<'none' | 'next' | 'prev'>('none');
  const [displayedPage, setDisplayedPage] = useState<number>(currentPage);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);

  // Fullscreen / Distraction-free toggle
  const [showControls, setShowControls] = useState<boolean>(true);
  const [isJumpModalOpen, setIsJumpModalOpen] = useState<boolean>(false);
  const [jumpPageInput, setJumpPageInput] = useState<number>(currentPage);

  // Bookmark & Daily Wird
  const [isBookmarked, setIsBookmarked] = useState<boolean>(() => isPageSavedAsBookmark(currentPage));
  const [dailyWird, setDailyWird] = useState<DailyWirdProgress>(getDailyWirdProgress);
  const [wirdToast, setWirdToast] = useState<string | null>(null);

  // Touch & Swipe gesture handling
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);
  const [dragProgress, setDragProgress] = useState<number>(0); // -1 (dragging next) to 1 (dragging prev)

  // Quran Audio
  const { isPlaying, playAyah, playFullSurah, togglePlayPause, selectedReciter } = useQuranAudio();

  // Page info metadata
  const surahInfo: PageSurahInfo = getSurahForPage(displayedPage);
  const { juz, hizb } = getPageJuzAndHizb(displayedPage);
  const isEvenPage = displayedPage % 2 === 0;

  // Sync bookmark state whenever displayedPage changes
  useEffect(() => {
    setIsBookmarked(isPageSavedAsBookmark(displayedPage));
    preloadAdjacentMushafPages(displayedPage);
  }, [displayedPage]);

  // Sync Daily Wird
  useEffect(() => {
    const unsub = subscribeToDailyWird(updated => setDailyWird(updated));
    return unsub;
  }, []);

  // Save theme
  const handleSelectTheme = (theme: MushafPaperTheme) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    setPaperTheme(theme);
    try {
      localStorage.setItem('mushaf_paper_theme', theme);
    } catch {}
  };

  /**
   * Turn to next page (in Arabic Quran: Next is to the LEFT, incrementing page number)
   */
  const turnNextPage = useCallback(() => {
    if (isFlipping || currentPage >= 604) return;
    setIsFlipping(true);
    setFlipDirection('next');
    sound.playPageFlip(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);

    // After 3D flip animation completes, update displayed page
    setTimeout(() => {
      setDisplayedPage(nextPage);
      setFlipDirection('none');
      setIsFlipping(false);
      setDragProgress(0);
    }, 420);
  }, [currentPage, isFlipping, soundEnabled, vibrationEnabled]);

  /**
   * Turn to previous page (in Arabic Quran: Previous is to the RIGHT, decrementing page number)
   */
  const turnPrevPage = useCallback(() => {
    if (isFlipping || currentPage <= 1) return;
    setIsFlipping(true);
    setFlipDirection('prev');
    sound.playPageFlip(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    const prevPage = currentPage - 1;
    setCurrentPage(prevPage);

    setTimeout(() => {
      setDisplayedPage(prevPage);
      setFlipDirection('none');
      setIsFlipping(false);
      setDragProgress(0);
    }, 420);
  }, [currentPage, isFlipping, soundEnabled, vibrationEnabled]);

  /**
   * Jump directly to an arbitrary page
   */
  const handleJumpToPage = (target: number) => {
    const valid = Math.max(1, Math.min(604, Math.round(target)));
    if (valid === currentPage) {
      setIsJumpModalOpen(false);
      return;
    }
    sound.playPageFlip(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    setCurrentPage(valid);
    setDisplayedPage(valid);
    setIsJumpModalOpen(false);
  };

  /**
   * Toggle Bookmark ribbon on current page
   */
  const handleToggleBookmark = () => {
    sound.playComplete(soundEnabled);
    triggerHaptic('success', vibrationEnabled);
    savePageBookmark(displayedPage);
    setIsBookmarked(true);
    setWirdToast(`تم وضع فاصل القراءة عند صفحة ${displayedPage} (سورة ${surahInfo.surahName}) 🔖`);
    setTimeout(() => setWirdToast(null), 3500);
  };

  /**
   * Record current page in Daily Quran Wird
   */
  const handleRecordInWird = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    const res = markPageAsRead(displayedPage);
    setDailyWird(res.progress);
    if (res.justCompleted) {
      sound.playComplete(soundEnabled);
      triggerHaptic('success', vibrationEnabled);
      setWirdToast('مبارك! أتممت هدف الورد اليومي بحمد الله 🌟');
    } else {
      setWirdToast(`تم تسجيل صفحة ${displayedPage} في ورد اليوم (${res.progress.completedPagesCount}/${res.progress.targetPages})`);
    }
    setTimeout(() => setWirdToast(null), 3500);
  };

  /**
   * Touch & Swipe Events for physical drag feel
   */
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isFlipping) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null || isFlipping) return;
    const deltaX = e.touches[0].clientX - touchStartX.current;
    const deltaY = e.touches[0].clientY - touchStartY.current;

    // If gesture is predominantly horizontal
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
      touchDeltaX.current = deltaX;
      // Normalized drag progress: -1 to 1
      const progress = Math.max(-1, Math.min(1, deltaX / 240));
      setDragProgress(progress);
    }
  };

  const handleTouchEnd = () => {
    if (isFlipping || touchStartX.current === null) return;
    const deltaX = touchDeltaX.current;
    touchStartX.current = null;
    touchStartY.current = null;

    // Threshold for turning page: 50px swipe
    if (deltaX < -50 && currentPage < 604) {
      // Swiped Left -> Turn forward to NEXT page
      turnNextPage();
    } else if (deltaX > 50 && currentPage > 1) {
      // Swiped Right -> Turn backward to PREVIOUS page
      turnPrevPage();
    } else {
      // Cancelled swipe, snap back smoothly
      setDragProgress(0);
    }
  };

  // Keyboard navigation (Left = Next, Right = Prev)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        turnNextPage();
      } else if (e.key === 'ArrowRight') {
        turnPrevPage();
      } else if (e.key === 'Escape') {
        setIsJumpModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [turnNextPage, turnPrevPage]);

  // Paper styling colors based on theme
  const themeStyles = {
    natural: {
      bg: 'bg-[#faf8f2] dark:bg-[#1f1e1b]',
      paper: 'bg-[#fffdf9] text-neutral-900 border-[#e8dfc8]',
      pageFilter: 'none',
      spineGutter: isEvenPage 
        ? 'linear-gradient(to left, rgba(0,0,0,0.06), transparent)' 
        : 'linear-gradient(to right, rgba(0,0,0,0.06), transparent)',
    },
    sepia: {
      bg: 'bg-[#f4efe1] dark:bg-[#1c1a16]',
      paper: 'bg-[#fbf7eb] text-neutral-900 border-[#d9cca8]',
      pageFilter: 'sepia(0.08) contrast(1.02)',
      spineGutter: isEvenPage 
        ? 'linear-gradient(to left, rgba(120,80,20,0.08), transparent)' 
        : 'linear-gradient(to right, rgba(120,80,20,0.08), transparent)',
    },
    night: {
      bg: 'bg-[#121212]',
      paper: 'bg-[#1a1a1a] text-neutral-100 border-[#333333]',
      pageFilter: 'invert(0.92) hue-rotate(180deg) brightness(0.95) contrast(1.15)',
      spineGutter: isEvenPage 
        ? 'linear-gradient(to left, rgba(255,255,255,0.03), transparent)' 
        : 'linear-gradient(to right, rgba(255,255,255,0.03), transparent)',
    },
  }[paperTheme];

  const currentImageUrl = getPageImageUrl(displayedPage);
  const nextImageUrl = getPageImageUrl(Math.min(604, displayedPage + 1));
  const prevImageUrl = getPageImageUrl(Math.max(1, displayedPage - 1));

  const isCurrentPageReadInWird = dailyWird.pagesReadToday.includes(displayedPage);

  return (
    <div 
      className={`fixed inset-0 z-40 flex flex-col ${themeStyles.bg} transition-colors duration-300 select-none overflow-hidden`}
      dir="rtl"
    >
      {/* 1. TOP HEADER APP BAR (Collapsible on page tap) */}
      <div 
        className={`transition-all duration-300 z-30 ${
          showControls ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-12 pointer-events-none'
        } bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 px-3 sm:px-4 py-2.5 flex items-center justify-between shadow-xs`}
      >
        {/* Right: Back button & Surah / Page Info */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              onBackToIndex();
            }}
            className="p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition flex items-center gap-1 text-xs font-bold"
            title="العودة للفهرس"
          >
            <ArrowRight className="w-4 h-4" />
            <span className="hidden sm:inline">الفهرس</span>
          </button>

          <div className="border-r border-neutral-200 dark:border-neutral-700 pr-2 mr-1">
            <h2 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white font-amiri leading-tight">
              {surahInfo.surahName}
            </h2>
            <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block font-cairo">
              الجزء {juz} • الحزب {hizb}
            </span>
          </div>
        </div>

        {/* Center: Bookmark indicator & Quick Surah switch */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleToggleBookmark}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              isBookmarked
                ? 'bg-amber-500 text-neutral-950 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
            title={isBookmarked ? 'هذه الصفحة محفوظة كفاصل قراءة' : 'حفظ فاصل قراءة على هذه الصفحة'}
          >
            {isBookmarked ? (
              <>
                <BookmarkCheck className="w-4 h-4 fill-current text-neutral-950" />
                <span className="hidden sm:inline">فاصل محفوظ</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span className="hidden sm:inline">وضع فاصل</span>
              </>
            )}
          </button>

          {onSwitchToTextView && (
            <button
              onClick={() => {
                sound.playTap(soundEnabled);
                onSwitchToTextView(surahInfo.surahNumber, surahInfo.ayahNumber);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-bold hover:border-emerald-500 transition flex items-center gap-1 border border-neutral-200 dark:border-neutral-700"
              title="التبديل إلى وضع القراءة النصية المكبرة"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">قراءة نصية</span>
            </button>
          )}
        </div>

        {/* Left: Theme Switcher & Page Jump */}
        <div className="flex items-center gap-1">
          {/* Theme switcher */}
          <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 p-0.5 rounded-xl border border-neutral-200/80 dark:border-neutral-700 text-xs">
            <button
              onClick={() => handleSelectTheme('sepia')}
              className={`px-2 py-1 rounded-lg transition text-[11px] font-bold ${
                paperTheme === 'sepia' ? 'bg-amber-100 text-amber-900 shadow-2xs font-extrabold' : 'text-neutral-500'
              }`}
              title="ورق كلاسيكي معتق"
            >
              معتق
            </button>
            <button
              onClick={() => handleSelectTheme('natural')}
              className={`px-2 py-1 rounded-lg transition text-[11px] font-bold ${
                paperTheme === 'natural' ? 'bg-white text-neutral-900 shadow-2xs font-extrabold' : 'text-neutral-500'
              }`}
              title="ورق طبيعي أبيض"
            >
              طبيعي
            </button>
            <button
              onClick={() => handleSelectTheme('night')}
              className={`px-2 py-1 rounded-lg transition text-[11px] font-bold ${
                paperTheme === 'night' ? 'bg-neutral-900 text-neutral-100 shadow-2xs font-extrabold' : 'text-neutral-500'
              }`}
              title="قراءة ليلية"
            >
              ليلي
            </button>
          </div>

          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              setShowControls(!showControls);
            }}
            className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition"
            title={showControls ? 'إخفاء الأشرطة للقراءة الخالصة' : 'إظهار الأشرطة'}
          >
            {showControls ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Toast Notification Banner (for Bookmark & Daily Wird) */}
      {wirdToast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl bg-amber-400 text-neutral-950 text-xs font-bold shadow-lg animate-in fade-in slide-in-from-top duration-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-950 shrink-0" />
          <span>{wirdToast}</span>
        </div>
      )}

      {/* 2. MAIN 3D REALISTIC PHYSICAL MUSHAF STAGE */}
      <div 
        className="flex-1 relative flex items-center justify-center p-2 sm:p-4 overflow-hidden"
        style={{ perspective: '1800px' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => setShowControls(prev => !prev)}
      >
        {/* Subtle physical book desk shadow underneath */}
        <div className="absolute w-[92%] max-w-lg h-[92%] max-h-[820px] rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] pointer-events-none" />

        {/* REALISTIC 3D PHYSICAL PAGE CONTAINER */}
        <div 
          className={`relative w-full max-w-md sm:max-w-lg h-full max-h-[820px] rounded-2xl sm:rounded-3xl border-2 transition-transform duration-200 shadow-xl overflow-hidden flex flex-col ${themeStyles.paper}`}
          style={{
            transformStyle: 'preserve-3d',
            transform: dragProgress !== 0 ? `rotateY(${dragProgress * 25}deg)` : undefined,
          }}
        >
          {/* Authentic Silk Ribbon Bookmark hanging from top of page */}
          {isBookmarked && (
            <div className="absolute top-0 right-8 z-30 flex flex-col items-center pointer-events-none animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="w-6 h-16 bg-gradient-to-b from-rose-700 via-rose-600 to-amber-500 shadow-md rounded-b-md flex items-end justify-center pb-1">
                <span className="text-[9px] text-white font-bold drop-shadow-xs">فاصل</span>
              </div>
              <div className="w-0 h-0 border-x-[12px] border-x-transparent border-t-[8px] border-t-amber-500" />
            </div>
          )}

          {/* Spine Binding Gutter Shadow (كعب المصحف الواقعي) */}
          <div 
            className="absolute inset-y-0 w-12 pointer-events-none z-20"
            style={{
              [isEvenPage ? 'right' : 'left']: 0,
              background: themeStyles.spineGutter,
            }}
          />

          {/* Book Edge Gilding gleam (تذهيب حافة الصفحة) */}
          <div 
            className="absolute inset-y-0 w-1 pointer-events-none z-20"
            style={{
              [isEvenPage ? 'left' : 'right']: 0,
              background: 'linear-gradient(to bottom, #d4af37, #f3e5ab, #aa7c11, #d4af37)',
            }}
          />

          {/* PHYSICAL MADINAH MUSHAF PAGE IMAGE */}
          <div className="relative flex-1 w-full h-full flex items-center justify-center p-1 sm:p-2 overflow-hidden bg-transparent">
            
            {/* 3D FLIPPING LEAF (The Realistic Page Curl / Turn Effect) */}
            {isFlipping && (
              <div 
                className="absolute inset-0 z-30 overflow-hidden rounded-2xl shadow-2xl pointer-events-none"
                style={{
                  transformOrigin: flipDirection === 'next' ? '0% 50%' : '100% 50%',
                  animation: flipDirection === 'next' 
                    ? 'mushafPageFlipNext 420ms cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards'
                    : 'mushafPageFlipPrev 420ms cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Image of the turning leaf */}
                <img
                  src={flipDirection === 'next' ? currentImageUrl : prevImageUrl}
                  alt={`صفحة ${displayedPage}`}
                  className="w-full h-full object-contain pointer-events-none select-none"
                  style={{ filter: themeStyles.pageFilter }}
                />

                {/* Dynamic Page Fold Shadow Layer */}
                <div 
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: flipDirection === 'next'
                      ? 'linear-gradient(to right, rgba(0,0,0,0.35) 0%, rgba(255,255,255,0.2) 20%, transparent 60%)'
                      : 'linear-gradient(to left, rgba(0,0,0,0.35) 0%, rgba(255,255,255,0.2) 20%, transparent 60%)',
                  }}
                />
              </div>
            )}

            {/* Static Underlying Page Image */}
            <img
              src={currentImageUrl}
              alt={`مصحف المدينة المنورة - صفحة ${displayedPage}`}
              className="w-full h-full object-contain pointer-events-none select-none transition-transform duration-300"
              style={{ filter: themeStyles.pageFilter }}
              loading="eager"
            />

            {/* Left Tap Zone (Turn forward to next page) */}
            <div 
              onClick={(e) => {
                e.stopPropagation();
                turnNextPage();
              }}
              className="absolute inset-y-0 left-0 w-1/4 cursor-pointer z-10 hover:bg-black/[0.02] active:bg-black/[0.04] transition"
              title="انقر لقلب الصفحة التالية (يسار)"
            />

            {/* Right Tap Zone (Turn backward to previous page) */}
            <div 
              onClick={(e) => {
                e.stopPropagation();
                turnPrevPage();
              }}
              className="absolute inset-y-0 right-0 w-1/4 cursor-pointer z-10 hover:bg-black/[0.02] active:bg-black/[0.04] transition"
              title="انقر لقلب الصفحة السابقة (يمين)"
            />

          </div>

          {/* Authentic Page Footer (رقم الصفحة وموضع الحزب) */}
          <div className="px-4 py-1.5 border-t border-neutral-200/50 dark:border-neutral-800/50 flex items-center justify-between text-[11px] font-bold text-neutral-500 dark:text-neutral-400 font-cairo bg-black/[0.015]">
            <span>الجزء {juz}</span>
            <div className="flex items-center gap-1 font-bold text-neutral-700 dark:text-neutral-200">
              <span className="font-mono text-xs">{displayedPage}</span>
            </div>
            <span>الحزب {hizb}</span>
          </div>

        </div>

        {/* Floating Side Arrow Buttons for Desktop & Tablet ease */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            turnNextPage();
          }}
          disabled={currentPage >= 604}
          className={`absolute left-2 sm:left-4 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 dark:bg-neutral-800/90 text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 shadow-md flex items-center justify-center transition active:scale-95 disabled:opacity-20 hover:border-emerald-500 ${
            showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          title="الصفحة التالية (يسار)"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            turnPrevPage();
          }}
          disabled={currentPage <= 1}
          className={`absolute right-2 sm:right-4 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 dark:bg-neutral-800/90 text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 shadow-md flex items-center justify-center transition active:scale-95 disabled:opacity-20 hover:border-emerald-500 ${
            showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          title="الصفحة السابقة (يمين)"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

      </div>

      {/* 3. BOTTOM CONTROL BAR (Collapsible on page tap) */}
      <div 
        className={`transition-all duration-300 z-30 ${
          showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16 pointer-events-none'
        } bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-t border-neutral-200/80 dark:border-neutral-800 px-3 sm:px-4 py-2.5 shadow-lg flex flex-col gap-2 max-w-xl mx-auto w-full`}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Previous Page Button (يمين) */}
          <button
            onClick={turnPrevPage}
            disabled={currentPage <= 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-bold hover:bg-neutral-200 disabled:opacity-30 active:scale-95 transition"
          >
            <ChevronRight className="w-4 h-4" />
            <span>السابقة</span>
          </button>

          {/* Interactive Page Selector & Jump Button */}
          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              setJumpPageInput(displayedPage);
              setIsJumpModalOpen(true);
            }}
            className="px-4 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700 text-xs font-bold text-neutral-900 dark:text-white hover:border-emerald-500 transition shadow-2xs flex items-center gap-1.5"
            title="انقر للانتقال السريع لرقم صفحة"
          >
            <span>صفحة {displayedPage}</span>
            <span className="text-[10px] text-neutral-400">من 604</span>
          </button>

          {/* Quick Record in Daily Wird */}
          <button
            onClick={handleRecordInWird}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 active:scale-95 border ${
              isCurrentPageReadInWird
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20'
            }`}
            title="تسجيل قراءة هذه الصفحة في الورد اليومي"
          >
            {isCurrentPageReadInWird ? <Check className="w-3.5 h-3.5" /> : <Target className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isCurrentPageReadInWird ? 'مسجلة بالورد' : 'تسجيل بالورد'}</span>
          </button>

          {/* Next Page Button (يسار) */}
          <button
            onClick={turnNextPage}
            disabled={currentPage >= 604}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-30 active:scale-95 transition shadow-xs shadow-emerald-600/20"
          >
            <span>التالية</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Page progress scrub slider */}
        <div className="flex items-center gap-2 px-1">
          <span className="text-[10px] text-neutral-400 font-mono">1</span>
          <input
            type="range"
            min={1}
            max={604}
            value={currentPage}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentPage(val);
              setDisplayedPage(val);
            }}
            className="flex-1 accent-emerald-600 h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-lg cursor-pointer"
          />
          <span className="text-[10px] text-neutral-400 font-mono">604</span>
        </div>
      </div>

      {/* 4. JUMP TO PAGE MODAL DIALOG */}
      {isJumpModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsJumpModalOpen(false)}
        >
          <div 
            className="w-full max-w-sm bg-white dark:bg-neutral-900 rounded-3xl p-5 shadow-2xl border border-neutral-200 dark:border-neutral-800 space-y-4 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>الانتقال السريع لصفحة في المصحف</span>
              </h3>
              <span className="text-xs text-neutral-400 font-mono">1 - 604</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 block">
                أدخل رقم الصفحة:
              </label>
              <input
                type="number"
                min={1}
                max={604}
                value={jumpPageInput}
                onChange={(e) => setJumpPageInput(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-2xl border border-neutral-200 dark:border-neutral-700 text-center font-bold text-xl font-mono text-emerald-600 dark:text-emerald-400 bg-neutral-50 dark:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                autoFocus
              />

              <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-300">
                <span className="font-bold font-amiri text-sm block text-emerald-700 dark:text-emerald-400">
                  {getSurahForPage(jumpPageInput).surahName}
                </span>
                <span className="text-[11px] text-neutral-400 block mt-0.5">
                  الجزء {getPageJuzAndHizb(jumpPageInput).juz} • الحزب {getPageJuzAndHizb(jumpPageInput).hizb}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsJumpModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                إلغاء
              </button>

              <button
                type="button"
                onClick={() => handleJumpToPage(jumpPageInput)}
                className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 active:scale-95"
              >
                انتقال للصفحة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. CSS 3D PAGE TURN KEYFRAMES INJECTED IN HEAD */}
      <style>{`
        @keyframes mushafPageFlipNext {
          0% {
            transform: rotateY(0deg);
            opacity: 1;
            filter: brightness(1);
          }
          50% {
            filter: brightness(0.85);
          }
          100% {
            transform: rotateY(-180deg);
            opacity: 0;
            filter: brightness(0.6);
          }
        }

        @keyframes mushafPageFlipPrev {
          0% {
            transform: rotateY(-180deg);
            opacity: 0;
            filter: brightness(0.6);
          }
          50% {
            filter: brightness(0.85);
          }
          100% {
            transform: rotateY(0deg);
            opacity: 1;
            filter: brightness(1);
          }
        }
      `}</style>

    </div>
  );
};

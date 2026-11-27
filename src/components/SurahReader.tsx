import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  ArrowRight, 
  Bookmark, 
  BookmarkCheck, 
  Play, 
  Pause, 
  Share2, 
  Copy, 
  Check, 
  ZoomIn, 
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  LayoutList,
  AlignJustify,
  Volume2,
  Users,
  Target,
  CheckCircle2,
  Flame,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SurahDetail, AyahItem, QuranBookmark, QuranReciter, DailyWirdProgress } from '../types/quran';
import { fetchSurah, saveQuranBookmark, getQuranBookmark } from '../utils/quranApi';
import { 
  getDailyWirdProgress, 
  subscribeToDailyWird, 
  markPageAsRead, 
  unmarkPageAsRead 
} from '../utils/dailyWird';
import { useQuranAudio } from '../contexts/QuranAudioContext';
import { ReciterSelectorModal } from './ReciterSelectorModal';
import { sound, triggerHaptic } from '../utils/haptics';

/**
 * Strips duplicate leading Basmalah from Ayah 1 of any Surah (except Surah Al-Fatihah 1).
 * Leaves the standalone decorative Basmalah header at the top without duplicate text in the first Ayah.
 */
function cleanAyahText(rawText: string, surahNum: number, ayahNum: number): string {
  if (surahNum === 1 || ayahNum !== 1) return rawText;

  // 1. Remove Uthmani or regular Basmalah with optional diacritics and Alef wasla (ٱ U+0671)
  const basmalahRegex = /^(?:ب[\u064B-\u065F]*س[\u064B-\u065F]*م[\u064B-\u065F]*\s+[ٱاأ][\u064B-\u065F]*ل[\u064B-\u065F]*ل[\u064B-\u065F]*ه[\u064B-\u065F]*\s+[ٱاأ][\u064B-\u065F]*ل[\u064B-\u065F]*ر[\u064B-\u065F]*ح[\u064B-\u065F]*م[\u064B-\u065F\u0670]*ن[\u064B-\u065F]*\s+[ٱاأ][\u064B-\u065F]*ل[\u064B-\u065F]*ر[\u064B-\u065F]*ح[\u064B-\u065F]*ي[\u064B-\u065F]*م[\u064B-\u065F]*\s*)/u;
  const stripped = rawText.replace(basmalahRegex, '').trim();
  if (stripped.length > 0 && stripped !== rawText) return stripped;

  // 2. Extra safety fallback for any Unicode combination where Basmalah ends with 'الرحيم' within first 60 chars
  const match = rawText.match(/^(?:.*?)(?:ٱلرَّحِيمِ|الرَّحِيمِ|الرَّحِيمِ|الرحيم)[\u064B-\u065F]*\s*/u);
  if (match && match[0].length < 60) {
    const remainder = rawText.slice(match[0].length).trim();
    if (remainder.length > 0) return remainder;
  }

  return rawText;
}

interface SurahReaderProps {
  surahNumber: number;
  initialAyahNumber?: number;
  onBack: () => void;
  onNavigateSurah: (nextSurahNumber: number) => void;
  onOpenMushafPage?: (pageNumber: number) => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const SurahReader: React.FC<SurahReaderProps> = ({
  surahNumber,
  initialAyahNumber,
  onBack,
  onNavigateSurah,
  onOpenMushafPage,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [surahData, setSurahData] = useState<SurahDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fontSizeOffset, setFontSizeOffset] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const saved = localStorage.getItem('quran_font_size_offset');
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= -2 && parsed <= 4) return parsed;
    }
    return 0;
  });
  const [viewMode, setViewMode] = useState<'continuous' | 'cards'>('continuous');
  const [currentBookmark, setCurrentBookmark] = useState<QuranBookmark | null>(getQuranBookmark);
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const [isReciterModalOpen, setIsReciterModalOpen] = useState(false);
  const [dailyWird, setDailyWird] = useState<DailyWirdProgress>(getDailyWirdProgress);
  const [wirdToast, setWirdToast] = useState<string | null>(null);

  useEffect(() => {
    setDailyWird(getDailyWirdProgress());
    const unsub = subscribeToDailyWird(updated => {
      setDailyWird(updated);
    });
    return unsub;
  }, []);

  // Consume Global Audio Context (persistent across all tabs and screens)
  const {
    isPlaying,
    currentSurahNumber: audioSurahNum,
    currentAyahNumber: activeAyah,
    isPlayingFullSurah,
    selectedReciter,
    setReciter,
    playAyah,
    playFullSurah,
    togglePlayPause,
    stopAudio,
  } = useQuranAudio();

  const ayahRefs = useRef<Record<number, HTMLElement | null>>({});

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setErrorMsg(null);

    fetchSurah(surahNumber)
      .then(data => {
        if (isMounted) {
          setSurahData(data);
          setLoading(false);

          if (initialAyahNumber) {
            setTimeout(() => {
              const el = ayahRefs.current[initialAyahNumber];
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 300);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      })
      .catch((err: Error) => {
        if (isMounted) {
          setErrorMsg(err.message || 'تعذر تحميل السورة');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
      // Notice: we do NOT call stopAudio() here!
      // Audio persists continuously even when navigating or switching tabs!
    };
  }, [surahNumber, initialAyahNumber]);

  // When audio actively changes to an ayah in this surah, smooth scroll to it
  useEffect(() => {
    if (audioSurahNum === surahNumber && activeAyah !== null && activeAyah > 0) {
      const el = ayahRefs.current[activeAyah];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [audioSurahNum, activeAyah, surahNumber]);

  const isBasmalaNeeded = surahNumber !== 1 && surahNumber !== 9;

  /**
   * Immediate play on click for any Ayah or Basmalah (0)
   */
  const handleAyahClick = (ayahNum: number) => {
    if (!surahData) return;
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    if (audioSurahNum === surahNumber && activeAyah === ayahNum) {
      togglePlayPause();
    } else {
      playAyah(surahNumber, surahData.name, ayahNum, surahData.numberOfAyahs, false);
    }
  };

  /**
   * Toggle Entire Surah Playback - starts with Basmalah for surahs other than 1 and 9
   */
  const handleToggleFullSurah = () => {
    if (!surahData) return;
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);

    if (audioSurahNum === surahNumber && isPlayingFullSurah) {
      togglePlayPause();
    } else {
      playFullSurah(surahNumber, surahData.name, surahData.numberOfAyahs);
    }
  };

  const handleBookmark = (ayahNum: number) => {
    if (!surahData) return;
    sound.playComplete(soundEnabled);
    triggerHaptic('success', vibrationEnabled);

    const b: QuranBookmark = {
      surahNumber: surahData.number,
      surahName: surahData.name,
      ayahNumber: ayahNum,
      timestamp: Date.now(),
    };
    saveQuranBookmark(b);
    setCurrentBookmark(b);
  };

  const handleCopyAyah = (ayah: AyahItem) => {
    sound.playTap(soundEnabled);
    const cleaned = cleanAyahText(ayah.text, surahNumber, ayah.numberInSurah);
    const text = `﴿${cleaned}﴾ [${surahData?.name} - آية ${ayah.numberInSurah}]`;
    navigator.clipboard.writeText(text);
    setCopiedAyah(ayah.numberInSurah);
    setTimeout(() => setCopiedAyah(null), 2000);
  };

  const handleShareAyah = async (ayah: AyahItem) => {
    sound.playTap(soundEnabled);
    const cleaned = cleanAyahText(ayah.text, surahNumber, ayah.numberInSurah);
    const text = `﴿${cleaned}﴾\n[${surahData?.name} - آية ${ayah.numberInSurah}]\nبصوت ${selectedReciter.name}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // Ignore
      }
    }
    navigator.clipboard.writeText(text);
    setCopiedAyah(ayah.numberInSurah);
    setTimeout(() => setCopiedAyah(null), 2000);
  };

  const handleTogglePageRead = (pageNum: number) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    if (dailyWird.pagesReadToday.includes(pageNum)) {
      const updated = unmarkPageAsRead(pageNum);
      setDailyWird(updated);
      setWirdToast(`تم إلغاء تسجيل ص ${pageNum} من ورد اليوم`);
      setTimeout(() => setWirdToast(null), 3000);
    } else {
      const result = markPageAsRead(pageNum);
      setDailyWird(result.progress);
      if (result.justCompleted) {
        try {
          confetti({
            particleCount: 70,
            spread: 80,
            origin: { y: 0.65 },
            colors: ['#10b981', '#f59e0b', '#059669', '#fbbf24', '#ffffff'],
          });
        } catch {
          // fallback
        }
        sound.playComplete(soundEnabled);
        triggerHaptic('success', vibrationEnabled);
        setWirdToast('مبارك! أتممت هدف الورد اليومي بنجاح 🌟 تقبل الله طاعتكم');
        setTimeout(() => setWirdToast(null), 6000);
      } else {
        setWirdToast(`تم تسجيل صفحة ${pageNum} في ورد اليوم (${result.progress.completedPagesCount}/${result.progress.targetPages})`);
        setTimeout(() => setWirdToast(null), 3500);
      }
    }
  };

  const surahPages = useMemo(() => {
    if (!surahData?.ayahs?.length) return [];
    const pages = new Set<number>();
    surahData.ayahs.forEach(a => pages.add(a.page));
    return Array.from(pages).sort((a, b) => a - b);
  }, [surahData]);

  // 7 distinct font scaling levels with proportional line heights
  const FONT_SCALES = [
    { level: -2, pct: '75%',  contClass: 'text-xl sm:text-2xl leading-[2.2]', cardClass: 'text-lg sm:text-xl leading-relaxed' },
    { level: -1, pct: '85%',  contClass: 'text-2xl sm:text-3xl leading-[2.3]', cardClass: 'text-xl sm:text-2xl leading-relaxed' },
    { level: 0,  pct: '100%', contClass: 'text-3xl sm:text-4xl leading-[2.4]', cardClass: 'text-2xl sm:text-3xl leading-loose' },
    { level: 1,  pct: '120%', contClass: 'text-4xl sm:text-5xl leading-[2.5]', cardClass: 'text-3xl sm:text-4xl leading-loose' },
    { level: 2,  pct: '140%', contClass: 'text-5xl sm:text-6xl leading-[2.6]', cardClass: 'text-4xl sm:text-5xl leading-loose' },
    { level: 3,  pct: '165%', contClass: 'text-6xl sm:text-7xl leading-[2.7]', cardClass: 'text-5xl sm:text-6xl leading-loose' },
    { level: 4,  pct: '190%', contClass: 'text-7xl sm:text-8xl leading-[2.8]', cardClass: 'text-6xl sm:text-7xl leading-loose' },
  ];

  const currentScale = FONT_SCALES.find(s => s.level === fontSizeOffset) || FONT_SCALES[2];
  const continuousFontSize = currentScale.contClass;

  const isSurahPlayingNow = audioSurahNum === surahNumber && isPlaying;

  return (
    <div className="flex-1 flex flex-col w-full bg-[#fdfbf7] dark:bg-neutral-950 pb-36 text-right transition-colors" dir="rtl">
      
      {/* Top iOS Navigation Bar */}
      <div className="sticky top-0 z-30 bg-[#fdfbf7]/95 dark:bg-neutral-950/95 backdrop-blur-xl border-b border-amber-200/50 dark:border-neutral-800 px-3.5 pt-3 pb-2.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              onBack();
            }}
            className="flex items-center gap-1 p-1.5 -mr-1 rounded-xl text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-neutral-800 active:scale-95 transition"
            title="رجوع لفهرس السور"
          >
            <ArrowRight className="w-5 h-5" />
            <span className="text-xs font-bold">الفهرس</span>
          </button>

          {surahData && (
            <div>
              <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
                {surahData.name}
              </h2>
              <span className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                {surahData.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • {surahData.numberOfAyahs} آيات
              </span>
            </div>
          )}
        </div>

        {/* Reciter Selector + View Mode + Font Resize */}
        <div className="flex items-center gap-1.5">
          {/* Prominent Quick Reciter Pill */}
          <button
            onClick={() => setIsReciterModalOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25 text-xs font-bold hover:bg-emerald-500/20 transition active:scale-95"
            title="تغيير القارئ والشيخ"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
            <span className="max-w-[70px] sm:max-w-[110px] truncate">{selectedReciter.avatarText}</span>
          </button>

          {/* Physical Mushaf Pages Mode Button */}
          {onOpenMushafPage && (
            <button
              onClick={() => {
                sound.playPageFlip(soundEnabled);
                triggerHaptic('light', vibrationEnabled);
                const startPage = surahData?.ayahs[0]?.page || 1;
                onOpenMushafPage(startPage);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/30 text-xs font-bold hover:bg-amber-500/25 transition active:scale-95"
              title="تصفح صفحات المصحف الورقي بالتقليب ثلاثي الأبعاد"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span className="hidden sm:inline">المصحف الورقي</span>
            </button>
          )}

          {/* Mode Switcher */}
          <div className="flex bg-neutral-200/70 dark:bg-neutral-800 p-0.5 rounded-xl text-xs font-bold">
            <button
              onClick={() => {
                sound.playTap(soundEnabled);
                setViewMode('continuous');
              }}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'continuous'
                  ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
              title="عرض السورة متصلة"
            >
              <AlignJustify className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                sound.playTap(soundEnabled);
                setViewMode('cards');
              }}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
              title="عرض مجزأ بالآيات"
            >
              <LayoutList className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Font zoom controller with explicit percentage and instant scaling */}
          <div className="flex items-center bg-amber-100/70 dark:bg-neutral-800 p-0.5 rounded-xl border border-amber-300/40 dark:border-neutral-700/60 shadow-2xs">
            <button
              onClick={() => {
                sound.playTap(soundEnabled);
                setFontSizeOffset(prev => {
                  const next = Math.max(-2, prev - 1);
                  try { localStorage.setItem('quran_font_size_offset', String(next)); } catch {}
                  return next;
                });
              }}
              disabled={fontSizeOffset <= -2}
              className="p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-700 disabled:opacity-25 active:scale-90 transition"
              title="تصغير خط المصحف"
              aria-label="تصغير خط المصحف"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <span className="text-[10px] font-bold px-1.5 min-w-[34px] text-center text-amber-900 dark:text-amber-200 select-none">
              {currentScale.pct}
            </span>

            <button
              onClick={() => {
                sound.playTap(soundEnabled);
                setFontSizeOffset(prev => {
                  const next = Math.min(4, prev + 1);
                  try { localStorage.setItem('quran_font_size_offset', String(next)); } catch {}
                  return next;
                });
              }}
              disabled={fontSizeOffset >= 4}
              className="p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-700 disabled:opacity-25 active:scale-90 transition"
              title="تكبير خط المصحف"
              aria-label="تكبير خط المصحف"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl w-full mx-auto p-4 sm:p-6 space-y-5">
        
        {loading && (
          <div className="py-24 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin" />
            <span className="text-xs font-semibold text-neutral-500">جاري فتح المصحف الشريف...</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-6 rounded-3xl bg-amber-50 dark:bg-neutral-900 border border-amber-200 dark:border-neutral-800 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-amber-600 mx-auto" />
            <h3 className="font-bold text-neutral-800 dark:text-neutral-200">تنبيه القراءة</h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 max-w-sm mx-auto leading-relaxed">
              {errorMsg}
            </p>
            <button
              onClick={() => onNavigateSurah(surahNumber)}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {surahData && !loading && (
          <>
            {/* Islamic Surah Header Frame with Controls */}
            <div className="relative rounded-3xl p-5 sm:p-6 bg-gradient-to-b from-amber-500/10 via-emerald-500/5 to-transparent border border-amber-500/30 text-center shadow-xs overflow-hidden">
              <div className="relative z-10 space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-500/20">
                  الجزء {surahData.ayahs[0]?.juz || 1} • الحزب {Math.ceil((surahData.ayahs[0]?.juz || 1) * 2)}
                </span>
                
                <h1 className="text-3xl sm:text-4xl font-amiri font-bold text-neutral-900 dark:text-white pt-1">
                  {surahData.name}
                </h1>

                <div className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">
                  {surahData.revelationType === 'Meccan' ? 'مكية نزلت بمكة المكرمة' : 'مدنية نزلت بالمدينة المنورة'} • عدد آياتها {surahData.numberOfAyahs}
                </div>

                {/* Quick Listen to Entire Surah Action */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={handleToggleFullSurah}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 active:scale-95 transition"
                  >
                    {isSurahPlayingNow && isPlayingFullSurah ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>إيقاف تلاوة السورة مؤقتاً</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        <span>تشغيل السورة كاملة ({selectedReciter.avatarText})</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setIsReciterModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-semibold hover:border-emerald-500 transition"
                  >
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    <span>القارئ: {selectedReciter.name}</span>
                  </button>
                </div>

                {isBasmalaNeeded && (
                  <div className="pt-4 pb-1 flex justify-center">
                    <button
                      onClick={() => handleAyahClick(0)}
                      className={`px-4 py-2.5 rounded-2xl cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 border select-none ${
                        audioSurahNum === surahNumber && activeAyah === 0 && isPlaying
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-md ring-2 ring-emerald-400/50 scale-[1.02]'
                          : audioSurahNum === surahNumber && activeAyah === 0
                          ? 'bg-emerald-500/20 text-emerald-950 dark:text-emerald-200 border-emerald-500/40 ring-1 ring-emerald-500/30'
                          : 'bg-emerald-500/10 text-emerald-900 dark:text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20 hover:border-emerald-500/40'
                      }`}
                      title={`انقر للاستماع إلى تلاوة البسملة بصوت ${selectedReciter.avatarText}`}
                    >
                      <Volume2 className={`w-4 h-4 shrink-0 ${audioSurahNum === surahNumber && activeAyah === 0 && isPlaying ? 'animate-bounce text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
                      <span className="font-quran text-2xl sm:text-3xl tracking-wider">
                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                      </span>
                      {audioSurahNum === surahNumber && activeAyah === 0 && isPlaying && (
                        <span className="text-[10px] bg-white text-emerald-700 px-1.5 py-0.5 rounded-md font-bold">
                          تلاوة البسملة
                        </span>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Daily Wird Companion Bar in Reader */}
            <div className="rounded-3xl p-4 sm:p-5 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                    dailyWird.isCompletedToday
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                  }`}>
                    {dailyWird.isCompletedToday ? <CheckCircle2 className="w-4 h-4" /> : <Target className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-neutral-900 dark:text-white">
                        الورد القرآني اليومي
                      </span>
                      {dailyWird.streak > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full">
                          <Flame className="w-3 h-3 fill-current text-amber-500" />
                          {dailyWird.streak} {dailyWird.streak === 1 ? 'يوم' : 'أيام'}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 block mt-0.5">
                      {dailyWird.completedPagesCount} من {dailyWird.targetPages} صفحات قُرئت اليوم ({Math.min(100, Math.round((dailyWird.completedPagesCount / dailyWird.targetPages) * 100))}%)
                    </span>
                  </div>
                </div>

                {/* Quick Surah Page Loggers */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-bold text-neutral-400 ml-1">صفحات هذه السورة:</span>
                  {surahPages.map(page => {
                    const isRead = dailyWird.pagesReadToday.includes(page);
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handleTogglePageRead(page)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                          isRead
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-emerald-500 border border-transparent'
                        }`}
                        title={isRead ? `تم تسجيل صفحة ${page} في ورد اليوم (انقر للإلغاء)` : `تسجيل قراءة صفحة ${page} في ورد اليوم`}
                      >
                        {isRead ? <Check className="w-3 h-3 stroke-[3]" /> : <span>+</span>}
                        <span>ص {page}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visual Progress Bar Track */}
              <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    dailyWird.isCompletedToday
                      ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-300'
                      : 'bg-emerald-600'
                  }`}
                  style={{ width: `${Math.min(100, Math.round((dailyWird.completedPagesCount / dailyWird.targetPages) * 100))}%` }}
                />
              </div>

              {/* Feedback toast banner if triggered */}
              {wirdToast && (
                <div className="p-2.5 rounded-xl bg-amber-400 text-neutral-950 text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top duration-300">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{wirdToast}</span>
                </div>
              )}
            </div>

            {/* OPTION 1: Continuous Surah Page (الخيار الأول: السورة كاملة متصلة مع تشغيل الآية بمجرد الضغط) */}
            {viewMode === 'continuous' && (
              <div className="relative rounded-3xl p-5 sm:p-8 bg-white dark:bg-neutral-900 border border-amber-500/30 dark:border-neutral-800 shadow-sm">
                
                {/* Visual Quran Page Frame */}
                <div className="border border-dashed border-amber-600/30 dark:border-neutral-700 p-4 sm:p-6 rounded-2xl bg-[#fffefc] dark:bg-neutral-900/90 text-justify">
                  <p className={`font-quran ${continuousFontSize} text-neutral-900 dark:text-neutral-100 font-normal tracking-wide text-justify`}>
                    {surahData.ayahs.map((ayah, index) => {
                      const prevAyah = index > 0 ? surahData.ayahs[index - 1] : null;
                      const isNewPage = prevAyah && prevAyah.page !== ayah.page;
                      const isPageRead = dailyWird.pagesReadToday.includes(ayah.page);

                      const text = cleanAyahText(ayah.text, surahNumber, ayah.numberInSurah);

                      const isBookmarked = 
                        currentBookmark?.surahNumber === surahData.number && 
                        currentBookmark?.ayahNumber === ayah.numberInSurah;

                      const isThisAyahActive = audioSurahNum === surahNumber && activeAyah === ayah.numberInSurah;
                      const isThisAyahPlaying = isThisAyahActive && isPlaying;

                      return (
                        <React.Fragment key={ayah.numberInSurah}>
                          {isNewPage && (
                            <span className="block my-6 py-2.5 px-4 rounded-2xl bg-amber-500/10 dark:bg-amber-950/20 border border-dashed border-amber-600/30 text-center select-none">
                              <span className="inline-flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-amber-900 dark:text-amber-300 font-cairo">
                                <span>— بداية صفحة {ayah.page} (الجزء {ayah.juz}) —</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleTogglePageRead(ayah.page);
                                  }}
                                  className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                                    isPageRead
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-600 hover:border-emerald-500'
                                  }`}
                                >
                                  {isPageRead ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      <span>مسجلة بالورد اليومي</span>
                                    </>
                                  ) : (
                                    <>
                                      <Target className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>تسجيل ص {ayah.page} بالورد</span>
                                    </>
                                  )}
                                </button>
                              </span>
                            </span>
                          )}

                          <span
                            ref={el => { ayahRefs.current[ayah.numberInSurah] = el; }}
                            onClick={() => handleAyahClick(ayah.numberInSurah)}
                            className={`inline cursor-pointer transition-all duration-200 rounded px-1.5 py-0.5 relative group ${
                              isThisAyahPlaying
                                ? 'bg-emerald-500/25 text-emerald-950 dark:text-emerald-200 ring-2 ring-emerald-500/50 rounded-xl shadow-xs'
                                : isThisAyahActive
                                ? 'bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 ring-1 ring-emerald-500/30 rounded-lg'
                                : isBookmarked 
                                ? 'bg-amber-400/25 ring-2 ring-amber-500/40 rounded-lg' 
                                : 'hover:bg-emerald-50/90 dark:hover:bg-neutral-800/90'
                            }`}
                            title={`الآية ${ayah.numberInSurah} (انقر للاستماع إليها مباشرة بصوت ${selectedReciter.avatarText})`}
                          >
                            {text}
                            
                            {/* Ayah Number Badge */}
                            <span className={`inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border text-xs sm:text-sm font-bold font-cairo mx-1.5 align-middle transition-colors ${
                              isThisAyahPlaying
                                ? 'border-emerald-600 bg-emerald-600 text-white animate-pulse'
                                : 'border-amber-600/40 text-amber-800 dark:text-amber-400 bg-amber-500/10'
                            }`}>
                              {ayah.numberInSurah}
                            </span>
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </p>
                </div>

                {/* Helpful Instruction Banner */}
                <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <Volume2 className="w-3.5 h-3.5" />
                    المس أي آية لبدء التلاوة فوراً بصوت {selectedReciter.name} (يستمر الصوت بالخلفية)
                  </span>

                  <div className="flex items-center gap-2">
                    {audioSurahNum === surahNumber && activeAyah && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/15 px-2 py-0.5 rounded-full">
                        تلاوة آية {activeAyah}
                      </span>
                    )}

                    {currentBookmark?.surahNumber === surahData.number && (
                      <span className="text-amber-600 dark:text-amber-400 font-bold bg-amber-500/15 px-2 py-0.5 rounded-full">
                        فاصلك: آية {currentBookmark.ayahNumber}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* OPTION 2: Separate Ayah Cards (الخيار الثاني: آيات منفصلة بالبطاقات) */}
            {viewMode === 'cards' && (
              <div className="space-y-4">
                {surahData.ayahs.map((ayah, index) => {
                  const prevAyah = index > 0 ? surahData.ayahs[index - 1] : null;
                  const isNewPage = prevAyah && prevAyah.page !== ayah.page;
                  const isPageRead = dailyWird.pagesReadToday.includes(ayah.page);

                  const isBookmarked = 
                    currentBookmark?.surahNumber === surahData.number && 
                    currentBookmark?.ayahNumber === ayah.numberInSurah;
                  const isThisAyahActive = audioSurahNum === surahNumber && activeAyah === ayah.numberInSurah;
                  const isThisPlaying = isThisAyahActive && isPlaying;

                  const displayText = cleanAyahText(ayah.text, surahNumber, ayah.numberInSurah);

                  const baseSizeClass = currentScale.cardClass;

                  return (
                    <React.Fragment key={ayah.numberInSurah}>
                      {isNewPage && (
                        <div className="py-2.5 px-4 rounded-2xl bg-amber-500/10 dark:bg-amber-950/20 border border-dashed border-amber-600/30 text-center select-none">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900 dark:text-amber-300 font-cairo">
                            <span>— بداية صفحة {ayah.page} (الجزء {ayah.juz}) —</span>
                            <button
                              type="button"
                              onClick={() => handleTogglePageRead(ayah.page)}
                              className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                                isPageRead
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-600 hover:border-emerald-500'
                              }`}
                            >
                              {isPageRead ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>مسجلة بالورد اليومي</span>
                                </>
                              ) : (
                                <>
                                  <Target className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>تسجيل ص {ayah.page} بالورد</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      <div
                        ref={el => { ayahRefs.current[ayah.numberInSurah] = el; }}
                        onClick={() => handleAyahClick(ayah.numberInSurah)}
                        className={`group relative rounded-3xl p-5 sm:p-6 border transition-all duration-300 cursor-pointer ${
                          isThisPlaying
                            ? 'bg-emerald-500/15 dark:bg-emerald-950/25 border-emerald-500 shadow-md ring-2 ring-emerald-500/30'
                            : isBookmarked
                            ? 'bg-amber-500/10 dark:bg-amber-950/20 border-amber-500/40 shadow-sm'
                            : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 shadow-2xs hover:border-emerald-500/50'
                        }`}
                      >
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800/80 text-xs">
                          <div className="flex items-center gap-2">
                            <span className={`w-7 h-7 rounded-xl font-bold flex items-center justify-center text-xs border ${
                              isThisPlaying
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-amber-500/15 text-amber-900 dark:text-amber-300 border-amber-500/20'
                            }`}>
                              {ayah.numberInSurah}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTogglePageRead(ayah.page);
                              }}
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-lg transition ${
                                isPageRead
                                  ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                                  : 'text-neutral-400 hover:text-emerald-600'
                              }`}
                              title={isPageRead ? 'مسجلة في ورد اليوم (انقر للإلغاء)' : 'تسجيل الصفحة في ورد اليوم'}
                            >
                              ص {ayah.page} {isPageRead && '✓'} • ج {ayah.juz}
                            </button>
                          </div>
                          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
                            ص {ayah.page} • ج {ayah.juz}
                          </span>
                        </div>

                        {/* Card Actions */}
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => handleAyahClick(ayah.numberInSurah)}
                            className={`p-1.5 rounded-full transition ${
                              isThisPlaying
                                ? 'bg-emerald-600 text-white animate-pulse'
                                : 'text-neutral-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-neutral-800'
                            }`}
                            title={isThisPlaying ? 'إيقاف التلاوة' : `استماع للآية بصوت ${selectedReciter.avatarText}`}
                          >
                            {isThisPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>

                          <button
                            onClick={() => handleBookmark(ayah.numberInSurah)}
                            className={`p-1.5 rounded-full transition ${
                              isBookmarked
                                ? 'text-amber-600 bg-amber-100 dark:bg-amber-950/50'
                                : 'text-neutral-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-neutral-800'
                            }`}
                            title={isBookmarked ? 'هذه الآية محفوظة كفاصل' : 'وضع علامة فاصل القراءة هنا'}
                          >
                            {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                          </button>

                          <button
                            onClick={() => handleCopyAyah(ayah)}
                            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
                            title="نسخ الآية"
                          >
                            {copiedAyah === ayah.numberInSurah ? (
                              <Check className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            onClick={() => handleShareAyah(ayah)}
                            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
                            title="مشاركة الآية"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="py-4 px-1 text-center">
                        <p className={`font-quran ${baseSizeClass} text-neutral-900 dark:text-neutral-100 font-medium tracking-wide`}>
                          {displayText}
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-amber-600/30 text-amber-700 dark:text-amber-400 text-xs font-bold font-cairo mx-2 align-middle bg-amber-500/10">
                            {ayah.numberInSurah}
                          </span>
                        </p>
                      </div>

                      <div className="pt-1 flex items-center justify-between text-[11px] text-neutral-400">
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <Play className="w-3 h-3 fill-current" />
                          انقر على البطاقة للاستماع مباشرة
                        </span>

                        {isBookmarked && (
                          <span className="text-amber-600 dark:text-amber-400 font-bold">
                            فاصلك الحالي
                          </span>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {/* Bottom Next/Previous Surah Navigation */}
            <div className="pt-4 pb-8 flex items-center justify-between gap-3">
              {surahNumber > 1 ? (
                <button
                  onClick={() => {
                    sound.playTap(soundEnabled);
                    onNavigateSurah(surahNumber - 1);
                  }}
                  className="flex-1 py-3 px-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center justify-center gap-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition shadow-xs"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>السورة السابقة</span>
                </button>
              ) : <div className="flex-1" />}

              {surahNumber < 114 ? (
                <button
                  onClick={() => {
                    sound.playTap(soundEnabled);
                    onNavigateSurah(surahNumber + 1);
                  }}
                  className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition shadow-md shadow-emerald-600/20"
                >
                  <span>السورة التالية</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              ) : <div className="flex-1" />}
            </div>
          </>
        )}

      </div>

      {/* Reciter Selector Modal */}
      <ReciterSelectorModal
        isOpen={isReciterModalOpen}
        onClose={() => setIsReciterModalOpen(false)}
        selectedReciter={selectedReciter}
        onSelectReciter={setReciter}
        soundEnabled={soundEnabled}
        vibrationEnabled={vibrationEnabled}
      />

    </div>
  );
};

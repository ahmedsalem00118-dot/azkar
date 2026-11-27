import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Bookmark, 
  Sparkles, 
  BookOpen, 
  Flame, 
  Compass, 
  Clock, 
  ArrowLeft,
  ChevronLeft
} from 'lucide-react';
import { SURAH_LIST } from '../data/quranSurahs';
import { getPageForSurah } from '../data/quranPageMap';
import { SurahMeta, QuranBookmark } from '../types/quran';
import { getQuranBookmark } from '../utils/quranApi';
import { sound, triggerHaptic } from '../utils/haptics';
import { DailyWirdCard } from './DailyWirdCard';

interface QuranIndexViewProps {
  onSelectSurah: (surahNumber: number, ayahNumber?: number) => void;
  onOpenMushafPage?: (pageNumber: number) => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const QuranIndexView: React.FC<QuranIndexViewProps> = ({
  onSelectSurah,
  onOpenMushafPage,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const bookmark = getQuranBookmark();

  // Frequent / Recommended Daily Surahs
  const quickSurahs = [
    { number: 1, name: 'الفاتحة' },
    { number: 18, name: 'الكهف' },
    { number: 36, name: 'يس' },
    { number: 55, name: 'الرحمن' },
    { number: 56, name: 'الواقعة' },
    { number: 67, name: 'الملك' },
    { number: 112, name: 'الإخلاص' },
  ];

  const normalizeArabic = (text: string) => {
    return text
      .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
      .replace(/[إأآا]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه');
  };

  const filteredSurahs = useMemo(() => {
    return SURAH_LIST.filter(surah => {
      // Type filter
      if (filterType !== 'all' && surah.revelationType !== filterType) {
        return false;
      }
      // Query filter
      if (!searchQuery.trim()) return true;
      const q = normalizeArabic(searchQuery.trim().toLowerCase());
      const name = normalizeArabic(surah.name);
      const eng = surah.englishName.toLowerCase();
      const num = String(surah.number);
      return name.includes(q) || eng.includes(q) || num === q;
    });
  }, [searchQuery, filterType]);

  const handleSelect = (num: number, ayah?: number) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    onSelectSurah(num, ayah);
  };

  return (
    <div className="flex-1 max-w-2xl w-full mx-auto p-4 space-y-4 pb-24 text-right" dir="rtl">
      
      {/* Quran Hero Card */}
      <div className="rounded-3xl p-6 bg-gradient-to-br from-emerald-800 via-teal-900 to-neutral-900 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-amber-300 text-xs font-bold border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              القرآن الكريم كامل 114 سورة
            </span>
            <h2 className="text-2xl sm:text-3xl font-amiri font-bold mt-2">
              المصحف الشريف
            </h2>
            <p className="text-xs text-emerald-100/80 mt-1 max-w-xs leading-relaxed">
              تلاوة عطرة، خط عثماني واضح، حفظ تلقائي لموضع قراءتك وتصفح بدون إنترنت.
            </p>
          </div>

          <div className="w-16 h-16 rounded-3xl bg-white/10 border border-white/15 backdrop-blur-md flex items-center justify-center text-amber-300 shadow-inner">
            <BookOpen className="w-8 h-8" />
          </div>
        </div>

        {/* Physical Mushaf Direct Launch Button */}
        {onOpenMushafPage && (
          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              triggerHaptic('light', vibrationEnabled);
              onOpenMushafPage(bookmark?.page || 1);
            }}
            className="mt-4 w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-neutral-950 font-bold text-xs sm:text-sm flex items-center justify-between shadow-lg shadow-amber-950/20 active:scale-[0.99] transition border border-amber-300/60 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-lg">📖</span>
              <div className="text-right">
                <span className="block font-bold">تصفح المصحف الورقي الشريف</span>
                <span className="text-[11px] text-neutral-800/80 font-normal block">صفحات مصحف المدينة مع تأثير تقليب ثلاثي الأبعاد</span>
              </div>
            </div>
            <span className="text-xs bg-black/10 px-2.5 py-1 rounded-xl flex items-center gap-1 font-bold">
              <span>فتح المصحف</span>
              <ChevronLeft className="w-4 h-4" />
            </span>
          </button>
        )}

        {/* Last Read Bookmark Quick Bar */}
        {bookmark && (
          <div 
            onClick={() => {
              if (onOpenMushafPage && bookmark.page) {
                onOpenMushafPage(bookmark.page);
              } else {
                handleSelect(bookmark.surahNumber, bookmark.ayahNumber);
              }
            }}
            className="mt-3 p-3 rounded-2xl bg-white/15 hover:bg-white/20 backdrop-blur-md border border-white/15 flex items-center justify-between cursor-pointer active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-neutral-900 flex items-center justify-center font-bold">
                <Bookmark className="w-4 h-4 fill-current" />
              </div>
              <div>
                <span className="text-[10px] text-amber-200 font-bold block">متابعة القراءة من حيث توقفت:</span>
                <span className="text-xs font-bold text-white">
                  {bookmark.surahName} (الآية {bookmark.ayahNumber}){bookmark.page ? ` • ص ${bookmark.page}` : ''}
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-200 flex items-center gap-1">
              متابعة
              <ChevronLeft className="w-4 h-4" />
            </span>
          </div>
        )}
      </div>

      {/* Daily Quran Wird Card (الورد القرآني اليومي مع شريط التقدم المرئي) */}
      <DailyWirdCard
        onContinueReading={handleSelect}
        onOpenMushafPage={onOpenMushafPage}
        soundEnabled={soundEnabled}
        vibrationEnabled={vibrationEnabled}
      />

      {/* Quick Access Badges for popular daily surahs */}
      <div>
        <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400 mb-2 block mr-1">
          سور محببة ويومية
        </span>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {quickSurahs.map(s => (
            <button
              key={s.number}
              onClick={() => handleSelect(s.number)}
              className="px-3.5 py-1.5 rounded-2xl bg-white dark:bg-neutral-800/90 border border-neutral-200 dark:border-neutral-700/80 text-xs font-bold text-neutral-800 dark:text-neutral-200 hover:border-emerald-500 hover:text-emerald-600 transition shrink-0 shadow-2xs"
            >
              سورة {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar & Type Filter */}
      <div className="space-y-2">
        <div className="relative flex items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم السورة (مثال: الكهف، البقرة، 67)..."
            className="w-full px-4 py-3 pr-10 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 shadow-xs"
          />
          <Search className="w-4 h-4 text-neutral-400 absolute right-3.5 pointer-events-none" />
        </div>

        {/* Filter pills: All, Meccan, Medinan */}
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1 rounded-xl transition ${
              filterType === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            جميع السور (114)
          </button>
          <button
            onClick={() => setFilterType('Meccan')}
            className={`px-3 py-1 rounded-xl transition ${
              filterType === 'Meccan'
                ? 'bg-emerald-600 text-white'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            مكية (86)
          </button>
          <button
            onClick={() => setFilterType('Medinan')}
            className={`px-3 py-1 rounded-xl transition ${
              filterType === 'Medinan'
                ? 'bg-emerald-600 text-white'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            مدنية (28)
          </button>
        </div>
      </div>

      {/* Surah List */}
      <div className="space-y-2.5">
        {filteredSurahs.map(surah => {
          const isCurrentBookmarkSurah = bookmark?.surahNumber === surah.number;

          return (
            <div
              key={surah.number}
              onClick={() => handleSelect(surah.number)}
              className="p-3.5 sm:p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-2xs hover:border-emerald-500/40 hover:shadow-sm cursor-pointer active:scale-[0.99] transition flex items-center justify-between"
            >
              {/* Left: Number + Details */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/60 dark:border-neutral-700/60 flex items-center justify-center font-bold text-xs text-neutral-700 dark:text-neutral-300 shrink-0">
                  {surah.number}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white">
                      {surah.name}
                    </h3>
                    {isCurrentBookmarkSurah && (
                      <span className="w-2 h-2 rounded-full bg-amber-500" title="موضع الفاصل" />
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-400 dark:text-neutral-500 font-medium flex items-center gap-1.5 mt-0.5">
                    <span>{surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</span>
                    <span>•</span>
                    <span>{surah.numberOfAyahs} آيات</span>
                    <span>•</span>
                    <span className="font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded-md">
                      ص {getPageForSurah(surah.number)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: English name & arrow */}
              <div className="flex items-center gap-2 text-left" dir="ltr">
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                    {surah.englishName}
                  </span>
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500 block">
                    {surah.englishNameTranslation}
                  </span>
                </div>
                <div className="w-7 h-7 rounded-full bg-neutral-50 dark:bg-neutral-800 flex items-center justify-center text-neutral-400">
                  <ChevronLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </div>
          );
        })}

        {filteredSurahs.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-neutral-900 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-800">
            <BookOpen className="w-10 h-10 text-neutral-300 dark:text-neutral-700 mx-auto mb-2" />
            <h4 className="font-bold text-sm text-neutral-800 dark:text-neutral-200">
              لم نعثر على سورة مطابقة لـ «{searchQuery}»
            </h4>
            <p className="text-xs text-neutral-400 mt-1">تأكد من كتابة اسم السورة أو رقمها بشكل صحيح.</p>
          </div>
        )}
      </div>

    </div>
  );
};

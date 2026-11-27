import React from 'react';
import { Flame, Award, CheckCircle2, Share2, Sparkles, Calendar, BookOpen } from 'lucide-react';
import { AZKAR_ITEMS } from '../data/azkarData';
import { getStreakInfo, getTodayKey, getFormattedDates } from '../utils/storage';
import { sound, triggerHaptic } from '../utils/haptics';

interface DailyTrackerProps {
  dayZikrCounts: Record<string, number>;
  totalTasbihCount: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const DailyTracker: React.FC<DailyTrackerProps> = ({
  dayZikrCounts,
  totalTasbihCount,
  soundEnabled,
  vibrationEnabled,
}) => {
  const streak = getStreakInfo();
  const { gregorianStr, hijriStr } = getFormattedDates();

  // Calculate morning azkar progress
  const sabahItems = AZKAR_ITEMS.filter(it => it.category === 'sabah');
  const sabahDone = sabahItems.filter(it => (dayZikrCounts[it.id] || 0) >= it.count).length;
  const isSabahDone = sabahDone === sabahItems.length;

  // Calculate evening azkar progress
  const masaaItems = AZKAR_ITEMS.filter(it => it.category === 'masaa');
  const masaaDone = masaaItems.filter(it => (dayZikrCounts[it.id] || 0) >= it.count).length;
  const isMasaaDone = masaaDone === masaaItems.length;

  // Calculate after prayer azkar progress
  const salahItems = AZKAR_ITEMS.filter(it => it.category === 'salah');
  const salahDone = salahItems.filter(it => (dayZikrCounts[it.id] || 0) >= it.count).length;

  // Total unique azkar completed today
  const totalCompletedAzkar = Object.keys(dayZikrCounts).filter(id => {
    const it = AZKAR_ITEMS.find(item => item.id === id);
    return it && dayZikrCounts[id] >= it.count;
  }).length;

  const handleShareAchievement = async () => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    const text = `ورد اليوم من تطبيق أذكار المسلم:\n🔥 الأيام المتتالية: ${streak.currentStreak} يوم\n📖 الأذكار المكتملة: ${totalCompletedAzkar}\n📿 التسبيحات: ${totalTasbihCount}\n${isSabahDone ? '☀️ أذكار الصباح: تمت بنجاح ✓\n' : ''}${isMasaaDone ? '🌙 أذكار المساء: تمت بنجاح ✓\n' : ''}تقبل الله منا ومنكم صالح الأعمال.`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'إنجاز ورد اليوم', text });
        return;
      } catch {
        // Fallback
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      alert('تم نسخ ملخص إنجاز اليوم لمشاركته مع أصدقائك!');
    } catch {
      // Ignore
    }
  };

  return (
    <div className="flex-1 max-w-2xl w-full mx-auto p-4 space-y-4 pb-24">
      {/* Header Banner: Streaks & Motivation */}
      <div className="rounded-3xl p-6 bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-900 text-white shadow-xl relative overflow-hidden">
        {/* Background decorative crescent */}
        <div className="absolute -left-6 -bottom-6 w-36 h-36 rounded-full bg-white/5 blur-xl pointer-events-none" />
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center text-amber-300 shadow-inner">
              <Flame className="w-6 h-6 fill-amber-300" />
            </div>
            <div>
              <span className="text-xs text-emerald-100 font-medium">سلسلة المداومة اليومية</span>
              <h2 className="text-2xl font-black">{streak.currentStreak} {streak.currentStreak === 1 ? 'يوم' : 'أيام'} متتالية</h2>
            </div>
          </div>

          <button
            onClick={handleShareAchievement}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-xs font-semibold text-white transition active:scale-95 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>مشاركة</span>
          </button>
        </div>

        <p className="mt-3 text-xs text-emerald-100/90 leading-relaxed">
          قال رسول الله ﷺ: «أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ». ثبتك الله على طاعته وذكره.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm">
          <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 text-xs font-semibold">
            <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>أذكار مكتملة اليوم</span>
          </div>
          <span className="text-3xl font-black text-neutral-900 dark:text-white mt-2 block">
            {totalCompletedAzkar}
          </span>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            من مجموع أذكار اليوم
          </span>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm">
          <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>تسبيحات اليوم</span>
          </div>
          <span className="text-3xl font-black text-neutral-900 dark:text-white mt-2 block">
            {totalTasbihCount}
          </span>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            تسبيحة واستغفار
          </span>
        </div>
      </div>

      {/* Routine Progress Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-neutral-700 dark:text-neutral-300">
          حالة الأوراد الأساسية اليوم
        </h3>

        {/* Morning Azkar status */}
        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSabahDone ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
              <CheckCircle2 className={`w-5 h-5 ${isSabahDone ? 'text-emerald-600 fill-emerald-100' : 'text-neutral-400'}`} />
            </div>
            <div>
              <h4 className="font-bold text-sm text-neutral-900 dark:text-white">أذكار الصباح</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {isSabahDone ? 'أتممت ورد الصباح كاملاً بحمد الله' : `أنجزت ${sabahDone} من ${sabahItems.length}`}
              </p>
            </div>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isSabahDone ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600'}`}>
            {Math.round((sabahDone / sabahItems.length) * 100)}%
          </span>
        </div>

        {/* Evening Azkar status */}
        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isMasaaDone ? 'bg-emerald-500/10 text-emerald-600' : 'bg-indigo-500/10 text-indigo-600'}`}>
              <CheckCircle2 className={`w-5 h-5 ${isMasaaDone ? 'text-emerald-600 fill-emerald-100' : 'text-neutral-400'}`} />
            </div>
            <div>
              <h4 className="font-bold text-sm text-neutral-900 dark:text-white">أذكار المساء</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {isMasaaDone ? 'أتممت ورد المساء كاملاً بحمد الله' : `أنجزت ${masaaDone} من ${masaaItems.length}`}
              </p>
            </div>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isMasaaDone ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600'}`}>
            {Math.round((masaaDone / masaaItems.length) * 100)}%
          </span>
        </div>

        {/* After Salah Azkar status */}
        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-neutral-900 dark:text-white">أذكار دبر الصلوات</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                أنجزت {salahDone} من {salahItems.length} أذكار
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600">
            {Math.round((salahDone / salahItems.length) * 100)}%
          </span>
        </div>
      </div>

      {/* Inspirational Hadith Box */}
      <div className="p-5 rounded-3xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/80 dark:border-neutral-700/80 text-neutral-800 dark:text-neutral-200">
        <div className="flex items-center gap-2 mb-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
          <Award className="w-4 h-4" />
          <span>فضل اليوم في الذكر</span>
        </div>
        <p className="text-xs sm:text-sm font-amiri leading-relaxed font-semibold">
          عن أبي هريرة رضي الله عنه قال: قال رسول الله ﷺ: «مَنْ قَالَ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ فِي يَوْمٍ مِائَةَ مَرَّةٍ، حُطَّتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ».
        </p>
        <span className="text-[11px] text-neutral-400 dark:text-neutral-500 block mt-2">
          متفق عليه
        </span>
      </div>

    </div>
  );
};

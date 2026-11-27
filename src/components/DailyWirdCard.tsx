import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Flame, 
  BookOpen, 
  Sparkles, 
  CheckCircle2, 
  Settings, 
  Plus, 
  ChevronLeft,
  Calendar,
  Trophy
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DailyWirdProgress } from '../types/quran';
import { 
  getDailyWirdProgress, 
  subscribeToDailyWird, 
  quickLogNextPage 
} from '../utils/dailyWird';
import { getSurahForPage } from '../data/quranPageMap';
import { sound, triggerHaptic } from '../utils/haptics';
import { DailyWirdModal } from './DailyWirdModal';

interface DailyWirdCardProps {
  onContinueReading: (surahNumber: number, ayahNumber?: number) => void;
  onOpenMushafPage?: (pageNumber: number) => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const DailyWirdCard: React.FC<DailyWirdCardProps> = ({
  onContinueReading,
  onOpenMushafPage,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [progress, setProgress] = useState<DailyWirdProgress>(getDailyWirdProgress);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);

  useEffect(() => {
    // Initial fetch
    setProgress(getDailyWirdProgress());
    // Subscribe to any updates across the app
    const unsubscribe = subscribeToDailyWird(updated => {
      setProgress(updated);
    });
    return unsubscribe;
  }, []);

  const currentSurah = getSurahForPage(progress.currentKhatmahPage);
  const percent = Math.min(100, Math.round((progress.completedPagesCount / progress.targetPages) * 100));
  const pagesRemaining = Math.max(0, progress.targetPages - progress.completedPagesCount);

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.65 },
        colors: ['#10b981', '#f59e0b', '#059669', '#fbbf24', '#ffffff'],
      });
    } catch {
      // safe fallback
    }

    sound.playComplete(soundEnabled);
    triggerHaptic('success', vibrationEnabled);
    setCelebrationMsg('مبارك! أتممت وردك اليومي بحمد الله 🌟 هنيئاً لك أجر القرآن الكريم');
    setTimeout(() => setCelebrationMsg(null), 6000);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    const result = quickLogNextPage();
    if (result.justCompleted) {
      triggerCelebration();
    }
  };

  const handleContinue = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    if (onOpenMushafPage) {
      onOpenMushafPage(progress.currentKhatmahPage);
    } else {
      onContinueReading(currentSurah.surahNumber, currentSurah.ayahNumber);
    }
  };

  return (
    <>
      <div 
        className={`rounded-3xl p-5 sm:p-6 transition-all duration-300 relative overflow-hidden border ${
          progress.isCompletedToday
            ? 'bg-gradient-to-br from-emerald-900/90 via-teal-900/80 to-neutral-900 text-white border-emerald-500/40 shadow-lg shadow-emerald-950/20'
            : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 shadow-sm'
        }`}
        dir="rtl"
      >
        {/* Subtle decorative glow */}
        <div className={`absolute -right-12 -top-12 w-44 h-44 rounded-full pointer-events-none blur-3xl ${
          progress.isCompletedToday ? 'bg-emerald-500/20' : 'bg-amber-500/10'
        }`} />

        {/* Top bar: Title, Streak & Settings */}
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800/80">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold shadow-xs ${
              progress.isCompletedToday
                ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
            }`}>
              {progress.isCompletedToday ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <Target className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className={`text-base font-bold ${
                  progress.isCompletedToday ? 'text-white' : 'text-neutral-900 dark:text-white'
                }`}>
                  الورد القرآني اليومي
                </h3>
                {progress.streak > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                    <Flame className="w-3.5 h-3.5 fill-current text-amber-500" />
                    {progress.streak} {progress.streak === 1 ? 'يوم' : 'أيام'}
                  </span>
                )}
              </div>
              <span className={`text-[11px] block mt-0.5 ${
                progress.isCompletedToday ? 'text-emerald-200/90' : 'text-neutral-500 dark:text-neutral-400'
              }`}>
                هدفك: {progress.targetPages} {progress.targetPages === 1 ? 'صفحة' : progress.targetPages === 2 ? 'صفحتان' : 'صفحات'} يومياً
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                sound.playTap(soundEnabled);
                setIsModalOpen(true);
              }}
              className={`p-2 rounded-xl transition ${
                progress.isCompletedToday
                  ? 'text-emerald-200 hover:text-white hover:bg-white/10'
                  : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
              title="تعديل الورد والهدف اليومي"
              aria-label="تعديل الورد اليومي"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar & Stat Segment */}
        <div className="relative z-10 pt-4 space-y-3">
          
          <div className="flex items-end justify-between">
            <div>
              <span className={`text-2xl sm:text-3xl font-bold font-cairo ${
                progress.isCompletedToday ? 'text-amber-300' : 'text-emerald-600 dark:text-emerald-400'
              }`}>
                {progress.completedPagesCount}
              </span>
              <span className={`text-xs font-semibold mr-1.5 ${
                progress.isCompletedToday ? 'text-emerald-100' : 'text-neutral-500 dark:text-neutral-400'
              }`}>
                / {progress.targetPages} صفحة قُرئت اليوم
              </span>
            </div>

            <div className="text-left">
              <span className={`text-sm font-bold font-cairo ${
                progress.isCompletedToday ? 'text-white' : 'text-neutral-800 dark:text-neutral-200'
              }`}>
                {percent}%
              </span>
              <span className={`block text-[10px] ${
                progress.isCompletedToday ? 'text-emerald-200' : 'text-neutral-400'
              }`}>
                {progress.isCompletedToday ? 'مكتمل بنجاح' : `متبقي ${pagesRemaining} صفحة`}
              </span>
            </div>
          </div>

          {/* Visual Progress Bar Track */}
          <div className={`w-full h-3 rounded-full overflow-hidden p-0.5 ${
            progress.isCompletedToday
              ? 'bg-emerald-950/60 border border-emerald-400/30'
              : 'bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700/80'
          }`}>
            <div 
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                progress.isCompletedToday
                  ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-300 shadow-sm shadow-emerald-400/50'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-500'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>

          {/* Micro Segmented Indicators (if target <= 20) */}
          {progress.targetPages <= 20 && (
            <div className="grid gap-1 pt-1" style={{ gridTemplateColumns: `repeat(${progress.targetPages}, minmax(0, 1fr))` }}>
              {Array.from({ length: progress.targetPages }).map((_, idx) => {
                const isRead = idx < progress.completedPagesCount;
                return (
                  <div 
                    key={idx}
                    className={`h-1.5 rounded-full transition-colors ${
                      isRead 
                        ? progress.isCompletedToday ? 'bg-amber-300' : 'bg-emerald-500' 
                        : progress.isCompletedToday ? 'bg-white/20' : 'bg-neutral-200 dark:bg-neutral-800'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Current Khatmah Page Location Info */}
          <div className={`p-3 rounded-2xl flex items-center justify-between text-xs ${
            progress.isCompletedToday
              ? 'bg-white/10 backdrop-blur-xs border border-white/10'
              : 'bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/60 dark:border-neutral-800'
          }`}>
            <div className="flex items-center gap-2">
              <BookOpen className={`w-4 h-4 shrink-0 ${
                progress.isCompletedToday ? 'text-amber-300' : 'text-emerald-600 dark:text-emerald-400'
              }`} />
              <div>
                <span className={`block text-[11px] ${
                  progress.isCompletedToday ? 'text-emerald-200' : 'text-neutral-500 dark:text-neutral-400'
                }`}>
                  موضعك في المصحف:
                </span>
                <span className={`font-bold font-amiri text-sm ${
                  progress.isCompletedToday ? 'text-white' : 'text-neutral-900 dark:text-white'
                }`}>
                  صفحة {progress.currentKhatmahPage} • {currentSurah.surahName}
                </span>
              </div>
            </div>

            {progress.totalKhatmahCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full">
                <Trophy className="w-3 h-3" />
                {progress.totalKhatmahCount} {progress.totalKhatmahCount === 1 ? 'ختمة سابقة' : 'ختمات'}
              </span>
            )}
          </div>

          {/* Celebratory Message Toast */}
          {celebrationMsg && (
            <div className="p-3 rounded-2xl bg-amber-400 text-neutral-900 font-bold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top duration-300 shadow-md">
              <Sparkles className="w-4 h-4 shrink-0 text-amber-950" />
              <span>{celebrationMsg}</span>
            </div>
          )}

          {/* Action Buttons: Continue Reading & Quick +1 */}
          <div className="pt-1 flex items-center gap-2">
            <button
              onClick={handleContinue}
              className={`flex-1 py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.99] ${
                progress.isCompletedToday
                  ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950 shadow-amber-400/20 font-bold'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
              }`}
            >
              <span>متابعة الورد (صفحة {progress.currentKhatmahPage})</span>
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={handleQuickAdd}
              className={`py-3 px-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 border ${
                progress.isCompletedToday
                  ? 'bg-white/15 hover:bg-white/20 text-white border-white/20'
                  : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700 hover:border-emerald-500'
              }`}
              title="تسجيل قراءة صفحة إضافية مباشرة"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+1 صفحة</span>
            </button>
          </div>

        </div>
      </div>

      {/* Settings & Setup Modal */}
      <DailyWirdModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        progress={progress}
        soundEnabled={soundEnabled}
        vibrationEnabled={vibrationEnabled}
      />
    </>
  );
};

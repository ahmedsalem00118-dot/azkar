import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Target, 
  Flame, 
  BookOpen, 
  Calendar, 
  Sparkles, 
  RotateCcw,
  Plus,
  Minus,
  Info
} from 'lucide-react';
import { DailyWirdProgress } from '../types/quran';
import { 
  DAILY_WIRD_PRESETS, 
  updateDailyWirdSettings, 
  resetTodayProgress,
  calculateKhatmahEstimate 
} from '../utils/dailyWird';
import { getSurahForPage } from '../data/quranPageMap';
import { sound, triggerHaptic } from '../utils/haptics';

interface DailyWirdModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: DailyWirdProgress;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const DailyWirdModal: React.FC<DailyWirdModalProps> = ({
  isOpen,
  onClose,
  progress,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [targetPages, setTargetPages] = useState<number>(progress.targetPages);
  const [khatmahPage, setKhatmahPage] = useState<number>(progress.currentKhatmahPage);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  if (!isOpen) return null;

  const currentSurahInfo = getSurahForPage(khatmahPage);
  const estimate = calculateKhatmahEstimate(targetPages, khatmahPage);

  const handleSelectPreset = (pages: number) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    setTargetPages(pages);
  };

  const handleAdjustTarget = (delta: number) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    setTargetPages(prev => Math.max(1, Math.min(100, prev + delta)));
  };

  const handleAdjustPage = (delta: number) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    setKhatmahPage(prev => Math.max(1, Math.min(604, prev + delta)));
  };

  const handleSave = () => {
    sound.playComplete(soundEnabled);
    triggerHaptic('success', vibrationEnabled);
    updateDailyWirdSettings(targetPages, khatmahPage);
    onClose();
  };

  const handleResetToday = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    resetTodayProgress();
    setShowConfirmReset(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl border border-neutral-200/80 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[90vh] text-right"
        dir="rtl"
      >
        {/* Header */}
        <div className="p-5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                تحديد الورد القرآني اليومي
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                اختر عدد الصفحات التي تلتزم بقراءتها يومياً
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              onClose();
            }}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-6 overflow-y-auto no-scrollbar">
          
          {/* Target Pages Counter */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-neutral-600 dark:text-neutral-300 block">
              الهدف اليومي المفضل:
            </label>

            {/* Stepper display */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/80 dark:border-neutral-700/80">
              <button
                type="button"
                onClick={() => handleAdjustTarget(-1)}
                disabled={targetPages <= 1}
                className="w-10 h-10 rounded-xl bg-white dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 font-bold border border-neutral-200 dark:border-neutral-600 flex items-center justify-center disabled:opacity-40 active:scale-95 transition shadow-2xs"
                title="إنقاص صفحة"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="text-center">
                <span className="text-2xl sm:text-3xl font-bold font-cairo text-emerald-600 dark:text-emerald-400">
                  {targetPages}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 mr-1.5 font-bold">
                  {targetPages === 1 ? 'صفحة يومياً' : targetPages === 2 ? 'صفحتان يومياً' : 'صفحات يومياً'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleAdjustTarget(1)}
                disabled={targetPages >= 100}
                className="w-10 h-10 rounded-xl bg-white dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 font-bold border border-neutral-200 dark:border-neutral-600 flex items-center justify-center disabled:opacity-40 active:scale-95 transition shadow-2xs"
                title="زيادة صفحة"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Presets Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {DAILY_WIRD_PRESETS.map(preset => {
                const isSelected = targetPages === preset.pages;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.pages)}
                    className={`p-3 rounded-2xl text-right transition border flex flex-col justify-between ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald-500 ring-2 ring-emerald-500/30'
                        : 'bg-white dark:bg-neutral-800 border-neutral-200/80 dark:border-neutral-700 hover:border-emerald-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={`text-xs font-bold ${isSelected ? 'text-emerald-700 dark:text-emerald-300' : 'text-neutral-800 dark:text-neutral-200'}`}>
                        {preset.title}
                      </span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] text-amber-600 dark:text-amber-400 font-bold mt-1">
                      {preset.periodText}
                    </span>
                    <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5 line-clamp-1">
                      {preset.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Khatmah Position */}
          <div className="space-y-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-600 dark:text-neutral-300">
                موضعك الحالي في الختمة (الصفحة من 1 إلى 604):
              </label>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-amiri">
                {currentSurahInfo.surahName}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAdjustPage(-1)}
                disabled={khatmahPage <= 1}
                className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 font-bold flex items-center justify-center disabled:opacity-40"
              >
                <Minus className="w-4 h-4" />
              </button>

              <input
                type="range"
                min={1}
                max={604}
                value={khatmahPage}
                onChange={e => setKhatmahPage(Number(e.target.value))}
                className="flex-1 accent-emerald-600 h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg cursor-pointer"
              />

              <button
                type="button"
                onClick={() => handleAdjustPage(1)}
                disabled={khatmahPage >= 604}
                className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 font-bold flex items-center justify-center disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
              </button>

              <div className="w-16 text-center font-bold text-sm bg-neutral-50 dark:bg-neutral-800 p-2 rounded-xl border border-neutral-200 dark:border-neutral-700">
                ص {khatmahPage}
              </div>
            </div>
          </div>

          {/* Khatmah Estimation Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-emerald-500/5 to-transparent border border-amber-500/25 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <Sparkles className="w-4 h-4" />
              <span>توقّع إتمام الختمة بإذن الله:</span>
            </div>

            <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed font-medium">
              بمعدل <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{targetPages} صفحات يومياً</strong>، 
              متبقي لك حتى نهاية المصحف الشريف <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{Math.max(0, 604 - khatmahPage + 1)} صفحة</strong>.
              تختم بإذن الله خلال <strong className="text-amber-600 dark:text-amber-400 font-bold">{estimate.daysRemaining} يوماً</strong> (حوالي {estimate.monthsRemaining} شهراً).
            </p>
          </div>

          {/* Reset Today's Progress Button */}
          {progress.completedPagesCount > 0 && (
            <div className="pt-2">
              {!showConfirmReset ? (
                <button
                  type="button"
                  onClick={() => setShowConfirmReset(true)}
                  className="text-xs text-neutral-400 hover:text-red-500 transition flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة تعيين قراءة اليوم ({progress.completedPagesCount} صفحات مسجلة اليوم)</span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 flex items-center justify-between text-xs">
                  <span className="text-red-700 dark:text-red-300">هل تريد تصفير عداد صفحات اليوم؟</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetToday}
                      className="px-3 py-1 rounded-lg bg-red-600 text-white font-bold text-[11px]"
                    >
                      نعم، صفّر
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowConfirmReset(false)}
                      className="px-2 py-1 rounded-lg text-neutral-500 text-[11px]"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              sound.playTap(soundEnabled);
              onClose();
            }}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            إلغاء
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 active:scale-95 transition flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>حفظ الورد اليومي</span>
          </button>
        </div>

      </div>
    </div>
  );
};

import React from 'react';
import { Heart, Sparkles, ChevronLeft } from 'lucide-react';
import { sound, triggerHaptic } from '../utils/haptics';

interface AbdelFattahDedicationBannerProps {
  onOpenDedication: () => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  compact?: boolean;
}

export const AbdelFattahDedicationBanner: React.FC<AbdelFattahDedicationBannerProps> = ({
  onOpenDedication,
  soundEnabled,
  vibrationEnabled,
  compact = false,
}) => {
  const handleClick = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    onOpenDedication();
  };

  if (compact) {
    return (
      <div 
        onClick={handleClick}
        className="w-full bg-gradient-to-r from-emerald-600/10 via-amber-500/15 to-emerald-600/10 border-b border-amber-500/25 px-3 py-1.5 flex items-center justify-between text-xs cursor-pointer hover:bg-amber-500/10 transition"
        dir="rtl"
      >
        <div className="flex items-center gap-1.5 truncate">
          <Heart className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 fill-emerald-600/30 shrink-0" />
          <span className="text-[11px] font-bold text-neutral-800 dark:text-neutral-200 truncate">
            صدقة جارية على روح والدي عبد الفتاح أمين سالم رحمه الله
          </span>
        </div>
        <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-0.5 shrink-0">
          <span>الدعاء له</span>
          <ChevronLeft className="w-3 h-3" />
        </span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-3.5 pt-2 pb-1" dir="rtl">
      <div 
        onClick={handleClick}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-emerald-500/15 via-amber-500/15 to-emerald-500/10 border border-amber-500/30 dark:border-amber-500/20 p-3 flex items-center justify-between gap-3 shadow-2xs hover:border-emerald-500/50 hover:shadow-sm cursor-pointer transition-all active:scale-[0.99] group"
      >
        <div className="flex items-center gap-2.5 truncate">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Heart className="w-4 h-4 fill-white" />
          </div>

          <div className="truncate text-right">
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.2 rounded bg-emerald-600 text-white text-[9px] font-bold">
                صدقة جارية
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white truncate">
                على روح والدي عبد الفتاح أمين سالم
              </h3>
            </div>
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400 truncate mt-0.5 font-medium">
              اللهم اغفر له وارحمه واجعل قبره روضة من رياض الجنة وأسكنه الفردوس الأعلى
            </p>
          </div>
        </div>

        <button 
          className="shrink-0 px-2.5 py-1.5 rounded-xl bg-emerald-600 group-hover:bg-emerald-700 text-white text-[11px] font-bold shadow-xs flex items-center gap-1 transition"
        >
          <span>قراءة الدعاء 🤲</span>
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

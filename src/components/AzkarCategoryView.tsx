import React from 'react';
import confetti from 'canvas-confetti';
import { 
  Sun, Moon, Sparkles, Bed, Sunrise, Compass, BookOpen, HeartHandshake, CheckCircle2, RotateCcw, Shield
} from 'lucide-react';
import { AZKAR_CATEGORIES, AZKAR_ITEMS } from '../data/azkarData';
import { AzkarCategoryId, ZikrItem } from '../types';
import { ZikrCard } from './ZikrCard';
import { sound, triggerHaptic } from '../utils/haptics';

interface AzkarCategoryViewProps {
  activeCategory: AzkarCategoryId;
  onSelectCategory: (id: AzkarCategoryId) => void;
  dayZikrCounts: Record<string, number>;
  onIncrementZikr: (id: string) => void;
  onResetZikr: (id: string) => void;
  onResetCategory: (catId: AzkarCategoryId) => void;
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'cairo' | 'amiri';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const AzkarCategoryView: React.FC<AzkarCategoryViewProps> = ({
  activeCategory,
  onSelectCategory,
  dayZikrCounts,
  onIncrementZikr,
  onResetZikr,
  onResetCategory,
  favoriteIds,
  onToggleFavorite,
  fontSize,
  fontFamily,
  soundEnabled,
  vibrationEnabled,
}) => {
  const currentCategoryMeta = AZKAR_CATEGORIES.find(c => c.id === activeCategory) || AZKAR_CATEGORIES[0];
  const categoryItems = AZKAR_ITEMS.filter(item => item.category === activeCategory);

  // Category completion statistics
  const completedCount = categoryItems.filter(item => {
    const done = dayZikrCounts[item.id] || 0;
    return done >= item.count;
  }).length;

  const totalItems = categoryItems.length;
  const isCategoryAllDone = totalItems > 0 && completedCount === totalItems;
  const progressPercent = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  // Trigger celebration confetti when full category finishes
  const handleTriggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#059669', '#10b981', '#34d399', '#f59e0b', '#fbbf24'],
    });
    sound.playComplete(soundEnabled);
    triggerHaptic('success', vibrationEnabled);
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun': return Sun;
      case 'Moon': return Moon;
      case 'Sparkles': return Sparkles;
      case 'Bed': return Bed;
      case 'Sunrise': return Sunrise;
      case 'Compass': return Compass;
      case 'BookOpen': return BookOpen;
      case 'HeartHandshake': return HeartHandshake;
      case 'Shield': return Shield;
      default: return Sparkles;
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full pb-24">
      {/* iOS Segmented Category Horizontal Bar */}
      <div className="sticky top-[58px] z-20 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md py-2 px-3 border-b border-neutral-200/60 dark:border-neutral-800/80 shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth px-1">
          {AZKAR_CATEGORIES.map(category => {
            const Icon = getIcon(category.iconName);
            const isSelected = category.id === activeCategory;
            const items = AZKAR_ITEMS.filter(it => it.category === category.id);
            const done = items.filter(it => (dayZikrCounts[it.id] || 0) >= it.count).length;
            const isAllDone = items.length > 0 && done === items.length;

            return (
              <button
                key={category.id}
                onClick={() => {
                  sound.playTap(soundEnabled);
                  triggerHaptic('light', vibrationEnabled);
                  onSelectCategory(category.id);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 scale-[1.02]'
                    : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-700/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
                <span>{category.title}</span>
                {isAllDone && (
                  <CheckCircle2 className={`w-3 h-3 ${isSelected ? 'text-emerald-200' : 'text-emerald-500'}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-2xl w-full mx-auto p-4 space-y-4">
        {/* Category Header Card with Progress Ring & Controls */}
        <div className={`rounded-3xl p-5 border border-neutral-200/80 dark:border-neutral-800 bg-gradient-to-br ${currentCategoryMeta.bgGradient} bg-white dark:bg-neutral-900 shadow-sm transition-all`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${currentCategoryMeta.badgeColor}`}>
                  {currentCategoryMeta.subtitle}
                </span>
                {isCategoryAllDone && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold">
                    مكتمل اليوم ✓
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-white mt-1">
                {currentCategoryMeta.title}
              </h2>
            </div>

            {/* Progress counter pill */}
            <div className="text-left">
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {completedCount}
              </span>
              <span className="text-xs text-neutral-400 dark:text-neutral-500 font-bold ml-1">
                / {totalItems}
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="w-full h-2.5 bg-neutral-200/80 dark:bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-neutral-500 dark:text-neutral-400 font-medium">
              <span>نسبة الإنجاز: {progressPercent}%</span>
              {completedCount > 0 && (
                <button
                  onClick={() => onResetCategory(activeCategory)}
                  className="flex items-center gap-1 text-neutral-400 hover:text-rose-500 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>إعادة تعيين هذه الفئة</span>
                </button>
              )}
            </div>
          </div>

          {/* Celebration Card banner when all are done */}
          {isCategoryAllDone && (
            <div 
              onClick={handleTriggerCelebration}
              className="mt-4 p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-between text-emerald-800 dark:text-emerald-200 cursor-pointer active:scale-[0.98] transition"
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>ما شاء الله! أتممت جميع أذكار {currentCategoryMeta.title}</span>
              </div>
              <span className="text-[11px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-semibold">
                احتفال 🎉
              </span>
            </div>
          )}
        </div>

        {/* List of Azkar Cards */}
        <div className="space-y-3.5">
          {categoryItems.map(zikr => {
            const currentDone = dayZikrCounts[zikr.id] || 0;
            const isFav = favoriteIds.includes(zikr.id);

            return (
              <ZikrCard
                key={zikr.id}
                zikr={zikr}
                currentCount={currentDone}
                onIncrement={onIncrementZikr}
                onReset={onResetZikr}
                isFavorite={isFav}
                onToggleFavorite={onToggleFavorite}
                fontSize={fontSize}
                fontFamily={fontFamily}
                soundEnabled={soundEnabled}
                vibrationEnabled={vibrationEnabled}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

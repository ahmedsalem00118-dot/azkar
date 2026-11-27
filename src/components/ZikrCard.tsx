import React, { useState, useEffect } from 'react';
import { Check, RotateCcw, Star, Share2, Volume2, VolumeX, Info, Sparkles } from 'lucide-react';
import { ZikrItem } from '../types';
import { sound, triggerHaptic } from '../utils/haptics';
import { azkarAudio, hasZikrAudio, getZikrAudioInfo } from '../utils/azkarAudio';

interface ZikrCardProps {
  zikr: ZikrItem;
  currentCount: number; // completed count
  onIncrement: (zikrId: string) => void;
  onReset: (zikrId: string) => void;
  isFavorite: boolean;
  onToggleFavorite: (zikrId: string) => void;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'cairo' | 'amiri';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const ZikrCard: React.FC<ZikrCardProps> = ({
  zikr,
  currentCount,
  onIncrement,
  onReset,
  isFavorite,
  onToggleFavorite,
  fontSize,
  fontFamily,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showCopiedToast, setShowCopiedToast] = useState(false);
  const [showFadl, setShowFadl] = useState(false);

  // Synchronize playing state with the singleton authentic sheikh audio player
  useEffect(() => {
    const unsubscribe = azkarAudio.subscribe((activeId, isPlaying) => {
      setIsPlayingAudio(activeId === zikr.id && isPlaying);
    });
    return unsubscribe;
  }, [zikr.id]);

  const remaining = Math.max(0, zikr.count - currentCount);
  const isCompleted = remaining === 0;
  const progressRatio = Math.min(1, currentCount / zikr.count);

  const handleTap = () => {
    if (isCompleted) {
      sound.playTap(soundEnabled);
      triggerHaptic('light', vibrationEnabled);
      return;
    }

    const nextCount = currentCount + 1;
    onIncrement(zikr.id);

    if (nextCount >= zikr.count) {
      sound.playComplete(soundEnabled);
      triggerHaptic('success', vibrationEnabled);
    } else {
      sound.playTap(soundEnabled);
      triggerHaptic('medium', vibrationEnabled);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playTap(soundEnabled);
    const content = `${zikr.text}\n\n[التكرار: ${zikr.count} مرة]\n${zikr.fadl ? `فضل الذكر: ${zikr.fadl}\n` : ''}${zikr.source ? `المصدر: ${zikr.source}\n` : ''}من تطبيق أذكار المسلم للايفون`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ذكر من أذكار المسلم',
          text: content,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(content);
      setShowCopiedToast(true);
      setTimeout(() => setShowCopiedToast(false), 2000);
    } catch {
      // Ignore
    }
  };

  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    if (isPlayingAudio) {
      azkarAudio.stop();
    } else {
      azkarAudio.playZikr(zikr);
    }
  };

  // Font sizing styles
  const textClass = {
    sm: 'text-base sm:text-lg leading-relaxed',
    md: 'text-lg sm:text-xl leading-relaxed',
    lg: 'text-xl sm:text-2xl leading-loose',
    xl: 'text-2xl sm:text-3xl leading-loose',
  }[fontSize];

  const fontFamClass = fontFamily === 'amiri' ? 'font-amiri' : 'font-cairo';

  // SVG circular progress calculation
  const circleRadius = 26;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circumference - progressRatio * circumference;

  const audioInfo = getZikrAudioInfo(zikr);
  const canPlay = hasZikrAudio(zikr);

  return (
    <div
      onClick={handleTap}
      className={`group relative rounded-3xl p-5 border transition-all duration-300 cursor-pointer select-none active:scale-[0.99] ${
        isCompleted
          ? 'bg-emerald-500/5 dark:bg-emerald-950/20 border-emerald-500/30 shadow-sm'
          : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 shadow-sm hover:border-emerald-500/40 hover:shadow-md'
      }`}
    >
      {/* Toast popup */}
      {showCopiedToast && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-neutral-900 text-white text-xs rounded-full shadow-lg z-20 animate-fade-in">
          تم نسخ الذكر بنجاح ✓
        </div>
      )}

      {/* Header bar of Card: Actions & Status */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800/80 text-xs">
        {/* Left: badges */}
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full font-bold transition-colors ${
              isCompleted
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
            }`}
          >
            {isCompleted ? 'اكتمل ✓' : `${currentCount} / ${zikr.count}`}
          </span>

          {zikr.source && (
            <span className="text-neutral-400 dark:text-neutral-500 text-[11px] truncate max-w-[130px]">
              {zikr.source}
            </span>
          )}
        </div>

        {/* Right: Quick actions */}
        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
          {canPlay && (
            <button
              onClick={toggleAudio}
              className={`p-1.5 rounded-full transition ${
                isPlayingAudio
                  ? 'bg-emerald-600 text-white animate-pulse shadow-md shadow-emerald-600/30 ring-2 ring-emerald-400/40'
                  : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
              title={
                isPlayingAudio
                  ? 'إيقاف تلاوة الشيخ'
                  : audioInfo
                  ? `استماع للذكر (${audioInfo.reciter})`
                  : 'استماع للذكر بصوت الشيخ'
              }
            >
              {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}

          <button
            onClick={handleShare}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
            title="مشاركة الذكر"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onToggleFavorite(zikr.id)}
            className={`p-1.5 rounded-full transition ${
              isFavorite
                ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
            title={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500' : ''}`} />
          </button>

          {currentCount > 0 && (
            <button
              onClick={() => onReset(zikr.id)}
              className="p-1.5 rounded-full text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
              title="إعادة ضبط العداد"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Recitation Playing Info Banner */}
      {isPlayingAudio && audioInfo && (
        <div className="mt-3 px-3 py-1.5 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-200">
          <div className="flex items-center gap-1.5 min-w-0">
            <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-bold text-xs truncate">{audioInfo.reciter}:</span>
            <span className="text-xs opacity-80 truncate max-w-[190px] sm:max-w-[280px]">
              {audioInfo.title}
            </span>
          </div>
        </div>
      )}

      {/* Main Arabic Text & Dua Title (Tapping anywhere on the Dua plays/pauses recitation) */}
      <div 
        onClick={(e) => {
          e.stopPropagation();
          if (canPlay) {
            toggleAudio(e);
          } else {
            handleTap();
          }
        }}
        className="py-3 px-2 rounded-2xl cursor-pointer hover:bg-emerald-50/50 dark:hover:bg-neutral-800/40 transition-colors group/text"
        title={
          canPlay 
            ? isPlayingAudio 
              ? 'انقر لإيقاف التلاوة' 
              : `انقر للاستماع إلى تلاوة الشيخ (${audioInfo?.reciter || 'بصوت الشيخ'})`
            : 'اضغط للتسبيح'
        }
      >
        {/* Title above Dua (Fortress of the Muslim & other supplications) */}
        {zikr.title && (
          <div className="pt-1 pb-2 flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-bold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{zikr.title}</span>
            </span>
          </div>
        )}

        <p
          className={`${textClass} ${fontFamClass} text-neutral-800 dark:text-neutral-100 text-center font-medium leading-relaxed tracking-wide group-hover/text:text-emerald-800 dark:group-hover/text-emerald-200 transition-colors`}
          dir="rtl"
        >
          {zikr.text}
        </p>

        {canPlay && !isPlayingAudio && (
          <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-emerald-700/70 dark:text-emerald-400/70 font-medium">
            <Volume2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>المس الدعاء للاستماع بصوت الشيخ</span>
          </div>
        )}
      </div>

      {/* Virtue / Fadl info drawer toggle */}
      {zikr.fadl && (
        <div className="mt-2 mb-3">
          <button
            onClick={e => {
              e.stopPropagation();
              setShowFadl(!showFadl);
            }}
            className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{showFadl ? 'إخفاء فضل الذكر' : 'فضل هذا الذكر وثوابه'}</span>
          </button>

          {showFadl && (
            <div className="mt-2 p-3 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/20 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed text-right animate-in fade-in duration-150">
              <span className="font-bold text-emerald-700 dark:text-emerald-300 ml-1">الفضل:</span>
              {zikr.fadl}
            </div>
          )}
        </div>
      )}

      {/* Big Counter Button at Bottom */}
      <div className="pt-2 flex items-center justify-between">
        <span className="text-xs text-neutral-400 dark:text-neutral-500">
          {isCompleted ? 'أحسنت وتقبل الله منك' : 'اضغط على البطاقة للتسبيح'}
        </span>

        <div className="relative flex items-center justify-center">
          {/* Progress Ring */}
          <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={circleRadius}
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              className="text-neutral-200 dark:text-neutral-800"
            />
            <circle
              cx="32"
              cy="32"
              r={circleRadius}
              stroke="currentColor"
              strokeWidth="4.5"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={`transition-all duration-300 ${
                isCompleted ? 'text-emerald-500' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            />
          </svg>

          {/* Inner Counter Badge */}
          <div
            className={`absolute w-12 h-12 rounded-full flex flex-col items-center justify-center transition-transform active:scale-90 ${
              isCompleted
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
            }`}
          >
            {isCompleted ? (
              <Check className="w-6 h-6 stroke-[3]" />
            ) : (
              <>
                <span className="text-base font-black leading-none">{remaining}</span>
                <span className="text-[9px] text-neutral-400 dark:text-neutral-400 leading-none mt-0.5">
                  باقي
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Play, Pause, SkipForward, SkipBack, Square, Volume2, BookOpen } from 'lucide-react';
import { useQuranAudio } from '../contexts/QuranAudioContext';

interface GlobalQuranPlayerProps {
  onOpenSurah?: (surahNumber: number, ayahNumber?: number) => void;
}

export const GlobalQuranPlayer: React.FC<GlobalQuranPlayerProps> = ({ onOpenSurah }) => {
  const {
    isPlaying,
    currentSurahNumber,
    currentSurahName,
    currentAyahNumber,
    totalAyahs,
    selectedReciter,
    togglePlayPause,
    nextAyah,
    prevAyah,
    stopAudio,
  } = useQuranAudio();

  // If no audio is currently loaded or active, don't show
  if (currentSurahNumber === null) {
    return null;
  }

  const handleCardClick = () => {
    if (onOpenSurah && currentSurahNumber) {
      onOpenSurah(currentSurahNumber, currentAyahNumber ?? undefined);
    }
  };

  const isBasmalah = currentAyahNumber === 0;

  return (
    <div 
      className="fixed bottom-[68px] inset-x-0 z-40 px-3 max-w-md mx-auto pointer-events-none"
      dir="rtl"
    >
      <div 
        className="pointer-events-auto p-2.5 sm:p-3 rounded-3xl bg-neutral-900/95 dark:bg-neutral-950/95 text-white backdrop-blur-xl border border-emerald-500/30 shadow-[0_10px_35px_rgba(0,0,0,0.45)] flex items-center justify-between gap-2.5 animate-in slide-in-from-bottom duration-300 ring-1 ring-emerald-500/20"
      >
        {/* Reciter Avatar & Surah Info (Clickable to open Surah) */}
        <div 
          onClick={handleCardClick}
          className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition truncate max-w-[190px]"
          title="انقر لفتح المصحف"
        >
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-xs shadow-md">
              {selectedReciter.avatarText}
            </div>
            {isPlaying && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
            )}
          </div>

          <div className="truncate text-right">
            <div className="flex items-center gap-1 font-bold text-xs text-white truncate">
              <span>{currentSurahName}</span>
              {currentAyahNumber === null ? (
                <span className="text-emerald-400 text-[10px] font-bold bg-emerald-500/20 px-1.5 py-0.2 rounded-md">تلاوة متصلة كاملة</span>
              ) : isBasmalah ? (
                <span className="text-amber-400 text-[10px] font-bold bg-amber-500/20 px-1.5 py-0.2 rounded-md">البسملة</span>
              ) : (
                <span className="text-emerald-400 text-[10px] font-mono">({currentAyahNumber}/{totalAyahs})</span>
              )}
            </div>
            <span className="text-[10px] text-neutral-300 truncate block mt-0.5 font-medium">
              بصوت {selectedReciter.name}
            </span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={prevAyah}
            disabled={currentAyahNumber !== null && (isBasmalah || (currentAyahNumber <= 1 && (currentSurahNumber === 1 || currentSurahNumber === 9)))}
            className="p-1.5 rounded-xl text-neutral-300 hover:text-white disabled:opacity-30 active:scale-95 transition"
            title={currentAyahNumber === null ? 'رجوع 15 ثانية للخلف' : 'الآية السابقة'}
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            onClick={togglePlayPause}
            className="w-9 h-9 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition"
            title={isPlaying ? 'إيقاف مؤقت' : 'متابعة التلاوة'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            onClick={nextAyah}
            disabled={currentAyahNumber !== null && currentAyahNumber >= totalAyahs}
            className="p-1.5 rounded-xl text-neutral-300 hover:text-white disabled:opacity-30 active:scale-95 transition"
            title={currentAyahNumber === null ? 'تقديم 15 ثانية للأمام' : 'الآية التالية'}
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={stopAudio}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-rose-400 active:scale-95 transition mr-0.5"
            title="إيقاف التلاوة"
          >
            <Square className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

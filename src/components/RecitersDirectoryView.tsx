import React, { useState, useRef } from 'react';
import { 
  Volume2, 
  Check, 
  Play, 
  Pause, 
  Sparkles, 
  UserCheck, 
  Music,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import { QuranReciter } from '../types/quran';
import { QURAN_RECITERS, getAyahAudioUrl } from '../data/quranReciters';
import { useQuranAudio } from '../contexts/QuranAudioContext';
import { sound, triggerHaptic } from '../utils/haptics';

interface RecitersDirectoryViewProps {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onOpenSurahList: () => void;
}

export const RecitersDirectoryView: React.FC<RecitersDirectoryViewProps> = ({
  soundEnabled,
  vibrationEnabled,
  onOpenSurahList,
}) => {
  const { selectedReciter, setReciter } = useQuranAudio();
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const handleSelect = (reciter: QuranReciter) => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    setReciter(reciter);
  };

  const handleTogglePreview = (reciter: QuranReciter, e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playTap(soundEnabled);

    if (previewingId === reciter.id) {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
      setPreviewingId(null);
      return;
    }

    // Play Al-Fatihah Ayah 1 (Bismillah) or Ayah 2 as a quick voice sample
    const sampleUrl = getAyahAudioUrl(1, 1, reciter);

    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
    }

    previewAudioRef.current.src = sampleUrl;
    previewAudioRef.current.onended = () => setPreviewingId(null);
    previewAudioRef.current.onerror = () => setPreviewingId(null);

    previewAudioRef.current.play()
      .then(() => setPreviewingId(reciter.id))
      .catch(() => setPreviewingId(null));
  };

  return (
    <div className="space-y-4 text-right pb-24" dir="rtl">
      
      {/* Active Sheikh Hero Banner */}
      <div className="rounded-3xl p-5 bg-gradient-to-br from-emerald-800 via-teal-900 to-neutral-900 text-white shadow-xl relative overflow-hidden border border-emerald-500/30">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-amber-300 text-xs font-bold border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              القارئ النشط للتلاوة حالياً
            </span>

            <h2 className="text-xl sm:text-2xl font-black mt-2 font-cairo">
              {selectedReciter.name}
            </h2>

            <span className="text-xs text-emerald-200 mt-1 block">
              {selectedReciter.country} • جميع السور والآيات ستعمل بصوته
            </span>

            <div className="pt-3">
              <button
                onClick={onOpenSurahList}
                className="px-4 py-2 rounded-2xl bg-white text-emerald-900 text-xs font-bold shadow-md hover:bg-emerald-50 transition active:scale-95 flex items-center gap-1.5"
              >
                <span>فتح فهرس السور والاستماع</span>
                <span>←</span>
              </button>
            </div>
          </div>

          <div className="w-16 h-16 rounded-3xl bg-white/10 border border-white/15 backdrop-blur-md flex items-center justify-center text-amber-300 font-black text-lg shadow-inner shrink-0">
            {selectedReciter.avatarText}
          </div>
        </div>
      </div>

      {/* Reciters List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-xs sm:text-sm text-neutral-900 dark:text-white">
            اختر قارئك المفضل ({QURAN_RECITERS.length} شيوخ متاحين)
          </h3>
          <span className="text-[11px] text-neutral-400">انقر للتعيين أو للاستماع لعينة</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {QURAN_RECITERS.map(reciter => {
            const isSelected = selectedReciter.id === reciter.id;
            const isPreviewing = previewingId === reciter.id;

            return (
              <div
                key={reciter.id}
                onClick={() => handleSelect(reciter)}
                className={`p-4 rounded-3xl border transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-500 shadow-sm ring-2 ring-emerald-500/25'
                    : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 hover:border-emerald-500/50 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 transition-all ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    {reciter.avatarText}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-xs sm:text-sm text-neutral-900 dark:text-white">
                        {reciter.name}
                      </h4>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                      <MapPin className="w-3 h-3 text-neutral-400" />
                      <span>{reciter.country}</span>
                    </div>
                  </div>
                </div>

                {/* Right controls: Sample Audio + Selection pill */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleTogglePreview(reciter, e)}
                    className={`py-1.5 px-3 rounded-2xl text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 ${
                      isPreviewing
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                    }`}
                    title="استماع لعينة صوتية من التلاوة"
                  >
                    {isPreviewing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span className="text-[11px]">{isPreviewing ? 'إيقاف' : 'عينة صوت'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelect(reciter)}
                    className={`px-3 py-1.5 rounded-2xl text-xs font-bold transition active:scale-95 ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    {isSelected ? 'مُختار ✓' : 'اختيار'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

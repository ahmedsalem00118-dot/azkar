import React from 'react';
import { X, Check, Volume2, UserCheck } from 'lucide-react';
import { QuranReciter } from '../types/quran';
import { QURAN_RECITERS } from '../data/quranReciters';
import { sound, triggerHaptic } from '../utils/haptics';

interface ReciterSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedReciter: QuranReciter;
  onSelectReciter: (reciter: QuranReciter) => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const ReciterSelectorModal: React.FC<ReciterSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedReciter,
  onSelectReciter,
  soundEnabled,
  vibrationEnabled,
}) => {
  if (!isOpen) return null;

  const handleSelect = (reciter: QuranReciter) => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    onSelectReciter(reciter);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      dir="rtl"
    >
      <div 
        className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-t-[36px] sm:rounded-3xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden text-right"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Volume2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                اختر القارئ
              </h2>
              <span className="text-[11px] text-neutral-400">استمع للتلاوة بأصوات كبار القراء</span>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Reciters List */}
        <div className="p-4 space-y-2 overflow-y-auto no-scrollbar">
          {QURAN_RECITERS.map(reciter => {
            const isSelected = reciter.id === selectedReciter.id;

            return (
              <div
                key={reciter.id}
                onClick={() => handleSelect(reciter)}
                className={`p-3.5 rounded-2xl border transition flex items-center justify-between cursor-pointer active:scale-[0.99] ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-500 ring-1 ring-emerald-500/30'
                    : 'bg-neutral-50 dark:bg-neutral-800/60 border-neutral-200/80 dark:border-neutral-800 hover:border-emerald-400/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    {reciter.avatarText}
                  </div>

                  <div>
                    <h3 className="font-bold text-xs sm:text-sm text-neutral-900 dark:text-white">
                      {reciter.name}
                    </h3>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 block mt-0.5">
                      {reciter.country}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                      <Check className="w-3 h-3 stroke-[3]" />
                      مُحدد
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

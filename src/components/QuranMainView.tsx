import React, { useState } from 'react';
import { BookOpen, Users, Volume2, Sparkles } from 'lucide-react';
import { QuranIndexView } from './QuranIndexView';
import { SurahReader } from './SurahReader';
import { RecitersDirectoryView } from './RecitersDirectoryView';
import { MushafPageViewer } from './MushafPageViewer';
import { useQuranAudio } from '../contexts/QuranAudioContext';
import { getQuranBookmark } from '../utils/quranApi';
import { sound, triggerHaptic } from '../utils/haptics';

interface QuranMainViewProps {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  openedSurahNumber?: number | null;
  openedAyahNumber?: number;
  onClearOpenedSurah?: () => void;
}

export const QuranMainView: React.FC<QuranMainViewProps> = ({
  soundEnabled,
  vibrationEnabled,
  openedSurahNumber,
  openedAyahNumber,
  onClearOpenedSurah,
}) => {
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number | null>(openedSurahNumber || null);
  const [targetAyahNumber, setTargetAyahNumber] = useState<number | undefined>(openedAyahNumber);
  const [mushafPageNumber, setMushafPageNumber] = useState<number | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'surahs' | 'reciters'>('surahs');
  const { selectedReciter } = useQuranAudio();

  // If external open requested (e.g. from global audio player)
  React.useEffect(() => {
    if (openedSurahNumber) {
      setSelectedSurahNumber(openedSurahNumber);
      setTargetAyahNumber(openedAyahNumber);
      setMushafPageNumber(null);
      onClearOpenedSurah?.();
    }
  }, [openedSurahNumber, openedAyahNumber]);

  const handleSelectSurah = (surahNumber: number, ayahNumber?: number) => {
    setSelectedSurahNumber(surahNumber);
    setTargetAyahNumber(ayahNumber);
    setMushafPageNumber(null);
  };

  const handleOpenMushafPage = (pageNumber: number) => {
    sound.playPageFlip(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    setMushafPageNumber(pageNumber);
    setSelectedSurahNumber(null);
  };

  const handleBackToIndex = () => {
    setSelectedSurahNumber(null);
    setTargetAyahNumber(undefined);
    setMushafPageNumber(null);
  };

  // 1. If currently in Physical Madinah Mushaf Page Mode (3D Page Flip)
  if (mushafPageNumber !== null) {
    return (
      <MushafPageViewer
        initialPage={mushafPageNumber}
        onBackToIndex={handleBackToIndex}
        onSwitchToTextView={(surahNum, ayahNum) => {
          setMushafPageNumber(null);
          setSelectedSurahNumber(surahNum);
          setTargetAyahNumber(ayahNum);
        }}
        soundEnabled={soundEnabled}
        vibrationEnabled={vibrationEnabled}
      />
    );
  }

  // 2. If reading a specific Surah in text mode
  if (selectedSurahNumber !== null) {
    return (
      <SurahReader
        surahNumber={selectedSurahNumber}
        initialAyahNumber={targetAyahNumber}
        onBack={handleBackToIndex}
        onNavigateSurah={(nextNum) => {
          setSelectedSurahNumber(nextNum);
          setTargetAyahNumber(undefined);
        }}
        onOpenMushafPage={handleOpenMushafPage}
        soundEnabled={soundEnabled}
        vibrationEnabled={vibrationEnabled}
      />
    );
  }

  // 3. Main Quran Hub (Fihris & Reciters & Direct Mushaf access)
  return (
    <div className="flex-1 flex flex-col w-full max-w-2xl mx-auto p-4 space-y-4" dir="rtl">
      
      {/* Prominent Quick Access Bar for Physical Mushaf & Subtabs */}
      <div className="flex bg-neutral-200/80 dark:bg-neutral-800 p-1 rounded-2xl shadow-2xs gap-1">
        <button
          onClick={() => {
            sound.playTap(soundEnabled);
            setActiveSubTab('surahs');
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 ${
            activeSubTab === 'surahs'
              ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>فهرس السور والورد</span>
        </button>

        <button
          onClick={() => {
            const bookmark = getQuranBookmark();
            handleOpenMushafPage(bookmark?.page || 1);
          }}
          className="flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 dark:text-amber-300 border border-amber-500/30"
          title="فتح صفحات مصحف المدينة المنورة مع تأثير التقليب ثلاثي الأبعاد"
        >
          <span className="text-base">📖</span>
          <span>المصحف الورقي</span>
          <span className="text-[10px] bg-amber-500 text-neutral-950 px-1.5 py-0.2 rounded font-bold">
            تقليب حقيقي
          </span>
        </button>

        <button
          onClick={() => {
            sound.playTap(soundEnabled);
            triggerHaptic('light', vibrationEnabled);
            setActiveSubTab('reciters');
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 relative ${
            activeSubTab === 'reciters'
              ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="hidden sm:inline">القراء</span>
          <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-bold">
            {selectedReciter.avatarText}
          </span>
        </button>
      </div>

      {/* Tab 1: Surahs Index & Wird View */}
      {activeSubTab === 'surahs' && (
        <QuranIndexView
          onSelectSurah={handleSelectSurah}
          onOpenMushafPage={handleOpenMushafPage}
          soundEnabled={soundEnabled}
          vibrationEnabled={vibrationEnabled}
        />
      )}

      {/* Tab 2: Reciters Directory View */}
      {activeSubTab === 'reciters' && (
        <RecitersDirectoryView
          soundEnabled={soundEnabled}
          vibrationEnabled={vibrationEnabled}
          onOpenSurahList={() => setActiveSubTab('surahs')}
        />
      )}

    </div>
  );
};

import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { QuranReciter } from '../types/quran';
import { getSelectedReciter, saveSelectedReciter, getAyahAudioUrl, getFullSurahAudioUrl } from '../data/quranReciters';

interface QuranAudioContextType {
  isPlaying: boolean;
  currentSurahNumber: number | null;
  currentSurahName: string;
  currentAyahNumber: number | null;
  totalAyahs: number;
  selectedReciter: QuranReciter;
  isPlayingFullSurah: boolean;
  error: string | null;
  playAyah: (surahNumber: number, surahName: string, ayahNumber: number, totalAyahs: number, isFullSurah?: boolean, reciter?: QuranReciter) => void;
  playFullSurah: (surahNumber: number, surahName: string, totalAyahs: number) => void;
  togglePlayPause: () => void;
  nextAyah: () => void;
  prevAyah: () => void;
  stopAudio: () => void;
  setReciter: (reciter: QuranReciter) => void;
}

const QuranAudioContext = createContext<QuranAudioContextType | undefined>(undefined);

export const QuranAudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSurahNumber, setCurrentSurahNumber] = useState<number | null>(null);
  const [currentSurahName, setCurrentSurahName] = useState<string>('');
  const [currentAyahNumber, setCurrentAyahNumber] = useState<number | null>(null);
  const [totalAyahs, setTotalAyahs] = useState<number>(0);
  const [isPlayingFullSurah, setIsPlayingFullSurah] = useState(false);
  const [selectedReciter, setSelectedReciter] = useState<QuranReciter>(getSelectedReciter);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Keep state in refs for audio event callbacks
  const stateRef = useRef({
    isPlaying,
    currentSurahNumber,
    currentSurahName,
    currentAyahNumber,
    totalAyahs,
    isPlayingFullSurah,
    selectedReciter,
  });

  useEffect(() => {
    stateRef.current = {
      isPlaying,
      currentSurahNumber,
      currentSurahName,
      currentAyahNumber,
      totalAyahs,
      isPlayingFullSurah,
      selectedReciter,
    };
  }, [isPlaying, currentSurahNumber, currentSurahName, currentAyahNumber, totalAyahs, isPlayingFullSurah, selectedReciter]);

  // Initialize Audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    audio.onended = () => {
      const { currentSurahNumber, currentSurahName, currentAyahNumber, totalAyahs, isPlayingFullSurah, selectedReciter } = stateRef.current;
      
      // When playing uninterrupted full surah, finish when the track ends
      if (isPlayingFullSurah) {
        setIsPlaying(false);
        setIsPlayingFullSurah(false);
      } else if (currentSurahNumber && currentAyahNumber !== null) {
        // Individual ayah mode
        if (currentAyahNumber === 0) {
          playAyahInternal(currentSurahNumber, currentSurahName, 1, totalAyahs, false, selectedReciter);
        } else if (currentAyahNumber < totalAyahs) {
          playAyahInternal(currentSurahNumber, currentSurahName, currentAyahNumber + 1, totalAyahs, false, selectedReciter);
        } else {
          setIsPlaying(false);
        }
      } else {
        setIsPlaying(false);
        setIsPlayingFullSurah(false);
      }
    };

    audio.onerror = () => {
      setError('تعذر تشغيل الصوت للتلاوة، يرجى التحقق من الاتصال بالإنترنت');
      setIsPlaying(false);
      setIsPlayingFullSurah(false);
    };

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Update MediaSession API for lock-screen & background playback
  useEffect(() => {
    if (typeof window !== 'undefined' && 'mediaSession' in navigator) {
      if (currentSurahNumber) {
        const trackTitle = isPlayingFullSurah
          ? `سورة ${currentSurahName} (تلاوة كاملة متصلة)`
          : currentAyahNumber === 0 
            ? `سورة ${currentSurahName} - البسملة` 
            : `سورة ${currentSurahName} - آية ${currentAyahNumber}`;

        navigator.mediaSession.metadata = new MediaMetadata({
          title: trackTitle,
          artist: selectedReciter.name,
          album: 'القرآن الكريم • اذكر الله',
          artwork: [
            { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' }
          ]
        });

        navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

        navigator.mediaSession.setActionHandler('play', () => {
          if (audioRef.current) {
            audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
          }
        });

        navigator.mediaSession.setActionHandler('pause', () => {
          if (audioRef.current) {
            audioRef.current.pause();
            setIsPlaying(false);
          }
        });

        navigator.mediaSession.setActionHandler('previoustrack', () => {
          prevAyah();
        });

        navigator.mediaSession.setActionHandler('nexttrack', () => {
          nextAyah();
        });

        navigator.mediaSession.setActionHandler('stop', () => {
          stopAudio();
        });
      }
    }
  }, [currentSurahNumber, currentSurahName, currentAyahNumber, selectedReciter, isPlaying, isPlayingFullSurah]);

  const playAyahInternal = (
    surahNumber: number,
    surahName: string,
    ayahNumber: number,
    surahTotalAyahs: number,
    isFullSurah = false,
    reciter = selectedReciter
  ) => {
    setError(null);
    setCurrentSurahNumber(surahNumber);
    setCurrentSurahName(surahName);
    setCurrentAyahNumber(ayahNumber);
    setTotalAyahs(surahTotalAyahs);
    setIsPlayingFullSurah(isFullSurah);

    const audioUrl = getAyahAudioUrl(surahNumber, ayahNumber, reciter);

    if (audioRef.current) {
      audioRef.current.src = audioUrl;
      audioRef.current.currentTime = 0;
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
          setError('تعذر تشغيل الآية، يرجى التحقق من الاتصال بالإنترنت');
        });
    }
  };

  const playAyah = useCallback((
    surahNumber: number,
    surahName: string,
    ayahNumber: number,
    surahTotalAyahs: number,
    isFullSurah = false,
    reciter = selectedReciter
  ) => {
    playAyahInternal(surahNumber, surahName, ayahNumber, surahTotalAyahs, isFullSurah, reciter);
  }, [selectedReciter]);

  /**
   * Continuous Full Surah Recitation without any pauses or stops between ayahs
   * Streams the complete surah MP3 from high quality CDN
   */
  const playFullSurah = useCallback((
    surahNumber: number,
    surahName: string,
    surahTotalAyahs: number
  ) => {
    setError(null);
    setCurrentSurahNumber(surahNumber);
    setCurrentSurahName(surahName);
    setCurrentAyahNumber(null); // Continuous full surah
    setTotalAyahs(surahTotalAyahs);
    setIsPlayingFullSurah(true);

    const fullSurahUrl = getFullSurahAudioUrl(surahNumber, selectedReciter);

    if (audioRef.current) {
      audioRef.current.src = fullSurahUrl;
      audioRef.current.currentTime = 0;
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
          setError('تعذر تشغيل التلاوة المتصلة للسورة');
        });
    }
  }, [selectedReciter]);

  const togglePlayPause = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [isPlaying]);

  const nextAyah = useCallback(() => {
    const { currentSurahNumber, currentSurahName, currentAyahNumber, totalAyahs, isPlayingFullSurah, selectedReciter } = stateRef.current;
    
    // In full surah continuous mode, next button moves forward by 15 seconds or next surah
    if (isPlayingFullSurah && currentSurahNumber) {
      if (audioRef.current) {
        audioRef.current.currentTime = Math.min(audioRef.current.duration || 0, audioRef.current.currentTime + 15);
      }
      return;
    }

    if (currentSurahNumber && currentAyahNumber !== null) {
      if (currentAyahNumber === 0) {
        playAyahInternal(currentSurahNumber, currentSurahName, 1, totalAyahs, false, selectedReciter);
      } else if (currentAyahNumber < totalAyahs) {
        playAyahInternal(currentSurahNumber, currentSurahName, currentAyahNumber + 1, totalAyahs, false, selectedReciter);
      }
    }
  }, [isPlayingFullSurah]);

  const prevAyah = useCallback(() => {
    const { currentSurahNumber, currentSurahName, currentAyahNumber, totalAyahs, isPlayingFullSurah, selectedReciter } = stateRef.current;
    
    // In full surah continuous mode, prev button rewinds by 15 seconds or restarts surah
    if (isPlayingFullSurah && currentSurahNumber) {
      if (audioRef.current) {
        audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 15);
      }
      return;
    }

    if (currentSurahNumber && currentAyahNumber !== null) {
      if (currentAyahNumber > 1) {
        playAyahInternal(currentSurahNumber, currentSurahName, currentAyahNumber - 1, totalAyahs, false, selectedReciter);
      } else if (currentAyahNumber === 1 && currentSurahNumber !== 1 && currentSurahNumber !== 9) {
        playAyahInternal(currentSurahNumber, currentSurahName, 0, totalAyahs, false, selectedReciter);
      }
    }
  }, [isPlayingFullSurah]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setIsPlayingFullSurah(false);
    setCurrentAyahNumber(null);
  }, []);

  const setReciter = useCallback((reciter: QuranReciter) => {
    setSelectedReciter(reciter);
    saveSelectedReciter(reciter.id);
    
    const { currentSurahNumber, currentSurahName, currentAyahNumber, totalAyahs, isPlayingFullSurah, isPlaying } = stateRef.current;
    if (isPlaying && currentSurahNumber) {
      if (isPlayingFullSurah) {
        // Seamlessly continue full surah stream with new reciter
        const currentTime = audioRef.current ? audioRef.current.currentTime : 0;
        const newUrl = getFullSurahAudioUrl(currentSurahNumber, reciter);
        if (audioRef.current) {
          audioRef.current.src = newUrl;
          audioRef.current.currentTime = currentTime;
          audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        }
      } else if (currentAyahNumber !== null) {
        playAyahInternal(currentSurahNumber, currentSurahName, currentAyahNumber, totalAyahs, false, reciter);
      }
    }
  }, []);

  return (
    <QuranAudioContext.Provider
      value={{
        isPlaying,
        currentSurahNumber,
        currentSurahName,
        currentAyahNumber,
        totalAyahs,
        selectedReciter,
        isPlayingFullSurah,
        error,
        playAyah,
        playFullSurah,
        togglePlayPause,
        nextAyah,
        prevAyah,
        stopAudio,
        setReciter,
      }}
    >
      {children}
    </QuranAudioContext.Provider>
  );
};

export const useQuranAudio = () => {
  const context = useContext(QuranAudioContext);
  if (!context) {
    throw new Error('useQuranAudio must be used within a QuranAudioProvider');
  }
  return context;
};

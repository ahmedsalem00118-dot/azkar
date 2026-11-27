/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { IOSHeader } from './components/IOSHeader';
import { IOSTabBar, MainTabType } from './components/IOSTabBar';
import { AzkarCategoryView } from './components/AzkarCategoryView';
import { QuranMainView } from './components/QuranMainView';
import { PrayerTimesView } from './components/PrayerTimesView';
import { DigitalTasbih } from './components/DigitalTasbih';
import { DailyTracker } from './components/DailyTracker';
import { FavoritesView } from './components/FavoritesView';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { SmartNotificationsModal } from './components/SmartNotificationsModal';
import { InAppNotificationBanner } from './components/InAppNotificationBanner';
import { PWAInstallGuide } from './components/PWAInstallGuide';
import { IPhoneFrame } from './components/IPhoneFrame';
import { GlobalQuranPlayer } from './components/GlobalQuranPlayer';
import { AbdelFattahDedicationBanner } from './components/AbdelFattahDedicationBanner';
import { AbdelFattahDedicationModal } from './components/AbdelFattahDedicationModal';
import { QuranAudioProvider } from './contexts/QuranAudioContext';
import { AzkarCategoryId, AppSettings, DayProgress, UserCustomZikr } from './types';
import { 
  recordAppActivity, 
  subscribeToNotifications, 
  checkAndDeliverScheduledNotification, 
  InAppNotificationPayload 
} from './utils/smartNotifications';
import { 
  getAppSettings, 
  saveAppSettings, 
  getDayProgress, 
  saveDayProgress, 
  getFavoriteIds, 
  toggleFavoriteId, 
  getCustomAzkar, 
  saveCustomAzkar,
  getFormattedDates,
  getTodayKey
} from './utils/storage';
import { AZKAR_ITEMS } from './data/azkarData';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTabType>('azkar');
  
  // Direct target surah navigation from floating audio player
  const [openedSurah, setOpenedSurah] = useState<{ surahNumber: number; ayahNumber?: number } | null>(null);

  // Choose sensible default category based on current time of day
  const [activeCategory, setActiveCategory] = useState<AzkarCategoryId>(() => {
    const { period } = getFormattedDates();
    if (period === 'morning') return 'sabah';
    if (period === 'evening') return 'masaa';
    if (period === 'night') return 'sleep';
    return 'sabah';
  });

  const [settings, setSettings] = useState<AppSettings>(getAppSettings);
  const [dayProgress, setDayProgress] = useState<DayProgress>(getDayProgress);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(getFavoriteIds);
  const [customAzkar, setCustomAzkar] = useState<UserCustomZikr[]>(getCustomAzkar);

  // Modals state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);
  const [isPWAGuideOpen, setIsPWAGuideOpen] = useState(false);
  const [isDedicationModalOpen, setIsDedicationModalOpen] = useState(false);
  
  // Floating In-App Smart Notification
  const [activeInAppNotification, setActiveInAppNotification] = useState<InAppNotificationPayload | null>(null);

  // 1. Record app activity on open/interaction and handle deep-link category from notification click
  useEffect(() => {
    recordAppActivity();

    // Check for direct category launch from notifications (e.g. /?category=sabah)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const catParam = urlParams.get('category');
      if (catParam === 'sabah' || catParam === 'masaa') {
        setActiveCategory(catParam as AzkarCategoryId);
        setActiveTab('azkar');
      }
    }

    // Subscribe to in-app smart notification triggers
    const unsubscribe = subscribeToNotifications((payload) => {
      setActiveInAppNotification(payload);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // 2. Scheduled smart notification checker (evaluates every minute)
  useEffect(() => {
    const checkSchedule = () => {
      const sabahItems = AZKAR_ITEMS.filter(z => z.category === 'sabah');
      const isMorningDone = sabahItems.length > 0 && sabahItems.every(z => dayProgress.completedZikrIds.includes(z.id));
      
      const masaaItems = AZKAR_ITEMS.filter(z => z.category === 'masaa');
      const isEveningDone = masaaItems.length > 0 && masaaItems.every(z => dayProgress.completedZikrIds.includes(z.id));

      checkAndDeliverScheduledNotification(isMorningDone, isEveningDone);
    };

    // Run once on load then every 60 seconds
    checkSchedule();
    const timer = setInterval(checkSchedule, 60000);
    return () => clearInterval(timer);
  }, [dayProgress.completedZikrIds]);

  // Dark mode class application
  const isDark = (() => {
    if (settings.theme === 'dark') return true;
    if (settings.theme === 'light') return false;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return true;
    }
    return false;
  })();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Persist settings
  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...partial };
      saveAppSettings(updated);
      return updated;
    });
  };

  const handleToggleTheme = () => {
    handleUpdateSettings({
      theme: isDark ? 'light' : 'dark',
    });
  };

  const handleToggleSound = () => {
    handleUpdateSettings({
      soundEnabled: !settings.soundEnabled,
    });
  };

  // Increment Zikr count
  const handleIncrementZikr = (zikrId: string) => {
    setDayProgress(prev => {
      const current = prev.zikrCounts[zikrId] || 0;
      const nextCount = current + 1;
      const newCounts = { ...prev.zikrCounts, [zikrId]: nextCount };
      
      const item = AZKAR_ITEMS.find(it => it.id === zikrId);
      let newCompleted = prev.completedZikrIds;
      if (item && nextCount >= item.count && !prev.completedZikrIds.includes(zikrId)) {
        newCompleted = [...prev.completedZikrIds, zikrId];
      }

      const updated = {
        ...prev,
        zikrCounts: newCounts,
        completedZikrIds: newCompleted,
      };
      saveDayProgress(updated);
      return updated;
    });
  };

  // Reset a single Zikr
  const handleResetZikr = (zikrId: string) => {
    setDayProgress(prev => {
      const newCounts = { ...prev.zikrCounts };
      delete newCounts[zikrId];
      const updated = {
        ...prev,
        zikrCounts: newCounts,
        completedZikrIds: prev.completedZikrIds.filter(id => id !== zikrId),
      };
      saveDayProgress(updated);
      return updated;
    });
  };

  // Reset all azkar in category
  const handleResetCategory = (catId: AzkarCategoryId) => {
    const catItems = AZKAR_ITEMS.filter(it => it.category === catId);
    const catItemIds = catItems.map(it => it.id);

    setDayProgress(prev => {
      const newCounts = { ...prev.zikrCounts };
      catItemIds.forEach(id => delete newCounts[id]);
      const updated = {
        ...prev,
        zikrCounts: newCounts,
        completedZikrIds: prev.completedZikrIds.filter(id => !catItemIds.includes(id)),
      };
      saveDayProgress(updated);
      return updated;
    });
  };

  // Reset all today's progress
  const handleResetTodayProgress = () => {
    const today = getTodayKey();
    const fresh: DayProgress = {
      date: today,
      completedZikrIds: [],
      zikrCounts: {},
      totalTasbihCount: 0,
    };
    setDayProgress(fresh);
    saveDayProgress(fresh);
  };

  // Increment total Tasbih count
  const handleUpdateTotalTasbih = (delta: number) => {
    setDayProgress(prev => {
      const updated = {
        ...prev,
        totalTasbihCount: prev.totalTasbihCount + delta,
      };
      saveDayProgress(updated);
      return updated;
    });
  };

  // Toggle favorite
  const handleToggleFavorite = (zikrId: string) => {
    const updated = toggleFavoriteId(zikrId);
    setFavoriteIds(updated);
  };

  // Add custom zikr
  const handleAddCustomZikr = (title: string, text: string, count: number) => {
    const newZikr: UserCustomZikr = {
      id: `custom_${Date.now()}`,
      title,
      text,
      count,
      createdAt: Date.now(),
    };
    const updated = [newZikr, ...customAzkar];
    setCustomAzkar(updated);
    saveCustomAzkar(updated);
  };

  // Delete custom zikr
  const handleDeleteCustomZikr = (id: string) => {
    const updated = customAzkar.filter(item => item.id !== id);
    setCustomAzkar(updated);
    saveCustomAzkar(updated);
  };

  const handleOpenSurahFromAudioPlayer = (surahNumber: number, ayahNumber?: number) => {
    setOpenedSurah({ surahNumber, ayahNumber });
    setActiveTab('quran');
  };

  const completedTodayCount = dayProgress.completedZikrIds.length;

  return (
    <QuranAudioProvider>
      <IPhoneFrame
        enabled={settings.showIPhoneFrame}
        onToggleFrame={() => handleUpdateSettings({ showIPhoneFrame: !settings.showIPhoneFrame })}
      >
        <div className="flex-1 flex flex-col w-full min-h-full bg-[#f2f2f7] dark:bg-black text-neutral-900 dark:text-neutral-100 transition-colors relative">
          
          {/* Gentle In-App Notification Banner */}
          <InAppNotificationBanner
            notification={activeInAppNotification}
            onDismiss={() => setActiveInAppNotification(null)}
            onNavigateToCategory={(cat) => {
              setActiveCategory(cat);
              setActiveTab('azkar');
            }}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
          />

          {/* iOS Navigation Header */}
          <IOSHeader
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenSearch={() => setIsSearchOpen(true)}
            soundEnabled={settings.soundEnabled}
            onToggleSound={handleToggleSound}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            onOpenDedication={() => setIsDedicationModalOpen(true)}
            onOpenNotifications={() => setIsNotificationsModalOpen(true)}
          />

          {/* Persistent Memorial & Ongoing Charity Banner for Mr. Abdel Fattah Salem */}
          <AbdelFattahDedicationBanner
            onOpenDedication={() => setIsDedicationModalOpen(true)}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
          />

          {/* Tab Content Router */}
          <main className="flex-1 flex flex-col w-full">
            {activeTab === 'azkar' && (
              <AzkarCategoryView
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
                dayZikrCounts={dayProgress.zikrCounts}
                onIncrementZikr={handleIncrementZikr}
                onResetZikr={handleResetZikr}
                onResetCategory={handleResetCategory}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
                fontSize={settings.fontSize}
                fontFamily={settings.fontFamily}
                soundEnabled={settings.soundEnabled}
                vibrationEnabled={settings.vibrationEnabled}
              />
            )}

            {activeTab === 'quran' && (
              <QuranMainView
                soundEnabled={settings.soundEnabled}
                vibrationEnabled={settings.vibrationEnabled}
                openedSurahNumber={openedSurah?.surahNumber}
                openedAyahNumber={openedSurah?.ayahNumber}
                onClearOpenedSurah={() => setOpenedSurah(null)}
              />
            )}

            {activeTab === 'prayer' && (
              <PrayerTimesView
                soundEnabled={settings.soundEnabled}
                vibrationEnabled={settings.vibrationEnabled}
              />
            )}

            {activeTab === 'tasbih' && (
              <DigitalTasbih
                soundEnabled={settings.soundEnabled}
                onToggleSound={handleToggleSound}
                vibrationEnabled={settings.vibrationEnabled}
                onUpdateTotalTasbih={handleUpdateTotalTasbih}
                todayTasbihTotal={dayProgress.totalTasbihCount}
              />
            )}

            {activeTab === 'favorites' && (
              <FavoritesView
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
                dayZikrCounts={dayProgress.zikrCounts}
                onIncrementZikr={handleIncrementZikr}
                onResetZikr={handleResetZikr}
                customAzkar={customAzkar}
                onAddCustomZikr={handleAddCustomZikr}
                onDeleteCustomZikr={handleDeleteCustomZikr}
                fontSize={settings.fontSize}
                fontFamily={settings.fontFamily}
                soundEnabled={settings.soundEnabled}
                vibrationEnabled={settings.vibrationEnabled}
              />
            )}
          </main>

          {/* Global Floating Quran Audio Player across all screens */}
          <GlobalQuranPlayer
            onOpenSurah={handleOpenSurahFromAudioPlayer}
          />

          {/* iOS Bottom Tab Bar */}
          <IOSTabBar
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
            completedTodayCount={completedTodayCount}
          />

          {/* Search Modal */}
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            dayZikrCounts={dayProgress.zikrCounts}
            onIncrementZikr={handleIncrementZikr}
            onResetZikr={handleResetZikr}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            fontSize={settings.fontSize}
            fontFamily={settings.fontFamily}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
          />

          {/* Settings Modal */}
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetTodayProgress={handleResetTodayProgress}
            onOpenPWAGuide={() => {
              setIsSettingsOpen(false);
              setIsPWAGuideOpen(true);
            }}
            onOpenNotifications={() => {
              setIsSettingsOpen(false);
              setIsNotificationsModalOpen(true);
            }}
          />

          {/* Smart Notifications Modal */}
          <SmartNotificationsModal
            isOpen={isNotificationsModalOpen}
            onClose={() => setIsNotificationsModalOpen(false)}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
          />

          {/* iOS Safari PWA Install Instructions Modal */}
          <PWAInstallGuide
            isOpen={isPWAGuideOpen}
            onClose={() => setIsPWAGuideOpen(false)}
          />

          {/* Dedication & Memorial Modal for Mr. Abdel Fattah Salem */}
          <AbdelFattahDedicationModal
            isOpen={isDedicationModalOpen}
            onClose={() => setIsDedicationModalOpen(false)}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
          />

        </div>
      </IPhoneFrame>
    </QuranAudioProvider>
  );
}

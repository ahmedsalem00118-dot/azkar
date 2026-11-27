import React from 'react';
import { BookOpen, BookText, Disc3, Clock, Bookmark } from 'lucide-react';
import { sound, triggerHaptic } from '../utils/haptics';

export type MainTabType = 'azkar' | 'quran' | 'prayer' | 'tasbih' | 'favorites';

interface IOSTabBarProps {
  activeTab: MainTabType;
  onChangeTab: (tab: MainTabType) => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  completedTodayCount: number;
}

export const IOSTabBar: React.FC<IOSTabBarProps> = ({
  activeTab,
  onChangeTab,
  soundEnabled,
  vibrationEnabled,
}) => {
  const tabs = [
    {
      id: 'azkar' as MainTabType,
      label: 'الأذكار',
      icon: BookOpen,
    },
    {
      id: 'quran' as MainTabType,
      label: 'المصحف',
      icon: BookText,
    },
    {
      id: 'prayer' as MainTabType,
      label: 'الصلاة',
      icon: Clock,
      badge: 'جديد',
    },
    {
      id: 'tasbih' as MainTabType,
      label: 'السبحة',
      icon: Disc3,
    },
    {
      id: 'favorites' as MainTabType,
      label: 'المفضلة',
      icon: Bookmark,
    },
  ];

  const handleSelect = (tab: MainTabType) => {
    if (tab !== activeTab) {
      sound.playTap(soundEnabled);
      triggerHaptic('light', vibrationEnabled);
      onChangeTab(tab);
    }
  };

  return (
    <nav className="sticky bottom-0 z-30 w-full bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border-t border-neutral-200/70 dark:border-neutral-800/80 px-1 py-1.5 transition-colors pb-[max(env(safe-area-inset-bottom,0px),6px)]">
      <div className="max-w-md mx-auto grid grid-cols-5 gap-0.5">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => handleSelect(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 ${
                    isActive ? 'scale-110 stroke-[2.5]' : 'scale-100 stroke-[1.8]'
                  }`}
                />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 px-1 rounded-full text-[9px] bg-emerald-600 text-white font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] mt-0.5 tracking-tight">{tab.label}</span>
              {isActive && (
                <div className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

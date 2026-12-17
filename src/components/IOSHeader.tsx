import React from 'react';
import { Settings, Search, Volume2, VolumeX, Moon, Sun, Heart, Bell } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { getFormattedDates } from '../utils/storage';

interface IOSHeaderProps {
  onOpenSettings: () => void;
  onOpenSearch: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenDedication?: () => void;
  onOpenNotifications?: () => void;
}

export const IOSHeader: React.FC<IOSHeaderProps> = ({
  onOpenSettings,
  onOpenSearch,
  soundEnabled,
  onToggleSound,
  isDark,
  onToggleTheme,
  onOpenDedication,
  onOpenNotifications,
}) => {
  const { gregorianStr, hijriStr, greeting } = getFormattedDates();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl border-b border-neutral-200/80 dark:border-neutral-800 px-3.5 pt-[max(env(safe-area-inset-top,0px),10px)] pb-2.5 transition-colors shadow-xs">
      <div className="flex items-center justify-between gap-2 max-w-2xl mx-auto w-full">
        {/* Right / Greeting & Islamic Date & Dedication Tagline (RTL) */}
        <div className="flex flex-col text-right truncate">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 leading-tight">
              {hijriStr} • {gregorianStr}
            </span>
            <button
              onClick={onOpenDedication}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-900 dark:text-amber-200 border border-amber-500/30 text-[9px] font-bold hover:bg-amber-500/25 transition active:scale-95"
              title="صدقة جارية على روح والدي عبد الفتاح أمين سالم - انقر لقراءة الدعاء"
            >
              <Heart className="w-2.5 h-2.5 fill-amber-500 text-amber-600 shrink-0" />
              <span>صدقة جارية لعبد الفتاح أمين سالم</span>
            </button>
          </div>
          <h1 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-snug mt-0.5 truncate">
            {greeting}
          </h1>
        </div>

        {/* Left / Quick iOS Action Icons */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <button
            onClick={onOpenDedication}
            aria-label="دعاء لعبد الفتاح أمين سالم"
            className="p-1.5 sm:p-2 rounded-full text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-neutral-800 active:scale-95 transition"
            title="دعاء صدقة جارية لعبد الفتاح أمين سالم"
          >
            <Heart className="w-4 h-4 fill-amber-500/30" />
          </button>

          {/* Smart Notifications Bell Button */}
          {onOpenNotifications && (
            <button
              onClick={onOpenNotifications}
              aria-label="التنبيهات الذكية"
              className="p-1.5 sm:p-2 rounded-full text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-neutral-800 active:scale-95 transition relative"
              title="نظام التنبيهات الذكي لأذكار الصباح والمساء"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full" />
            </button>
          )}

          <PWAInstallButton compact showIOSGuideButton={false} />

          <button
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
            className="p-2 rounded-full text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition"
            title={soundEnabled ? 'الصوت مفعّل' : 'الصوت مكتوم'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-neutral-400" />
            )}
          </button>

          <button
            onClick={onToggleTheme}
            aria-label="تبديل المظهر"
            className="p-2 rounded-full text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition"
            title="تبديل المظهر"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-neutral-600" />
            )}
          </button>

          <button
            onClick={onOpenSearch}
            aria-label="بحث في الأذكار"
            className="p-2 rounded-full text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition"
            title="بحث في الأذكار"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenSettings}
            aria-label="الإعدادات"
            className="p-2 rounded-full text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition"
            title="الإعدادات"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

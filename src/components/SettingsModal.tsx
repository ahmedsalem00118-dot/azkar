import React from 'react';
import { X, Volume2, Vibrate, Moon, Sun, Monitor, Type, RotateCcw, Smartphone, ShieldCheck, Heart, Bell } from 'lucide-react';
import { AppSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onResetTodayProgress: () => void;
  onOpenPWAGuide: () => void;
  onOpenNotifications?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetTodayProgress,
  onOpenPWAGuide,
  onOpenNotifications,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md rounded-t-[32px] sm:rounded-3xl bg-[#f2f2f7] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        dir="rtl"
      >
        {/* iOS Grabber handle */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-neutral-300 dark:bg-neutral-700 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 border-b border-neutral-200/60 dark:border-neutral-800">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">إعدادات التطبيق</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Settings Groups */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          
          {/* Group 1: Appearance & Theme */}
          <div>
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
              المظهر والشاشة
            </span>
            <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-700/60">
              
              {/* Theme Selector */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Moon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    نمط المظهر
                  </span>
                </div>

                <div className="flex rounded-xl bg-neutral-100 dark:bg-neutral-900 p-0.5 text-xs font-bold">
                  <button
                    onClick={() => onUpdateSettings({ theme: 'light' })}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      settings.theme === 'light'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    فاتح
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ theme: 'dark' })}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      settings.theme === 'dark'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-400 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    داكن
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ theme: 'system' })}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      settings.theme === 'system'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-500 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    تلقائي
                  </button>
                </div>
              </div>

              {/* iPhone Frame Simulator Toggle */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                      إطار هاتف الآيفون (iPhone 16 Pro)
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      محاكاة شكل الآيفون مع الجزيرة التفاعلية
                    </span>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={settings.showIPhoneFrame}
                  onChange={e => onUpdateSettings({ showIPhoneFrame: e.target.checked })}
                  className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Group 2: Typography */}
          <div>
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
              الخطوط وحجم النص
            </span>
            <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-700/60">
              
              {/* Font Type */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-600 flex items-center justify-center">
                    <Type className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    نوع الخط
                  </span>
                </div>

                <div className="flex rounded-xl bg-neutral-100 dark:bg-neutral-900 p-0.5 text-xs font-bold">
                  <button
                    onClick={() => onUpdateSettings({ fontFamily: 'cairo' })}
                    className={`px-3 py-1 rounded-lg transition ${
                      settings.fontFamily === 'cairo'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    عصري (Cairo)
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ fontFamily: 'amiri' })}
                    className={`px-3 py-1 rounded-lg font-amiri transition ${
                      settings.fontFamily === 'amiri'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    عثماني (أميري)
                  </button>
                </div>
              </div>

              {/* Font Size */}
              <div className="p-3.5 flex items-center justify-between">
                <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  حجم النص
                </span>

                <div className="flex rounded-xl bg-neutral-100 dark:bg-neutral-900 p-0.5 text-xs font-bold">
                  {(['sm', 'md', 'lg', 'xl'] as const).map(size => {
                    const label = { sm: 'صغير', md: 'متوسط', lg: 'كبير', xl: 'أكبر' }[size];
                    return (
                      <button
                        key={size}
                        onClick={() => onUpdateSettings({ fontSize: size })}
                        className={`px-2.5 py-1 rounded-lg transition ${
                          settings.fontSize === size
                            ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm'
                            : 'text-neutral-500'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Group 3: Sound & Haptics */}
          <div>
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
              التفاعل والأصوات
            </span>
            <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-700/60">
              
              {/* Sound */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                      المؤثرات الصوتية
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      صوت النقر الهادئ ونغمة إتمام الذكر
                    </span>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={e => onUpdateSettings({ soundEnabled: e.target.checked })}
                  className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                />
              </div>

              {/* Vibration */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
                    <Vibrate className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                      الاهتزاز اللمسي (Haptic)
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      اهتزاز نبضي خفيف عند كل تسبيحة
                    </span>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={settings.vibrationEnabled}
                  onChange={e => onUpdateSettings({ vibrationEnabled: e.target.checked })}
                  className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Group 4: Smart Notifications */}
          {onOpenNotifications && (
            <div>
              <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
                التنبيهات والأذكار الذكية
              </span>
              <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden">
                <div className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                        تنبيهات أذكار الصباح والمساء
                      </span>
                      <span className="text-[10px] text-neutral-400">
                        تنبيه لطيف ذكي في أوقاتها المناسبة إذا لم تفتح التطبيق
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenNotifications();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs active:scale-95 shrink-0"
                  >
                    ضبط المواعيد
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Group 5: Data & Reset */}
          <div>
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
              إدارة الورد اليومي
            </span>
            <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden">
              <button
                onClick={() => {
                  if (confirm('هل تريد بالتأكيد إعادة تصفير تقدم أذكار اليوم؟')) {
                    onResetTodayProgress();
                    alert('تمت إعادة ضبط أذكار اليوم بنجاح.');
                  }
                }}
                className="w-full p-3.5 flex items-center justify-between text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition text-right"
              >
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="w-4 h-4" />
                  <span className="text-xs sm:text-sm font-semibold">إعادة تصفير إنجاز اليوم</span>
                </div>
              </button>
            </div>
          </div>

          {/* Group 5: PWA & Info */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/20 text-center space-y-2">
            <h4 className="font-bold text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
              تطبيق أذكار المسلم للايفون
            </h4>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              تطبيق إسلامي مجاني بالكامل لوجه الله تعالى، خالي من أي إعلانات، ويعمل 100% بدون اتصال بالإنترنت.
            </p>
            <div className="pt-1 flex justify-center">
              <button
                onClick={onOpenPWAGuide}
                className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
              >
                طريقة التثبيت على الآيفون
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Bell, 
  Sun, 
  Moon, 
  Check, 
  Clock, 
  Volume2, 
  Sparkles, 
  ShieldCheck, 
  AlertCircle, 
  Send,
  Heart,
  Smartphone
} from 'lucide-react';
import { 
  SmartNotificationSettings, 
  getSmartNotificationSettings, 
  saveSmartNotificationSettings, 
  getNotificationPermissionStatus, 
  requestNotificationPermission, 
  sendTestNotification,
  isNotificationSupported 
} from '../utils/smartNotifications';
import { sound, triggerHaptic } from '../utils/haptics';

interface SmartNotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const SmartNotificationsModal: React.FC<SmartNotificationsModalProps> = ({
  isOpen,
  onClose,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [settings, setSettings] = useState<SmartNotificationSettings>(getSmartNotificationSettings);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [testSentType, setTestSentType] = useState<'morning' | 'evening' | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSettings(getSmartNotificationSettings());
      setPermission(getNotificationPermissionStatus());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUpdate = (partial: Partial<SmartNotificationSettings>) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    const updated = { ...settings, ...partial };
    setSettings(updated);
    saveSmartNotificationSettings(updated);
  };

  const handleRequestPermission = async () => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    const status = await requestNotificationPermission();
    setPermission(status);
    if (status === 'granted') {
      sound.playComplete(soundEnabled);
      triggerHaptic('success', vibrationEnabled);
    }
  };

  const handleTestNotification = async (type: 'morning' | 'evening') => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    setTestSentType(type);
    await sendTestNotification(type);
    setTimeout(() => {
      setTestSentType(null);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg rounded-t-[32px] sm:rounded-3xl bg-[#f2f2f7] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        dir="rtl"
      >
        {/* iOS Grabber handle */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-neutral-300 dark:bg-neutral-700 rounded-full" />
        </div>

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 pb-3 border-b border-neutral-200/80 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-sm">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-white leading-tight">
                نظام التنبيهات الذكي
              </h2>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                تنبيه لطيف لأذكار الصباح والمساء في أوقاتها
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              onClose();
            }}
            className="p-1.5 rounded-full bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* Browser Permission Card */}
          <div className={`p-4 rounded-2xl border transition-all ${
            permission === 'granted'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200'
              : permission === 'denied'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-200'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200'
          }`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {permission === 'granted' ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : permission === 'denied' ? (
                  <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                ) : (
                  <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                )}

                <div>
                  <h3 className="text-xs sm:text-sm font-bold">
                    {permission === 'granted'
                      ? 'إذن التنبيهات مفعّل بنجاح ✓'
                      : permission === 'denied'
                      ? 'إذن الإشعارات محظور في المتصفح'
                      : 'إذن الإشعارات مطلوب للعمل في الخلفية'}
                  </h3>
                  <p className="text-[11px] opacity-80 mt-0.5 leading-relaxed">
                    {permission === 'granted'
                      ? 'ستصلك التنبيهات اللطيفة في مواعيدها المحددة حتى إذا لم تفتح التطبيق.'
                      : permission === 'denied'
                      ? 'يرجى السماح بالإشعارات من شريط العنوان بالمتصفح لتلقي التنبيهات التلقائية.'
                      : 'انقر على الزر لتفعيل إشعارات المتصفح حتى يتمكن التطبيق من تذكيرك بالصباح والمساء.'}
                  </p>
                </div>
              </div>

              {permission !== 'granted' && isNotificationSupported() && (
                <button
                  onClick={handleRequestPermission}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 transition shadow-sm active:scale-95"
                >
                  تفعيل الآن
                </button>
              )}
            </div>
          </div>

          {/* Master Toggle */}
          <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-100 block">
                  تشغيل نظام التنبيهات الذكي
                </span>
                <span className="text-[11px] text-neutral-400">
                  إرسال تذكير في مواعيد أذكار الصباح والمساء
                </span>
              </div>
            </div>

            <button
              onClick={() => handleUpdate({ enabled: !settings.enabled })}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors duration-200 ease-in-out cursor-pointer ${
                settings.enabled ? 'bg-emerald-600' : 'bg-neutral-300 dark:bg-neutral-700'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out ${
                  settings.enabled ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Morning & Evening Cards */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-neutral-400 dark:text-neutral-500 mr-2 block">
              مواعيد أذكار اليوم والليلة
            </span>

            {/* Morning Card */}
            <div className={`rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 p-4 transition ${
              !settings.enabled ? 'opacity-50 pointer-events-none' : ''
            }`}>
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-700/60">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-100 block">
                      تنبيه أذكار الصباح ☀️
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      يُرسل لحفظك وبركة يومك
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleUpdate({ morningEnabled: !settings.morningEnabled })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ease-in-out cursor-pointer ${
                    settings.morningEnabled ? 'bg-amber-500' : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out ${
                      settings.morningEnabled ? '-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-300">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>وقت التنبيه المناسب:</span>
                </div>

                <input
                  type="time"
                  value={settings.morningTime}
                  onChange={(e) => handleUpdate({ morningTime: e.target.value })}
                  className="px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-bold text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Evening Card */}
            <div className={`rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 p-4 transition ${
              !settings.enabled ? 'opacity-50 pointer-events-none' : ''
            }`}>
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-700/60">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-100 block">
                      تنبيه أذكار المساء 🌙
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      يُرسل لسكينة القلب وحصن المساء
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleUpdate({ eveningEnabled: !settings.eveningEnabled })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ease-in-out cursor-pointer ${
                    settings.eveningEnabled ? 'bg-indigo-600' : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out ${
                      settings.eveningEnabled ? '-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-300">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  <span>وقت التنبيه المناسب:</span>
                </div>

                <input
                  type="time"
                  value={settings.eveningTime}
                  onChange={(e) => handleUpdate({ eveningTime: e.target.value })}
                  className="px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-bold text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          {/* Smart Intelligence Toggles */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-neutral-400 dark:text-neutral-500 mr-2 block">
              ذكاء نظام التنبيهات
            </span>

            <div className={`rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-700/60 ${
              !settings.enabled ? 'opacity-50 pointer-events-none' : ''
            }`}>
              
              {/* Alert If App Not Opened */}
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                    التنبيه إذا لم يتم فتح التطبيق
                  </span>
                  <span className="text-[11px] text-neutral-400 leading-normal block">
                    إذا فتحت التطبيق وتلوت أذكارك في وقتها، فلن يُرسل تنبيه مزعج
                  </span>
                </div>

                <button
                  onClick={() => handleUpdate({ alertIfNotOpened: !settings.alertIfNotOpened })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    settings.alertIfNotOpened ? 'bg-emerald-600' : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                      settings.alertIfNotOpened ? '-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Auto Mute if Completed */}
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                    كتم التنبيه تلقائياً إذا أتممت أذكار اليوم
                  </span>
                  <span className="text-[11px] text-neutral-400 leading-normal block">
                    يتحقق النظام من إكمال قراءة أذكار الصباح/المساء ويكتم الإشعار ذكياً
                  </span>
                </div>

                <button
                  onClick={() => handleUpdate({ autoMuteIfCompleted: !settings.autoMuteIfCompleted })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    settings.autoMuteIfCompleted ? 'bg-emerald-600' : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                      settings.autoMuteIfCompleted ? '-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Sound & Chime */}
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    نغمة تنبيه هادئة ومريحة
                  </span>
                </div>

                <button
                  onClick={() => handleUpdate({ soundAlert: !settings.soundAlert })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    settings.soundAlert ? 'bg-emerald-600' : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                      settings.soundAlert ? '-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Father Dedication in Notification */}
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-amber-500 fill-amber-500/20" />
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    تضمين إهداء الصدقة الجارية لوالدي عبد الفتاح أمين سالم
                  </span>
                </div>

                <button
                  onClick={() => handleUpdate({ includeDedication: !settings.includeDedication })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    settings.includeDedication ? 'bg-amber-600' : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                      settings.includeDedication ? '-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Test Buttons Section */}
          <div className="rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/20 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                تجربة واستماع للتنبيه الآن
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleTestNotification('morning')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold hover:bg-amber-500/10 transition active:scale-95 shadow-xs"
              >
                {testSentType === 'morning' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تم الإرسال ✓</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-600" />
                    <span>تجربة إشعار الصباح</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleTestNotification('evening')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-indigo-500/30 text-indigo-800 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-500/10 transition active:scale-95 shadow-xs"
              >
                {testSentType === 'evening' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تم الإرسال ✓</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-600" />
                    <span>تجربة إشعار المساء</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-neutral-200/80 dark:border-neutral-800 bg-white/50 dark:bg-neutral-900/50 flex items-center justify-between">
          <span className="text-[11px] text-neutral-400 flex items-center gap-1">
            <Smartphone className="w-3.5 h-3.5" />
            <span>يعمل في الخلفية ومع تثبيت التطبيق</span>
          </span>

          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition"
          >
            حفظ وإغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

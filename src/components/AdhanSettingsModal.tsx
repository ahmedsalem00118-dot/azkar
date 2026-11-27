import React, { useState, useRef } from 'react';
import { 
  X, 
  Volume2, 
  Bell, 
  Clock, 
  Play, 
  Pause, 
  Check, 
  Sliders
} from 'lucide-react';
import { MUEZZIN_LIST } from '../utils/qiblaAndAdhan';
import { PrayerNotificationSettings } from '../types/prayer';
import { sound, triggerHaptic } from '../utils/haptics';

interface AdhanSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: PrayerNotificationSettings;
  onUpdateSettings: (newSettings: PrayerNotificationSettings) => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const AdhanSettingsModal: React.FC<AdhanSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [playingMuezzinId, setPlayingMuezzinId] = useState<string | null>(null);
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);

  if (!isOpen) return null;

  const handleToggleMuezzinAudio = (id: string, url: string) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    if (playingMuezzinId === id) {
      if (audioPreviewRef.current) {
        audioPreviewRef.current.pause();
      }
      setPlayingMuezzinId(null);
      return;
    }

    if (!audioPreviewRef.current) {
      audioPreviewRef.current = new Audio();
      audioPreviewRef.current.onended = () => setPlayingMuezzinId(null);
      audioPreviewRef.current.onerror = () => setPlayingMuezzinId(null);
    }

    audioPreviewRef.current.src = url;
    audioPreviewRef.current.play()
      .then(() => setPlayingMuezzinId(id))
      .catch(() => setPlayingMuezzinId(null));
  };

  const handleSelectMuezzin = (id: string) => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    onUpdateSettings({ ...settings, selectedMuezzinId: id });
  };

  const handlePrePrayerMinutesChange = (mins: number) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    onUpdateSettings({ ...settings, prePrayerMinutes: mins });
  };

  const handleTogglePreAlert = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    onUpdateSettings({ ...settings, prePrayerAlertEnabled: !settings.prePrayerAlertEnabled });
  };

  type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

  const handleTogglePrayerActive = (key: PrayerKey) => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    onUpdateSettings({
      ...settings,
      enabledPrayers: {
        ...settings.enabledPrayers,
        [key]: !settings.enabledPrayers[key],
      },
    });
  };

  const preTimeOptions = [5, 10, 15, 20, 30];

  const prayerNames: { key: PrayerKey; label: string }[] = [
    { key: 'fajr', label: 'الفجر' },
    { key: 'dhuhr', label: 'الظهر' },
    { key: 'asr', label: 'العصر' },
    { key: 'maghrib', label: 'المغرب' },
    { key: 'isha', label: 'العشاء' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm transition-all" dir="rtl">
      <div 
        className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-t-[36px] sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                تنبيهات الأذان والمؤذن
              </h2>
              <span className="text-[11px] text-neutral-400">تخصيص صوت المؤذن والتنبيه المسبق</span>
            </div>
          </div>

          <button
            onClick={() => {
              if (audioPreviewRef.current) audioPreviewRef.current.pause();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-6 overflow-y-auto no-scrollbar text-right">

          {/* 1. Muezzin Voice Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-emerald-600" />
                اختر صوت المؤذن
              </span>
              <span className="text-[11px] text-neutral-400">6 مؤذنين متاحين</span>
            </div>

            <div className="space-y-2">
              {MUEZZIN_LIST.map(muezzin => {
                const isSelected = settings.selectedMuezzinId === muezzin.id;
                const isPlaying = playingMuezzinId === muezzin.id;

                return (
                  <div
                    key={muezzin.id}
                    onClick={() => handleSelectMuezzin(muezzin.id)}
                    className={`p-3 rounded-2xl border transition flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 ring-1 ring-emerald-500/30'
                        : 'bg-neutral-50 dark:bg-neutral-800/60 border-neutral-200/80 dark:border-neutral-800 hover:border-emerald-400/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        isSelected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-neutral-300 dark:border-neutral-600'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>

                      <div>
                        <span className="text-xs font-bold text-neutral-900 dark:text-white block">
                          {muezzin.name}
                        </span>
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          {muezzin.city}
                        </span>
                      </div>
                    </div>

                    {/* Listen preview button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleMuezzinAudio(muezzin.id, muezzin.audioUrl);
                      }}
                      className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition ${
                        isPlaying
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-white dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-600'
                      }`}
                      title={isPlaying ? 'إيقاف' : 'استماع للمعاينة'}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'إيقاف' : 'استماع'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Pre-Prayer Alert Settings (تنبيه مسبق قبل الصلاة) */}
          <div className="space-y-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  تنبيه الاستعداد قبل دخول الصلاة
                </span>
                <span className="text-[11px] text-neutral-400">تذكير للوضوء والتهيؤ للصلاة في وقتها</span>
              </div>

              {/* iOS Toggle Switch */}
              <button
                onClick={handleTogglePreAlert}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ease-in-out ${
                  settings.prePrayerAlertEnabled ? 'bg-emerald-600' : 'bg-neutral-300 dark:bg-neutral-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                    settings.prePrayerAlertEnabled ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Time interval selector */}
            {settings.prePrayerAlertEnabled && (
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-2">
                <span className="text-[11px] font-bold text-amber-900 dark:text-amber-300 block">
                  حدد وقت التنبيه قبل الصلاة بـ:
                </span>

                <div className="grid grid-cols-5 gap-1.5">
                  {preTimeOptions.map(mins => (
                    <button
                      key={mins}
                      onClick={() => handlePrePrayerMinutesChange(mins)}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold transition ${
                        settings.prePrayerMinutes === mins
                          ? 'bg-amber-500 text-neutral-900 shadow-xs'
                          : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700'
                      }`}
                    >
                      {mins} د
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3. Prayers specific notifications */}
          <div className="space-y-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-emerald-600" />
              الصلوات المفعلة للأذان والتنبيه:
            </span>

            <div className="grid grid-cols-5 gap-1.5">
              {prayerNames.map(p => {
                const isEnabled = settings.enabledPrayers[p.key];

                return (
                  <button
                    key={p.key}
                    onClick={() => handleTogglePrayerActive(p.key)}
                    className={`py-2 rounded-2xl text-xs font-bold transition flex flex-col items-center gap-1 ${
                      isEnabled
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    <span>{p.label}</span>
                    <span className="text-[10px] opacity-80">{isEnabled ? 'مفعل' : 'كتم'}</span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Done Button */}
        <div className="p-4 border-t border-neutral-200/80 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
          <button
            onClick={() => {
              if (audioPreviewRef.current) audioPreviewRef.current.pause();
              sound.playComplete(soundEnabled);
              triggerHaptic('success', vibrationEnabled);
              onClose();
            }}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-md shadow-emerald-600/20"
          >
            حفظ وتأكيد الإعدادات
          </button>
        </div>
      </div>
    </div>
  );
};

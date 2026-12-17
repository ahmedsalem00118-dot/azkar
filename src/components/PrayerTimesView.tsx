import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  MapPin, 
  Volume2, 
  VolumeX, 
  Clock, 
  Sun, 
  Sunset, 
  Moon, 
  Sunrise, 
  Sparkles,
  ChevronDown,
  Bell,
  Play,
  Pause,
  SlidersHorizontal,
  Navigation
} from 'lucide-react';
import { CITIES_LIST, CityOption, fetchPrayerTimes, PrayerTimesResult, formatTo12Hour } from '../utils/prayerTimes';
import { 
  MUEZZIN_LIST, 
  getPrayerAlertSettings, 
  savePrayerAlertSettings 
} from '../utils/qiblaAndAdhan';
import { PrayerNotificationSettings } from '../types/prayer';
import { QiblaCompass } from './QiblaCompass';
import { AdhanSettingsModal } from './AdhanSettingsModal';
import { sound, triggerHaptic } from '../utils/haptics';

interface PrayerTimesViewProps {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const PrayerTimesView: React.FC<PrayerTimesViewProps> = ({
  soundEnabled,
  vibrationEnabled,
}) => {
  const [selectedCity, setSelectedCity] = useState<CityOption>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('user_prayer_city');
      if (saved) {
        const found = CITIES_LIST.find(c => c.id === saved);
        if (found) return found;
      }
    }
    return CITIES_LIST[0]; // Cairo default
  });

  const [hasChosenCity, setHasChosenCity] = useState(() => {
    const cityId = localStorage.getItem('user_prayer_city');
    return CITIES_LIST.some(city => city.id === cityId);
  });

  const [timings, setTimings] = useState<PrayerTimesResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'timings' | 'compass'>('timings');
  const [isPlayingAdhan, setIsPlayingAdhan] = useState(false);
  const [isAdhanSettingsOpen, setIsAdhanSettingsOpen] = useState(false);
  
  const [alertSettings, setAlertSettings] = useState<PrayerNotificationSettings>(getPrayerAlertSettings);

  const [nextPrayerInfo, setNextPrayerInfo] = useState<{ name: string; timeRemaining: string; nextTime: string; isPreAlert: boolean }>({
    name: '...',
    timeRemaining: '',
    nextTime: '',
    isPreAlert: false,
  });

  const adhanAudioRef = useRef<HTMLAudioElement | null>(null);

  // Load timings for selected city
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchPrayerTimes(selectedCity).then(data => {
      if (isMounted) {
        setTimings(data);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      if (adhanAudioRef.current) {
        adhanAudioRef.current.pause();
      }
    };
  }, [selectedCity]);

  // Update countdown to next prayer & pre-prayer alert indicator
  useEffect(() => {
    if (!timings) return;

    const updateCountdown = () => {
      const now = new Date();
      const prayers = [
        { id: 'fajr', name: 'صلاة الفجر', time: timings.fajr },
        { id: 'sunrise', name: 'الشروق', time: timings.sunrise },
        { id: 'dhuhr', name: 'صلاة الظهر', time: timings.dhuhr },
        { id: 'asr', name: 'صلاة العصر', time: timings.asr },
        { id: 'maghrib', name: 'صلاة المغرب', time: timings.maghrib },
        { id: 'isha', name: 'صلاة العشاء', time: timings.isha },
      ];

      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const nowSeconds = now.getSeconds();

      let targetPrayer = null;
      let targetMinutes = 0;

      for (const p of prayers) {
        const [h, m] = p.time.split(':').map(Number);
        const pMinutes = h * 60 + m;
        if (pMinutes > nowMinutes) {
          targetPrayer = p;
          targetMinutes = pMinutes;
          break;
        }
      }

      if (!targetPrayer) {
        targetPrayer = prayers[0];
        const [h, m] = prayers[0].time.split(':').map(Number);
        targetMinutes = 24 * 60 + h * 60 + m;
      }

      const diffSecs = (targetMinutes * 60) - (nowMinutes * 60 + nowSeconds);
      const hours = Math.floor(diffSecs / 3600);
      const mins = Math.floor((diffSecs % 3600) / 60);
      const secs = diffSecs % 60;

      // Check if inside pre-prayer alert window (e.g. within 15 minutes)
      const diffMins = Math.floor(diffSecs / 60);
      const isPreAlert = alertSettings.prePrayerAlertEnabled && diffMins <= alertSettings.prePrayerMinutes && diffMins > 0;

      const formatted = `${hours > 0 ? `${hours} ساعة و ` : ''}${mins} دقيقة و ${secs} ثانية`;
      setNextPrayerInfo({
        name: targetPrayer.name,
        timeRemaining: formatted,
        nextTime: formatTo12Hour(targetPrayer.time),
        isPreAlert,
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [timings, alertSettings]);

  // Handle playing Adhan with chosen Muezzin audio
  const handleToggleAdhan = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    if (isPlayingAdhan) {
      if (adhanAudioRef.current) {
        adhanAudioRef.current.pause();
      }
      setIsPlayingAdhan(false);
      return;
    }

    const currentMuezzin = MUEZZIN_LIST.find(m => m.id === alertSettings.selectedMuezzinId) || MUEZZIN_LIST[0];

    if (!adhanAudioRef.current) {
      adhanAudioRef.current = new Audio(currentMuezzin.audioUrl);
      adhanAudioRef.current.onended = () => setIsPlayingAdhan(false);
      adhanAudioRef.current.onerror = () => setIsPlayingAdhan(false);
    } else {
      adhanAudioRef.current.src = currentMuezzin.audioUrl;
    }

    adhanAudioRef.current.play()
      .then(() => setIsPlayingAdhan(true))
      .catch(() => setIsPlayingAdhan(false));
  };

  const handleSelectCity = (city: CityOption) => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    setSelectedCity(city);
    setHasChosenCity(true);
    setIsCityDropdownOpen(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('user_prayer_city', city.id);
    }
  };

  const handleUpdateAlertSettings = (updated: PrayerNotificationSettings) => {
    setAlertSettings(updated);
    savePrayerAlertSettings(updated);
    if (adhanAudioRef.current) {
      adhanAudioRef.current.pause();
      setIsPlayingAdhan(false);
    }
  };

  const currentMuezzin = MUEZZIN_LIST.find(m => m.id === alertSettings.selectedMuezzinId) || MUEZZIN_LIST[0];

  const prayerCards = [
    { id: 'fajr', name: 'الفجر', time: timings?.fajr || '04:30', icon: Sunrise },
    { id: 'sunrise', name: 'الشروق', time: timings?.sunrise || '05:55', icon: Sun },
    { id: 'dhuhr', name: 'الظهر', time: timings?.dhuhr || '11:58', icon: Sun },
    { id: 'asr', name: 'العصر', time: timings?.asr || '15:25', icon: Sunset },
    { id: 'maghrib', name: 'المغرب', time: timings?.maghrib || '18:02', icon: Sunset },
    { id: 'isha', name: 'العشاء', time: timings?.isha || '19:20', icon: Moon },
  ];

  return (
    <div className="flex-1 max-w-2xl w-full mx-auto p-4 space-y-4 pb-24 text-right" dir="rtl">
      
      {/* Top Segmented Controls: مواقيت الصلاة vs بوصلة القبلة */}
      <div className="flex bg-neutral-200/80 dark:bg-neutral-800 p-1 rounded-2xl">
        <button
          onClick={() => {
            sound.playTap(soundEnabled);
            setActiveSection('timings');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            activeSection === 'timings'
              ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>مواقيت الصلاة والأذان</span>
        </button>

        <button
          onClick={() => {
            sound.playTap(soundEnabled);
            setActiveSection('compass');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            activeSection === 'compass'
              ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>بوصلة القبلة</span>
        </button>
      </div>

      {/* City Selector Header & Adhan Customizer Buttons */}
      <div className="flex items-center justify-between gap-2">
        <div className="relative">
          <button
            onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-xs font-bold text-neutral-800 dark:text-neutral-200 shadow-xs hover:border-emerald-500 transition"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{activeSection === 'compass'
              ? hasChosenCity ? `اختيار المدينة: ${selectedCity.name}` : 'اختيار مدينة يدوياً'
              : `${selectedCity.name}، ${selectedCity.country}`}</span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400 mr-1" />
          </button>

          {/* City Selection Dropdown */}
          {isCityDropdownOpen && (
            <div className="absolute top-full right-0 mt-1.5 w-64 max-h-72 overflow-y-auto rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl z-50 p-1.5 space-y-1">
              <span className="text-[10px] font-bold text-neutral-400 px-2 py-1 block">اختر المدينة:</span>
              {CITIES_LIST.map(city => (
                <button
                  key={city.id}
                  onClick={() => handleSelectCity(city)}
                  className={`w-full text-right px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                    city.id === selectedCity.id
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span>{city.name}</span>
                  <span className={`text-[10px] ${city.id === selectedCity.id && (activeSection === 'timings' || hasChosenCity) ? 'text-emerald-100' : 'text-neutral-400'}`}>
                    {city.country}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Action Controls: Adhan Settings & Adhan Play */}
        <div className="flex items-center gap-1.5">
          {/* Adhan & Pre-Prayer Settings Button */}
          <button
            onClick={() => {
              sound.playTap(soundEnabled);
              setIsAdhanSettingsOpen(true);
            }}
            className="p-2 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:border-emerald-500 shadow-xs transition"
            title="تخصيص صوت المؤذن والتنبيه المسبق"
          >
            <SlidersHorizontal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </button>

          {/* Play Selected Adhan */}
          <button
            onClick={handleToggleAdhan}
            className={`flex items-center gap-1 px-3 py-2 rounded-2xl text-xs font-bold transition shadow-xs ${
              isPlayingAdhan
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
            }`}
            title={`تشغيل ${currentMuezzin.name}`}
          >
            {isPlayingAdhan ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>إيقاف الأذان</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>الأذان بصوت المؤذن</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* SECTION 1: Timings View */}
      {activeSection === 'timings' && (
        <div className="space-y-4">
          
          {/* Active Muezzin & Alert Banner */}
          <div 
            onClick={() => setIsAdhanSettingsOpen(true)}
            className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-neutral-700 dark:text-neutral-200 cursor-pointer hover:bg-emerald-500/15 transition"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>المؤذن المختار: <strong>{currentMuezzin.name}</strong></span>
            </div>
            {alertSettings.prePrayerAlertEnabled && (
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-bold bg-amber-500/15 px-2 py-0.5 rounded-full">
                تنبيه قبل {alertSettings.prePrayerMinutes} د
              </span>
            )}
          </div>

          {/* Hero Next Prayer Countdown Card */}
          <div className="rounded-3xl p-6 bg-gradient-to-br from-emerald-800 via-teal-900 to-neutral-900 text-white shadow-xl relative overflow-hidden">
            <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-amber-300 text-xs font-bold border border-white/10">
                  <Clock className="w-3 h-3" />
                  الصلاة القادمة
                </span>

                <h2 className="text-3xl font-black mt-2 font-cairo">
                  {nextPrayerInfo.name}
                </h2>

                <div className="text-2xl font-bold text-amber-300 mt-1">
                  {nextPrayerInfo.nextTime}
                </div>

                <div className="text-xs text-emerald-100/90 mt-2 font-medium">
                  متبقي: <span className="font-bold text-white">{nextPrayerInfo.timeRemaining}</span>
                </div>

                {nextPrayerInfo.isPreAlert && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-400 text-neutral-900 text-xs font-bold animate-bounce shadow-md">
                    <Bell className="w-3.5 h-3.5" />
                    <span>اقترب موعد الصلاة! حان وقت الاستعداد والوضوء</span>
                  </div>
                )}
              </div>

              <div className="w-16 h-16 rounded-3xl bg-white/10 border border-white/15 backdrop-blur-md flex items-center justify-center text-amber-300 shadow-inner">
                <Compass className="w-8 h-8" />
              </div>
            </div>

            {timings?.hijriDate && (
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-emerald-200">
                <span>التاريخ الهجري: {timings.hijriDate}</span>
                <span>{selectedCity.name}</span>
              </div>
            )}
          </div>

          {/* Grid of All 5 Prayers + Sunrise */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {prayerCards.map(prayer => {
              const Icon = prayer.icon;
              const isNext = nextPrayerInfo.name.includes(prayer.name);

              return (
                <div
                  key={prayer.id}
                  className={`p-4 rounded-3xl border transition flex flex-col justify-between ${
                    isNext
                      ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-emerald-500/40 shadow-sm ring-1 ring-emerald-500/30'
                      : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2">
                    <div className="w-8 h-8 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <Icon className="w-4 h-4" />
                    </div>

                    {isNext && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                        القادمة
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 block">
                      {prayer.name}
                    </span>
                    <span className="text-xl font-black text-neutral-900 dark:text-white block mt-1">
                      {formatTo12Hour(prayer.time)}
                    </span>
                    <span className="text-[10px] text-neutral-400 dark:text-neutral-500" dir="ltr">
                      {prayer.time}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick link to Compass */}
          <div 
            onClick={() => setActiveSection('compass')}
            className="p-4 rounded-3xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between cursor-pointer hover:border-emerald-500/50 transition shadow-2xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                  معرفة اتجاه القبلة
                </h4>
                <p className="text-[11px] text-neutral-400">
                  بوصلة تفاعلية حية تحدد لك اتجاه الكعبة المشرفة بدقة
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              فتح البوصلة ←
            </span>
          </div>

        </div>
      )}

      {/* SECTION 2: Qibla Compass View */}
      {activeSection === 'compass' && (
        <QiblaCompass
          currentCity={hasChosenCity ? selectedCity : null}
          soundEnabled={soundEnabled}
          vibrationEnabled={vibrationEnabled}
        />
      )}

      {/* Adhan & Pre-Prayer Settings Modal */}
      <AdhanSettingsModal
        isOpen={isAdhanSettingsOpen}
        onClose={() => setIsAdhanSettingsOpen(false)}
        settings={alertSettings}
        onUpdateSettings={handleUpdateAlertSettings}
        soundEnabled={soundEnabled}
        vibrationEnabled={vibrationEnabled}
      />

    </div>
  );
};

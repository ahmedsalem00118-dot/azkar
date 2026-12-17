import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { 
  Compass, 
  Locate, 
  AlertCircle,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { calculateQiblaAngle, calculateDistanceToMakkah } from '../utils/qiblaAndAdhan';
import { CityOption } from '../utils/prayerTimes';
import { sound, triggerHaptic } from '../utils/haptics';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

interface QiblaCompassProps {
  currentCity: CityOption | null;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

type HeadingReading = { heading?: number; accuracy?: number };
interface AzkarHeadingPlugin {
  start(position: { lat: number; lng: number; altitude: number }): Promise<{ available: boolean }>;
  stop(): Promise<void>;
  addListener(event: 'heading', listener: (reading: HeadingReading) => void): Promise<PluginListenerHandle>;
}
const nativeHeading = registerPlugin<AzkarHeadingPlugin>('AzkarHeading');
const isNativeAndroid = Capacitor.getPlatform() === 'android';

const normalizeHeading = (angle: number) => ((angle % 360) + 360) % 360;
const shortestTurn = (from: number, to: number) => normalizeHeading(to - from + 180) - 180;

export const QiblaCompass: React.FC<QiblaCompassProps> = ({
  currentCity,
  soundEnabled,
  vibrationEnabled,
}) => {
  // Device heading in degrees (0 = North, 90 = East, 180 = South, 270 = West)
  const [liveHeading, setLiveHeading] = useState<number | null>(null);
  const [nativeSensorAvailable, setNativeSensorAvailable] = useState<boolean | null>(null);
  const [headingAccuracy, setHeadingAccuracy] = useState<number | null>(null);
  const [dialHeading, setDialHeading] = useState(0);
  const [requiresOrientationPermission, setRequiresOrientationPermission] = useState<boolean>(false);

  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number; accuracy: number; altitude: number } | null>(null);
  const [isLocating, setIsLocating] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const requestId = useRef(0);
  const lastAlignedRef = useRef(false);

  // Never use a default city or a persisted fix as if it were the current location.
  const coordinates = gpsLocation ?? currentCity;
  const qiblaAngle = coordinates ? calculateQiblaAngle(coordinates.lat, coordinates.lng) : null;
  const distanceToMakkah = coordinates ? calculateDistanceToMakkah(coordinates.lat, coordinates.lng) : null;

  const requestGpsLocation = useCallback(() => {
    const id = ++requestId.current;
    setGpsLocation(null);
    setLocationError(null);
    if (!navigator.geolocation) {
      setIsLocating(false);
      setLocationError('تحديد الموقع غير متاح على هذا الجهاز. اختر مدينتك من القائمة بالأعلى.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id !== requestId.current) return;
        setGpsLocation({ lat: coords.latitude, lng: coords.longitude, accuracy: Math.round(coords.accuracy), altitude: coords.altitude ?? 0 });
        setIsLocating(false);
      },
      (error) => {
        if (id !== requestId.current) return;
        setIsLocating(false);
        setLocationError(error.code === 1
          ? 'اسمح للتطبيق باستخدام الموقع، أو اختر مدينتك من القائمة بالأعلى.'
          : 'تعذّر تحديد موقع الجهاز. حاول مجدداً أو اختر مدينتك من القائمة بالأعلى.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }, []);

  useEffect(() => {
    const firstRequest = window.setTimeout(requestGpsLocation, 0);
    const refresh = () => {
      if (!document.hidden) requestGpsLocation();
    };
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(firstRequest);
      ++requestId.current;
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [requestGpsLocation]);

  const lat = coordinates?.lat;
  const lng = coordinates?.lng;
  const altitude = gpsLocation?.altitude ?? 0;
  useEffect(() => {
    if (!isNativeAndroid) return;
    setLiveHeading(null);
    setHeadingAccuracy(null);
    setNativeSensorAvailable(null);
    if (lat === undefined || lng === undefined) return;

    let stopped = false;
    let listener: PluginListenerHandle | undefined;
    let expiration = 0;
    const reset = () => {
      window.clearTimeout(expiration);
      setLiveHeading(null);
      setHeadingAccuracy(null);
    };
    const visibility = () => { if (document.hidden) reset(); };
    document.addEventListener('visibilitychange', visibility);
    void (async () => {
      try {
        const handle = await nativeHeading.addListener('heading', reading => {
          if (stopped || document.hidden) return;
          reset();
          if (typeof reading.heading !== 'number' || !Number.isFinite(reading.heading)) return;
          setLiveHeading(normalizeHeading(reading.heading));
          const parsed = reading.accuracy;
          setHeadingAccuracy(typeof parsed === 'number' && Number.isFinite(parsed) && parsed >= 0 ? parsed : null);
          expiration = window.setTimeout(reset, 3000);
        });
        if (stopped) { await handle.remove(); return; }
        listener = handle;
        const { available } = await nativeHeading.start({ lat, lng, altitude });
        if (!stopped) {
          setNativeSensorAvailable(available);
          if (!available) reset();
        }
      } catch { if (!stopped) { setNativeSensorAvailable(false); reset(); } }
    })();
    return () => {
      stopped = true;
      window.clearTimeout(expiration);
      document.removeEventListener('visibilitychange', visibility);
      void listener?.remove().catch(() => {});
      if (listener) void nativeHeading.stop().catch(() => {});
    };
  }, [lat, lng, altitude]);

  // Ask for the magnetometer as well as motion access where the browser requires consent.
  const requestOrientationPermission = async () => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);

    const orientation = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: (absolute?: boolean) => Promise<string> })
      | undefined;
    if (typeof orientation?.requestPermission !== 'function') return;
    try {
      if (await orientation.requestPermission(true) === 'granted') {
        setRequiresOrientationPermission(false);
      }
    } catch {
      // Keep the permission prompt and static bearing available to retry.
    }
  };

  useEffect(() => {
    if (isNativeAndroid) return;
    const orientation = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: unknown })
      | undefined;
    if (typeof orientation?.requestPermission === 'function') {
      setRequiresOrientationPermission(true);
    }

    // A stationary compass may not emit repeated events. Keep a valid reading
    // until the source reports it unavailable or the app goes to the background.
    const onVisibilityChange = () => {
      if (document.hidden) setLiveHeading(null);
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (document.hidden) return;
      const { webkitCompassHeading, webkitCompassAccuracy } = e as DeviceOrientationEvent & {
        webkitCompassHeading?: number;
        webkitCompassAccuracy?: number;
      };
      let heading: number | null = null;

      // WebKit can supply a compass-specific heading even when alpha is relative.
      // Negative heading or accuracy is a WebKit invalid/unavailable sentinel.
      if (typeof webkitCompassHeading === 'number' && Number.isFinite(webkitCompassHeading) &&
          webkitCompassHeading >= 0 && webkitCompassHeading <= 360 &&
          (webkitCompassAccuracy === undefined ||
           (Number.isFinite(webkitCompassAccuracy) && webkitCompassAccuracy >= 0))) {
        heading = webkitCompassHeading;
      } else if (e.absolute === true && typeof e.alpha === 'number' && Number.isFinite(e.alpha) &&
                 e.alpha >= 0 && e.alpha < 360) {
        const screenAngle = window.screen?.orientation?.angle ?? window.orientation ?? 0;
        heading = -e.alpha + screenAngle;
      }
      if (heading === null || !Number.isFinite(heading)) {
        // Relative events may arrive alongside absolute ones. Ignore them,
        // but clear the heading if the compass source reports an invalid reading.
        if (e.absolute === true || e.type === 'deviceorientationabsolute' ||
            typeof webkitCompassHeading === 'number') setLiveHeading(null);
        return;
      }

      setLiveHeading(normalizeHeading(heading));
      setRequiresOrientationPermission(false);
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const effectiveHeading = liveHeading;
  const isLive = liveHeading !== null;
  const shownHeading = effectiveHeading === null ? null : normalizeHeading(Math.round(effectiveHeading));
  const poorNativeReading = headingAccuracy !== null && headingAccuracy > 20;
  const rawDiff = effectiveHeading === null || qiblaAngle === null || poorNativeReading
    ? null : shortestTurn(effectiveHeading, qiblaAngle);
  // An approximate browser heading or a city fallback cannot confirm alignment.
  const locationAccuracy = gpsLocation && distanceToMakkah
    ? Math.asin(Math.min(1, gpsLocation.accuracy / (distanceToMakkah * 1000))) * (180 / Math.PI) : null;
  const isAlignedWithQibla = isNativeAndroid && rawDiff !== null && headingAccuracy !== null && locationAccuracy !== null
    && Math.abs(rawDiff) + headingAccuracy + locationAccuracy <= 8;

  // Keep the dial's CSS rotation continuous across 0°/360°. The animation
  // never feeds back into the heading, turn guidance, or alignment result.
  useLayoutEffect(() => {
    setDialHeading(previous => previous + shortestTurn(previous, effectiveHeading ?? 0));
  }, [effectiveHeading]);

  // Trigger feedback when transitioning into alignment
  useEffect(() => {
    if (isAlignedWithQibla && !lastAlignedRef.current) {
      triggerHaptic('success', vibrationEnabled);
      sound.playComplete(soundEnabled);
    }
    lastAlignedRef.current = isAlignedWithQibla;
  }, [isAlignedWithQibla, soundEnabled, vibrationEnabled]);

  return (
    <div 
      className={`rounded-3xl p-5 sm:p-6 bg-white dark:bg-neutral-900 border transition-all duration-300 text-center relative overflow-hidden shadow-sm ${
        isAlignedWithQibla
          ? 'border-emerald-500 shadow-xl shadow-emerald-900/10 dark:shadow-emerald-950/20 ring-2 ring-emerald-500/20'
          : 'border-neutral-200/80 dark:border-neutral-800'
      }`}
      dir="rtl"
    >
      {/* Decorative background glow on alignment */}
      {isAlignedWithQibla && (
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent pointer-events-none animate-pulse" />
      )}

      {/* Top Header: Location mode & Distance */}
      <div className="relative z-10 flex flex-wrap items-center justify-between pb-3.5 border-b border-neutral-100 dark:border-neutral-800/80 gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-neutral-800 dark:text-neutral-200">
          <div className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span>بوصلة القبلة الذكية</span>
        </div>

        {/* Fresh device location, or an explicitly selected city. */}
        <button
          onClick={requestGpsLocation}
          disabled={isLocating}
          aria-label="إعادة تحديد موقع الجهاز"
          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition flex items-center gap-1 border ${
            gpsLocation ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-700'
          }`}
        >
          <Locate className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
          <span role="status">{isLocating ? 'جاري تحديد الموقع…'
            : gpsLocation ? `موقع الجهاز (±${gpsLocation.accuracy} م)`
            : currentCity ? `المدينة المختارة: ${currentCity.name}` : 'تحديد موقع الجهاز'}</span>
        </button>
      </div>

      {/* Distance & Angle Quick Strip */}
      <div className="relative z-10 my-3 flex items-center justify-between px-3 py-2 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 text-xs">
        <div className="flex items-center gap-1 text-neutral-600 dark:text-neutral-300">
          <span className="text-[11px] text-neutral-400">زاوية القبلة:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-sm">
            {qiblaAngle === null ? "غير متاحة" : `${qiblaAngle}°`}
          </span>
        </div>

        <div className="flex items-center gap-1 text-neutral-600 dark:text-neutral-300">
          <span className="text-[11px] text-neutral-400">المسافة إلى مكة:</span>
          <span className="font-bold text-neutral-800 dark:text-neutral-200 font-mono">
            {distanceToMakkah === null ? 'غير متاحة' : `${distanceToMakkah.toLocaleString('ar-EG')} كم`}
          </span>
        </div>
      </div>

      {/* Alignment Status Banner */}
      <div className="relative z-10 mb-2">
        {isAlignedWithQibla ? (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-md shadow-emerald-600/20 animate-bounce">
            <span className="text-base">🕋</span>
            <span>الاتجاه قريب من القبلة بحسب قراءة حساسات الجهاز</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-bold">
            {qiblaAngle === null ? (
              <span>{isLocating ? 'بانتظار موقع الجهاز لحساب اتجاه القبلة' : 'اختر مدينتك لحساب اتجاه القبلة'}</span>
            ) : rawDiff === null ? (
              <span>اتجاه القبلة من الشمال الحقيقي: {qiblaAngle}°. {poorNativeReading ? 'قراءة الحساس غير دقيقة.'
                : nativeSensorAvailable === false ? 'حساس الاتجاه غير متاح على هذا الجهاز.'
                : isNativeAndroid ? 'ضع الهاتف بشكل أفقي لتعمل البوصلة الحية.' : 'لا توجد قراءة حية للبوصلة.'}</span>
            ) : Math.abs(rawDiff) <= 4 ? (
              <span>الاتجاه قريب بحسب قراءة البوصلة التقريبية.</span>
            ) : rawDiff > 0 ? (
              <>
                <ArrowRight className="w-4 h-4 text-amber-500 animate-pulse" />
                <span>أدر الهاتف يميناً بمقدار {Math.round(rawDiff)}° للوصول للقبلة</span>
              </>
            ) : (
              <>
                <ArrowLeft className="w-4 h-4 text-amber-500 animate-pulse" />
                <span>أدر الهاتف يساراً بمقدار {Math.round(Math.abs(rawDiff))}° للوصول للقبلة</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Orientation permission prompt on browsers that require an explicit tap */}
      {requiresOrientationPermission && (
        <div className="relative z-10 my-3 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/40 text-center space-y-2">
          <p className="text-xs text-emerald-900 dark:text-emerald-200 font-semibold">
            اسمح بالوصول إلى حساسات الجهاز لتشغيل البوصلة الحية:
          </p>
          <button
            onClick={requestOrientationPermission}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition active:scale-95"
          >
            تفعيل حساسات البوصلة
          </button>
        </div>
      )}

      {/* Location error message if GPS failed */}
      {locationError && (
        <div className="relative z-10 my-2 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-[11px] font-medium flex items-center justify-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{locationError}</span>
        </div>
      )}

      {/* Realistic Compass Visual Dial */}
      <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto my-3 flex items-center justify-center select-none">
        
        {/* Top Direction Indicator (12 o'clock pointer of phone) */}
        {effectiveHeading !== null && (
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
            <div className={`w-0 h-0 border-x-[6px] border-x-transparent border-t-[10px] ${
              isAlignedWithQibla ? 'border-t-emerald-500' : 'border-t-amber-500'
            }`} />
          </div>
        )}

        {/* Outer Ring */}
        <div className={`absolute inset-0 rounded-full border-4 transition-all duration-300 ${
          isAlignedWithQibla
            ? 'border-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.35)] ring-4 ring-emerald-500/25'
            : 'border-neutral-200/90 dark:border-neutral-800 shadow-inner'
        }`} />

        {/* Rotating Compass Disc (rotates opposite to phone heading) */}
        <div 
          className="absolute inset-0 rounded-full transition-transform duration-150 ease-out flex items-center justify-center"
          style={{ transform: `rotate(${-dialHeading}deg)` }}
        >
          {/* Degree Ticks around dial */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => {
            const isCardinal = deg % 90 === 0;
            const cardinalLabel = deg === 0 ? 'ش' : deg === 90 ? 'ق' : deg === 180 ? 'ج' : 'غ';
            return (
              <div
                key={deg}
                className="absolute inset-0 flex flex-col items-center justify-start pointer-events-none"
                style={{ transform: `rotate(${deg}deg)` }}
              >
                <div className={`mt-1.5 ${isCardinal ? 'w-0.5 h-3 bg-neutral-800 dark:bg-neutral-200' : 'w-0.5 h-1.5 bg-neutral-300 dark:bg-neutral-700'}`} />
                {isCardinal && (
                  <span className={`text-[11px] font-bold mt-1 font-cairo ${deg === 0 ? 'text-rose-600 dark:text-rose-400 font-extrabold' : 'text-neutral-500 dark:text-neutral-400'}`}>
                    {cardinalLabel}
                  </span>
                )}
              </div>
            );
          })}

          {/* North Red Pointer on Disc */}
          <div 
            className="absolute inset-0 flex flex-col items-center justify-start pointer-events-none"
            style={{ transform: `rotate(0deg)` }}
          >
            <div className="w-0 h-0 border-x-[5px] border-x-transparent border-b-[18px] border-b-rose-600 mt-6" />
            <span className="text-[9px] font-bold text-rose-600 font-mono mt-0.5">N</span>
          </div>

          {/* Qibla Direction Kaaba Indicator on Disc */}
          {qiblaAngle !== null && <div
            className="absolute inset-0 flex flex-col items-center justify-start pointer-events-none"
            style={{ transform: `rotate(${qiblaAngle}deg)` }}
          >
            <div className="relative -mt-3.5 z-10 flex flex-col items-center">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm shadow-lg border-2 transition-transform duration-300 ${
                isAlignedWithQibla 
                  ? 'bg-emerald-600 border-amber-300 scale-110 ring-4 ring-emerald-400/40 animate-pulse' 
                  : 'bg-emerald-700 border-amber-200'
              }`}>
                <span>🕋</span>
              </div>
              <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-300 bg-white/90 dark:bg-neutral-900/90 px-1 rounded-sm mt-0.5 shadow-2xs">
                القبلة {qiblaAngle}°
              </span>
            </div>
            {/* Guide line extending toward center */}
            <div className="w-0.5 h-20 bg-gradient-to-b from-emerald-500 to-transparent opacity-80" />
          </div>}

        </div>

        {/* Center Pivot of Compass */}
        <div className="absolute w-12 h-12 rounded-full bg-white dark:bg-neutral-900 border-2 border-neutral-300 dark:border-neutral-700 shadow-md flex items-center justify-center z-10 pointer-events-none">
          <div className={`w-4 h-4 rounded-full transition-all duration-300 ${
            isAlignedWithQibla ? 'bg-emerald-500 animate-ping' : 'bg-neutral-400 dark:bg-neutral-600'
          }`} />
          <div className={`absolute w-3 h-3 rounded-full ${
            isAlignedWithQibla ? 'bg-emerald-600' : 'bg-neutral-600 dark:bg-neutral-400'
          }`} />
        </div>

      </div>

      {/* Compass Status, Auto-Detection & Calibration */}
      <div className="relative z-10 space-y-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800">
        
        <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400 font-semibold px-2">
          <span>الاتجاه الحالي للجهاز:</span>
          <span className="font-mono font-bold text-neutral-900 dark:text-white text-sm">
            {shownHeading === null ? 'غير متاح' : `${shownHeading}° ${shownHeading >= 337.5 || shownHeading < 22.5 ? 'شمال' : shownHeading < 67.5 ? 'شمال شرق' : shownHeading < 112.5 ? 'شرق' : shownHeading < 157.5 ? 'جنوب شرق' : shownHeading < 202.5 ? 'جنوب' : shownHeading < 247.5 ? 'جنوب غرب' : shownHeading < 292.5 ? 'غرب' : 'شمال غرب'}`}
          </span>
        </div>

        {/* Sensor State Banner */}
        <div className="flex items-center justify-between text-[11px] px-2">
          <span className="text-neutral-400 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
            <span>{isLive ? (headingAccuracy === null ? 'قراءة البوصلة الحية تقريبية' : `دقة قراءة الحساس: ±${Math.round(headingAccuracy)}°`) : 'لا توجد قراءة مرتبطة بالشمال'}</span>
          </span>

        </div>

      </div>

    </div>
  );
};

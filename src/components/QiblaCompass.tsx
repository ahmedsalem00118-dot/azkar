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

interface QiblaCompassProps {
  currentCity: CityOption;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

const normalizeHeading = (angle: number) => ((angle % 360) + 360) % 360;
const shortestTurn = (from: number, to: number) => normalizeHeading(to - from + 180) - 180;

export const QiblaCompass: React.FC<QiblaCompassProps> = ({
  currentCity,
  soundEnabled,
  vibrationEnabled,
}) => {
  // Device heading in degrees (0 = North, 90 = East, 180 = South, 270 = West)
  const [liveHeading, setLiveHeading] = useState<number | null>(null);
  const [manualHeading, setManualHeading] = useState<number | null>(null);
  const [dialHeading, setDialHeading] = useState(0);
  const [requiresOrientationPermission, setRequiresOrientationPermission] = useState<boolean>(false);

  // GPS Coordinates state
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
  } | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('user_qibla_gps');
        if (saved) return JSON.parse(saved);
      } catch {
        // Ignore
      }
    }
    return null;
  });
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [useGps, setUseGps] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('user_qibla_use_gps') === 'true';
    }
    return false;
  });

  const lastAlignedRef = useRef<boolean>(false);

  // Determine active latitude and longitude
  const activeLat = useGps && gpsLocation ? gpsLocation.lat : currentCity.lat;
  const activeLng = useGps && gpsLocation ? gpsLocation.lng : currentCity.lng;

  // Calculate target Qibla angle from true North
  const qiblaAngle = calculateQiblaAngle(activeLat, activeLng);
  // Calculate distance to Makkah in km
  const distanceToMakkah = calculateDistanceToMakkah(activeLat, activeLng);

  // Request GPS automatically or on click
  const requestGpsLocation = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setLocationError('خاصية تحديد الموقع غير مدعومة في هذا المتصفح');
      return;
    }

    setIsLocating(true);
    setLocationError(null);
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        };
        setGpsLocation(coords);
        setUseGps(true);
        setIsLocating(false);
        try {
          localStorage.setItem('user_qibla_gps', JSON.stringify(coords));
          localStorage.setItem('user_qibla_use_gps', 'true');
        } catch {
          // Ignore
        }
        sound.playComplete(soundEnabled);
        triggerHaptic('success', vibrationEnabled);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === 1) {
          setLocationError('تم رفض إذن تحديد الموقع. يُرجى السماح به من إعدادات المتصفح');
        } else {
          setLocationError('تعذر تحديد الموقع تلقائياً. تم الاعتماد على المدينة المختارة');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [soundEnabled, vibrationEnabled]);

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

  // Keep GPS updates independent of the orientation listeners and their timeout.
  useEffect(() => {
    if (useGps && !gpsLocation) requestGpsLocation();
  }, [requestGpsLocation, useGps, gpsLocation]);

  const isSimulating = manualHeading !== null;
  const isLive = liveHeading !== null && !isSimulating;
  const effectiveHeading = manualHeading ?? liveHeading;
  const shownHeading = effectiveHeading === null ? null : normalizeHeading(Math.round(effectiveHeading));
  const rawDiff = effectiveHeading === null ? null : shortestTurn(effectiveHeading, qiblaAngle);
  // Only a north-referenced sensor reading can confirm real alignment or trigger feedback.
  const isAlignedWithQibla = isLive && rawDiff !== null && Math.abs(rawDiff) <= 4;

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

        {/* Location selector / GPS toggle */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              if (useGps) {
                setUseGps(false);
                try {
                  localStorage.setItem('user_qibla_use_gps', 'false');
                } catch {}
              } else {
                requestGpsLocation();
              }
            }}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition flex items-center gap-1 border ${
              useGps && gpsLocation
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-700 hover:border-emerald-500'
            }`}
            title="انقر للتبديل بين موقع GPS الدقيق والمدينة المختارة"
          >
            <Locate className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
            <span>
              {isLocating
                ? 'جاري تحديد GPS...'
                : useGps && gpsLocation
                ? `GPS دقيق (±${gpsLocation.accuracy || 15}م)`
                : `المدينة: ${currentCity.name}`}
            </span>
          </button>
        </div>
      </div>

      {/* Distance & Angle Quick Strip */}
      <div className="relative z-10 my-3 flex items-center justify-between px-3 py-2 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 text-xs">
        <div className="flex items-center gap-1 text-neutral-600 dark:text-neutral-300">
          <span className="text-[11px] text-neutral-400">زاوية القبلة:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-sm">
            {qiblaAngle}°
          </span>
        </div>

        <div className="flex items-center gap-1 text-neutral-600 dark:text-neutral-300">
          <span className="text-[11px] text-neutral-400">المسافة إلى مكة:</span>
          <span className="font-bold text-neutral-800 dark:text-neutral-200 font-mono">
            {distanceToMakkah.toLocaleString('ar-EG')} كم
          </span>
        </div>
      </div>

      {/* Alignment Status Banner */}
      <div className="relative z-10 mb-2">
        {isAlignedWithQibla ? (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-md shadow-emerald-600/20 animate-bounce">
            <span className="text-base">🕋</span>
            <span>أنت متجه الآن نحو الكعبة المشرفة مباشرة! (تقبل الله طاعتكم)</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-bold">
            {rawDiff === null ? (
              <span>اتجاه القبلة من الشمال: {qiblaAngle}°. لا توجد قراءة حية للبوصلة.</span>
            ) : isSimulating ? (
              <span>محاكاة فقط · {Math.abs(rawDiff) <= 4 ? 'الزاوية المختارة توافق اتجاه القبلة' : 'لا تعكس اتجاه الهاتف'}</span>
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
          <div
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
          </div>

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
          <span>{isSimulating ? 'زاوية المحاكاة:' : 'الاتجاه الحالي للجهاز:'}</span>
          <span className="font-mono font-bold text-neutral-900 dark:text-white text-sm">
            {shownHeading === null ? 'غير متاح' : `${shownHeading}° ${shownHeading >= 337.5 || shownHeading < 22.5 ? 'شمال' : shownHeading < 67.5 ? 'شمال شرق' : shownHeading < 112.5 ? 'شرق' : shownHeading < 157.5 ? 'جنوب شرق' : shownHeading < 202.5 ? 'جنوب' : shownHeading < 247.5 ? 'جنوب غرب' : shownHeading < 292.5 ? 'غرب' : 'شمال غرب'}`}
          </span>
        </div>

        {/* Sensor State Banner */}
        <div className="flex items-center justify-between text-[11px] px-2">
          <span className="text-neutral-400 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
            <span>{isLive ? 'حساسات البوصلة الحية تعمل تلقائياً' : isSimulating ? 'وضع المحاكاة اليدوية' : 'لا توجد قراءة مرتبطة بالشمال'}</span>
          </span>

          {(!isLive || isSimulating) && (
            <button
              onClick={() => setManualHeading(isSimulating ? null : qiblaAngle)}
              className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
            >
              {isSimulating ? 'إنهاء المحاكاة' : 'محاكاة التوجيه للقبلة'}
            </button>
          )}
        </div>

        {/* Manually set angles are explicitly separated from live alignment. */}
        <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-800">
          <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
            <span>محاكاة زاوية البوصلة يدوياً:</span>
            <span className="font-mono font-bold text-neutral-700 dark:text-neutral-300">{shownHeading === null ? 'غير متاحة' : `${shownHeading}°`}</span>
          </div>
          <input
            type="range"
            min="0"
            max="359"
            aria-label="محاكاة زاوية البوصلة يدوياً"
            value={shownHeading ?? 0}
            onChange={e => setManualHeading(Number(e.target.value))}
            className="w-full accent-emerald-600 h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg cursor-pointer"
          />
        </div>

      </div>

    </div>
  );
};

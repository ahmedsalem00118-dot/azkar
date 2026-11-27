import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Compass, 
  MapPin, 
  Navigation, 
  Check, 
  RotateCw, 
  Sparkles, 
  Locate, 
  AlertCircle,
  HelpCircle,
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

export const QiblaCompass: React.FC<QiblaCompassProps> = ({
  currentCity,
  soundEnabled,
  vibrationEnabled,
}) => {
  // Device heading in degrees (0 = North, 90 = East, 180 = South, 270 = West)
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [requiresIOSPermission, setRequiresIOSPermission] = useState<boolean>(false);
  const [permissionGranted, setPermissionGranted] = useState<boolean>(false);
  const [manualOffset, setManualOffset] = useState<number>(0);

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
  const headingRef = useRef<number>(0);

  // Determine active latitude and longitude
  const activeLat = useGps && gpsLocation ? gpsLocation.lat : currentCity.lat;
  const activeLng = useGps && gpsLocation ? gpsLocation.lng : currentCity.lng;

  // Calculate target Qibla angle from true North
  const qiblaAngle = calculateQiblaAngle(activeLat, activeLng);
  // Calculate distance to Makkah in km
  const distanceToMakkah = calculateDistanceToMakkah(activeLat, activeLng);

  // Smooth angular interpolation
  const updateHeadingSmooth = useCallback((newHeading: number) => {
    const current = headingRef.current;
    let diff = ((newHeading - current + 180) % 360) - 180;
    // Low-pass filter damping
    const smoothed = (current + diff * 0.4 + 360) % 360;
    headingRef.current = smoothed;
    setDeviceHeading(Math.round(smoothed));
  }, []);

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

  // Request iOS 13+ DeviceOrientation permission
  const requestIOSPermission = async () => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);

    if (
      typeof window !== 'undefined' &&
      typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission === 'function'
    ) {
      try {
        const response = await (DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission();
        if (response === 'granted') {
          setPermissionGranted(true);
          setRequiresIOSPermission(false);
          attachCompassListeners();
        } else {
          setSensorActive(false);
        }
      } catch {
        setSensorActive(false);
      }
    }
  };

  // Attach sensors for both iOS and Android (deviceorientationabsolute & deviceorientation)
  const attachCompassListeners = useCallback(() => {
    if (typeof window === 'undefined') return;

    // Check if iOS requires explicit permission
    if (
      typeof (DeviceOrientationEvent as unknown as { requestPermission?: unknown }).requestPermission === 'function' &&
      !permissionGranted
    ) {
      setRequiresIOSPermission(true);
    }

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitEvent = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      let heading: number | null = null;

      // 1. iOS: webkitCompassHeading gives true compass heading (0 = North)
      if (typeof webkitEvent.webkitCompassHeading !== 'undefined' && webkitEvent.webkitCompassHeading !== null) {
        heading = webkitEvent.webkitCompassHeading;
      } 
      // 2. Android Chrome / Standard orientation
      else if (e.alpha !== null && typeof e.alpha === 'number') {
        // e.alpha increases counter-clockwise; compass heading increases clockwise
        heading = (360 - e.alpha) % 360;

        // Screen orientation compensation if device is rotated
        const screenAngle = 
          (window.screen?.orientation?.angle !== undefined) 
            ? window.screen.orientation.angle 
            : (typeof window.orientation === 'number' ? window.orientation : 0);

        heading = (heading + screenAngle) % 360;
      }

      if (heading !== null && !isNaN(heading)) {
        setSensorActive(true);
        setRequiresIOSPermission(false);
        updateHeadingSmooth(heading);
      }
    };

    // Listen on 'deviceorientationabsolute' first (Android Chrome precision compass)
    if ('ondeviceorientationabsolute' in window) {
      window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    }
    // Also listen on standard 'deviceorientation' (iOS and cross-browser fallback)
    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      if ('ondeviceorientationabsolute' in window) {
        window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
      }
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [permissionGranted, updateHeadingSmooth]);

  // Initial setup: start compass listeners and auto-detect GPS if previously enabled
  useEffect(() => {
    const cleanup = attachCompassListeners();
    // Auto-detect GPS on initial load if user already has it or allows it
    if (useGps && !gpsLocation) {
      requestGpsLocation();
    }
    return cleanup;
  }, [attachCompassListeners, requestGpsLocation, useGps, gpsLocation]);

  // Effective heading including any manual slider adjustment
  const effectiveHeading = (deviceHeading + manualOffset + 360) % 360;

  // Shortest angular difference between phone heading and Qibla:
  // positive = Kaaba is to the right / clockwise
  // negative = Kaaba is to the left / counter-clockwise
  const rawDiff = ((qiblaAngle - effectiveHeading + 540) % 360) - 180;
  const absDiff = Math.abs(rawDiff);

  // Within 4 degrees is considered facing the Kaaba
  const isAlignedWithQibla = absDiff <= 4;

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
            {rawDiff > 0 ? (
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

      {/* iOS Safari Permission prompt banner if orientation is blocked */}
      {requiresIOSPermission && (
        <div className="relative z-10 my-3 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/40 text-center space-y-2">
          <p className="text-xs text-emerald-900 dark:text-emerald-200 font-semibold">
            يتطلب متصفح الآيفون (Safari) نقرة واحدة لتفعيل حساسات البوصلة الحية:
          </p>
          <button
            onClick={requestIOSPermission}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition active:scale-95"
          >
            تفعيل البوصلة التلقائية على الآيفون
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
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
          <div className={`w-0 h-0 border-x-[6px] border-x-transparent border-t-[10px] ${
            isAlignedWithQibla ? 'border-t-emerald-500' : 'border-t-amber-500'
          }`} />
        </div>

        {/* Outer Ring */}
        <div className={`absolute inset-0 rounded-full border-4 transition-all duration-300 ${
          isAlignedWithQibla
            ? 'border-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.35)] ring-4 ring-emerald-500/25'
            : 'border-neutral-200/90 dark:border-neutral-800 shadow-inner'
        }`} />

        {/* Rotating Compass Disc (rotates opposite to phone heading) */}
        <div 
          className="absolute inset-0 rounded-full transition-transform duration-150 ease-out flex items-center justify-center"
          style={{ transform: `rotate(${-effectiveHeading}deg)` }}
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
          <span>الاتجاه الحالي للجهاز:</span>
          <span className="font-mono font-bold text-neutral-900 dark:text-white text-sm">
            {effectiveHeading}° {effectiveHeading >= 337.5 || effectiveHeading < 22.5 ? 'شمال' : effectiveHeading < 67.5 ? 'شمال شرق' : effectiveHeading < 112.5 ? 'شرق' : effectiveHeading < 157.5 ? 'جنوب شرق' : effectiveHeading < 202.5 ? 'جنوب' : effectiveHeading < 247.5 ? 'جنوب غرب' : effectiveHeading < 292.5 ? 'غرب' : 'شمال غرب'}
          </span>
        </div>

        {/* Sensor State Banner */}
        <div className="flex items-center justify-between text-[11px] px-2">
          <span className="text-neutral-400 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${sensorActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
            <span>{sensorActive ? 'حساسات البوصلة الحية تعمل تلقائياً' : 'وضع المعايرة (حاسوب شخصي / بدون مستشعر مغناطيسي)'}</span>
          </span>

          {!sensorActive && (
            <button
              onClick={() => setManualOffset(qiblaAngle - deviceHeading)}
              className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
            >
              محاكاة التوجيه للقبلة
            </button>
          )}
        </div>

        {/* Manual Calibration Slider (works anywhere, especially desktops or manual adjustments) */}
        <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-800">
          <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
            <span>معايرة زاوية البوصلة يدوياً:</span>
            <span className="font-mono font-bold text-neutral-700 dark:text-neutral-300">{effectiveHeading}°</span>
          </div>
          <input
            type="range"
            min="0"
            max="360"
            value={effectiveHeading}
            onChange={e => setManualOffset(Number(e.target.value) - deviceHeading)}
            className="w-full accent-emerald-600 h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg cursor-pointer"
          />
        </div>

      </div>

    </div>
  );
};

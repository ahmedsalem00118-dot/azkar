import { MuezzinOption, PrayerNotificationSettings } from '../types/prayer';

export const MUEZZIN_LIST: MuezzinOption[] = [
  { id: 'adhan1', name: 'الأذان الأول', city: 'صوت مدمج في التطبيق', audioUrl: '/audio/adhan/adhan1.mp3' },
  { id: 'adhan2', name: 'الأذان الثاني', city: 'صوت مدمج في التطبيق', audioUrl: '/audio/adhan/adhan2.mp3' },
  { id: 'adhan3', name: 'الأذان الثالث', city: 'صوت مدمج في التطبيق', audioUrl: '/audio/adhan/adhan3.mp3' },
  { id: 'adhan4', name: 'الأذان الرابع', city: 'صوت مدمج في التطبيق', audioUrl: '/audio/adhan/adhan4.mp3' },
  { id: 'adhan5', name: 'الأذان الخامس', city: 'صوت مدمج في التطبيق', audioUrl: '/audio/adhan/adhan5.mp3' },
];

export const DEFAULT_PRAYER_SETTINGS: PrayerNotificationSettings = {
  adhanSoundEnabled: true,
  selectedMuezzinId: 'adhan1',
  prePrayerAlertEnabled: true,
  prePrayerMinutes: 15,
  enabledPrayers: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
};

const PRAYER_SETTINGS_STORAGE_KEY = 'user_prayer_alert_settings';

export function getPrayerAlertSettings(): PrayerNotificationSettings {
  if (typeof window === 'undefined') return DEFAULT_PRAYER_SETTINGS;
  try {
    const raw = localStorage.getItem(PRAYER_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_PRAYER_SETTINGS;
    return { ...DEFAULT_PRAYER_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PRAYER_SETTINGS;
  }
}

export function savePrayerAlertSettings(settings: PrayerNotificationSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PRAYER_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

// Calculate Qibla direction angle from latitude/longitude (Kaaba: 21.4225° N, 39.8262° E)
export function calculateQiblaAngle(lat: number, lng: number): number {
  const kaabaLat = 21.422487;
  const kaabaLng = 39.826206;

  const phi1 = (lat * Math.PI) / 180;
  const phi2 = (kaabaLat * Math.PI) / 180;
  const deltaLambda = ((kaabaLng - lng) * Math.PI) / 180;

  const y = Math.sin(deltaLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);

  let qibla = (Math.atan2(y, x) * 180) / Math.PI;
  qibla = (qibla + 360) % 360;
  return Math.round(qibla);
}

// Calculate Great Circle distance to Makkah in kilometers
export function calculateDistanceToMakkah(lat: number, lng: number): number {
  const R = 6371; // Earth radius in km
  const kaabaLat = 21.422487;
  const kaabaLng = 39.826206;
  const dLat = ((kaabaLat - lat) * Math.PI) / 180;
  const dLng = ((kaabaLng - lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat * Math.PI) / 180) * Math.cos((kaabaLat * Math.PI) / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}


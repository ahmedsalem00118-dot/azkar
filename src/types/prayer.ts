export interface PrayerTimeItem {
  id: 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
  name: string;
  time24: string;
  time12: string;
  isNext?: boolean;
}

export interface PrayerDayData {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  cityName: string;
  countryName: string;
  hijriDate: string;
}

export interface MuezzinOption {
  id: string;
  name: string;
  city: string;
  audioUrl: string;
}

export interface PrayerNotificationSettings {
  adhanSoundEnabled: boolean;
  selectedMuezzinId: string;
  prePrayerAlertEnabled: boolean;
  prePrayerMinutes: number; // 5, 10, 15, 20, 30
  enabledPrayers: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
}

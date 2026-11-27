import { QuranReciter } from '../types/quran';

export const QURAN_RECITERS: QuranReciter[] = [
  {
    id: 'alafasy',
    name: 'الشيخ مشاري بن راشد العفاسي',
    country: 'الكويت',
    subfolder: 'Alafasy_128kbps',
    fullSurahServer: 'https://server8.mp3quran.net/afs',
    avatarText: 'مشاري',
  },
  {
    id: 'jibreel',
    name: 'الشيخ محمد جبريل',
    country: 'مصر',
    subfolder: 'Muhammad_Jibreel_128kbps',
    fullSurahServer: 'https://server8.mp3quran.net/jbrl',
    avatarText: 'محمد جبريل',
  },
  {
    id: 'minshawy_mujawwad',
    name: 'الشيخ محمد صديق المنشاوي (مجود)',
    country: 'مصر',
    subfolder: 'Minshawy_Mujawwad_192kbps',
    fullSurahServer: 'https://server11.mp3quran.net/minsh_mjwd',
    avatarText: 'المنشاوي مجود',
  },
  {
    id: 'minshawy',
    name: 'الشيخ محمد صديق المنشاوي (مرتل)',
    country: 'مصر',
    subfolder: 'Minshawy_Murattal_128kbps',
    fullSurahServer: 'https://server10.mp3quran.net/minsh',
    avatarText: 'المنشاوي مرتل',
  },
  {
    id: 'abdulbasit',
    name: 'الشيخ عبد الباسط عبد الصمد (مرتل)',
    country: 'مصر',
    subfolder: 'Abdul_Basit_Murattal_192kbps',
    fullSurahServer: 'https://server7.mp3quran.net/basit',
    avatarText: 'عبد الباسط',
  },
  {
    id: 'hussary',
    name: 'الشيخ محمود خليل الحصري',
    country: 'مصر',
    subfolder: 'Husary_128kbps',
    fullSurahServer: 'https://server13.mp3quran.net/husr',
    avatarText: 'الحصري',
  },
  {
    id: 'ajmi',
    name: 'الشيخ أحمد بن علي العجمي',
    country: 'المملكة العربية السعودية',
    subfolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
    fullSurahServer: 'https://server10.mp3quran.net/ajm',
    avatarText: 'العجمي',
  },
  {
    id: 'muaiqly',
    name: 'الشيخ ماهر المعيقلي',
    country: 'المملكة العربية السعودية',
    subfolder: 'Maher_AlMuaiqly_64kbps',
    fullSurahServer: 'https://server12.mp3quran.net/maher',
    avatarText: 'المعيقلي',
  },
  {
    id: 'ghamadi',
    name: 'الشيخ سعد الغامدي',
    country: 'المملكة العربية السعودية',
    subfolder: 'Ghamadi_40kbps',
    fullSurahServer: 'https://server7.mp3quran.net/s_gmd',
    avatarText: 'الغامدي',
  },
  {
    id: 'hudhaify',
    name: 'الشيخ علي بن عبد الرحمن الحذيفي',
    country: 'المدينة المنورة',
    subfolder: 'Hudhaify_128kbps',
    fullSurahServer: 'https://server9.mp3quran.net/hthfi',
    avatarText: 'الحذيفي',
  },
];

export const DEFAULT_RECITER_ID = 'alafasy';

export function getSelectedReciter(id?: string): QuranReciter {
  if (!id && typeof window !== 'undefined') {
    const saved = localStorage.getItem('user_quran_reciter');
    if (saved) {
      const found = QURAN_RECITERS.find(r => r.id === saved);
      if (found) return found;
    }
  }
  return QURAN_RECITERS.find(r => r.id === id) || QURAN_RECITERS[0];
}

export function saveSelectedReciter(id: string): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('user_quran_reciter', id);
    } catch {
      // Ignore
    }
  }
}

/**
 * Returns EveryAyah MP3 URL for a specific surah and ayah
 */
export function getAyahAudioUrl(surahNumber: number, ayahNumberInSurah: number, reciter: QuranReciter): string {
  // Ayah 0 represents the Basmalah recited before the surah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
  if (ayahNumberInSurah === 0) {
    return `https://everyayah.com/data/${reciter.subfolder}/001001.mp3`;
  }
  const sStr = String(surahNumber).padStart(3, '0');
  const aStr = String(ayahNumberInSurah).padStart(3, '0');
  return `https://everyayah.com/data/${reciter.subfolder}/${sStr}${aStr}.mp3`;
}

export function getFallbackAyahAudioUrl(surahNumber: number, ayahNumberInSurah: number, reciter: QuranReciter): string {
  if (ayahNumberInSurah === 0) {
    if (reciter.id === 'ajmi') {
      return `https://everyayah.com/data/Ahmed_ibn_Ali_al-Ajamy_64kbps_QuranExplorer.Com/001001.mp3`;
    }
    if (reciter.id === 'jibreel') {
      return `https://everyayah.com/data/Muhammad_Jibreel_64kbps/001001.mp3`;
    }
    return `https://everyayah.com/data/Alafasy_128kbps/001001.mp3`;
  }
  const sStr = String(surahNumber).padStart(3, '0');
  const aStr = String(ayahNumberInSurah).padStart(3, '0');
  if (reciter.id === 'ajmi') {
    return `https://everyayah.com/data/Ahmed_ibn_Ali_al-Ajamy_64kbps_QuranExplorer.Com/${sStr}${aStr}.mp3`;
  }
  if (reciter.id === 'jibreel') {
    return `https://everyayah.com/data/Muhammad_Jibreel_64kbps/${sStr}${aStr}.mp3`;
  }
  return `https://everyayah.com/data/Alafasy_128kbps/${sStr}${aStr}.mp3`;
}

/**
 * Returns continuous full Surah MP3 stream URL for seamless uninterrupted playback
 */
export function getFullSurahAudioUrl(surahNumber: number, reciter: QuranReciter): string {
  const sStr = String(surahNumber).padStart(3, '0');
  const server = reciter.fullSurahServer || 'https://server8.mp3quran.net/afs';
  return `${server}/${sStr}.mp3`;
}

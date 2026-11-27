export type AzkarCategoryId = 
  | 'deceased'
  | 'sabah' 
  | 'masaa' 
  | 'salah' 
  | 'sleep' 
  | 'waking' 
  | 'masjid' 
  | 'hisn'
  | 'quranic' 
  | 'prophetic';

export interface ZikrItem {
  id: string;
  category: AzkarCategoryId;
  title?: string;
  text: string;
  count: number;
  fadl?: string;
  source?: string;
  transliteration?: string;
  audioUrl?: string;
}

export interface CategoryMeta {
  id: AzkarCategoryId;
  title: string;
  subtitle: string;
  iconName: string;
  badgeColor: string;
  bgGradient: string;
  recommendedTime: 'morning' | 'evening' | 'night' | 'all-day';
}

export interface UserCustomZikr {
  id: string;
  title: string;
  text: string;
  count: number;
  createdAt: number;
}

export interface DayProgress {
  date: string; // YYYY-MM-DD
  completedZikrIds: string[];
  zikrCounts: Record<string, number>; // zikrId -> count done
  totalTasbihCount: number;
}

export interface AppSettings {
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'cairo' | 'amiri';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
  showIPhoneFrame: boolean;
  fullScreenTasbih: boolean;
}

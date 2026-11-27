import { sound, triggerHaptic } from './haptics';

export interface SmartNotificationSettings {
  enabled: boolean;
  morningEnabled: boolean;
  morningTime: string; // "HH:MM" e.g. "06:30"
  eveningEnabled: boolean;
  eveningTime: string; // "HH:MM" e.g. "17:00"
  alertIfNotOpened: boolean; // Smart reminder if app wasn't opened during morning/evening window
  autoMuteIfCompleted: boolean; // Smart mute: suppress notification if user already read azkar today
  soundAlert: boolean;
  vibrateAlert: boolean;
  includeDedication: boolean;
}

export interface InAppNotificationPayload {
  id: string;
  type: 'morning' | 'evening';
  title: string;
  body: string;
  targetCategory: 'sabah' | 'masaa';
  timestamp: number;
}

const STORAGE_KEYS = {
  SETTINGS: 'azkar_smart_notifications_settings',
  LAST_OPEN: 'azkar_app_last_opened_at',
  LAST_MORNING_SENT: 'azkar_last_morning_notification_date',
  LAST_EVENING_SENT: 'azkar_last_evening_notification_date',
};

export const DEFAULT_SMART_NOTIFICATION_SETTINGS: SmartNotificationSettings = {
  enabled: true,
  morningEnabled: true,
  morningTime: '06:30',
  eveningEnabled: true,
  eveningTime: '17:00',
  alertIfNotOpened: true,
  autoMuteIfCompleted: true,
  soundAlert: true,
  vibrateAlert: true,
  includeDedication: true,
};

type NotificationSubscriber = (payload: InAppNotificationPayload) => void;
const subscribers: Set<NotificationSubscriber> = new Set();

export function subscribeToNotifications(cb: NotificationSubscriber): () => void {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}

function notifySubscribers(payload: InAppNotificationPayload) {
  subscribers.forEach(cb => {
    try {
      cb(payload);
    } catch {
      // Ignore subscriber errors
    }
  });
}

/**
 * Get current smart notification settings from LocalStorage
 */
export function getSmartNotificationSettings(): SmartNotificationSettings {
  if (typeof window === 'undefined') return DEFAULT_SMART_NOTIFICATION_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SMART_NOTIFICATION_SETTINGS;
    return { ...DEFAULT_SMART_NOTIFICATION_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SMART_NOTIFICATION_SETTINGS;
  }
}

/**
 * Save smart notification settings
 */
export function saveSmartNotificationSettings(settings: SmartNotificationSettings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Record that the user opened/interacted with the app
 */
export function recordAppActivity() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_OPEN, Date.now().toString());
  } catch {
    // Ignore
  }
}

/**
 * Check if the browser supports notifications
 */
export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Get current notification permission
 */
export function getNotificationPermissionStatus(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

/**
 * Request notification permission from the user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!isNotificationSupported()) return 'unsupported';
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch {
    return 'denied';
  }
}

function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Check if a notification of this type has already been delivered today
 */
export function hasSentNotificationToday(type: 'morning' | 'evening'): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const key = type === 'morning' ? STORAGE_KEYS.LAST_MORNING_SENT : STORAGE_KEYS.LAST_EVENING_SENT;
    const lastDate = localStorage.getItem(key);
    return lastDate === getTodayDateString();
  } catch {
    return false;
  }
}

/**
 * Mark that a notification of this type has been delivered today
 */
export function markNotificationSentToday(type: 'morning' | 'evening') {
  if (typeof window === 'undefined') return;
  try {
    const key = type === 'morning' ? STORAGE_KEYS.LAST_MORNING_SENT : STORAGE_KEYS.LAST_EVENING_SENT;
    localStorage.setItem(key, getTodayDateString());
  } catch {
    // Ignore
  }
}

/**
 * Get the gentle notification texts tailored with spiritual warmth and father dedication
 */
export function getNotificationContent(type: 'morning' | 'evening', includeDedication: boolean = true): {
  title: string;
  body: string;
  targetCategory: 'sabah' | 'masaa';
} {
  const dedicationSuffix = includeDedication
    ? '\n• صدقة جارية على روح والدي عبد الفتاح أمين سالم رحمه الله'
    : '';

  if (type === 'morning') {
    return {
      title: 'أذكار الصباح ☀️ بركة يومك وحفظك',
      body: `أصبحنا وأصبح الملك لله.. حان وقت أذكار الصباح لتستفتح يومك بذكر الله وتيسيره.${dedicationSuffix}`,
      targetCategory: 'sabah',
    };
  }

  return {
    title: 'أذكار المساء 🌙 سكينة القلب وحصنك',
    body: `أمسينا وأمسى الملك لله.. حصّن نفسك وبيتك بأذكار المساء لتنعم بالسكينة وطمأنينة القلب.${dedicationSuffix}`,
    targetCategory: 'masaa',
  };
}

/**
 * Deliver a gentle notification (via Service Worker, Web Notification API, audio, or in-app)
 */
export async function triggerSmartNotification(
  type: 'morning' | 'evening',
  isTest: boolean = false
): Promise<boolean> {
  const settings = getSmartNotificationSettings();
  if (!settings.enabled && !isTest) return false;

  const content = getNotificationContent(type, settings.includeDedication);

  // Play peaceful chime
  if (settings.soundAlert) {
    sound.playGentleNotification(true);
  }
  if (settings.vibrateAlert) {
    triggerHaptic('success', true);
  }

  // Broadcast in-app banner for active viewers
  notifySubscribers({
    id: `${type}-${Date.now()}`,
    type,
    title: content.title,
    body: content.body,
    targetCategory: content.targetCategory,
    timestamp: Date.now(),
  });

  if (!isTest) {
    markNotificationSentToday(type);
  }

  // System Notification via Web Notification API or Service Worker
  if (isNotificationSupported() && Notification.permission === 'granted') {
    try {
      // 1. Prefer Service Worker registration if available (works even in background/standalone)
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready.catch(() => null);
        if (registration && 'showNotification' in registration) {
          await registration.showNotification(content.title, {
            body: content.body,
            icon: '/pwa-192x192.png',
            badge: '/favicon.png',
            tag: `azkar-${type}`,
            data: {
              targetCategory: content.targetCategory,
              url: `/?category=${content.targetCategory}`,
            },
          });
          return true;
        }
      }

      // 2. Direct Window Notification fallback
      const notif = new Notification(content.title, {
        body: content.body,
        icon: '/pwa-192x192.png',
        tag: `azkar-${type}`,
      });

      notif.onclick = () => {
        if (typeof window !== 'undefined') {
          window.focus();
        }
        notif.close();
      };
      return true;
    } catch {
      // Notification blocked or restricted in frame
    }
  }

  return true;
}

/**
 * Test a notification immediately with sound and visual alert
 */
export async function sendTestNotification(type: 'morning' | 'evening'): Promise<boolean> {
  if (isNotificationSupported() && Notification.permission === 'default') {
    await requestNotificationPermission();
  }
  return triggerSmartNotification(type, true);
}

/**
 * Evaluates current time and decides whether to send morning/evening reminders
 * Can be called periodically by the app lifecycle
 */
export function checkAndDeliverScheduledNotification(
  isMorningCompletedToday: boolean = false,
  isEveningCompletedToday: boolean = false
): boolean {
  const settings = getSmartNotificationSettings();
  if (!settings.enabled) return false;

  const now = new Date();
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTimeStr = `${String(currentHours).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`;

  // Helper to compare time strings with tolerance window of 10 minutes
  const isTimeForAlert = (targetTime: string): boolean => {
    const [tH, tM] = targetTime.split(':').map(Number);
    const diffMinutes = (currentHours * 60 + currentMinutes) - (tH * 60 + tM);
    // Fires if within 0 to 15 minutes past the scheduled time
    return diffMinutes >= 0 && diffMinutes <= 15;
  };

  // 1. Check Morning Alert
  if (settings.morningEnabled && !hasSentNotificationToday('morning')) {
    if (isTimeForAlert(settings.morningTime)) {
      // Smart Auto-Mute: If the user already completed morning azkar today, suppress notification
      if (settings.autoMuteIfCompleted && isMorningCompletedToday) {
        markNotificationSentToday('morning');
        return false;
      }
      triggerSmartNotification('morning');
      return true;
    }
  }

  // 2. Check Evening Alert
  if (settings.eveningEnabled && !hasSentNotificationToday('evening')) {
    if (isTimeForAlert(settings.eveningTime)) {
      // Smart Auto-Mute: If the user already completed evening azkar today, suppress notification
      if (settings.autoMuteIfCompleted && isEveningCompletedToday) {
        markNotificationSentToday('evening');
        return false;
      }
      triggerSmartNotification('evening');
      return true;
    }
  }

  return false;
}

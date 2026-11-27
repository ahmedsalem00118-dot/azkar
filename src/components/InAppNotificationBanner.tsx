import React, { useEffect, useState } from 'react';
import { Sun, Moon, X, ChevronLeft, Sparkles, Bell } from 'lucide-react';
import { InAppNotificationPayload } from '../utils/smartNotifications';
import { sound, triggerHaptic } from '../utils/haptics';

interface InAppNotificationBannerProps {
  notification: InAppNotificationPayload | null;
  onDismiss: () => void;
  onNavigateToCategory: (category: 'sabah' | 'masaa') => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const InAppNotificationBanner: React.FC<InAppNotificationBannerProps> = ({
  notification,
  onDismiss,
  onNavigateToCategory,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (notification) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onDismiss, 300);
      }, 10000);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [notification, onDismiss]);

  if (!notification || !isVisible) return null;

  const isMorning = notification.type === 'morning';

  const handleClick = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('medium', vibrationEnabled);
    setIsVisible(false);
    onNavigateToCategory(notification.targetCategory);
    setTimeout(onDismiss, 300);
  };

  return (
    <div 
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-md animate-in slide-in-from-top-4 duration-300 pointer-events-auto"
      dir="rtl"
    >
      <div 
        onClick={handleClick}
        className={`rounded-2xl p-3.5 shadow-xl border cursor-pointer backdrop-blur-xl transition active:scale-[0.99] ${
          isMorning
            ? 'bg-gradient-to-r from-amber-500/95 via-amber-600/90 to-amber-700/95 text-white border-amber-400/40'
            : 'bg-gradient-to-r from-indigo-700/95 via-purple-700/90 to-slate-800/95 text-white border-indigo-400/40'
        }`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
              isMorning ? 'bg-amber-400 text-amber-950' : 'bg-indigo-500 text-white'
            }`}>
              {isMorning ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </div>

            <div className="min-w-0 text-right">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">
                  تنبيه ذكي الآن
                </span>
                <span className="text-xs font-bold truncate">
                  {notification.title}
                </span>
              </div>
              <p className="text-[11px] text-white/90 line-clamp-2 mt-1 leading-relaxed">
                {notification.body}
              </p>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              sound.playTap(soundEnabled);
              setIsVisible(false);
              setTimeout(onDismiss, 300);
            }}
            className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-2.5 pt-2 border-t border-white/15 flex items-center justify-between text-xs font-bold text-white/95">
          <span className="flex items-center gap-1 text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span>انقر لبدء قراءة أذكارك مباشرة</span>
          </span>
          <div className="flex items-center gap-0.5 text-amber-200">
            <span>ابدأ الآن</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
};

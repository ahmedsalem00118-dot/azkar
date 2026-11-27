import React from 'react';
import { Wifi, BatteryMedium, Signal, Smartphone, Maximize2 } from 'lucide-react';

interface IPhoneFrameProps {
  children: React.ReactNode;
  enabled: boolean;
  onToggleFrame: () => void;
  timeStr?: string;
}

export const IPhoneFrame: React.FC<IPhoneFrameProps> = ({
  children,
  enabled,
  onToggleFrame,
  timeStr,
}) => {
  const currentTime = timeStr || new Intl.DateTimeFormat('ar-SA', { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());

  // Check if screen is mobile (<768px). On phones, always use native full screen
  const isMobileScreen = typeof window !== 'undefined' && window.innerWidth < 768;

  // Native mobile responsive view (no artificial outer phone frame on phones or when disabled)
  if (!enabled || isMobileScreen) {
    return (
      <div className="min-h-screen w-full bg-[#f2f2f7] dark:bg-black text-neutral-900 dark:text-neutral-100 flex flex-col items-center transition-colors duration-300">
        <div className="w-full max-w-2xl min-h-screen flex flex-col bg-[#f2f2f7] dark:bg-black relative shadow-2xs">
          {children}
        </div>
      </div>
    );
  }

  // Realistic iPhone frame for desktop preview
  return (
    <div className="min-h-screen w-full bg-[#0b120f] flex flex-col items-center justify-center p-2 sm:p-6 transition-colors duration-300">
      {/* View Switcher Controls at top for desktop */}
      <div className="hidden sm:flex fixed top-4 left-4 z-50 items-center gap-2">
        <button
          onClick={onToggleFrame}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-900/90 backdrop-blur-md border border-neutral-700 shadow-xl text-xs font-medium text-neutral-200 hover:bg-neutral-800 active:scale-95 transition"
          title="عرض التطبيق مباشرة بدون إطار"
        >
          <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>ملء الشاشة المباشر</span>
        </button>
      </div>

      {/* Realistic iPhone 16 Pro Frame */}
      <div className="relative w-full max-w-[420px] h-[860px] max-h-[96vh] rounded-[50px] bg-neutral-900 p-[10px] shadow-[0_25px_70px_rgba(0,0,0,0.8),0_0_0_2px_rgba(255,255,255,0.12)] border-[3px] border-neutral-800 flex flex-col overflow-hidden">
        
        {/* Side physical buttons simulation */}
        <div className="hidden sm:block absolute -left-[14px] top-28 w-[4px] h-12 bg-neutral-700 rounded-l-md" />
        <div className="hidden sm:block absolute -left-[14px] top-44 w-[4px] h-14 bg-neutral-700 rounded-l-md" />
        <div className="hidden sm:block absolute -left-[14px] top-60 w-[4px] h-14 bg-neutral-700 rounded-l-md" />
        <div className="hidden sm:block absolute -right-[14px] top-36 w-[4px] h-20 bg-neutral-700 rounded-r-md" />

        {/* Inner Phone Screen */}
        <div className="relative flex-1 min-h-0 w-full h-full rounded-[42px] bg-[#f2f2f7] dark:bg-black overflow-hidden flex flex-col border border-black/20">
          
          {/* iOS Dynamic Island & Status Bar */}
          <div className="w-full pt-3 px-6 pb-1.5 flex items-center justify-between text-neutral-900 dark:text-white text-xs select-none bg-white dark:bg-neutral-900 shrink-0 pointer-events-none z-30">
            {/* Clock */}
            <span className="font-semibold text-xs tracking-tight">{currentTime}</span>

            {/* Dynamic Island */}
            <div className="w-24 h-5 bg-black rounded-full flex items-center justify-end px-2 gap-1.5 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center">
                <div className="w-0.5 h-0.5 rounded-full bg-[#1e3a8a]" />
              </div>
            </div>

            {/* Status Icons */}
            <div className="flex items-center gap-1 opacity-90 text-[10px]">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <BatteryMedium className="w-4 h-4" />
            </div>
          </div>

          {/* Screen Content - with min-h-0 for proper flex child scrolling */}
          <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden relative flex flex-col">
            {children}
          </div>

          {/* iOS Home Indicator Bar */}
          <div className="w-full h-4 pointer-events-none flex items-center justify-center bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md shrink-0">
            <div className="w-28 h-1 bg-neutral-400 dark:bg-neutral-600 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

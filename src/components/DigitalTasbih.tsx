import React, { useState } from 'react';
import { RotateCcw, Volume2, VolumeX, Smartphone, Check, Sparkles } from 'lucide-react';
import { TASBIH_PRESETS } from '../data/azkarData';
import { sound, triggerHaptic } from '../utils/haptics';

interface DigitalTasbihProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  vibrationEnabled: boolean;
  onUpdateTotalTasbih: (delta: number) => void;
  todayTasbihTotal: number;
}

export const DigitalTasbih: React.FC<DigitalTasbihProps> = ({
  soundEnabled,
  onToggleSound,
  vibrationEnabled,
  onUpdateTotalTasbih,
  todayTasbihTotal,
}) => {
  const [selectedZikr, setSelectedZikr] = useState<string>(TASBIH_PRESETS[0].text);
  const [customZikr, setCustomZikr] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [targetCount, setTargetCount] = useState<number>(33); // 33, 100, 1000, 0 (infinity)
  const [count, setCount] = useState<number>(0);
  const [rounds, setRounds] = useState<number>(0);
  const [fullScreenMode, setFullScreenMode] = useState<boolean>(false);
  const [isPressing, setIsPressing] = useState<boolean>(false);

  const activeZikrText = isCustomMode ? (customZikr || 'ذكر مخصص') : selectedZikr;
  const isTargetMode = targetCount > 0;
  const progressPercent = isTargetMode ? Math.min(100, Math.round((count / targetCount) * 100)) : 100;

  const handleIncrement = () => {
    setIsPressing(true);
    setTimeout(() => setIsPressing(false), 120);

    const nextCount = count + 1;
    onUpdateTotalTasbih(1);

    if (isTargetMode && nextCount >= targetCount) {
      setCount(0);
      setRounds(r => r + 1);
      sound.playRoundComplete(soundEnabled);
      triggerHaptic('success', vibrationEnabled);
    } else {
      setCount(nextCount);
      sound.playTap(soundEnabled);
      triggerHaptic('medium', vibrationEnabled);
    }
  };

  const handleReset = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('light', vibrationEnabled);
    setCount(0);
    setRounds(0);
  };

  // SVG Circular dial
  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = isTargetMode
    ? circumference - (count / targetCount) * circumference
    : 0;

  return (
    <div className={`flex-1 flex flex-col items-center justify-between p-4 max-w-md mx-auto w-full pb-24 ${fullScreenMode ? 'cursor-pointer' : ''}`}>
      
      {/* Top Controls: Sound, Full Screen mode, Reset */}
      <div className="w-full flex items-center justify-between pb-2 border-b border-neutral-200/60 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFullScreenMode(!fullScreenMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
              fullScreenMode
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
            }`}
            title="انقر في أي مكان بالشاشة للتسبيح"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{fullScreenMode ? 'إلغاء وضع ملء الشاشة' : 'نقر ملء الشاشة'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSound}
            className="p-2 rounded-full text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            onClick={handleReset}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-neutral-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-medium transition"
            title="تصفير العداد"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>تصفير</span>
          </button>
        </div>
      </div>

      {/* Zikr Presets Carousel */}
      {!fullScreenMode && (
        <div className="w-full my-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {TASBIH_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  sound.playTap(soundEnabled);
                  triggerHaptic('light', vibrationEnabled);
                  setSelectedZikr(preset.text);
                  setIsCustomMode(false);
                  setCount(0);
                }}
                className={`px-3 py-1.5 rounded-2xl text-xs font-medium whitespace-nowrap transition shrink-0 ${
                  !isCustomMode && selectedZikr === preset.text
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                    : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200'
                }`}
              >
                {preset.text}
              </button>
            ))}
            <button
              onClick={() => {
                sound.playTap(soundEnabled);
                setIsCustomMode(true);
              }}
              className={`px-3 py-1.5 rounded-2xl text-xs font-medium whitespace-nowrap transition shrink-0 ${
                isCustomMode
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                  : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200'
              }`}
            >
              + ذكر آخر
            </button>
          </div>

          {/* Custom Zikr Input */}
          {isCustomMode && (
            <div className="mt-2 flex gap-2 animate-in fade-in">
              <input
                type="text"
                value={customZikr}
                onChange={e => setCustomZikr(e.target.value)}
                placeholder="اكتب الذكر أو الدعاء المفضل لديك..."
                className="flex-1 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>
      )}

      {/* Target Selector: 33, 100, 1000, Unlimited */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-neutral-200/60 dark:bg-neutral-800/80 text-xs">
        {[33, 100, 1000, 0].map(val => (
          <button
            key={val}
            onClick={() => {
              sound.playTap(soundEnabled);
              triggerHaptic('light', vibrationEnabled);
              setTargetCount(val);
              setCount(0);
            }}
            className={`px-3 py-1 rounded-xl font-bold transition ${
              targetCount === val
                ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            {val === 0 ? 'مفتوح ∞' : `${val}`}
          </button>
        ))}
      </div>

      {/* Main Big Haptic Counter Dial */}
      <div
        onClick={handleIncrement}
        className="my-auto relative flex flex-col items-center justify-center select-none active:scale-[0.98] transition-transform duration-100 cursor-pointer"
      >
        {/* Subtle pulsing background glow */}
        <div className="absolute w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        {/* Circular SVG Gauge */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 260 260">
            {/* Background track */}
            <circle
              cx="130"
              cy="130"
              r={radius}
              stroke="currentColor"
              strokeWidth="10"
              fill="transparent"
              className="text-neutral-200/80 dark:text-neutral-800"
            />
            {/* Active progress */}
            {isTargetMode && (
              <circle
                cx="130"
                cy="130"
                r={radius}
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="text-emerald-600 dark:text-emerald-400 transition-all duration-150"
              />
            )}
          </svg>

          {/* Center Touch Dial */}
          <div
            className={`absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-gradient-to-b from-white to-neutral-100 dark:from-neutral-800 dark:to-neutral-900 shadow-[0_12px_35px_rgba(0,0,0,0.15)] dark:shadow-[0_12px_35px_rgba(0,0,0,0.5)] border border-neutral-200 dark:border-neutral-700/60 flex flex-col items-center justify-center p-4 transition-transform duration-75 ${
              isPressing ? 'scale-[0.96] ring-4 ring-emerald-500/30' : 'scale-100'
            }`}
          >
            {/* Selected Zikr label */}
            <span className="font-amiri text-sm sm:text-base text-neutral-600 dark:text-neutral-300 font-bold text-center line-clamp-2 px-2 max-w-[200px]">
              {activeZikrText}
            </span>

            {/* Giant Number Counter */}
            <span className="text-5xl sm:text-6xl font-black text-neutral-900 dark:text-white tracking-tighter my-1">
              {count}
            </span>

            {/* Target & Rounds information */}
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-400 dark:text-neutral-500">
              {isTargetMode ? (
                <span>الهدف: {targetCount}</span>
              ) : (
                <span>عداد حر</span>
              )}
              {rounds > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                  {rounds} دورة
                </span>
              )}
            </div>

            <span className="text-[11px] text-emerald-600/70 dark:text-emerald-400/70 mt-2 font-medium">
              المس للعد
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Summary Bar: Today's Tasbih total */}
      <div className="w-full grid grid-cols-2 gap-3">
        <div className="p-3 rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/70 text-center">
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500 block">تسبيحات اليوم</span>
          <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{todayTasbihTotal}</span>
        </div>

        <div className="p-3 rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/70 text-center">
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500 block">الدورات المنجزة</span>
          <span className="text-lg font-black text-neutral-900 dark:text-white">{rounds}</span>
        </div>
      </div>

    </div>
  );
};

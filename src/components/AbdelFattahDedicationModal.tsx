import React, { useState, useEffect } from 'react';
import { X, Heart, Share2, Copy, Check, Sparkles, HandHeart } from 'lucide-react';
import { sound, triggerHaptic } from '../utils/haptics';

interface AbdelFattahDedicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const AbdelFattahDedicationModal: React.FC<AbdelFattahDedicationModalProps> = ({
  isOpen,
  onClose,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [copied, setCopied] = useState(false);
  const [amenCount, setAmenCount] = useState<number>(() => {
    if (typeof window === 'undefined') return 33;
    const saved = localStorage.getItem('abdel_fattah_salem_amen_count');
    return saved ? parseInt(saved, 10) : 33;
  });
  const [hasPrayedThisSession, setHasPrayedThisSession] = useState(false);

  if (!isOpen) return null;

  const fullDuaText = `صدقة جارية على روح والدي عبد الفتاح أمين سالم رحمه الله:

اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهِ مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الأَبْيَضُ مِنَ الدَّنَسِ.

اللَّهُمَّ أَبْدِلْهُ دَاراً خَيْراً مِنْ دَارِهِ، وَأَهْلاً خَيْراً مِنْ أَهْلِهِ، وَأَدْخِلْهُ الْجَنَّةَ، وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ وَمِنْ عَذَابِ النَّارِ.

اللَّهُمَّ اجْعَلْ قَبْرَهُ رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ وَلا تَجْعَلْهُ حُفْرَةً مِنْ حُفَرِ النَّارِ، وَافْسَحْ لَهُ فِي قَبْرِهِ مَدَّ بَصَرِهِ، وَامْلأْ قَبْرَهُ رِضاً وَنُوراً وَفُسْحَةً وَسُرُوراً.

اللَّهُمَّ إِنَّهُ فِي ذِمَّتِكَ وَحَبْلِ جِوَارِكَ، فَقِهِ فِتْنَةَ الْقَبْرِ وَعَذَابَ النَّارِ، وَأَنْتَ أَهْلُ الْوَفَاءِ وَالْحَقِّ، فَاغْفِرْ لَهُ وَارْحَمْهُ إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ.

اللَّهُمَّ اجْعَلْ هَذَا الْعَمَلَ وَقِرَاءَةَ الْقُرْآنِ وَالأَذْكَارَ نُوراً وَصَدَقَةً جَارِيَةً فِي مِيزَانِ حَسَنَاتِهِ إِلَى يَوْمِ الْقِيَامَةِ، وَارْفَعْ دَرَجَتَهُ فِي الْمَهْدِيِّينَ، وَاجْمَعْنَا بِهِ فِي الْفِرْدَوْسِ الأَعْلَى مِنْ غَيْرِ حِسَابٍ وَلا سَابِقَةِ عَذَابٍ. آمين يا رب العالمين.`;

  const handleAmen = () => {
    sound.playTap(soundEnabled);
    triggerHaptic('success', vibrationEnabled);
    const newCount = amenCount + 1;
    setAmenCount(newCount);
    setHasPrayedThisSession(true);
    try {
      localStorage.setItem('abdel_fattah_salem_amen_count', String(newCount));
    } catch {
      // Ignore
    }
  };

  const handleCopy = () => {
    sound.playTap(soundEnabled);
    navigator.clipboard.writeText(fullDuaText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    sound.playTap(soundEnabled);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'صدقة جارية على روح عبد الفتاح أمين سالم',
          text: fullDuaText,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopy();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg rounded-t-[32px] sm:rounded-3xl bg-[#fdfbf7] dark:bg-neutral-900 border border-amber-500/30 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        dir="rtl"
      >
        {/* iOS Grabber handle */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-amber-400/40 rounded-full" />
        </div>

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 pb-3 border-b border-amber-500/20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Heart className="w-4 h-4 fill-emerald-500/40" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
                صدقة جارية لوجه الله تعالى
              </h2>
              <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                على روح والدي عبد الفتاح أمين سالم رحمه الله
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          
          {/* Top Memorial Ribbon */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-amber-500/15 to-emerald-500/10 border border-amber-500/30 text-center space-y-1.5 shadow-2xs">
            <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
              إهداء وصدقة جارية
            </span>
            <h3 className="text-lg sm:text-xl font-bold font-amiri text-neutral-900 dark:text-white">
              عبد الفتاح أمين سالم
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-medium">
              «إِذَا مَاتَ الإِنْسَانُ انْقَطَعَ عَنْهُ عَمَلُهُ إِلاَّ مِنْ ثَلاَثَةٍ: إِلاَّ مِنْ صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ»
            </p>
          </div>

          {/* Sincere Prayer Block */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-800/90 border border-neutral-200 dark:border-neutral-700 space-y-3.5 shadow-xs">
            <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>دعاء مأثور للمتوفى بالرحمة والمغفرة:</span>
            </h4>

            <p className="font-amiri text-lg sm:text-xl text-neutral-800 dark:text-neutral-100 text-center leading-loose tracking-wide">
              «اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهِ مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الأَبْيَضُ مِنَ الدَّنَسِ، وَاجْعَلْ قَبْرَهُ رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ، وَأَسْكِنْهُ الْفِرْدَوْسَ الأَعْلَى»
            </p>

            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-700/80 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed text-justify space-y-1.5">
              <p>
                اللهم اجعل ثواب كل حرف يُقرأ في هذا المصحف وكل تسبيحة وذكر واستغفار في هذا التطبيق في ميزان حسناته ونوراً ساطعاً في قبره إلى يوم يبعثون.
              </p>
            </div>
          </div>

          {/* Interactive Amen Button & Counter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
            <div className="text-center sm:text-right">
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 block">
                شارك بالدعاء والتأمين لنيل الأجر والثواب
              </span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                أمّن على الدعاء: <strong className="text-emerald-700 dark:text-emerald-300">{amenCount}</strong> مؤمن
              </span>
            </div>

            <button
              onClick={handleAmen}
              className={`px-5 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-md active:scale-95 transition ${
                hasPrayedThisSession
                  ? 'bg-emerald-700 text-white shadow-emerald-700/20'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 animate-pulse'
              }`}
            >
              <HandHeart className="w-4 h-4" />
              <span>{hasPrayedThisSession ? 'جزاك الله خيراً (تم التأمين)' : 'آمين يا رب العالمين 🤲'}</span>
            </button>
          </div>

          {/* Actions: Copy & Share */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleCopy}
              className="flex-1 py-2.5 px-3 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 flex items-center justify-center gap-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>تم النسخ بنجاح</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-neutral-400" />
                  <span>نسخ الدعاء</span>
                </>
              )}
            </button>

            <button
              onClick={handleShare}
              className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition active:scale-95"
            >
              <Share2 className="w-4 h-4" />
              <span>مشاركة الدعاء مع الأهل والأصدقاء</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

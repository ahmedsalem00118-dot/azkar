import React from 'react';
import { Share, PlusSquare, Smartphone, X, CheckCircle2 } from 'lucide-react';

interface PWAInstallGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallGuide: React.FC<PWAInstallGuideProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-2xl p-6 text-neutral-900 dark:text-white"
        dir="rtl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">تثبيت التطبيق على الآيفون</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">تشغيل كتطبيق أصلي بكامل الشاشة</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500 hover:text-neutral-800 dark:hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-5 space-y-4">
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 font-bold text-sm">
              1
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                <span>اضغط زر المشاركة</span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 text-xs">
                  <Share className="w-3.5 h-3.5 inline ml-1" /> مشاركة
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                ستجده في شريط سفاري السفلي على جهاز الآيفون الخاص بك.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-bold text-sm">
              2
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                <span>اختر «إضافة إلى الشاشة الرئيسية»</span>
                <PlusSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                مرر قائمة الخيارات لأسفل وانقر على "Add to Home Screen".
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 font-bold text-sm">
              3
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                <span>اضغط «إضافة» (Add) في الأعلى</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                سيتوفر تطبيق الأذكار مباشرة على شاشة هاتفك مع أيقونة فاخرة، ويعمل بكامل كفاءته حتى بدون إنترنت!
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] font-bold text-sm text-white shadow-lg shadow-emerald-600/30 transition cursor-pointer"
        >
          فهمت، شكراً لك
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { X, ArrowDownToLine, Check, RefreshCw, WifiOff, Volume2, Vibrate, Moon, Sun, Monitor, Type, RotateCcw, Smartphone, ShieldCheck, Heart, Bell } from 'lucide-react';
import { AppSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onResetTodayProgress: () => void;
  onOpenPWAGuide: () => void;
  onOpenNotifications?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetTodayProgress,
  onOpenPWAGuide,
  onOpenNotifications,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md rounded-t-[32px] sm:rounded-3xl bg-[#f2f2f7] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        dir="rtl"
      >
        {/* iOS Grabber handle */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-neutral-300 dark:bg-neutral-700 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 border-b border-neutral-200/60 dark:border-neutral-800">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">إعدادات التطبيق</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Settings Groups */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          
          <AndroidUpdateSetting />

          {/* Group 1: Appearance & Theme */}
          <div>
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
              المظهر والشاشة
            </span>
            <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-700/60">
              
              {/* Theme Selector */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Moon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    نمط المظهر
                  </span>
                </div>

                <div className="flex rounded-xl bg-neutral-100 dark:bg-neutral-900 p-0.5 text-xs font-bold">
                  <button
                    onClick={() => onUpdateSettings({ theme: 'light' })}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      settings.theme === 'light'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    فاتح
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ theme: 'dark' })}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      settings.theme === 'dark'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-400 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    داكن
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ theme: 'system' })}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      settings.theme === 'system'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-500 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    تلقائي
                  </button>
                </div>
              </div>

              {/* iPhone Frame Simulator Toggle */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                      إطار هاتف الآيفون (iPhone 16 Pro)
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      محاكاة شكل الآيفون مع الجزيرة التفاعلية
                    </span>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={settings.showIPhoneFrame}
                  onChange={e => onUpdateSettings({ showIPhoneFrame: e.target.checked })}
                  className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Group 2: Typography */}
          <div>
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
              الخطوط وحجم النص
            </span>
            <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-700/60">
              
              {/* Font Type */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-600 flex items-center justify-center">
                    <Type className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    نوع الخط
                  </span>
                </div>

                <div className="flex rounded-xl bg-neutral-100 dark:bg-neutral-900 p-0.5 text-xs font-bold">
                  <button
                    onClick={() => onUpdateSettings({ fontFamily: 'cairo' })}
                    className={`px-3 py-1 rounded-lg transition ${
                      settings.fontFamily === 'cairo'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    عصري (Cairo)
                  </button>
                  <button
                    onClick={() => onUpdateSettings({ fontFamily: 'amiri' })}
                    className={`px-3 py-1 rounded-lg font-amiri transition ${
                      settings.fontFamily === 'amiri'
                        ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm'
                        : 'text-neutral-500'
                    }`}
                  >
                    عثماني (أميري)
                  </button>
                </div>
              </div>

              {/* Font Size */}
              <div className="p-3.5 flex items-center justify-between">
                <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  حجم النص
                </span>

                <div className="flex rounded-xl bg-neutral-100 dark:bg-neutral-900 p-0.5 text-xs font-bold">
                  {(['sm', 'md', 'lg', 'xl'] as const).map(size => {
                    const label = { sm: 'صغير', md: 'متوسط', lg: 'كبير', xl: 'أكبر' }[size];
                    return (
                      <button
                        key={size}
                        onClick={() => onUpdateSettings({ fontSize: size })}
                        className={`px-2.5 py-1 rounded-lg transition ${
                          settings.fontSize === size
                            ? 'bg-white dark:bg-neutral-800 text-emerald-600 shadow-sm'
                            : 'text-neutral-500'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Group 3: Sound & Haptics */}
          <div>
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
              التفاعل والأصوات
            </span>
            <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-700/60">
              
              {/* Sound */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                      المؤثرات الصوتية
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      صوت النقر الهادئ ونغمة إتمام الذكر
                    </span>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={e => onUpdateSettings({ soundEnabled: e.target.checked })}
                  className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                />
              </div>

              {/* Vibration */}
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
                    <Vibrate className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                      الاهتزاز اللمسي (Haptic)
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      اهتزاز نبضي خفيف عند كل تسبيحة
                    </span>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={settings.vibrationEnabled}
                  onChange={e => onUpdateSettings({ vibrationEnabled: e.target.checked })}
                  className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Group 4: Smart Notifications */}
          {onOpenNotifications && (
            <div>
              <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
                التنبيهات والأذكار الذكية
              </span>
              <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden">
                <div className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 block">
                        تنبيهات أذكار الصباح والمساء
                      </span>
                      <span className="text-[10px] text-neutral-400">
                        تنبيه لطيف ذكي في أوقاتها المناسبة إذا لم تفتح التطبيق
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenNotifications();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs active:scale-95 shrink-0"
                  >
                    ضبط المواعيد
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Group 5: Data & Reset */}
          <div>
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 mr-3 block mb-1.5">
              إدارة الورد اليومي
            </span>
            <div className="rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/80 overflow-hidden">
              <button
                onClick={() => {
                  if (confirm('هل تريد بالتأكيد إعادة تصفير تقدم أذكار اليوم؟')) {
                    onResetTodayProgress();
                    alert('تمت إعادة ضبط أذكار اليوم بنجاح.');
                  }
                }}
                className="w-full p-3.5 flex items-center justify-between text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition text-right"
              >
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="w-4 h-4" />
                  <span className="text-xs sm:text-sm font-semibold">إعادة تصفير إنجاز اليوم</span>
                </div>
              </button>
            </div>
          </div>

          {/* Group 5: PWA & Info */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/20 text-center space-y-2">
            <h4 className="font-bold text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
              تطبيق أذكار المسلم للايفون
            </h4>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              تطبيق إسلامي مجاني بالكامل لوجه الله تعالى، خالي من أي إعلانات، ويعمل 100% بدون اتصال بالإنترنت.
            </p>
            <div className="pt-1 flex justify-center">
              <button
                onClick={onOpenPWAGuide}
                className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
              >
                طريقة التثبيت على الآيفون
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};


type Phase = 'idle' | 'checking' | 'latest' | 'found' | 'network' | 'permission' | 'downloading' | 'installer' | 'failed';
interface NativeUpdater {
  info(): Promise<{ installedVersion: string }>;
  check(): Promise<{ installedVersion: string; available: boolean; version: string }>;
  download(): Promise<{ permissionRequired: boolean }>;
  openInstallSettings(): Promise<void>;
  addListener(event: 'progress', listener: (data: { percent: number }) => void): Promise<PluginListenerHandle>;
}
const updater = registerPlugin<NativeUpdater>('AzkarUpdater');
const version = (value: string) => <bdi dir="ltr" className="tabular-nums">{value}</bdi>;

function AndroidUpdateSetting() {
  if (Capacitor.getPlatform() !== 'android' || !Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('AzkarUpdater')) return null;
  return <AndroidUpdateControls />;
}

function AndroidUpdateControls() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [installed, setInstalled] = useState('');
  const [newVersion, setNewVersion] = useState('');
  const [remainingError, setRemainingError] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const busy = phase === 'checking' || phase === 'downloading';
  useEffect(() => {
    let live = true;
    void updater.info().then(({ installedVersion }) => { if (live) setInstalled(installedVersion); }).catch(() => {});
    return () => { live = false; };
  }, []);
  useEffect(() => { if (phase !== 'idle') dialog.current?.focus(); }, [phase]);
  const close = () => { if (!busy) { setPhase('idle'); trigger.current?.focus(); } };
  const check = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setPhase('checking');
    try {
      const result = await updater.check();
      setInstalled(result.installedVersion);
      setNewVersion(result.version);
      setPhase(result.available ? 'found' : 'latest');
    } catch {
      setPhase('network');
    } finally {
      inFlight.current = false;
    }
  };
  const download = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    let listener: PluginListenerHandle | undefined;
    setProgress(0);
    setPhase('downloading');
    try {
      listener = await updater.addListener('progress', data => setProgress(data.percent));
      const result = await updater.download();
      setPhase(result.permissionRequired ? 'permission' : 'installer');
    } catch {
      setRemainingError('اتأكد من اتصال الإنترنت والمساحة المتاحة، وبعدين افحص التحديثات من جديد.');
      setPhase('failed');
    } finally {
      if (listener) void listener.remove().catch(() => {});
      inFlight.current = false;
    }
  };
  const openSettings = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      await updater.openInstallSettings();
      setPhase('found');
    } catch {
      setRemainingError('ممكن تفتح إعدادات أندرويد بنفسك، أو تستخدم رابط التحميل المعتاد.');
      setPhase('failed');
    } finally {
      inFlight.current = false;
    }
  };
  const title: Record<Exclude<Phase, 'idle'>, string> = {
    checking: 'جاري التحقق من التحديثات…', latest: 'عندك أحدث إصدار', found: 'فيه تحديث جديد',
    network: 'ما قدرناش نتحقق من التحديث', permission: 'التثبيت محتاج إذن من أندرويد',
    downloading: 'جاري تحميل التحديث…', installer: 'التحميل اكتمل', failed: 'التحديث ما كملش',
  };
  const primary = 'flex-1 rounded-xl min-h-11 px-3 py-2 bg-emerald-600 text-white text-sm font-bold';
  const secondary = 'flex-1 rounded-xl min-h-11 px-3 py-2 border border-[var(--az-rule)] text-[var(--az-soft)] text-sm font-bold';
  const Glyph = phase === 'latest' || phase === 'installer' ? Check : phase === 'network' ? WifiOff : phase === 'checking' ? RefreshCw : ArrowDownToLine;
  return (
    <section aria-labelledby="update-heading">
      <h3 id="update-heading" className="text-xs font-semibold text-neutral-500 mr-3 mb-1.5">تحديث التطبيق</h3>
      <div className="rounded-2xl border border-[var(--az-rule)] bg-[var(--az-card)] px-3.5 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 justify-between">
        <div className="flex gap-2.5 items-center">
          <span className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--az-chip)] text-[var(--az-accent)]"><ArrowDownToLine aria-hidden="true" size={18} /></span>
          <div className="text-xs text-[var(--az-muted)]"><strong className="block text-sm text-[var(--az-ink)]">الإصدار المثبّت</strong>{version(installed || '…')}</div>
        </div>
        <button ref={trigger} type="button" onClick={check} className="rounded-xl min-h-11 px-3 py-2 bg-emerald-600 text-white text-xs font-bold">التحقق من التحديثات</button>
      </div>
      {phase !== 'idle' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-5" onClick={close}>
          <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="update-title" className="w-full max-w-[350px] rounded-3xl p-5 border border-[var(--az-rule)] bg-[var(--az-card)] text-center text-[var(--az-ink)] shadow-xl outline-none" onClick={event => event.stopPropagation()} onKeyDown={event => { if (event.key === 'Escape') close(); }}>
            <span className="w-12 h-12 mx-auto mb-3 rounded-2xl flex items-center justify-center bg-[var(--az-chip)] text-[var(--az-accent)]"><Glyph size={22} className={phase === 'checking' ? 'animate-spin' : ''} aria-hidden="true" /></span>
            <h3 id="update-title" className="text-lg font-extrabold" aria-live="polite">{title[phase]}</h3>
            {phase === 'found' && <>
              <p className="text-sm text-[var(--az-muted)] mt-1.5">حمّل الإصدار الجديد وثبّته من شاشة أندرويد.</p>
              <div className="grid grid-cols-2 mt-4 mb-4 rounded-xl bg-[var(--az-inset)] p-2 text-xs text-[var(--az-soft)]"><div className="border-e border-[var(--az-rule)]">الإصدار المثبّت <strong className="block text-sm text-[var(--az-ink)]">{version(installed || '…')}</strong></div><div>الإصدار الجديد <strong className="block text-sm text-[var(--az-accent)]">{version(newVersion)}</strong></div></div>
              <div className="flex gap-2"><button className={primary} onClick={download}>تحميل التحديث</button><button className={secondary} onClick={close}>لاحقًا</button></div>
            </>}
            {phase === 'latest' && <><p className="mt-2 mb-4 text-sm text-[var(--az-muted)]">الإصدار المثبّت: {version(installed || '…')}</p><button className={'w-full ' + primary} onClick={close}>تمام</button></>}
            {phase === 'network' && <><p className="mt-2 mb-4 text-sm text-[var(--az-muted)]">اتأكد من اتصال الإنترنت وجرب تاني.</p><div className="flex gap-2"><button className={primary} onClick={check}>إعادة المحاولة</button><button className={secondary} onClick={close}>إغلاق</button></div></>}
            {phase === 'failed' && <><p className="mt-2 mb-4 text-sm text-[var(--az-muted)]">{remainingError}</p><div className="flex gap-2"><button className={primary} onClick={check}>إعادة التحقق</button><button className={secondary} onClick={close}>إغلاق</button></div></>}
            {phase === 'permission' && <><p className="mt-2 mb-4 text-sm text-[var(--az-muted)]">لو حابب تكمّل، اسمح لأذكر الله بتثبيت التحديث من إعدادات أندرويد.</p><div className="flex gap-2"><button className={primary} onClick={openSettings}>فتح الإعدادات</button><button className={secondary} onClick={close}>إلغاء</button></div></>}
            {phase === 'downloading' && <div className="mt-4" aria-label="تحميل التحديث"><progress className="w-full accent-[var(--az-accent)]" max="100" value={progress} /><p dir="ltr" className="text-sm text-[var(--az-muted)]">{progress}%</p></div>}
            {phase === 'installer' && <><p className="mt-2 mb-4 text-sm text-[var(--az-muted)]">أكّد التثبيت من شاشة أندرويد.</p><button className={'w-full ' + primary} onClick={close}>تمام</button></>}
          </div>
        </div>
      )}
    </section>
  );
}

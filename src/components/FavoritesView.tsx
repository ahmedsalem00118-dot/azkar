import React, { useState } from 'react';
import { Star, Plus, Trash2, CheckCircle2, Bookmark } from 'lucide-react';
import { AZKAR_ITEMS } from '../data/azkarData';
import { UserCustomZikr } from '../types';
import { ZikrCard } from './ZikrCard';
import { sound, triggerHaptic } from '../utils/haptics';

interface FavoritesViewProps {
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  dayZikrCounts: Record<string, number>;
  onIncrementZikr: (id: string) => void;
  onResetZikr: (id: string) => void;
  customAzkar: UserCustomZikr[];
  onAddCustomZikr: (title: string, text: string, count: number) => void;
  onDeleteCustomZikr: (id: string) => void;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'cairo' | 'amiri';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favoriteIds,
  onToggleFavorite,
  dayZikrCounts,
  onIncrementZikr,
  onResetZikr,
  customAzkar,
  onAddCustomZikr,
  onDeleteCustomZikr,
  fontSize,
  fontFamily,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [subTab, setSubTab] = useState<'favorites' | 'custom'>('favorites');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newText, setNewText] = useState('');
  const [newCount, setNewCount] = useState<number>(33);

  const favoriteItems = AZKAR_ITEMS.filter(it => favoriteIds.includes(it.id));

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newText.trim()) return;

    sound.playComplete(soundEnabled);
    triggerHaptic('success', vibrationEnabled);
    onAddCustomZikr(newTitle.trim(), newText.trim(), Math.max(1, newCount));

    setNewTitle('');
    setNewText('');
    setNewCount(33);
    setShowAddModal(false);
  };

  return (
    <div className="flex-1 max-w-2xl w-full mx-auto p-4 space-y-4 pb-24">
      {/* iOS Segmented Control */}
      <div className="flex p-1 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800 text-xs font-bold">
        <button
          onClick={() => {
            sound.playTap(soundEnabled);
            setSubTab('favorites');
          }}
          className={`flex-1 py-2 rounded-xl transition ${
            subTab === 'favorites'
              ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          المفضلة ({favoriteItems.length})
        </button>
        <button
          onClick={() => {
            sound.playTap(soundEnabled);
            setSubTab('custom');
          }}
          className={`flex-1 py-2 rounded-xl transition ${
            subTab === 'custom'
              ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          أذكاري المخصصة ({customAzkar.length})
        </button>
      </div>

      {/* Subtab: Favorites */}
      {subTab === 'favorites' && (
        <div className="space-y-3">
          {favoriteItems.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white dark:bg-neutral-900 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-800">
              <Bookmark className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
              <h3 className="font-bold text-neutral-800 dark:text-neutral-200">لا توجد أذكار في المفضلة حالياً</h3>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1 max-w-xs mx-auto">
                يمكنك الضغط على أيقونة النجمة ⭐ على أي ذكر لإضافته إلى قائمتك المفضلة هنا لسهولة الوصول.
              </p>
            </div>
          ) : (
            favoriteItems.map(zikr => (
              <ZikrCard
                key={zikr.id}
                zikr={zikr}
                currentCount={dayZikrCounts[zikr.id] || 0}
                onIncrement={onIncrementZikr}
                onReset={onResetZikr}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                fontSize={fontSize}
                fontFamily={fontFamily}
                soundEnabled={soundEnabled}
                vibrationEnabled={vibrationEnabled}
              />
            ))
          )}
        </div>
      )}

      {/* Subtab: Custom Azkar */}
      {subTab === 'custom' && (
        <div className="space-y-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة ذكر أو دعاء مخصص</span>
          </button>

          {customAzkar.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white dark:bg-neutral-900 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-800">
              <Star className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
              <h3 className="font-bold text-neutral-800 dark:text-neutral-200">أضف وردك الخاص</h3>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1 max-w-xs mx-auto">
                أضف أدعيتك الخاصة أو ورداً معيناً مع تحديد عدد التكرار وسنساعدك على متابعته يومياً.
              </p>
            </div>
          ) : (
            customAzkar.map(item => {
              const currentDone = dayZikrCounts[`custom_${item.id}`] || 0;
              const remaining = Math.max(0, item.count - currentDone);
              const isDone = remaining === 0;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (isDone) {
                      sound.playTap(soundEnabled);
                      return;
                    }
                    onIncrementZikr(`custom_${item.id}`);
                    if (currentDone + 1 >= item.count) {
                      sound.playComplete(soundEnabled);
                      triggerHaptic('success', vibrationEnabled);
                    } else {
                      sound.playTap(soundEnabled);
                      triggerHaptic('medium', vibrationEnabled);
                    }
                  }}
                  className={`p-5 rounded-3xl border transition select-none cursor-pointer active:scale-[0.99] ${
                    isDone
                      ? 'bg-emerald-500/5 dark:bg-emerald-950/20 border-emerald-500/30'
                      : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="font-bold text-sm text-neutral-900 dark:text-white">
                      {item.title}
                    </span>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        onDeleteCustomZikr(item.id);
                      }}
                      className="p-1 rounded-full text-neutral-400 hover:text-rose-500 transition"
                      title="حذف هذا الذكر"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="font-amiri text-lg text-neutral-800 dark:text-neutral-200 text-center py-3">
                    {item.text}
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-neutral-400">
                      {isDone ? 'اكتمل ✓' : 'المس للعد'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {currentDone} / {item.count}
                      </span>
                      {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Add Custom Zikr Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <form
            onSubmit={handleSaveCustom}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-neutral-900 p-6 shadow-2xl border border-neutral-200 dark:border-neutral-800 text-right space-y-4"
          >
            <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
              إضافة ذكر أو دعاء جديد
            </h3>

            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
                عنوان الذكر (مثال: دعاء الرزق، الصلاة الإبراهيمية)
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="عنوان مختصر"
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
                نص الذكر أو الدعاء
              </label>
              <textarea
                required
                rows={3}
                value={newText}
                onChange={e => setNewText(e.target.value)}
                placeholder="اكتب نص الدعاء هنا..."
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-amiri"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
                عدد التكرار المستهدف (الورد اليومي)
              </label>
              <input
                type="number"
                min={1}
                max={10000}
                value={newCount}
                onChange={e => setNewCount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition"
              >
                حفظ الذكر
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 font-semibold text-sm hover:bg-neutral-200 transition"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

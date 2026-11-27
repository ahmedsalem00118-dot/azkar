import React, { useState, useMemo } from 'react';
import { Search, X, Star } from 'lucide-react';
import { AZKAR_ITEMS, AZKAR_CATEGORIES } from '../data/azkarData';
import { ZikrCard } from './ZikrCard';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayZikrCounts: Record<string, number>;
  onIncrementZikr: (id: string) => void;
  onResetZikr: (id: string) => void;
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'cairo' | 'amiri';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  dayZikrCounts,
  onIncrementZikr,
  onResetZikr,
  favoriteIds,
  onToggleFavorite,
  fontSize,
  fontFamily,
  soundEnabled,
  vibrationEnabled,
}) => {
  const [query, setQuery] = useState('');

  const normalizeArabic = (text: string) => {
    return text
      .replace(/[\u064B-\u065F\u0670]/g, '') // strip tashkeel
      .replace(/[إأآا]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه');
  };

  const filteredItems = useMemo(() => {
    if (!query.trim()) return [];
    const normQ = normalizeArabic(query.trim().toLowerCase());
    return AZKAR_ITEMS.filter(it => {
      const normText = normalizeArabic(it.text.toLowerCase());
      const normFadl = it.fadl ? normalizeArabic(it.fadl.toLowerCase()) : '';
      const cat = AZKAR_CATEGORIES.find(c => c.id === it.category);
      const normCat = cat ? normalizeArabic(cat.title.toLowerCase()) : '';
      return normText.includes(normQ) || normFadl.includes(normQ) || normCat.includes(normQ);
    });
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 pt-12 animate-in fade-in">
      <div className="w-full max-w-lg rounded-3xl bg-[#f2f2f7] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        
        {/* Search Input Bar */}
        <div className="p-3 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-2">
          <Search className="w-5 h-5 text-neutral-400 shrink-0 mr-1" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="ابحث في الأذكار، الأدعية، أو الفضائل..."
            className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none"
            dir="rtl"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-neutral-400 hover:text-neutral-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
          >
            إلغاء
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!query.trim() ? (
            <div className="text-center py-12 text-neutral-400 text-xs">
              اكتب كلمة للبحث مثل «الكرسي»، «الاستغفار»، «الصباح»، «النبي»...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12 text-neutral-400 text-xs">
              لم نعثر على أذكار مطابقة لـ «{query}»
            </div>
          ) : (
            <>
              <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 block px-1">
                عثرنا على {filteredItems.length} نتيجة:
              </span>
              {filteredItems.map(zikr => (
                <ZikrCard
                  key={zikr.id}
                  zikr={zikr}
                  currentCount={dayZikrCounts[zikr.id] || 0}
                  onIncrement={onIncrementZikr}
                  onReset={onResetZikr}
                  isFavorite={favoriteIds.includes(zikr.id)}
                  onToggleFavorite={onToggleFavorite}
                  fontSize={fontSize}
                  fontFamily={fontFamily}
                  soundEnabled={soundEnabled}
                  vibrationEnabled={vibrationEnabled}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};


import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Ingredient } from '../types';
import { suggestCategory } from '../services/geminiService';

interface PantryManagerProps {
  ingredients: Ingredient[];
  onRemove: (id: string) => void;
  onUpdate: (id: string, updated: Partial<Ingredient>) => void;
  onAdd: (newIng: { name: string, category: string, quantity: string }) => void;
  onClear: () => void;
  onCook: (selectedNames: string[]) => void;
}

const CATEGORIES = ["肉類", "蔬菜", "水果", "海鮮", "蛋白質", "調味料", "乳製品", "其他"];
const FILTER_CATEGORIES = ["全部", ...CATEGORIES];

const getIngredientIcon = (name: string, category: string) => {
  const n = name.toLowerCase();
  if (n.includes('雞')) return '🐔';
  if (n.includes('豬')) return '🐷';
  if (n.includes('牛')) return '🐮';
  if (n.includes('魚')) return '🐟';
  if (n.includes('蝦')) return '🦐';
  if (n.includes('蛋')) return '🥚';
  if (n.includes('奶')) return '🥛';
  if (n.includes('白菜') || n.includes('青菜')) return '🥬';
  if (n.includes('番茄')) return '🍅';
  if (n.includes('蘋果')) return '🍎';
  
  switch(category) {
    case '肉類': return '🥩';
    case '蔬菜': return '🥦';
    case '水果': return '🍎';
    case '海鮮': return '🦀';
    case '調味料': return '🧂';
    default: return '📦';
  }
};

const PantryManager: React.FC<PantryManagerProps> = ({ ingredients, onRemove, onUpdate, onAdd, onClear, onCook }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("全部");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [historyTarget, setHistoryTarget] = useState<Ingredient | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // 手動新增表單狀態
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);
  const [newQuantity, setNewQuantity] = useState("");
  const [isAIThinking, setIsAIThinking] = useState(false);
  const typingTimer = useRef<number | null>(null);

  const filtered = useMemo(() => {
    return ingredients.filter(ing => {
      const matchSearch = ing.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = selectedCategory === "全部" || ing.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [ingredients, searchTerm, selectedCategory]);

  // AI 自動分類邏輯
  useEffect(() => {
    if (!isAddModalOpen) return;
    if (typingTimer.current) window.clearTimeout(typingTimer.current);
    if (newName.trim().length >= 2) {
      setIsAIThinking(true);
      typingTimer.current = window.setTimeout(async () => {
        try {
          const suggestion = await suggestCategory(newName);
          if (suggestion.category && CATEGORIES.includes(suggestion.category)) {
            setNewCategory(suggestion.category);
            if (!newQuantity) setNewQuantity(`1 ${suggestion.suggestedUnit}`);
          }
        } finally {
          setIsAIThinking(false);
        }
      }, 800);
    } else {
      setIsAIThinking(false);
    }
    return () => { if (typingTimer.current) window.clearTimeout(typingTimer.current); };
  }, [newName, isAddModalOpen]);

  const handleManualAdd = () => {
    if (!newName.trim() || !newQuantity.trim()) return;
    onAdd({ name: newName, category: newCategory, quantity: newQuantity });
    setNewName("");
    setNewQuantity("");
    setNewCategory(CATEGORIES[0]);
    setIsAddModalOpen(false);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(i => i.id)));
    }
  };

  const handleStartCook = () => {
    const targetIngredients = selectedIds.size > 0 
      ? ingredients.filter(i => selectedIds.has(i.id))
      : ingredients;
    onCook(targetIngredients.map(i => i.name));
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-700 pb-40">
      {/* 標題區 */}
      <div className="flex justify-between items-end mb-6 px-2">
        <div>
          <h2 className="text-4xl font-black italic tracking-tighter text-gray-900">Pantry</h2>
          <p className="text-[10px] text-emerald-600 font-black uppercase tracking-[0.3em] mt-1">STOCK ANALYTICS</p>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => setIsAddModalOpen(true)}
             className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center text-xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
           >
             ＋
           </button>
           <button onClick={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')} className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-sm shadow-sm transition-all active:scale-95">
             {viewMode === 'grid' ? '≣' : '⠿'}
           </button>
           {ingredients.length > 0 && (
             <button onClick={onClear} className="text-[10px] font-black text-rose-400 border border-rose-100 px-3 py-2 rounded-xl bg-rose-50/30">RESET</button>
           )}
        </div>
      </div>

      {/* 搜尋、分類與複選控制 */}
      <div className="space-y-4 mb-8 px-2">
        <div className="relative">
           <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30">🔍</span>
           <input 
              type="text"
              placeholder="搜尋食材庫存..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border-2 border-gray-100 py-4 pl-12 pr-6 rounded-2xl font-bold text-sm focus:border-emerald-300 outline-none shadow-sm transition-all"
           />
        </div>
        
        <div className="flex items-center justify-between pb-1">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide no-wrap flex-1 mr-4">
            {FILTER_CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all
                  ${selectedCategory === cat ? 'bg-emerald-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button 
            onClick={handleSelectAll}
            className="shrink-0 px-3 py-2 bg-emerald-50 text-emerald-600 text-[9px] font-black rounded-lg border border-emerald-100 hover:bg-emerald-100 transition-colors"
          >
            {selectedIds.size === filtered.length && filtered.length > 0 ? '取消全選' : '全選'}
          </button>
        </div>
      </div>

      {/* 食材顯示區 */}
      {filtered.length > 0 ? (
        <div className={`grid ${viewMode === 'grid' ? 'grid-cols-2 gap-4' : 'grid-cols-1 gap-3'} px-2`}>
          {filtered.map((ing) => {
            const isSelected = selectedIds.has(ing.id);
            return (
              <div 
                key={ing.id} 
                onClick={() => toggleSelect(ing.id)}
                className={`bg-white rounded-[2rem] border-2 shadow-sm flex relative group hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer
                  ${isSelected ? 'border-emerald-500 scale-[1.02] ring-4 ring-emerald-50' : 'border-gray-100 opacity-80'}
                  ${viewMode === 'grid' ? 'flex-col p-5' : 'flex-row items-center p-4'}`}
              >
                {/* 移除按鈕移至左側或下方，避免干擾選取 */}
                <button 
                  onClick={(e) => { e.stopPropagation(); onRemove(ing.id); }}
                  className="absolute top-3 right-3 w-6 h-6 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center text-[8px] hover:bg-rose-500 hover:text-white transition-all z-10"
                >✕</button>

                {/* 選取指示器 */}
                <div className={`absolute top-3 left-3 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                  ${isSelected ? 'bg-emerald-500 border-emerald-500 shadow-md' : 'bg-white/50 border-gray-200'}`}>
                  {isSelected && <span className="text-white text-[10px] font-black">✓</span>}
                </div>

                <div 
                  className={`flex items-center justify-center bg-emerald-50 rounded-2xl shrink-0 transition-transform group-hover:scale-105
                    ${viewMode === 'grid' ? 'w-14 h-14 mx-auto mb-4 text-3xl' : 'w-12 h-12 mr-4 text-2xl'}`}
                >
                  {getIngredientIcon(ing.name, ing.category)}
                </div>

                <div className={`flex-1 min-w-0 ${viewMode === 'grid' ? 'text-center' : 'text-left'}`}>
                  <h4 className="font-black text-gray-800 text-sm truncate leading-tight mb-1">{ing.name}</h4>
                  <div className={`flex items-center gap-2 ${viewMode === 'grid' ? 'justify-center' : 'justify-start'}`}>
                     <span className="text-[8px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-black uppercase">{ing.category}</span>
                  </div>
                </div>

                <div className={`${viewMode === 'grid' ? 'mt-4 border-t border-gray-50 pt-4' : 'ml-auto text-right mr-4'}`}>
                  <div className="flex flex-col items-center">
                    <input 
                      type="text" 
                      value={ing.quantity}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => onUpdate(ing.id, { quantity: e.target.value })}
                      className="w-full max-w-[80px] bg-gray-50 border-0 rounded-lg py-1 px-2 text-[11px] font-black text-emerald-600 text-center focus:ring-2 focus:ring-emerald-200 outline-none"
                    />
                    <button 
                      onClick={(e) => { e.stopPropagation(); setHistoryTarget(ing); }}
                      className="mt-2 text-[7px] font-black text-gray-300 hover:text-emerald-500 uppercase tracking-widest flex items-center gap-1"
                    >
                      <span>🕒</span> HISTORY
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-24 text-center px-10 bg-gray-50/50 rounded-[3rem] border-2 border-dashed border-gray-100 mx-2">
          <p className="text-gray-400 text-sm font-black opacity-60">
            {searchTerm || selectedCategory !== "全部" ? "找不到符合條件的食材" : "冰箱目前沒有食材\n點擊相機或 ＋ 開始記錄！"}
          </p>
        </div>
      )}

      {/* 生成食譜大按鈕 - 固定在底部 */}
      {ingredients.length > 0 && (
        <div className="fixed bottom-24 left-4 right-4 z-50 animate-in slide-in-from-bottom-8">
          <button 
            onClick={handleStartCook}
            className="w-full bg-emerald-600 text-white font-black py-6 rounded-[2.5rem] shadow-[0_20px_40px_rgba(16,185,129,0.4)] hover:bg-emerald-500 active:scale-95 transition-all flex flex-col items-center border-4 border-white"
          >
            <span className="text-sm tracking-[0.2em] uppercase">
              {selectedIds.size > 0 ? `Analyze ${selectedIds.size} Items` : 'Analyze All Pantry'}
            </span>
            <span className="text-[9px] font-bold opacity-80 mt-1">
              {selectedIds.size > 0 ? `針對已選取的食材進行精準配對` : `使用全部庫存食材建議食譜`}
            </span>
          </button>
        </div>
      )}

      {/* 手動新增食材彈窗 */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)}></div>
           <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8">
              <div className="p-8 bg-emerald-600 text-white flex justify-between items-center">
                 <div>
                    <h3 className="text-2xl font-black italic tracking-tighter">Add Ingredient</h3>
                    <p className="text-[10px] text-emerald-100 font-black uppercase tracking-widest mt-1">手動輸入庫存食材</p>
                 </div>
                 <button onClick={() => setIsAddModalOpen(false)} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">✕</button>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">食材名稱</label>
                    {isAIThinking && (
                      <span className="text-[9px] font-black text-emerald-600 animate-pulse uppercase tracking-widest">AI 分析中...</span>
                    )}
                  </div>
                  <input 
                    autoFocus
                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-6 py-4 font-bold text-sm focus:border-emerald-400 outline-none transition-all"
                    placeholder="例如：澳洲雞胸肉"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">類別 (AI 已預選)</label>
                  <div className="grid grid-cols-4 gap-2">
                    {CATEGORIES.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => setNewCategory(cat)}
                        className={`py-2 rounded-xl text-[9px] font-black uppercase transition-all border-2
                          ${newCategory === cat ? 'bg-emerald-50 border-emerald-500 text-emerald-600 shadow-sm scale-105' : 'bg-gray-50 border-transparent text-gray-400'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">數量與單位</label>
                  <input 
                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-6 py-4 font-bold text-sm focus:border-emerald-400 outline-none transition-all"
                    placeholder="例如：2 塊 或 500g"
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(e.target.value)}
                  />
                </div>

                <button 
                  onClick={handleManualAdd}
                  disabled={!newName.trim() || !newQuantity.trim()}
                  className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl text-[11px] uppercase tracking-widest shadow-xl shadow-emerald-600/20 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  確認加入庫存
                </button>
              </div>
           </div>
        </div>
      )}

      {/* 歷史紀錄彈窗 */}
      {historyTarget && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setHistoryTarget(null)}></div>
           <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8">
              <div className="p-8 bg-gray-900 text-white flex justify-between items-center">
                 <div>
                    <h3 className="text-xl font-black italic tracking-tighter">{historyTarget.name}</h3>
                    <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">Action Timeline</p>
                 </div>
                 <button onClick={() => setHistoryTarget(null)} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">✕</button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-6 space-y-4 bg-gray-50">
                {historyTarget.history.slice().reverse().map((log, i) => (
                  <div key={log.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0
                      ${log.action === '新增' ? 'bg-blue-100 text-blue-600' : 
                        log.action === '合併' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                      {log.action === '新增' ? '📥' : log.action === '合併' ? '➕' : '✏️'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-gray-800 uppercase tracking-widest">{log.action}</span>
                        <span className="text-[8px] text-gray-400 font-bold">{log.timestamp}</span>
                      </div>
                      <p className="text-xs font-bold text-gray-600">數量變動為：<span className="text-emerald-600">{log.amount}</span></p>
                      {log.note && <p className="text-[10px] text-gray-400 mt-1 italic">{log.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-6 bg-white border-t border-gray-100">
                 <button onClick={() => setHistoryTarget(null)} className="w-full bg-gray-900 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-widest">Close Record</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default PantryManager;

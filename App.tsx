
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import CameraScanner from './components/CameraScanner';
import PantryManager from './components/PantryManager';
import CookingJournal from './components/CookingJournal';
import BookmarkManager from './components/BookmarkManager';
import RecipeLayoutManager from './components/RecipeLayoutManager';
import ScanningOverlay from './components/ScanningOverlay';
import IngredientPreview from './components/IngredientPreview';
import SuccessAnimation from './components/SuccessAnimation';
import SimulationToolbar from './components/SimulationToolbar';
import { detectIngredients, generateRecipes } from './services/geminiService';
import { MOCK_INGREDIENTS, MOCK_RECIPES, MOCK_JOURNAL } from './services/mockData';
import { Ingredient, Recipe, AppStatus, ScannedImage, RecipeLayoutStyle, Tab, CookingRecord, IngredientLog } from './types';

const DIETARY_PREFERENCES = ["無特定", "素食者", "地中海飲食", "低脂健康餐", "低碳高蛋白", "生酮飲食"];

const sumQuantityStrings = (q1: string, q2: string): string => {
  const num1 = parseFloat(q1.match(/\d+(\.\d+)?/)?.[0] || "0");
  const num2 = parseFloat(q2.match(/\d+(\.\d+)?/)?.[0] || "0");
  const unit1 = q1.replace(/[\d\.\s]+/g, "");
  const unit2 = q2.replace(/[\d\.\s]+/g, "");
  
  if (unit1 === unit2 && unit1 !== "") {
    return `${num1 + num2}${unit1}`;
  }
  return `${q1} + ${q2}`;
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.SCAN);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [pantry, setPantry] = useState<Ingredient[]>([]);
  const [journal, setJournal] = useState<CookingRecord[]>([]);
  const [bookmarks, setBookmarks] = useState<Recipe[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [scannedImages, setScannedImages] = useState<ScannedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [preference, setPreference] = useState(DIETARY_PREFERENCES[0]);
  const [showPreferenceModal, setShowPreferenceModal] = useState(false);
  const [targetIngredientNames, setTargetIngredientNames] = useState<string[]>([]);

  useEffect(() => {
    const savedPantry = localStorage.getItem('fh_pantry_v5');
    const savedJournal = localStorage.getItem('fh_journal_v5');
    const savedBookmarks = localStorage.getItem('fh_bookmarks_v5');
    const savedRecipes = localStorage.getItem('fh_recipes_v5');
    if (savedPantry) setPantry(JSON.parse(savedPantry));
    if (savedJournal) setJournal(JSON.parse(savedJournal));
    if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));
    if (savedRecipes) setRecipes(JSON.parse(savedRecipes));
  }, []);

  useEffect(() => localStorage.setItem('fh_pantry_v5', JSON.stringify(pantry)), [pantry]);
  useEffect(() => localStorage.setItem('fh_journal_v5', JSON.stringify(journal)), [journal]);
  useEffect(() => localStorage.setItem('fh_bookmarks_v5', JSON.stringify(bookmarks)), [bookmarks]);
  useEffect(() => localStorage.setItem('fh_recipes_v5', JSON.stringify(recipes)), [recipes]);

  const createLog = (action: IngredientLog['action'], amount: string, note?: string): IngredientLog => ({
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toLocaleString('zh-TW', { hour12: false }),
    action,
    amount,
    note
  });

  // --- 測試模擬功能開始 ---
  const simulateInjectPantry = () => {
    setStatus(AppStatus.IDLE);
    setScannedImages([{ 
      base64: "", 
      ingredients: MOCK_INGREDIENTS.map(i => ({ 
        ...i, 
        id: Math.random().toString(36).substr(2, 9),
        history: [createLog('新增', i.quantity, '開發測試注入')]
      })) 
    }]);
    setActiveTab(Tab.SCAN);
  };

  const simulateInjectRecipes = () => {
    setRecipes(MOCK_RECIPES);
    setActiveTab(Tab.RECIPES);
    onTriggerSuccess();
  };

  const simulateInjectJournal = () => {
    setJournal(prev => [...MOCK_JOURNAL.map(j => ({ ...j, id: Math.random().toString(36).substr(2, 9) })), ...prev]);
    setActiveTab(Tab.JOURNAL);
    onTriggerSuccess();
  };

  const onClearAll = () => {
    setPantry([]);
    setJournal([]);
    setBookmarks([]);
    setRecipes([]);
    setScannedImages([]);
    localStorage.clear();
    setActiveTab(Tab.SCAN);
    alert("資料已全部重置");
  };

  const onTriggerSuccess = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };
  // --- 測試模擬功能結束 ---

  const handleCaptureBatch = async (base64List: string[]) => {
    setStatus(AppStatus.SCANNING);
    try {
      const results: ScannedImage[] = [];
      for (const b64 of base64List) {
        const detected = await detectIngredients(b64);
        const ingredientsWithHistory = detected.map((ing: any) => ({
          ...ing,
          id: Math.random().toString(36).substr(2, 9),
          history: [createLog('新增', ing.quantity, 'AI 掃描辨識')]
        }));
        results.push({ base64: b64, ingredients: ingredientsWithHistory });
      }
      setScannedImages(results);
      setStatus(AppStatus.IDLE);
    } catch (err) {
      setError("AI 辨識失敗，請重試");
      setStatus(AppStatus.IDLE);
    }
  };

  const handleSimulateScan = () => {
    setStatus(AppStatus.SCANNING);
    setTimeout(() => {
      simulateInjectPantry();
    }, 1000);
  };

  const handleConfirmVerification = (selectedIngredients: Ingredient[]) => {
    if (selectedIngredients.length === 0) return;
    setShowSuccess(true);
    setTimeout(() => {
      setPantry(prev => {
        const newPantry = [...prev];
        selectedIngredients.forEach(newIng => {
          const existingIdx = newPantry.findIndex(p => p.name.trim() === newIng.name.trim());
          if (existingIdx > -1) {
            const existing = newPantry[existingIdx];
            const newQuantity = sumQuantityStrings(existing.quantity, newIng.quantity);
            newPantry[existingIdx] = {
              ...existing,
              quantity: newQuantity,
              history: [...existing.history, createLog('合併', newIng.quantity, `掃描新增 ${newIng.quantity}`)]
            };
          } else {
            newPantry.push(newIng);
          }
        });
        return newPantry;
      });
      setScannedImages([]);
      setShowSuccess(false);
      setActiveTab(Tab.PANTRY);
    }, 1500);
  };

  const handleAddIngredient = (newIng: { name: string, category: string, quantity: string }) => {
    const ingredient: Ingredient = {
      ...newIng,
      id: Math.random().toString(36).substr(2, 9),
      history: [createLog('新增', newIng.quantity, '手動新增')]
    };
    setPantry(prev => {
      const existingIdx = prev.findIndex(p => p.name.trim() === ingredient.name.trim());
      if (existingIdx > -1) {
        const existing = prev[existingIdx];
        const newQuantity = sumQuantityStrings(existing.quantity, ingredient.quantity);
        const updated = [...prev];
        updated[existingIdx] = {
          ...existing,
          quantity: newQuantity,
          history: [...existing.history, createLog('合併', ingredient.quantity, '手動新增並合併')]
        };
        return updated;
      }
      return [...prev, ingredient];
    });
    onTriggerSuccess();
  };

  const handleGenerate = async (customQuery: string = "") => {
    setShowPreferenceModal(false);
    setStatus(AppStatus.GENERATING_RECIPES);
    try {
      const sourceIngredients = targetIngredientNames.length > 0 ? targetIngredientNames : pantry.map(i => i.name);
      const result = await generateRecipes(sourceIngredients, customQuery || searchQuery, preference);
      const sortedResult = [...result]
        .filter(r => r.title && r.steps)
        .sort((a, b) => b.accuracy - a.accuracy);
      
      const newRecipes = sortedResult.map(r => ({ ...r, id: Math.random().toString(36).substr(2, 9) }));
      setRecipes(newRecipes);
      setStatus(AppStatus.IDLE);
      setActiveTab(Tab.RECIPES);
    } catch (err) {
      setError("食譜生成失敗，請稍後再試");
      setStatus(AppStatus.IDLE);
    }
  };

  const onOpenGenerateConfig = (selectedNames?: string[]) => {
    setTargetIngredientNames(selectedNames || []);
    setShowPreferenceModal(true);
  };

  const toggleBookmark = (recipe: Recipe) => {
    setBookmarks(prev => {
      const exists = prev.find(b => b.id === recipe.id || b.title === recipe.title);
      if (exists) return prev.filter(b => b.id !== recipe.id && b.title !== recipe.title);
      return [...prev, recipe];
    });
  };

  const batchToggleBookmarks = (targetRecipes: Recipe[], action: 'add' | 'remove') => {
    setBookmarks(prev => {
      let next = [...prev];
      targetRecipes.forEach(recipe => {
        const idx = next.findIndex(b => b.id === recipe.id || b.title === recipe.title);
        if (action === 'add' && idx === -1) {
          next.push(recipe);
        } else if (action === 'remove' && idx > -1) {
          next.splice(idx, 1);
        }
      });
      return next;
    });
    onTriggerSuccess();
  };

  const handleRecordCooking = (recordData: Omit<CookingRecord, 'id' | 'date'>) => {
    const newRecord: CookingRecord = {
      ...recordData,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })
    };
    setJournal(prev => [newRecord, ...prev]);
    onTriggerSuccess();
    setTimeout(() => setActiveTab(Tab.JOURNAL), 1000);
  };

  const batchDeleteJournal = (ids: string[]) => {
    setJournal(prev => prev.filter(r => !ids.includes(r.id)));
    onTriggerSuccess();
  };

  const batchUpdateJournalDate = (ids: string[], newDate: string) => {
    setJournal(prev => prev.map(r => ids.includes(r.id) ? { ...r, date: newDate } : r));
    onTriggerSuccess();
  };

  const handleTabChange = (tab: Tab) => {
    setStatus(AppStatus.IDLE);
    setActiveTab(tab);
  };

  return (
    <Layout activeTab={activeTab} onTabChange={handleTabChange}>
      <SimulationToolbar 
        onInjectPantry={simulateInjectPantry}
        onInjectRecipes={simulateInjectRecipes}
        onInjectJournal={simulateInjectJournal}
        onClearAll={onClearAll}
        onTriggerSuccess={onTriggerSuccess}
      />

      {status === AppStatus.SCANNING && <ScanningOverlay />}
      {status === AppStatus.GENERATING_RECIPES && (
        <ScanningOverlay 
          message="AI 廚師正在精選食譜..." 
          subMessage={`分析目標：${targetIngredientNames.length > 0 ? targetIngredientNames.join('、') : '全部庫存'}`} 
        />
      )}
      {showSuccess && <SuccessAnimation />}

      {activeTab === Tab.SCAN && (
        <div className="animate-in fade-in duration-500">
          {scannedImages.length === 0 ? (
            <CameraScanner onConfirm={handleCaptureBatch} isScanning={status === AppStatus.SCANNING} onSimulate={handleSimulateScan} />
          ) : (
            <IngredientPreview 
              scannedImages={scannedImages} 
              onRemove={(imgIdx, ingIdx) => setScannedImages(prev => {
                const n = [...prev];
                n[imgIdx].ingredients = n[imgIdx].ingredients.filter((_, i) => i !== ingIdx);
                return n;
              })} 
              onUpdate={(imgIdx, ingIdx, updated) => setScannedImages(prev => {
                const n = [...prev];
                n[imgIdx].ingredients[ingIdx] = updated;
                return n;
              })} 
              onConfirm={handleConfirmVerification}
            />
          )}
        </div>
      )}

      {activeTab === Tab.PANTRY && (
        <PantryManager 
          ingredients={pantry} 
          onRemove={(id) => setPantry(prev => prev.filter(i => i.id !== id))}
          onUpdate={(id, updated) => setPantry(prev => prev.map(ing => {
            if (ing.id === id) return { ...ing, ...updated };
            return ing;
          }))}
          onAdd={handleAddIngredient}
          onClear={() => setPantry([])}
          onCook={onOpenGenerateConfig}
        />
      )}

      {activeTab === Tab.RECIPES && (
        <div className="animate-in slide-in-from-bottom-8 duration-700 pb-24">
          <div className="mb-8 px-2 space-y-4">
             <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-black italic tracking-tighter text-gray-900">Recipes</h2>
                <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mt-1">Smart Meal Suggestion</p>
              </div>
              <button 
                onClick={() => setShowPreferenceModal(true)} 
                className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase border border-emerald-100 flex items-center gap-2"
              >
                <span>⚙️</span> 選項
              </button>
            </div>
            
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest shrink-0">偏好：</span>
              <span className="bg-emerald-600 text-white px-3 py-1 rounded-full text-[10px] font-black whitespace-nowrap shadow-md">{preference}</span>
            </div>

            <div className="relative">
              <input 
                type="text"
                placeholder="輸入關鍵字 (如：雞肉、快速、泰式)..."
                className="w-full bg-white border-2 border-gray-100 py-4 px-6 rounded-2xl shadow-lg font-bold text-sm focus:border-emerald-300 outline-none transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
              <button 
                onClick={() => handleGenerate()}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-all"
              >🔍</button>
            </div>
          </div>

          {recipes.length > 0 ? (
            <RecipeLayoutManager 
              recipes={recipes} 
              style={RecipeLayoutStyle.BLINDS} 
              pantryIngredients={pantry} 
              onToggleBookmark={toggleBookmark} 
              onBatchToggleBookmarks={batchToggleBookmarks}
              bookmarks={bookmarks} 
              onRecordCooking={handleRecordCooking}
            />
          ) : (
            <div className="py-24 text-center px-10 bg-gray-50/50 rounded-[3rem] border-2 border-dashed border-gray-100 mx-2">
              <span className="text-4xl block mb-4 opacity-40">🍳</span>
              <p className="text-gray-400 text-sm font-black opacity-60">
                目前沒有生成紀錄。<br/>請從「庫存」分頁點擊「Smart Generate」開始！
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === Tab.BOOKMARKS && (
        <BookmarkManager 
          bookmarks={bookmarks} 
          pantryIngredients={pantry} 
          onToggleBookmark={toggleBookmark} 
          onBatchToggleBookmarks={batchToggleBookmarks}
          onRecordCooking={handleRecordCooking}
        />
      )}

      {activeTab === Tab.JOURNAL && (
        <CookingJournal 
          records={journal} 
          onDelete={(id) => setJournal(prev => prev.filter(r => r.id !== id))} 
          onBatchDelete={batchDeleteJournal}
          onBatchUpdateDate={batchUpdateJournalDate}
        />
      )}

      {showPreferenceModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowPreferenceModal(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8">
            <div className="p-8 bg-emerald-600 text-white">
              <h3 className="text-2xl font-black italic tracking-tighter">Meal Preference</h3>
              <p className="text-[10px] text-emerald-100 font-black uppercase tracking-widest mt-1">AI 將根據以下設定推薦食譜</p>
            </div>
            <div className="p-8 space-y-6">
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">本次分析食材</p>
                <div className="flex flex-wrap gap-2">
                  {targetIngredientNames.length > 0 ? targetIngredientNames.map((n, i) => (
                    <span key={i} className="px-2 py-1 bg-white border border-emerald-200 rounded-lg text-[10px] font-black text-emerald-600">
                      {n}
                    </span>
                  )) : (
                    <span className="text-[10px] font-black text-gray-400 italic">全部庫存食材</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {DIETARY_PREFERENCES.map(pref => (
                  <button
                    key={pref}
                    onClick={() => setPreference(pref)}
                    className={`px-4 py-4 rounded-2xl text-xs font-black transition-all border-2
                      ${preference === pref ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-inner' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
              <div className="pt-4 space-y-3">
                <button 
                  onClick={() => handleGenerate()}
                  disabled={pantry.length === 0}
                  className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl text-sm uppercase tracking-widest shadow-xl shadow-emerald-600/20 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  {pantry.length === 0 ? "請先添加庫存食材" : "開始分析食材"}
                </button>
                <button 
                  onClick={() => setShowPreferenceModal(false)}
                  className="w-full bg-gray-100 text-gray-400 font-black py-4 rounded-2xl text-xs uppercase tracking-widest"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="fixed top-4 left-4 right-4 z-[200] bg-rose-500 text-white p-4 rounded-xl shadow-2xl flex justify-between items-center animate-in slide-in-from-top-4">
          <span className="text-xs font-black">{error}</span>
          <button onClick={() => setError(null)} className="w-8 h-8 flex items-center justify-center bg-white/20 rounded-full font-black">✕</button>
        </div>
      )}
    </Layout>
  );
};

export default App;


import React, { useState, useEffect } from 'react';
import { Recipe, CookingRecord, Ingredient } from '../types';
import { generateStepImage } from '../services/geminiService';

interface RecipeViewProps {
  recipe: Recipe;
  isCompact?: boolean;
  onExpand?: () => void;
  onRecordCooking?: (record: Omit<CookingRecord, 'id' | 'date'>) => void;
  pantryIngredients: Ingredient[];
  onToggleBookmark?: (recipe: Recipe) => void;
  isBookmarked?: boolean;
}

const RecipeView: React.FC<RecipeViewProps> = ({ 
  recipe, 
  isCompact = false, 
  onExpand, 
  onRecordCooking, 
  pantryIngredients,
  onToggleBookmark,
  isBookmarked = false
}) => {
  const [stepImages, setStepImages] = useState<Record<number, string>>({});
  const [loadingImages, setLoadingImages] = useState<Record<number, boolean>>({});
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [cookingNotes, setCookingNotes] = useState("");
  const [showShareToast, setShowShareToast] = useState(false);

  // 展開時，為第一個步驟或沒有原圖的步驟觸發 AI 生成
  useEffect(() => {
    if (!isCompact && recipe.steps.length > 0) {
      if (!recipe.steps[0].imageUrl && !stepImages[0]) {
        handleGenerateImage(0, recipe.steps[0].text);
      }
    }
  }, [recipe, isCompact]);

  const handleGenerateImage = async (idx: number, text: string) => {
    if (stepImages[idx] || loadingImages[idx]) return;
    setLoadingImages(prev => ({ ...prev, [idx]: true }));
    try {
      const url = await generateStepImage(text, recipe.title);
      if (url) setStepImages(prev => ({ ...prev, [idx]: url }));
    } finally {
      setLoadingImages(prev => ({ ...prev, [idx]: false }));
    }
  };

  const handleToggleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); 
    onToggleBookmark?.(recipe);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const shareData = {
      title: `冰箱救星 AI - ${recipe.title}`,
      text: `我在冰箱救星發現了這個食譜：${recipe.title}。非常適合我的現有食材！`,
      url: recipe.sourceUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(recipe.sourceUrl);
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 2000);
      }
    } catch (err) {
      console.log('Share failed', err);
    }
  };

  const handleSubmitJournal = () => {
    if (!cookingNotes.trim()) return;
    onRecordCooking?.({
      recipeTitle: recipe.title,
      notes: cookingNotes,
      image: recipe.steps[0].imageUrl || stepImages[0] 
    });
    setCookingNotes("");
    setIsJournalModalOpen(false);
  };

  if (isCompact) {
    return (
      <div 
        onClick={onExpand}
        className={`group bg-white rounded-[2rem] shadow-sm border overflow-hidden hover:shadow-xl transition-all cursor-pointer relative animate-in fade-in slide-in-from-bottom-4 mb-4 active:scale-[0.98]
          ${recipe.accuracy >= 80 ? 'border-emerald-200 ring-1 ring-emerald-50' : 'border-gray-100'}`}
      >
        <div className="flex flex-col sm:flex-row h-full">
          {/* 預覽縮圖 */}
          <div className="w-full sm:w-36 aspect-video sm:aspect-square bg-gray-100 shrink-0 relative overflow-hidden">
            {(recipe.steps[0].imageUrl || stepImages[0]) ? (
              <img 
                src={recipe.steps[0].imageUrl || stepImages[0]} 
                className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                alt={recipe.title} 
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-300">
                <span className="text-3xl">🥘</span>
              </div>
            )}
            
            <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-black px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              {recipe.accuracy}%
            </div>
          </div>

          {/* 內容預覽 */}
          <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex justify-between items-start gap-2 mb-2">
                <h3 className="font-black text-gray-800 tracking-tight text-base leading-tight truncate flex-1">{recipe.title}</h3>
                <div className="flex gap-2 shrink-0">
                  <button 
                    onClick={handleShare}
                    className="w-9 h-9 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center border border-gray-100 hover:text-emerald-600 transition-all active:scale-90"
                    title="分享食譜"
                  >
                    <span className="text-sm">📤</span>
                  </button>
                  <button 
                    onClick={handleToggleBookmark}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all
                      ${isBookmarked ? 'bg-amber-500 text-white shadow-lg scale-110' : 'bg-gray-50 text-amber-300 border border-gray-100 hover:text-amber-500'}`}
                  >
                    <span className="text-sm leading-none">{isBookmarked ? '★' : '☆'}</span>
                  </button>
                </div>
              </div>

              <div className="w-full h-1.5 bg-gray-100 rounded-full mb-3 overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-1000"
                  style={{ width: `${recipe.accuracy}%` }}
                ></div>
              </div>
              
              <p className="text-[11px] text-gray-400 font-medium line-clamp-1 mb-3">
                {recipe.description}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-1.5">
                {recipe.matchedIngredients.slice(0, 2).map((ing, i) => (
                  <span key={i} className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 flex items-center gap-1">
                    <span className="text-[7px]">✅</span> {ing}
                  </span>
                ))}
                {recipe.missingIngredients.length > 0 && (
                  <span className="text-[9px] font-black text-rose-500 bg-rose-50 px-2 py-1 rounded-lg border border-rose-100 flex items-center gap-1">
                    <span className="text-[7px]">🛒</span> 缺 {recipe.missingIngredients.length} 項
                  </span>
                )}
              </div>
              
              <div className="flex items-center justify-between pt-1 border-t border-gray-50">
                <span className="text-[9px] text-gray-400 font-bold">
                   ⏰ {recipe.time} • {recipe.difficulty}
                </span>
                <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                  View Detail →
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden mb-6 animate-in zoom-in-95 duration-500">
      {/* 封面區 */}
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        {recipe.steps[0].imageUrl || stepImages[0] ? (
          <img 
            src={recipe.steps[0].imageUrl || stepImages[0]} 
            className="w-full h-full object-cover" 
            alt={recipe.title} 
            onClick={() => setEnlargedImage(recipe.steps[0].imageUrl || stepImages[0] || null)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">AI 生成示意圖中...</p>
          </div>
        )}
        
        <div className="absolute top-6 right-6 flex gap-3">
          <button 
            onClick={handleShare}
            className="w-14 h-14 bg-white/80 text-gray-600 rounded-2xl flex items-center justify-center shadow-2xl backdrop-blur-md border border-white/20 hover:text-emerald-600 active:scale-90 transition-all"
          >
            <span className="text-2xl">📤</span>
          </button>
          <button 
            onClick={handleToggleBookmark}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl backdrop-blur-md transition-all z-20
              ${isBookmarked ? 'bg-amber-500 text-white scale-110 shadow-amber-500/50' : 'bg-white/80 text-amber-400 border border-amber-100'}`}
          >
            <span className="text-2xl leading-none">{isBookmarked ? '★' : '☆'}</span>
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent text-white">
          <h2 className="text-2xl font-black italic tracking-tighter mb-2">{recipe.title}</h2>
          <div className="flex flex-col gap-2">
            <div className="flex gap-4">
              <span className="text-[10px] font-black bg-emerald-500 px-3 py-1 rounded-lg uppercase tracking-widest shadow-lg">
                配對率 {recipe.accuracy}%
              </span>
              <span className="text-[10px] font-black bg-white/20 px-3 py-1 rounded-lg uppercase tracking-widest backdrop-blur-md">
                {recipe.time} • {recipe.difficulty}
              </span>
            </div>
            <div className="w-full h-1 bg-white/20 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-emerald-400 transition-all duration-1000"
                style={{ width: `${recipe.accuracy}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-10">
        <section>
          <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] mb-3">About this Recipe</h4>
          <p className="text-sm text-gray-600 font-medium leading-relaxed italic border-l-4 border-emerald-500 pl-4 py-1">
            {recipe.description}
          </p>
        </section>

        <section>
          <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] mb-4">Ingredient Analysis</h4>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">In Stock ({recipe.matchedIngredients.length})</span>
                <span className="w-full h-px bg-emerald-100 ml-4"></span>
              </div>
              <div className="flex flex-wrap gap-2">
                {recipe.matchedIngredients.map((ing, i) => (
                  <span key={i} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100 flex items-center gap-1.5 animate-in slide-in-from-left-2" style={{ animationDelay: `${i * 0.05}s` }}>
                    <span className="text-[10px]">✅</span> {ing}
                  </span>
                ))}
              </div>
            </div>

            {recipe.missingIngredients.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Needs Buy ({recipe.missingIngredients.length})</span>
                  <span className="w-full h-px bg-rose-100 ml-4"></span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recipe.missingIngredients.map((ing, i) => (
                    <span key={i} className="px-3 py-1.5 bg-rose-50 text-rose-500 text-xs font-bold rounded-xl border border-rose-100 flex items-center gap-1.5 animate-in slide-in-from-left-2" style={{ animationDelay: `${i * 0.05}s` }}>
                      <span className="text-[10px]">🛒</span> {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-8">
          <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em]">Cooking Steps</h4>
          <div className="space-y-10">
            {recipe.steps.map((step, idx) => (
              <div key={idx} className="space-y-4 group/step">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gray-900 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-lg group-hover/step:bg-emerald-600 transition-colors">
                    {idx + 1}
                  </div>
                  <p className="text-gray-800 text-sm font-black leading-tight">{step.text}</p>
                </div>
                <div className="relative aspect-video rounded-3xl overflow-hidden bg-gray-50 border-2 border-gray-100 shadow-sm">
                  {step.imageUrl || stepImages[idx] ? (
                    <img 
                      src={step.imageUrl || stepImages[idx]} 
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-110 cursor-zoom-in" 
                      alt={`Step ${idx + 1}`}
                      onClick={() => setEnlargedImage(step.imageUrl || stepImages[idx] || null)}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                      {loadingImages[idx] ? (
                        <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <button 
                          onClick={() => handleGenerateImage(idx, step.text)}
                          className="bg-emerald-50 text-emerald-600 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-100 hover:bg-emerald-100 transition-all"
                        >
                          📸 生成步驟示意圖
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="pt-4 flex flex-col gap-3">
          <button 
            onClick={() => setIsJournalModalOpen(true)}
            className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-emerald-600/20 hover:bg-emerald-500 transition-all flex items-center justify-center gap-3"
          >
            <span>👨‍🍳</span> 紀錄我的製作心得
          </button>
          
          <a 
            href={recipe.sourceUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full bg-gray-900 text-white text-center font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest shadow-xl hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
          >
            <span>🌐</span> 前往原食譜網站
          </a>
        </div>
      </div>

      {/* 分享成功提示 */}
      {showShareToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[250] animate-in slide-in-from-top-8 duration-300">
          <div className="bg-gray-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10">
            <span className="text-emerald-400">🔗</span>
            <span className="text-xs font-black uppercase tracking-widest">食譜連結已複製</span>
          </div>
        </div>
      )}

      {/* 製作心得彈窗 */}
      {isJournalModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setIsJournalModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 bg-emerald-600 text-white">
              <h3 className="text-xl font-black italic tracking-tighter">Cooking Notes</h3>
              <p className="text-[10px] text-emerald-100 font-black uppercase tracking-widest mt-1">分享您的製作成果與美味細節</p>
            </div>
            <div className="p-8 space-y-6">
              <textarea 
                autoFocus
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-5 font-bold text-sm h-40 focus:border-emerald-400 outline-none transition-all resize-none"
                placeholder="味道如何？有什麼改進的地方嗎？"
                value={cookingNotes}
                onChange={(e) => setCookingNotes(e.target.value)}
              ></textarea>
              <div className="flex gap-3">
                <button 
                  onClick={handleSubmitJournal}
                  disabled={!cookingNotes.trim()}
                  className="flex-1 bg-emerald-600 text-white font-black py-4 rounded-xl text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all disabled:opacity-50"
                >
                  確認儲存
                </button>
                <button 
                  onClick={() => setIsJournalModalOpen(false)}
                  className="px-6 bg-gray-100 text-gray-400 font-black py-4 rounded-xl text-xs uppercase tracking-widest"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {enlargedImage && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4" onClick={() => setEnlargedImage(null)}>
          <img src={enlargedImage} className="max-w-full max-h-[80vh] rounded-3xl shadow-2xl animate-in zoom-in duration-300" alt="Preview" />
          <button className="absolute top-8 right-8 text-white text-2xl font-black">✕</button>
        </div>
      )}
    </div>
  );
};

export default RecipeView;

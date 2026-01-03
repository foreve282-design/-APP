
import React, { useState, useMemo } from 'react';
import { Recipe, RecipeLayoutStyle, CookingRecord, Ingredient } from '../types';
import RecipeView from './RecipeView';

interface RecipeLayoutManagerProps {
  recipes: Recipe[];
  style: RecipeLayoutStyle;
  onRecordCooking?: (record: Omit<CookingRecord, 'id' | 'date'>) => void;
  pantryIngredients: Ingredient[];
  onToggleBookmark?: (recipe: Recipe) => void;
  onBatchToggleBookmarks?: (recipes: Recipe[], action: 'add' | 'remove') => void;
  bookmarks: Recipe[];
}

const RecipeLayoutManager: React.FC<RecipeLayoutManagerProps> = ({ 
  recipes, 
  style, 
  onRecordCooking, 
  pantryIngredients,
  onToggleBookmark,
  onBatchToggleBookmarks,
  bookmarks
}) => {
  const [expandedIndices, setExpandedIndices] = useState<Set<number>>(new Set([0]));
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleExpand = (idx: number) => {
    if (isSelectionMode) return;
    setExpandedIndices(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const isRecipeBookmarked = (recipeId: string) => {
    return bookmarks.some(b => b.id === recipeId);
  };

  const handleToggleSelect = (recipeId: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(recipeId)) next.delete(recipeId);
      else next.add(recipeId);
      return next;
    });
  };

  const handleBatchAction = (action: 'add' | 'remove') => {
    const selectedRecipes = recipes.filter(r => selectedIds.has(r.id));
    onBatchToggleBookmarks?.(selectedRecipes, action);
    setIsSelectionMode(false);
    setSelectedIds(new Set());
  };

  const handleSelectAll = () => {
    if (selectedIds.size === recipes.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(recipes.map(r => r.id)));
    }
  };

  return (
    <div className="space-y-4 pb-32">
      {/* 批量操作控制台 */}
      <div className="flex justify-between items-center px-2 mb-4">
        <button 
          onClick={() => {
            setIsSelectionMode(!isSelectionMode);
            setSelectedIds(new Set());
          }}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all
            ${isSelectionMode ? 'bg-gray-900 text-white shadow-xl' : 'bg-white border-2 border-gray-100 text-gray-400'}`}
        >
          {isSelectionMode ? '取消編輯' : '批量編輯'}
        </button>
        {isSelectionMode && (
          <button 
            onClick={handleSelectAll}
            className="text-[10px] font-black text-emerald-600 uppercase tracking-widest"
          >
            {selectedIds.size === recipes.length ? '全取消' : '一鍵全選'}
          </button>
        )}
      </div>

      {recipes.map((recipe, idx) => {
        const isExpanded = expandedIndices.has(idx);
        const isSelected = selectedIds.has(recipe.id);

        return (
          <div 
            key={recipe.id} 
            className={`transition-all duration-500 ease-in-out relative
              ${isSelectionMode ? 'cursor-pointer active:scale-95' : ''}`}
            onClick={() => isSelectionMode && handleToggleSelect(recipe.id)}
          >
            {isSelectionMode && (
              <div className={`absolute top-4 left-4 z-30 w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all shadow-xl
                ${isSelected ? 'bg-emerald-500 border-white scale-110' : 'bg-white/50 border-gray-200'}`}>
                {isSelected && <span className="text-white text-xs font-black">✓</span>}
              </div>
            )}
            
            <div className={isSelectionMode && isSelected ? 'ring-4 ring-emerald-500/20 rounded-[2rem] scale-[0.98]' : ''}>
              {isExpanded && !isSelectionMode ? (
                <div className="animate-in slide-in-from-top-4 duration-500">
                  <div className="flex justify-between items-center mb-2 px-2">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Recipe {idx + 1}</span>
                    <button onClick={() => toggleExpand(idx)} className="text-[10px] text-emerald-600 font-black">收合 ✕</button>
                  </div>
                  <RecipeView 
                    recipe={recipe} 
                    onRecordCooking={onRecordCooking} 
                    pantryIngredients={pantryIngredients}
                    onToggleBookmark={onToggleBookmark}
                    isBookmarked={isRecipeBookmarked(recipe.id)}
                  />
                </div>
              ) : (
                <RecipeView 
                  recipe={recipe} 
                  isCompact 
                  onExpand={() => toggleExpand(idx)} 
                  pantryIngredients={pantryIngredients}
                  onToggleBookmark={onToggleBookmark}
                  isBookmarked={isRecipeBookmarked(recipe.id)}
                />
              )}
            </div>
          </div>
        );
      })}

      {/* 底部批量工具列 */}
      {isSelectionMode && selectedIds.size > 0 && (
        <div className="fixed bottom-24 left-4 right-4 z-[100] animate-in slide-in-from-bottom-8">
          <div className="bg-gray-900/95 backdrop-blur-xl rounded-[2.5rem] p-4 shadow-2xl border border-white/10 flex items-center justify-between">
            <div className="pl-4">
              <span className="text-white font-black text-xs uppercase tracking-widest">已選 {selectedIds.size} 項</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => handleBatchAction('remove')}
                className="px-6 py-4 bg-white/10 text-rose-400 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-rose-500/10"
              >
                移除
              </button>
              <button 
                onClick={() => handleBatchAction('add')}
                className="px-8 py-4 bg-emerald-600 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl shadow-xl shadow-emerald-600/20 active:scale-95"
              >
                收藏選取
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeLayoutManager;

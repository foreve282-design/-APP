
import React from 'react';
import { Recipe, RecipeLayoutStyle, Ingredient, CookingRecord } from '../types';
import RecipeLayoutManager from './RecipeLayoutManager';

interface BookmarkManagerProps {
  bookmarks: Recipe[];
  pantryIngredients: Ingredient[];
  onToggleBookmark: (recipe: Recipe) => void;
  onRecordCooking?: (record: Omit<CookingRecord, 'id' | 'date'>) => void;
}

const BookmarkManager: React.FC<BookmarkManagerProps> = ({ 
  bookmarks, 
  pantryIngredients, 
  onToggleBookmark,
  onRecordCooking
}) => {
  return (
    <div className="animate-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="mb-8 px-2">
        <h2 className="text-4xl font-black italic tracking-tighter text-gray-900">Saved Recipes</h2>
        <p className="text-[10px] text-amber-500 font-black uppercase tracking-widest mt-1">我的美味私人清單</p>
      </div>

      {bookmarks.length > 0 ? (
        <RecipeLayoutManager 
          recipes={bookmarks} 
          style={RecipeLayoutStyle.BLINDS} 
          pantryIngredients={pantryIngredients}
          onToggleBookmark={onToggleBookmark}
          bookmarks={bookmarks}
          onRecordCooking={onRecordCooking}
        />
      ) : (
        <div className="py-24 flex flex-col items-center text-center px-10">
          <div className="w-20 h-20 bg-gray-50 rounded-[2.5rem] flex items-center justify-center text-3xl mb-4 opacity-30 scale-110">⭐</div>
          <p className="text-gray-400 text-sm font-bold leading-relaxed">目前還沒有收藏任何食譜。<br/>在生成食譜後點擊星號保存吧！</p>
        </div>
      )}
    </div>
  );
};

export default BookmarkManager;

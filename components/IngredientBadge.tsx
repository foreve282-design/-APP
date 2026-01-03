
import React from 'react';
import { Ingredient } from '../types';

interface IngredientBadgeProps {
  ingredient: Ingredient;
  onRemove?: () => void;
}

const IngredientBadge: React.FC<IngredientBadgeProps> = ({ ingredient, onRemove }) => {
  return (
    <div className="flex items-center gap-1 bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-medium border border-emerald-200 animate-in fade-in slide-in-from-bottom-2">
      <span>{ingredient.name}</span>
      <span className="text-[10px] opacity-60">({ingredient.category})</span>
      {onRemove && (
        <button 
          onClick={onRemove}
          className="ml-1 w-4 h-4 flex items-center justify-center rounded-full hover:bg-emerald-200 text-emerald-600"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default IngredientBadge;

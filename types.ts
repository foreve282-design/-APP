
/**
 * 食材操作紀錄
 */
export interface IngredientLog {
  id: string;
  timestamp: string;
  action: '新增' | '編輯' | '減少' | '合併';
  amount: string;
  note?: string;
}

/**
 * 食材資訊介面
 */
export interface Ingredient {
  id: string;
  name: string;
  category: string;
  quantity: string;
  history: IngredientLog[];
  x?: number;
  y?: number;
}

/**
 * 烹飪紀錄介面 (日誌)
 */
export interface CookingRecord {
  id: string;
  recipeTitle: string;
  date: string;
  image?: string;
  notes: string;
}

/**
 * 掃描圖片資訊
 */
export interface ScannedImage {
  base64: string;
  ingredients: Ingredient[];
}

/**
 * 食譜步驟介面
 */
export interface RecipeStep {
  text: string;
  imageUrl?: string;
}

/**
 * 食譜資訊介面
 */
export interface Recipe {
  id: string;
  title: string;
  description: string;
  difficulty: '簡單' | '中等' | '挑戰';
  time: string;
  ingredientsNeeded: string[];
  matchedIngredients: string[];
  missingIngredients: string[];
  steps: RecipeStep[];
  tips: string;
  sourceUrl: string;
  accuracy: number;
}

export enum RecipeLayoutStyle {
  BLINDS = 'BLINDS'
}

export enum Tab {
  SCAN = 'SCAN',
  PANTRY = 'PANTRY',
  RECIPES = 'RECIPES',
  JOURNAL = 'JOURNAL',
  BOOKMARKS = 'BOOKMARKS'
}

export enum AppStatus {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  GENERATING_RECIPES = 'GENERATING_RECIPES',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

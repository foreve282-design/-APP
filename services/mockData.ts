
import { Ingredient, Recipe, CookingRecord } from "../types";

export const MOCK_INGREDIENTS: Ingredient[] = [
  { id: "mock-1", name: "雞蛋", category: "蛋白質", quantity: "4 顆", x: 200, y: 300, history: [] },
  { id: "mock-2", name: "番茄", category: "蔬菜", quantity: "2 顆", x: 500, y: 250, history: [] },
  { id: "mock-3", name: "洋蔥", category: "蔬菜", quantity: "半顆", x: 800, y: 400, history: [] },
  { id: "mock-4", name: "雞胸肉", category: "肉類", quantity: "1 塊", x: 300, y: 600, history: [] },
  { id: "mock-5", name: "青花菜", category: "蔬菜", quantity: "1 朵", x: 700, y: 700, history: [] }
];

export const MOCK_JOURNAL: CookingRecord[] = [
  {
    id: "journal-1",
    recipeTitle: "黃金番茄炒蛋",
    date: "2024年3月15日",
    notes: "這次多加了一點糖，味道更接近餐廳水平了！小朋友非常喜歡。",
    image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&q=80&w=400"
  }
];

export const MOCK_RECIPES: Recipe[] = Array.from({ length: 8 }).map((_, i) => ({
  id: `mock-recipe-${i}`,
  title: `模擬料理：${["法式雞胸溫沙拉", "經典番茄炒蛋", "日式洋蔥牛丼", "香煎時蔬雞肉", "蒜味青花菜", "洋蔥濃湯", "香煎豆腐", "能量歐姆蛋"][i % 8]}`,
  description: "這是一道充滿能量且健康的家常料理，利用簡單的庫存食材即可快速上桌，味道濃郁且層次分明。",
  difficulty: i % 3 === 0 ? '簡單' : (i % 3 === 1 ? '中等' : '挑戰'),
  time: `${(i + 1) * 5 + 10} 分鐘`,
  ingredientsNeeded: ["雞蛋", "番茄", "洋蔥", "雞胸肉", "青花菜"],
  matchedIngredients: ["雞蛋", "番茄", "洋蔥"],
  missingIngredients: ["橄欖油", "鹽巴", "黑胡椒"],
  steps: [
    { text: "將所有食材洗淨切塊備用。" },
    { text: "熱鍋後加入少許油，將洋蔥爆香。" },
    { text: "放入肉類與蔬菜翻炒均勻。" },
    { text: "加入適量調味料，燜煮 3 分鐘即可出鍋。" }
  ],
  tips: "這道料理的關鍵在於洋蔥要炒到半透明，甜味才會釋放。",
  sourceUrl: "https://example.com/mock-recipe",
  accuracy: Math.floor(Math.random() * 20) + 80
}));

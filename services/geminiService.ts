
import { GoogleGenAI, Type } from "@google/genai";
import { Ingredient, Recipe } from "../types";
import { withRetry } from "../utils/apiUtils";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

/**
 * 食材辨識函式
 */
export async function detectIngredients(base64Image: string): Promise<Ingredient[]> {
  return withRetry(async () => {
    const ai = getAI();
    const prompt = `你是一位專業的廚師與食材辨識專家。請精確分析照片中的食材，提供完整名稱、類別、精確數量與座標。以繁體中文回答 JSON。`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING },
              quantity: { type: Type.STRING },
              x: { type: Type.INTEGER },
              y: { type: Type.INTEGER }
            },
            required: ["name", "category", "quantity", "x", "y"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  });
}

/**
 * AI 類別建議函式 (手動輸入時觸發)
 */
export async function suggestCategory(ingredientName: string): Promise<{ category: string, suggestedUnit: string }> {
  return withRetry(async () => {
    const ai = getAI();
    const categories = ["肉類", "蔬菜", "水果", "海鮮", "蛋白質", "調味料", "乳製品", "其他"];
    const prompt = `
      食材名稱：「${ingredientName}」。
      請根據這個名稱，從以下列表中選擇最適合的一個類別：${categories.join('、')}。
      並提供一個適合該食材的常用量詞（如：顆、克、把、塊）。
      僅以 JSON 格式回答。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-lite-latest', // 使用 Lite 模型以達到極速反應
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            suggestedUnit: { type: Type.STRING }
          },
          required: ["category", "suggestedUnit"]
        }
      }
    });

    return JSON.parse(response.text || '{"category": "其他", "suggestedUnit": ""}');
  });
}

/**
 * 核心功能：全網食譜搜尋與配對分析
 */
export async function generateRecipes(pantryNames: string[], query: string = "", preference: string = "無特定"): Promise<Recipe[]> {
  return withRetry(async () => {
    const ai = getAI();
    const prompt = `
      現在庫存食材有：${pantryNames.join('、')}。
      飲食偏好設定：${preference}。
      用戶想要搜尋的食譜關鍵字：${query || "根據偏好與庫存推薦"}。
      
      請生成至少 6-8 個多樣化的食譜建議。
      請使用 Google Search 搜尋真實食譜並進行以下精準分析：
      1. **配對指數 (accuracy)**：計算庫存食材佔該食譜主要食材的百分比。
      2. **簡短描述 (description)**：為食譜寫一段誘人的簡短摘要（約20-30字）。
      3. **步驟圖片擷取**：請盡力從搜尋結果中擷取每個步驟對應的圖片網址 (imageUrl)。如果沒有，請留空。
      4. **飲食偏好過濾**：符合用戶設定。
      5. **Matched/Missing** 分析。
      
      請確保回傳繁體中文食譜 JSON 格式。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              difficulty: { type: Type.STRING, enum: ["簡單", "中等", "挑戰"] },
              time: { type: Type.STRING },
              matchedIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
              steps: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT, 
                  properties: { 
                    text: { type: Type.STRING },
                    imageUrl: { type: Type.STRING } 
                  } 
                } 
              },
              tips: { type: Type.STRING },
              sourceUrl: { type: Type.STRING },
              accuracy: { type: Type.INTEGER }
            },
            required: ["title", "description", "accuracy", "matchedIngredients", "missingIngredients", "steps", "sourceUrl"]
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  });
}

/**
 * AI 步驟圖片生成
 */
export async function generateStepImage(stepDescription: string, recipeTitle: string): Promise<string | undefined> {
  return withRetry(async () => {
    const ai = getAI();
    const prompt = `A professional cinematic cooking process photo for: ${recipeTitle}. Specifically illustrating this step: ${stepDescription}. Bright lighting, macro food photography style, highly detailed.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: { aspectRatio: "16:9" }
      }
    });
    const candidate = response.candidates?.[0];
    if (candidate) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  });
}

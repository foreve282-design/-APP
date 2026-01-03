/**
 * 具備指數退避重試機制的包裝函式
 * 專門處理 429 Resource Exhausted 錯誤
 */
export async function withRetry<T>(
  fn: () => Promise<T>, 
  maxRetries: number = 2, 
  initialDelay: number = 2000
): Promise<T> {
  let lastError: any;
  
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isQuotaError = 
        error?.status === 429 || 
        error?.message?.includes('429') || 
        error?.message?.includes('quota') ||
        error?.message?.includes('RESOURCE_EXHAUSTED');

      // 如果不是配額錯誤，或是已達到最大重試次數，則直接拋出
      if (!isQuotaError || i === maxRetries) {
        throw error;
      }

      // 指數退避延遲
      const delay = initialDelay * Math.pow(2, i);
      console.warn(`遭遇 API 配額限制 (429)，將於 ${delay}ms 後進行第 ${i + 1} 次重試...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError;
}
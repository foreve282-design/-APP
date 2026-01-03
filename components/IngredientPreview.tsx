
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Ingredient, ScannedImage } from '../types';

interface IngredientPreviewProps {
  scannedImages: ScannedImage[];
  onRemove: (imgIdx: number, ingIdx: number) => void;
  onUpdate: (imgIdx: number, ingIdx: number, updated: Ingredient) => void;
  onConfirm: (selectedIngredients: Ingredient[]) => void;
}

const CATEGORIES = ["肉類", "蔬菜", "水果", "蛋白質", "乳製品", "調味料", "海鮮", "其他"];

/**
 * 內嵌的縮放控制組件，封裝單張圖片的縮放邏輯
 */
const ZoomableContainer: React.FC<{
  children: React.ReactNode;
  isActive: boolean;
}> = ({ children, isActive }) => {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 用於手勢計算的 Refs
  const touchState = useRef({
    initialDistance: 0,
    initialScale: 1,
    initialX: 0,
    initialY: 0,
    isPanning: false,
    lastTouchTime: 0
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // 雙指：縮放準備
      const dist = Math.hypot(
        e.touches[0].pageX - e.touches[1].pageX,
        e.touches[0].pageY - e.touches[1].pageY
      );
      touchState.current.initialDistance = dist;
      touchState.current.initialScale = scale;
      touchState.current.isPanning = false;
    } else if (e.touches.length === 1) {
      // 單指：平移準備
      touchState.current.initialX = e.touches[0].pageX - offset.x;
      touchState.current.initialY = e.touches[0].pageY - offset.y;
      touchState.current.isPanning = true;

      // 雙擊重置邏輯
      const now = Date.now();
      if (now - touchState.current.lastTouchTime < 300) {
        resetZoom();
      }
      touchState.current.lastTouchTime = now;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].pageX - e.touches[1].pageX,
        e.touches[0].pageY - e.touches[1].pageY
      );
      const ratio = dist / touchState.current.initialDistance;
      const newScale = Math.min(Math.max(touchState.current.initialScale * ratio, 1), 5);
      setScale(newScale);
    } else if (e.touches.length === 1 && touchState.current.isPanning && scale > 1) {
      const newX = e.touches[0].pageX - touchState.current.initialX;
      const newY = e.touches[0].pageY - touchState.current.initialY;
      
      // 邊界限制 (簡單版)
      setOffset({ x: newX, y: newY });
    }
  };

  const resetZoom = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full overflow-hidden bg-gray-900 flex items-center justify-center min-h-[400px] touch-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      <div 
        className="w-full h-full relative transition-transform duration-75 ease-out"
        style={{ 
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          transformOrigin: 'center center'
        }}
      >
        {children}
      </div>

      {/* 縮放狀態提示與重置按鈕 */}
      {scale > 1 && (
        <button 
          onClick={(e) => { e.stopPropagation(); resetZoom(); }}
          className="absolute bottom-4 right-4 bg-emerald-600 text-white text-[10px] font-black px-4 py-2 rounded-full shadow-2xl z-50 animate-in fade-in zoom-in"
        >
          重置縮放 ×{scale.toFixed(1)}
        </button>
      )}
      
      {/* 導引提示 */}
      {scale === 1 && (
        <div className="absolute top-4 right-4 pointer-events-none opacity-40 flex items-center gap-2">
          <span className="text-[10px] text-white font-black uppercase tracking-widest">Pinch to zoom</span>
          <span className="text-lg">🤏</span>
        </div>
      )}
    </div>
  );
};

const IngredientPreview: React.FC<IngredientPreviewProps> = ({ scannedImages, onRemove, onUpdate, onConfirm }) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [tempEdit, setTempEdit] = useState<Ingredient | null>(null);

  useMemo(() => {
    const allKeys = new Set<string>();
    scannedImages.forEach((scan, imgIdx) => {
      scan.ingredients.forEach((_, ingIdx) => {
        allKeys.add(`${imgIdx}-${ingIdx}`);
      });
    });
    setSelectedKeys(allKeys);
  }, [scannedImages]);

  const toggleSelect = (imgIdx: number, ingIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const key = `${imgIdx}-${ingIdx}`;
    setActiveKey(key);
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const startEditing = (imgIdx: number, ingIdx: number, ing: Ingredient, e: React.MouseEvent) => {
    e.stopPropagation();
    const key = `${imgIdx}-${ingIdx}`;
    setEditingKey(key);
    setActiveKey(key);
    setTempEdit({ ...ing });
  };

  const saveEdit = (imgIdx: number, ingIdx: number) => {
    if (tempEdit) {
      onUpdate(imgIdx, ingIdx, tempEdit);
      setEditingKey(null);
      setTempEdit(null);
    }
  };

  const cancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingKey(null);
    setTempEdit(null);
  };

  const handleFinalConfirm = () => {
    const list: Ingredient[] = [];
    scannedImages.forEach((scan, imgIdx) => {
      scan.ingredients.forEach((ing, ingIdx) => {
        if (selectedKeys.has(`${imgIdx}-${ingIdx}`)) {
          list.push(ing);
        }
      });
    });
    onConfirm(list);
  };

  return (
    <div className="space-y-10 pb-48">
      {scannedImages.map((scan, imgIdx) => (
        <div 
          key={imgIdx} 
          className="relative bg-black rounded-[2.5rem] shadow-2xl overflow-hidden border-4 border-white flex flex-col group animate-fly-in"
          style={{ animationDelay: `${imgIdx * 0.15}s` }}
        >
          <ZoomableContainer isActive={true}>
            <div 
              className="w-full h-full flex items-center justify-center min-h-[400px]"
              onClick={() => setActiveKey(null)}
            >
              {scan.base64 ? (
                <img 
                  src={`data:image/jpeg;base64,${scan.base64}`} 
                  className="w-full h-auto max-h-[70vh] object-contain" 
                  alt={`掃描圖片 ${imgIdx + 1}`} 
                />
              ) : (
                <div className="p-20 text-center opacity-20">
                  <span className="text-4xl text-white">📸</span>
                  <p className="text-[10px] font-black uppercase tracking-widest mt-2 text-white">Simulation Data</p>
                </div>
              )}

              {/* 標籤圖層 - 會隨 ZoomableContainer 縮放 */}
              <div className="absolute inset-0 pointer-events-none">
                {scan.ingredients.map((ing, ingIdx) => {
                  const key = `${imgIdx}-${ingIdx}`;
                  const x = ing.x !== undefined ? (ing.x / 10).toFixed(2) : 50;
                  const y = ing.y !== undefined ? (ing.y / 10).toFixed(2) : 50;
                  const isSelected = selectedKeys.has(key);
                  const isActive = activeKey === key;
                  
                  return (
                    <div 
                      key={ingIdx} 
                      className="absolute pointer-events-auto transition-all duration-300"
                      style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
                    >
                      {isActive && (
                        <div className="absolute -inset-14 border-[6px] border-emerald-400 rounded-full animate-in zoom-in-50 duration-300 pointer-events-none shadow-[0_0_40px_rgba(52,211,153,0.7)]">
                          <div className="absolute inset-0 bg-emerald-400/20 rounded-full animate-pulse"></div>
                        </div>
                      )}

                      <div 
                        onClick={(e) => toggleSelect(imgIdx, ingIdx, e)}
                        className={`relative flex items-center backdrop-blur-xl border-2 shadow-2xl pl-3 pr-2 py-1.5 rounded-2xl transition-all duration-300 cursor-pointer
                          ${isSelected ? 'bg-emerald-600/80 border-emerald-400 text-white scale-110' : 'bg-black/40 border-white/20 text-white/40 grayscale'}
                          ${isActive ? 'z-40 ring-4 ring-emerald-500/20' : 'z-10'}`}
                      >
                        <div className={`w-4 h-4 rounded-full mr-2 border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-white border-white' : 'bg-transparent border-white/40'}`}>
                          {isSelected && <span className="text-[10px] text-emerald-600 font-black">✓</span>}
                        </div>
                        
                        <div className="flex flex-col pr-4">
                          <span className={`font-black text-[10px] sm:text-xs whitespace-nowrap ${isSelected ? 'text-white' : 'text-white/60'}`}>{ing.name}</span>
                          <span className="text-[8px] sm:text-[9px] text-emerald-300 font-bold uppercase tracking-tighter">{ing.quantity}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </ZoomableContainer>
          
          <div className="bg-gray-950 p-6 border-t border-white/5">
            <div className="flex justify-between items-center mb-6">
               <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">確認辨識結果，必要時手動修正</p>
               <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full font-black border border-emerald-500/20">已選取 {selectedKeys.size} 項</span>
            </div>
            
            <div className="space-y-3">
              {scan.ingredients.map((ing, ingIdx) => {
                const key = `${imgIdx}-${ingIdx}`;
                const isSelected = selectedKeys.has(key);
                const isActive = activeKey === key;
                const isEditing = editingKey === key;

                if (isEditing && tempEdit) {
                  return (
                    <div key={key} className="bg-white rounded-3xl p-5 space-y-4 animate-in slide-in-from-top-2 duration-300 shadow-2xl relative z-50">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1 ml-1">食材名稱</label>
                          <input 
                            className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-2.5 font-bold text-sm focus:border-emerald-400 outline-none transition-all"
                            value={tempEdit.name}
                            onChange={(e) => setTempEdit({ ...tempEdit, name: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1 ml-1">類別</label>
                          <select 
                            className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-2.5 font-bold text-sm focus:border-emerald-400 outline-none transition-all appearance-none"
                            value={tempEdit.category}
                            onChange={(e) => setTempEdit({ ...tempEdit, category: e.target.value })}
                          >
                            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1 ml-1">數量單位</label>
                          <input 
                            className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-2.5 font-bold text-sm focus:border-emerald-400 outline-none transition-all"
                            value={tempEdit.quantity}
                            onChange={(e) => setTempEdit({ ...tempEdit, quantity: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => saveEdit(imgIdx, ingIdx)}
                          className="flex-1 bg-emerald-600 text-white font-black py-3 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
                        >
                          儲存變更
                        </button>
                        <button 
                          onClick={cancelEdit}
                          className="px-6 bg-gray-100 text-gray-400 font-black py-3 rounded-xl text-xs uppercase tracking-widest active:scale-95 transition-all"
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={key}
                    onClick={() => setActiveKey(key)}
                    className={`flex items-center justify-between p-4 rounded-2xl transition-all duration-300 border-2 group/item
                      ${isSelected 
                        ? (isActive ? 'bg-emerald-600/20 border-emerald-400 shadow-lg' : 'bg-white/5 border-white/5') 
                        : 'bg-transparent border-transparent opacity-40'}`}
                  >
                    <div className="flex items-center gap-4 flex-1" onClick={(e) => toggleSelect(imgIdx, ingIdx, e)}>
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black transition-colors ${isSelected ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white/30'}`}>
                        {isSelected ? '✓' : ingIdx + 1}
                      </div>
                      <div className="flex flex-col">
                        <span className={`font-black text-sm ${isSelected ? 'text-white' : 'text-white/60'}`}>{ing.name}</span>
                        <div className="flex gap-2 mt-0.5">
                          <span className="text-[9px] text-emerald-400 font-black uppercase tracking-tighter opacity-70">{ing.category}</span>
                          <span className="text-[9px] text-gray-500 font-black uppercase tracking-tighter">•</span>
                          <span className="text-[9px] text-gray-400 font-black uppercase tracking-tighter">{ing.quantity}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={(e) => startEditing(imgIdx, ingIdx, ing, e)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all 
                          ${isSelected ? 'bg-white/10 text-white hover:bg-emerald-500' : 'bg-transparent text-white/10 pointer-events-none'}`}
                        title="編輯"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onRemove(imgIdx, ingIdx); }}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all 
                          ${isSelected ? 'bg-white/10 text-white hover:bg-rose-500' : 'bg-transparent text-white/10 pointer-events-none'}`}
                        title="刪除"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
      
      <div className="fixed bottom-24 left-4 right-4 z-[70] animate-in slide-in-from-bottom-8">
        <button 
          onClick={handleFinalConfirm}
          className="w-full bg-emerald-600 text-white font-black py-5 rounded-[2.2rem] shadow-[0_20px_40px_rgba(16,185,129,0.4)] flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale disabled:pointer-events-none"
          disabled={selectedKeys.size === 0 || editingKey !== null}
        >
          <span className="text-xl">🚀</span>
          <span>確認入庫 ({selectedKeys.size} 項食材)</span>
        </button>
      </div>

      <div className="py-4 text-center text-gray-400 text-[10px] font-black uppercase tracking-[0.5em] opacity-40">
        Stock Verification Mode
      </div>
    </div>
  );
};

export default IngredientPreview;

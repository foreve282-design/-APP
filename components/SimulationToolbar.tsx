
import React, { useState, useRef, useEffect } from 'react';
import { Tab } from '../types';

interface SimulationToolbarProps {
  onInjectPantry: () => void;
  onInjectRecipes: () => void;
  onInjectJournal: () => void;
  onClearAll: () => void;
  onTriggerSuccess: () => void;
}

const SimulationToolbar: React.FC<SimulationToolbarProps> = ({
  onInjectPantry,
  onInjectRecipes,
  onInjectJournal,
  onClearAll,
  onTriggerSuccess
}) => {
  const [isOpen, setIsOpen] = useState(false);
  // 初始化位置於右側中央
  const [position, setPosition] = useState({ x: window.innerWidth - 80, y: window.innerHeight / 2 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartOffset = useRef({ x: 0, y: 0 });
  const hasMoved = useRef(false);

  // 處理拖拽開始 (滑鼠 & 觸控)
  const handleStart = (clientX: number, clientY: number) => {
    hasMoved.current = false;
    dragStartOffset.current = {
      x: clientX - position.x,
      y: clientY - position.y
    };

    const onMove = (moveEvent: MouseEvent | TouchEvent) => {
      const curX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const curY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
      
      const newX = curX - dragStartOffset.current.x;
      const newY = curY - dragStartOffset.current.y;

      // 判斷是否有實質移動 (避免抖動)
      if (Math.abs(newX - position.x) > 5 || Math.abs(newY - position.y) > 5) {
        setIsDragging(true);
        hasMoved.current = true;
      }

      // 邊界限制 (保持在螢幕內)
      const boundedX = Math.min(Math.max(16, newX), window.innerWidth - 64);
      const boundedY = Math.min(Math.max(16, newY), window.innerHeight - 64);
      
      setPosition({ x: boundedX, y: boundedY });
    };

    const onEnd = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onEnd);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
  };

  const handleToggle = (e: React.MouseEvent | React.TouchEvent) => {
    // 如果是拖拽行為結束，則不觸發點擊展開
    if (hasMoved.current) {
      e.preventDefault();
      return;
    }
    setIsOpen(!isOpen);
  };

  return (
    <div 
      className="fixed z-[300] flex flex-col items-end gap-3 touch-none select-none"
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px`,
        // 拖動時關閉 transition 以免延遲
        transition: isDragging ? 'none' : 'all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)'
      }}
    >
      {/* 展開後的按鈕群 */}
      {isOpen && (
        <div className="flex flex-col gap-2 mb-2 animate-in slide-in-from-right-8 fade-in duration-300">
          <TestButton onClick={onInjectPantry} icon="📦" label="填滿冰箱" color="bg-blue-500" />
          <TestButton onClick={onInjectRecipes} icon="🍲" label="生成食譜" color="bg-emerald-500" />
          <TestButton onClick={onInjectJournal} icon="📝" label="新增日誌" color="bg-indigo-500" />
          <TestButton onClick={onTriggerSuccess} icon="✨" label="成功動畫" color="bg-amber-500" />
          <div className="h-px bg-white/20 my-1"></div>
          <TestButton onClick={onClearAll} icon="🗑️" label="全清空" color="bg-rose-600" />
        </div>
      )}

      {/* 主控制按鈕 */}
      <div className="relative group">
        <button 
          onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
          onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
          onClick={handleToggle}
          className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-500 cursor-grab active:cursor-grabbing border-4 border-white/20
            ${isOpen ? 'bg-gray-900 rotate-90 scale-110' : 'bg-emerald-600'} 
            ${isDragging ? 'scale-125 opacity-70 ring-4 ring-emerald-500/50' : ''}`}
        >
          <span className="text-xl pointer-events-none">{isOpen ? '✕' : '🧪'}</span>
        </button>

        {!isOpen && !isDragging && (
          <div className="absolute -top-10 right-0 bg-black/80 backdrop-blur-md text-white text-[8px] font-black px-2 py-1.5 rounded-lg uppercase tracking-widest pointer-events-none animate-bounce shadow-xl whitespace-nowrap">
            Drag to move
          </div>
        )}
      </div>
    </div>
  );
};

const TestButton: React.FC<{ onClick: () => void; icon: string; label: string; color: string }> = ({ onClick, icon, label, color }) => (
  <button 
    onClick={(e) => { e.stopPropagation(); onClick(); }}
    className={`${color} text-white px-3 py-2 rounded-xl shadow-xl flex items-center gap-2 hover:scale-110 active:scale-95 transition-all group border-2 border-white/10`}
  >
    <span className="text-sm">{icon}</span>
    <span className="text-[10px] font-black uppercase tracking-tighter hidden group-hover:block">{label}</span>
  </button>
);

export default SimulationToolbar;


import React, { useState } from 'react';
import { CookingRecord } from '../types';

interface CookingJournalProps {
  records: CookingRecord[];
  onDelete: (id: string) => void;
  onBatchDelete?: (ids: string[]) => void;
  onBatchUpdateDate?: (ids: string[], newDate: string) => void;
}

const CookingJournal: React.FC<CookingJournalProps> = ({ records, onDelete, onBatchDelete, onBatchUpdateDate }) => {
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState(new Date().toISOString().split('T')[0]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBatchDelete = () => {
    if (confirm(`確定要刪除這 ${selectedIds.size} 則日誌嗎？`)) {
      onBatchDelete?.(Array.from(selectedIds));
      setIsSelectionMode(false);
      setSelectedIds(new Set());
    }
  };

  const handleBatchUpdateDate = () => {
    const formattedDate = new Date(tempDate).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
    onBatchUpdateDate?.(Array.from(selectedIds), formattedDate);
    setIsSelectionMode(false);
    setSelectedIds(new Set());
    setShowDatePicker(false);
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-700 pb-32">
      <div className="flex justify-between items-end mb-8 px-2">
        <div>
          <h2 className="text-4xl font-black italic tracking-tighter text-gray-900">Journal</h2>
          <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mt-1">我的美味紀錄</p>
        </div>
        <button 
          onClick={() => {
            setIsSelectionMode(!isSelectionMode);
            setSelectedIds(new Set());
          }}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all
            ${isSelectionMode ? 'bg-gray-900 text-white shadow-xl' : 'bg-white border-2 border-gray-100 text-gray-400'}`}
        >
          {isSelectionMode ? '完成' : '管理'}
        </button>
      </div>

      {records.length > 0 ? (
        <div className="space-y-6">
          {records.map((record) => {
            const isSelected = selectedIds.has(record.id);
            return (
              <div 
                key={record.id} 
                onClick={() => isSelectionMode && toggleSelect(record.id)}
                className={`bg-white rounded-[2.5rem] shadow-xl border overflow-hidden relative group transition-all duration-300
                  ${isSelectionMode ? 'cursor-pointer' : ''}
                  ${isSelected ? 'border-emerald-500 ring-4 ring-emerald-500/10 scale-[0.98]' : 'border-gray-100'}`}
              >
                {isSelectionMode && (
                  <div className={`absolute top-4 left-4 z-30 w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all shadow-xl
                    ${isSelected ? 'bg-emerald-500 border-white scale-110' : 'bg-white/50 border-gray-200'}`}>
                    {isSelected && <span className="text-white text-xs font-black">✓</span>}
                  </div>
                )}

                {!isSelectionMode && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(record.id); }}
                    className="absolute top-4 right-4 z-20 w-8 h-8 bg-black/40 backdrop-blur-md text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >✕</button>
                )}
                
                {record.image && (
                  <div className="w-full aspect-video overflow-hidden">
                    <img src={record.image} className="w-full h-full object-cover" alt={record.recipeTitle} />
                  </div>
                )}
                
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-black text-gray-800 leading-tight">{record.recipeTitle}</h3>
                    <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest shrink-0 ml-4">{record.date}</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <p className="text-sm text-gray-600 leading-relaxed italic">"{record.notes}"</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-20 flex flex-col items-center text-center px-10">
          <div className="w-20 h-20 bg-gray-50 rounded-[2rem] flex items-center justify-center text-3xl mb-4 opacity-50">📸</div>
          <p className="text-gray-400 text-sm font-bold">還沒有烹飪紀錄。<br/>煮完食譜後記得打卡心得！</p>
        </div>
      )}

      {/* 底部批量管理工具列 */}
      {isSelectionMode && selectedIds.size > 0 && (
        <div className="fixed bottom-24 left-4 right-4 z-[100] animate-in slide-in-from-bottom-8">
          <div className="bg-gray-900/95 backdrop-blur-xl rounded-[2.5rem] p-4 shadow-2xl border border-white/10 flex items-center justify-between">
            <div className="pl-4">
              <span className="text-white font-black text-xs uppercase tracking-widest">已選 {selectedIds.size} 篇</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowDatePicker(true)}
                className="px-5 py-4 bg-white/10 text-emerald-400 font-black text-[10px] uppercase tracking-widest rounded-2xl"
              >
                改期
              </button>
              <button 
                onClick={handleBatchDelete}
                className="px-8 py-4 bg-rose-600 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl shadow-xl shadow-rose-600/20 active:scale-95"
              >
                刪除所選
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 修改日期彈窗 */}
      {showDatePicker && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowDatePicker(false)}></div>
          <div className="relative w-full max-w-sm bg-white rounded-[2.5rem] p-8 animate-in zoom-in-95">
            <h3 className="text-xl font-black italic mb-6">修改紀錄日期</h3>
            <input 
              type="date" 
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 font-bold outline-none focus:border-emerald-400 mb-6"
              value={tempDate}
              onChange={(e) => setTempDate(e.target.value)}
            />
            <div className="flex gap-3">
              <button 
                onClick={handleBatchUpdateDate}
                className="flex-1 bg-emerald-600 text-white font-black py-4 rounded-xl text-xs uppercase tracking-widest"
              >
                確認修改
              </button>
              <button 
                onClick={() => setShowDatePicker(false)}
                className="px-6 bg-gray-100 text-gray-400 font-black py-4 rounded-xl text-xs uppercase tracking-widest"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CookingJournal;

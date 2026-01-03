
import React from 'react';
import { Tab } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-white shadow-xl relative overflow-hidden">
      {/* 頂部標題 */}
      <header className="bg-emerald-600 text-white p-5 sticky top-0 z-50 flex items-center justify-between shadow-lg">
        <h1 className="text-xl font-black italic tracking-tighter flex items-center gap-2">
          <span>🥬</span> FRIDGE HERO
        </h1>
        <div className="text-[10px] bg-emerald-700 px-3 py-1 rounded-full font-black uppercase tracking-widest">v5.0 Pro</div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 p-4 pb-32 overflow-y-auto scrollbar-hide">
        {children}
      </main>

      {/* 底部導航 */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white/95 backdrop-blur-2xl border-t border-gray-100 px-2 py-4 flex justify-around items-center z-[60] safe-area-bottom shadow-[0_-10px_40px_rgba(0,0,0,0.03)]">
        <button 
          onClick={() => onTabChange(Tab.PANTRY)}
          className={`flex flex-col items-center gap-1 transition-all flex-1 ${activeTab === Tab.PANTRY ? 'text-emerald-600 scale-110 font-bold' : 'text-gray-300'}`}
        >
          <span className="text-xl">{activeTab === Tab.PANTRY ? '📦' : '📥'}</span>
          <span className="text-[9px] font-black uppercase tracking-tighter">庫存</span>
        </button>

        <button 
          onClick={() => onTabChange(Tab.RECIPES)}
          className={`flex flex-col items-center gap-1 transition-all flex-1 ${activeTab === Tab.RECIPES ? 'text-emerald-600 scale-110 font-bold' : 'text-gray-300'}`}
        >
          <span className="text-xl">{activeTab === Tab.RECIPES ? '🥘' : '🍲'}</span>
          <span className="text-[9px] font-black uppercase tracking-tighter">食譜</span>
        </button>
        
        <div className="px-2">
          <button 
            onClick={() => onTabChange(Tab.SCAN)}
            className={`flex items-center justify-center w-14 h-14 rounded-full shadow-2xl transition-all ${activeTab === Tab.SCAN ? 'bg-gray-900 text-white scale-110' : 'bg-white text-gray-400 border-2 border-gray-100'}`}
          >
            <span className="text-2xl">📸</span>
          </button>
        </div>

        <button 
          onClick={() => onTabChange(Tab.BOOKMARKS)}
          className={`flex flex-col items-center gap-1 transition-all flex-1 ${activeTab === Tab.BOOKMARKS ? 'text-amber-500 scale-110 font-bold' : 'text-gray-300'}`}
        >
          <span className="text-xl">{activeTab === Tab.BOOKMARKS ? '★' : '☆'}</span>
          <span className="text-[9px] font-black uppercase tracking-tighter">收藏</span>
        </button>

        <button 
          onClick={() => onTabChange(Tab.JOURNAL)}
          className={`flex flex-col items-center gap-1 transition-all flex-1 ${activeTab === Tab.JOURNAL ? 'text-emerald-600 scale-110 font-bold' : 'text-gray-300'}`}
        >
          <span className="text-xl">{activeTab === Tab.JOURNAL ? '📖' : '📝'}</span>
          <span className="text-[9px] font-black uppercase tracking-tighter">日誌</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;

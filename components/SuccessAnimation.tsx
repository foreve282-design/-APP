
import React from 'react';

const SuccessAnimation: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-white/60 backdrop-blur-sm animate-in fade-in duration-500"></div>
      
      <div className="relative flex flex-col items-center">
        {/* 主要圓圈與勾勾 */}
        <div className="w-32 h-32 bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.5)] animate-in zoom-in duration-500 cubic-bezier(0.34, 1.56, 0.64, 1)">
          <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" className="animate-in slide-in-from-left-4 duration-700" />
          </svg>
        </div>
        
        {/* 文字提示 */}
        <div className="mt-8 text-center animate-in slide-in-from-bottom-4 duration-700">
          <h3 className="text-3xl font-black text-gray-900 italic tracking-tighter">SUCCESS!</h3>
          <p className="text-[10px] text-emerald-600 font-black uppercase tracking-[0.4em] mt-2">食材已成功送達倉庫</p>
        </div>

        {/* 噴發裝飾元件 (Confetti 效果) */}
        <div className="absolute inset-0">
          {[...Array(12)].map((_, i) => (
            <div 
              key={i}
              className="absolute w-2 h-2 bg-emerald-400 rounded-full"
              style={{
                top: '50%',
                left: '50%',
                transform: `rotate(${i * 30}deg) translateY(-80px)`,
                animation: `float-out 1.5s forwards cubic-bezier(0, 0, 0.2, 1)`,
                opacity: 0
              }}
            ></div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes float-out {
          0% { transform: rotate(var(--rotation)) translateY(0); opacity: 1; }
          100% { transform: rotate(var(--rotation)) translateY(-150px) scale(0); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default SuccessAnimation;

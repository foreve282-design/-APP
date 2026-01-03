import React, { useState, useEffect } from 'react';

interface ScanningOverlayProps {
  message?: string;
  subMessage?: string;
}

const ScanningOverlay: React.FC<ScanningOverlayProps> = ({ 
  message = "AI 深度掃描食材中...", 
  subMessage = "正在計算最佳廚房配方" 
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(old => {
        if (old >= 98) return old;
        const diff = Math.random() * 10;
        return Math.min(old + diff, 98);
      });
    }, 300);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-2xl flex flex-col items-center justify-center z-[100] animate-in fade-in duration-500">
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* 背景光暈 */}
        <div className="absolute inset-0 bg-emerald-500/20 blur-[60px] rounded-full animate-pulse"></div>
        
        <svg className="w-full h-full transform -rotate-90 relative z-10">
          <circle
            cx="96" cy="96" r="80"
            stroke="currentColor" strokeWidth="4"
            fill="transparent"
            className="text-white/5"
          />
          <circle
            cx="96" cy="96" r="80"
            stroke="currentColor" strokeWidth="8"
            fill="transparent"
            strokeDasharray={502}
            strokeDashoffset={502 - (502 * progress) / 100}
            strokeLinecap="round"
            className="text-emerald-500 transition-all duration-500 ease-out shadow-[0_0_15px_#10b981]"
          />
        </svg>
        
        <div className="absolute flex flex-col items-center z-20">
          <span className="text-4xl font-black text-white italic tracking-tighter">{Math.round(progress)}%</span>
          <span className="text-[8px] text-emerald-400 font-black uppercase tracking-[0.3em] mt-1">Processing</span>
        </div>
      </div>

      <div className="mt-12 text-center space-y-2 relative z-10 px-8">
        <h3 className="text-white font-black text-lg tracking-widest uppercase animate-in slide-in-from-bottom-2">
          {message}
        </h3>
        <p className="text-emerald-400/60 font-black text-[10px] uppercase tracking-[0.4em] animate-pulse">
          {subMessage}
        </p>
      </div>

      <div className="mt-10 flex gap-2 relative z-10">
        {[1,2,3,4].map(i => (
          <div 
            key={i} 
            className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce shadow-[0_0_8px_#10b981]" 
            style={{animationDelay: `${i*0.15}s`}}
          ></div>
        ))}
      </div>
      
      {/* 底部裝飾 */}
      <div className="absolute bottom-12 left-0 right-0 text-center opacity-20">
        <span className="text-[10px] text-white font-black uppercase tracking-[1em] ml-[1em]">Chef AI Engine v2.5</span>
      </div>
    </div>
  );
};

export default ScanningOverlay;
import React, { useRef, useState, useEffect } from 'react';

interface CameraScannerProps {
  onConfirm: (images: string[]) => void;
  isScanning: boolean;
  onSimulate: () => void;
}

const CameraScanner: React.FC<CameraScannerProps> = ({ onConfirm, isScanning, onSimulate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    async function initCamera() {
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 } }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasPermission(true);
        }
      } catch (err: any) {
        setHasPermission(false);
        setErrorMessage(err.name === 'NotAllowedError' ? "相機權限被拒絕" : "無法讀取相機");
      }
    }
    initCamera();
    return () => stream?.getTracks().forEach(t => t.stop());
  }, []);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    const b64 = canvasRef.current.toDataURL('image/jpeg', 0.8).split(',')[1];
    setCapturedImages(prev => [...prev, b64]);
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const b64 = (ev.target?.result as string).split(',')[1];
        setCapturedImages(prev => [...prev, b64]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeCaptured = (idx: number) => {
    setCapturedImages(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-6">
      <div className="relative rounded-[2.5rem] overflow-hidden bg-gray-900 aspect-[3/4] shadow-2xl border-4 border-white">
        {hasPermission ? (
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center h-full p-8 text-center bg-emerald-50/10">
            <span className="text-5xl mb-4">📸</span>
            <p className="text-white/60 text-xs">{errorMessage || "請使用上傳功能"}</p>
          </div>
        )}
        
        {/* 懸浮預覽佇列 */}
        {capturedImages.length > 0 && (
          <div className="absolute top-4 left-4 right-4 flex gap-3 overflow-x-auto pb-4 pt-2 scrollbar-hide z-30">
            {capturedImages.map((img, i) => (
              <div 
                key={i} 
                className="relative flex-shrink-0 w-20 h-24 rounded-2xl overflow-hidden border-2 border-white shadow-2xl animate-fly-in"
                style={{ animationDelay: `${(capturedImages.length - 1 - i) * 0.05}s` }}
              >
                <img src={`data:image/jpeg;base64,${img}`} className="w-full h-full object-cover" />
                <button 
                  onClick={() => removeCaptured(i)}
                  className="absolute top-1 right-1 bg-black/60 backdrop-blur-md text-white w-6 h-6 flex items-center justify-center text-[12px] rounded-full hover:bg-red-500 transition-colors"
                >✕</button>
              </div>
            ))}
          </div>
        )}

        <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-8 z-20">
          <button onClick={() => fileInputRef.current?.click()} className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-xl flex items-center justify-center text-white border border-white/20 hover:scale-110 transition-transform">🖼️</button>
          
          <button onClick={handleCapture} disabled={isScanning} className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-emerald-500 shadow-2xl transition-transform active:scale-90 hover:scale-105">
            <div className="w-14 h-14 rounded-full bg-white/20"></div>
          </button>

          <button onClick={onSimulate} className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-xl flex items-center justify-center text-white border border-white/20 hover:scale-110 transition-transform">🧪</button>
        </div>
      </div>

      {capturedImages.length > 0 && (
        <button
          onClick={() => onConfirm(capturedImages)}
          className="w-full bg-emerald-600 text-white font-black py-5 rounded-[2rem] shadow-[0_15px_30px_rgba(16,185,129,0.3)] animate-fly-in flex items-center justify-center gap-2 hover:bg-emerald-500 transition-colors"
        >
          <span>🚀</span> 開始辨識這 {capturedImages.length} 張照片
        </button>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraScanner;
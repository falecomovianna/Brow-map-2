
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, RefreshCcw, Sparkles, AlertCircle, ChevronRight, X, User } from 'lucide-react';
import { analyzeBrowImage } from './services/geminiService';
import { AppState, BrowAnalysis } from './types';
import { Overlay } from './components/Overlay';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysis, setAnalysis] = useState<BrowAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setAppState(AppState.STREAMING);
        setError(null);
      }
    } catch (err) {
      setError('Could not access camera. Please ensure permissions are granted.');
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    
    setCapturedImage(canvas.toDataURL('image/jpeg'));
    setAppState(AppState.ANALYZING);
    setError(null);

    try {
      const result = await analyzeBrowImage(base64);
      setAnalysis(result);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Please try again.');
      setAppState(AppState.STREAMING);
    }
  };

  const reset = () => {
    setAnalysis(null);
    setCapturedImage(null);
    setAppState(AppState.STREAMING);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="flex flex-col h-screen bg-black overflow-hidden font-sans">
      {/* Header */}
      <header className="z-20 p-4 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-black font-bold">B</div>
          <h1 className="text-xl font-bold tracking-tight text-white uppercase">BrowMap <span className="text-yellow-500">Pro</span></h1>
        </div>
        <div className="flex gap-4">
          <button className="text-white/70 hover:text-white"><User size={20} /></button>
        </div>
      </header>

      {/* Main Viewport */}
      <main className="relative flex-1 bg-neutral-900 overflow-hidden">
        {appState === AppState.IDLE && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[url('https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&q=80&w=1200')] bg-cover bg-center">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
            <div className="relative z-10 max-w-md">
              <h2 className="text-4xl font-extrabold mb-4 leading-tight">PRECISION BROW DESIGN POWERED BY <span className="text-yellow-500">AI</span></h2>
              <p className="text-neutral-300 mb-8 text-lg">Achieve the perfect symmetry using Gemini Vision mapping technology.</p>
              <button 
                onClick={startCamera}
                className="w-full py-4 px-8 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl shadow-yellow-500/20"
              >
                <Camera size={24} />
                START MAPPING
              </button>
            </div>
          </div>
        )}

        {(appState === AppState.STREAMING || appState === AppState.ANALYZING || appState === AppState.RESULT) && (
          <div className="absolute inset-0 flex items-center justify-center">
            {appState === AppState.STREAMING && (
              <video 
                ref={videoRef}
                autoPlay 
                playsInline 
                muted
                className="w-full h-full object-cover mirror"
                style={{ transform: 'scaleX(-1)' }}
              />
            )}
            
            {(appState === AppState.ANALYZING || appState === AppState.RESULT) && capturedImage && (
              <img src={capturedImage} className="w-full h-full object-cover" alt="Captured" />
            )}

            <Overlay analysis={analysis || undefined} active={appState !== AppState.IDLE} />

            {/* Analysis Overlay */}
            {appState === AppState.ANALYZING && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-md">
                <div className="relative w-24 h-24 mb-6">
                   <div className="absolute inset-0 border-4 border-yellow-500/20 rounded-full"></div>
                   <div className="absolute inset-0 border-4 border-yellow-500 rounded-full border-t-transparent animate-spin"></div>
                   <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-yellow-500" size={32} />
                </div>
                <h3 className="text-xl font-bold text-yellow-500 animate-pulse">ANALYZING FACIAL ANATOMY...</h3>
                <p className="text-white/60 mt-2">Calculating Golden Ratio mapping points</p>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="absolute top-20 left-4 right-4 z-50 bg-red-500/90 backdrop-blur text-white p-4 rounded-xl flex items-center gap-3 animate-in slide-in-from-top">
            <AlertCircle size={24} className="shrink-0" />
            <p className="text-sm font-medium">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto"><X size={20} /></button>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </main>

      {/* Results Panel / Controls */}
      <footer className="z-30 bg-black/90 backdrop-blur-xl border-t border-white/10 p-6 shrink-0 transition-all">
        {appState === AppState.STREAMING && (
          <div className="flex flex-col gap-4 items-center">
            <p className="text-white/50 text-xs uppercase tracking-widest font-bold">Align your eye in the center</p>
            <button 
              onClick={captureAndAnalyze}
              className="w-20 h-20 rounded-full border-4 border-yellow-500 p-1 group active:scale-95 transition-transform"
            >
              <div className="w-full h-full rounded-full bg-white group-hover:bg-yellow-500 transition-colors"></div>
            </button>
          </div>
        )}

        {appState === AppState.RESULT && analysis && (
          <div className="flex flex-col gap-6 max-h-[40vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-2xl font-black text-yellow-500 uppercase italic">Analysis Result</h3>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <div key={s} className={`h-1.5 w-8 rounded-full ${s <= (analysis.symmetryScore / 20) ? 'bg-yellow-500' : 'bg-white/10'}`}></div>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-white/50 uppercase">Symmetry: {analysis.symmetryScore}%</span>
                </div>
              </div>
              <button 
                onClick={reset}
                className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
              >
                <RefreshCcw size={20} />
              </button>
            </div>

            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <p className="text-neutral-200 leading-relaxed italic">"{analysis.recommendation}"</p>
            </div>

            <div className="grid grid-cols-1 gap-3 pb-4">
              {analysis.details.map((detail, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                  <ChevronRight size={18} className="text-yellow-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-neutral-300">{detail}</p>
                </div>
              ))}
            </div>

            <button 
              onClick={reset}
              className="w-full py-4 bg-white text-black font-black rounded-2xl tracking-widest uppercase hover:bg-yellow-500 transition-colors"
            >
              Start New Analysis
            </button>
          </div>
        )}
      </footer>

      <style>{`
        .mirror {
          transform: scaleX(-1);
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default App;

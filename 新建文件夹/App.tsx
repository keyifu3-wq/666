
import React, { useState, useEffect, useRef } from 'react';
import Game from './components/Game';
import { GameStatus, ActivePowerUps } from './types';
import { INTERNAL_WIDTH, INTERNAL_HEIGHT, PLAYER_WIDTH, PLAYER_HEIGHT } from './constants';
import { drawCoverBackground, drawPlayer } from './components/AssetSprites';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.START);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [frame, setFrame] = useState(0);
  const coverCanvasRef = useRef<HTMLCanvasElement>(null);
  const lastTimeRef = useRef<number>(0);

  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUps>({
    speed: 0,
    double: 0,
    hasShield: false
  });

  // 封面动画
  useEffect(() => {
    let animId: number;
    const loop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const dt = Math.min((timestamp - lastTimeRef.current) / (1000 / 60), 3);
      lastTimeRef.current = timestamp;

      setFrame(f => f + dt);

      const canvas = coverCanvasRef.current;
      if (canvas && status === GameStatus.START) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const drawFrame = Math.floor(frame);
          drawCoverBackground(ctx, INTERNAL_WIDTH, INTERNAL_HEIGHT, drawFrame);
          drawPlayer(
            ctx, 
            INTERNAL_WIDTH / 2 - PLAYER_WIDTH / 2, 
            INTERNAL_HEIGHT * 0.53, 
            PLAYER_WIDTH, 
            PLAYER_HEIGHT, 
            drawFrame, 
            undefined, 
            true
          );
        }
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [status, frame]);

  const requestFullScreen = () => {
    const doc = window.document.documentElement;
    if (doc.requestFullscreen) doc.requestFullscreen();
    // @ts-ignore
    else if (doc.webkitRequestFullscreen) doc.webkitRequestFullscreen();
  };

  const startGame = () => {
    requestFullScreen();
    setScore(0);
    setStatus(GameStatus.PLAYING);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#080808] font-['Press_Start_2P'] select-none">
      <div className="relative overflow-hidden md:rounded-[2rem] border-[8px] md:border-[14px] border-[#1a1a1a] bg-[#90b040] shadow-2xl" 
           style={{ width: 'min(95vw, 400px)', height: 'min(95vh, 700px)' }}>
        
        {/* CRT 扫描线效果 */}
        <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.5)_50%)]" style={{ backgroundSize: '100% 3px' }} />

        <Game 
          status={status} 
          onGameOver={(s) => {
            setScore(s);
            setStatus(GameStatus.GAMEOVER);
            if (s > highScore) setHighScore(s);
          }} 
          onScoreUpdate={setScore} 
          onPowerUpUpdate={setActivePowerUps}
        />

        {/* 封面 */}
        {status === GameStatus.START && (
          <div className="absolute inset-0 z-10 flex flex-col items-center bg-[#90b040]">
            <canvas ref={coverCanvasRef} width={INTERNAL_WIDTH} height={INTERNAL_HEIGHT} className="w-full h-full object-cover" />
            <div className="absolute bottom-16 w-full px-10 text-center">
                <button 
                  onClick={startGame}
                  className="w-full bg-white text-[#2e4c94] py-6 rounded-full border-b-8 border-[#2e4c94] active:border-b-0 active:translate-y-2 transition-all text-xs tracking-widest uppercase font-bold"
                >
                  点击开始割草
                </button>
                <p className="mt-8 text-[8px] text-[#2e4c94] opacity-50 animate-pulse">左右滑动来躲避石头</p>
            </div>
          </div>
        )}

        {/* 顶部得分栏 */}
        {status === GameStatus.PLAYING && (
          <div className="absolute top-6 left-0 right-0 px-6 flex justify-between pointer-events-none z-20">
            <div className="bg-white/90 px-4 py-3 rounded-xl border-4 border-[#2e4c94] shadow-[4px_4px_0_#2e4c94]">
              <p className="text-[7px] text-[#2e4c94] mb-1 opacity-60">SCORE</p>
              <p className="text-xl text-[#2e4c94] font-bold">{score}</p>
            </div>
            {activePowerUps.hasShield && (
              <div className="bg-purple-500 px-4 py-3 rounded-xl border-4 border-white animate-bounce">
                <p className="text-[7px] text-white">SHIELD ON</p>
              </div>
            )}
          </div>
        )}

        {/* 结算界面 */}
        {status === GameStatus.GAMEOVER && (
          <div className="absolute inset-0 z-20 bg-black/90 flex flex-col items-center justify-center text-white p-10 text-center animate-in fade-in duration-500">
            <h2 className="text-2xl mb-8 text-red-500 font-bold tracking-tighter">割草结束!</h2>
            <div className="w-full bg-white/10 rounded-3xl p-8 mb-8 border-2 border-white/20">
              <p className="text-[8px] mb-4 opacity-50 uppercase tracking-widest">本次得分</p>
              <p className="text-6xl mb-6 text-yellow-400 font-bold">{score}</p>
              <p className="text-[7px] opacity-40 uppercase">最高纪录: {highScore}</p>
            </div>
            <button 
              onClick={startGame}
              className="bg-white text-black px-10 py-5 w-full rounded-2xl border-b-8 border-gray-400 active:border-b-0 active:translate-y-2 font-bold text-xs"
            >
              再来一次
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;

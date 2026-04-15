'use client';
import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';

export default function FootballPlayer() {
  const [game, setGame] = useState<any>({ 
    gameState: 'LOBBY', scores: { p1: 0, p2: 0 }, activePlayer: 'p1', time: 0, turnDuration: 0, cornerTime: 0 
  });
  const [myRole, setMyRole] = useState<string | null>(null);
  const socket = useRef<any>();
  const tabId = useRef<string>("");

  useEffect(() => {
    let id = sessionStorage.getItem('fb_tab_id') || 'tab_' + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem('fb_tab_id', id);
    tabId.current = id;
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';
    socket.current = io(socketUrl);
    socket.current.emit('JOIN_STADIUM', tabId.current);
    socket.current.on('ASSIGN_ROLE', (role: string) => setMyRole(role));
    socket.current.on('TICK', (data: any) => setGame((prev: any) => ({ ...prev, ...data })));
    return () => socket.current.disconnect();
  }, []);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor((ms % 1000) / 10);
    return `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}.${m.toString().padStart(2,'0')}`;
  };

  const isMyTurn = myRole === game.activePlayer;
  const isCornerMode = ['CORNER_WAITING', 'CORNER_IN_PROGRESS'].includes(game.gameState);
  const isCornerSetup = game.gameState === 'CORNER_SETUP';
  const isFreeKickMode = ['FREE_KICK_SETUP', 'FREE_KICK_READY', 'FREE_KICK_IN_PROGRESS'].includes(game.gameState);
  const isPenaltyMode = ['PENALTY_SETUP', 'PENALTY_READY', 'PENALTY_IN_PROGRESS'].includes(game.gameState);
  
  const canStart = isMyTurn && ['PAUSED', 'CORNER_WAITING', 'FREE_KICK_READY', 'PENALTY_READY'].includes(game.gameState);
  const canStop = isMyTurn && ['PLAYING', 'CORNER_IN_PROGRESS', 'FREE_KICK_IN_PROGRESS', 'PENALTY_IN_PROGRESS'].includes(game.gameState);

  // New Single Handle for the Toggle Button
  const handleFootballClick = () => {
    if (!isMyTurn) return;
    if (canStart) {
      socket.current.emit('MANUAL_START', tabId.current);
    } else if (canStop) {
      socket.current.emit('CLICK_STOP', { 
        tabId: tabId.current, 
        stoppedTime: isCornerMode ? game.cornerTime : game.time 
      });
    }
  };
  
  const shotClockPercent = Math.min((game.turnDuration / 1980) * 100, 100);
  const showOverlay = ['GOAL', 'MISS', 'CORNER', 'TIMEOUT_FOUL', 'PENALTY_SETUP', 'FREE_KICK_SETUP', 'CORNER_SETUP', 'GAME_OVER'].includes(game.gameState);

  if (game.gameState === 'LOBBY') {
    return (
      <div className="h-screen bg-cover bg-center text-white flex flex-col items-center justify-center font-mono" style={{ backgroundImage: `url('/SoccerBG.png')` }}>
        <h1 className="text-5xl font-black mb-10 italic">THE STADIUM</h1>
        <button onClick={() => socket.current.emit('CLICK_READY')} className="px-16 py-8 bg-blue-600 rounded-2xl text-3xl font-black">READY</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0a0a0a] flex items-center justify-center overflow-auto p-10">
        <div
            className="relative flex flex-col items-center justify-center text-white font-mono overflow-hidden bg-cover bg-center shadow-[0_0_150px_rgba(0,0,0,1)] transition-all duration-700 origin-center"
            style={{
                width: '1080px',
                height: '2160px',
                backgroundImage: `url('/SoccerBG.png')`,
                flexShrink: 0,
                transform: 'scale(0.4)'
            }}
        >
      
      {/* Scoreboard */}
      <div className="relative text-4xl  rounded-2xl mb-12  border-white/10 " 
     style={{ width: '800px', height: '200px' }}> {/* Set a fixed size for the box */}
  
  <span 
    className={myRole === 'p1' ? 'text-white font-bold' : 'opacity-40'} 
    style={{ 
      position: 'absolute',
      left: '30%',   /* ADJUST THIS PERCENTAGE */
      top: '50%',    /* ADJUST THIS PERCENTAGE */
      transform: 'translate(-50%, -50%) scale(2.5)', 
      display: 'inline-block' 
    }}
  >
    P1: {game.scores?.p1}
  </span>

  <span 
    className={myRole === 'p2' ? 'text-white font-bold' : 'opacity-40'} 
    style={{ 
      position: 'absolute',
      left: '70%',   /* ADJUST THIS PERCENTAGE */
      top: '50%',    /* ADJUST THIS PERCENTAGE */
      transform: 'translate(-50%, -50%) scale(2.5)', 
      display: 'inline-block' 
    }}
  >
    P2: {game.scores?.p2}
  </span>
</div>

      {/* MATCH CLOCK */}
      <div className={`text-[9rem] font-black leading-none mb-4 tabular-nums tracking-tighter transition-all ${isCornerMode ? 'opacity-20 blur-md scale-90' : 'opacity-100'}`}>
        {formatTime(game.time || 0)}
      </div>

      {/* SHOT CLOCK BAR */}
      <div className={`w-96 h-3 bg-zinc-800 rounded-full mb-10 overflow-hidden border border-white/5 transition-opacity ${isCornerMode || isFreeKickMode || isPenaltyMode ? 'opacity-0' : 'opacity-100'}`}>
        <div 
          className={`h-full transition-all duration-75 ${shotClockPercent > 75 ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-blue-500'}`}
          style={{ width: `${isMyTurn && game.gameState === 'PLAYING' ? shotClockPercent : 0}%` }}
        ></div>
      </div>

      {/* SPECIAL MODE TEXT */}
      <div className="h-10 text-2xl font-black tracking-widest text-yellow-400 mb-6 uppercase">
        {isPenaltyMode ? `PENALTY: ${game.penaltyChoice}` : isFreeKickMode ? `FREE KICK: Target .X${game.freeKickDigit}` : isCornerMode ? 'CORNER KICK' : isCornerSetup ? 'SELECT CORNER TARGET' : ''}
      </div>

      {/* CORNER STOPWATCH */}
      {isCornerMode && (
        <div className="text-[7rem] font-black text-yellow-400 mb-8 tabular-nums bg-yellow-400/10 px-8 py-2 rounded-2xl border border-yellow-400/20">
          {formatTime(game.cornerTime || 0)}
        </div>
      )}

      {/* CENTERED FOOTBALL TOGGLE BUTTON */}
      <button 
        onClick={handleFootballClick}
        disabled={!canStart && !canStop}
        className={`absolute z-[40] transition-all duration-300 active:scale-95 ${(!canStart && !canStop) ? 'opacity-20 grayscale' : 'opacity-100 hover:scale-110 drop-shadow-2xl'}`}
        style={{
          top: '79%',
          left: '51%',
          transform: 'translate(-50%, -50%)',
          width: '380px',
          height: '380px'
        }}
      >
        <img 
          src="/football.png" 
          alt="Action Ball"
          className={`w-full h-full object-contain ${canStop ? 'animate-spin' : ''}`}
          style={{ animationDuration: '3s' }}
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-3xl font-black text-white drop-shadow-[0_2px_8px_rgba(0,0,0,1)] uppercase italic">
            {canStart ? 'KICKOFF' : canStop ? 'STOP' : ''}
          </span>
        </div>
      </button>

      {/* PENALTY SETUP POPUP */}
      {game.gameState === 'PENALTY_SETUP' && isMyTurn && (
        <div className="absolute inset-0 bg-red-900/95 flex flex-col items-center justify-center z-[70] animate-in fade-in duration-300">
          <h2 className="text-6xl font-black mb-12 italic">PENALTY KICK!</h2>
          <div className="flex gap-10">
            <button onClick={() => socket.current.emit('SET_PENALTY_CHOICE', 'EVEN')} className="px-16 py-10 bg-white text-red-900 text-4xl font-black rounded-3xl hover:bg-yellow-400 transition-colors">EVEN</button>
            <button onClick={() => socket.current.emit('SET_PENALTY_CHOICE', 'ODD')} className="px-16 py-10 bg-white text-red-900 text-4xl font-black rounded-3xl hover:bg-yellow-400 transition-colors">ODD</button>
          </div>
        </div>
      )}

      {/* FREE KICK SETUP POPUP */}
       {game.gameState === 'FREE_KICK_SETUP' && isMyTurn && (
        <div 
          className="absolute inset-0 z-[70] flex flex-col items-center justify-center bg-contain bg-no-repeat bg-center animate-in fade-in duration-300"
          style={{ backgroundImage: `url('/FreeKickOverlay.png')` }} 
        >
          {/* Main Content Area */}
          <div className="relative flex flex-col items-center">
            <h2 className="text-5xl font-black mb-10 italic text-white drop-shadow-md">
              FREE KICK! SELECT TARGET
            </h2>
            
            <div className="grid grid-cols-5 gap-4">
              {[0,1,2,3,4,5,6,7,8,9].map(n => (
                <button 
                  key={n} 
                  onClick={() => socket.current.emit('SET_FREEKICK_DIGIT', n)} 
                  className="w-20 h-20 bg-white text-blue-900 text-4xl font-black rounded-2xl hover:bg-yellow-400 transition-colors shadow-lg"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CORNER SETUP POPUP (00 - 99) */}
      {game.gameState === 'CORNER_SETUP' && isMyTurn && (
        <div className="absolute inset-0 bg-green-900/95 flex flex-col items-center justify-center z-[70] animate-in fade-in duration-300">
          <h2 className="text-5xl font-black mb-10 italic">CORNER KICK! SELECT MS (.XX)</h2>
          <div className="w-[80%] h-[600px] overflow-y-auto grid grid-cols-10 gap-3 p-5 bg-black/20 rounded-3xl border border-white/10">
            {Array.from({ length: 100 }, (_, i) => (
              <button 
                key={i} 
                onClick={() => socket.current.emit('SET_CORNER_TARGET', i)} 
                className="aspect-square bg-white text-green-900 text-2xl font-black rounded-xl hover:bg-yellow-400 transition-colors"
              >
                {i.toString().padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>
      )}



      {/* RESULT OVERLAYS */}
      {showOverlay && !['PENALTY_SETUP', 'FREE_KICK_SETUP', 'CORNER_SETUP'].includes(game.gameState) && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 animate-in zoom-in duration-200 backdrop-blur-md">
          <div className="text-[10rem] font-black italic text-yellow-400 drop-shadow-2xl text-center leading-tight">
            {game.gameState === 'GAME_OVER' 
              ? (game.winner === 'DRAW' ? "DRAW!" : (game.winner === myRole ? "YOU WIN!" : "YOU LOSE!"))
              : (game.gameState === 'TIMEOUT_FOUL' ? 'TOO SLOW!' : game.gameState)
            }
          </div>
          
          {game.gameState === 'TIMEOUT_FOUL' && (
            <p className="text-2xl opacity-70 mt-4 uppercase tracking-widest">Opponent Corner 🚩</p>
          )}

          {game.gameState === 'GAME_OVER' && (
            <div className="flex flex-col items-center mt-10">
              <p className="text-4xl font-black text-white mb-8 uppercase tracking-tighter">
                Final Score: {game.scores.p1} - {game.scores.p2}
              </p>
              <button 
                onClick={() => socket.current.emit('ADMIN_RESET')} 
                className="px-20 py-8 bg-blue-600 hover:bg-blue-500 text-white text-4xl font-black rounded-3xl transition-all shadow-[0_10px_0_rgb(30,58,138)] active:translate-y-2 active:shadow-none"
              >
                PLAY AGAIN
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  </div>
  );
}
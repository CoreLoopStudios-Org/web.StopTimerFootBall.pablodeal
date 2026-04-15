import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

let gameState = 'LOBBY'; 
let slots: { [id: string]: 'p1' | 'p2' } = {}; 
let scores = { p1: 0, p2: 0 };
let activePlayer: 'p1' | 'p2' = 'p1';

let time = 0;
let turnStartTime = 0;
let cornerTime = 0;
let freeKickDigit: number | null = null;
let penaltyChoice: 'EVEN' | 'ODD' | null = null;
let cornerTarget = null;
let timeSpeed = 10;

setInterval(() => {

  if (time >= 60000 && gameState !== 'GAME_OVER') {
    let winner = null;
    if (scores.p1 > scores.p2) winner = 'p1';
    else if (scores.p2 > scores.p1) winner = 'p2';
    else winner = 'DRAW';

    gameState = 'GAME_OVER';
    io.emit('TICK', { gameState, winner, scores, time });
    return; // Stop processing further ticks
  }

  if (gameState === 'PLAYING' || gameState === 'FREE_KICK_IN_PROGRESS' || gameState === 'PENALTY_IN_PROGRESS') {
    time += timeSpeed;
    const turnDuration = time - turnStartTime;
    
    // GUARDRAIL: 1.98s Limit
    if (turnDuration >= 1980) {
        handleTimeout();
    } else {
        io.emit('TICK', { time, turnDuration, gameState, activePlayer, scores, freeKickDigit, penaltyChoice });
    }
  } 
  else if (gameState === 'CORNER_IN_PROGRESS') {
    cornerTime += timeSpeed;
    if (cornerTime > 1000) handleCornerResult(1001); 
    else io.emit('TICK', { cornerTime, gameState, activePlayer, scores });
  }
}, 10);

function handleTimeout(): void {
  gameState = 'TIMEOUT_FOUL';
  freeKickDigit = null;
  penaltyChoice = null;


  io.emit('TICK', { gameState });
  setTimeout(() => {
    activePlayer = activePlayer === 'p1' ? 'p2' : 'p1';
    startCornerSequence();
  }, 2000);
}

function startCornerSequence() {
  cornerTime = 0;
  gameState = 'CORNER_WAITING';
  io.emit('TICK', { gameState, cornerTime, activePlayer, lastAction: 'CORNER_AWARDED' });
}

function handleCornerResult(stoppedTime) {
  // A goal happens if the last two digits of ms (.XX) match the target (00-99)
  const msPart = Math.floor((stoppedTime % 1000) / 10); 
  const isGoal = msPart === cornerTarget;

  if (isGoal) scores[activePlayer]++;
  gameState = isGoal ? 'GOAL' : 'MISS';
  io.emit('TICK', { gameState, scores });
  
  setTimeout(() => {
    gameState = 'PAUSED';
    cornerTarget = null; // Reset target
    activePlayer = activePlayer === 'p1' ? 'p2' : 'p1';
    io.emit('TICK', { gameState, activePlayer, time, scores });
  }, 2000);
}

io.on('connection', (socket) => {
  socket.on('JOIN_STADIUM', (tabId: string) => {
    if (slots[tabId]) socket.emit('ASSIGN_ROLE', slots[tabId]);
    else if (Object.keys(slots).length === 0) { slots[tabId] = 'p1'; socket.emit('ASSIGN_ROLE', 'p1'); }
    else if (Object.keys(slots).length === 1) { slots[tabId] = 'p2'; socket.emit('ASSIGN_ROLE', 'p2'); }
    io.emit('TICK', { gameState, scores, readyCount: Object.keys(slots).length, activePlayer });
  });

  socket.on('CLICK_READY', () => {
    if (Object.keys(slots).length === 2 && gameState === 'LOBBY') {
      gameState = 'COUNTDOWN';
      let cd = 3;
      const cdTimer = setInterval(() => {
        io.emit('TICK', { gameState, countdown: cd });
        if (cd-- === 0) { clearInterval(cdTimer); gameState = 'PAUSED'; io.emit('TICK', { gameState }); }
      }, 1000);
    }
  });

  socket.on('SET_FREEKICK_DIGIT', (digit: number) => {
    freeKickDigit = digit;
    gameState = 'FREE_KICK_READY';
    io.emit('TICK', { gameState, freeKickDigit });
  });

  socket.on('SET_PENALTY_CHOICE', (choice: 'EVEN' | 'ODD') => {
    penaltyChoice = choice;
    gameState = 'PENALTY_READY';
    io.emit('TICK', { gameState, penaltyChoice });
  });

  socket.on('SET_CORNER_TARGET', (target) => {
    cornerTarget = target;
    gameState = 'CORNER_WAITING'; // Now move to the waiting state where "KICKOFF" appears
    io.emit('TICK', { gameState, cornerTarget });
  });



  socket.on('MANUAL_START', (tabId: string) => {
    if (slots[tabId] !== activePlayer) return;
    if (gameState === 'PAUSED') { gameState = 'PLAYING'; turnStartTime = time; }
    else if (gameState === 'CORNER_WAITING') { gameState = 'CORNER_IN_PROGRESS'; }
    else if (gameState === 'FREE_KICK_READY') { gameState = 'FREE_KICK_IN_PROGRESS'; turnStartTime = time;  }
    else if (gameState === 'PENALTY_READY') { gameState = 'PENALTY_IN_PROGRESS'; turnStartTime = time; }
    io.emit('TICK', { gameState });
  });

  socket.on('CLICK_STOP', ({ tabId, stoppedTime }) => {
    if (slots[tabId] !== activePlayer) return;

    if (gameState === 'PLAYING') {
      const ms = stoppedTime % 1000;
      
      if (ms === 990 || ms === 10) gameState = 'PENALTY_SETUP';
      else if (ms === 980 || ms === 20) gameState = 'FREE_KICK_SETUP';
      else if (ms === 0) { gameState = 'GOAL'; scores[activePlayer]++; }
      else if (ms > 0 && ms <= 100) { 
          gameState = 'CORNER'; 
          cornerTime = 0; 
          io.emit('TICK', { gameState, cornerTime }); 
          setTimeout(() => {gameState = 'CORNER_SETUP'; io.emit('TICK', { gameState }); }, 2000);  
          return; 
      }
      else gameState = 'MISS';

      io.emit('TICK', { gameState, scores });
      if (['GOAL', 'MISS'].includes(gameState)) {
          setTimeout(() => { 
              gameState = 'PAUSED'; 
              activePlayer = activePlayer === 'p1' ? 'p2' : 'p1'; 
              io.emit('TICK', { gameState, activePlayer }); 
          }, 2000);
      }
    } 
    else if (gameState === 'CORNER_IN_PROGRESS') {
      handleCornerResult(cornerTime);
    }
    else if (gameState === 'FREE_KICK_IN_PROGRESS') {
        const lastDigit = Math.floor((stoppedTime % 100) / 10);
        const isGoal = lastDigit === freeKickDigit;
        if (isGoal) scores[activePlayer]++;
        gameState = isGoal ? 'GOAL' : 'MISS';
        io.emit('TICK', { gameState, scores });
        setTimeout(() => { gameState = 'PAUSED'; freeKickDigit = null; activePlayer = activePlayer === 'p1' ? 'p2' : 'p1'; io.emit('TICK', { gameState, activePlayer }); }, 2000);
    }
    else if (gameState === 'PENALTY_IN_PROGRESS') {
        const lastDigit = Math.floor((stoppedTime % 100) / 10);
        const isGoal = (penaltyChoice === 'EVEN' && lastDigit % 2 === 0) || (penaltyChoice === 'ODD' && lastDigit % 2 !== 0);
        if (isGoal) scores[activePlayer]++;
        gameState = isGoal ? 'GOAL' : 'MISS';
        io.emit('TICK', { gameState, scores });
        setTimeout(() => { gameState = 'PAUSED'; penaltyChoice = null; activePlayer = activePlayer === 'p1' ? 'p2' : 'p1'; io.emit('TICK', { gameState, activePlayer }); }, 2000);
    }
  });

  socket.on('ADMIN_RESET', () => {
    slots = {}; gameState = 'LOBBY'; time = 0; scores = { p1: 0, p2: 0 }; activePlayer = 'p1';
    io.emit('TICK', { gameState, scores, readyCount: 0,winner: null, time: 0   });
  });
});

httpServer.listen(3001, () => console.log("⚽ ALL-FEATURES SERVER LIVE"));
# Stop Timer Football - Server

Express + Socket.IO real-time game server for Stop Timer Football.

## Prerequisites

- Node.js 18+
- npm or yarn

## Installation

```bash
cd server
npm install
# Fix binary permissions if needed
chmod +x node_modules/.bin/*
```

## Run

```bash
npm start
```

Server runs on **port 3001** with CORS enabled for all origins.

## Project Structure

```
server/
├── index.ts              # Main server entry point
├── tsconfig.json         # TypeScript config
├── Backup Index/         # Backup of previous versions
└── package.json
```

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| express | 5.2.1 | HTTP server |
| socket.io | 4.8.3 | WebSocket server |
| xstate | 5.25.0 | State machine (future use) |
| tsx | 4.0.0 | TypeScript execution |

## Game State

```typescript
gameState: 'LOBBY' | 'COUNTDOWN' | 'PAUSED' | 'PLAYING' | 'GOAL' | 'MISS'
  | 'FREE_KICK_SETUP' | 'FREE_KICK_READY' | 'FREE_KICK_IN_PROGRESS'
  | 'PENALTY_SETUP' | 'PENALTY_READY' | 'PENALTY_IN_PROGRESS'
  | 'CORNER' | 'CORNER_SETUP' | 'CORNER_WAITING' | 'CORNER_IN_PROGRESS'
  | 'TIMEOUT_FOUL' | 'GAME_OVER'
```

## Server Variables

| Variable | Type | Description |
|----------|------|-------------|
| `slots` | object | Maps tabId → 'p1' or 'p2' |
| `scores` | object | `{p1: number, p2: number}` |
| `activePlayer` | 'p1' \| 'p2' | Current turn holder |
| `time` | number | Game clock (ms) |
| `turnStartTime` | number | Turn start timestamp |
| `cornerTime` | number | Corner timer accumulator |
| `freeKickDigit` | number \| null | Free kick target digit |
| `penaltyChoice` 'EVEN' \| 'ODD' \| null | Penalty parity choice |
| `cornerTarget` | number \| null | Corner two-digit target |
| `timeSpeed` | number | Clock increment per tick (default: 10) |

## Socket Events

### Listens (Client → Server)

| Event | Payload | Action |
|-------|---------|--------|
| `JOIN_STADIUM` | tabId | Assign player role |
| `CLICK_READY` | - | Start countdown if 2 players |
| `MANUAL_START` | tabId | Start turn (if active player) |
| `CLICK_STOP` | {tabId, stoppedTime} | Process stop result |
| `SET_FREEKICK_DIGIT` | digit | Set free kick target |
| `SET_PENALTY_CHOICE` | 'EVEN'\|'ODD' | Set penalty parity |
| `SET_CORNER_TARGET` | target | Set corner target |
| `ADMIN_RESET` | - | Reset all game state |

### Emits (Server → Client)

| Event | Payload | Description |
|-------|---------|-------------|
| `ASSIGN_ROLE` | 'p1'\|'p2' | Player role assignment |
| `TICK` | gameState object | All game state updates |

## Timing

- Tick interval: **10ms**
- Time increment per tick: **10ms** (1x speed)
- Turn timeout: **1980ms** (1.98s guardrail)
- Corner window: **1000ms**

## Win Condition

- Game ends at **60,000ms** (60 seconds)
- Winner = higher score, or DRAW if tied

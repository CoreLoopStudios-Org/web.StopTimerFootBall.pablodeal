# Stop Timer Football

Real-time 2-player football game where players stop a timer at precise moments to score goals, win penalties, and execute free kicks.

## Game Concept

Players alternate turns pressing START/STOP on a running timer. Stopping at specific millisecond values determines game outcomes:

| Stop Range | Outcome |
|------------|---------|
| `:000` | Direct Goal |
| `:001` - `:100` | Corner Kick |
| `:020` / `:980` | Free Kick |
| `:010` / `:990` | Penalty |
| Other | Miss |

### Special Plays

- **Corner**: Opponent picks target (00-99), you stop timing to match
- **Free Kick**: You pick a digit (0-9), stop when timer's last digit matches
- **Penalty**: Pick EVEN or ODD, score if last digit matches parity

### Timeout Rule

Turn must complete within **1.98 seconds** or foul is called → opponent gets corner.

## Architecture

```
┌─────────────────┐         WebSocket          ┌──────────────────┐
│   Client        │ ◄──────────────────────► │   Server         │
│   (Next.js)     │   Socket.IO (port 3001)   │   (Express)      │
│                 │                           │                  │
│  - Phaser 3     │                           │  - Game State    │
│  - React 19     │                           │  - XState Machines│
│  - Tailwind     │                           │  - Socket.IO     │
└─────────────────┘                           └──────────────────┘
```

## Project Structure

```
Stop_Timer_FootBall/
├── client/          # Next.js frontend with Phaser game engine
├── server/          # Express + Socket.IO game server
└── README.md        # This file
```

## Quick Start

First time setup (fix binary permissions):
```bash
cd server && chmod +x node_modules/.bin/*
cd ../client && chmod +x node_modules/.bin/*
```

1. **Start Server**: `cd server && npm start`
2. **Start Client**: `cd client && npm run dev`
3. **Play**: Open `http://localhost:3000` in two browser tabs

### Network Play

To play across devices on the same network:
1. Find your server's IP (e.g., `10.0.60.119`)
2. In `client/.env.local`: `NEXT_PUBLIC_SOCKET_URL=http://YOUR_IP:3001`
3. Restart client, access via `http://YOUR_IP:3000`

## Tech Stack

- **Client**: Next.js 16, React 19, Phaser 3.90, Tailwind CSS 4, TypeScript
- **Server**: Express 5, Socket.IO 4.8, XState 5, TypeScript
- **Communication**: WebSocket (Socket.IO) for real-time sync

## Game States

`LOBBY` → `COUNTDOWN` → `PAUSED` → `PLAYING` → [GOAL/MISS/PENALTY/FREE_KICK/CORNER] → `PAUSED` → `GAME_OVER`

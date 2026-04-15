# Stop Timer Football - Client

Next.js frontend with Phaser 3 game engine for the Stop Timer Football game.

## Prerequisites

- Node.js 18+
- npm or yarn

## Installation

```bash
cd client
npm install
# Fix binary permissions if needed
chmod +x node_modules/.bin/*
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Socket Configuration

Default connects to `http://localhost:3001`. To change server URL, create `.env.local`:

```bash
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

For network play (e.g., accessing from another device), use the server's IP:

```bash
NEXT_PUBLIC_SOCKET_URL=http://10.0.60.119:3001
```

Then restart dev server.

## Build

```bash
npm run build
npm start
```

## Project Structure

```
client/
├── app/
│   ├── page.tsx          # Landing page with "Let's Play" button
│   ├── player/
│   │   └── page.tsx      # Main game component with Phaser integration
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles (Tailwind)
├── public/               # Static assets (Splash.png, game assets)
├── next.config.ts        # Next.js configuration
├── tailwind.config.ts    # Tailwind CSS configuration
└── package.json
```

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| next | 16.1.1 | React framework |
| react | 19.2.3 | UI library |
| phaser | 3.90.0 | Game engine |
| socket.io-client | 4.8.3 | WebSocket client |
| tailwindcss | 4 | Styling |

## Socket Events

### Emits
- `JOIN_STADIUM` (tabId) - Join game session
- `CLICK_READY` - Signal ready to start
- `MANUAL_START` (tabId) - Start turn
- `CLICK_STOP` ({tabId, stoppedTime}) - Stop timer
- `SET_FREEKICK_DIGIT` (digit) - Pick free kick digit
- `SET_PENALTY_CHOICE` (choice) - Pick EVEN/ODD
- `SET_CORNER_TARGET` (target) - Pick corner target

### Listens
- `ASSIGN_ROLE` ('p1' | 'p2') - Player assignment
- `TICK` (gameState) - Game state updates

## Game Dimensions

- Base: 1080 x 2160px
- Scaled to fit viewport via CSS transform

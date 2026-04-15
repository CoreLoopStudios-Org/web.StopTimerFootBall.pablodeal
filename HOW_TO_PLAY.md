# How to Play - Stop Timer Football

## Overview

Real-time 2-player football game where precision timing replaces athletic skill. Players alternate turns starting and stopping a timer to score goals, win penalties, and execute set pieces.

---

## Setup

1. Open the game in **two separate browser tabs**
2. Click **"READY"** on both screens
3. Countdown begins → Game starts

Each tab is assigned as **P1** or **P2** automatically.

---

## Basic Gameplay

### Turn Structure

```
PAUSED → (Click KICKOFF) → PLAYING → (Click STOP) → RESULT → PAUSED
```

1. **Active player** clicks **KICKOFF** to start the timer
2. Timer runs up to **1.98 seconds** (shot clock)
3. Click **STOP** before timeout to get a result
4. Turn passes to opponent

### Scoring - Stop Timer Results

| Stop Range | Outcome |
|------------|---------|
| `:000` (exact second) | **⚽ DIRECT GOAL** |
| `:001` - `:100` | **🚩 CORNER KICK** |
| `:020` or `:980` | **🎯 FREE KICK** |
| `:010` or `:990` | **⚠️ PENALTY KICK** |
| Anything else | **❌ MISS** |

---

## Special Plays

### 🚩 Corner Kick

**Trigger**: Stopping at `:001` to `:100`

**How it works**:
1. **Defending player** picks a target (00-99) - this is where they'll defend
2. **Attacking player** clicks KICKOFF → corner timer runs
3. Attacker clicks STOP at the right moment
4. If the last two digits match the target → **GOAL**

> Example: Defender picks `42`. Attacker must stop at exactly `:042` to score.

---

### 🎯 Free Kick

**Trigger**: Stopping at `:020` or `:980`

**How it works**:
1. **Attacking player** picks a single digit (0-9) as their target
2. Click KICKOFF → timer runs
3. Click STOP
4. If the last digit matches your choice → **GOAL**

> Example: Pick `7`. Stop at `1.27`, `3.47`, `0.57` → GOAL!

---

### ⚠️ Penalty Kick

**Trigger**: Stopping at `:010` or `:990`

**How it works**:
1. **Attacking player** chooses **EVEN** or **ODD**
2. Click KICKOFF → timer runs
3. Click STOP
4. If the last digit matches your parity choice → **GOAL**

> Example: Choose **EVEN**. Stop at `1.24` (last digit 4, even) → GOAL!

---

## Rules & Penalties

### Shot Clock (1.98s Rule)

Each turn must complete within **1.98 seconds** of clicking KICKOFF.

**If timeout occurs**:
- Foul is called (**"TOO SLOW!"**)
- Opponent is awarded a **Corner Kick**

### Game Duration

- Full match: **60 seconds** of game time
- Time only counts during PLAYING state
- Highest score wins when time expires

### Turn Rotation

After each result (GOAL, MISS, or special play completion):
- Active player switches
- New turn begins from PAUSED state

---

## UI Elements

```
┌─────────────────────────────────────┐
│           P1: 0  |  P2: 0           │  ← Scoreboard
├─────────────────────────────────────┤
│         01:23.45                    │  ← Match Clock
│     ▓▓▓▓▓▓▓▓▓▓░░░░░░░              │  ← Shot Clock (1.98s max)
│                                     │
│        [ ⚽ KICKOFF ]               │  ← Action Button
│                                     │
└─────────────────────────────────────┘
```

- **Your score** highlighted in white
- **Opponent score** dimmed
- **Shot clock** turns red past 75% (1.48s)
- **Football spins** during PLAYING state

---

## Winning

- Game ends at **60 seconds** of match time
- **Highest score wins**
- Tie = **DRAW**
- Click **PLAY AGAIN** to restart

---

## Tips for Beginners

1. **Start slow** - Focus on hitting any consistent time first
2. **Corner rhythm** - The corner timer has a predictable pattern
3. **Watch the shot clock** - Don't let it go red!
4. **Practice stopping** - Try to hit `:020`, `:010`, `:000` in quick succession

---

## Keyboard Shortcuts (Future)

Coming soon:
- `SPACE` - KICKOFF/STOP toggle
- `1-9` - Quick digit selection for free kicks

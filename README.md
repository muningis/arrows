# Arrow Puzzle Game

Browser-based puzzle game where players click arrows on a grid to move them in their pointing direction. Arrows exit when unblocked, otherwise HP decreases (3 total). Features six difficulty levels with procedurally generated, solvable puzzles.

## Quick Start

1. **Start a local web server** (ES6 modules require HTTP/HTTPS):
   ```bash
   # Python 3
   python3 -m http.server 8000

   # Node.js (install: npm install -g http-server)
   http-server -p 8000

   # PHP
   php -S localhost:8000
   ```

2. **Open in browser**:
   ```
   http://localhost:8000
   ```

3. **Play**:
   - Select difficulty level
   - Click arrows to move them in their pointing direction
   - Clear all arrows without losing 3 HP to win!

## Game Rules

- **Objective**: Clear all arrows from the grid
- **Movement**: Click an arrow to move it in its pointing direction
- **HP System**: Start with 3 HP
  - Successful move (clear path): Arrow exits, no HP loss
  - Blocked move: Arrow stays, lose 1 HP
- **Win**: Clear all arrows before HP reaches 0
- **Lose**: HP reaches 0 with arrows remaining

## Difficulty Levels

| Level | Grid Size | Arrows | Complexity |
|-------|-----------|--------|------------|
| Noob | 4x4 | 3-5 | Beginner-friendly |
| Easy | 5x5 | 5-8 | Simple blocking |
| Hard | 6x6 | 8-12 | Medium complexity |
| Super Hard | 7x7 | 12-15 | Complex tangling |
| Nightmare | 8x8 | 15-18 | Expert level |
| WHAT THE F? | 8x8 | 18-20 | Maximum difficulty |

## Development

**Tech Stack**:
- Vanilla JavaScript (ES2020+)
- HTML5 Canvas
- No external dependencies

**Project Structure**:
```
src/
├── engine/      # Game loop, rendering, input
├── game/        # Game logic (arrow, grid, collision)
├── generator/   # Puzzle generation & validation
├── ui/          # Menu and HUD
└── lib/         # Utilities
```

**Constitution Compliance**:
- ✅ Canvas-first rendering (no DOM game objects)
- ✅ Click-only interaction
- ✅ Zero external dependencies
- ✅ 60 FPS performance budget

For detailed documentation, see `specs/001-arrow-puzzle/quickstart.md`

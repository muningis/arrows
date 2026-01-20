# Quickstart Guide: Arrow Puzzle Game

**Feature**: 001-arrow-puzzle
**Date**: 2026-01-20
**Purpose**: Get the game running locally in under 5 minutes

## Prerequisites

- **Modern web browser** (Chrome, Firefox, Safari, or Edge - last 2 versions)
- **Local web server** (for ES6 module support)
- **Optional**: Node.js 18+ (for running tests)

## Quick Start (30 seconds)

1. **Clone and navigate:**
   ```bash
   cd arrow-game
   ```

2. **Start local server:**
   ```bash
   # Option 1: Python (if installed)
   python3 -m http.server 8000

   # Option 2: Node.js http-server (install once: npm install -g http-server)
   http-server -p 8000

   # Option 3: PHP (if installed)
   php -S localhost:8000
   ```

3. **Open browser:**
   ```
   http://localhost:8000
   ```

4. **Play!**
   - Select difficulty
   - Click arrows to move them
   - Clear all arrows without losing 3 HP
   - Win!

---

## Project Structure

```
arrow-game/
├── index.html              # Entry point - open this in browser
├── styles.css              # Optional minimal styling
├── src/
│   ├── engine/
│   │   ├── game-loop.js    # requestAnimationFrame loop
│   │   ├── renderer.js     # Canvas drawing
│   │   └── input.js        # Click handling
│   ├── game/
│   │   ├── arrow.js        # Arrow entity logic
│   │   ├── grid.js         # Grid structure
│   │   ├── game-state.js   # State management
│   │   ├── collision.js    # Block detection
│   │   └── difficulty.js   # Difficulty configs
│   ├── generator/
│   │   ├── puzzle-gen.js   # Procedural generation
│   │   └── solver.js       # Solvability validation
│   ├── ui/
│   │   ├── menu.js         # Difficulty selection
│   │   └── hud.js          # HP display, messages
│   └── lib/
│       └── utils.js        # Helper functions
├── tests/
│   ├── integration/
│   │   ├── game-flow.test.js
│   │   └── puzzle-gen.test.js
│   └── unit/
│       ├── collision.test.js
│       ├── arrow.test.js
│       └── solver.test.js
└── specs/
    └── 001-arrow-puzzle/   # This documentation
```

---

## Development Workflow

### 1. Running the Game

**During development:**
```bash
# Terminal 1: Start web server
python3 -m http.server 8000

# Terminal 2: Open browser
open http://localhost:8000
# Or manually navigate to http://localhost:8000
```

**Why local server?**
- ES6 modules (`import`/`export`) require HTTP/HTTPS protocol
- Opening `index.html` directly (`file://`) causes CORS errors

### 2. Making Changes

**Edit files:**
```bash
# Example: Update arrow movement logic
vim src/game/arrow.js
```

**See changes:**
1. Save file
2. Refresh browser (⌘+R or Ctrl+R)
3. Changes take effect immediately (no build step!)

**Hot tips:**
- Keep browser DevTools open (F12)
- Use "Disable cache" in Network tab for instant updates
- Check Console tab for errors

### 3. Testing Changes

**Manual playtesting:**
1. Select different difficulty levels
2. Try edge cases (clicking empty cells, rapid clicking)
3. Verify HP decreases on blocked moves
4. Check win/loss conditions

**Automated tests** (when implemented):
```bash
# Install Jasmine (one-time setup)
npm install --save-dev jasmine

# Run tests
npm test
```

**Performance profiling:**
1. Open DevTools → Performance tab
2. Click Record
3. Play through a puzzle
4. Stop recording
5. Verify all frames < 16.67ms (60 FPS)

---

## Troubleshooting

### Problem: "Uncaught SyntaxError: Cannot use import statement outside a module"

**Cause:** Not using a web server (opened `file://index.html` directly)

**Solution:** Start a local web server (see Quick Start step 2)

---

### Problem: Blank white screen, no errors in console

**Cause:** Canvas not initialized or JavaScript not loaded

**Check:**
1. Open DevTools → Console for errors
2. Verify `<script type="module" src="...">` in `index.html`
3. Check Network tab - all JS files should load (200 status)

**Solution:** Ensure all `<script>` tags use `type="module"` attribute

---

### Problem: "Failed to load module: 404 Not Found"

**Cause:** Incorrect file path in `import` statement

**Solution:** Verify relative paths:
```javascript
// ✓ Correct (from index.html)
import { startGameLoop } from './src/engine/game-loop.js';

// ✗ Wrong (missing .js extension)
import { startGameLoop } from './src/engine/game-loop';

// ✗ Wrong (absolute path)
import { startGameLoop } from '/src/engine/game-loop.js';
```

---

### Problem: Game is slow (< 60 FPS)

**Check:**
1. Open DevTools → Performance tab
2. Record a session
3. Look for:
   - Long frames (> 16.67ms)
   - Excessive garbage collection (GC)
   - Too many draw calls

**Common causes:**
- Creating new objects in render loop (use object pooling)
- Too many arrows (verify difficulty configs)
- Inefficient collision detection (optimize algorithm)

**Solution:** Profile and optimize hot paths

---

### Problem: Arrows don't move when clicked

**Debug steps:**
1. Check Console for errors
2. Verify click handler is registered:
   ```javascript
   console.log('Click handler initialized');
   ```
3. Log click events:
   ```javascript
   canvas.addEventListener('click', (e) => {
     console.log('Click at', e.clientX, e.clientY);
   });
   ```
4. Verify arrow detection:
   ```javascript
   const arrow = getArrowAtPosition(gridX, gridY, arrows);
   console.log('Found arrow:', arrow);
   ```

---

## Configuration

### Canvas Size

**Location:** `index.html` or `src/engine/renderer.js`

```javascript
// Default: 400x400 pixels
const canvas = document.getElementById('game-canvas');
canvas.width = 400;
canvas.height = 400;
```

**Mobile responsive:**
```javascript
// Scale to viewport
const size = Math.min(window.innerWidth, window.innerHeight) * 0.9;
canvas.width = size;
canvas.height = size;
```

---

### Difficulty Parameters

**Location:** `src/game/difficulty.js`

```javascript
const DIFFICULTY_CONFIGS = {
  'Noob': {
    gridSize: 4,          // Change grid dimensions
    arrowCountMin: 3,     // Minimum arrows
    arrowCountMax: 5,     // Maximum arrows
    tanglingFactor: 0.2,  // Blocking probability (0.0-1.0)
    maxMoves: 2           // HP loss for solution (≤3)
  },
  // ... edit other difficulties
};
```

---

### Visual Styling

**Location:** `src/engine/renderer.js`

```javascript
// Arrow colors
const ARROW_COLOR = '#3498db';      // Blue
const ARROW_HOVER_COLOR = '#e74c3c'; // Red on hover

// Grid colors
const GRID_LINE_COLOR = '#bdc3c7';  // Light gray
const BACKGROUND_COLOR = '#ecf0f1';  // Off-white

// HP colors
const HP_FULL = '#27ae60';  // Green
const HP_LOW = '#e67e22';   // Orange
const HP_ZERO = '#c0392b';  // Red
```

---

## Performance Monitoring

### Built-in Frame Stats

Enable debug mode to see frame statistics:

```javascript
// In game-loop.js
const DEBUG_MODE = true;  // Set to true for stats

// Stats displayed in console every 60 frames:
// - FPS (frames per second)
// - Avg frame time (ms)
// - Max frame time (ms)
```

### Browser DevTools

**Performance tab workflow:**
1. Click Record (circle icon)
2. Play through a puzzle (10-15 seconds)
3. Click Stop
4. Analyze timeline:
   - **Green bars** = good (< 16.67ms)
   - **Yellow bars** = warning (close to budget)
   - **Red bars** = bad (dropped frames)

**Key metrics:**
- **FPS counter**: Should stay at 60
- **Frame time**: Should be < 16.67ms
- **Heap size**: Should stay < 50MB

---

## Testing

### Running Tests (When Implemented)

**Setup (one-time):**
```bash
npm install --save-dev jasmine
```

**Run all tests:**
```bash
npm test
```

**Run specific test file:**
```bash
npx jasmine tests/unit/collision.test.js
```

**Watch mode (auto-rerun on changes):**
```bash
npx jasmine --watch
```

### Manual Test Checklist

Before committing changes:

**Core Gameplay:**
- [ ] Arrows move when clicked (if path is clear)
- [ ] HP decreases when arrow is blocked
- [ ] Game ends (lost) when HP reaches 0
- [ ] Game ends (won) when all arrows removed
- [ ] Reset button restores original puzzle

**Difficulty Levels:**
- [ ] "Noob" generates 4x4 grid with 3-5 arrows
- [ ] "WHAT THE F?" generates 8x8 grid with 18-20 arrows
- [ ] All difficulties generate solvable puzzles

**UI/UX:**
- [ ] Arrows highlight on hover
- [ ] HP counter updates immediately
- [ ] Win/loss messages display correctly
- [ ] Difficulty menu buttons are clickable

**Performance:**
- [ ] Game maintains 60 FPS during gameplay
- [ ] No lag when clicking arrows
- [ ] Puzzle generation completes in < 1 second

**Edge Cases:**
- [ ] Clicking empty cell does nothing
- [ ] Clicking removed arrow does nothing
- [ ] Rapid clicking doesn't break HP counter
- [ ] Window resize doesn't break canvas

---

## Next Steps

### For Developers

1. **Read documentation:**
   - [spec.md](./spec.md) - Feature requirements
   - [data-model.md](./data-model.md) - Entity definitions
   - [contracts/module-interfaces.md](./contracts/module-interfaces.md) - API reference

2. **Implement modules:**
   - Start with `src/game/arrow.js` (core entity)
   - Add `src/game/collision.js` (blocking logic)
   - Build `src/generator/puzzle-gen.js` (generation)
   - Test with `src/generator/solver.js` (validation)

3. **Run planning workflow:**
   ```bash
   # Generate task list
   /speckit.tasks

   # Start implementation
   /speckit.implement
   ```

### For Designers

**Visual design priorities:**
1. Arrow appearance (shape, color, direction indicator)
2. Grid styling (lines, background, cell hover)
3. HP display (hearts, numbers, or custom icons)
4. Win/loss overlays (animations, messages, buttons)

**Accessibility:**
- Ensure sufficient color contrast (WCAG AA: 4.5:1 ratio)
- Add visual feedback for all interactions
- Consider colorblind-friendly palette

### For Testers

**Testing priorities:**
1. **Solvability**: Every generated puzzle must be solvable
2. **Performance**: Maintain 60 FPS on target devices
3. **Difficulty curve**: Progression feels balanced
4. **Edge cases**: Try to break the game!

**Bug reporting:**
- Include seed value (for reproducible puzzles)
- Note browser and OS version
- Provide steps to reproduce
- Check console for errors

---

## FAQ

### Q: Can I use a framework like React or Vue?

**A:** No. Constitution Principle III (Progressive Enhancement) requires vanilla JavaScript. Frameworks violate the "minimal dependencies" rule.

### Q: Do I need a build step (Webpack, Vite, etc.)?

**A:** No. ES6 modules work natively in modern browsers. Build tools add unnecessary complexity for this project scope.

### Q: Can I add TypeScript?

**A:** Not for MVP. TypeScript requires compilation, which violates the zero-build requirement. Consider it as a future enhancement only if team agrees to amend constitution.

### Q: How do I add sound effects?

**A:** Use Web Audio API:
```javascript
const audio = new Audio('sounds/click.mp3');
audio.play();
```
Ensure sounds are optional (graceful fallback if file missing).

### Q: Can I save puzzle progress?

**A:** Not in MVP (spec assumptions state "no persistence required"). Future enhancement can use `localStorage`:
```javascript
localStorage.setItem('savedGame', JSON.stringify(gameState));
```

### Q: How do I deploy this?

**A:** Upload files to any static host:
- **GitHub Pages**: Free, easy setup
- **Netlify**: Drag-and-drop deployment
- **Vercel**: Git integration
- **Surge**: CLI deployment (`surge .`)

No server-side code required (100% client-side).

---

## Support

**Issues:** Report bugs at [GitHub Issues](../../issues)
**Questions:** Check [spec.md](./spec.md) and [data-model.md](./data-model.md)
**Constitution:** See [.specify/memory/constitution.md](../../.specify/memory/constitution.md) for project principles

---

**Last Updated**: 2026-01-20
**Next Command**: `/speckit.tasks` (generate task list)

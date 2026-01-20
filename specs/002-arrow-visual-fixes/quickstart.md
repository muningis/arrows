# Developer Quickstart: Arrow Visual Enhancements

**Feature**: Arrow Visual Enhancements
**Branch**: `002-arrow-visual-fixes`
**Date**: 2026-01-20

---

## Overview

This feature enhances the Arrow Puzzle Game with three visual improvements:
1. **Line-based arrow rendering** - Replace circle representations with line bodies + arrowheads
2. **Smooth exit animations** - Animate arrows moving off the grid with ease-out motion
3. **Mutual blocking prevention** - Validate puzzles don't contain unsolvable cycles

**Estimated Implementation Time**: 11-15 hours

---

## Prerequisites

- Arrow Puzzle Game codebase (feature `001-arrow-puzzle` completed)
- Modern browser with Canvas 2D support
- JavaScript ES2020+ knowledge
- Familiarity with requestAnimationFrame and Canvas API

**Required Reading**:
- [spec.md](./spec.md) - Feature requirements
- [research.md](./research.md) - Technical decisions
- [data-model.md](./data-model.md) - Entity definitions

---

## Quick Start (5 minutes)

### 1. Check Out Feature Branch

```bash
git checkout 002-arrow-visual-fixes
```

### 2. Review Key Files

```bash
# Files to modify
public/src/engine/renderer.js      # Rendering changes (PRIMARY)
public/src/engine/game-loop.js     # Animation lifecycle
public/src/game/game-state.js      # Deferred arrow removal
public/src/generator/puzzle-gen.js # Cycle validation
public/src/generator/solver.js     # NEW: cycle detection
public/src/lib/utils.js            # NEW: easing functions
```

### 3. Run Existing Game (Baseline)

```bash
cd public
python3 -m http.server 8000
# Or: npx serve .
```

Open `http://localhost:8000` and play a puzzle. Note:
- Arrows are currently circles with small direction indicators
- Clicking arrows removes them instantly (no animation)
- Some generated puzzles may have mutual blocking issues

---

## Implementation Plan (Detailed)

### Phase 1: Arrow Line Rendering (3-4 hours)

**Goal**: Replace circle rendering with line-based arrows.

**Files**: `public/src/engine/renderer.js`

#### Step 1.1: Create Path2D Cache

Add module-level constants for arrow shapes:

```javascript
// At top of renderer.js, after imports
let ARROW_SHAPES = {
  body: null,
  arrowhead: null
};

let INITIALIZED = false;

export function initializeArrowShapes(cellSize) {
  if (INITIALIZED) return;

  const bodyLength = cellSize * 0.7;
  const headSize = 10;

  // Line body (vertical line pointing up)
  ARROW_SHAPES.body = new Path2D();
  ARROW_SHAPES.body.moveTo(0, 0);
  ARROW_SHAPES.body.lineTo(0, -bodyLength);

  // Arrowhead (triangle at top)
  ARROW_SHAPES.arrowhead = new Path2D();
  ARROW_SHAPES.arrowhead.moveTo(0, -bodyLength);
  ARROW_SHAPES.arrowhead.lineTo(-headSize/2, -bodyLength + headSize);
  ARROW_SHAPES.arrowhead.lineTo(headSize/2, -bodyLength + headSize);
  ARROW_SHAPES.arrowhead.closePath();

  INITIALIZED = true;
}
```

#### Step 1.2: Modify `drawArrow()` Function

Replace existing circle rendering (lines 50-102) with:

```javascript
export function drawArrow(ctx, arrow, cellSize, isHovered = false) {
  if (arrow.isRemoved) return;

  const { canvasX, canvasY } = gridToCanvas(arrow.x, arrow.y, cellSize);

  // Rotation angles
  const rotations = {
    up: 0,
    right: Math.PI / 2,
    down: Math.PI,
    left: -Math.PI / 2
  };

  ctx.save();
  ctx.translate(canvasX, canvasY);
  ctx.rotate(rotations[arrow.direction]);

  // Draw line body
  ctx.strokeStyle = isHovered ? '#e74c3c' : '#3498db';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke(ARROW_SHAPES.body);

  // Draw arrowhead
  ctx.fillStyle = isHovered ? '#e74c3c' : '#3498db';
  ctx.fill(ARROW_SHAPES.arrowhead);

  ctx.restore();
}
```

#### Step 1.3: Initialize Shapes at Game Start

In `public/src/engine/game-loop.js`, add initialization:

```javascript
// After canvas setup (around line 30)
import { initializeArrowShapes } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Initialize arrow shapes once
const cellSize = canvas.width / 10; // Approximate, will be correct once game starts
initializeArrowShapes(cellSize);
```

#### Step 1.4: Test Line Rendering

**Manual Test**:
1. Start game and select "Noob" difficulty
2. Verify arrows render as lines with arrowheads
3. Check all 4 directions (up/down/left/right) display correctly
4. Hover over arrows - should highlight with red color
5. Open DevTools Performance tab - frame time should be <16.67ms

**Expected Result**: Arrows look like traditional arrow symbols, no longer circles.

---

### Phase 2: Animation State Management (3-4 hours)

**Goal**: Add animation state tracking and interpolation.

**Files**: `public/src/lib/utils.js`, `public/src/engine/renderer.js`, `public/src/engine/game-loop.js`

#### Step 2.1: Add Easing Functions

Create `public/src/lib/utils.js` additions:

```javascript
/**
 * Ease-out quadratic easing
 * @param {number} t - Progress [0, 1]
 * @returns {number} - Eased value [0, 1]
 */
export function easeOutQuad(t) {
  return t * (2 - t);
}

/**
 * Linear interpolation
 * @param {number} start - Start value
 * @param {number} end - End value
 * @param {number} t - Interpolation factor [0, 1]
 * @returns {number} - Interpolated value
 */
export function lerp(start, end, t) {
  return start + (end - start) * t;
}
```

#### Step 2.2: Add Animation Initialization

In `renderer.js`, add animation trigger functions:

```javascript
import { easeOutQuad, lerp } from '../lib/utils.js';

export function startArrowAnimation(arrow, direction, gridSize, startTime, duration = 350) {
  // Calculate off-grid end position
  const endPositions = {
    up: { x: arrow.x, y: -1 },
    down: { x: arrow.x, y: gridSize },
    left: { x: -1, y: arrow.y },
    right: { x: gridSize, y: arrow.y }
  };

  arrow.animationState = {
    isAnimating: true,
    startTime: startTime,
    duration: duration,
    startX: arrow.x,
    startY: arrow.y,
    endX: endPositions[direction].x,
    endY: endPositions[direction].y,
    type: 'exit'
  };
}

export function startBlockedAnimation(arrow, startTime) {
  arrow.animationState = {
    isAnimating: true,
    startTime: startTime,
    duration: 200,
    startX: arrow.x,
    startY: arrow.y,
    endX: arrow.x, // No movement
    endY: arrow.y,
    type: 'blocked'
  };
}
```

#### Step 2.3: Modify `drawArrow()` for Animation

Update `drawArrow()` to handle interpolation:

```javascript
export function drawArrow(ctx, arrow, cellSize, isHovered = false, timestamp = 0) {
  if (arrow.isRemoved) return;

  let renderX = arrow.x;
  let renderY = arrow.y;

  // Handle animation
  if (arrow.animationState?.isAnimating) {
    const elapsed = timestamp - arrow.animationState.startTime;
    const progress = Math.min(elapsed / arrow.animationState.duration, 1.0);
    const easedProgress = easeOutQuad(progress);

    // Interpolate position
    renderX = lerp(arrow.animationState.startX, arrow.animationState.endX, easedProgress);
    renderY = lerp(arrow.animationState.startY, arrow.animationState.endY, easedProgress);

    // Complete animation
    if (progress >= 1.0) {
      arrow.animationState.isAnimating = false;
      if (arrow.animationState.type === 'exit') {
        arrow.isRemoved = true;
      }
    }
  }

  const { canvasX, canvasY } = gridToCanvas(renderX, renderY, cellSize);

  // ... rest of rendering code (same as before)
}
```

#### Step 2.4: Update Renderer Calls

In `renderer.js`, update `drawArrows()`:

```javascript
export function drawArrows(ctx, arrows, cellSize, hoveredArrowId, timestamp = 0) {
  for (const arrow of arrows) {
    const isHovered = arrow.id === hoveredArrowId;
    drawArrow(ctx, arrow, cellSize, isHovered, timestamp);
  }
}
```

In `game-loop.js`, pass timestamp:

```javascript
function gameLoop(timestamp) {
  clearCanvas(ctx);

  if (gameState.status === 'menu') {
    renderMenu(ctx);
  } else if (gameState.grid) {
    drawGrid(ctx, gameState.grid);
    drawArrows(ctx, gameState.grid.arrows, gameState.grid.cellSize, hoveredArrowId, timestamp); // Pass timestamp
    drawHP(ctx, gameState.hp, gameState.maxHP);
    renderHUD(ctx, gameState);

    if (gameState.status === 'won' || gameState.status === 'lost') {
      drawGameOverlay(ctx, gameState.status);
    }
  }

  animationFrameId = requestAnimationFrame(gameLoop);
}
```

#### Step 2.5: Test Animations

**Manual Test**:
1. Click an unblocked arrow
2. Should see smooth animation over 350ms
3. Arrow should fade toward grid edge
4. Click a blocked arrow
5. Should see brief feedback animation (200ms shake/flash)

**Performance Test**:
- Open DevTools Performance tab
- Record during 10 arrow clicks
- Verify frame time stays <16.67ms

---

### Phase 3: Deferred Arrow Removal (2-3 hours)

**Goal**: Delay arrow removal until animation completes.

**Files**: `public/src/game/game-state.js`, `public/src/engine/game-loop.js`

#### Step 3.1: Modify `handleArrowClick()`

In `game-state.js`, update click handler:

```javascript
import { startArrowAnimation, startBlockedAnimation } from '../engine/renderer.js';

export function handleArrowClick(state, arrow, timestamp = performance.now()) {
  const canMove = canArrowMove(arrow, state.grid.arrows, state.grid.size);

  if (canMove) {
    // Start animation instead of immediate removal
    startArrowAnimation(arrow, arrow.direction, state.grid.size, timestamp, 350);

    // Arrow will be removed when animation completes (in renderer)
    // Game state doesn't change yet
    return state;
  } else {
    // Blocked: show feedback and decrease HP
    startBlockedAnimation(arrow, timestamp);
    return decreaseHP(state);
  }
}
```

#### Step 3.2: Clean Up Completed Animations

In `game-loop.js`, add cleanup logic:

```javascript
function gameLoop(timestamp) {
  // ... rendering code ...

  // Clean up arrows that finished animating
  if (gameState.grid) {
    const activeArrows = gameState.grid.arrows.filter(arrow => {
      // Keep arrow if not removed OR still animating
      return !arrow.isRemoved || arrow.animationState?.isAnimating;
    });

    if (activeArrows.length !== gameState.grid.arrows.length) {
      gameState = {
        ...gameState,
        grid: { ...gameState.grid, arrows: activeArrows }
      };

      // Check victory condition
      if (activeArrows.length === 0 && gameState.status === 'playing') {
        gameState = { ...gameState, status: 'won' };
      }
    }
  }

  animationFrameId = requestAnimationFrame(gameLoop);
}
```

#### Step 3.3: Disable Clicks During Animation

In `game-loop.js`, add animation check to click handler:

```javascript
function handleCanvasClick(canvasX, canvasY) {
  if (gameState.status !== 'playing') return;

  // Check if any arrow is animating
  const hasActiveAnimation = gameState.grid.arrows.some(a => a.animationState?.isAnimating);
  if (hasActiveAnimation) {
    console.log('Animation in progress, ignoring click');
    return; // Ignore clicks during animation
  }

  // ... existing click handling code ...
  gameState = handleArrowClick(gameState, arrow, performance.now());
}
```

#### Step 3.4: Test Complete Flow

**Manual Test**:
1. Start game, click arrow - should animate and remove
2. Check HP decreases only after animation completes (for blocked)
3. Verify clicking during animation is ignored
4. Test rapid clicking - should queue properly
5. Verify victory condition triggers after last arrow animates out

---

### Phase 4: Mutual Blocking Prevention (2-3 hours)

**Goal**: Prevent unsolvable puzzle generation.

**Files**: `public/src/generator/solver.js`, `public/src/generator/puzzle-gen.js`

#### Step 4.1: Implement Cycle Detection

Add to `solver.js`:

```javascript
import { calculatePath } from '../game/arrow.js';

/**
 * Detects mutual blocking cycles in arrow configuration
 * @param {Array} arrows - All arrows
 * @param {number} gridSize - Grid dimensions
 * @returns {boolean} - True if cycle exists
 */
export function hasMutualBlockingCycle(arrows, gridSize) {
  // Build blocking graph
  const graph = new Map();

  for (const arrow of arrows) {
    if (arrow.isRemoved) continue;

    const blockedArrows = [];
    const arrowPath = calculatePath(arrow, gridSize);

    for (const other of arrows) {
      if (other.isRemoved || other.id === arrow.id) continue;

      // Check if arrow blocks other
      const isBlocked = arrowPath.some(cell =>
        cell.x === other.x && cell.y === other.y
      );

      if (isBlocked) {
        blockedArrows.push(other.id);
      }
    }

    graph.set(arrow.id, blockedArrows);
  }

  // DFS cycle detection
  const visited = new Set();
  const recStack = new Set();

  function dfs(arrowId) {
    visited.add(arrowId);
    recStack.add(arrowId);

    const neighbors = graph.get(arrowId) || [];
    for (const neighborId of neighbors) {
      if (!visited.has(neighborId)) {
        if (dfs(neighborId)) return true;
      } else if (recStack.has(neighborId)) {
        return true; // Cycle found
      }
    }

    recStack.delete(arrowId);
    return false;
  }

  // Check all components
  for (const arrow of arrows) {
    if (!arrow.isRemoved && !visited.has(arrow.id)) {
      if (dfs(arrow.id)) {
        return true;
      }
    }
  }

  return false;
}
```

#### Step 4.2: Integrate with Puzzle Generation

In `puzzle-gen.js`:

```javascript
import { solvePuzzle, hasMutualBlockingCycle } from './solver.js';

export function generatePuzzle(difficulty, seed, canvasWidth) {
  const config = DIFFICULTY_CONFIGS[difficulty];
  let grid, solution;
  let attempts = 0;
  let cycleRejections = 0;
  const MAX_ATTEMPTS = 100;

  do {
    grid = createRandomGrid(config, seed + attempts);

    // Early cycle detection
    if (hasMutualBlockingCycle(grid.arrows, grid.size)) {
      cycleRejections++;
      attempts++;
      continue; // Skip expensive solver
    }

    solution = solvePuzzle(grid);
    attempts++;
  } while (!solution && attempts < MAX_ATTEMPTS);

  if (!solution) {
    console.error(`Failed to generate solvable puzzle after ${attempts} attempts`);
  } else {
    console.log(`Generated puzzle in ${attempts} attempts (${cycleRejections} cycle rejections)`);
  }

  return grid;
}
```

#### Step 4.3: Test Cycle Detection

**Automated Test** (create test file or run in console):

```javascript
// Test mutual blocking detection
function testCycleDetection() {
  const testCases = [
    {
      name: 'No cycle - simple',
      arrows: [
        { id: '1', x: 0, y: 0, direction: 'right', isRemoved: false },
        { id: '2', x: 2, y: 0, direction: 'right', isRemoved: false }
      ],
      gridSize: 4,
      expectedCycle: false
    },
    {
      name: 'Cycle - mutual blocking',
      arrows: [
        { id: '1', x: 1, y: 0, direction: 'right', isRemoved: false },
        { id: '2', x: 2, y: 1, direction: 'down', isRemoved: false },
        { id: '3', x: 3, y: 2, direction: 'left', isRemoved: false },
        { id: '4', x: 0, y: 3, direction: 'up', isRemoved: false }
      ],
      gridSize: 4,
      expectedCycle: true
    }
  ];

  for (const test of testCases) {
    const result = hasMutualBlockingCycle(test.arrows, test.gridSize);
    const status = result === test.expectedCycle ? '✅' : '❌';
    console.log(`${status} ${test.name}: ${result} (expected: ${test.expectedCycle})`);
  }
}

// Run in browser console
testCycleDetection();
```

**Statistical Test**:

```javascript
// Generate 1000 puzzles and check rejection rate
function testGenerationQuality() {
  let totalGenerated = 0;
  let totalRejections = 0;

  for (let i = 0; i < 1000; i++) {
    const difficulty = ['Noob', 'Easy', 'Hard'][i % 3];
    const grid = generatePuzzle(difficulty, i, 600);

    totalGenerated++;
    // Track rejections (would need to export this from puzzle-gen)
  }

  const rejectionRate = (totalRejections / totalGenerated) * 100;
  console.log(`Rejection rate: ${rejectionRate.toFixed(2)}% (target: <1%)`);
}
```

---

## Testing Checklist

### Manual Tests

- [ ] Line-based arrows render correctly in all 4 directions
- [ ] Hover highlight works with new rendering
- [ ] Clicking unblocked arrow triggers smooth exit animation
- [ ] Animation completes in ~350ms (use stopwatch)
- [ ] Blocked arrow shows brief feedback animation
- [ ] HP decreases after blocked animation completes
- [ ] Victory condition triggers after last arrow animates out
- [ ] Clicking during animation is ignored (no double-clicks)
- [ ] All difficulty levels work correctly
- [ ] Performance: 60 FPS maintained (check DevTools)

### Automated Tests (Optional)

- [ ] `easeOutQuad(0) === 0`
- [ ] `easeOutQuad(1) === 1`
- [ ] `easeOutQuad(0.5) ~== 0.75`
- [ ] `lerp(0, 100, 0.5) === 50`
- [ ] `hasMutualBlockingCycle()` detects simple cycle
- [ ] `hasMutualBlockingCycle()` returns false for solvable puzzle

### Performance Tests

- [ ] Frame time <16.67ms (p95) during gameplay
- [ ] Draw calls <100 per frame (check DevTools)
- [ ] Memory usage <50MB (check DevTools Memory tab)
- [ ] Puzzle generation <500ms per puzzle
- [ ] Cycle rejection rate <1% across 100 puzzles

---

## Common Issues & Solutions

### Issue 1: Arrows Don't Animate

**Symptoms**: Arrows disappear instantly instead of animating.

**Causes**:
- `timestamp` parameter not passed to `drawArrows()`
- `animationState` not initialized in `handleArrowClick()`
- `startArrowAnimation()` not called

**Solution**:
```javascript
// In game-loop.js
drawArrows(ctx, gameState.grid.arrows, gameState.grid.cellSize, hoveredArrowId, timestamp);

// In game-state.js
startArrowAnimation(arrow, arrow.direction, state.grid.size, timestamp, 350);
```

---

### Issue 2: Arrows Stuck Mid-Animation

**Symptoms**: Arrows freeze halfway through exit animation.

**Causes**:
- Animation completion check not working
- `isRemoved` not being set to true
- Cleanup logic not running

**Solution**:
```javascript
// In renderer.js drawArrow()
if (progress >= 1.0) {
  arrow.animationState.isAnimating = false;
  if (arrow.animationState.type === 'exit') {
    arrow.isRemoved = true; // Critical!
  }
}

// In game-loop.js
const activeArrows = gameState.grid.arrows.filter(a =>
  !a.isRemoved || a.animationState?.isAnimating
);
```

---

### Issue 3: Performance Drops Below 60 FPS

**Symptoms**: Choppy animation, frame time >16.67ms.

**Causes**:
- Path2D not initialized (recalculating shapes each frame)
- Too many draw calls
- Inefficient interpolation

**Solution**:
```javascript
// Ensure initializeArrowShapes() called once at start
initializeArrowShapes(cellSize);

// Check Path2D cache is used
if (!INITIALIZED) {
  console.warn('Arrow shapes not initialized!');
  initializeArrowShapes(cellSize);
}

// Profile in DevTools -> Performance tab
// Look for excessive canvas calls
```

---

### Issue 4: Cycle Detection Too Slow

**Symptoms**: Puzzle generation takes >1 second.

**Causes**:
- Cycle detection running in main game loop (should only be generation-time)
- Inefficient path calculation

**Solution**:
```javascript
// Ensure hasMutualBlockingCycle() only in puzzle-gen.js
// NOT in game-loop.js or collision.js

// Cache path calculations
const pathCache = new Map();
function getCachedPath(arrow, gridSize) {
  const key = `${arrow.id}-${arrow.direction}`;
  if (!pathCache.has(key)) {
    pathCache.set(key, calculatePath(arrow, gridSize));
  }
  return pathCache.get(key);
}
```

---

## Next Steps

After completing this implementation:

1. **Manual Playtesting** (30 minutes)
   - Play through all 6 difficulty levels
   - Verify animations feel smooth and responsive
   - Check for any visual glitches

2. **Performance Validation** (15 minutes)
   - Record 60-second gameplay session in DevTools
   - Verify p95 frame time <16.67ms
   - Check memory usage stays <50MB

3. **Statistical Validation** (10 minutes)
   - Generate 100 puzzles per difficulty level
   - Verify <1% cycle rejection rate
   - Ensure all generated puzzles are solvable

4. **Code Review**
   - Check all modified files match contracts (see `contracts/module-interfaces.md`)
   - Verify no console errors or warnings
   - Confirm all TODOs resolved

5. **Create Pull Request**
   - Commit all changes
   - Push to `002-arrow-visual-fixes` branch
   - Create PR with link to spec.md

---

## Additional Resources

- [MDN: Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [MDN: requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)
- [Easing Functions Cheat Sheet](https://easings.net/)
- [HTML5 Canvas Performance](https://www.html5rocks.com/en/tutorials/canvas/performance/)
- [Graph Cycle Detection Algorithms](https://www.geeksforgeeks.org/detect-cycle-in-a-graph/)

---

## Support

If you encounter issues not covered in this guide:
1. Review [research.md](./research.md) for technical rationale
2. Check [contracts/module-interfaces.md](./contracts/module-interfaces.md) for API details
3. Consult original Arrow Puzzle Game docs in `specs/001-arrow-puzzle/`
4. Open issue with reproduction steps and browser/OS info

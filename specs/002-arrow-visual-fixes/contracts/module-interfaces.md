# Module Interface Contracts: Arrow Visual Enhancements

**Feature**: Arrow Visual Enhancements
**Date**: 2026-01-20
**Purpose**: Define public APIs for modified and new modules

---

## Modified Modules

### `public/src/engine/renderer.js`

**Changes**: Replace circle-based arrow rendering with line-based rendering, add animation support.

#### Modified Functions

##### `drawArrow(ctx, arrow, cellSize, isHovered, timestamp)`

Renders a single arrow as a line with directional arrowhead, with optional animation interpolation.

**Parameters**:
- `ctx`: CanvasRenderingContext2D - Canvas 2D rendering context
- `arrow`: Arrow - Arrow entity to render (may include animationState)
- `cellSize`: Number - Pixel size of grid cells
- `isHovered`: Boolean - True if mouse is over this arrow (changes color)
- `timestamp`: Number (NEW) - Current animation frame timestamp (from requestAnimationFrame)

**Returns**: void

**Side Effects**:
- Draws line body and arrowhead on canvas at arrow position
- If `arrow.animationState.isAnimating === true`, draws at interpolated position
- Updates `arrow.animationState.isAnimating` to false when animation completes

**Changes from Original**:
- BEFORE: Drew filled circle with small directional indicator
- AFTER: Draws line body (70% cell size) with triangular arrowhead
- NEW: Accepts `timestamp` parameter for animation interpolation
- NEW: Checks `arrow.animationState` for active animations

**Performance**: ~0.05ms per arrow (2 draw calls vs 7 previously)

---

##### `drawArrows(ctx, arrows, cellSize, hoveredArrowId, timestamp)`

Renders all arrows on the grid.

**Parameters**:
- `ctx`: CanvasRenderingContext2D - Canvas 2D rendering context
- `arrows`: Array<Arrow> - All arrows to render
- `cellSize`: Number - Pixel size of grid cells
- `hoveredArrowId`: String | null - ID of hovered arrow (for highlight)
- `timestamp`: Number (NEW) - Current animation frame timestamp

**Returns**: void

**Changes**:
- NEW: Accepts and forwards `timestamp` to `drawArrow()`

---

#### New Functions

##### `initializeArrowShapes(cellSize)`

Initializes cached Path2D objects for arrow rendering (called once on game start).

**Parameters**:
- `cellSize`: Number - Pixel size of grid cells (affects arrow dimensions)

**Returns**: void

**Side Effects**:
- Creates and caches `ARROW_BODY_PATH` (line segment)
- Creates and caches `ARROW_HEAD_PATH` (triangular arrowhead)
- Stored in module-level constants

**When to Call**: Once at game initialization, before first render

**Performance**: ~0.1ms one-time cost

---

##### `startArrowAnimation(arrow, direction, gridSize, startTime, duration)`

Initializes animation state for arrow exit animation.

**Parameters**:
- `arrow`: Arrow - Arrow to animate (mutated with animationState)
- `direction`: Enum['up','down','left','right'] - Movement direction
- `gridSize`: Number - Grid dimensions (for calculating off-grid end position)
- `startTime`: Number - Animation start timestamp (from performance.now())
- `duration`: Number - Animation duration in ms (default: 350ms)

**Returns**: void

**Side Effects**:
- Sets `arrow.animationState` with animation parameters
- Calculates `endX, endY` based on direction (off-grid position)

**Example**:
```javascript
startArrowAnimation(arrow, 'right', 8, performance.now(), 350);
// arrow.animationState = {
//   isAnimating: true,
//   startTime: 12345.678,
//   duration: 350,
//   startX: 2, startY: 3,
//   endX: 8, endY: 3, // Off right edge
//   type: 'exit'
// }
```

---

##### `startBlockedAnimation(arrow, startTime)`

Initializes animation state for blocked arrow feedback (brief shake/flash).

**Parameters**:
- `arrow`: Arrow - Arrow that was clicked but blocked
- `startTime`: Number - Animation start timestamp

**Returns**: void

**Side Effects**:
- Sets `arrow.animationState` with type='blocked', duration=200ms
- End position equals start position (no movement, just visual effect)

---

### `public/src/engine/game-loop.js`

**Changes**: Pass timestamp to renderer, track animation state.

#### Modified Code (not exported functions)

**In `gameLoop(timestamp)` function**:
```javascript
// BEFORE (line ~194)
drawArrows(ctx, gameState.grid.arrows, gameState.grid.cellSize, hoveredArrowId);

// AFTER
drawArrows(ctx, gameState.grid.arrows, gameState.grid.cellSize, hoveredArrowId, timestamp);
```

**New Logic**:
- Check if any arrows have active animations before processing new clicks
- Clean up completed animations (remove arrows with `isRemoved = true`)

---

### `public/src/game/game-state.js`

**Changes**: Delay arrow removal until animation completes, trigger animations.

#### Modified Functions

##### `handleArrowClick(state, arrow)`

Modified to trigger animations instead of immediate removal.

**Changes**:
- BEFORE: Immediately called `removeArrow(arrow)` on valid move
- AFTER: Sets `arrow.pendingRemoval = true`, starts animation via renderer
- Arrow removal deferred until animation completes (in render loop)

**New Logic**:
```javascript
if (canMove) {
  // Don't remove immediately
  const updatedArrows = state.grid.arrows.map(a =>
    a.id === arrow.id ? { ...a, pendingRemoval: true } : a
  );

  // Trigger animation in renderer
  startArrowAnimation(arrow, arrow.direction, state.grid.size, performance.now(), 350);

  return { ...state, grid: { ...state.grid, arrows: updatedArrows } };
} else {
  // Blocked: trigger feedback animation
  startBlockedAnimation(arrow, performance.now());
  return decreaseHP(state);
}
```

---

### `public/src/generator/puzzle-gen.js`

**Changes**: Add mutual blocking validation before solver.

#### Modified Functions

##### `generatePuzzle(difficulty, seed, canvasWidth)`

Modified to validate puzzle before expensive solver.

**New Logic** (inserted after random grid generation):
```javascript
// BEFORE: Immediately call solvePuzzle(grid)

// AFTER: Validate first
do {
  grid = createRandomGrid(config, seed + attempts);

  // NEW: Early rejection of cyclic puzzles
  if (hasMutualBlockingCycle(grid.arrows, grid.size)) {
    attempts++;
    continue; // Skip solver, regenerate
  }

  solution = solvePuzzle(grid);
  attempts++;
} while (!solution && attempts < MAX_ATTEMPTS);
```

**Performance Improvement**: Saves 10-50ms per rejected puzzle (cycle check is 0.1ms, solver is 10-50ms)

---

## New Modules

### `public/src/generator/solver.js` (additions)

**Purpose**: Add cycle detection for mutual blocking validation.

#### New Functions

##### `hasMutualBlockingCycle(arrows, gridSize)`

Detects if arrows form unsolvable mutual blocking cycles using DFS.

**Parameters**:
- `arrows`: Array<Arrow> - All arrows in puzzle
- `gridSize`: Number - Grid dimensions

**Returns**: Boolean - True if cycle detected (puzzle invalid)

**Algorithm**: Depth-First Search with recursion stack
- Time: O(V + E) where V = arrows, E = blocking edges (~60 ops for 20 arrows)
- Space: O(V) for visited and recursion stack sets

**Example Usage**:
```javascript
const puzzle = generateRandomGrid();
if (hasMutualBlockingCycle(puzzle.arrows, puzzle.size)) {
  console.log('Puzzle has unsolvable cycle, regenerating...');
  puzzle = generateRandomGrid(newSeed);
}
```

**Implementation Outline**:
```javascript
export function hasMutualBlockingCycle(arrows, gridSize) {
  // Build blocking graph
  const graph = new Map();
  for (const arrow of arrows) {
    const blockedByThis = findArrowsBlockedBy(arrow, arrows, gridSize);
    graph.set(arrow.id, blockedByThis.map(a => a.id));
  }

  // DFS cycle detection
  const visited = new Set();
  const recStack = new Set();

  function dfs(arrowId) {
    visited.add(arrowId);
    recStack.add(arrowId);

    for (const neighborId of graph.get(arrowId) || []) {
      if (!visited.has(neighborId)) {
        if (dfs(neighborId)) return true;
      } else if (recStack.has(neighborId)) {
        return true; // Cycle found
      }
    }

    recStack.delete(arrowId);
    return false;
  }

  for (const arrow of arrows) {
    if (!visited.has(arrow.id) && dfs(arrow.id)) {
      return true;
    }
  }

  return false;
}
```

---

##### `findArrowsBlockedBy(blockingArrow, allArrows, gridSize)`

Helper function to find which arrows are blocked by a given arrow.

**Parameters**:
- `blockingArrow`: Arrow - The arrow potentially blocking others
- `allArrows`: Array<Arrow> - All arrows to check
- `gridSize`: Number - Grid dimensions

**Returns**: Array<Arrow> - Arrows whose paths contain `blockingArrow`

**Algorithm**:
1. For each arrow in `allArrows`:
   - Calculate its movement path using `calculatePath(arrow, gridSize)`
   - Check if `blockingArrow` position is in path
   - If yes, add to result array

**Performance**: O(n * m) where n = arrows, m = average path length (~4) = ~80 ops for 20 arrows

---

### `public/src/lib/utils.js` (additions)

**Purpose**: Add easing and interpolation functions for animations.

#### New Functions

##### `easeOutQuad(t)`

Quadratic ease-out easing function (fast start, slow end).

**Parameters**:
- `t`: Number - Progress value in range [0, 1]

**Returns**: Number - Eased progress value in range [0, 1]

**Formula**: `t * (2 - t)`

**Characteristics**:
- At t=0: returns 0 (no movement)
- At t=0.5: returns 0.75 (75% complete)
- At t=1: returns 1 (complete)
- Decelerates throughout (derivative decreases)

**Example**:
```javascript
const progress = 0.5;
const easedProgress = easeOutQuad(progress); // 0.75
const currentPos = startPos + (endPos - startPos) * easedProgress;
```

---

##### `lerp(start, end, t)`

Linear interpolation between two values.

**Parameters**:
- `start`: Number - Start value
- `end`: Number - End value
- `t`: Number - Interpolation factor [0, 1]

**Returns**: Number - Interpolated value

**Formula**: `start + (end - start) * t`

**Example**:
```javascript
lerp(0, 100, 0.5); // 50
lerp(10, 20, 0.25); // 12.5
```

---

## API Usage Examples

### Example 1: Complete Animation Flow

```javascript
// In game-loop.js (when player clicks arrow)
function handleClick(canvasX, canvasY, timestamp) {
  const arrow = getArrowAtPosition(gridX, gridY, gameState.grid.arrows);
  if (!arrow) return;

  const canMove = canArrowMove(arrow, gameState.grid.arrows, gameState.grid.size);

  if (canMove) {
    // Start animation
    startArrowAnimation(arrow, arrow.direction, gameState.grid.size, timestamp, 350);

    // Mark for removal (deferred)
    gameState = handleArrowClick(gameState, arrow);
  } else {
    // Blocked feedback
    startBlockedAnimation(arrow, timestamp);
    gameState = handleArrowClick(gameState, arrow);
  }
}

// In render loop
function gameLoop(timestamp) {
  clearCanvas(ctx);
  drawGrid(ctx, gameState.grid);

  // Renderer handles interpolation internally
  drawArrows(ctx, gameState.grid.arrows, gameState.grid.cellSize, hoveredArrowId, timestamp);

  // Clean up completed animations
  gameState.grid.arrows = gameState.grid.arrows.filter(a =>
    !a.isRemoved || a.animationState?.isAnimating
  );

  requestAnimationFrame(gameLoop);
}
```

---

### Example 2: Puzzle Generation with Validation

```javascript
// In puzzle-gen.js
export function generatePuzzle(difficulty, seed, canvasWidth) {
  const config = DIFFICULTY_CONFIGS[difficulty];
  let grid, solution;
  let attempts = 0;
  let cycleRejections = 0;

  do {
    grid = createRandomGrid(config, seed + attempts);

    // Validate before expensive solver
    if (hasMutualBlockingCycle(grid.arrows, grid.size)) {
      cycleRejections++;
      attempts++;
      continue; // Fast rejection
    }

    // Only run solver if no cycles
    solution = solvePuzzle(grid);
    attempts++;
  } while (!solution && attempts < MAX_ATTEMPTS);

  console.log(`Generated in ${attempts} attempts (${cycleRejections} cycle rejections)`);
  return grid;
}
```

---

### Example 3: Custom Animation Timing

```javascript
// Adjust animation speed per difficulty
function getAnimationDuration(difficulty) {
  const durations = {
    'Noob': 400,      // Slower for beginners
    'Easy': 350,
    'Hard': 300,
    'Super Hard': 300,
    'Nightmare': 250,  // Faster for experts
    'WHAT THE F?': 250
  };
  return durations[difficulty] || 350;
}

// Use in click handler
const duration = getAnimationDuration(gameState.difficulty);
startArrowAnimation(arrow, arrow.direction, gameState.grid.size, timestamp, duration);
```

---

## Backward Compatibility

### Breaking Changes: None

All changes are additive or internal refactors:
- New optional parameters (e.g., `timestamp`) have safe defaults
- Existing game state structure unchanged (animationState is addon)
- No changes to external APIs (all modifications internal to modules)

### Migration Path: N/A

Existing game code continues to work without modification. New features automatically apply when updated modules are deployed.

---

## Testing Contracts

### Unit Test Requirements

**renderer.js**:
- ✅ `initializeArrowShapes()` creates valid Path2D objects
- ✅ `drawArrow()` with `animationState = null` renders static arrow
- ✅ `drawArrow()` with `isAnimating = true` interpolates position correctly
- ✅ Animation completes after duration expires (sets `isAnimating = false`)

**solver.js**:
- ✅ `hasMutualBlockingCycle()` returns false for solvable puzzles
- ✅ `hasMutualBlockingCycle()` returns true for mutual blocking cycle
- ✅ `findArrowsBlockedBy()` correctly identifies blocked arrows
- ✅ Cycle detection completes in <1ms for 20 arrows

**utils.js**:
- ✅ `easeOutQuad(0) === 0`
- ✅ `easeOutQuad(1) === 1`
- ✅ `easeOutQuad(0.5) ~== 0.75` (within 0.01 tolerance)
- ✅ `lerp(0, 100, 0.5) === 50`

### Integration Test Requirements

- ✅ Full click-to-removal flow completes animation in 300-400ms
- ✅ Blocked arrow shows feedback animation (<200ms)
- ✅ Generated puzzles have <1% cycle rejection rate across 1000 generations
- ✅ Frame time remains <16.67ms with animations active

---

## Performance Contracts

| Function | Max Time | Call Frequency | Budget Impact |
|----------|----------|----------------|---------------|
| `drawArrow()` | 0.05ms | 60/s × 20 arrows | ~60ms/s (4% of frame budget) |
| `startArrowAnimation()` | 0.01ms | Once per click | Negligible |
| `easeOutQuad()` | <0.001ms | 60/s during animation | <0.06ms/s |
| `hasMutualBlockingCycle()` | <0.1ms | Once per generation | Not in game loop |
| `findArrowsBlockedBy()` | <0.05ms | n times per generation | Not in game loop |

All functions meet performance budget requirements (60 FPS = 16.67ms frame budget).

# Research: Arrow Puzzle Game Technical Decisions

**Date**: 2026-01-20
**Feature**: 001-arrow-puzzle
**Purpose**: Resolve technical unknowns from implementation planning phase

## Testing Framework Selection

### Decision
**Jasmine** for automated testing + **Manual playtesting** for UX/balance validation

### Rationale
1. **Zero external dependencies** - Aligns with Constitution Principle III (Progressive Enhancement)
2. **No build tools required** - Can run directly in browser or Node.js
3. **Lightweight** - Minimal setup, BDD syntax for readability
4. **Hybrid approach** - Automated tests for deterministic logic (60%), manual playtesting for subjective experience (40%)

### Alternatives Considered

| Framework | Pros | Cons | Why Not Selected |
|-----------|------|------|------------------|
| Node.js built-in test runner | Absolutely no dependencies, native to Node 18+ | Limited browser testing support | Good option but Jasmine has better browser integration |
| Vitest | Modern, fast, good canvas mocking | Requires build tooling (Vite) | Violates "minimal dependencies" principle |
| Mocha + Chai | Flexible, widely used | Requires separate assertion library | More setup than Jasmine |
| Pure manual testing | No code overhead | Cannot catch regressions automatically | Insufficient for procedural generation validation |

### Implementation Plan

**Automated Testing Coverage:**
- **Game Logic** (High Priority)
  - Collision detection: `isPathBlocked(arrow, grid)`
  - Arrow movement rules: `canMoveArrow(arrow, direction)`
  - HP tracking: `decreaseHP()`, `isGameOver()`
  - Win/loss conditions: `checkVictory(gameState)`
  - Grid coordinate mapping: `clickToGridCoords(x, y)`

- **Procedural Generation** (Critical)
  - Puzzle generation produces valid grids
  - Difficulty parameters produce expected complexity
  - Solvability validation runs before presenting puzzle

- **Integration Tests**
  - Full gameplay: click arrow → move → HP change → win/loss
  - Generate puzzle → validate solvability → solve within HP limit

**Manual Playtesting Coverage:**
- Player experience (subjective fun factor)
- Difficulty balance across 6 levels
- Visual feedback clarity (hover, animations, messages)
- Click target sizing and responsiveness
- Edge case discovery (rapid clicking, unexpected behaviors)

**Test-Second Workflow** (per Constitution):
1. Build feature first
2. Playtest manually to verify it works
3. Write automated tests to lock in confirmed behavior
4. Continue development with regression protection

---

## Canvas Testing Strategy

### Decision
**Logical unit testing** for game mechanics + **Command recording** for critical rendering paths

### Rationale
1. **Decouple game logic from rendering** - Test pure functions that calculate WHAT to draw, not HOW canvas draws it
2. **Fast execution** - Logical tests run in milliseconds without browser overhead
3. **Command recording (Canteen)** - When rendering behavior matters, record Canvas 2D API calls and verify correct drawing commands
4. **Avoid pixel comparison** - Visual regression testing is heavyweight and unnecessary for this scope

### Example Approach

**Logical Testing (Primary):**
```javascript
// Test the calculation, not the drawing
describe('Arrow position calculation', () => {
  it('maps grid coords to canvas pixels', () => {
    const arrow = { x: 2, y: 3, direction: 'up' };
    const coords = calculateArrowPosition(arrow, 50); // 50px cell size
    expect(coords).toEqual({ x: 100, y: 150 });
  });
});
```

**Command Recording (Secondary):**
```javascript
// For critical rendering: verify correct Canvas API calls
const commands = canteen.getCommands(ctx);
expect(commands).toContain({
  method: 'fillRect',
  args: [10, 10, 50, 50]
});
```

### Alternatives Considered
- **Visual regression testing (Cypress)**: Too heavyweight for this project scope
- **Pixel-level snapshots**: Brittle, breaks with minor rendering changes
- **jest-canvas-mock**: Requires Jest dependency, conflicts with zero-dependency goal

---

## Game Loop Testing Best Practices

### Decision
**Decouple update logic from rendering loop** + **Use fixed time steps in tests**

### Rationale
1. **Testability** - Pure `updateGameState(deltaTime)` function is synchronous and deterministic
2. **No timing dependencies** - Tests don't rely on `requestAnimationFrame` async behavior
3. **Performance validation** - Can measure frame time: `expect(frameTime).toBeLessThan(16.67)`
4. **Reproducible results** - Same input (deltaTime) always produces same output (gameState)

### Implementation Pattern

**Production code:**
```javascript
// Pure logic - testable
function updateGameState(deltaTime) {
  updateArrowPositions(deltaTime);
  checkCollisions();
  updateHP();
  return gameState;
}

// Rendering - uses gameState
function render(gameState, ctx) {
  drawGrid(ctx, gameState.grid);
  drawArrows(ctx, gameState.arrows);
  drawHP(ctx, gameState.hp);
}

// Game loop calls both
function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTime;
  const newState = updateGameState(deltaTime);
  render(newState, ctx);
  lastTime = timestamp;
  requestAnimationFrame(gameLoop);
}
```

**Test code:**
```javascript
describe('Game state updates', () => {
  it('processes one frame at 60 FPS', () => {
    const initialState = createTestGameState();
    const newState = updateGameState(16.67); // One frame
    expect(newState.frameCount).toBe(1);
  });

  it('maintains performance budget', () => {
    const start = performance.now();
    updateGameState(16.67);
    const frameTime = performance.now() - start;
    expect(frameTime).toBeLessThan(16.67); // 60 FPS budget
  });
});
```

### Key Principles
- Always use `timestamp` parameter from `requestAnimationFrame` (not `Date.now()`)
- Test `updateGameState` separately from `render`
- Use fixed time steps (16.67ms) in tests for predictability
- Mock `requestAnimationFrame` for integration tests if needed

---

## Procedural Generation Solvability Validation

### Decision
**Backtracking solver** with seed-based deterministic generation

### Rationale
1. **Guarantee solvability** - FR-011 requires puzzles solvable within 3 HP limit
2. **Reproducible testing** - Same seed always generates same puzzle
3. **Automated validation** - Solver runs during generation (production code, not just tests)
4. **Player trust** - No unsolvable puzzles prevents frustration

### Algorithm

**Generation flow:**
```
1. Generate random puzzle based on difficulty config (seed-based)
2. Run backtracking solver to find solution
3. If solution exists within 3 moves, accept puzzle
4. If no solution or too many moves required, regenerate (new seed)
5. Return validated puzzle
```

**Solver approach:**
- BFS (Breadth-First Search) or A* for shortest solution path
- State representation: grid + arrows + HP
- Pruning: abandon branches exceeding 3 HP loss
- Output: solution path or null (unsolvable)

### Implementation Notes

**Seed-controlled randomness:**
```javascript
function generatePuzzle(difficulty, seed) {
  const rng = createSeededRNG(seed);
  const config = DIFFICULTY_CONFIGS[difficulty];

  let puzzle, solution;
  let attempts = 0;
  const MAX_ATTEMPTS = 100;

  do {
    puzzle = createRandomPuzzle(config, rng);
    solution = solvePuzzle(puzzle);
    attempts++;
  } while (!solution && attempts < MAX_ATTEMPTS);

  if (!solution) {
    console.error('Failed to generate solvable puzzle');
    return generatePuzzle(difficulty, seed + 1); // Try different seed
  }

  return puzzle;
}
```

**Testing strategy:**
```javascript
describe('Puzzle generation', () => {
  it('generates solvable puzzle with fixed seed', () => {
    const puzzle = generatePuzzle('hard', 12345);
    const solution = solvePuzzle(puzzle);
    expect(solution).toBeDefined();
    expect(solution.moves.length).toBeLessThanOrEqual(3);
  });

  it('generates same puzzle with same seed', () => {
    const puzzle1 = generatePuzzle('easy', 67890);
    const puzzle2 = generatePuzzle('easy', 67890);
    expect(puzzle1).toEqual(puzzle2);
  });
});
```

### Performance Consideration
- Generation + validation should complete in <100ms
- If taking longer, reduce MAX_ATTEMPTS or simplify difficulty configs
- Consider pre-generating puzzle bank for harder difficulties

---

## Difficulty Configuration Parameters

### Decision
Progressive scaling of grid size, arrow count, and tangling density

### Rationale
Based on spec requirements and game design best practices for difficulty curves:
- **Noob**: Small grid, few arrows, obvious solutions
- **Easy**: Slightly larger, more arrows, simple blocking
- **Hard**: Medium grid, many arrows, complex dependencies
- **Super Hard**: Large grid, dense tangling, narrow solution paths
- **Nightmare**: Maximum complexity, requires planning
- **WHAT THE F?**: Edge of solvability, expert-only

### Configuration Table

| Difficulty | Grid Size | Arrow Count | Tangling Factor | Solution Depth |
|------------|-----------|-------------|-----------------|----------------|
| Noob | 4x4 | 3-5 | Low (0.2) | 1-2 moves |
| Easy | 5x5 | 5-8 | Low (0.3) | 2-3 moves |
| Hard | 6x6 | 8-12 | Medium (0.5) | 2-3 moves |
| Super Hard | 7x7 | 12-15 | High (0.7) | 3 moves |
| Nightmare | 8x8 | 15-18 | High (0.8) | 3 moves (tight) |
| WHAT THE F? | 8x8 | 18-20 | Very High (0.9) | Exactly 3 moves |

**Tangling Factor**: Probability that generated arrows intentionally block each other
**Solution Depth**: Maximum HP loss to solve (always ≤3)

### Implementation
```javascript
const DIFFICULTY_CONFIGS = {
  'Noob': { gridSize: 4, arrowCount: [3, 5], tanglingFactor: 0.2, maxMoves: 2 },
  'Easy': { gridSize: 5, arrowCount: [5, 8], tanglingFactor: 0.3, maxMoves: 3 },
  'Hard': { gridSize: 6, arrowCount: [8, 12], tanglingFactor: 0.5, maxMoves: 3 },
  'Super Hard': { gridSize: 7, arrowCount: [12, 15], tanglingFactor: 0.7, maxMoves: 3 },
  'Nightmare': { gridSize: 8, arrowCount: [15, 18], tanglingFactor: 0.8, maxMoves: 3 },
  'WHAT THE F?': { gridSize: 8, arrowCount: [18, 20], tanglingFactor: 0.9, maxMoves: 3 }
};
```

### Playtesting Validation
After implementation, playtest each difficulty with 5-10 players to verify:
- Noob feels approachable for new players
- Difficulty curve feels progressive
- "WHAT THE F?" is challenging but not frustrating
- Adjust parameters based on feedback

---

## Performance Profiling Strategy

### Decision
**Browser DevTools Performance Profiler** + **In-code frame time tracking**

### Rationale
1. **Zero-dependency** - Built into all modern browsers
2. **Real rendering context** - Measures actual Canvas performance, not mocked behavior
3. **Visual timeline** - See exactly where frame time is spent
4. **Regression detection** - Track frame time over commits

### Implementation

**Frame time tracking (production code):**
```javascript
let frameStats = {
  times: [],
  max: 0,
  avg: 0
};

function gameLoop(timestamp) {
  const startFrame = performance.now();

  // Game logic
  const deltaTime = timestamp - lastTime;
  updateGameState(deltaTime);
  render(gameState, ctx);

  const frameTime = performance.now() - startFrame;

  // Track stats (disabled in production)
  if (DEBUG_MODE) {
    frameStats.times.push(frameTime);
    frameStats.max = Math.max(frameStats.max, frameTime);
    if (frameStats.times.length > 60) {
      frameStats.avg = frameStats.times.reduce((a, b) => a + b) / 60;
      if (frameStats.max > 16.67) {
        console.warn(`Frame budget exceeded: ${frameStats.max.toFixed(2)}ms`);
      }
      frameStats.times = [];
    }
  }

  lastTime = timestamp;
  requestAnimationFrame(gameLoop);
}
```

**Automated performance test:**
```javascript
describe('Performance requirements', () => {
  it('maintains 60 FPS budget on max complexity puzzle', () => {
    const maxComplexityPuzzle = generatePuzzle('WHAT THE F?', 12345);
    gameState = initializeGame(maxComplexityPuzzle);

    const frameTimes = [];
    for (let i = 0; i < 60; i++) {
      const start = performance.now();
      updateGameState(16.67);
      frameTimes.push(performance.now() - start);
    }

    const maxFrameTime = Math.max(...frameTimes);
    expect(maxFrameTime).toBeLessThan(16.67); // 60 FPS
  });
});
```

**Manual profiling workflow:**
1. Open game in browser
2. Open DevTools → Performance tab
3. Start recording
4. Play through hardest difficulty puzzle
5. Stop recording
6. Analyze:
   - Are any frames > 16.67ms?
   - Where is time spent? (rendering, logic, garbage collection?)
   - Optimize hot paths

### Performance Gates
- **Commit gate**: Run performance test suite before every commit
- **Release gate**: Manual profiling session on each difficulty level
- **CI gate** (future): Automated performance regression testing

---

## Summary of Resolved Technical Context

### Updated Technical Context

**Language/Version**: JavaScript ES2020+ (native browser support)
**Primary Dependencies**: None (vanilla JavaScript per Constitution Principle III)
**Storage**: N/A (client-side state only, no persistence required for MVP)
**Testing**: Jasmine (zero-dependency testing framework) + manual playtesting
**Target Platform**: Modern browsers (Chrome, Firefox, Safari, Edge last 2 versions, iOS 14+, Chrome Android 90+)
**Project Type**: Single project (browser-based game)
**Performance Goals**: 60 FPS (16.67ms frame budget) per Constitution Principle IV
**Constraints**: <50MB memory, <2s initial load on 3G, <1000 canvas draw calls/frame
**Scale/Scope**: Single-player local game, 6 difficulty levels, grid sizes 4x4 to 8x8, 3-20 arrows per puzzle

### Key Architectural Decisions
1. **Decoupled update/render** - Enables testability and performance monitoring
2. **Seed-based generation** - Deterministic puzzles for testing and debugging
3. **Solvability validation** - Backtracking solver ensures no frustrating unsolvable puzzles
4. **Logical testing** - Test game mechanics directly, not canvas rendering
5. **Hybrid QA approach** - Automated tests for logic, manual playtesting for experience

### Next Phase
Proceed to Phase 1: Design & Contracts
- Create data-model.md (entities: Arrow, Grid, GameState, etc.)
- Define API contracts (if applicable - likely N/A for single-player client-only game)
- Generate quickstart.md (setup and run instructions)
- Update agent context with technology decisions

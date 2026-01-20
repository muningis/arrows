# Module Interfaces: Arrow Puzzle Game

**Feature**: 001-arrow-puzzle
**Date**: 2026-01-20
**Purpose**: Define public interfaces between game modules (no backend API - client-only game)

## Overview

This is a client-only browser game with no backend API. This document defines the internal JavaScript module interfaces for clean separation of concerns and testability.

---

## Engine Modules

### game-loop.js

**Purpose**: Manages the main game loop using `requestAnimationFrame`

**Exports:**

```javascript
/**
 * Starts the game loop
 * @returns {void}
 */
function startGameLoop();

/**
 * Stops the game loop
 * @returns {void}
 */
function stopGameLoop();

/**
 * Returns current frame statistics
 * @returns {{ fps: number, avgFrameTime: number, maxFrameTime: number }}
 */
function getFrameStats();
```

**Usage:**
```javascript
import { startGameLoop, stopGameLoop } from './engine/game-loop.js';

// Start rendering when game begins
startGameLoop();

// Stop when returning to menu
stopGameLoop();
```

---

### renderer.js

**Purpose**: All Canvas 2D drawing operations

**Exports:**

```javascript
/**
 * Draws the grid background
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Grid} grid - Grid data model
 * @returns {void}
 */
function drawGrid(ctx, grid);

/**
 * Draws a single arrow
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Arrow} arrow - Arrow to draw
 * @param {number} cellSize - Pixel size of grid cells
 * @param {boolean} isHovered - True if mouse is over this arrow
 * @returns {void}
 */
function drawArrow(ctx, arrow, cellSize, isHovered = false);

/**
 * Draws all arrows on the grid
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Arrow[]} arrows - Array of arrows to draw
 * @param {number} cellSize - Pixel size of grid cells
 * @param {string|null} hoveredArrowId - ID of hovered arrow (or null)
 * @returns {void}
 */
function drawArrows(ctx, arrows, cellSize, hoveredArrowId);

/**
 * Draws the HP display
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} hp - Current HP (0-3)
 * @param {number} maxHP - Maximum HP (always 3)
 * @returns {void}
 */
function drawHP(ctx, hp, maxHP);

/**
 * Draws win/loss overlay message
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {string} status - 'won' or 'lost'
 * @returns {void}
 */
function drawGameOverlay(ctx, status);

/**
 * Clears entire canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @returns {void}
 */
function clearCanvas(ctx);
```

**Dependencies:** None (pure drawing functions)

---

### input.js

**Purpose**: Click event handling and coordinate mapping

**Exports:**

```javascript
/**
 * Converts canvas pixel coordinates to grid cell coordinates
 * @param {number} canvasX - X pixel coordinate on canvas
 * @param {number} canvasY - Y pixel coordinate on canvas
 * @param {number} cellSize - Pixel size of grid cells
 * @returns {{ gridX: number, gridY: number }}
 */
function canvasToGrid(canvasX, canvasY, cellSize);

/**
 * Finds arrow at given grid coordinates
 * @param {number} gridX - Grid column
 * @param {number} gridY - Grid row
 * @param {Arrow[]} arrows - Array of arrows to search
 * @returns {Arrow|null} Found arrow or null
 */
function getArrowAtPosition(gridX, gridY, arrows);

/**
 * Initializes click event listeners on canvas
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @param {Function} onClickCallback - Called with (arrow, gridX, gridY)
 * @returns {void}
 */
function initializeClickHandler(canvas, onClickCallback);
```

**Usage:**
```javascript
import { initializeClickHandler, canvasToGrid } from './engine/input.js';

initializeClickHandler(canvas, (arrow, gridX, gridY) => {
  if (arrow) {
    handleArrowClick(arrow);
  }
});
```

---

## Game Logic Modules

### arrow.js

**Purpose**: Arrow entity and movement logic

**Exports:**

```javascript
/**
 * Creates a new arrow
 * @param {number} x - Grid column
 * @param {number} y - Grid row
 * @param {string} direction - 'up', 'down', 'left', 'right'
 * @returns {Arrow}
 */
function createArrow(x, y, direction);

/**
 * Checks if arrow can move (path is clear)
 * @param {Arrow} arrow - Arrow to check
 * @param {Arrow[]} allArrows - All arrows on grid
 * @param {number} gridSize - Grid dimensions
 * @returns {boolean} True if path is clear
 */
function canArrowMove(arrow, allArrows, gridSize);

/**
 * Calculates path from arrow to grid edge
 * @param {Arrow} arrow - Starting arrow
 * @param {number} gridSize - Grid dimensions
 * @returns {{ x: number, y: number }[]} Array of cells in path
 */
function calculatePath(arrow, gridSize);

/**
 * Marks arrow as removed (exited grid)
 * @param {Arrow} arrow - Arrow to remove
 * @returns {Arrow} Updated arrow (immutable pattern)
 */
function removeArrow(arrow);
```

**Usage:**
```javascript
import { createArrow, canArrowMove, removeArrow } from './game/arrow.js';

const arrow = createArrow(2, 3, 'right');
if (canArrowMove(arrow, gameState.grid.arrows, gameState.grid.size)) {
  const updatedArrow = removeArrow(arrow);
}
```

---

### grid.js

**Purpose**: Grid structure and cell management

**Exports:**

```javascript
/**
 * Creates a new grid
 * @param {number} size - Grid dimensions (4-8)
 * @param {number} canvasWidth - Canvas width in pixels
 * @returns {Grid}
 */
function createGrid(size, canvasWidth);

/**
 * Checks if coordinates are within grid bounds
 * @param {number} x - Grid column
 * @param {number} y - Grid row
 * @param {number} gridSize - Grid dimensions
 * @returns {boolean}
 */
function isInBounds(x, y, gridSize);

/**
 * Gets all empty cells (no arrows)
 * @param {Grid} grid - Grid to check
 * @returns {{ x: number, y: number }[]} Array of empty cell coordinates
 */
function getEmptyCells(grid);
```

---

### game-state.js

**Purpose**: Game state management and updates

**Exports:**

```javascript
/**
 * Creates initial game state
 * @returns {GameState}
 */
function createInitialGameState();

/**
 * Starts a new puzzle with selected difficulty
 * @param {string} difficulty - Difficulty name (e.g., 'Noob', 'Hard')
 * @param {number} seed - Random seed for generation
 * @returns {GameState}
 */
function startNewGame(difficulty, seed);

/**
 * Handles player clicking an arrow
 * @param {GameState} state - Current game state
 * @param {Arrow} arrow - Clicked arrow
 * @returns {GameState} Updated state (immutable)
 */
function handleArrowClick(state, arrow);

/**
 * Decreases player HP by 1
 * @param {GameState} state - Current game state
 * @returns {GameState} Updated state
 */
function decreaseHP(state);

/**
 * Checks if game is won (all arrows removed)
 * @param {GameState} state - Current game state
 * @returns {boolean}
 */
function isVictory(state);

/**
 * Checks if game is lost (HP = 0)
 * @param {GameState} state - Current game state
 * @returns {boolean}
 */
function isGameOver(state);

/**
 * Resets puzzle to initial state
 * @param {GameState} state - Current game state
 * @returns {GameState} Reset state with same puzzle
 */
function resetPuzzle(state);

/**
 * Returns to main menu
 * @returns {GameState} Menu state
 */
function returnToMenu();
```

**Usage:**
```javascript
import { startNewGame, handleArrowClick, isVictory } from './game/game-state.js';

let gameState = startNewGame('Hard', Date.now());

// On arrow click
gameState = handleArrowClick(gameState, clickedArrow);

if (isVictory(gameState)) {
  console.log('You won!');
}
```

---

### collision.js

**Purpose**: Block detection and path checking

**Exports:**

```javascript
/**
 * Checks if arrow's path is blocked by another arrow
 * @param {Arrow} arrow - Arrow to check
 * @param {Arrow[]} allArrows - All arrows on grid
 * @param {number} gridSize - Grid dimensions
 * @returns {boolean} True if blocked
 */
function isPathBlocked(arrow, allArrows, gridSize);

/**
 * Finds all arrows blocking a given arrow
 * @param {Arrow} arrow - Arrow to check
 * @param {Arrow[]} allArrows - All arrows on grid
 * @param {number} gridSize - Grid dimensions
 * @returns {Arrow[]} Array of blocking arrows
 */
function getBlockingArrows(arrow, allArrows, gridSize);
```

---

### difficulty.js

**Purpose**: Difficulty configuration constants

**Exports:**

```javascript
/**
 * All difficulty configurations
 * @type {Object.<string, DifficultyConfig>}
 */
const DIFFICULTY_CONFIGS = {
  'Noob': { gridSize: 4, arrowCountMin: 3, ... },
  'Easy': { ... },
  // ... all 6 difficulties
};

/**
 * Gets config for difficulty name
 * @param {string} name - Difficulty name
 * @returns {DifficultyConfig}
 */
function getDifficultyConfig(name);

/**
 * Gets all difficulty names in order
 * @returns {string[]} Array of difficulty names
 */
function getAllDifficulties();
```

---

## Generator Modules

### puzzle-gen.js

**Purpose**: Procedural puzzle generation

**Exports:**

```javascript
/**
 * Generates a new puzzle for given difficulty
 * @param {string} difficulty - Difficulty name
 * @param {number} seed - Random seed
 * @returns {Grid} Generated puzzle grid
 */
function generatePuzzle(difficulty, seed);

/**
 * Creates seeded random number generator
 * @param {number} seed - Initial seed
 * @returns {{ random: () => number, randomInt: (min, max) => number }}
 */
function createSeededRNG(seed);
```

**Usage:**
```javascript
import { generatePuzzle } from './generator/puzzle-gen.js';

const puzzle = generatePuzzle('Nightmare', 12345);
// Always generates same puzzle for seed 12345
```

---

### solver.js

**Purpose**: Solvability validation using backtracking

**Exports:**

```javascript
/**
 * Solves puzzle to verify solvability
 * @param {Grid} grid - Puzzle to solve
 * @returns {PuzzleSolution|null} Solution or null if unsolvable
 */
function solvePuzzle(grid);

/**
 * Validates puzzle is solvable within HP limit
 * @param {Grid} grid - Puzzle to validate
 * @param {number} maxHP - HP limit (default: 3)
 * @returns {boolean} True if solvable within limit
 */
function isPuzzleSolvable(grid, maxHP = 3);
```

**Usage:**
```javascript
import { isPuzzleSolvable } from './generator/solver.js';

const puzzle = generatePuzzle('Hard', seed);
if (!isPuzzleSolvable(puzzle, 3)) {
  // Regenerate with different seed
  puzzle = generatePuzzle('Hard', seed + 1);
}
```

---

## UI Modules

### menu.js

**Purpose**: Difficulty selection screen

**Exports:**

```javascript
/**
 * Renders difficulty selection menu
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @returns {void}
 */
function renderMenu(ctx);

/**
 * Handles click on menu (detects difficulty button)
 * @param {number} canvasX - Click X coordinate
 * @param {number} canvasY - Click Y coordinate
 * @returns {string|null} Selected difficulty or null
 */
function handleMenuClick(canvasX, canvasY);
```

---

### hud.js

**Purpose**: In-game UI overlays (HP, messages, buttons)

**Exports:**

```javascript
/**
 * Renders in-game HUD (HP counter, reset button)
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {GameState} state - Current game state
 * @returns {void}
 */
function renderHUD(ctx, state);

/**
 * Renders victory message overlay
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @returns {void}
 */
function renderVictory(ctx);

/**
 * Renders game over message overlay
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @returns {void}
 */
function renderGameOver(ctx);

/**
 * Detects click on HUD buttons (reset, menu)
 * @param {number} canvasX - Click X coordinate
 * @param {number} canvasY - Click Y coordinate
 * @returns {'reset'|'menu'|null} Button clicked or null
 */
function handleHUDClick(canvasX, canvasY);
```

---

## Utility Modules

### utils.js

**Purpose**: Math helpers and utilities

**Exports:**

```javascript
/**
 * Clamps value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum
 * @param {number} max - Maximum
 * @returns {number}
 */
function clamp(value, min, max);

/**
 * Generates unique ID
 * @returns {string} UUID
 */
function generateId();

/**
 * Maps grid coordinates to canvas pixel coordinates
 * @param {number} gridX - Grid column
 * @param {number} gridY - Grid row
 * @param {number} cellSize - Cell size in pixels
 * @returns {{ canvasX: number, canvasY: number }}
 */
function gridToCanvas(gridX, gridY, cellSize);
```

---

## Module Dependency Graph

```
index.html
    ↓ loads
┌────────────────┐
│  game-loop.js  │
└───────┬────────┘
        ├─→ renderer.js → (drawing only, no deps)
        ├─→ input.js → arrow.js
        └─→ game-state.js
               ├─→ arrow.js
               ├─→ grid.js
               ├─→ collision.js
               ├─→ difficulty.js
               └─→ puzzle-gen.js → solver.js

menu.js → difficulty.js
hud.js → (rendering only)
utils.js → (standalone helpers)
```

**Key Design Principles:**
- **No circular dependencies**: Modules form a directed acyclic graph (DAG)
- **Pure functions preferred**: Most functions return new objects (immutability)
- **Single responsibility**: Each module has one clear purpose
- **Testable**: All modules export testable pure functions

---

## Testing Interfaces

All module functions are synchronous and testable in isolation:

```javascript
// Example: Testing collision.js
import { isPathBlocked } from './game/collision.js';

describe('Collision detection', () => {
  it('detects blocking arrow in path', () => {
    const arrow = { x: 1, y: 1, direction: 'up' };
    const blocker = { x: 1, y: 0, direction: 'right' };
    const result = isPathBlocked(arrow, [blocker], 4);
    expect(result).toBe(true);
  });
});
```

---

## Future API Considerations (Out of Scope)

If multiplayer or leaderboards are added later:

- **REST API endpoints** for score submission
- **WebSocket** for real-time multiplayer
- **OAuth** for player authentication

Current MVP: **No backend, no API, pure client-side**

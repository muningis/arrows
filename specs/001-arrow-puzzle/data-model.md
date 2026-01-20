# Data Model: Arrow Puzzle Game

**Feature**: 001-arrow-puzzle
**Date**: 2026-01-20
**Purpose**: Define core entities, their properties, relationships, and state transitions

## Overview

The Arrow Puzzle Game operates entirely in client-side memory with no backend persistence. All entities represent in-memory JavaScript objects that manage game state during a single play session.

---

## Core Entities

### 1. Arrow

**Description**: A directional object on the grid that can be moved in its pointing direction when clicked.

**Properties:**

| Property | Type | Constraints | Description |
|----------|------|-------------|-------------|
| `id` | string | unique, UUID | Unique identifier for this arrow |
| `x` | number | integer, 0 to gridSize-1 | Grid column position |
| `y` | number | integer, 0 to gridSize-1 | Grid row position |
| `direction` | enum | 'up', 'down', 'left', 'right' | Pointing direction |
| `isRemoved` | boolean | default: false | True if arrow has exited grid |

**Relationships:**
- Belongs to one `Grid`
- Referenced by `GameState.arrows` array
- May block other arrows in same row/column

**State Transitions:**
```
Created (on grid, isRemoved=false)
  ↓ [player clicks + path is clear]
Moved (exits grid, isRemoved=true)
  ↓ [removed from game]
Gone (no longer in GameState.arrows array)
```

**Validation Rules:**
- `x` and `y` must be within grid bounds (0 ≤ x,y < gridSize)
- `direction` must be one of four cardinal directions
- Cannot have two arrows at exact same (x, y) position
- Once `isRemoved=true`, arrow cannot be interacted with

**Example:**
```javascript
{
  id: 'arrow-1a2b3c',
  x: 2,
  y: 3,
  direction: 'right',
  isRemoved: false
}
```

---

### 2. Grid

**Description**: The playing field containing arrows, defined by dimensions.

**Properties:**

| Property | Type | Constraints | Description |
|----------|------|-------------|-------------|
| `size` | number | integer, 4-8 | Grid dimensions (size × size cells) |
| `cellSize` | number | positive number | Canvas pixel size of each cell |
| `arrows` | Arrow[] | 0 to 20 arrows | Array of arrows currently on grid |

**Relationships:**
- Contains many `Arrow` entities
- Owned by one `GameState`

**Derived Properties** (calculated, not stored):
- `totalCells`: `size * size` (e.g., 4x4 = 16 cells)
- `occupiedCells`: Count of cells with arrows
- `emptyCells`: `totalCells - occupiedCells`

**Validation Rules:**
- `size` must be between 4 and 8 (per difficulty configs)
- `cellSize` calculated as `canvasWidth / size` (e.g., 400px canvas ÷ 4 = 100px cells)
- No two arrows can occupy same cell

**Example:**
```javascript
{
  size: 6,
  cellSize: 66.67, // 400px canvas ÷ 6
  arrows: [
    { id: 'arrow-1', x: 0, y: 2, direction: 'right', isRemoved: false },
    { id: 'arrow-2', x: 3, y: 1, direction: 'down', isRemoved: false }
    // ... more arrows
  ]
}
```

---

### 3. GameState

**Description**: Represents the current game session including player progress, win/loss status, and puzzle configuration.

**Properties:**

| Property | Type | Constraints | Description |
|----------|------|-------------|-------------|
| `hp` | number | integer, 0-3 | Current health points |
| `maxHP` | number | integer, always 3 | Maximum health points |
| `status` | enum | 'menu', 'playing', 'won', 'lost' | Current game phase |
| `grid` | Grid | required | Current puzzle grid |
| `difficulty` | string | one of 6 levels | Selected difficulty name |
| `moveHistory` | Move[] | array | Record of all player moves |
| `seed` | number | integer | Seed used to generate this puzzle |

**Relationships:**
- Has one `Grid`
- Contains move history
- References `DifficultyConfig`

**State Transitions:**
```
menu (no puzzle loaded)
  ↓ [player selects difficulty]
playing (puzzle active, hp > 0, arrows remain)
  ↓ [hp reaches 0] → lost
  ↓ [all arrows removed] → won
lost (hp=0, puzzle failed)
  ↓ [player clicks reset] → playing (same puzzle, hp=3)
  ↓ [player returns to menu] → menu
won (all arrows cleared, hp > 0)
  ↓ [player clicks reset] → playing (same puzzle)
  ↓ [player chooses new difficulty] → menu
```

**Validation Rules:**
- `hp` must be between 0 and `maxHP` (3)
- `status='playing'` requires `hp > 0` AND `grid.arrows.length > 0`
- `status='won'` requires `grid.arrows.length = 0` (all removed)
- `status='lost'` requires `hp = 0`
- `status='menu'` has no active grid/puzzle

**Example:**
```javascript
{
  hp: 2,
  maxHP: 3,
  status: 'playing',
  grid: { size: 5, cellSize: 80, arrows: [...] },
  difficulty: 'Hard',
  moveHistory: [
    { arrowId: 'arrow-1', success: true, hpBefore: 3, hpAfter: 3 },
    { arrowId: 'arrow-2', success: false, hpBefore: 3, hpAfter: 2 }
  ],
  seed: 67890
}
```

---

### 4. Move

**Description**: Records a single player action (arrow click) for history tracking and potential undo feature.

**Properties:**

| Property | Type | Constraints | Description |
|----------|------|-------------|-------------|
| `arrowId` | string | references Arrow.id | Which arrow was clicked |
| `success` | boolean | - | True if arrow moved off grid |
| `hpBefore` | number | 0-3 | HP before this move |
| `hpAfter` | number | 0-3 | HP after this move |
| `timestamp` | number | Date.now() | When move occurred |

**Relationships:**
- Belongs to `GameState.moveHistory` array
- References one `Arrow` by ID

**Validation Rules:**
- `hpAfter` ≤ `hpBefore` (HP never increases)
- `success=true` implies `hpAfter = hpBefore` (no HP loss)
- `success=false` implies `hpAfter = hpBefore - 1` (1 HP lost)

**Example:**
```javascript
{
  arrowId: 'arrow-3',
  success: false,
  hpBefore: 2,
  hpAfter: 1,
  timestamp: 1705756800000
}
```

---

### 5. DifficultyConfig

**Description**: Configuration preset defining puzzle generation parameters for each difficulty level.

**Properties:**

| Property | Type | Constraints | Description |
|----------|------|-------------|-------------|
| `name` | string | one of 6 levels | Display name (e.g., "Noob") |
| `gridSize` | number | integer, 4-8 | Grid dimensions |
| `arrowCountMin` | number | integer | Minimum arrows to generate |
| `arrowCountMax` | number | integer | Maximum arrows to generate |
| `tanglingFactor` | number | float, 0.0-1.0 | Probability of intentional blocking |
| `maxMoves` | number | integer, 1-3 | Maximum HP loss for solution |

**Relationships:**
- Referenced by `GameState.difficulty`
- Used by puzzle generator

**All Difficulty Configurations:**

```javascript
{
  'Noob': {
    name: 'Noob',
    gridSize: 4,
    arrowCountMin: 3,
    arrowCountMax: 5,
    tanglingFactor: 0.2,
    maxMoves: 2
  },
  'Easy': {
    name: 'Easy',
    gridSize: 5,
    arrowCountMin: 5,
    arrowCountMax: 8,
    tanglingFactor: 0.3,
    maxMoves: 3
  },
  'Hard': {
    name: 'Hard',
    gridSize: 6,
    arrowCountMin: 8,
    arrowCountMax: 12,
    tanglingFactor: 0.5,
    maxMoves: 3
  },
  'Super Hard': {
    name: 'Super Hard',
    gridSize: 7,
    arrowCountMin: 12,
    arrowCountMax: 15,
    tanglingFactor: 0.7,
    maxMoves: 3
  },
  'Nightmare': {
    name: 'Nightmare',
    gridSize: 8,
    arrowCountMin: 15,
    arrowCountMax: 18,
    tanglingFactor: 0.8,
    maxMoves: 3
  },
  'WHAT THE F?': {
    name: 'WHAT THE F?',
    gridSize: 8,
    arrowCountMin: 18,
    arrowCountMax: 20,
    tanglingFactor: 0.9,
    maxMoves: 3
  }
}
```

**Validation Rules:**
- `arrowCountMax` ≥ `arrowCountMin`
- `maxMoves` ≤ 3 (player has 3 HP)
- `tanglingFactor` between 0.0 (no blocking) and 1.0 (maximum blocking)

---

## Supporting Entities

### 6. ClickEvent

**Description**: Processed mouse click mapped to game coordinates.

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| `canvasX` | number | Raw X coordinate on canvas (pixels) |
| `canvasY` | number | Raw Y coordinate on canvas (pixels) |
| `gridX` | number | Mapped grid column (0 to size-1) |
| `gridY` | number | Mapped grid row (0 to size-1) |
| `clickedArrow` | Arrow | null | Arrow at this position, or null if empty |

**Usage:**
Converts raw canvas pixel coordinates to logical grid positions for arrow interaction.

**Example:**
```javascript
{
  canvasX: 215,
  canvasY: 178,
  gridX: 2,  // Math.floor(215 / cellSize)
  gridY: 1,  // Math.floor(178 / cellSize)
  clickedArrow: { id: 'arrow-5', x: 2, y: 1, ... }
}
```

---

### 7. PuzzleSolution

**Description**: Output from solvability validation algorithm.

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| `isSolvable` | boolean | True if puzzle has valid solution |
| `moves` | string[] | Array of arrow IDs in solution order |
| `hpCost` | number | Total HP lost in optimal solution |

**Usage:**
Generated during puzzle creation to ensure puzzle is solvable within 3 HP limit.

**Example:**
```javascript
{
  isSolvable: true,
  moves: ['arrow-3', 'arrow-1', 'arrow-5'],
  hpCost: 2  // Solution requires 2 blocked moves
}
```

---

## Entity Relationships Diagram

```
┌─────────────────┐
│  DifficultyConfig│
│  (6 presets)    │
└────────┬────────┘
         │ references
         ▼
┌─────────────────┐       ┌──────────────┐
│   GameState     │───────│    Grid      │
│  - hp           │ owns  │  - size      │
│  - status       │       │  - cellSize  │
│  - difficulty   │       └──────┬───────┘
│  - moveHistory  │              │ contains
└────────┬────────┘              ▼
         │ contains        ┌──────────────┐
         │                 │    Arrow     │
         ▼                 │  - x, y      │
    ┌────────┐             │  - direction │
    │  Move  │─references─▶│  - isRemoved │
    └────────┘             └──────────────┘
```

**Key Relationships:**
- `GameState` owns one `Grid`
- `Grid` contains multiple `Arrow` entities
- `GameState` records multiple `Move` events
- `Move` references `Arrow` by ID
- `DifficultyConfig` is referenced by `GameState.difficulty`

---

## State Management

### Global Game State
Single source of truth maintained in memory:

```javascript
let currentGameState = {
  hp: 3,
  maxHP: 3,
  status: 'menu',  // No puzzle loaded initially
  grid: null,
  difficulty: null,
  moveHistory: [],
  seed: null
};
```

### State Mutation Rules
1. **Immutability preferred**: Create new objects for state updates where possible
2. **Single update function**: `updateGameState(action)` handles all state changes
3. **No global mutations outside game loop**: Prevent race conditions
4. **Validation on every update**: Ensure state remains consistent

### State Persistence
- **Current scope**: No persistence (state resets on page reload)
- **Future enhancement**: Use `localStorage` to save/load puzzles
- **Serialization**: GameState is JSON-serializable (no circular references)

---

## Validation & Invariants

### Global Invariants (must always be true):

1. **HP bounds**: `0 ≤ hp ≤ maxHP (3)`
2. **Arrow uniqueness**: No two arrows at same (x, y)
3. **Grid bounds**: All arrow positions within `0 ≤ x,y < gridSize`
4. **Status consistency**:
   - `status='playing'` → `hp > 0 AND arrows.length > 0`
   - `status='won'` → `arrows.length = 0`
   - `status='lost'` → `hp = 0`
5. **Move history accuracy**: `hpAfter = hpBefore - (success ? 0 : 1)`

### Collision Detection Rules

**An arrow is blocked if:**
- Another arrow exists in its path between current position and grid edge
- Path = all cells in arrow's direction from (x, y) to grid boundary

**Example:**
```
Grid (4x4):
  [·][·][→][·]
  [·][↑][·][·]
  [·][·][·][·]
  [·][·][·][·]

Arrow at (2,0) pointing right: NOT blocked (clear path to edge)
Arrow at (1,1) pointing up: BLOCKED by arrow at (1,0)
```

**Blocking check algorithm:**
```javascript
function isPathBlocked(arrow, grid) {
  const path = calculatePath(arrow.x, arrow.y, arrow.direction, grid.size);
  return path.some(cell => grid.arrows.find(a => a.x === cell.x && a.y === cell.y && !a.isRemoved));
}
```

---

## Performance Considerations

### Memory Footprint Estimates

| Entity | Size per Instance | Max Instances | Total Memory |
|--------|-------------------|---------------|--------------|
| Arrow | ~100 bytes | 20 | ~2 KB |
| Grid | ~200 bytes | 1 | ~200 bytes |
| GameState | ~500 bytes | 1 | ~500 bytes |
| Move | ~50 bytes | 100 (max history) | ~5 KB |
| **Total** | | | **~8 KB** |

**Conclusion**: Well under 50MB memory budget (Constitution Principle IV)

### Draw Call Estimates

| Entity | Draws per Frame | Max Count | Total Draws |
|--------|-----------------|-----------|-------------|
| Grid lines | size × 2 | 8 × 2 = 16 | 16 |
| Arrows | 3 (shape + shadow + direction) | 20 | 60 |
| HP display | 5 (background + text) | 1 | 5 |
| UI overlays | 10 (buttons, messages) | 1 | 10 |
| **Total** | | | **~91 draws/frame** |

**Conclusion**: Well under 1000 draw calls/frame budget

---

## Future Enhancements (Out of Scope for MVP)

- **Undo mechanism**: Use `moveHistory` to restore previous states
- **Puzzle persistence**: Save `seed` and `difficulty` to localStorage
- **Leaderboards**: Track completion time and moves for each difficulty
- **Animation state**: Add `isAnimating` flag to arrows for smooth transitions
- **Sound effects**: Add `soundEnabled` boolean to GameState
- **Hints system**: Use solver to suggest next move

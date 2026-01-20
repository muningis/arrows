# Data Model: Arrow Visual Enhancements

**Feature**: Arrow Visual Enhancements
**Date**: 2026-01-20
**Purpose**: Define entity structures and relationships for animation state and visual rendering

---

## Entity Definitions

### Arrow (Extended)

**Description**: Extends existing Arrow entity with transient animation state for smooth movement rendering.

**Core Properties** (Existing, Immutable):
- `id`: String - Unique identifier (e.g., "arrow-1")
- `x`: Number - Grid column position (0-indexed)
- `y`: Number - Grid row position (0-indexed)
- `direction`: Enum['up', 'down', 'left', 'right'] - Pointing direction
- `isRemoved`: Boolean - True when arrow has exited grid

**New Properties** (Transient, Mutable):
- `animationState`: AnimationState | null - Active animation data (null when static)

**Validation Rules**:
- Core properties remain immutable (managed by game-state.js)
- `animationState` only modified by renderer during active animations
- `animationState` is null when `isAnimating` is false or animation completes

**Relationships**:
- Owned by: Grid entity (grid.arrows array)
- References: None (self-contained)

**State Transitions**:
```
[Static] → (player clicks valid move) → [Animating] → (animation completes) → [Removed]
[Static] → (player clicks blocked move) → [Static + HP loss]
```

---

### AnimationState (New)

**Description**: Transient rendering state for smooth arrow movement interpolation.

**Properties**:
- `isAnimating`: Boolean - True during active animation
- `startTime`: Number - Animation start timestamp (DOMHighResTimeStamp from performance.now())
- `duration`: Number - Total animation duration in milliseconds (300-400ms)
- `startX`: Number - Grid X position at animation start
- `startY`: Number - Grid Y position at animation start
- `endX`: Number - Target X position (typically off-grid: -1 or gridSize)
- `endY`: Number - Target Y position (typically off-grid: -1 or gridSize)
- `type`: Enum['exit', 'blocked'] - Animation type (exit for successful move, blocked for feedback)

**Validation Rules**:
- `startTime` must be valid DOMHighResTimeStamp (non-negative number)
- `duration` must be 200-500ms (enforced by SC-002 requirement)
- `startX, startY` must match arrow's current grid position at animation init
- `endX, endY` calculated based on direction:
  - 'right': endX = gridSize (off right edge)
  - 'left': endX = -1 (off left edge)
  - 'down': endY = gridSize (off bottom edge)
  - 'up': endY = -1 (off top edge)
- `type` = 'exit' for successful moves, 'blocked' for HP loss animations

**Lifecycle**:
1. Created when player clicks movable arrow (or blocked arrow)
2. Updated every frame during animation (progress calculation)
3. Destroyed when animation completes (progress >= 1.0)

**Relationships**:
- Owned by: Arrow entity (arrow.animationState)
- Used by: Renderer (engine/renderer.js)

---

### ArrowLineVisual (Conceptual, Not a Data Entity)

**Description**: Visual representation details for line-based arrow rendering. Not stored as data, but defines rendering parameters.

**Computed Properties** (from Arrow and Grid):
- `bodyStartX, bodyStartY`: Canvas coordinates of line start (arrow grid position)
- `bodyEndX, bodyEndY`: Canvas coordinates of line end (extends in direction)
- `arrowheadPoints`: Array<{x, y}> - Triangle vertices for arrowhead
- `bodyLength`: Number - Line length in pixels (cellSize * 0.7)
- `bodyWidth`: Number - Line stroke width in pixels (3-4px)
- `arrowheadSize`: Number - Arrowhead triangle size in pixels (8-10px)
- `color`: String - Arrow color hex code ('#3498db' default, '#e74c3c' on hover)

**Rendering Algorithm**:
1. Calculate canvas coordinates from grid position: `gridToCanvas(arrow.x, arrow.y, cellSize)`
2. If animating: interpolate position using `easeOutQuad(progress)` and `animationState`
3. Apply canvas transform (translate to position, rotate by direction)
4. Draw line body using Path2D: `ctx.stroke(ARROW_BODY_PATH)`
5. Draw arrowhead using Path2D: `ctx.fill(ARROW_HEAD_PATH)`

**Path2D Caching**:
- `ARROW_BODY_PATH`: Defined once at module level, reused for all arrows
- `ARROW_HEAD_PATH`: Defined once at module level, reused for all arrows
- Transforms (rotation) applied per-arrow, not cached

---

### MutualBlockValidator (Algorithmic, Not a Data Entity)

**Description**: Validation logic for detecting unsolvable mutual blocking cycles during puzzle generation.

**Input**:
- `arrows`: Array<Arrow> - All arrows in generated puzzle
- `gridSize`: Number - Grid dimensions

**Output**:
- Boolean - True if cycle detected (puzzle should be regenerated)

**Algorithm Data Structures**:
- `blockingGraph`: Map<arrowId, Array<arrowId>> - Directed graph: A → [B, C] means A blocks B and C
- `visited`: Set<arrowId> - Arrows already processed in DFS
- `recStack`: Set<arrowId> - Current recursion path (for cycle detection)

**Validation Rules**:
- Arrow A blocks Arrow B if A is in B's movement path
- Cycle exists if DFS finds back edge (arrow already in recursion stack)
- Puzzle is invalid if ANY cycle exists (even if some arrows are solvable)

**Performance**:
- Time: O(V + E) where V = arrows (max 20), E = blocking edges (max ~40) = ~60 operations
- Space: O(V) for visited and recStack sets = ~1KB
- Runs once per generation attempt, not per-frame

---

## Entity Relationship Diagram

```
Grid
 └── arrows: Array<Arrow>
      ├── id, x, y, direction, isRemoved (immutable game state)
      └── animationState: AnimationState? (mutable transient state)
           ├── isAnimating, startTime, duration
           ├── startX, startY, endX, endY
           └── type: 'exit' | 'blocked'

Renderer (uses Arrow + AnimationState)
 ├── ArrowLineVisual (computed on-the-fly)
 │    ├── bodyStartX/Y, bodyEndX/Y
 │    ├── arrowheadPoints
 │    └── color, dimensions
 └── Path2D Cache (module-level)
      ├── ARROW_BODY_PATH
      └── ARROW_HEAD_PATH

Generator (uses MutualBlockValidator)
 └── MutualBlockValidator (pure function)
      ├── Input: arrows, gridSize
      ├── Graph: Map<arrowId, Array<arrowId>>
      └── Output: Boolean (has cycle?)
```

---

## State Transition Diagrams

### Arrow Animation Lifecycle

```
┌─────────────┐
│ Static      │ (arrow.animationState = null)
│ Arrow       │
└──────┬──────┘
       │
       │ Player clicks arrow
       │ canArrowMove() = true
       ↓
┌─────────────┐
│ Animation   │ (arrow.animationState.isAnimating = true)
│ Initialized │ (startTime, duration, start/endX/Y set)
└──────┬──────┘
       │
       │ Render loop (60 FPS)
       │ Calculate progress = (now - startTime) / duration
       │ Interpolate position with easeOutQuad(progress)
       ↓
┌─────────────┐
│ Animating   │ (0 < progress < 1.0)
│ Frame-by-   │ (arrow drawn at interpolated position)
│ Frame       │
└──────┬──────┘
       │
       │ progress >= 1.0
       │ Animation complete
       ↓
┌─────────────┐
│ Animation   │ (arrow.animationState.isAnimating = false)
│ Complete    │ (arrow.isRemoved = true)
└──────┬──────┘
       │
       │ Next frame
       ↓
┌─────────────┐
│ Removed     │ (arrow no longer rendered)
│             │ (filtered out of arrows array)
└─────────────┘
```

### Blocked Arrow Feedback

```
┌─────────────┐
│ Static      │
│ Arrow       │
└──────┬──────┘
       │
       │ Player clicks arrow
       │ canArrowMove() = false
       ↓
┌─────────────┐
│ Blocked     │ (HP decreases)
│ Feedback    │ (animationState.type = 'blocked')
│ Animation   │ (brief shake/flash effect)
└──────┬──────┘
       │
       │ 200ms duration
       ↓
┌─────────────┐
│ Static      │ (returns to static state)
│ Arrow       │ (animationState = null)
└─────────────┘
```

---

## Validation Summary

### Data Integrity Checks

**Arrow Core State**:
- ✅ Immutable properties never modified by renderer
- ✅ Only game-state.js creates/removes arrows
- ✅ Grid bounds: `0 <= x,y < gridSize`

**Animation State**:
- ✅ Only exists during active animations (`isAnimating = true`)
- ✅ Duration within spec bounds (200-500ms, target 300-400ms)
- ✅ Timestamps are valid DOMHighResTimeStamp values
- ✅ End positions calculated correctly based on direction

**Mutual Blocking Validation**:
- ✅ Runs during generation, not runtime (no gameplay performance impact)
- ✅ Detects all cycles (DFS guarantees completeness)
- ✅ Prevents unsolvable puzzles (SC-004: <1% failure rate)

---

## Performance Characteristics

| Entity | Memory | Creation Cost | Update Cost | Lifetime |
|--------|--------|---------------|-------------|----------|
| Arrow (core) | ~50 bytes | ~0.01ms | N/A (immutable) | Until removed |
| AnimationState | ~80 bytes | ~0.01ms | ~0.001ms/frame | 300-400ms |
| ArrowLineVisual | 0 (computed) | ~0.05ms/draw | ~0.05ms/draw | Per-frame |
| MutualBlockValidator | ~1KB temp | ~0.1ms | N/A (one-time) | Generation only |

**Total Memory Impact**: ~100 bytes × 20 arrows = ~2KB for animation state (negligible)

---

## Module Dependencies

```
Arrow Entity
 ├── Defined in: game/arrow.js
 ├── Used by: game-state.js, renderer.js, collision.js
 └── Extended by: renderer.js (adds animationState)

AnimationState
 ├── Defined in: engine/renderer.js (transient, not exported)
 ├── Used by: engine/game-loop.js (animation lifecycle)
 └── Lifetime: Renderer-owned

ArrowLineVisual
 ├── Computed in: engine/renderer.js
 ├── Dependencies: lib/utils.js (gridToCanvas, easeOutQuad)
 └── Cached: Path2D objects (module-level)

MutualBlockValidator
 ├── Implemented in: generator/solver.js
 ├── Used by: generator/puzzle-gen.js
 └── Dependencies: game/collision.js (path calculation)
```

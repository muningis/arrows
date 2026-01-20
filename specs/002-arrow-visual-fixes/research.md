# Technical Research: Arrow Visual Enhancements

**Date**: 2026-01-20
**Context**: Vanilla JavaScript, Canvas 2D, 60 FPS target, functional architecture
**Current Implementation**: Circle-based arrow rendering with instant removal, no animations

---

## 1. Animation Interpolation Strategy

### Decision: Time-Based Ease-Out Quadratic

**Chosen Approach**: Ease-out quadratic easing with time-based interpolation using requestAnimationFrame timestamps.

**Rationale**:
- Ease-out provides "launching" feel (fast start, slow end) perfect for arrows exiting the grid
- Time-based ensures frame-rate independence (consistent duration regardless of device)
- Quadratic is simple (no complex math) and performs well (<0.01ms per calculation)
- Aligns with existing frame time tracking in game-loop.js

**Implementation Pattern**:
```javascript
function easeOutQuad(t) {
  return t * (2 - t); // t ∈ [0,1]
}

// In render loop
const elapsed = timestamp - startTime;
const progress = Math.min(elapsed / duration, 1.0);
const easedProgress = easeOutQuad(progress);
const currentPos = startPos + (endPos - startPos) * easedProgress;
```

**Animation Duration**: 300-400ms (visible but not sluggish, meets SC-002 requirement)

**Alternatives Considered**:
- Linear interpolation: Too mechanical, rejected for poor game feel
- Spring physics: Too complex for simple exit animation
- Ease-in-out: Too slow at start, delays player feedback

---

## 2. Animation State Management

### Decision: Transient Mutable State Separate from Core Game State

**Chosen Approach**: Store animation data as mutable properties on arrow objects, separate from immutable game state.

**Rationale**:
- Animations are ephemeral rendering concerns, not game logic
- Mutability acceptable for transient state (avoids 60 objects/second GC pressure)
- Decouples rendering from game state (single responsibility principle)
- Memory co-location improves cache performance

**State Structure**:
```javascript
// Core game state (immutable)
const gameState = {
  hp: 3,
  grid: { arrows: [...] }
};

// Transient animation state (mutable, renderer-owned)
const arrow = {
  id: 'arrow-1',
  x: 2, y: 3,
  direction: 'right',
  isRemoved: false,
  // Transient animation properties
  animationState: {
    isAnimating: false,
    startTime: 0,
    duration: 300,
    startX: 0, startY: 0,
    endX: 0, endY: 0
  }
};
```

**Click Handling During Animation**:
- Option A (Recommended): Disable clicks while animating (simplest)
- Option B: Queue clicks for sequential processing (more responsive)

**Performance**: Map with 20 entries = ~1KB overhead, O(1) lookups

---

## 3. Canvas Line Rendering Optimization

### Decision: Path2D with Canvas Transforms

**Chosen Approach**: Use cached Path2D objects for arrow shapes, apply rotation transforms for directionality.

**Rationale**:
- Path2D caching reduces repetitive path construction (draw once, reuse for all arrows)
- Canvas transforms (rotate, translate) handle orientation cleanly
- Browser-optimized matrix multiplication (often GPU-accelerated)
- Reduces draw calls from ~7 per arrow to ~2 per arrow (70% reduction)

**Current vs Optimized**:
```javascript
// CURRENT (renderer.js lines 50-102)
// 7 calls per arrow: arc, lineTo×4, stroke, fill
ctx.arc(x, y, radius, 0, Math.PI * 2);
ctx.lineTo(...); // Repeated for each direction

// OPTIMIZED
const SHAPES = {
  circle: new Path2D(), // Defined once
  arrowhead: new Path2D()
};

ctx.save();
ctx.translate(x, y);
ctx.rotate(angle); // Single transform
ctx.fill(SHAPES.circle); // 1 call
ctx.stroke(SHAPES.arrowhead); // 1 call
ctx.restore();
```

**Performance Impact**:
- Current: ~140 draw calls/frame (7 × 20 arrows)
- Optimized: ~40 draw calls/frame (2 × 20 arrows)
- Savings: 100 draw calls/frame (budget: 960/1000 remaining)

**Line-Based Arrow Visual Design**:
- Body: Line from grid center extending in direction
- Arrowhead: Filled triangle at line end
- Length: 70-80% of cell size
- Width: 3-4px stroke for visibility

---

## 4. Mutual Blocking Detection Algorithm

### Decision: Depth-First Search (DFS) with Cycle Detection

**Chosen Approach**: DFS-based cycle detection on the directed blocking graph (arrow A blocks arrow B edges).

**Rationale**:
- DFS finds cycles immediately (early termination)
- O(V + E) complexity: ~60 operations for 20 arrows (0.1ms)
- Memory efficient: O(n) stack vs BFS O(n) queue
- Simpler implementation than alternatives (Tarjan's SCC, Union-Find)

**Algorithm**:
```javascript
function hasMutualBlockingCycle(arrows, gridSize) {
  // Build graph: arrow -> arrows it blocks
  const graph = buildBlockingGraph(arrows);

  const visited = new Set();
  const recStack = new Set(); // Current DFS path

  function dfs(arrowId) {
    visited.add(arrowId);
    recStack.add(arrowId);

    for (const neighbor of graph.get(arrowId)) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true; // Cycle in subtree
      } else if (recStack.has(neighbor)) {
        return true; // Back edge = cycle
      }
    }

    recStack.delete(arrowId);
    return false;
  }

  // Check all components
  for (const arrow of arrows) {
    if (!visited.has(arrow.id) && dfs(arrow.id)) {
      return true;
    }
  }
  return false;
}
```

**Integration Point**: Call during puzzle generation validation in puzzle-gen.js, before expensive BFS solver.

**Example Mutual Block**:
```
Grid: Arrow(1,0)→ blocks Arrow(2,1)↓
      Arrow(2,1)↓ blocks Arrow(3,2)←
      Arrow(3,2)← blocks Arrow(0,3)↑
      Arrow(0,3)↑ blocks Arrow(1,0)→
= CYCLE (unsolvable)
```

**Performance Benefit**: Rejecting cyclic puzzles early saves 10-50ms per rejected puzzle (avoids expensive BFS solver).

---

## Modified Files Summary

| File | Modification | Complexity |
|------|--------------|------------|
| `public/src/engine/renderer.js` | Replace circle rendering with line-based arrows using Path2D | Medium |
| `public/src/engine/game-loop.js` | Add animation state tracking, pass timestamp to renderer | Low |
| `public/src/game/game-state.js` | Add animation trigger logic (delay removal until animation completes) | Medium |
| `public/src/generator/puzzle-gen.js` | Add mutual blocking validation before solver call | Low |
| `public/src/generator/solver.js` | New function: `hasMutualBlockingCycle()` | Medium |
| `public/src/lib/utils.js` | New easing functions: `easeOutQuad()`, `lerp()` | Low |

**Total Estimated Effort**: 11-15 hours implementation + testing

---

## Performance Budget Validation

| Metric | Current | With Changes | Budget | Status |
|--------|---------|--------------|--------|--------|
| Draw calls/frame | ~140 | ~40 | <1000 | ✅ 96% headroom |
| Memory (animation) | ~8KB | ~9KB | <50MB | ✅ 49.991 MB free |
| Frame time | ~12ms | ~12.5ms | <16.67ms | ✅ 4ms headroom |
| Initial load | ~1.5s | ~1.5s | <2s | ✅ No change |

All optimizations remain well within Constitution Principle IV constraints.

---

## Testing Strategy

1. **Visual Verification** (Manual)
   - Load puzzle at each difficulty level
   - Verify line-based arrows render correctly in all 4 directions
   - Check hover highlights work with new rendering

2. **Animation Smoothness** (Manual)
   - Click movable arrow, observe smooth exit animation
   - Verify 300-400ms duration feels responsive
   - Check blocked arrow feedback animation triggers

3. **Mutual Blocking Validation** (Automated)
   - Generate 1000 puzzles per difficulty level
   - Assert: `hasMutualBlockingCycle()` returns false for all
   - Measure: <1% generation retry rate

4. **Performance Regression** (Browser DevTools)
   - Record frame times during 60-second gameplay session
   - Assert: p95 frame time <16.67ms
   - Compare before/after optimization metrics

---

## References

- [Time-Based Animation with requestAnimationFrame](https://dr-nick-nagel.github.io/blog/raf-time.html)
- [Easing Functions Cheat Sheet](https://easings.net/)
- [Optimising HTML5 Canvas Rendering](https://blog.ag-grid.com/optimising-html5-canvas-rendering-best-practices-and-techniques/)
- [Drawing Arrowheads on Canvas](http://www.dbp-consulting.com/tutorials/canvas/CanvasArrow.html)
- [Detect Cycle in Directed Graph](https://www.geeksforgeeks.org/dsa/detect-cycle-in-a-graph/)
- [Path2D API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Path2D)

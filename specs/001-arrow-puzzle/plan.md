# Implementation Plan: Arrow Puzzle Game

**Branch**: `001-arrow-puzzle` | **Date**: 2026-01-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-arrow-puzzle/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Browser-based puzzle game where players click arrows on a grid to move them in their pointing direction. Arrows exit when unblocked, otherwise HP decreases (3 total). Features six difficulty levels with procedurally generated, solvable puzzles. Technical approach uses vanilla JavaScript with HTML5 Canvas for rendering, requestAnimationFrame game loop, and click event handling for interaction.

## Technical Context

**Language/Version**: JavaScript ES2020+ (native browser support)
**Primary Dependencies**: None (vanilla JavaScript per Constitution Principle III)
**Storage**: N/A (client-side state only, no persistence required for MVP)
**Testing**: Jasmine (zero-dependency testing framework) + manual playtesting *(resolved via research)*
**Target Platform**: Modern browsers (Chrome, Firefox, Safari, Edge last 2 versions, iOS 14+, Chrome Android 90+)
**Project Type**: Single project (browser-based game)
**Performance Goals**: 60 FPS (16.67ms frame budget) per Constitution Principle IV
**Constraints**: <50MB memory, <2s initial load on 3G, <1000 canvas draw calls/frame
**Scale/Scope**: Single-player local game, 6 difficulty levels, grid sizes 4x4 to 8x8, 3-20 arrows per puzzle

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### ✅ Principle I: Canvas-First Rendering
- **Status**: PASS
- **Compliance**: All game elements (arrows, grid, HP counter) will render via Canvas 2D API
- **Implementation**: Single canvas element, requestAnimationFrame loop, no DOM manipulation of game objects

### ✅ Principle II: Click-Only Interaction
- **Status**: PASS
- **Compliance**: All gameplay interactions use click events on canvas element
- **Implementation**: Click coordinates map to grid cells, arrow hit detection, reset/difficulty buttons

### ✅ Principle III: Progressive Enhancement
- **Status**: PASS
- **Compliance**: Vanilla JavaScript, no external frameworks or libraries
- **Implementation**: ES2020+ native features, no npm dependencies, single HTML file with inline/external JS

### ✅ Principle IV: Performance Budget (NON-NEGOTIABLE)
- **Status**: PASS
- **Compliance**: Design targets 60 FPS with minimal draw calls
- **Implementation**:
  - Max 20 arrows + grid + UI = ~30 draw calls/frame (well under 1000 limit)
  - Procedural generation runs once per puzzle (not in game loop)
  - Animation handled by requestAnimationFrame
  - Memory: Arrow objects + grid state < 1MB (well under 50MB limit)

### Technical Constraints Compliance
- ✅ **Browser Targets**: Targeting specified browsers (Chrome, Firefox, Safari, Edge last 2, iOS 14+, Android 90+)
- ✅ **Canvas**: Single 2D canvas, logical grid coordinates map to canvas pixels
- ✅ **Assets**: No external assets for MVP (arrows drawn programmatically as shapes)
- ✅ **Structure**: Single-project layout (src/, tests/)

### Code Review Gates
- All rendering on canvas (no DOM game objects)
- Click handlers include bounds checking
- Frame time profiling before commit
- No global state mutations outside game loop

**GATE RESULT**: ✅ ALL CHECKS PASS - Proceed to Phase 0

## Project Structure

### Documentation (this feature)

```text
specs/001-arrow-puzzle/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── engine/
│   ├── game-loop.js      # requestAnimationFrame loop, frame timing
│   ├── renderer.js       # Canvas 2D drawing operations
│   └── input.js          # Click event handling, coordinate mapping
├── game/
│   ├── arrow.js          # Arrow entity (position, direction, state)
│   ├── grid.js           # Grid structure, cell mapping
│   ├── game-state.js     # Player HP, win/loss conditions, move history
│   ├── collision.js      # Block detection, path checking
│   └── difficulty.js     # Difficulty configs (grid size, arrow count)
├── generator/
│   ├── puzzle-gen.js     # Procedural puzzle generation
│   └── solver.js         # Solvability validation (backtracking solver)
├── ui/
│   ├── menu.js           # Difficulty selection screen
│   └── hud.js            # HP display, win/loss messages
└── lib/
    └── utils.js          # Math helpers (grid coord mapping, random seed)

tests/
├── integration/
│   ├── game-flow.test.js      # Full puzzle playthrough scenarios
│   └── puzzle-gen.test.js     # Generation + solvability validation
└── unit/
    ├── collision.test.js       # Block detection logic
    ├── arrow.test.js           # Arrow movement rules
    └── solver.test.js          # Solver algorithm correctness

index.html                # Entry point (canvas, script tags)
styles.css                # Minimal styling for canvas container (optional)
```

**Structure Decision**: Single-project structure selected per Constitution requirements. Browser-based game with no backend, single HTML entry point loading modular JS files. Tests organized by integration (full scenarios) vs unit (isolated logic). No build step required for MVP (can add bundler later if needed).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. All constitution principles satisfied.

---

## Phase 0: Research ✅

**Status**: Complete

**Artifacts Generated:**
- [research.md](./research.md) - Technical decision documentation

**Key Decisions Resolved:**
1. **Testing Framework**: Jasmine (zero dependencies) + manual playtesting hybrid approach
2. **Canvas Testing**: Logical unit tests for game mechanics, command recording for critical rendering
3. **Game Loop Testing**: Decouple update/render, use fixed time steps (16.67ms) in tests
4. **Procedural Generation**: Seed-based deterministic generation with backtracking solver validation
5. **Difficulty Scaling**: Progressive grid size (4x4 to 8x8), arrow count (3-20), tangling factor (0.2-0.9)
6. **Performance Monitoring**: Browser DevTools + in-code frame time tracking

**Technical Context Updates:**
- Testing approach clarified: Jasmine for automation, manual playtesting for UX/balance

---

## Phase 1: Design & Contracts ✅

**Status**: Complete

**Artifacts Generated:**
- [data-model.md](./data-model.md) - Entity definitions, relationships, state transitions
- [contracts/module-interfaces.md](./contracts/module-interfaces.md) - Internal JavaScript module API contracts
- [quickstart.md](./quickstart.md) - Developer setup and run instructions
- `CLAUDE.md` - Updated agent context with technology stack

**Core Entities Defined:**
1. **Arrow**: Directional grid object (x, y, direction, isRemoved)
2. **Grid**: Playing field (size, cellSize, arrows array)
3. **GameState**: Session state (hp, status, grid, difficulty, moveHistory)
4. **Move**: Player action record (arrowId, success, HP changes)
5. **DifficultyConfig**: Puzzle generation parameters (6 presets)

**Module Architecture:**
- **Engine**: game-loop, renderer, input handling
- **Game Logic**: arrow, grid, game-state, collision, difficulty
- **Generator**: puzzle-gen, solver (solvability validation)
- **UI**: menu, HUD overlays
- **Lib**: utilities (math helpers, coordinate mapping)

**Key Design Patterns:**
- **Immutable state updates**: Functions return new state objects
- **Decoupled update/render**: Testable game logic separate from Canvas drawing
- **Seed-based generation**: Deterministic puzzles for debugging and testing
- **DAG module dependencies**: No circular imports, clean separation of concerns

---

## Phase 2: Constitution Re-Check ✅

**Status**: All checks pass (re-validated post-design)

### ✅ Principle I: Canvas-First Rendering
- **Status**: PASS
- **Design Compliance**:
  - `renderer.js` handles all Canvas 2D API calls
  - `drawGrid()`, `drawArrows()`, `drawHP()` functions encapsulate rendering
  - No DOM manipulation of game objects (arrows, grid cells)
  - UI overlays (menu, messages) rendered on canvas

### ✅ Principle II: Click-Only Interaction
- **Status**: PASS
- **Design Compliance**:
  - `input.js` module handles click events exclusively
  - `canvasToGrid()` maps click coordinates to grid cells
  - `getArrowAtPosition()` detects arrow clicks
  - No hover states required (optional visual enhancement only)

### ✅ Principle III: Progressive Enhancement
- **Status**: PASS
- **Design Compliance**:
  - Zero external dependencies (Jasmine is dev-only, not runtime)
  - ES6 modules (`import`/`export`) - native browser feature
  - No npm packages, no build step required
  - Game state is JSON-serializable (future localStorage enhancement possible)

### ✅ Principle IV: Performance Budget (NON-NEGOTIABLE)
- **Status**: PASS
- **Design Compliance**:
  - **Memory**: Estimated ~8KB total (Arrow: 2KB, Grid: 200B, GameState: 500B, Moves: 5KB) - well under 50MB
  - **Draw calls**: Estimated ~91 per frame (grid: 16, arrows: 60, HUD: 15) - well under 1000 limit
  - **Frame time**: Decoupled update/render enables performance profiling
  - **Load time**: No external assets, single HTML file + inline JS < 100KB

### Technical Constraints Compliance
- ✅ **Browser Targets**: Design targets specified browsers (no non-standard APIs used)
- ✅ **Canvas**: Single 2D context, logical grid-to-pixel coordinate mapping
- ✅ **Assets**: Arrows drawn programmatically (shapes, not images) for MVP
- ✅ **Structure**: Single-project layout confirmed in `src/` organization

### Code Review Gates
- ✅ Module interfaces enforce canvas-only rendering (no DOM game object leakage)
- ✅ Click handlers include bounds checking (`isInBounds()` function in grid.js)
- ✅ Frame time tracking built into game-loop.js (performance monitoring)
- ✅ State management follows immutable patterns (no global mutations outside loop)

**FINAL GATE RESULT**: ✅ ALL CHECKS PASS - Ready for implementation (Phase 3)

---

## Next Steps

**Command**: `/speckit.tasks`
**Purpose**: Generate implementation task list (tasks.md)

**Tasks will be organized by:**
1. **Setup Phase**: Project structure, HTML/CSS scaffolding
2. **Foundational Phase**: Core modules (arrow, grid, game-state)
3. **User Story 1 (P1)**: Core puzzle gameplay (MVP)
4. **User Story 2 (P2)**: Difficulty selection
5. **User Story 3 (P3)**: Puzzle reset
6. **User Story 4 (P4)**: Visual feedback and polish

**Implementation starts after** `/speckit.tasks` generates the task breakdown.

---

description: "Task list for Arrow Puzzle Game implementation"
---

# Tasks: Arrow Puzzle Game

**Input**: Design documents from `/specs/001-arrow-puzzle/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL for this project per Constitution ("tests recommended but not mandatory"). Tasks below do NOT include test tasks unless explicitly requested.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- Paths shown below follow single-project structure from plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project directory structure (src/, src/engine/, src/game/, src/generator/, src/ui/, src/lib/)
- [x] T002 Create index.html with canvas element and ES6 module script tags
- [x] T003 [P] Create styles.css with minimal canvas container styling (optional)
- [x] T004 [P] Create README.md with quickstart instructions from specs/001-arrow-puzzle/quickstart.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 [P] Create src/lib/utils.js with helper functions (generateId, clamp, gridToCanvas)
- [x] T006 [P] Create src/game/difficulty.js with DIFFICULTY_CONFIGS constant (6 difficulty presets)
- [x] T007 Create src/game/arrow.js with Arrow entity functions (createArrow, canArrowMove, calculatePath, removeArrow)
- [x] T008 Create src/game/grid.js with Grid structure functions (createGrid, isInBounds, getEmptyCells)
- [x] T009 Create src/game/collision.js with block detection (isPathBlocked, getBlockingArrows)
- [x] T010 Create src/game/game-state.js with state management (createInitialGameState, updateGameState, handleArrowClick, decreaseHP, isVictory, isGameOver)
- [x] T011 Create src/generator/solver.js with solvability validation (solvePuzzle, isPuzzleSolvable using backtracking)
- [x] T012 Create src/generator/puzzle-gen.js with procedural generation (generatePuzzle, createSeededRNG) that validates solvability

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Core Puzzle Gameplay (Priority: P1) 🎯 MVP

**Goal**: Complete playable puzzle game - click arrows to move them, clear all without losing 3 HP

**Independent Test**: Load a single fixed puzzle with known solution, click arrows to move them, verify arrows disappear when unblocked and HP decreases when blocked

### Implementation for User Story 1

- [x] T013 [P] [US1] Create src/engine/renderer.js with basic Canvas drawing (clearCanvas, drawGrid, drawArrow, drawArrows, drawHP)
- [x] T014 [P] [US1] Create src/engine/input.js with click handling (canvasToGrid, getArrowAtPosition, initializeClickHandler)
- [x] T015 [US1] Create src/engine/game-loop.js with requestAnimationFrame loop (startGameLoop, stopGameLoop, getFrameStats)
- [x] T016 [US1] Integrate game-loop.js with game-state.js to handle arrow click → state update → HP change → win/loss detection
- [x] T017 [US1] Integrate renderer.js with game-loop.js to render current game state every frame
- [x] T018 [US1] Add win/loss overlay rendering in renderer.js (drawGameOverlay function)
- [x] T019 [US1] Update index.html to initialize game with a hardcoded test puzzle (3-5 arrows, 4x4 grid)
- [x] T020 [US1] Add HP display rendering that updates when HP changes
- [x] T021 [US1] Add console logging for debugging (arrow clicks, HP changes, win/loss conditions)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently - you have a complete playable puzzle game (MVP)

---

## Phase 4: User Story 2 - Difficulty Selection (Priority: P2)

**Goal**: Allow players to choose from 6 difficulty levels that generate puzzles of varying complexity

**Independent Test**: Select each difficulty level and verify puzzles vary in complexity (grid size, arrow count), all puzzles are solvable

### Implementation for User Story 2

- [x] T022 [P] [US2] Create src/ui/menu.js with difficulty selection menu (renderMenu, handleMenuClick)
- [x] T023 [US2] Update src/game/game-state.js to add startNewGame function that accepts difficulty and seed
- [x] T024 [US2] Integrate menu.js with game-loop.js to handle menu → difficulty selection → puzzle generation → gameplay
- [x] T025 [US2] Update index.html to show menu screen on load instead of hardcoded puzzle
- [x] T026 [US2] Add "Return to Menu" button functionality after win/loss
- [x] T027 [US2] Verify all 6 difficulty levels generate appropriate puzzles (Noob: 4x4/3-5 arrows, WHAT THE F?: 8x8/18-20 arrows)
- [x] T028 [US2] Add seed display for debugging (show seed number on screen during gameplay)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - players can choose difficulty and play puzzles of varying complexity

---

## Phase 5: User Story 3 - Puzzle Reset (Priority: P3)

**Goal**: Allow players to restart current puzzle without generating a new one

**Independent Test**: Start a puzzle, make several moves (including failed ones), click reset button, verify all state returns to initial conditions

### Implementation for User Story 3

- [x] T029 [US3] Update src/game/game-state.js to add resetPuzzle function that restores original puzzle state
- [x] T030 [US3] Create reset button rendering in src/ui/hud.js (renderHUD with reset button)
- [x] T031 [US3] Add click detection for reset button in src/ui/hud.js (handleHUDClick function)
- [x] T032 [US3] Integrate reset button with game-state.js to restore original arrows and HP when clicked
- [x] T033 [US3] Store original puzzle state on generation (deep copy) for reset functionality
- [x] T034 [US3] Verify reset works from all game states (mid-game, won, lost)

**Checkpoint**: All user stories (1, 2, 3) should now be independently functional - players can play, choose difficulty, and reset puzzles

---

## Phase 6: User Story 4 - Visual Feedback (Priority: P4)

**Goal**: Enhance player experience with visual feedback (hover highlights, animations, HP indicators)

**Independent Test**: Play through puzzles and observe that all visual states render correctly without affecting game logic

### Implementation for User Story 4

- [x] T035 [P] [US4] Add hover detection in src/engine/input.js (track mouse position, detect hovered arrow)
- [x] T036 [P] [US4] Update src/engine/renderer.js drawArrow to support hover highlight (isHovered parameter changes arrow color)
- [x] T037 [US4] Add arrow movement animation in src/engine/renderer.js (animate arrow traveling in direction before removal)
- [x] T038 [US4] Add HP counter visual indicator in src/engine/renderer.js (color change: green → orange → red based on HP)
- [x] T039 [US4] Add HP decrease animation (flash, shake, or pulse effect when HP decreases)
- [x] T040 [US4] Enhance win overlay in renderer.js with "Play Again" and "Change Difficulty" buttons
- [x] T041 [US4] Enhance loss overlay in renderer.js with "Retry" and "Return to Menu" buttons
- [x] T042 [US4] Add visual grid cell highlighting on hover (show which cell mouse is over)
- [x] T043 [US4] Integrate overlay buttons with click handlers (handleHUDClick or handleMenuClick)

**Checkpoint**: All user stories should now have full visual polish - game feels professional and responsive

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T044 [P] Add performance monitoring in src/engine/game-loop.js (frame time tracking, FPS counter, console warnings if >16.67ms)
- [x] T045 [P] Add error handling for puzzle generation failures (retry with different seed if generation times out)
- [x] T046 [P] Add canvas responsiveness (resize canvas to fit viewport, recalculate cellSize on window resize)
- [x] T047 [P] Verify Constitution compliance (canvas-only rendering, click-only input, 60 FPS, <50MB memory)
- [x] T048 [P] Add keyboard shortcut for reset (R key) as accessibility enhancement
- [x] T049 [P] Optimize rendering (only redraw if state changed, use dirty rectangles if needed)
- [x] T050 Code cleanup and refactoring (remove debug console.logs, add JSDoc comments)
- [x] T051 Manual playtesting session (play each difficulty 3 times, verify solvability, note any UX issues)
- [x] T052 Performance profiling (use browser DevTools, verify all frames <16.67ms on max complexity puzzle)
- [x] T053 Cross-browser testing (Chrome, Firefox, Safari, Edge - verify canvas rendering and click handling)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3 → P4)
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - No dependencies on US1, but integrates with game-loop
- **User Story 3 (P3)**: Depends on US1 and US2 (needs gameplay and menu to be functional)
- **User Story 4 (P4)**: Can enhance any existing story in parallel - No blocking dependencies

### Within Each User Story

- Foundational modules (arrow, grid, game-state) before engine modules (game-loop, renderer)
- Renderer before game-loop (game-loop calls renderer)
- Input handlers before integration (need click detection before wiring up actions)
- Core implementation before visual polish
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T003, T004)
- All Foundational tasks marked [P] can run in parallel (T005, T006)
- Within Phase 2: T007-T012 can proceed once T005-T006 complete (utils and difficulty are dependencies)
- Once Foundational phase completes, US1 and US2 can start in parallel (different modules)
- US4 tasks marked [P] (T035, T036, T038, T044-T049) can run in parallel
- All Polish tasks marked [P] can run in parallel

---

## Parallel Example: User Story 1

```bash
# After Foundational phase completes:

# Launch renderer and input in parallel (different files):
Task T013: "Create src/engine/renderer.js with basic Canvas drawing"
Task T014: "Create src/engine/input.js with click handling"

# Then game-loop (depends on both):
Task T015: "Create src/engine/game-loop.js with requestAnimationFrame loop"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Core Gameplay)
4. **STOP and VALIDATE**: Test User Story 1 independently with hardcoded puzzle
5. Manual playtest: Verify arrows move, HP decreases, win/loss works
6. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo (now with difficulty selection)
4. Add User Story 3 → Test independently → Deploy/Demo (now with reset)
5. Add User Story 4 → Test independently → Deploy/Demo (now with full polish)
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Core Gameplay)
   - Developer B: User Story 2 (Difficulty Selection)
   - Developer C: User Story 4 (Visual Feedback - can enhance US1/US2 as they complete)
3. Developer A then handles User Story 3 (depends on US1/US2 integration)
4. Stories complete and integrate independently

---

## Task Breakdown by User Story

### User Story 1 (P1 - MVP): Core Puzzle Gameplay
**Tasks**: T013-T021 (9 tasks)
**Files**: src/engine/renderer.js, src/engine/input.js, src/engine/game-loop.js, index.html
**Deliverable**: Playable puzzle game with single hardcoded puzzle

### User Story 2 (P2): Difficulty Selection
**Tasks**: T022-T028 (7 tasks)
**Files**: src/ui/menu.js, updated src/game/game-state.js, updated index.html
**Deliverable**: Menu screen with 6 difficulty levels generating varied puzzles

### User Story 3 (P3): Puzzle Reset
**Tasks**: T029-T034 (6 tasks)
**Files**: src/ui/hud.js, updated src/game/game-state.js
**Deliverable**: Reset button that restores puzzle to original state

### User Story 4 (P4): Visual Feedback
**Tasks**: T035-T043 (9 tasks)
**Files**: Updated src/engine/renderer.js, updated src/engine/input.js, updated src/ui/hud.js
**Deliverable**: Hover effects, animations, visual HP indicators, enhanced overlays

### Polish & Cross-Cutting
**Tasks**: T044-T053 (10 tasks)
**Files**: Multiple files (performance, testing, optimization)
**Deliverable**: Production-ready game meeting all Constitution requirements

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- No test tasks included (Constitution allows test-second approach, manual playtesting preferred)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence

---

## Validation Checklist

Before considering implementation complete:

**User Story 1 (MVP)**:
- [ ] Arrows move when clicked (if path clear)
- [ ] HP decreases when arrow blocked
- [ ] Game ends (lost) at HP=0
- [ ] Game ends (won) when all arrows cleared
- [ ] Hardcoded puzzle loads and is playable

**User Story 2**:
- [ ] Menu displays 6 difficulty options
- [ ] Each difficulty generates appropriate puzzle (correct grid size, arrow count)
- [ ] All generated puzzles are solvable (solver validation works)
- [ ] Can return to menu after win/loss

**User Story 3**:
- [ ] Reset button visible during gameplay
- [ ] Reset restores original puzzle state (arrows and HP)
- [ ] Reset works from all game states (mid-game, won, lost)

**User Story 4**:
- [ ] Arrows highlight on hover
- [ ] Arrow movement animates
- [ ] HP counter changes color based on value
- [ ] Win/loss overlays have clickable buttons
- [ ] All visual feedback enhances without breaking logic

**Constitution Compliance**:
- [ ] All rendering on Canvas (no DOM game objects)
- [ ] Click-only interaction (no keyboard required for core gameplay)
- [ ] Zero external dependencies (vanilla JavaScript)
- [ ] 60 FPS maintained (verify with performance profiler)
- [ ] <50MB memory usage
- [ ] <2 second load time

---

## Total Task Summary

- **Setup**: 4 tasks
- **Foundational**: 8 tasks (blocking)
- **User Story 1 (P1)**: 9 tasks
- **User Story 2 (P2)**: 7 tasks
- **User Story 3 (P3)**: 6 tasks
- **User Story 4 (P4)**: 9 tasks
- **Polish**: 10 tasks

**Total**: 53 tasks

**Parallel Opportunities**: 18 tasks marked [P] can run in parallel (34% of tasks)

**MVP Scope** (recommended first delivery):
- Phase 1: Setup (4 tasks)
- Phase 2: Foundational (8 tasks)
- Phase 3: User Story 1 (9 tasks)
- **MVP Total**: 21 tasks (40% of full project)

---

**Next Command**: `/speckit.implement` (begin implementation)

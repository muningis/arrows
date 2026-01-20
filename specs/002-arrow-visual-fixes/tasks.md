# Tasks: Arrow Visual Enhancements

**Input**: Design documents from `/specs/002-arrow-visual-fixes/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: This feature uses manual playtesting per the constitution's test-second approach. No automated test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `public/src/` for source files
- All paths relative to repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and verification of existing structure

- [x] T001 Verify project structure matches plan.md (public/src/ with engine/, game/, generator/, lib/, ui/ subdirectories)
- [x] T002 Verify existing game runs correctly (load puzzle, click arrow, verify removal)
- [x] T003 [P] Create feature branch `002-arrow-visual-fixes` from main

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core utilities that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 [P] Add easing function `easeOutQuad(t)` to public/src/lib/utils.js
- [x] T005 [P] Add interpolation function `lerp(start, end, t)` to public/src/lib/utils.js
- [x] T006 Verify easing functions work correctly (manual console test: easeOutQuad(0)===0, easeOutQuad(1)===1, easeOutQuad(0.5)~0.75)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Arrow Line Visualization (Priority: P1) 🎯 MVP

**Goal**: Replace circle-based arrow rendering with line-based arrows (body + arrowhead)

**Independent Test**: Load any puzzle across all 6 difficulty levels and verify all arrows render as lines with arrowheads pointing in correct directions. Hover over arrows to verify highlight works with new rendering.

### Implementation for User Story 1

- [x] T007 [US1] Add module-level constants for arrow shapes cache in public/src/engine/renderer.js (ARROW_SHAPES object, INITIALIZED flag)
- [x] T008 [US1] Create `initializeArrowShapes(cellSize)` function in public/src/engine/renderer.js
- [x] T009 [US1] Implement Path2D body shape (vertical line, 70% of cellSize) in `initializeArrowShapes()`
- [x] T010 [US1] Implement Path2D arrowhead shape (triangle, 10px base) in `initializeArrowShapes()`
- [x] T011 [US1] Replace `drawArrow()` circle rendering with line-based rendering in public/src/engine/renderer.js
- [x] T012 [US1] Add canvas transform logic (translate, rotate) to `drawArrow()` for directional rendering
- [x] T013 [US1] Update `drawArrow()` to use Path2D shapes with ctx.stroke() and ctx.fill()
- [x] T014 [US1] Preserve hover highlight behavior (red vs blue color) in new `drawArrow()`
- [x] T015 [US1] Call `initializeArrowShapes()` at game start in public/src/engine/game-loop.js
- [ ] T016 [US1] Manual test: Load "Noob" difficulty, verify line-based arrows render in all 4 directions
- [ ] T017 [US1] Manual test: Hover over arrows, verify red highlight appears with line rendering
- [ ] T018 [US1] Manual test: Load all 6 difficulty levels (Noob through WHAT THE F?), verify rendering scales correctly

**Checkpoint**: At this point, all arrows should render as lines with arrowheads. Game should be fully playable with new visuals (instant removal still occurs).

---

## Phase 4: User Story 2 - Smooth Arrow Movement Animation (Priority: P2)

**Goal**: Add smooth exit animations when arrows move off grid, with blocked arrow feedback

**Independent Test**: Click movable arrows and verify smooth 300-400ms animation toward grid edge. Click blocked arrow and verify brief feedback animation (<200ms). Verify clicking during animation is ignored.

**Dependencies**: ⚠️ Requires Phase 3 (US1) complete - animations depend on line-based rendering

### Implementation for User Story 2

- [x] T019 [US2] Add `startArrowAnimation()` function to public/src/engine/renderer.js
- [x] T020 [US2] Implement off-grid end position calculation in `startArrowAnimation()` (based on direction)
- [x] T021 [US2] Add `startBlockedAnimation()` function to public/src/engine/renderer.js (200ms duration, no movement)
- [x] T022 [US2] Add timestamp parameter to `drawArrow()` function signature in public/src/engine/renderer.js
- [x] T023 [US2] Implement animation interpolation logic in `drawArrow()` (check animationState.isAnimating)
- [x] T024 [US2] Calculate interpolated position using lerp() and easeOutQuad() in `drawArrow()`
- [x] T025 [US2] Add animation completion logic in `drawArrow()` (progress >= 1.0 sets isRemoved = true)
- [x] T026 [US2] Update `drawArrows()` to accept and pass timestamp parameter in public/src/engine/renderer.js
- [x] T027 [US2] Import animation functions in public/src/game/game-state.js
- [x] T028 [US2] Modify `handleArrowClick()` to call `startArrowAnimation()` for valid moves in public/src/game/game-state.js
- [x] T029 [US2] Modify `handleArrowClick()` to call `startBlockedAnimation()` for blocked moves in public/src/game/game-state.js
- [x] T030 [US2] Update `gameLoop()` to pass timestamp to `drawArrows()` in public/src/engine/game-loop.js
- [x] T031 [US2] Add animation cleanup logic to `gameLoop()` (filter removed arrows after animation) in public/src/engine/game-loop.js
- [x] T032 [US2] Add click-during-animation guard in click handler in public/src/engine/game-loop.js
- [ ] T033 [US2] Manual test: Click unblocked arrow, verify smooth animation over ~350ms
- [ ] T034 [US2] Manual test: Click blocked arrow, verify brief feedback animation
- [ ] T035 [US2] Manual test: Click arrow during animation, verify click is ignored
- [ ] T036 [US2] Manual test: Click multiple arrows sequentially, verify animations queue properly
- [ ] T037 [US2] Performance test: Open DevTools Performance tab, click 10 arrows, verify frame time <16.67ms

**Checkpoint**: At this point, arrows should animate smoothly when moving off grid. Blocked arrows should show visual feedback. Game should feel polished and responsive.

---

## Phase 5: User Story 3 - Mutual Blocking Prevention (Priority: P3)

**Goal**: Prevent puzzle generation from creating unsolvable mutual blocking cycles

**Independent Test**: Generate 100 puzzles per difficulty level (600 total), verify <1% cycle rejection rate and all puzzles are solvable.

**Dependencies**: ⚠️ Can be implemented independently from US1 and US2 (no visual dependencies)

### Implementation for User Story 3

- [ ] T038 [P] [US3] Add `hasMutualBlockingCycle(arrows, gridSize)` function to public/src/generator/solver.js
- [ ] T039 [P] [US3] Implement blocking graph construction in `hasMutualBlockingCycle()` (Map<arrowId, blockedArrows>)
- [ ] T040 [US3] Implement DFS cycle detection algorithm in `hasMutualBlockingCycle()` (visited set, recursion stack)
- [ ] T041 [US3] Add cycle detection logic to DFS (check recursion stack for back edges)
- [ ] T042 [US3] Import `hasMutualBlockingCycle()` in public/src/generator/puzzle-gen.js
- [ ] T043 [US3] Add cycle validation check in `generatePuzzle()` before solver call in public/src/generator/puzzle-gen.js
- [ ] T044 [US3] Add cycle rejection counter and logging in `generatePuzzle()`
- [ ] T045 [US3] Manual test: Create test case with known cycle (4 arrows in square formation), verify detection returns true
- [ ] T046 [US3] Manual test: Create test case with no cycle (2 arrows pointing right), verify detection returns false
- [ ] T047 [US3] Statistical test: Generate 100 puzzles for "Noob" difficulty, verify <1% rejection rate
- [ ] T048 [US3] Statistical test: Generate 100 puzzles for "Hard" difficulty, verify <1% rejection rate
- [ ] T049 [US3] Statistical test: Generate 100 puzzles for "WHAT THE F?" difficulty, verify <1% rejection rate
- [ ] T050 [US3] Verify puzzle generation time remains <500ms per puzzle with cycle detection

**Checkpoint**: At this point, puzzle generation should consistently produce solvable puzzles without mutual blocking deadlocks.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final integration, performance validation, and edge case handling

- [ ] T051 End-to-end test: Play complete game session (all 6 difficulties), verify all features work together
- [ ] T052 Performance validation: Record 60-second gameplay in DevTools, verify p95 frame time <16.67ms
- [ ] T053 Performance validation: Check memory usage in DevTools Memory tab, verify <50MB
- [ ] T054 Performance validation: Verify draw calls <100 per frame (DevTools Performance tab)
- [ ] T055 Edge case test: Load puzzle on small screen (320px width), verify arrows render correctly
- [ ] T056 Edge case test: Load puzzle on large screen (1920px width), verify arrows scale appropriately
- [ ] T057 Edge case test: Rapidly click blocked arrow 10 times, verify HP decreases correctly with animations
- [ ] T058 Browser compatibility test: Test on Chrome (latest), verify all features work
- [ ] T059 Browser compatibility test: Test on Firefox (latest), verify all features work
- [ ] T060 Browser compatibility test: Test on Safari (latest), verify all features work
- [ ] T061 Mobile test: Test on iOS Safari, verify touch-based arrow clicking works with animations
- [ ] T062 Code review: Verify all modified files match contracts in contracts/module-interfaces.md
- [ ] T063 Code review: Check for console errors or warnings during gameplay
- [ ] T064 Documentation: Update main README.md with new visual features (if applicable)

---

## Implementation Strategy

### MVP Scope (Minimum Viable Product)

**Recommended MVP**: User Story 1 only (T001-T018)

**Rationale**: Line-based arrow rendering is the core visual fix. Delivers immediate value and can be tested independently.

**MVP Deliverable**: Game with line-based arrows, all existing functionality preserved.

### Incremental Delivery

1. **Iteration 1 (MVP)**: Phase 1-3 → Line-based rendering (T001-T018)
   - Estimated: 4-5 hours
   - Deliverable: Playable game with improved arrow visuals

2. **Iteration 2**: Phase 4 → Smooth animations (T019-T037)
   - Estimated: 5-6 hours
   - Deliverable: Polished game feel with animated movements

3. **Iteration 3**: Phase 5 → Mutual blocking prevention (T038-T050)
   - Estimated: 3-4 hours
   - Deliverable: Higher quality puzzle generation

4. **Iteration 4**: Phase 6 → Polish and validation (T051-T064)
   - Estimated: 3-4 hours
   - Deliverable: Production-ready feature

**Total Estimated Time**: 15-19 hours

---

## Dependencies

### User Story Dependency Graph

```
Setup (Phase 1) → Foundational (Phase 2)
                          ↓
                    User Story 1 (Phase 3) ← MVP
                          ↓
                    User Story 2 (Phase 4) [Depends on US1]

User Story 3 (Phase 5) [Independent - can run in parallel with US1/US2]

All Stories → Polish (Phase 6)
```

### Task Dependencies

**Critical Path** (cannot parallelize):
- T001-T003 (Setup) → T004-T006 (Foundational) → T007-T018 (US1 Implementation) → T019-T037 (US2 Implementation)

**Parallel Opportunities**:
- T004, T005 can run in parallel (different functions in utils.js)
- T007-T010 can run in parallel (separate shape definitions)
- T038-T041 (US3) can run in parallel with US1/US2 (independent module)
- T051-T064 (Polish tests) can run in parallel after all user stories complete

---

## Parallel Execution Examples

### Example 1: Foundational Phase (Max Parallelism)

**Developer A**: T004 (easeOutQuad function)
**Developer B**: T005 (lerp function)

**Synchronization**: Both complete → T006 verification

---

### Example 2: User Story 1 (Path2D Setup)

**Developer A**: T007-T009 (Module constants + body shape)
**Developer B**: T010 (Arrowhead shape)

**Synchronization**: Both complete → T011 (integrate into drawArrow)

---

### Example 3: Independent Stories

**Developer A**: T019-T037 (User Story 2 - Animations)
**Developer B**: T038-T050 (User Story 3 - Cycle Detection)

**Synchronization**: Both stories can progress independently, merge at Phase 6

---

## Task Summary

**Total Tasks**: 64
- Phase 1 (Setup): 3 tasks
- Phase 2 (Foundational): 3 tasks
- Phase 3 (User Story 1): 12 tasks
- Phase 4 (User Story 2): 19 tasks
- Phase 5 (User Story 3): 13 tasks
- Phase 6 (Polish): 14 tasks

**Parallel Opportunities**: 8 tasks can run in parallel
- T003 (branch creation)
- T004-T005 (easing functions)
- T007-T010 (shape initialization)
- T038-T041 (cycle detection - independent of US1/US2)

**MVP Scope**: 18 tasks (T001-T018) = ~4-5 hours

**User Story Breakdown**:
- US1 (Line Rendering): 12 tasks
- US2 (Animations): 19 tasks
- US3 (Cycle Prevention): 13 tasks

**Independent Test Criteria**:
- US1: Load puzzle, verify line-based arrows in all 4 directions with hover highlights
- US2: Click arrows, verify 300-400ms animations and blocked feedback
- US3: Generate 600 puzzles, verify <1% cycle rejection rate

**Format Validation**: ✅ All 64 tasks follow checklist format with ID, [P] marker (where applicable), [Story] label (for user story phases), and file paths.

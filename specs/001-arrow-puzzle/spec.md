# Feature Specification: Arrow Puzzle Game

**Feature Branch**: `001-arrow-puzzle`
**Created**: 2026-01-20
**Status**: Draft
**Input**: User description: "tangled lines/arrows (pointing to one direction) on a grid, click arrow to move it into it's direction, if no line is blocking - it can move out. otherwise, -1 HP is lost, total HP - 3. Levels are procedurally generated based on difficulty - Noob, Easy, Hard, Super Hard, Nightmare, WHAT THE F?."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Core Puzzle Gameplay (Priority: P1)

A player opens the game and sees a grid with arrows tangled together. They click on arrows to move them in their pointing direction. When an arrow successfully moves out of the grid, it disappears. When a move is blocked by another arrow, the player loses 1 HP. The goal is to clear all arrows before running out of HP (starting with 3 HP).

**Why this priority**: This is the fundamental game mechanic that defines the entire experience. Without this core loop, there is no game. This represents the minimal viable product.

**Independent Test**: Can be fully tested by loading a single fixed level with a known solution, clicking arrows to move them, and verifying that arrows disappear when unblocked and HP decreases when blocked. Delivers a complete playable puzzle experience.

**Acceptance Scenarios**:

1. **Given** a new puzzle is loaded with 3 arrows on the grid and player has 3 HP, **When** player clicks an arrow that has a clear path in its pointing direction, **Then** the arrow moves off the grid and disappears
2. **Given** player has 3 HP and clicks an arrow, **When** the arrow's path is blocked by another arrow, **Then** the arrow stays in place and player HP decreases to 2
3. **Given** player has 1 HP remaining, **When** player makes a move that is blocked, **Then** player HP reaches 0 and the game shows a failure state
4. **Given** all arrows have been successfully cleared from the grid, **When** the last arrow exits, **Then** the game shows a success/completion state
5. **Given** player is viewing the puzzle, **When** player clicks on an empty grid cell, **Then** nothing happens (no HP loss, no state change)

---

### User Story 2 - Difficulty Selection (Priority: P2)

A player can choose from six difficulty levels before starting a puzzle: Noob, Easy, Hard, Super Hard, Nightmare, and WHAT THE F?. Each difficulty generates a puzzle with appropriate complexity (grid size, number of arrows, tangling density).

**Why this priority**: Difficulty progression provides replayability and accommodates players of different skill levels. Without this, the game has limited longevity, but the core gameplay (P1) still functions.

**Independent Test**: Can be tested by selecting each difficulty level and verifying that generated puzzles vary in complexity. Each difficulty can be played independently without other features.

**Acceptance Scenarios**:

1. **Given** player is on the main menu, **When** player selects "Noob" difficulty, **Then** a puzzle is generated with minimal arrows (3-5) on a small grid (4x4)
2. **Given** player is on the main menu, **When** player selects "Nightmare" difficulty, **Then** a puzzle is generated with many arrows (15-20) on a larger grid (8x8) with complex tangling
3. **Given** player has completed a puzzle, **When** player returns to difficulty selection, **Then** player can choose a different difficulty for the next puzzle
4. **Given** player selects any difficulty, **When** puzzle generation completes, **Then** the generated puzzle is always solvable within the 3 HP constraint

---

### User Story 3 - Puzzle Reset (Priority: P3)

A player can restart the current puzzle at any time, resetting all arrows to their original positions and restoring HP to 3. This allows players to try different strategies without selecting a new puzzle.

**Why this priority**: Quality of life feature that reduces frustration and encourages experimentation. The game is playable without it, but player experience improves significantly.

**Independent Test**: Can be tested by starting a puzzle, making several moves (including failed ones), then clicking a reset button to verify all state returns to initial conditions.

**Acceptance Scenarios**:

1. **Given** player is in the middle of a puzzle with 1 HP remaining and several arrows already moved, **When** player clicks the reset button, **Then** all arrows return to their starting positions and HP resets to 3
2. **Given** player has successfully completed a puzzle, **When** player clicks reset, **Then** the same puzzle layout reloads in its initial state
3. **Given** player has lost (0 HP), **When** player clicks reset, **Then** the puzzle reloads with full HP and original arrow positions

---

### User Story 4 - Visual Feedback (Priority: P4)

The game provides clear visual feedback for all player actions: highlighting arrows on hover, animating arrow movement, showing HP status, and displaying win/loss states with appropriate messages.

**Why this priority**: Enhances player understanding and satisfaction but the core mechanics work without polish. Can be added after basic gameplay is validated.

**Independent Test**: Can be tested independently by playing through puzzles and observing that all visual states render correctly without affecting game logic.

**Acceptance Scenarios**:

1. **Given** player moves their mouse over the game grid, **When** the cursor hovers over a clickable arrow, **Then** the arrow displays a visual highlight
2. **Given** player clicks a movable arrow, **When** the arrow begins moving, **Then** an animation shows the arrow smoothly traveling in its pointing direction
3. **Given** player makes a blocked move, **When** HP decreases, **Then** the HP counter updates with a visual indicator (color change, flash, or animation)
4. **Given** player clears all arrows, **When** success state is reached, **Then** a victory message displays with option to play again or choose new difficulty
5. **Given** player reaches 0 HP, **When** loss state is reached, **Then** a failure message displays with options to retry or return to difficulty selection

---

### Edge Cases

- What happens when two arrows point at each other creating a circular dependency? (Answer: Both are considered blocked; clicking either results in HP loss)
- What happens when an arrow points off the grid but is behind another arrow? (Answer: It cannot move until the blocking arrow moves first)
- What happens when the last arrow clears and HP is exactly 0 on that same move? (Answer: Success takes precedence - player wins)
- What happens if procedural generation creates an unsolvable puzzle? (Answer: Generation algorithm must validate solvability before presenting to player)
- What happens when player clicks the same blocked arrow repeatedly? (Answer: HP decreases by 1 each time until reaching 0)
- What happens when player wins a puzzle on their last HP? (Answer: Victory is counted; HP state doesn't matter after win condition is met)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a grid containing multiple arrows, where each arrow points in one of four cardinal directions (up, down, left, right)
- **FR-002**: System MUST respond to mouse clicks on arrows by attempting to move the clicked arrow in its pointing direction
- **FR-003**: System MUST remove arrows from the grid when they successfully move beyond the grid boundary
- **FR-004**: System MUST prevent arrow movement when another arrow blocks the path
- **FR-005**: System MUST track player health points (HP) starting at 3
- **FR-006**: System MUST decrease HP by 1 when a player clicks an arrow that cannot move due to blocking
- **FR-007**: System MUST end the game in a failure state when HP reaches 0
- **FR-008**: System MUST end the game in a success state when all arrows have been cleared from the grid
- **FR-009**: System MUST provide exactly six difficulty levels: Noob, Easy, Hard, Super Hard, Nightmare, WHAT THE F?
- **FR-010**: System MUST procedurally generate puzzle layouts based on selected difficulty level
- **FR-011**: System MUST ensure generated puzzles are solvable within the 3 HP constraint
- **FR-012**: System MUST allow players to reset the current puzzle to its initial state at any time
- **FR-013**: System MUST display current HP status to the player at all times during gameplay
- **FR-014**: System MUST prevent interaction with non-arrow grid spaces (clicking empty cells has no effect)
- **FR-015**: System MUST maintain arrow pointing direction throughout the puzzle (arrows do not rotate)

### Key Entities

- **Arrow**: A directional object on the grid with a fixed position (x, y coordinates), pointing direction (up/down/left/right), and movable status (can exit or blocked). Arrows are the primary interactive elements.
- **Grid**: The playing field containing arrows, defined by dimensions (width x height in cells). Grid size varies by difficulty level.
- **Player State**: Represents the current game session including HP remaining (0-3), move history, and game status (playing/won/lost).
- **Puzzle Layout**: A specific configuration of arrows on a grid, including arrow positions, directions, and difficulty metadata. Each layout has a guaranteed solution path.
- **Difficulty Level**: A configuration preset that determines puzzle complexity parameters such as grid size, arrow count, and tangling density. Six levels from simplest (Noob) to hardest (WHAT THE F?).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Players can complete a Noob difficulty puzzle in under 2 minutes on their first attempt
- **SC-002**: The game maintains smooth 60 FPS performance during all arrow movements and interactions
- **SC-003**: 90% of generated puzzles across all difficulty levels are solvable within the 3 HP limit
- **SC-004**: Players successfully complete at least one puzzle within their first 5 minutes of gameplay
- **SC-005**: Game loads and becomes playable within 2 seconds on a 3G connection
- **SC-006**: Players can distinguish between clickable arrows and empty grid spaces without written instructions
- **SC-007**: Less than 5% of player attempts result in confusion about why an arrow didn't move (clear feedback on blocking)

## Assumptions

- Players understand directional arrows (up/down/left/right) without explicit tutorial
- Mouse click is the primary interaction method (touch tap on mobile devices maps to click)
- Puzzle state does not need to persist between browser sessions (no save/load required for MVP)
- Sound effects and music are enhancements, not requirements for core gameplay
- Procedural generation algorithm uses deterministic seed-based generation for reproducibility
- Grid cells are square and arrows fit within single cells
- Arrow movement is instantaneous for game logic purposes (animation is visual only)
- HP loss occurs immediately upon clicking a blocked arrow (no undo mechanism)
- All arrows must exit the grid to win; partial completion is not a victory condition

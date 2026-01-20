<!--
Sync Impact Report
==================
Version: 0.0.0 → 1.0.0 (Initial constitution)
Ratification: 2026-01-20
Changes:
  - NEW: Initial constitution created for browser-based canvas game
  - NEW: Principle I - Canvas-First Rendering
  - NEW: Principle II - Click-Only Interaction
  - NEW: Principle III - Progressive Enhancement
  - NEW: Principle IV - Performance Budget
  - NEW: Technical Constraints section
  - NEW: Development Workflow section
  - NEW: Governance rules established

Templates Review:
  ✅ plan-template.md - Constitution Check section will validate canvas usage and performance
  ✅ spec-template.md - User scenarios align with click interaction requirements
  ✅ tasks-template.md - Task structure supports independent feature delivery
  ⚠️  Command files - Generic, no project-specific references requiring updates

Follow-up TODOs:
  - None
-->

# Arrow Game Constitution

## Core Principles

### I. Canvas-First Rendering

All visual elements MUST be rendered using HTML5 Canvas API. No DOM manipulation for game objects is permitted.

**Rules:**
- Game state renders entirely within a single canvas element
- Animation loops use `requestAnimationFrame` exclusively
- Off-screen canvas permitted for asset pre-rendering and optimization only
- No CSS animations or transitions for gameplay elements

**Rationale:** Canvas provides predictable performance, frame-perfect timing, and eliminates browser layout/reflow concerns for game logic.

### II. Click-Only Interaction

User input MUST be limited to mouse click events. No keyboard, touch gestures, or other input methods are permitted.

**Rules:**
- All gameplay actions triggered by `click` events on the canvas
- Click coordinates mapped to game world space for hit detection
- No hover states, drag operations, or multi-click patterns required
- Click feedback handled through visual/audio cues, not browser affordances

**Rationale:** Click-only interaction ensures accessibility across devices (desktop, mobile, tablet) without complex input handling and maintains focus on simple, intuitive gameplay.

### III. Progressive Enhancement

The game MUST function with minimal dependencies and degrade gracefully.

**Rules:**
- Vanilla JavaScript required; frameworks/libraries need explicit justification
- No external asset dependencies that block initial playability
- Audio and visual effects are enhancements, not requirements
- Game state must be serializable for save/load functionality

**Rationale:** Minimal dependencies reduce complexity, improve load times, and ensure long-term maintainability without external breaking changes.

### IV. Performance Budget (NON-NEGOTIABLE)

The game MUST maintain 60 FPS on target devices and respect memory constraints.

**Rules:**
- Target: 60 FPS (16.67ms frame budget) on devices from last 5 years
- Memory: <50MB heap allocation during gameplay
- Initial load: <2 seconds on 3G connection
- Canvas draw calls: <1000 per frame
- Performance regression testing required for all commits

**Rationale:** Smooth gameplay is non-negotiable. Performance budgets prevent feature creep from degrading player experience.

## Technical Constraints

**Browser Targets:**
- Modern evergreen browsers (Chrome, Firefox, Safari, Edge) - last 2 versions
- Mobile Safari iOS 14+
- Chrome Android 90+

**Canvas Requirements:**
- Single canvas element sized to viewport or fixed aspect ratio
- 2D rendering context only (no WebGL unless performance-justified)
- Coordinate system: logical game units mapped to canvas pixels

**Asset Guidelines:**
- Image formats: PNG for sprites, SVG for UI only if canvas-rendered
- Audio: MP3/OGG with graceful fallback if unsupported
- Total asset bundle: <5MB uncompressed

**Code Structure:**
- Single-project structure: `src/` for source, `tests/` for tests
- Game loop in `src/engine/`, game logic in `src/game/`
- Asset loading in `src/assets/`, utilities in `src/lib/`

## Development Workflow

**Testing Philosophy:**
- Unit tests for game logic (state updates, collision detection, scoring)
- Integration tests for game loop and canvas rendering output
- Manual playtesting required for feel and balance
- Tests are recommended but not mandatory (TEST-SECOND approach acceptable)

**Code Review Gates:**
- All changes must render without console errors
- Frame time must stay within budget (use browser DevTools performance profiler)
- No global state mutations outside game loop
- Click handlers must include bounds checking

**Documentation:**
- Inline comments for complex algorithms (e.g., collision detection, pathfinding)
- README.md with setup instructions and gameplay rules
- Architecture decisions documented in `docs/` if non-obvious

## Governance

**Amendment Process:**
1. Propose changes via issue/PR with rationale
2. Discuss impact on existing code and gameplay
3. Update constitution version per semantic versioning
4. Update dependent templates and documentation
5. Commit with message: `docs: amend constitution to vX.Y.Z (summary)`

**Compliance:**
- All features must align with Core Principles
- Performance budget violations require immediate fix or feature rollback
- Complexity violations (e.g., adding frameworks) require constitution amendment first

**Version Control:**
- Constitution changes are MAJOR if principles removed/redefined
- MINOR if new principles/sections added
- PATCH if clarifications/typos only

**Version**: 1.0.0 | **Ratified**: 2026-01-20 | **Last Amended**: 2026-01-20

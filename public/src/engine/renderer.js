/**
 * Canvas 2D rendering operations
 */

import { gridToCanvas, easeOutQuad, lerp } from '../lib/utils.js';

/**
 * Module-level cache for arrow Path2D shapes
 * Initialized once and reused for all arrows for performance
 */
let ARROW_SHAPES = {
    body: null,
    arrowhead: null
};

let INITIALIZED = false;

/**
 * Initializes cached Path2D objects for arrow rendering
 * Must be called once at game start before drawing arrows
 * @param {number} cellSize - Size of grid cells in pixels
 */
export function initializeArrowShapes(cellSize) {
    if (INITIALIZED) return;

    const bodyLength = cellSize * 0.7;
    const headSize = 10;

    // Line body (vertical line pointing up by default)
    ARROW_SHAPES.body = new Path2D();
    ARROW_SHAPES.body.moveTo(0, 0);
    ARROW_SHAPES.body.lineTo(0, -bodyLength);

    // Arrowhead (filled triangle at top)
    ARROW_SHAPES.arrowhead = new Path2D();
    ARROW_SHAPES.arrowhead.moveTo(0, -bodyLength);
    ARROW_SHAPES.arrowhead.lineTo(-headSize / 2, -bodyLength + headSize);
    ARROW_SHAPES.arrowhead.lineTo(headSize / 2, -bodyLength + headSize);
    ARROW_SHAPES.arrowhead.closePath();

    INITIALIZED = true;
}

/**
 * Clears entire canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 */
export function clearCanvas(ctx) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

/**
 * Draws the grid background
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} grid - Grid data model
 */
export function drawGrid(ctx, grid) {
    const { size, cellSize } = grid;

    ctx.strokeStyle = '#bdc3c7';
    ctx.lineWidth = 1;

    // Draw vertical lines
    for (let x = 0; x <= size; x++) {
        ctx.beginPath();
        ctx.moveTo(x * cellSize, 0);
        ctx.lineTo(x * cellSize, size * cellSize);
        ctx.stroke();
    }

    // Draw horizontal lines
    for (let y = 0; y <= size; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * cellSize);
        ctx.lineTo(size * cellSize, y * cellSize);
        ctx.stroke();
    }
}

/**
 * Draws a single arrow as a line with arrowhead
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} arrow - Arrow to draw
 * @param {number} cellSize - Pixel size of grid cells
 * @param {boolean} isHovered - True if mouse is over this arrow
 * @param {number} timestamp - Current animation frame timestamp (for interpolation)
 */
export function drawArrow(ctx, arrow, cellSize, isHovered = false, timestamp = 0) {
    if (arrow.isRemoved) return;

    let renderX = arrow.x;
    let renderY = arrow.y;

    // Handle animation interpolation
    if (arrow.animationState?.isAnimating) {
        const elapsed = timestamp - arrow.animationState.startTime;
        const progress = Math.min(elapsed / arrow.animationState.duration, 1.0);
        const easedProgress = easeOutQuad(progress);

        // Interpolate position
        renderX = lerp(arrow.animationState.startX, arrow.animationState.endX, easedProgress);
        renderY = lerp(arrow.animationState.startY, arrow.animationState.endY, easedProgress);

        // Complete animation when progress reaches 1.0
        if (progress >= 1.0) {
            arrow.animationState.isAnimating = false;
            if (arrow.animationState.type === 'exit') {
                arrow.isRemoved = true;
            }
        }
    }

    const { canvasX, canvasY } = gridToCanvas(renderX, renderY, cellSize);

    // Rotation angles for each direction
    const rotations = {
        up: 0,
        right: Math.PI / 2,
        down: Math.PI,
        left: -Math.PI / 2
    };

    ctx.save();
    ctx.translate(canvasX, canvasY);
    ctx.rotate(rotations[arrow.direction]);

    // Draw line body
    ctx.strokeStyle = isHovered ? '#e74c3c' : '#3498db';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke(ARROW_SHAPES.body);

    // Draw arrowhead (filled triangle)
    ctx.fillStyle = isHovered ? '#e74c3c' : '#3498db';
    ctx.fill(ARROW_SHAPES.arrowhead);

    ctx.restore();
}

/**
 * Draws all arrows on the grid
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Array<Object>} arrows - Array of arrows to draw
 * @param {number} cellSize - Pixel size of grid cells
 * @param {string|null} hoveredArrowId - ID of hovered arrow (or null)
 * @param {number} timestamp - Current animation frame timestamp
 */
export function drawArrows(ctx, arrows, cellSize, hoveredArrowId = null, timestamp = 0) {
    for (const arrow of arrows) {
        const isHovered = hoveredArrowId === arrow.id;
        drawArrow(ctx, arrow, cellSize, isHovered, timestamp);
    }
}

/**
 * Draws the HP display
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} hp - Current HP (0-3)
 * @param {number} maxHP - Maximum HP (always 3)
 */
export function drawHP(ctx, hp, maxHP) {
    const canvasWidth = ctx.canvas.width;
    const x = 20;
    const y = 30;

    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = hp > 1 ? '#27ae60' : hp === 1 ? '#e67e22' : '#c0392b';
    ctx.fillText(`HP: ${hp}/${maxHP}`, x, y);
}

/**
 * Draws win/loss overlay message
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {string} status - 'won' or 'lost'
 */
export function drawGameOverlay(ctx, status) {
    const canvasWidth = ctx.canvas.width;
    const canvasHeight = ctx.canvas.height;

    // Semi-transparent overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Message
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (status === 'won') {
        ctx.fillStyle = '#2ecc71';
        ctx.fillText('YOU WIN!', canvasWidth / 2, canvasHeight / 2 - 40);
    } else if (status === 'lost') {
        ctx.fillStyle = '#e74c3c';
        ctx.fillText('GAME OVER', canvasWidth / 2, canvasHeight / 2 - 40);
    }

    // Instructions
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#ecf0f1';
    ctx.fillText('Click to continue...', canvasWidth / 2, canvasHeight / 2 + 40);

    // Reset text alignment
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
}

/**
 * Starts an exit animation for an arrow
 * Arrow will animate smoothly from current position to off-grid position
 * @param {Object} arrow - Arrow to animate (mutated with animationState)
 * @param {string} direction - Movement direction ('up', 'down', 'left', 'right')
 * @param {number} gridSize - Grid dimensions (for calculating off-grid position)
 * @param {number} startTime - Animation start timestamp (from performance.now())
 * @param {number} duration - Animation duration in milliseconds (default: 350ms)
 */
export function startArrowAnimation(arrow, direction, gridSize, startTime, duration = 350) {
    // Calculate off-grid end position based on direction
    const endPositions = {
        up: { x: arrow.x, y: -1 },
        down: { x: arrow.x, y: gridSize },
        left: { x: -1, y: arrow.y },
        right: { x: gridSize, y: arrow.y }
    };

    arrow.animationState = {
        isAnimating: true,
        startTime: startTime,
        duration: duration,
        startX: arrow.x,
        startY: arrow.y,
        endX: endPositions[direction].x,
        endY: endPositions[direction].y,
        type: 'exit'
    };
}

/**
 * Starts a blocked feedback animation for an arrow
 * Arrow will briefly animate to indicate blocking (shake/flash effect)
 * @param {Object} arrow - Arrow to animate
 * @param {number} startTime - Animation start timestamp
 */
export function startBlockedAnimation(arrow, startTime) {
    arrow.animationState = {
        isAnimating: true,
        startTime: startTime,
        duration: 200,
        startX: arrow.x,
        startY: arrow.y,
        endX: arrow.x, // No movement
        endY: arrow.y,
        type: 'blocked'
    };
}

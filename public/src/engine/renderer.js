/**
 * Canvas 2D rendering operations
 */

import { gridToCanvas } from '../lib/utils.js';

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
 * Draws a single arrow
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} arrow - Arrow to draw
 * @param {number} cellSize - Pixel size of grid cells
 * @param {boolean} isHovered - True if mouse is over this arrow
 */
export function drawArrow(ctx, arrow, cellSize, isHovered = false) {
    if (arrow.isRemoved) return;

    const { canvasX, canvasY } = gridToCanvas(arrow.x, arrow.y, cellSize);

    // Arrow circle
    ctx.fillStyle = isHovered ? '#e74c3c' : '#3498db';
    ctx.beginPath();
    ctx.arc(canvasX, canvasY, cellSize * 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Arrow pointer
    ctx.strokeStyle = '#ecf0f1';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    const arrowLength = cellSize * 0.25;

    ctx.beginPath();
    ctx.moveTo(canvasX, canvasY);

    switch (arrow.direction) {
        case 'up':
            ctx.lineTo(canvasX, canvasY - arrowLength);
            ctx.moveTo(canvasX, canvasY - arrowLength);
            ctx.lineTo(canvasX - 5, canvasY - arrowLength + 8);
            ctx.moveTo(canvasX, canvasY - arrowLength);
            ctx.lineTo(canvasX + 5, canvasY - arrowLength + 8);
            break;
        case 'down':
            ctx.lineTo(canvasX, canvasY + arrowLength);
            ctx.moveTo(canvasX, canvasY + arrowLength);
            ctx.lineTo(canvasX - 5, canvasY + arrowLength - 8);
            ctx.moveTo(canvasX, canvasY + arrowLength);
            ctx.lineTo(canvasX + 5, canvasY + arrowLength - 8);
            break;
        case 'left':
            ctx.lineTo(canvasX - arrowLength, canvasY);
            ctx.moveTo(canvasX - arrowLength, canvasY);
            ctx.lineTo(canvasX - arrowLength + 8, canvasY - 5);
            ctx.moveTo(canvasX - arrowLength, canvasY);
            ctx.lineTo(canvasX - arrowLength + 8, canvasY + 5);
            break;
        case 'right':
            ctx.lineTo(canvasX + arrowLength, canvasY);
            ctx.moveTo(canvasX + arrowLength, canvasY);
            ctx.lineTo(canvasX + arrowLength - 8, canvasY - 5);
            ctx.moveTo(canvasX + arrowLength, canvasY);
            ctx.lineTo(canvasX + arrowLength - 8, canvasY + 5);
            break;
    }

    ctx.stroke();
}

/**
 * Draws all arrows on the grid
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Array<Object>} arrows - Array of arrows to draw
 * @param {number} cellSize - Pixel size of grid cells
 * @param {string|null} hoveredArrowId - ID of hovered arrow (or null)
 */
export function drawArrows(ctx, arrows, cellSize, hoveredArrowId = null) {
    for (const arrow of arrows) {
        const isHovered = hoveredArrowId === arrow.id;
        drawArrow(ctx, arrow, cellSize, isHovered);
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

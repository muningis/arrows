/**
 * Click event handling and coordinate mapping
 */

import { canvasToGrid as utilCanvasToGrid } from '../lib/utils.js';

/**
 * Converts canvas pixel coordinates to grid cell coordinates
 * @param {number} canvasX - X pixel coordinate on canvas
 * @param {number} canvasY - Y pixel coordinate on canvas
 * @param {number} cellSize - Pixel size of grid cells
 * @returns {{gridX: number, gridY: number}}
 */
export function canvasToGrid(canvasX, canvasY, cellSize) {
    return utilCanvasToGrid(canvasX, canvasY, cellSize);
}

/**
 * Finds arrow at given grid coordinates
 * @param {number} gridX - Grid column
 * @param {number} gridY - Grid row
 * @param {Array<Object>} arrows - Array of arrows to search
 * @returns {Object|null} Found arrow or null
 */
export function getArrowAtPosition(gridX, gridY, arrows) {
    return arrows.find(a =>
        !a.isRemoved &&
        a.x === gridX &&
        a.y === gridY
    ) || null;
}

/**
 * Initializes click event listeners on canvas
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @param {Function} onClickCallback - Called with (arrow, gridX, gridY, canvasX, canvasY)
 * @param {Function} getCellSize - Function that returns current cell size
 */
export function initializeClickHandler(canvas, onClickCallback, getCellSize) {
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const canvasX = e.clientX - rect.left;
        const canvasY = e.clientY - rect.top;

        onClickCallback(canvasX, canvasY);
    });
}

/**
 * Initializes hover event listeners on canvas
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @param {Function} onHoverCallback - Called with (canvasX, canvasY)
 */
export function initializeHoverHandler(canvas, onHoverCallback) {
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const canvasX = e.clientX - rect.left;
        const canvasY = e.clientY - rect.top;

        onHoverCallback(canvasX, canvasY);
    });
}

/**
 * Utility functions for the Arrow Puzzle Game
 */

/**
 * Generates a unique ID using timestamp and random number
 * @returns {string} Unique identifier
 */
export function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Clamps a value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
export function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Converts grid coordinates to canvas pixel coordinates
 * @param {number} gridX - Grid column (0-based)
 * @param {number} gridY - Grid row (0-based)
 * @param {number} cellSize - Size of each cell in pixels
 * @returns {{canvasX: number, canvasY: number}} Canvas coordinates (center of cell)
 */
export function gridToCanvas(gridX, gridY, cellSize) {
    return {
        canvasX: gridX * cellSize + cellSize / 2,
        canvasY: gridY * cellSize + cellSize / 2
    };
}

/**
 * Converts canvas pixel coordinates to grid coordinates
 * @param {number} canvasX - Canvas X coordinate
 * @param {number} canvasY - Canvas Y coordinate
 * @param {number} cellSize - Size of each cell in pixels
 * @returns {{gridX: number, gridY: number}} Grid coordinates
 */
export function canvasToGrid(canvasX, canvasY, cellSize) {
    return {
        gridX: Math.floor(canvasX / cellSize),
        gridY: Math.floor(canvasY / cellSize)
    };
}

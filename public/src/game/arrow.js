/**
 * Arrow entity and movement logic
 */

import { generateId } from '../lib/utils.js';

/**
 * Creates a new arrow
 * @param {number} x - Grid column
 * @param {number} y - Grid row
 * @param {string} direction - 'up', 'down', 'left', 'right'
 * @returns {Object} Arrow object
 */
export function createArrow(x, y, direction) {
    return {
        id: generateId(),
        x,
        y,
        direction,
        isRemoved: false
    };
}

/**
 * Calculates path from arrow to grid edge
 * @param {Object} arrow - Arrow object
 * @param {number} gridSize - Grid dimensions
 * @returns {Array<{x: number, y: number}>} Array of cells in path (excluding arrow's current position)
 */
export function calculatePath(arrow, gridSize) {
    const path = [];
    let x = arrow.x;
    let y = arrow.y;

    // Move in the arrow's direction until we hit the grid edge
    switch (arrow.direction) {
        case 'up':
            for (let newY = y - 1; newY >= 0; newY--) {
                path.push({ x, y: newY });
            }
            break;
        case 'down':
            for (let newY = y + 1; newY < gridSize; newY++) {
                path.push({ x, y: newY });
            }
            break;
        case 'left':
            for (let newX = x - 1; newX >= 0; newX--) {
                path.push({ x: newX, y });
            }
            break;
        case 'right':
            for (let newX = x + 1; newX < gridSize; newX++) {
                path.push({ x: newX, y });
            }
            break;
    }

    return path;
}

/**
 * Checks if arrow can move (path is clear)
 * @param {Object} arrow - Arrow to check
 * @param {Array<Object>} allArrows - All arrows on grid
 * @param {number} gridSize - Grid dimensions
 * @returns {boolean} True if path is clear
 */
export function canArrowMove(arrow, allArrows, gridSize) {
    if (arrow.isRemoved) return false;

    const path = calculatePath(arrow, gridSize);

    // Check if any other arrow blocks the path
    for (const cell of path) {
        const blockingArrow = allArrows.find(a =>
            !a.isRemoved &&
            a.id !== arrow.id &&
            a.x === cell.x &&
            a.y === cell.y
        );

        if (blockingArrow) {
            return false; // Path is blocked
        }
    }

    return true; // Path is clear
}

/**
 * Marks arrow as removed (exited grid)
 * @param {Object} arrow - Arrow to remove
 * @returns {Object} Updated arrow (immutable pattern)
 */
export function removeArrow(arrow) {
    return {
        ...arrow,
        isRemoved: true
    };
}

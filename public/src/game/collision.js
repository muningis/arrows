/**
 * Collision detection and path checking
 */

import { calculatePath } from './arrow.js';

/**
 * Checks if arrow's path is blocked by another arrow
 * @param {Object} arrow - Arrow to check
 * @param {Array<Object>} allArrows - All arrows on grid
 * @param {number} gridSize - Grid dimensions
 * @returns {boolean} True if blocked
 */
export function isPathBlocked(arrow, allArrows, gridSize) {
    if (arrow.isRemoved) return true;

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
            return true; // Path is blocked
        }
    }

    return false; // Path is clear
}

/**
 * Finds all arrows blocking a given arrow
 * @param {Object} arrow - Arrow to check
 * @param {Array<Object>} allArrows - All arrows on grid
 * @param {number} gridSize - Grid dimensions
 * @returns {Array<Object>} Array of blocking arrows
 */
export function getBlockingArrows(arrow, allArrows, gridSize) {
    if (arrow.isRemoved) return [];

    const blockingArrows = [];
    const path = calculatePath(arrow, gridSize);

    for (const cell of path) {
        const blockingArrow = allArrows.find(a =>
            !a.isRemoved &&
            a.id !== arrow.id &&
            a.x === cell.x &&
            a.y === cell.y
        );

        if (blockingArrow) {
            blockingArrows.push(blockingArrow);
        }
    }

    return blockingArrows;
}

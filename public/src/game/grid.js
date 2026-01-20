/**
 * Grid structure and cell management
 */

/**
 * Creates a new grid
 * @param {number} size - Grid dimensions (4-8)
 * @param {number} canvasWidth - Canvas width in pixels
 * @returns {Object} Grid object
 */
export function createGrid(size, canvasWidth) {
    return {
        size,
        cellSize: canvasWidth / size,
        arrows: []
    };
}

/**
 * Checks if coordinates are within grid bounds
 * @param {number} x - Grid column
 * @param {number} y - Grid row
 * @param {number} gridSize - Grid dimensions
 * @returns {boolean} True if within bounds
 */
export function isInBounds(x, y, gridSize) {
    return x >= 0 && x < gridSize && y >= 0 && y < gridSize;
}

/**
 * Gets all empty cells (no arrows)
 * @param {Object} grid - Grid to check
 * @returns {Array<{x: number, y: number}>} Array of empty cell coordinates
 */
export function getEmptyCells(grid) {
    const emptyCells = [];
    const occupiedCells = new Set();

    // Mark occupied cells
    for (const arrow of grid.arrows) {
        if (!arrow.isRemoved) {
            occupiedCells.add(`${arrow.x},${arrow.y}`);
        }
    }

    // Find empty cells
    for (let y = 0; y < grid.size; y++) {
        for (let x = 0; x < grid.size; x++) {
            if (!occupiedCells.has(`${x},${y}`)) {
                emptyCells.push({ x, y });
            }
        }
    }

    return emptyCells;
}

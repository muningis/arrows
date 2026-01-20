/**
 * Procedural puzzle generation with solvability validation
 */

import { createArrow } from '../game/arrow.js';
import { createGrid } from '../game/grid.js';
import { getDifficultyConfig } from '../game/difficulty.js';
import { isPuzzleSolvable, hasMutualBlockingCycle } from './solver.js';

/**
 * Creates seeded random number generator
 * @param {number} seed - Initial seed
 * @returns {Object} RNG with random() and randomInt() methods
 */
export function createSeededRNG(seed) {
    let state = seed;

    return {
        random() {
            // Simple LCG (Linear Congruential Generator)
            state = (state * 1664525 + 1013904223) % 4294967296;
            return state / 4294967296;
        },
        randomInt(min, max) {
            return Math.floor(this.random() * (max - min + 1)) + min;
        }
    };
}

/**
 * Generates a random puzzle for given difficulty
 * @param {string} difficulty - Difficulty name
 * @param {number} seed - Random seed
 * @param {number} canvasWidth - Canvas width for cell size calculation
 * @returns {Object} Generated puzzle grid
 */
export function generatePuzzle(difficulty, seed, canvasWidth = 600) {
    const config = getDifficultyConfig(difficulty);
    const rng = createSeededRNG(seed);
    const maxAttempts = 100;
    let cycleRejections = 0; // Track cycle detection rejections

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const grid = createGrid(config.gridSize, canvasWidth);
        const arrowCount = rng.randomInt(config.arrowCountMin, config.arrowCountMax);
        const directions = ['up', 'down', 'left', 'right'];

        // Generate random arrows
        const occupiedCells = new Set();

        for (let i = 0; i < arrowCount; i++) {
            let x, y;
            let cellKey;

            // Find empty cell
            do {
                x = rng.randomInt(0, config.gridSize - 1);
                y = rng.randomInt(0, config.gridSize - 1);
                cellKey = `${x},${y}`;
            } while (occupiedCells.has(cellKey));

            occupiedCells.add(cellKey);

            // Choose direction based on tangling factor
            let direction;
            if (rng.random() < config.tanglingFactor) {
                // Intentionally create blocking by pointing toward center
                const centerX = Math.floor(config.gridSize / 2);
                const centerY = Math.floor(config.gridSize / 2);

                if (x < centerX) direction = 'right';
                else if (x > centerX) direction = 'left';
                else if (y < centerY) direction = 'down';
                else direction = 'up';
            } else {
                // Random direction
                direction = directions[rng.randomInt(0, directions.length - 1)];
            }

            grid.arrows.push(createArrow(x, y, direction));
        }

        // Early cycle detection before expensive solver
        if (hasMutualBlockingCycle(grid.arrows, grid.size)) {
            cycleRejections++;
            seed++;
            continue;
        }

        // Validate solvability
        if (isPuzzleSolvable(grid, 3)) {
            console.log(`Generated puzzle in ${attempt + 1} attempts (${cycleRejections} cycle rejections)`);
            return grid;
        }

        // Try again with modified seed
        seed++;
    }

    // If we couldn't generate a solvable puzzle, create a simple fallback
    console.warn(`Failed to generate solvable puzzle for ${difficulty} after ${maxAttempts} attempts`);
    return generateSimpleFallbackPuzzle(config, canvasWidth);
}

/**
 * Generates a simple guaranteed-solvable fallback puzzle
 * @param {Object} config - Difficulty configuration
 * @param {number} canvasWidth - Canvas width
 * @returns {Object} Simple grid
 */
function generateSimpleFallbackPuzzle(config, canvasWidth) {
    const grid = createGrid(config.gridSize, canvasWidth);

    // Create arrows pointing outward from center (guaranteed solvable)
    const center = Math.floor(config.gridSize / 2);
    const arrowCount = Math.min(config.arrowCountMin, 4);

    const positions = [
        { x: center, y: 0, direction: 'up' },
        { x: center, y: config.gridSize - 1, direction: 'down' },
        { x: 0, y: center, direction: 'left' },
        { x: config.gridSize - 1, y: center, direction: 'right' }
    ];

    for (let i = 0; i < arrowCount; i++) {
        const pos = positions[i];
        grid.arrows.push(createArrow(pos.x, pos.y, pos.direction));
    }

    return grid;
}

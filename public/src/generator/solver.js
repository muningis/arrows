/**
 * Solvability validation using backtracking/BFS
 */

import { canArrowMove } from '../game/arrow.js';

/**
 * Solves puzzle to verify solvability
 * Uses BFS to find shortest solution
 * @param {Object} grid - Puzzle to solve
 * @param {number} maxHP - HP limit (default: 3)
 * @returns {Object|null} Solution object or null if unsolvable
 */
export function solvePuzzle(grid, maxHP = 3) {
    // State representation: { arrows, moves, hpCost }
    const initialState = {
        arrows: grid.arrows.map(a => ({ ...a })),
        moves: [],
        hpCost: 0
    };

    const queue = [initialState];
    const visited = new Set();

    while (queue.length > 0) {
        const state = queue.shift();

        // Check if all arrows are removed (victory)
        const remainingArrows = state.arrows.filter(a => !a.isRemoved);
        if (remainingArrows.length === 0) {
            return {
                isSolvable: true,
                moves: state.moves,
                hpCost: state.hpCost
            };
        }

        // Prune if HP cost exceeds limit
        if (state.hpCost > maxHP) {
            continue;
        }

        // Try moving each remaining arrow
        for (const arrow of state.arrows) {
            if (arrow.isRemoved) continue;

            const canMove = canArrowMove(arrow, state.arrows, grid.size);

            // Create new state
            const newState = {
                arrows: state.arrows.map(a =>
                    a.id === arrow.id ? { ...a, isRemoved: true } : { ...a }
                ),
                moves: [...state.moves, arrow.id],
                hpCost: canMove ? state.hpCost : state.hpCost + 1
            };

            // Create state signature for visited check
            const signature = newState.arrows
                .filter(a => !a.isRemoved)
                .map(a => `${a.x},${a.y}`)
                .sort()
                .join('|');

            if (!visited.has(signature)) {
                visited.add(signature);
                queue.push(newState);
            }
        }
    }

    // No solution found
    return null;
}

/**
 * Validates puzzle is solvable within HP limit
 * @param {Object} grid - Puzzle to validate
 * @param {number} maxHP - HP limit (default: 3)
 * @returns {boolean} True if solvable within limit
 */
export function isPuzzleSolvable(grid, maxHP = 3) {
    const solution = solvePuzzle(grid, maxHP);
    return solution !== null && solution.hpCost <= maxHP;
}

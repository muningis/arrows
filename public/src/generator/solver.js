/**
 * Solvability validation using backtracking/BFS
 */

import { canArrowMove, calculatePath } from '../game/arrow.js';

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

/**
 * Detects if arrows form mutual blocking cycles (unsolvable configurations)
 * Uses DFS-based cycle detection on the blocking dependency graph
 * @param {Array<Object>} arrows - All arrows in puzzle
 * @param {number} gridSize - Grid dimensions
 * @returns {boolean} True if cycle exists (puzzle invalid)
 */
export function hasMutualBlockingCycle(arrows, gridSize) {
    // Build blocking graph: arrow -> arrows it blocks
    const graph = new Map();

    for (const arrow of arrows) {
        if (arrow.isRemoved) continue;

        // Find what arrows this arrow blocks
        const blockedArrows = [];
        const arrowPath = calculatePath(arrow, gridSize);

        for (const other of arrows) {
            if (other.isRemoved || other.id === arrow.id) continue;

            // Check if arrow is in other's path (blocks other)
            const isBlocking = arrowPath.some(cell =>
                cell.x === other.x && cell.y === other.y
            );

            if (isBlocking) {
                blockedArrows.push(other.id);
            }
        }

        graph.set(arrow.id, blockedArrows);
    }

    // DFS cycle detection
    const visited = new Set();
    const recStack = new Set(); // Recursion stack for current path

    function dfs(arrowId) {
        visited.add(arrowId);
        recStack.add(arrowId);

        const neighbors = graph.get(arrowId) || [];
        for (const neighborId of neighbors) {
            if (!visited.has(neighborId)) {
                if (dfs(neighborId)) return true; // Cycle found in subtree
            } else if (recStack.has(neighborId)) {
                return true; // Back edge = cycle
            }
        }

        recStack.delete(arrowId); // Backtrack
        return false;
    }

    // Check each connected component
    for (const arrow of arrows) {
        if (!arrow.isRemoved && !visited.has(arrow.id)) {
            if (dfs(arrow.id)) {
                return true; // Cycle detected
            }
        }
    }

    return false; // No cycles
}

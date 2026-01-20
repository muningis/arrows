/**
 * Game state management and updates
 */

import { canArrowMove, removeArrow } from './arrow.js';
import { createGrid } from './grid.js';
import { startArrowAnimation, startBlockedAnimation } from '../engine/renderer.js';

/**
 * Creates initial game state (menu screen)
 * @returns {Object} Initial game state
 */
export function createInitialGameState() {
    return {
        hp: 3,
        maxHP: 3,
        status: 'menu', // 'menu', 'playing', 'won', 'lost'
        grid: null,
        difficulty: null,
        moveHistory: [],
        seed: null,
        originalGrid: null // Store for reset functionality
    };
}

/**
 * Starts a new game with selected difficulty
 * @param {string} difficulty - Difficulty name
 * @param {number} seed - Random seed
 * @param {Object} grid - Pre-generated grid
 * @returns {Object} New game state
 */
export function startNewGame(difficulty, seed, grid) {
    return {
        hp: 3,
        maxHP: 3,
        status: 'playing',
        grid,
        difficulty,
        moveHistory: [],
        seed,
        originalGrid: JSON.parse(JSON.stringify(grid)) // Deep copy for reset
    };
}

/**
 * Handles player clicking an arrow
 * @param {Object} state - Current game state
 * @param {Object} arrow - Clicked arrow
 * @param {number} timestamp - Current timestamp for animation (default: performance.now())
 * @returns {Object} Updated state (immutable)
 */
export function handleArrowClick(state, arrow, timestamp = performance.now()) {
    if (state.status !== 'playing') return state;
    if (arrow.isRemoved) return state;

    const canMove = canArrowMove(arrow, state.grid.arrows, state.grid.size);

    if (canMove) {
        // Arrow can move - start exit animation (removal happens when animation completes)
        startArrowAnimation(arrow, arrow.direction, state.grid.size, timestamp, 350);

        // Record the move
        const newState = {
            ...state,
            moveHistory: [
                ...state.moveHistory,
                {
                    arrowId: arrow.id,
                    success: true,
                    hpBefore: state.hp,
                    hpAfter: state.hp,
                    timestamp: Date.now()
                }
            ]
        };

        return newState;
    } else {
        // Arrow is blocked - start feedback animation and decrease HP
        startBlockedAnimation(arrow, timestamp);

        const newState = decreaseHP(state);

        // Record the move
        return {
            ...newState,
            moveHistory: [
                ...newState.moveHistory,
                {
                    arrowId: arrow.id,
                    success: false,
                    hpBefore: state.hp,
                    hpAfter: newState.hp,
                    timestamp: Date.now()
                }
            ]
        };
    }
}

/**
 * Decreases player HP by 1
 * @param {Object} state - Current game state
 * @returns {Object} Updated state
 */
export function decreaseHP(state) {
    const newHP = Math.max(0, state.hp - 1);
    const newStatus = newHP === 0 ? 'lost' : state.status;

    return {
        ...state,
        hp: newHP,
        status: newStatus
    };
}

/**
 * Checks if game is won (all arrows removed)
 * @param {Object} state - Current game state
 * @returns {boolean}
 */
export function isVictory(state) {
    if (!state.grid) return false;
    const remainingArrows = state.grid.arrows.filter(a => !a.isRemoved);
    return remainingArrows.length === 0 && state.status === 'playing';
}

/**
 * Checks if game is lost (HP = 0)
 * @param {Object} state - Current game state
 * @returns {boolean}
 */
export function isGameOver(state) {
    return state.hp === 0;
}

/**
 * Resets puzzle to initial state
 * @param {Object} state - Current game state
 * @returns {Object} Reset state with same puzzle
 */
export function resetPuzzle(state) {
    if (!state.originalGrid) return state;

    return {
        ...state,
        hp: 3,
        status: 'playing',
        grid: JSON.parse(JSON.stringify(state.originalGrid)), // Deep copy
        moveHistory: []
    };
}

/**
 * Returns to main menu
 * @returns {Object} Menu state
 */
export function returnToMenu() {
    return createInitialGameState();
}

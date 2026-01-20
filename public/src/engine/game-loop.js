/**
 * Main game loop using requestAnimationFrame
 */

import { createArrow } from '../game/arrow.js';
import { createGrid } from '../game/grid.js';
import { handleArrowClick, createInitialGameState, startNewGame, returnToMenu, resetPuzzle } from '../game/game-state.js';
import { clearCanvas, drawGrid, drawArrows, drawHP, drawGameOverlay, initializeArrowShapes } from './renderer.js';
import { canvasToGrid, getArrowAtPosition, initializeClickHandler, initializeHoverHandler } from './input.js';
import { renderMenu, handleMenuClick } from '../ui/menu.js';
import { renderHUD, handleHUDClick } from '../ui/hud.js';
import { generatePuzzle } from '../generator/puzzle-gen.js';

// Global game state
let gameState = null;
let canvas = null;
let ctx = null;
let animationFrameId = null;
let hoveredArrowId = null;

// Frame stats for performance monitoring
let lastTime = 0;
let frameStats = {
    times: [],
    max: 0,
    avg: 0
};

/**
 * Initializes the game (shows menu)
 */
function initializeGame() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');

    // Initialize arrow shapes (Path2D cache) - call once at startup
    const approximateCellSize = canvas.width / 10; // Will be adjusted when puzzle loads
    initializeArrowShapes(approximateCellSize);

    gameState = createInitialGameState();

    // Initialize click handler
    initializeClickHandler(canvas, handleCanvasClick);

    // Initialize hover handler
    initializeHoverHandler(canvas, handleCanvasHover);

    // Initialize keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'r' || e.key === 'R') {
            if (gameState && gameState.status === 'playing') {
                console.log('Reset keyboard shortcut (R) pressed');
                gameState = resetPuzzle(gameState);
            }
        }
    });

    console.log('Game initialized - showing menu');
}

/**
 * Starts a new game with selected difficulty
 * @param {string} difficulty - Selected difficulty level
 */
function startGameWithDifficulty(difficulty) {
    console.log(`Starting game with difficulty: ${difficulty}`);

    const seed = Date.now();
    const grid = generatePuzzle(difficulty, seed, canvas.width);

    gameState = startNewGame(difficulty, seed, grid);

    console.log(`Puzzle generated - Seed: ${seed}`);
    console.log(`Grid size: ${grid.size}x${grid.size}`);
    console.log(`Arrows: ${grid.arrows.length}`);
    console.log('HP:', gameState.hp);
}

/**
 * Handles canvas click events
 * @param {number} canvasX - Click X coordinate
 * @param {number} canvasY - Click Y coordinate
 */
function handleCanvasClick(canvasX, canvasY) {
    if (!gameState) return;

    // Handle menu clicks
    if (gameState.status === 'menu') {
        const selectedDifficulty = handleMenuClick(canvasX, canvasY, canvas.width);
        if (selectedDifficulty) {
            console.log(`Selected difficulty: ${selectedDifficulty}`);
            startGameWithDifficulty(selectedDifficulty);
        }
        return;
    }

    // Handle game over screen clicks (return to menu)
    if (gameState.status === 'won' || gameState.status === 'lost') {
        console.log('Game over - returning to menu');
        gameState = returnToMenu();
        return;
    }

    // Handle gameplay clicks
    if (!gameState.grid) return;

    // Check for HUD button clicks (reset button)
    const hudAction = handleHUDClick(canvasX, canvasY, canvas.width, canvas.height);
    if (hudAction === 'reset') {
        console.log('Reset button clicked');
        gameState = resetPuzzle(gameState);
        return;
    }

    // Ignore clicks during animation
    const hasActiveAnimation = gameState.grid.arrows.some(a => a.animationState?.isAnimating);
    if (hasActiveAnimation) {
        console.log('Animation in progress, ignoring click');
        return;
    }

    const { gridX, gridY } = canvasToGrid(canvasX, canvasY, gameState.grid.cellSize);

    // Check if click is within grid bounds
    if (gridX < 0 || gridX >= gameState.grid.size || gridY < 0 || gridY >= gameState.grid.size) {
        return;
    }

    const arrow = getArrowAtPosition(gridX, gridY, gameState.grid.arrows);

    if (arrow) {
        console.log(`Clicked arrow at (${arrow.x}, ${arrow.y}) pointing ${arrow.direction}`);
        gameState = handleArrowClick(gameState, arrow, performance.now());

        console.log('HP:', gameState.hp);
        console.log('Status:', gameState.status);
        console.log('Remaining arrows:', gameState.grid.arrows.filter(a => !a.isRemoved).length);
    } else {
        console.log(`Clicked empty cell at (${gridX}, ${gridY})`);
    }
}

/**
 * Handles canvas hover events
 * @param {number} canvasX - Hover X coordinate
 * @param {number} canvasY - Hover Y coordinate
 */
function handleCanvasHover(canvasX, canvasY) {
    if (!gameState || !gameState.grid || gameState.status !== 'playing') {
        hoveredArrowId = null;
        return;
    }

    const { gridX, gridY } = canvasToGrid(canvasX, canvasY, gameState.grid.cellSize);

    // Check if hovering over an arrow
    if (gridX >= 0 && gridX < gameState.grid.size && gridY >= 0 && gridY < gameState.grid.size) {
        const arrow = getArrowAtPosition(gridX, gridY, gameState.grid.arrows);
        hoveredArrowId = arrow ? arrow.id : null;
    } else {
        hoveredArrowId = null;
    }
}

/**
 * Draws seed display for debugging
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} seed - Current puzzle seed
 */
function drawSeedDisplay(ctx, seed) {
    const canvasWidth = ctx.canvas.width;

    ctx.font = '14px monospace';
    ctx.fillStyle = '#7f8c8d';
    ctx.textAlign = 'right';
    ctx.fillText(`Seed: ${seed}`, canvasWidth - 10, 25);
    ctx.textAlign = 'start';
}

/**
 * Main game loop
 * @param {number} timestamp - Current timestamp from requestAnimationFrame
 */
function gameLoop(timestamp) {
    const startFrame = performance.now();

    clearCanvas(ctx);

    // Render based on game state
    if (!gameState) {
        // Loading state
        ctx.font = '24px sans-serif';
        ctx.fillStyle = '#2c3e50';
        ctx.textAlign = 'center';
        ctx.fillText('Loading...', ctx.canvas.width / 2, ctx.canvas.height / 2);
        ctx.textAlign = 'start';
    } else if (gameState.status === 'menu') {
        // Menu state
        renderMenu(ctx);
    } else if (gameState.grid) {
        // Gameplay state
        drawGrid(ctx, gameState.grid);
        drawArrows(ctx, gameState.grid.arrows, gameState.grid.cellSize, hoveredArrowId, timestamp);
        drawHP(ctx, gameState.hp, gameState.maxHP);

        // Clean up arrows that finished animating
        const activeArrows = gameState.grid.arrows.filter(arrow => {
            // Keep arrow if not removed OR still animating
            return !arrow.isRemoved || arrow.animationState?.isAnimating;
        });

        if (activeArrows.length !== gameState.grid.arrows.length) {
            gameState = {
                ...gameState,
                grid: { ...gameState.grid, arrows: activeArrows }
            };

            // Check victory condition after cleanup
            if (activeArrows.length === 0 && gameState.status === 'playing') {
                gameState = { ...gameState, status: 'won' };
            }
        }

        // Draw seed for debugging
        if (gameState.seed) {
            drawSeedDisplay(ctx, gameState.seed);
        }

        // Draw HUD (reset button)
        renderHUD(ctx, gameState);

        // Draw overlay if game is over
        if (gameState.status === 'won' || gameState.status === 'lost') {
            drawGameOverlay(ctx, gameState.status);
        }
    }

    // Track frame time
    const frameTime = performance.now() - startFrame;
    frameStats.times.push(frameTime);
    frameStats.max = Math.max(frameStats.max, frameTime);

    if (frameStats.times.length > 60) {
        frameStats.avg = frameStats.times.reduce((a, b) => a + b, 0) / 60;
        if (frameStats.max > 16.67) {
            console.warn(`Frame budget exceeded: ${frameStats.max.toFixed(2)}ms (target: 16.67ms)`);
        }
        frameStats.times = [];
        frameStats.max = 0;
    }

    lastTime = timestamp;
    animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Starts the game loop
 */
export function startGameLoop() {
    if (animationFrameId) {
        console.warn('Game loop already running');
        return;
    }

    initializeGame();
    animationFrameId = requestAnimationFrame(gameLoop);
    console.log('Game loop started');
}

/**
 * Stops the game loop
 */
export function stopGameLoop() {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
        console.log('Game loop stopped');
    }
}

/**
 * Returns current frame statistics
 * @returns {{fps: number, avgFrameTime: number, maxFrameTime: number}}
 */
export function getFrameStats() {
    return {
        fps: frameStats.avg > 0 ? 1000 / frameStats.avg : 60,
        avgFrameTime: frameStats.avg,
        maxFrameTime: frameStats.max
    };
}

// Auto-start the game loop when module loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startGameLoop);
} else {
    startGameLoop();
}

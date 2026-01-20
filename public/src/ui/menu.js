/**
 * Difficulty selection menu
 */

import { getAllDifficulties } from '../game/difficulty.js';

/**
 * Renders difficulty selection menu
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 */
export function renderMenu(ctx) {
    const canvasWidth = ctx.canvas.width;
    const canvasHeight = ctx.canvas.height;

    // Clear canvas
    ctx.fillStyle = '#ecf0f1';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Title
    ctx.font = 'bold 48px sans-serif';
    ctx.fillStyle = '#2c3e50';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Arrow Puzzle', canvasWidth / 2, 80);

    // Subtitle
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#7f8c8d';
    ctx.fillText('Select Difficulty', canvasWidth / 2, 130);

    // Get all difficulties
    const difficulties = getAllDifficulties();
    const buttonWidth = 400;
    const buttonHeight = 60;
    const spacing = 15;
    const startY = 180;

    // Draw difficulty buttons
    difficulties.forEach((difficulty, index) => {
        const x = canvasWidth / 2 - buttonWidth / 2;
        const y = startY + index * (buttonHeight + spacing);

        // Button background
        ctx.fillStyle = '#3498db';
        ctx.fillRect(x, y, buttonWidth, buttonHeight);

        // Button border
        ctx.strokeStyle = '#2980b9';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, buttonWidth, buttonHeight);

        // Button text
        ctx.font = 'bold 24px sans-serif';
        ctx.fillStyle = '#ecf0f1';
        ctx.fillText(difficulty, canvasWidth / 2, y + buttonHeight / 2);
    });

    // Instructions
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#95a5a6';
    ctx.fillText('Click a difficulty to start', canvasWidth / 2, canvasHeight - 30);

    // Reset text alignment
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
}

/**
 * Handles click on menu (detects difficulty button)
 * @param {number} canvasX - Click X coordinate
 * @param {number} canvasY - Click Y coordinate
 * @param {number} canvasWidth - Canvas width
 * @returns {string|null} Selected difficulty or null
 */
export function handleMenuClick(canvasX, canvasY, canvasWidth) {
    const difficulties = getAllDifficulties();
    const buttonWidth = 400;
    const buttonHeight = 60;
    const spacing = 15;
    const startY = 180;

    const buttonX = canvasWidth / 2 - buttonWidth / 2;

    for (let i = 0; i < difficulties.length; i++) {
        const buttonY = startY + i * (buttonHeight + spacing);

        // Check if click is within button bounds
        if (
            canvasX >= buttonX &&
            canvasX <= buttonX + buttonWidth &&
            canvasY >= buttonY &&
            canvasY <= buttonY + buttonHeight
        ) {
            return difficulties[i];
        }
    }

    return null;
}

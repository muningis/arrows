/**
 * In-game HUD overlays (HP, messages, buttons)
 */

/**
 * Renders in-game HUD (reset button)
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} state - Current game state
 */
export function renderHUD(ctx, state) {
    if (state.status !== 'playing') return;

    const canvasWidth = ctx.canvas.width;
    const canvasHeight = ctx.canvas.height;

    // Reset button
    const buttonWidth = 100;
    const buttonHeight = 40;
    const buttonX = canvasWidth - buttonWidth - 20;
    const buttonY = canvasHeight - buttonHeight - 20;

    // Button background
    ctx.fillStyle = '#95a5a6';
    ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);

    // Button border
    ctx.strokeStyle = '#7f8c8d';
    ctx.lineWidth = 2;
    ctx.strokeRect(buttonX, buttonY, buttonWidth, buttonHeight);

    // Button text
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = '#ecf0f1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Reset', buttonX + buttonWidth / 2, buttonY + buttonHeight / 2);

    // Reset text alignment
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
}

/**
 * Detects click on HUD buttons (reset, menu)
 * @param {number} canvasX - Click X coordinate
 * @param {number} canvasY - Click Y coordinate
 * @param {number} canvasWidth - Canvas width
 * @param {number} canvasHeight - Canvas height
 * @returns {'reset'|'menu'|null} Button clicked or null
 */
export function handleHUDClick(canvasX, canvasY, canvasWidth, canvasHeight) {
    // Reset button bounds
    const buttonWidth = 100;
    const buttonHeight = 40;
    const resetButtonX = canvasWidth - buttonWidth - 20;
    const resetButtonY = canvasHeight - buttonHeight - 20;

    // Check reset button
    if (
        canvasX >= resetButtonX &&
        canvasX <= resetButtonX + buttonWidth &&
        canvasY >= resetButtonY &&
        canvasY <= resetButtonY + buttonHeight
    ) {
        return 'reset';
    }

    return null;
}

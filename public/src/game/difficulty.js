/**
 * Difficulty configuration constants for puzzle generation
 */

export const DIFFICULTY_CONFIGS = {
    'Noob': {
        name: 'Noob',
        gridSize: 4,
        arrowCountMin: 3,
        arrowCountMax: 5,
        tanglingFactor: 0.2,
        maxMoves: 2
    },
    'Easy': {
        name: 'Easy',
        gridSize: 5,
        arrowCountMin: 5,
        arrowCountMax: 8,
        tanglingFactor: 0.3,
        maxMoves: 3
    },
    'Hard': {
        name: 'Hard',
        gridSize: 6,
        arrowCountMin: 8,
        arrowCountMax: 12,
        tanglingFactor: 0.5,
        maxMoves: 3
    },
    'Super Hard': {
        name: 'Super Hard',
        gridSize: 7,
        arrowCountMin: 12,
        arrowCountMax: 15,
        tanglingFactor: 0.7,
        maxMoves: 3
    },
    'Nightmare': {
        name: 'Nightmare',
        gridSize: 8,
        arrowCountMin: 15,
        arrowCountMax: 18,
        tanglingFactor: 0.8,
        maxMoves: 3
    },
    'WHAT THE F?': {
        name: 'WHAT THE F?',
        gridSize: 8,
        arrowCountMin: 18,
        arrowCountMax: 20,
        tanglingFactor: 0.9,
        maxMoves: 3
    }
};

/**
 * Gets difficulty configuration by name
 * @param {string} name - Difficulty name
 * @returns {Object} Difficulty configuration
 */
export function getDifficultyConfig(name) {
    return DIFFICULTY_CONFIGS[name] || DIFFICULTY_CONFIGS['Noob'];
}

/**
 * Gets all difficulty names in order
 * @returns {string[]} Array of difficulty names
 */
export function getAllDifficulties() {
    return Object.keys(DIFFICULTY_CONFIGS);
}

import { executeCompletenessCheck } from './completeness.js';
import { executeAccuracyCheck } from './accuracy.js';

/**
 * Execute a check based on its type
 * @param {Array} data - Array of records
 * @param {Object} check - Check configuration
 * @returns {Object} Check result
 */
export function executeCheck(data, check) {
  const { type } = check;

  try {
    switch (type) {
      case 'completeness':
        return executeCompletenessCheck(data, check);

      case 'accuracy':
        return executeAccuracyCheck(data, check);

      default:
        throw new Error(`Unsupported check type: ${type}`);
    }
  } catch (error) {
    return {
      passed: false,
      score: 0,
      details: {
        error: error.message
      }
    };
  }
}

export default { executeCheck };

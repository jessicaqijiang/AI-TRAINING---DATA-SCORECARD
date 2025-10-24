/**
 * Calculate overall score and status based on check results
 * @param {Array} checkResults - Array of check results with scores
 * @param {Object} thresholds - Scoring thresholds from config
 * @returns {Object} Overall score and status
 */
export function calculateScore(checkResults, thresholds) {
  if (!checkResults || checkResults.length === 0) {
    return {
      overall_score: 0,
      status: 'RED',
      checks_passed: 0,
      checks_failed: 0
    };
  }

  // Calculate average score across all checks
  const totalScore = checkResults.reduce((sum, result) => sum + result.score, 0);
  const overallScore = totalScore / checkResults.length;

  // Count passed/failed checks
  const checksPassed = checkResults.filter(r => r.passed).length;
  const checksFailed = checkResults.length - checksPassed;

  // Determine status based on thresholds
  const status = getStatus(overallScore, thresholds);

  return {
    overall_score: Math.round(overallScore * 10) / 10,
    status,
    checks_passed: checksPassed,
    checks_failed: checksFailed
  };
}

/**
 * Determine status based on score and thresholds
 * @param {number} score - Overall score percentage
 * @param {Object} thresholds - Threshold configuration
 * @returns {string} Status: GREEN, YELLOW, or RED
 */
export function getStatus(score, thresholds) {
  const { green = 95, yellow = 85 } = thresholds;

  if (score >= green) {
    return 'GREEN';
  } else if (score >= yellow) {
    return 'YELLOW';
  } else {
    return 'RED';
  }
}

/**
 * Get status emoji/symbol
 * @param {string} status - Status string
 * @returns {string} Status symbol
 */
export function getStatusSymbol(status) {
  const symbols = {
    'GREEN': '●',
    'YELLOW': '●',
    'RED': '●'
  };
  return symbols[status] || '○';
}

export default { calculateScore, getStatus, getStatusSymbol };

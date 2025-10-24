import winston from 'winston';

const { combine, timestamp, printf, colorize } = winston.format;

// Custom log format
const logFormat = printf(({ level, message, timestamp }) => {
  return `[${timestamp}] ${level}: ${message}`;
});

// Create Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  transports: [
    new winston.transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        logFormat
      )
    })
  ]
});

/**
 * Log the start of a scorecard run
 * @param {string} runId - Unique run identifier
 */
export function logRunStart(runId) {
  logger.info(`Starting scorecard run: ${runId}`);
}

/**
 * Log data loading
 * @param {string} sourceName - Name of data source
 * @param {string} path - File path
 */
export function logDataLoad(sourceName, path) {
  logger.info(`Loading data from ${sourceName}: ${path}`);
}

/**
 * Log check execution
 * @param {string} checkName - Name of the check
 */
export function logCheckStart(checkName) {
  logger.info(`Running check: ${checkName}`);
}

/**
 * Log check result
 * @param {string} checkName - Name of the check
 * @param {Object} result - Check result
 */
export function logCheckResult(checkName, result) {
  const { passed, score } = result;

  if (passed) {
    logger.info(`Check '${checkName}' PASSED (${score}%)`);
  } else {
    if (score < 85) {
      logger.error(`Check '${checkName}' FAILED (${score}%) - Status: RED`);
    } else {
      logger.warn(`Check '${checkName}' FAILED (${score}%) - Status: YELLOW`);
    }
  }
}

/**
 * Log overall score
 * @param {number} score - Overall score
 * @param {string} status - Status (GREEN/YELLOW/RED)
 */
export function logOverallScore(score, status) {
  const message = `Overall Score: ${score}% (${status})`;

  if (status === 'GREEN') {
    logger.info(message);
  } else if (status === 'YELLOW') {
    logger.warn(message);
  } else {
    logger.error(message);
  }
}

/**
 * Log run completion
 * @param {string} runId - Run identifier
 * @param {number} durationMs - Duration in milliseconds
 */
export function logRunComplete(runId, durationMs) {
  logger.info(`Scorecard run ${runId} completed in ${durationMs}ms`);
}

/**
 * Log errors
 * @param {string} message - Error message
 * @param {Error} error - Error object
 */
export function logError(message, error) {
  logger.error(`${message}: ${error.message}`);
}

export default logger;

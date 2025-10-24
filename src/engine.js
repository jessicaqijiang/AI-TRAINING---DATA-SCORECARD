import { loadConfig } from './config/loader.js';
import { readData } from './readers/index.js';
import { executeCheck } from './checks/index.js';
import { calculateScore } from './scoring/calculator.js';
import {
  logRunStart,
  logDataLoad,
  logCheckStart,
  logCheckResult,
  logOverallScore,
  logRunComplete,
  logError
} from './alerts/logger.js';
import store from './storage/memory-store.js';
import emailService from './alerts/email.js';

/**
 * Run a complete scorecard assessment
 * @returns {Promise<Object>} Assessment results
 */
export async function runScorecard() {
  const startTime = Date.now();
  const runId = `run_${Date.now()}`;

  try {
    // Log start
    logRunStart(runId);

    // Load configuration
    const config = loadConfig();

    // Load all data sources
    const dataSources = new Map();
    for (const source of config.data_sources) {
      logDataLoad(source.name, source.path);
      const data = await readData(source);
      dataSources.set(source.name, data);
    }

    // Execute all checks
    const checkResults = [];
    for (const check of config.checks) {
      logCheckStart(check.name);

      const sourceData = dataSources.get(check.source);
      if (!sourceData) {
        throw new Error(`Data source '${check.source}' not found for check '${check.name}'`);
      }

      const result = executeCheck(sourceData, check);

      checkResults.push({
        name: check.name,
        type: check.type,
        source: check.source,
        field: check.field,
        description: check.description || null,
        passed: result.passed,
        score: result.score,
        details: result.details
      });

      logCheckResult(check.name, result);
    }

    // Calculate overall score
    const scoreResult = calculateScore(checkResults, config.scoring.thresholds);
    logOverallScore(scoreResult.overall_score, scoreResult.status);

    // Calculate duration
    const duration = Date.now() - startTime;
    logRunComplete(runId, duration);

    // Prepare final result
    const finalResult = {
      timestamp: new Date().toISOString(),
      overall_score: scoreResult.overall_score,
      status: scoreResult.status,
      checks_passed: scoreResult.checks_passed,
      checks_failed: scoreResult.checks_failed,
      checks: checkResults,
      duration_ms: duration
    };

    // Store result
    store.store(runId, finalResult);

    // Send email alerts if configured
    if (config.alerts && config.alerts.email) {
      await emailService.sendAlert(
        { run_id: runId, ...finalResult },
        config.alerts.email
      );
    }

    return {
      run_id: runId,
      ...finalResult
    };
  } catch (error) {
    logError('Scorecard run failed', error);
    throw error;
  }
}

export default { runScorecard };

/**
 * In-memory storage for scorecard run results
 * Stores last 10 runs
 */
class MemoryStore {
  constructor(maxRuns = 10) {
    this.runs = new Map();
    this.maxRuns = maxRuns;
    this.runOrder = []; // Track insertion order
  }

  /**
   * Store a scorecard run result
   * @param {string} runId - Unique run identifier
   * @param {Object} result - Run result data
   */
  store(runId, result) {
    // Add timestamp if not present
    if (!result.timestamp) {
      result.timestamp = new Date().toISOString();
    }

    // Store the result
    this.runs.set(runId, result);
    this.runOrder.push(runId);

    // Remove oldest run if we exceed max
    if (this.runOrder.length > this.maxRuns) {
      const oldestRunId = this.runOrder.shift();
      this.runs.delete(oldestRunId);
    }
  }

  /**
   * Get a specific run by ID
   * @param {string} runId - Run identifier
   * @returns {Object|null} Run result or null if not found
   */
  get(runId) {
    return this.runs.get(runId) || null;
  }

  /**
   * Get all stored runs
   * @returns {Array} Array of all run results (most recent first)
   */
  getAll() {
    return [...this.runOrder]
      .reverse() // Most recent first
      .map(runId => ({
        run_id: runId,
        ...this.runs.get(runId)
      }));
  }

  /**
   * Get summary of all runs (without detailed check results)
   * @returns {Array} Array of run summaries
   */
  getAllSummaries() {
    return [...this.runOrder]
      .reverse()
      .map(runId => {
        const run = this.runs.get(runId);
        return {
          run_id: runId,
          timestamp: run.timestamp,
          overall_score: run.overall_score,
          status: run.status,
          checks_passed: run.checks_passed,
          checks_failed: run.checks_failed,
          duration_ms: run.duration_ms
        };
      });
  }

  /**
   * Check if a run exists
   * @param {string} runId - Run identifier
   * @returns {boolean} True if run exists
   */
  has(runId) {
    return this.runs.has(runId);
  }

  /**
   * Clear all stored runs
   */
  clear() {
    this.runs.clear();
    this.runOrder = [];
  }

  /**
   * Get the number of stored runs
   * @returns {number} Number of stored runs
   */
  count() {
    return this.runs.size;
  }
}

// Create singleton instance
const store = new MemoryStore();

export default store;

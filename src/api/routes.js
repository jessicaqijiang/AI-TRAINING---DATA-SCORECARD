import express from 'express';
import { runScorecard } from '../engine.js';
import store from '../storage/memory-store.js';

const router = express.Router();

/**
 * POST /api/scorecards/run
 * Trigger a new scorecard assessment
 */
router.post('/scorecards/run', async (req, res) => {
  try {
    const result = await runScorecard();

    res.json({
      run_id: result.run_id,
      status: 'completed',
      timestamp: result.timestamp,
      duration_ms: result.duration_ms,
      overall_score: result.overall_score,
      status_color: result.status
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to run scorecard',
      message: error.message
    });
  }
});

/**
 * GET /api/scorecards
 * Get all scorecard runs (summaries only)
 */
router.get('/scorecards', (req, res) => {
  try {
    const scorecards = store.getAllSummaries();

    res.json({
      count: scorecards.length,
      scorecards
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve scorecards',
      message: error.message
    });
  }
});

/**
 * GET /api/scorecards/:run_id
 * Get detailed results for a specific run
 */
router.get('/scorecards/:run_id', (req, res) => {
  try {
    const { run_id } = req.params;
    const result = store.get(run_id);

    if (!result) {
      return res.status(404).json({
        error: 'Scorecard run not found',
        run_id
      });
    }

    res.json({
      run_id,
      ...result
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve scorecard',
      message: error.message
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    stored_runs: store.count()
  });
});

export default router;

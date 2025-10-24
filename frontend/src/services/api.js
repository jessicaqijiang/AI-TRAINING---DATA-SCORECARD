const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Fetch all scorecard runs
 */
export async function getScorecards() {
  const response = await fetch(`${API_BASE_URL}/scorecards`);
  if (!response.ok) {
    throw new Error('Failed to fetch scorecards');
  }
  return response.json();
}

/**
 * Fetch a specific scorecard run by ID
 */
export async function getScorecard(runId) {
  const response = await fetch(`${API_BASE_URL}/scorecards/${runId}`);
  if (!response.ok) {
    throw new Error('Failed to fetch scorecard details');
  }
  return response.json();
}

/**
 * Trigger a new scorecard assessment
 */
export async function runScorecard() {
  const response = await fetch(`${API_BASE_URL}/scorecards/run`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error('Failed to run scorecard');
  }
  return response.json();
}

/**
 * Health check
 */
export async function getHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error('Health check failed');
  }
  return response.json();
}

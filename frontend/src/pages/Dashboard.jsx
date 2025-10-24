import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Play } from 'lucide-react';
import { getScorecards, runScorecard } from '../services/api';
import { formatDateTime, formatDuration, getStatusBgColor, getStatusIndicator } from '../utils/helpers';
import StatusBadge from '../components/StatusBadge';
import MetricCard from '../components/MetricCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const [scorecards, setScorecards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  const latestRun = scorecards[0];

  useEffect(() => {
    fetchScorecards();
  }, []);

  async function fetchScorecards() {
    try {
      setLoading(true);
      const data = await getScorecards();
      setScorecards(data.scorecards || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRunScorecard() {
    try {
      setRunning(true);
      await runScorecard();
      // Wait a moment then refresh
      setTimeout(() => {
        fetchScorecards();
        setRunning(false);
      }, 1000);
    } catch (err) {
      setError(err.message);
      setRunning(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card-elevated max-w-md text-center">
          <div className="text-status-red text-5xl mb-4">⚠</div>
          <h2 className="text-2xl font-bold text-navy mb-2">Error Loading Data</h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <button onClick={fetchScorecards} className="btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-navy text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">DATA QUALITY SCORECARD</h1>
              <p className="text-slate-400 text-sm mt-1">Automated Quality Monitoring</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={fetchScorecards}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors flex items-center gap-2"
                disabled={loading}
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <button
                onClick={handleRunScorecard}
                className="btn-primary flex items-center gap-2"
                disabled={running}
              >
                <Play className="w-4 h-4" />
                {running ? 'Running...' : 'Run New Assessment'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Overall Score Card */}
        {latestRun && (
          <div className="card-elevated mb-8 text-center">
            <h2 className="text-lg font-semibold text-slate-600 uppercase tracking-wide mb-4">
              Overall Data Quality Score
            </h2>
            <StatusBadge status={latestRun.status} score={latestRun.overall_score} />
            <p className="text-sm text-slate-500 mt-4">
              Last assessed: {formatDateTime(latestRun.timestamp)} • Duration: {formatDuration(latestRun.duration_ms)}
            </p>
          </div>
        )}

        {/* Metrics */}
        {latestRun && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <MetricCard
              label="Total Checks"
              value={latestRun.checks_passed + latestRun.checks_failed}
              description={`Across all data sources`}
            />
            <MetricCard
              label="Compliance Rate"
              value={`${((latestRun.checks_passed / (latestRun.checks_passed + latestRun.checks_failed)) * 100).toFixed(1)}%`}
              description={`${latestRun.checks_passed} of ${latestRun.checks_passed + latestRun.checks_failed} passed`}
            />
            <MetricCard
              label="Critical Issues"
              value={latestRun.checks_failed}
              description="Require attention"
              className={latestRun.checks_failed > 0 ? 'border-status-red border-2' : ''}
            />
          </div>
        )}

        {/* Recent Assessment History */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-navy">Recent Assessment History</h2>
            <Link to="/history" className="text-accent hover:text-accent-hover text-sm font-semibold">
              View All History →
            </Link>
          </div>

          {scorecards.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-navy mb-2">No Assessments Yet</h3>
              <p className="text-slate-600 mb-6">Run your first data quality check to get started</p>
              <button onClick={handleRunScorecard} className="btn-primary" disabled={running}>
                <Play className="w-4 h-4 inline mr-2" />
                Run First Assessment
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Run ID
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Timestamp
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Result
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {scorecards.slice(0, 5).map((run) => (
                    <tr
                      key={run.run_id}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                      onClick={() => window.location.href = `/scorecard/${run.run_id}`}
                    >
                      <td className="px-4 py-3 text-sm font-mono text-slate-600">
                        #{run.run_id.replace('run_', '')}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">
                        {formatDateTime(run.timestamp)}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-navy">
                        {run.overall_score}%
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xl ${getStatusBgColor(run.status).replace('bg-', 'text-')}`}>
                          {getStatusIndicator(run.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">
                        {run.checks_passed}/{run.checks_passed + run.checks_failed} ✓
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

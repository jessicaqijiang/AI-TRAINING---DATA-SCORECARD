import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { getScorecard } from '../services/api';
import { formatDateTime, formatDuration, getStatusBgColor, getStatusIndicator } from '../utils/helpers';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ScorecardDetail() {
  const { runId } = useParams();
  const [scorecard, setScorecard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchScorecard();
  }, [runId]);

  async function fetchScorecard() {
    try {
      setLoading(true);
      const data = await getScorecard(runId);
      setScorecard(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingSpinner size="lg" />;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card-elevated max-w-md text-center">
          <div className="text-status-red text-5xl mb-4">⚠</div>
          <h2 className="text-2xl font-bold text-navy mb-2">Scorecard Not Found</h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <Link to="/" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!scorecard) return null;

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-navy text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <Link to="/" className="flex items-center gap-2 text-slate-300 hover:text-white mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold">ASSESSMENT DETAILS</h1>
          <p className="text-slate-400 text-sm mt-1">
            Run #{runId.replace('run_', '')} • {formatDateTime(scorecard.timestamp)} • Completed in {formatDuration(scorecard.duration_ms)}
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Overall Score */}
        <div className="card-elevated mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-600 mb-4">Overall Quality Score</h2>
              <StatusBadge status={scorecard.status} score={scorecard.overall_score} />
              <p className="text-sm text-slate-600 mt-4">
                {scorecard.checks_passed} Passed • {scorecard.checks_failed} Failed
              </p>
            </div>
            <button className="btn-secondary flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>

        {/* Validation Results */}
        <div className="card">
          <h2 className="text-lg font-semibold text-navy mb-6">Validation Results by Check</h2>

          <div className="space-y-6">
            {scorecard.checks.map((check) => (
              <div
                key={check.name}
                className={`border-l-4 p-6 rounded-r-lg ${
                  check.passed ? 'border-status-green bg-green-50' :
                  check.score >= 85 ? 'border-status-yellow bg-yellow-50' :
                  'border-status-red bg-red-50'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`text-2xl ${getStatusBgColor(check.passed ? 'GREEN' : check.score >= 85 ? 'YELLOW' : 'RED').replace('bg-', 'text-')}`}>
                      {getStatusIndicator(check.passed ? 'GREEN' : check.score >= 85 ? 'YELLOW' : 'RED')}
                    </span>
                    <h3 className="text-lg font-semibold text-navy">{check.name}</h3>
                  </div>
                  <div className="text-2xl font-bold text-navy">{check.score}%</div>
                </div>

                <div className="text-sm text-slate-700 mb-4">
                  <span className="font-semibold">{check.type === 'completeness' ? 'Completeness' : 'Accuracy'} Validation</span>
                  {' • '}
                  <span>{check.source}</span>
                  {' • '}
                  <span>Field: {check.field}</span>
                </div>

                {check.description && (
                  <p className="text-sm text-slate-600 mb-4">{check.description}</p>
                )}

                <div className="bg-white rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Records:</span>
                    <span className="font-semibold text-navy">{check.details.total_records}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Valid Records:</span>
                    <span className="font-semibold text-status-green">{check.details.valid_records} ({check.score}%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Invalid Records:</span>
                    <span className="font-semibold text-status-red">{check.details.invalid_records}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
                    <span className="text-slate-600">Expected Threshold:</span>
                    <span className="font-semibold text-navy">≥ {check.details.threshold}%</span>
                  </div>
                  {!check.passed && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Result:</span>
                      <span className="font-semibold text-status-red">
                        ⚠ BELOW TARGET ({(check.score - check.details.threshold).toFixed(1)}%)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

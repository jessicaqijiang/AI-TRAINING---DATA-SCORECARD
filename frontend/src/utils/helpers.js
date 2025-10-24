/**
 * Get status color class based on status string
 */
export function getStatusColor(status) {
  const colors = {
    GREEN: 'text-status-green',
    YELLOW: 'text-status-yellow',
    RED: 'text-status-red',
  };
  return colors[status] || 'text-slate-400';
}

/**
 * Get status background color class
 */
export function getStatusBgColor(status) {
  const colors = {
    GREEN: 'bg-status-green',
    YELLOW: 'bg-status-yellow',
    RED: 'bg-status-red',
  };
  return colors[status] || 'bg-slate-400';
}

/**
 * Get status indicator (circle)
 */
export function getStatusIndicator(status) {
  return '●';
}

/**
 * Format date/time
 */
export function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format duration in ms to human readable
 */
export function formatDuration(ms) {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Format percentage
 */
export function formatPercent(value) {
  return `${value.toFixed(1)}%`;
}

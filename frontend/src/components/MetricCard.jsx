export default function MetricCard({ label, value, description, className = '' }) {
  return (
    <div className={`card text-center ${className}`}>
      <div className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-2">
        {label}
      </div>
      <div className="text-4xl font-semibold text-navy mb-2">
        {value}
      </div>
      {description && (
        <div className="text-sm text-slate-500">
          {description}
        </div>
      )}
    </div>
  );
}

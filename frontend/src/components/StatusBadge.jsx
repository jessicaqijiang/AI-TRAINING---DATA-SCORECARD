import { getStatusBgColor, getStatusIndicator } from '../utils/helpers';

export default function StatusBadge({ status, score }) {
  const bgColor = getStatusBgColor(status);
  const indicator = getStatusIndicator(status);

  return (
    <div className="flex items-center gap-2">
      <span className={`text-2xl ${bgColor.replace('bg-', 'text-')}`}>
        {indicator}
      </span>
      <span className="text-3xl font-light text-navy">{score}%</span>
      <span className={`px-3 py-1 rounded-md text-sm font-semibold text-white ${bgColor}`}>
        {status}
      </span>
    </div>
  );
}

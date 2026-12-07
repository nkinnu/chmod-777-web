import {Link} from 'react-router';

/**
 * Displays a compact KPI statistic card for role dashboards.
 *
 * @param {Object} props - Component props.
 * @param {string} props.label - Metric title.
 * @param {string | number} props.value - Primary numeric or formatted value.
 * @param {string} [props.detail] - Supporting context line.
 * @param {string} [props.badge] - Optional accent pill (e.g. '+34 kk').
 * @param {string} [props.to] - Optional route link for drilling into details.
 * @returns StatCard component.
 */
function StatCard({label, value, detail, badge, to}) {
  const content = (
    <div className="flex h-full flex-col justify-between rounded-xl border border-black/5 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        {badge && (
          <span className="rounded-full bg-primary/40 px-2.5 py-0.5 text-xs font-bold text-dark">
            {badge}
          </span>
        )}
      </div>

      <p className="mt-3 text-3xl font-bold tabular-nums text-dark">{value}</p>

      {detail && <p className="mt-1.5 text-xs text-gray-500">{detail}</p>}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full">
        {content}
      </Link>
    );
  }

  return content;
}

export default StatCard;

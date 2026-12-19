import { Award, CalendarClock, Layers, Send, XCircle } from 'lucide-react';

const EMPTY_STATS = {
  total: 0,
  applied: 0,
  interview: 0,
  selected: 0,
  rejected: 0,
  internships: 0,
  jobs: 0,
  interviewRate: 0,
  selectionRate: 0,
};

export function StatsDashboard({ stats = EMPTY_STATS }) {
  const s = { ...EMPTY_STATS, ...stats };
  const total = s.total || 0;

  const pct = (value) => (total > 0 ? `${(value / total) * 100}%` : '0%');

  const cards = [
    {
      label: 'Total Tracked',
      value: s.total,
      sub: `${s.internships} internships · ${s.jobs} jobs`,
      icon: Layers,
    },
    {
      label: 'Applied',
      value: s.applied,
      sub: 'Awaiting response',
      icon: Send,
    },
    {
      label: 'Interview',
      value: s.interview,
      sub: `${s.interviewRate}% progression rate`,
      icon: CalendarClock,
    },
    {
      label: 'Selected',
      value: s.selected,
      sub: `${s.selectionRate}% offer rate`,
      icon: Award,
    },
    {
      label: 'Rejected',
      value: s.rejected,
      sub: 'Closed outcomes',
      icon: XCircle,
    },
  ];

  return (
    <section className="stats-section" aria-label="Application statistics">
      {total === 0 ? (
        <div className="empty-state" role="note">
          <p>
            No applications tracked yet. Add an application to see statistics.
          </p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  className="stat-card"
                  key={card.label}
                  role="region"
                  aria-label={`${card.label} : ${card.value}`}
                >
                  <div className="stat-top">
                    <span>{card.label}</span>
                    <Icon size={16} aria-hidden="true" />
                  </div>
                  <div className="stat-value">{card.value}</div>
                  <div className="stat-sub">{card.sub}</div>
                </div>
              );
            })}
          </div>

          <div className="pipeline-card">
            <div className="pipeline-header">
              <strong>Pipeline Distribution</strong>
              <div className="pipeline-metrics">
                <span>
                  Interview Rate: <strong>{s.interviewRate}%</strong>
                </span>
                <span>
                  Selection Rate: <strong>{s.selectionRate}%</strong>
                </span>
              </div>
            </div>
            <div className="pipeline-bar" role="img" aria-label="Application status breakdown">
              <div
                className="pipeline-seg-applied"
                style={{ width: pct(s.applied) }}
                title={`Applied: ${s.applied}`}
              />
              <div
                className="pipeline-seg-interview"
                style={{ width: pct(s.interview) }}
                title={`Interview: ${s.interview}`}
              />
              <div
                className="pipeline-seg-selected"
                style={{ width: pct(s.selected) }}
                title={`Selected: ${s.selected}`}
              />
              <div
                className="pipeline-seg-rejected"
                style={{ width: pct(s.rejected) }}
                title={`Rejected: ${s.rejected}`}
              />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
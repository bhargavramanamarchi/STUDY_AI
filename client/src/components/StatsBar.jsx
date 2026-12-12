export default function StatsBar({ stats }) {
  const items = [
    { label: "Total", value: stats?.total ?? 0, tone: "neutral" },
    { label: "Pending", value: stats?.pending ?? 0, tone: "pending" },
    { label: "In-Progress", value: stats?.inProgress ?? 0, tone: "progress" },
    { label: "Completed", value: stats?.completed ?? 0, tone: "completed" },
  ];

  return (
    <section className="stats-bar" aria-label="Task summary statistics">
      {items.map((item) => (
        <div key={item.label} className={`stats-bar-card tone-${item.tone}`}>
          <span className="stats-bar-label">{item.label}</span>
          <strong className="stats-bar-value">{item.value}</strong>
        </div>
      ))}
    </section>
  );
}

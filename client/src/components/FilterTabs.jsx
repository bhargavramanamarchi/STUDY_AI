const TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "in-progress", label: "In-Progress" },
  { id: "completed", label: "Completed" },
];

export default function FilterTabs({ activeFilter, onFilterChange, counts }) {
  return (
    <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
      {TABS.map((tab) => {
        const isActive = activeFilter === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`filter-tab${isActive ? " active" : ""}`}
            onClick={() => onFilterChange(tab.id)}
          >
            <span>{tab.label}</span>
            <span className="filter-tab-count">{counts[tab.id] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}

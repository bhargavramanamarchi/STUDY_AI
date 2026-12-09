import { useTasks } from "../context/TaskContext";

const TABS = [
  { id: "all", label: "All", statKey: "total" },
  { id: "pending", label: "Pending", statKey: "pending" },
  { id: "in-progress", label: "In-Progress", statKey: "inProgress" },
  { id: "completed", label: "Completed", statKey: "completed" },
];

export default function FilterTabs() {
  const { filter, setFilter, stats } = useTasks();

  return (
    <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
      {TABS.map((tab) => {
        const isActive = filter === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`filter-tab${isActive ? " active" : ""}`}
            onClick={() => setFilter(tab.id)}
          >
            <span>{tab.label}</span>
            <span className="filter-tab-count">{stats[tab.statKey] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}

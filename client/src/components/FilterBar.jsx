import { useTasks } from "../context/TaskContext";
import FilterTabs from "./FilterTabs";
import SearchBar from "./SearchBar";

export default function FilterBar() {
  const { priorityFilter, setPriorityFilter, sortBy, setSortBy } = useTasks();

  return (
    <div className="toolbar filter-bar">
      <SearchBar />

      <div className="filter-bar-row">
        <FilterTabs />

        <div className="filter-controls">
          <select
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort tasks"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority">By Priority</option>
          </select>
        </div>
      </div>
    </div>
  );
}

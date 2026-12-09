import { useEffect, useState } from "react";
import { useTasks } from "../context/TaskContext";

export default function SearchBar() {
  const { searchQuery, setSearchQuery } = useTasks();
  const [query, setQuery] = useState(searchQuery);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setSearchQuery(query);
    }, 250);

    return () => clearTimeout(timerId);
  }, [query, setSearchQuery]);

  return (
    <div className="search-bar">
      <svg
        className="search-icon"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M14.5 14.5L18 18M16.5 9.5a7 7 0 11-14 0 7 7 0 0114 0z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>

      <input
        type="text"
        className="search-input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search tasks by title or subject..."
        aria-label="Search tasks"
      />

      {query && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={() => setQuery("")}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
}

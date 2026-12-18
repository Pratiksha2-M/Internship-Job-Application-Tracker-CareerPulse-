import { Search, X } from 'lucide-react';

const STATUS_OPTIONS = ['All', 'Applied', 'Interview', 'Selected', 'Rejected'];

export function FilterBar({ filters, onChange, onReset }) {
  const hasActiveFilters =
    Boolean(filters.search) || filters.status !== 'All' || filters.type !== 'All';

  return (
    <section className="filter-card" aria-label="Search and filter applications">
      <div className="filter-row">
        <div className="search-box">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search by company, role, location, or notes..."
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            aria-label="Search applications"
          />
          {filters.search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onChange({ search: '' })}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filter-selects">
          <select
            aria-label="Filter by type"
            value={filters.type}
            onChange={(e) => onChange({ type: e.target.value })}
          >
            <option value="All">All Types</option>
            <option value="Internship">Internship</option>
            <option value="Job">Job</option>
          </select>

          <select
            aria-label="Sort applications"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="company">Company (A–Z)</option>
          </select>

          {hasActiveFilters && (
            <button type="button" className="btn btn-secondary" onClick={onReset}>
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="status-pills" role="group" aria-label="Filter by status">
        {STATUS_OPTIONS.map((status) => (
          <button
            key={status}
            type="button"
            className={`status-pill ${filters.status === status ? 'active' : ''}`}
            onClick={() => onChange({ status })}
          >
            {status}
          </button>
        ))}
      </div>
    </section>
  );
}

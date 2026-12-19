import { Briefcase, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';

const STATUS_VALUES = ['Applied', 'Interview', 'Selected', 'Rejected'];

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ApplicationList({
  applications,
  loading,
  hasActiveFilters,
  onAddClick,
  onResetFilters,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  if (loading) {
    return (
      <div className="table-card empty-state">
        <p>Loading your applications...</p>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="table-card empty-state">
        <Briefcase size={34} />
        <h3>{hasActiveFilters ? 'No matching applications' : 'No applications tracked yet'}</h3>
        <p>
          {hasActiveFilters
            ? 'Try clearing or adjusting your search and status filters.'
            : 'Start by adding your first internship or job application to track progress.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            <Plus size={16} />
            Add First Application
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Company &amp; Role</th>
              <th>Type</th>
              <th>Location &amp; Mode</th>
              <th>Applied</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app._id}>
                <td>
                  <div className="company-cell">{app.company}</div>
                  <div className="role-sub">
                    {app.role}
                    {app.compensation ? ` · ${app.compensation}` : ''}
                    {app.notes && app.notes.length > 0 && (
                      <div className="notes-preview" style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>
                        {app.notes.length > 50 ? app.notes.substring(0, 50) + '...' : app.notes}
                      </div>
                    )}
                  </div>
                </td>
                <td>
                  <span className="badge badge-neutral">{app.type}</span>
                </td>
                <td>
                  <div>{app.location || 'Unspecified'}</div>
                  <div className="role-sub">{app.workMode}</div>
                </td>
                <td>{formatDate(app.appliedDate)}</td>
                <td>
                  <select
                    aria-label={`Update status for ${app.company} ${app.role}`}
                    className={`inline-status-select ${app.status.toLowerCase()}`}
                    value={app.status}
                    onChange={(e) => onStatusChange(app._id, e.target.value)}
                  >
                    {STATUS_VALUES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <div className="row-actions">
                    {app.jobUrl && (
                      <a
                        className="icon-btn"
                        href={app.jobUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Open job posting"
                        aria-label={`Open job posting for ${app.company}`}
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onEdit(app)}
                      title="Edit application"
                      aria-label={`Edit ${app.company} ${app.role}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => onDelete(app)}
                      title="Delete application"
                      aria-label={`Delete ${app.company} ${app.role}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

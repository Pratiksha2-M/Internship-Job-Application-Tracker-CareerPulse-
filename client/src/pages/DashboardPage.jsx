import { useCallback, useEffect, useState } from 'react';
import { applicationsApi } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { StatsDashboard } from '../components/StatsDashboard.jsx';
import { FilterBar } from '../components/FilterBar.jsx';
import { ApplicationList } from '../components/ApplicationList.jsx';
import { ApplicationModal } from '../components/ApplicationModal.jsx';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal.jsx';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  type: 'All',
  sort: 'newest',
};

export function DashboardPage() {
  const { token, user, logout } = useAuth();
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(undefined);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationsApi.list(token, filters);
      setApplications(data.applications || []);
      setStats(data.stats);
    } catch (err) {
      setError(err.message || 'Failed to load applications.');
    } finally {
      setLoading(false);
    }
  }, [token, filters]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  function handleFilterChange(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  function openCreateModal() {
    setEditingApp(null);
    setModalOpen(true);
  }

  function openEditModal(app) {
    setEditingApp(app);
    setModalOpen(true);
  }

  async function handleSaveApplication(payload) {
    if (editingApp?._id) {
      await applicationsApi.update(token, editingApp._id, payload);
      setBanner('Application updated.');
    } else {
      await applicationsApi.create(token, payload);
      setBanner('Application added.');
    }
    await loadApplications();
  }

  async function handleInlineStatusChange(id, nextStatus) {
    try {
      await applicationsApi.patch(token, id, { status: nextStatus });
      setBanner(`Status updated to ${nextStatus}.`);
      await loadApplications();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await applicationsApi.remove(token, deleteTarget._id);
      setDeleteTarget(null);
      setBanner('Application deleted.');
      await loadApplications();
    } catch (err) {
      setError(err.message || 'Failed to delete application.');
    } finally {
      setDeleting(false);
    }
  }

  const hasActiveFilters =
    Boolean(filters.search) || filters.status !== 'All' || filters.type !== 'All';

  return (
    <>
      <Navbar user={user} onAddClick={openCreateModal} onLogout={logout} />

      <main className="container main-content">
        <div className="page-header">
          <div>
            <h1>Application Dashboard</h1>
            <p>Monitor your internship and full-time job pipeline in one place.</p>
          </div>
        </div>

        {banner && (
          <div className="alert-success" role="status">
            <span>{banner}</span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setBanner('')}
              aria-label="Dismiss message"
            >
              Dismiss
            </button>
          </div>
        )}

        {error && <div className="alert-error">{error}</div>}

        <StatsDashboard stats={stats} />

        <FilterBar
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        <ApplicationList
          applications={applications}
          loading={loading}
          hasActiveFilters={hasActiveFilters}
          onAddClick={openCreateModal}
          onResetFilters={handleResetFilters}
          onEdit={openEditModal}
          onDelete={setDeleteTarget}
          onStatusChange={handleInlineStatusChange}
        />
      </main>

      <ApplicationModal
        isOpen={modalOpen}
        application={editingApp}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveApplication}
      />

      <DeleteConfirmModal
        application={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />
    </>
  );
}

import { X } from 'lucide-react';

export function DeleteConfirmModal({ application, onCancel, onConfirm, deleting }) {
  if (!application) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="del-modal-title">
      <div className="modal-card small">
        <div className="modal-header">
          <h2 id="del-modal-title">Delete Application</h2>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.925rem' }}>
          Are you sure you want to remove <strong>{application.role}</strong> at{' '}
          <strong>{application.company}</strong>? This action cannot be undone.
        </p>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

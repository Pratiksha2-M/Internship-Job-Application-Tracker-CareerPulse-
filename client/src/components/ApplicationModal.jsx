import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

function toDateInputValue(value) {
  if (!value) {
    return new Date().toISOString().slice(0, 10);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

function getInitialForm(application) {
  if (!application) {
    return {
      company: '',
      role: '',
      type: 'Internship',
      status: 'Applied',
      workMode: 'Remote',
      location: '',
      appliedDate: new Date().toISOString().slice(0, 10),
      compensation: '',
      jobUrl: '',
      notes: '',
    };
  }
  return {
    company: application.company || '',
    role: application.role || '',
    type: application.type || 'Internship',
    status: application.status || 'Applied',
    workMode: application.workMode || 'Remote',
    location: application.location || '',
    appliedDate: toDateInputValue(application.appliedDate),
    compensation: application.compensation || '',
    jobUrl: application.jobUrl || '',
    notes: application.notes || '',
  };
}

function validateForm(form) {
  const errors = {};
  if (form.company.trim().length < 2) {
    errors.company = 'Company name must be at least 2 characters.';
  }
  if (form.role.trim().length < 2) {
    errors.role = 'Role title must be at least 2 characters.';
  }
  if (form.jobUrl.trim()) {
    try {
      const parsed = new URL(form.jobUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.jobUrl = 'URL must start with http:// or https://.';
      }
    } catch {
      errors.jobUrl = 'Please enter a valid URL (e.g., https://company.com/job).';
    }
  }
  return errors;
}

export function ApplicationModal({ isOpen, application, onClose, onSave }) {
  const [form, setForm] = useState(() => getInitialForm(application));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialForm(application));
      setErrors({});
      setSubmitError('');
      setSaving(false);
    }
  }, [isOpen, application]);

  if (!isOpen) return null;

  const isEditing = Boolean(application?._id);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    const clientErrors = validateForm(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim(),
        compensation: form.compensation.trim(),
        jobUrl: form.jobUrl.trim(),
        notes: form.notes.trim(),
      });
      onClose();
    } catch (err) {
      setSubmitError(err.message || 'Could not save application.');
      if (err.errors) {
        setErrors(err.errors);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="app-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="app-modal-title">
            {isEditing ? 'Edit Application' : 'Add New Application'}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {submitError && <div className="alert-error">{submitError}</div>}

          <div className="form-grid">
            <div className="field">
              <label htmlFor="app-company">Company *</label>
              <input
                id="app-company"
                type="text"
                value={form.company}
                onChange={(e) => updateField('company', e.target.value)}
                placeholder="e.g., Stripe"
                className={errors.company ? 'has-error' : ''}
              />
              {errors.company && <span className="field-error">{errors.company}</span>}
            </div>

            <div className="field">
              <label htmlFor="app-role">Role / Position *</label>
              <input
                id="app-role"
                type="text"
                value={form.role}
                onChange={(e) => updateField('role', e.target.value)}
                placeholder="e.g., Software Engineering Intern"
                className={errors.role ? 'has-error' : ''}
              />
              {errors.role && <span className="field-error">{errors.role}</span>}
            </div>

            <div className="field">
              <label htmlFor="app-type">Application Type</label>
              <select
                id="app-type"
                value={form.type}
                onChange={(e) => updateField('type', e.target.value)}
              >
                <option value="Internship">Internship</option>
                <option value="Job">Job</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="app-status">Status</label>
              <select
                id="app-status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="app-workmode">Work Mode</label>
              <select
                id="app-workmode"
                value={form.workMode}
                onChange={(e) => updateField('workMode', e.target.value)}
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Onsite">Onsite</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="app-date">Applied Date</label>
              <input
                id="app-date"
                type="date"
                value={form.appliedDate}
                onChange={(e) => updateField('appliedDate', e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="app-location">Location</label>
              <input
                id="app-location"
                type="text"
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="e.g., Bengaluru, India"
              />
            </div>

            <div className="field">
              <label htmlFor="app-comp">Stipend / Salary</label>
              <input
                id="app-comp"
                type="text"
                value={form.compensation}
                onChange={(e) => updateField('compensation', e.target.value)}
                placeholder="e.g., ₹40,000/mo or $120k"
              />
            </div>

            <div className="field full">
              <label htmlFor="app-url">Job Posting URL</label>
              <input
                id="app-url"
                type="url"
                value={form.jobUrl}
                onChange={(e) => updateField('jobUrl', e.target.value)}
                placeholder="https://careers.example.com/job/123"
                className={errors.jobUrl ? 'has-error' : ''}
              />
              {errors.jobUrl && <span className="field-error">{errors.jobUrl}</span>}
            </div>

            <div className="field full">
              <label htmlFor="app-notes">Notes</label>
              <textarea
                id="app-notes"
                rows={3}
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Referral details, interview rounds, recruiter contact..."
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

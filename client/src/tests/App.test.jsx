import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';

describe('CareerPulse Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('validates login and registration inputs before calling API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();

    render(<App />);

    // Submit empty login form
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 6 characters.')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    // Switch to register mode and verify name validation
    await user.click(screen.getByRole('tab', { name: 'Register' }));
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByText('Name must be at least 2 characters.')).toBeInTheDocument();
  });

  it('logs in, renders dashboard stats, searches/filters, and adds an application', async () => {
    const sampleApps = [
      {
        _id: 'app-1',
        company: 'Acme Cloud',
        role: 'Frontend Intern',
        type: 'Internship',
        status: 'Applied',
        workMode: 'Remote',
        location: 'Bengaluru',
        appliedDate: '2026-12-10T00:00:00.000Z',
        compensation: '$1,500/mo',
      },
      {
        _id: 'app-2',
        company: 'Vertex Labs',
        role: 'Backend Engineer',
        type: 'Job',
        status: 'Interview',
        workMode: 'Hybrid',
        location: 'Hyderabad',
        appliedDate: '2026-12-12T00:00:00.000Z',
        compensation: '$95,000/yr',
      },
    ];

    const stats = {
      total: 2,
      applied: 1,
      interview: 1,
      selected: 0,
      rejected: 0,
      internships: 1,
      jobs: 1,
      interviewRate: 50,
      selectionRate: 0,
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options = {}) => {
      const target = String(url);
      if (target.endsWith('/auth/login')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            token: 'fake-jwt',
            user: { id: 'u1', name: 'Aarav Patel', email: 'aarav@example.com' },
          }),
        };
      }
      if (target.endsWith('/auth/me')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'u1', name: 'Aarav Patel', email: 'aarav@example.com' },
          }),
        };
      }
      if (target.includes('/applications') && (!options.method || options.method === 'GET')) {
        const filtered = target.includes('status=Interview')
          ? sampleApps.filter((a) => a.status === 'Interview')
          : sampleApps;
        return {
          ok: true,
          status: 200,
          json: async () => ({ applications: filtered, stats }),
        };
      }
      if (target.endsWith('/applications') && options.method === 'POST') {
        const body = JSON.parse(options.body);
        const created = { _id: 'app-3', ...body };
        sampleApps.unshift(created);
        stats.total += 1;
        stats.applied += 1;
        return {
          ok: true,
          status: 201,
          json: async () => ({ application: created }),
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });

    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Email Address'), 'aarav@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByText('Application Dashboard')).toBeInTheDocument();
    });

    expect(screen.getByText('Acme Cloud')).toBeInTheDocument();
    expect(screen.getByText('Vertex Labs')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();

    // Filter by Interview status pill
    await user.click(screen.getByRole('button', { name: 'Interview' }));
    await waitFor(() => {
      expect(screen.queryByText('Acme Cloud')).not.toBeInTheDocument();
      expect(screen.getByText('Vertex Labs')).toBeInTheDocument();
    });

    // Reset filters and open Add Application modal
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await user.click(screen.getByRole('button', { name: 'Add Application' }));

    // Validate required modal fields first
    const submitButtons = screen.getAllByRole('button', { name: 'Add Application' });
    await user.click(submitButtons[submitButtons.length - 1]);
    expect(screen.getByText('Company name must be at least 2 characters.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Company *'), 'Nova Systems');
    await user.type(screen.getByLabelText('Role / Position *'), 'Full Stack Intern');
    await user.click(submitButtons[submitButtons.length - 1]);

    await waitFor(() => {
      expect(screen.getByText('Nova Systems')).toBeInTheDocument();
    });
  });

  it('deletes an application via DeleteConfirmModal', async () => {
    const sampleApps = [];

    const stats = {
      total: 0,
      applied: 0,
      interview: 0,
      selected: 0,
      rejected: 0,
      internships: 0,
      jobs: 0,
      interviewRate: 0,
      selectionRate: 0,
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options = {}) => {
      const target = String(url);
      if (target.endsWith('/auth/login')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            token: 'fake-jwt',
            user: { id: 'u1', name: 'Aarav Patel', email: 'aarav@example.com' },
          }),
        };
      }
      if (target.endsWith('/auth/me')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            user: { id: 'u1', name: 'Aarav Patel', email: 'aarav@example.com' },
          }),
        };
      }
      if (target.includes('/applications') && (!options.method || options.method === 'GET')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ applications: sampleApps, stats }),
        };
      }
      if (target.endsWith('/applications') && options.method === 'POST') {
        const body = JSON.parse(options.body);
        const created = { _id: 'app-new', ...body };
        sampleApps.unshift(created);
        stats.total += 1;
        stats.applied += 1;
        return {
          ok: true,
          status: 201,
          json: async () => ({ application: created }),
        };
      }
      if (target.match(/\/applications\/[^/]+$/) && options.method === 'DELETE') {
        const id = target.split('/').pop();
        const index = sampleApps.findIndex((a) => a._id === id);
        if (index !== -1) {
          sampleApps.splice(index, 1);
          stats.total -= 1;
        }
        return { ok: true, status: 200, json: async () => ({}) };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });

    const user = userEvent.setup();

    render(<App />);

    await user.type(screen.getByLabelText('Email Address'), 'aarav@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => expect(screen.getByText('Application Dashboard')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Add Application' }));

    const submitButtons = screen.getAllByRole('button', { name: 'Add Application' });
    await user.click(submitButtons[submitButtons.length - 1]);
    await user.type(screen.getByLabelText('Company *'), 'Temp App');
    await user.type(screen.getByLabelText('Role / Position *'), 'Temporary Role');
    await user.click(submitButtons[submitButtons.length - 1]);

    await waitFor(() => expect(screen.getByText('Temp App')).toBeInTheDocument());

    const deleteButtons = screen.getAllByTitle('Delete application');
    expect(deleteButtons.length).toBeGreaterThanOrEqual(1);
    await user.click(deleteButtons[deleteButtons.length - 1]);

    expect(screen.getByText(/Delete Application/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByText('Temp App')).not.toBeInTheDocument());
  });
});

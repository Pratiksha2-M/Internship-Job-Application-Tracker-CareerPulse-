import { Briefcase, LogOut, Plus } from 'lucide-react';

export function Navbar({ user, onAddClick, onLogout }) {
  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">
            <Briefcase size={18} />
          </span>
          <span>CareerPulse</span>
        </div>

        <div className="navbar-actions">
          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            <Plus size={16} />
            Add Application
          </button>

          <div className="user-pill" title={user?.email}>
            <span className="user-avatar">{initials}</span>
            <span className="user-name">{user?.name}</span>
          </div>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={onLogout}
            aria-label="Log out"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

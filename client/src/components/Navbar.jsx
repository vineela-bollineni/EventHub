import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

export default function Navbar({ isAdmin, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="text-lg font-bold text-blue-600 tracking-tight">
          EventHub
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-2">
          {isAdmin ? (
            <>
              <NavLink to="/admin" end className={navLinkClass}>Dashboard</NavLink>
              <NavLink to="/admin/events/new" className={navLinkClass}>+ Create Event</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end className={navLinkClass}>Browse Events</NavLink>
              <NavLink to="/lookup" className={navLinkClass}>Check Registration</NavLink>
            </>
          )}
        </nav>

        {/* Right Auth Action */}
        <div className="hidden md:flex items-center gap-3">
          {isAdmin ? (
            <button onClick={onLogout} className="btn-secondary">
              Log out
            </button>
          ) : (
            <Link to="/admin/login" className="btn-secondary">
              Admin Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Toggle navigation menu"
        >
          ☰
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-2">
          {isAdmin ? (
            <>
              <NavLink to="/admin" end onClick={() => setMenuOpen(false)} className={navLinkClass}>Dashboard</NavLink>
              <NavLink to="/admin/events/new" onClick={() => setMenuOpen(false)} className={navLinkClass}>+ Create Event</NavLink>
              <button onClick={() => { setMenuOpen(false); onLogout(); }} className="btn-secondary text-left mt-2">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/" end onClick={() => setMenuOpen(false)} className={navLinkClass}>Browse Events</NavLink>
              <NavLink to="/lookup" onClick={() => setMenuOpen(false)} className={navLinkClass}>Check Registration</NavLink>
              <Link to="/admin/login" onClick={() => setMenuOpen(false)} className="btn-secondary text-center mt-2">
                Admin Login
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
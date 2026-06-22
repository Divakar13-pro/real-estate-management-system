import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const styles = `
.navbar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 200;
  height: var(--nav-h);
  background: rgba(11,11,11,0.95);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 2rem;
}
.nav-logo {
  font-family: 'Playfair Display', serif;
  font-size: 20px; color: var(--gold);
  letter-spacing: 0.1em; text-transform: uppercase;
}
.nav-logo span { color: var(--text); font-weight: 400; }
.nav-center { display: flex; gap: 0; }
.nav-link {
  display: flex; align-items: center; gap: 7px;
  padding: 8px 16px; font-size: 13px;
  color: var(--muted); border-radius: var(--r);
  transition: all .2s; text-decoration: none;
  letter-spacing: 0.03em;
}
.nav-link:hover { color: var(--text); background: rgba(255,255,255,0.04); opacity: 1; }
.nav-link.active { color: var(--gold); background: rgba(201,168,76,0.08); }
.nav-right { display: flex; align-items: center; gap: 12px; }
.nav-user {
  display: flex; align-items: center; gap: 10px;
  padding: 6px 14px;
  background: var(--dark3);
  border: 1px solid var(--border);
  border-radius: 20px;
  font-size: 13px; color: var(--text);
}
.nav-avatar {
  width: 26px; height: 26px; border-radius: 50%;
  background: rgba(201,168,76,0.15);
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 500; color: var(--gold);
}
.nav-role-badge {
  font-size: 10px; letter-spacing: 0.07em; text-transform: uppercase;
  padding: 2px 8px; border-radius: 10px;
}
.badge-admin  { background: rgba(224,80,80,0.12); color: var(--danger); }
.badge-owner  { background: rgba(201,168,76,0.12); color: var(--gold); }
.badge-user   { background: rgba(91,155,213,0.12); color: var(--info); }
.btn-logout {
  background: transparent; border: 1px solid var(--border);
  color: var(--muted); padding: 7px 16px; border-radius: var(--r);
  font-size: 12px; transition: all .2s; letter-spacing: 0.04em;
}
.btn-logout:hover { border-color: var(--danger); color: var(--danger); }
`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname.startsWith(path) ? 'nav-link active' : 'nav-link';

  const links = {
    ADMIN: [
      { to: '/admin',            label: 'Dashboard' },
      { to: '/admin/properties', label: 'Properties' },
      { to: '/admin/users',      label: 'Users' },
      { to: '/browse',           label: 'Browse' },
    ],
    OWNER: [
      { to: '/owner',            label: 'Dashboard' },
      { to: '/owner/properties', label: 'My Properties' },
      { to: '/browse',           label: 'Browse All' },
    ],
    USER: [
      { to: '/browse',           label: 'Browse Properties' },
    ],
  };

  const navLinks = links[user?.role] || [];
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '?';
  const roleBadgeClass = { ADMIN: 'badge-admin', OWNER: 'badge-owner', USER: 'badge-user' };

  return (
    <>
      <style>{styles}</style>
      <nav className="navbar">
        <Link to="/" className="nav-logo" style={{textDecoration:'none'}}>
          Estate<span>s</span>
        </Link>

        <div className="nav-center">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} className={isActive(l.to)}>{l.label}</Link>
          ))}
        </div>

        <div className="nav-right">
          <div className="nav-user">
            <div className="nav-avatar">{initials}</div>
            <span style={{fontSize:'13px'}}>{user?.name}</span>
            <span className={`nav-role-badge ${roleBadgeClass[user?.role]}`}>
              {user?.role}
            </span>
          </div>
          <button className="btn-logout" onClick={logout}>Sign Out</button>
        </div>
      </nav>
    </>
  );
}

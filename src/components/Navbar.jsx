import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ theme, toggleTheme }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const nav = useNavigate();
  const close = () => { setOpen(false); setMenu(false); };

  return (
    <header className="nav">
      <div className="container nav-in">
        <Link to="/" className="logo" onClick={close}><span className="logo-mark">J</span>Job Hunter</Link>
        <button className="icon-btn menu" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
        <nav className={`links ${open ? 'open' : ''}`}>
          <NavLink to="/jobs" onClick={close}>Find jobs</NavLink>
          <NavLink to="/companies" onClick={close}>Companies</NavLink>
          <NavLink to="/salary-guide" onClick={close}>Salary guide</NavLink>
          {user?.role !== 'seeker' && <NavLink to="/pricing" onClick={close}>For employers</NavLink>}
          {user?.role === 'employer' && <Link to="/post" className="btn btn-primary btn-sm" onClick={close}>Post a job</Link>}

          {!user ? (
            <>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={close}>Sign up</Link>
            </>
          ) : (
            <div className="user-menu">
              <button className="user-btn" onClick={() => setMenu(!menu)}>
                <span className="avatar sm">{user.name[0]}</span>{user.name.split(' ')[0]} ▾
              </button>
              {menu && (
                <div className="dropdown" onClick={close}>
                  <Link to="/dashboard">Dashboard</Link>
                  {user.role === 'seeker' && <Link to="/saved">Saved jobs ({user.saved?.length || 0})</Link>}
                  <Link to="/profile">My profile</Link>
                  <button onClick={() => { logout(); nav('/'); }}>Log out</button>
                </div>
              )}
            </div>
          )}
          <button className="icon-btn" onClick={toggleTheme} aria-label="Switch theme" title="Switch theme">{theme === 'dark' ? '☀️' : '🌙'}</button>
        </nav>
      </div>
    </header>
  );
}

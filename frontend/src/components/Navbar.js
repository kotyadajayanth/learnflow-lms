import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLinks = user ? (
    user.role === 'student'
      ? [{ to: '/dashboard', label: 'Dashboard' }, { to: '/courses', label: 'Explore' }, { to: '/my-courses', label: 'My Learning' }]
      : [{ to: '/dashboard', label: 'Dashboard' }, { to: '/courses', label: 'Courses' }, { to: '/manage', label: 'Manage' }]
  ) : [{ to: '/courses', label: 'Explore' }];

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>⚡</span>
          <span>Learn<strong>Flow</strong></span>
        </Link>

        <div style={styles.links}>
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} style={{
              ...styles.link,
              color: location.pathname === l.to ? '#6c63ff' : '#9090b0'
            }}>{l.label}</Link>
          ))}
        </div>

        <div style={styles.actions}>
          {user ? (
            <>
              <div style={styles.avatar} title={user.name}>
                {user.name[0].toUpperCase()}
              </div>
              <span style={{ color: '#9090b0', fontSize: 14 }}>{user.name.split(' ')[0]}</span>
              <span style={styles.role}>{user.role}</span>
              <button className="btn btn-outline" onClick={handleLogout} style={{ padding: '8px 16px', fontSize: 13 }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline" style={{ padding: '8px 16px', fontSize: 14 }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: 14 }}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(10,10,15,0.9)',
    borderBottom: '1px solid #2a2a3a',
    backdropFilter: 'blur(12px)',
  },
  inner: {
    maxWidth: 1200, margin: '0 auto', padding: '0 24px',
    height: 64, display: 'flex', alignItems: 'center', gap: 32,
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: 8,
    fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 700,
    color: '#f0f0ff',
  },
  logoIcon: { fontSize: 22 },
  links: { display: 'flex', gap: 4, flex: 1 },
  link: { padding: '6px 14px', borderRadius: 8, fontSize: 15, transition: 'color 0.2s', fontWeight: 500 },
  actions: { display: 'flex', alignItems: 'center', gap: 12 },
  avatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: 'linear-gradient(135deg,#6c63ff,#ff6b6b)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 14, color: 'white',
  },
  role: {
    fontSize: 11, fontWeight: 600, padding: '2px 8px',
    background: 'rgba(108,99,255,0.2)', color: '#6c63ff',
    borderRadius: 4, textTransform: 'uppercase',
  },
};

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await API.post('/login', form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const creds = {
      student: { email: 'student@learnflow.com', password: 'student123' },
      instructor: { email: 'instructor@learnflow.com', password: 'instructor123' },
      admin: { email: 'admin@learnflow.com', password: 'admin123' },
    };
    setForm(creds[role]);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <span style={{ fontSize: 32 }}>⚡</span>
          <h1 style={styles.logoText}>LearnFlow</h1>
        </div>
        <h2 style={styles.title}>Welcome back</h2>
        <p style={styles.sub}>Sign in to continue your learning journey</p>

        <div style={styles.demoRow}>
          <span style={{ color: '#5a5a7a', fontSize: 13 }}>Demo accounts:</span>
          {['student', 'instructor', 'admin'].map(r => (
            <button key={r} onClick={() => fillDemo(r)} style={styles.demoBtn}>{r}</button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div>
            <label style={styles.label}>Email</label>
            <input type="email" placeholder="you@example.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label style={styles.label}>Password</label>
            <input type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <p style={styles.switch}>
          No account? <Link to="/register" style={{ color: '#6c63ff' }}>Create one free</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(108,99,255,0.1) 0%, transparent 70%)' },
  card: { background: '#13131a', border: '1px solid #2a2a3a', borderRadius: 20, padding: 40, width: '100%', maxWidth: 440 },
  logo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, justifyContent: 'center' },
  logoText: { fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800 },
  title: { fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 700, marginBottom: 8, textAlign: 'center' },
  sub: { color: '#9090b0', textAlign: 'center', marginBottom: 24 },
  demoRow: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 20,
    background: '#1c1c27', borderRadius: 8, padding: '10px 14px' },
  demoBtn: { background: 'rgba(108,99,255,0.2)', color: '#6c63ff', border: '1px solid rgba(108,99,255,0.3)',
    borderRadius: 6, padding: '4px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  label: { display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#9090b0' },
  switch: { textAlign: 'center', marginTop: 24, color: '#9090b0', fontSize: 14 },
};

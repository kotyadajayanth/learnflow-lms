import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

export default function MyCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    API.get('/my-courses').then(r => setCourses(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = courses.filter(c => {
    if (filter === 'completed') return c.completed === 1;
    if (filter === 'in-progress') return !c.completed && c.progress > 0;
    if (filter === 'not-started') return c.progress === 0;
    return true;
  });

  if (loading) return <div className="spinner" />;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>My Learning</h1>
            <p style={{ color: '#9090b0', marginTop: 4 }}>{courses.length} courses enrolled</p>
          </div>
          <Link to="/courses" className="btn btn-primary">+ Find More Courses</Link>
        </div>

        <div style={styles.tabs}>
          {[['all', 'All Courses'], ['in-progress', 'In Progress'], ['completed', 'Completed'], ['not-started', 'Not Started']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              style={{ ...styles.tab, ...(filter === val ? styles.tabActive : {}) }}>
              {label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
            <h3 style={{ fontFamily: 'Syne,sans-serif' }}>No courses here</h3>
            <p style={{ color: '#9090b0', marginTop: 8, marginBottom: 24 }}>
              {filter === 'all' ? 'Enroll in a course to start learning.' : `No ${filter.replace('-', ' ')} courses.`}
            </p>
            <Link to="/courses" className="btn btn-primary">Explore Courses</Link>
          </div>
        ) : (
          <div className="grid-3">
            {filtered.map(c => (
              <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 40 }}>{c.thumbnail}</div>
                <span className="tag">{c.category}</span>
                <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 17, lineHeight: 1.3 }}>{c.title}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#9090b0' }}>
                  <span>⏱ {c.duration}</span>
                  <span>Enrolled {new Date(c.enrolled_at).toLocaleDateString()}</span>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                    <span style={{ color: '#9090b0' }}>Progress</span>
                    <span style={{ fontWeight: 600, color: '#6c63ff' }}>{c.progress}%</span>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${c.progress}%` }} /></div>
                </div>
                {c.completed === 1 && <div style={{ color: '#43e97b', fontSize: 13, fontWeight: 600 }}>✅ Completed</div>}
                <Link to={`/courses/${c.id}`} className="btn btn-primary" style={{ textAlign: 'center', justifyContent: 'center' }}>
                  {c.completed ? 'Review Course' : c.progress > 0 ? 'Continue →' : 'Start Learning →'}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', padding: '40px 24px' },
  container: { maxWidth: 1200, margin: '0 auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 },
  title: { fontFamily: 'Syne, sans-serif', fontSize: 32, fontWeight: 800 },
  tabs: { display: 'flex', gap: 8, marginBottom: 32, flexWrap: 'wrap' },
  tab: { padding: '8px 20px', borderRadius: 20, fontSize: 14, fontWeight: 500, background: 'transparent', border: '1px solid #2a2a3a', color: '#9090b0', cursor: 'pointer', transition: 'all 0.2s' },
  tabActive: { background: 'rgba(108,99,255,0.2)', border: '1px solid rgba(108,99,255,0.4)', color: '#6c63ff' },
};

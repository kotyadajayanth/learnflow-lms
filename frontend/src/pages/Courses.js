import React, { useEffect, useState } from 'react';
import CourseCard from '../components/CourseCard';
import API from '../api';

const CATEGORIES = ['All', 'Technology', 'Data Science', 'Design', 'Marketing', 'Business'];

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('lf_token');
    const promises = [API.get('/courses')];
    if (token) promises.push(API.get('/my-courses').catch(() => ({ data: [] })));
    Promise.all(promises).then(([res, enrRes]) => {
      setCourses(res.data);
      if (enrRes) setEnrollments(enrRes.data.map(c => c.id));
    }).finally(() => setLoading(false));
  }, []);

  const filtered = courses.filter(c => {
    const matchCat = category === 'All' || c.category === category;
    const matchSearch = !search || c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.topBar}>
          <div>
            <h1 style={styles.title}>Explore Courses</h1>
            <p style={{ color: '#9090b0', marginTop: 4 }}>{filtered.length} courses available</p>
          </div>
        </div>

        {/* Filters */}
        <div style={styles.filters}>
          <input
            placeholder="🔍  Search courses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 360 }}
          />
          <div style={styles.tabs}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                style={{ ...styles.tab, ...(category === cat ? styles.tabActive : {}) }}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? <div className="spinner" /> : (
          filtered.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h3 style={{ fontFamily: 'Syne,sans-serif' }}>No courses found</h3>
              <p style={{ color: '#9090b0', marginTop: 8 }}>Try a different search or category</p>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map(c => (
                <CourseCard key={c.id} course={c} enrolled={enrollments.includes(c.id)} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', padding: '40px 24px' },
  container: { maxWidth: 1200, margin: '0 auto' },
  topBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 },
  title: { fontFamily: 'Syne, sans-serif', fontSize: 32, fontWeight: 800 },
  filters: { display: 'flex', gap: 16, marginBottom: 32, alignItems: 'center', flexWrap: 'wrap' },
  tabs: { display: 'flex', gap: 6, flexWrap: 'wrap' },
  tab: {
    padding: '8px 18px', borderRadius: 20, fontSize: 14, fontWeight: 500,
    background: 'transparent', border: '1px solid #2a2a3a', color: '#9090b0',
    cursor: 'pointer', transition: 'all 0.2s',
  },
  tabActive: { background: 'rgba(108,99,255,0.2)', border: '1px solid rgba(108,99,255,0.4)', color: '#6c63ff' },
};

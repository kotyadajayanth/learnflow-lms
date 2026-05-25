import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/dashboard').then(r => setStats(r.data)),
      user.role === 'student' ? API.get('/my-courses').then(r => setMyCourses(r.data)) : Promise.resolve(),
    ]).finally(() => setLoading(false));
  }, [user.role]);

  if (loading) return <div className="spinner" />;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Welcome back, {user.name.split(' ')[0]}! 👋</h1>
            <p style={{ color: '#9090b0', marginTop: 4 }}>
              {user.role === 'student' ? 'Continue your learning journey' : 'Manage your courses and students'}
            </p>
          </div>
          {user.role !== 'admin' && (
            <Link to={user.role === 'student' ? '/courses' : '/manage'} className="btn btn-primary">
              {user.role === 'student' ? '+ Explore Courses' : '+ Create Course'}
            </Link>
          )}
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid-4" style={{ marginBottom: 40 }}>
            {user.role === 'student' ? (
              <>
                <div className="stat-card"><div className="stat-num">{stats.enrolled}</div><div className="stat-label">Courses Enrolled</div></div>
                <div className="stat-card"><div className="stat-num">{stats.completed}</div><div className="stat-label">Completed</div></div>
                <div className="stat-card"><div className="stat-num">{stats.avgProgress}%</div><div className="stat-label">Avg Progress</div></div>
                <div className="stat-card"><div className="stat-num">{stats.quizzesTaken}</div><div className="stat-label">Quizzes Taken</div></div>
              </>
            ) : user.role === 'instructor' ? (
              <>
                <div className="stat-card"><div className="stat-num">{stats.totalCourses}</div><div className="stat-label">My Courses</div></div>
                <div className="stat-card"><div className="stat-num">{stats.totalStudents}</div><div className="stat-label">Total Students</div></div>
                <div className="stat-card"><div className="stat-num">{stats.totalCoursesSite}</div><div className="stat-label">Platform Courses</div></div>
                <div className="stat-card"><div className="stat-num">{stats.totalUsersSite}</div><div className="stat-label">Platform Users</div></div>
              </>
            ) : (
              <>
                <div className="stat-card"><div className="stat-num">{stats.totalCoursesSite}</div><div className="stat-label">Total Courses</div></div>
                <div className="stat-card"><div className="stat-num">{stats.totalUsersSite}</div><div className="stat-label">Total Users</div></div>
              </>
            )}
          </div>
        )}

        {/* Student: Active Courses */}
        {user.role === 'student' && myCourses.length > 0 && (
          <div>
            <div style={styles.sectionHead}>
              <h2 style={styles.sectionTitle}>Continue Learning</h2>
              <Link to="/my-courses" style={{ color: '#6c63ff', fontSize: 14 }}>View all →</Link>
            </div>
            <div className="grid-3">
              {myCourses.slice(0, 3).map(c => (
                <Link to={`/courses/${c.id}`} key={c.id} style={{ textDecoration: 'none' }}>
                  <div className="card" style={{ cursor: 'pointer', transition: 'border-color 0.2s' }}>
                    <div style={{ fontSize: 36, marginBottom: 12 }}>{c.thumbnail}</div>
                    <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 16, marginBottom: 8 }}>{c.title}</h3>
                    <span className="tag" style={{ marginBottom: 12, display: 'inline-block' }}>{c.category}</span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, color: '#9090b0' }}>Progress</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#6c63ff' }}>{c.progress || 0}%</span>
                    </div>
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${c.progress || 0}%` }} /></div>
                    {c.completed ? <div style={{ marginTop: 10, fontSize: 12, color: '#43e97b', fontWeight: 600 }}>✅ Completed</div> : null}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {user.role === 'student' && myCourses.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🎓</div>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 22, marginBottom: 12 }}>Start Your First Course</h3>
            <p style={{ color: '#9090b0', marginBottom: 24 }}>Explore our catalog and enroll in your first course today.</p>
            <Link to="/courses" className="btn btn-primary">Browse Courses →</Link>
          </div>
        )}

        {user.role !== 'student' && (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: '#9090b0', marginBottom: 20 }}>
              {user.role === 'instructor' ? 'Create and manage your courses from the Manage section.' : 'Administer the platform from the Manage section.'}
            </p>
            <Link to="/manage" className="btn btn-primary">Go to Manage →</Link>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', padding: '40px 24px' },
  container: { maxWidth: 1200, margin: '0 auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40, flexWrap: 'wrap', gap: 16 },
  title: { fontFamily: 'Syne, sans-serif', fontSize: 32, fontWeight: 800 },
  sectionHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  sectionTitle: { fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700 },
};

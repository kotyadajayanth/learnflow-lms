import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';

const CATEGORIES = ['Technology', 'Data Science', 'Design', 'Marketing', 'Business'];
const THUMBNAILS = ['🌐', '📊', '🎨', '📱', '☁️', '📈', '🔧', '🎯', '🧠', '💡', '🚀', '📚'];

export default function Manage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editCourse, setEditCourse] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: 'Technology', duration: '', thumbnail: '📚' });
  const [lessonForms, setLessonForms] = useState({});
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('courses');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [coursesRes] = await Promise.all([API.get('/courses')]);
      const myCourses = user.role === 'admin'
        ? coursesRes.data
        : coursesRes.data.filter(c => c.instructor_id === user.id);
      setCourses(myCourses);

      if (user.role === 'admin') {
        const usersRes = await API.get('/users');
        setUsers(usersRes.data);
      }
    } catch (e) {}
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editCourse) {
        await API.put(`/courses/${editCourse.id}`, form);
        setMsg('Course updated!');
      } else {
        await API.post('/courses', form);
        setMsg('Course created!');
      }
      setShowForm(false); setEditCourse(null);
      setForm({ title: '', description: '', category: 'Technology', duration: '', thumbnail: '📚' });
      fetchData();
    } catch (e) {
      setMsg(e.response?.data?.error || 'Error saving course');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course? This cannot be undone.')) return;
    await API.delete(`/courses/${id}`);
    fetchData();
  };

  const handleEdit = (course) => {
    setEditCourse(course);
    setForm({ title: course.title, description: course.description, category: course.category, duration: course.duration, thumbnail: course.thumbnail });
    setShowForm(true);
  };

  const addLesson = async (courseId) => {
    const lf = lessonForms[courseId];
    if (!lf?.title) return;
    await API.post(`/courses/${courseId}/lessons`, lf);
    setLessonForms({ ...lessonForms, [courseId]: { title: '', content: '', duration: '30 min' } });
    fetchData();
    setMsg('Lesson added!');
  };

  if (loading) return <div className="spinner" />;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>{user.role === 'admin' ? 'Admin Panel' : 'Course Management'}</h1>
          <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditCourse(null); setForm({ title: '', description: '', category: 'Technology', duration: '', thumbnail: '📚' }); }}>
            {showForm ? '✕ Cancel' : '+ Create Course'}
          </button>
        </div>

        {msg && <div className="alert alert-success" style={{ marginBottom: 24 }}>{msg}</div>}

        {/* Course Form */}
        {showForm && (
          <div className="card" style={{ marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', marginBottom: 24, fontSize: 20 }}>
              {editCourse ? '✏️ Edit Course' : '➕ New Course'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-2">
                <div>
                  <label style={styles.label}>Course Title *</label>
                  <input placeholder="e.g. Advanced React Development" value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div>
                  <label style={styles.label}>Duration *</label>
                  <input placeholder="e.g. 20 hours" value={form.duration}
                    onChange={e => setForm({ ...form, duration: e.target.value })} required />
                </div>
              </div>
              <div>
                <label style={styles.label}>Description *</label>
                <textarea rows={3} placeholder="Brief course description..." value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} required style={{ resize: 'vertical' }} />
              </div>
              <div className="grid-2">
                <div>
                  <label style={styles.label}>Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={styles.label}>Thumbnail Emoji</label>
                  <div style={styles.emojiGrid}>
                    {THUMBNAILS.map(e => (
                      <button type="button" key={e} onClick={() => setForm({ ...form, thumbnail: e })}
                        style={{ ...styles.emojiBtn, ...(form.thumbnail === e ? styles.emojiBtnActive : {}) }}>
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" className="btn btn-primary">{editCourse ? 'Update Course' : 'Create Course'}</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Tabs for admin */}
        {user.role === 'admin' && (
          <div style={styles.tabRow}>
            {['courses', 'users'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                style={{ ...styles.tab, ...(tab === t ? styles.tabActive : {}) }}>
                {t === 'courses' ? '📚 Courses' : '👥 Users'}
              </button>
            ))}
          </div>
        )}

        {/* Courses Table */}
        {(tab === 'courses' || user.role !== 'admin') && (
          <div>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, marginBottom: 20 }}>
              {user.role === 'admin' ? 'All Courses' : 'My Courses'} ({courses.length})
            </h2>
            {courses.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
                <h3 style={{ fontFamily: 'Syne,sans-serif' }}>No courses yet</h3>
                <p style={{ color: '#9090b0', marginTop: 8 }}>Create your first course using the button above.</p>
              </div>
            ) : (
              courses.map(course => (
                <div key={course.id} className="card" style={{ marginBottom: 16 }}>
                  <div style={styles.courseRow}>
                    <div style={{ fontSize: 40 }}>{course.thumbnail}</div>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 18 }}>{course.title}</h3>
                      <p style={{ color: '#9090b0', fontSize: 14, marginTop: 4 }}>{course.description?.substring(0, 100)}...</p>
                      <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
                        <span className="tag">{course.category}</span>
                        <span className="tag">⏱ {course.duration}</span>
                        <span className="tag">👨‍🏫 {course.instructor_name}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline" onClick={() => handleEdit(course)} style={{ padding: '8px 16px', fontSize: 13 }}>✏️ Edit</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(course.id)} style={{ padding: '8px 16px', fontSize: 13 }}>🗑 Delete</button>
                    </div>
                  </div>

                  {/* Add Lesson */}
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #2a2a3a' }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#9090b0', marginBottom: 10 }}>➕ Add Lesson</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <input placeholder="Lesson title" value={lessonForms[course.id]?.title || ''}
                        onChange={e => setLessonForms({ ...lessonForms, [course.id]: { ...lessonForms[course.id], title: e.target.value } })}
                        style={{ flex: 1, minWidth: 200 }} />
                      <input placeholder="Content" value={lessonForms[course.id]?.content || ''}
                        onChange={e => setLessonForms({ ...lessonForms, [course.id]: { ...lessonForms[course.id], content: e.target.value } })}
                        style={{ flex: 2, minWidth: 200 }} />
                      <input placeholder="Duration (e.g. 30 min)" value={lessonForms[course.id]?.duration || ''}
                        onChange={e => setLessonForms({ ...lessonForms, [course.id]: { ...lessonForms[course.id], duration: e.target.value } })}
                        style={{ width: 160 }} />
                      <button className="btn btn-primary" onClick={() => addLesson(course.id)} style={{ padding: '10px 20px', fontSize: 13 }}>
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Users Table (admin only) */}
        {user.role === 'admin' && tab === 'users' && (
          <div>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, marginBottom: 20 }}>All Users ({users.length})</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Email</th>
                    <th style={styles.th}>Role</th>
                    <th style={styles.th}>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={styles.tr}>
                      <td style={styles.td}><div style={{ fontWeight: 500 }}>{u.name}</div></td>
                      <td style={styles.td}><div style={{ color: '#9090b0', fontSize: 14 }}>{u.email}</div></td>
                      <td style={styles.td}>
                        <span className={`badge ${u.role === 'admin' ? 'badge-red' : u.role === 'instructor' ? 'badge-accent' : 'badge-green'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td style={styles.td}><div style={{ color: '#9090b0', fontSize: 14 }}>{new Date(u.created_at).toLocaleDateString()}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
  label: { display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500, color: '#9090b0' },
  emojiGrid: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  emojiBtn: { width: 38, height: 38, borderRadius: 8, background: '#1c1c27', border: '1px solid #2a2a3a', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  emojiBtnActive: { border: '2px solid #6c63ff', background: 'rgba(108,99,255,0.15)' },
  courseRow: { display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' },
  tabRow: { display: 'flex', gap: 8, marginBottom: 24 },
  tab: { padding: '10px 24px', borderRadius: 10, fontSize: 15, fontWeight: 500, background: 'transparent', border: '1px solid #2a2a3a', color: '#9090b0', cursor: 'pointer', transition: 'all 0.2s' },
  tabActive: { background: 'rgba(108,99,255,0.2)', border: '1px solid rgba(108,99,255,0.4)', color: '#6c63ff' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#1c1c27' },
  th: { padding: '14px 20px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#9090b0', textTransform: 'uppercase', letterSpacing: 0.5 },
  tr: { borderBottom: '1px solid #2a2a3a', transition: 'background 0.15s' },
  td: { padding: '14px 20px' },
};

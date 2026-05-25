import React from 'react';
import { Link } from 'react-router-dom';

export default function CourseCard({ course, enrolled, progress }) {
  return (
    <div style={styles.card}>
      <div style={styles.thumb}>{course.thumbnail || '📚'}</div>
      <div style={styles.body}>
        <span className="tag" style={{ marginBottom: 8, display: 'inline-block' }}>{course.category}</span>
        <h3 style={styles.title}>{course.title}</h3>
        <p style={styles.desc}>{course.description}</p>
        <div style={styles.meta}>
          <span style={styles.metaItem}>👨‍🏫 {course.instructor_name}</span>
          <span style={styles.metaItem}>⏱ {course.duration}</span>
        </div>
        {enrolled && (
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: '#9090b0' }}>Progress</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#6c63ff' }}>{progress}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
        <Link to={`/courses/${course.id}`} style={styles.btn}>
          {enrolled ? 'Continue Learning →' : 'View Course →'}
        </Link>
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: '#13131a', border: '1px solid #2a2a3a',
    borderRadius: 16, overflow: 'hidden',
    display: 'flex', flexDirection: 'column',
    transition: 'transform 0.2s, border-color 0.2s',
    cursor: 'default',
  },
  thumb: {
    height: 120, background: 'linear-gradient(135deg, #1c1c27, #2a2a3a)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 48,
  },
  body: { padding: 20, flex: 1, display: 'flex', flexDirection: 'column', gap: 8 },
  title: { fontSize: 17, fontWeight: 700, fontFamily: 'Syne, sans-serif', lineHeight: 1.3 },
  desc: { fontSize: 13, color: '#9090b0', lineHeight: 1.5, flex: 1 },
  meta: { display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 4 },
  metaItem: { fontSize: 12, color: '#5a5a7a' },
  btn: {
    display: 'inline-block', marginTop: 16, padding: '10px 20px',
    background: '#6c63ff', color: 'white', borderRadius: 8,
    fontSize: 14, fontWeight: 600, textAlign: 'center',
    transition: 'background 0.2s',
  },
};

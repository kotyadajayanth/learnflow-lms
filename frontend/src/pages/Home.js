import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '🎯', title: 'Goal-Oriented Learning', desc: 'Structured paths designed to get you from beginner to job-ready.' },
  { icon: '📊', title: 'Track Your Progress', desc: 'Real-time dashboards show exactly how far you\'ve come.' },
  { icon: '🧪', title: 'Quizzes & Assessments', desc: 'Test your knowledge and reinforce key concepts.' },
  { icon: '👨‍🏫', title: 'Expert Instructors', desc: 'Learn from industry professionals with hands-on experience.' },
  { icon: '📱', title: 'Learn Anywhere', desc: 'Fully responsive platform — learn on any device.' },
  { icon: '🏆', title: 'Earn Certificates', desc: 'Complete courses and showcase your achievements.' },
];

const stats = [
  { num: '50+', label: 'Courses Available' },
  { num: '10K+', label: 'Active Learners' },
  { num: '95%', label: 'Satisfaction Rate' },
  { num: '200+', label: 'Hours of Content' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroBg} />
        <div style={styles.heroContent}>
          <div style={styles.heroTag}>🚀 Smart Learning for the Modern World</div>
          <h1 style={styles.heroTitle}>
            Unlock Your<br />
            <span style={{ color: '#6c63ff' }}>Full Potential</span><br />
            with LearnFlow
          </h1>
          <p style={styles.heroDesc}>
            A powerful learning platform where knowledge meets ambition.
            Explore courses, track progress, and transform your career.
          </p>
          <div style={styles.heroBtns}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 32px' }}>
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 32px' }}>
                  Start Learning Free
                </Link>
                <Link to="/courses" className="btn btn-outline" style={{ fontSize: 16, padding: '14px 32px' }}>
                  Explore Courses
                </Link>
              </>
            )}
          </div>
          <div style={styles.demoHint}>
            Demo: student@learnflow.com / student123
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={styles.statsSection}>
        <div style={styles.container}>
          <div className="grid-4">
            {stats.map(s => (
              <div key={s.label} style={styles.statBox}>
                <div style={styles.statNum}>{s.num}</div>
                <div style={{ color: '#9090b0', fontSize: 14 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 0' }}>
        <div style={styles.container}>
          <div style={styles.sectionHead}>
            <div style={styles.sectionTag}>Why LearnFlow?</div>
            <h2 style={styles.sectionTitle}>Everything You Need to Succeed</h2>
          </div>
          <div className="grid-3">
            {features.map(f => (
              <div key={f.title} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 36 }}>{f.icon}</div>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18 }}>{f.title}</h3>
                <p style={{ color: '#9090b0', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={styles.cta}>
        <div style={styles.container}>
          <div style={styles.ctaBox}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 36, marginBottom: 16 }}>
              Ready to Start Learning?
            </h2>
            <p style={{ color: '#9090b0', marginBottom: 32, fontSize: 18 }}>
              Join thousands of learners building real skills on LearnFlow.
            </p>
            <Link to="/register" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 36px' }}>
              Create Free Account →
            </Link>
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <p>© 2024 LearnFlow. Built with ❤️ for learners.</p>
      </footer>
    </div>
  );
}

const styles = {
  hero: { position: 'relative', padding: '100px 24px 80px', textAlign: 'center', overflow: 'hidden' },
  heroBg: {
    position: 'absolute', inset: 0, zIndex: 0,
    background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(108,99,255,0.15) 0%, transparent 70%)',
  },
  heroContent: { position: 'relative', zIndex: 1, maxWidth: 700, margin: '0 auto' },
  heroTag: {
    display: 'inline-block', background: 'rgba(108,99,255,0.15)',
    border: '1px solid rgba(108,99,255,0.3)', color: '#6c63ff',
    borderRadius: 20, padding: '6px 18px', fontSize: 14, fontWeight: 500, marginBottom: 24,
  },
  heroTitle: { fontFamily: 'Syne, sans-serif', fontSize: 60, fontWeight: 800, lineHeight: 1.1, marginBottom: 24 },
  heroDesc: { fontSize: 18, color: '#9090b0', lineHeight: 1.7, marginBottom: 36, maxWidth: 540, margin: '0 auto 36px' },
  heroBtns: { display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' },
  demoHint: {
    marginTop: 24, fontSize: 13, color: '#5a5a7a',
    background: '#13131a', border: '1px solid #2a2a3a',
    borderRadius: 8, padding: '8px 16px', display: 'inline-block',
  },
  statsSection: { padding: '40px 0', borderTop: '1px solid #2a2a3a', borderBottom: '1px solid #2a2a3a' },
  container: { maxWidth: 1200, margin: '0 auto', padding: '0 24px' },
  statBox: { textAlign: 'center', padding: '24px' },
  statNum: { fontFamily: 'Syne, sans-serif', fontSize: 40, fontWeight: 800, color: '#6c63ff', marginBottom: 8 },
  sectionHead: { textAlign: 'center', marginBottom: 48 },
  sectionTag: {
    display: 'inline-block', color: '#6c63ff', fontWeight: 600,
    fontSize: 14, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12,
  },
  sectionTitle: { fontFamily: 'Syne, sans-serif', fontSize: 36, fontWeight: 700 },
  cta: { padding: '80px 0', borderTop: '1px solid #2a2a3a' },
  ctaBox: {
    background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(67,233,123,0.1))',
    border: '1px solid rgba(108,99,255,0.3)', borderRadius: 24,
    padding: '60px 40px', textAlign: 'center',
  },
  footer: {
    padding: '24px', textAlign: 'center',
    color: '#5a5a7a', fontSize: 14, borderTop: '1px solid #2a2a3a',
  },
};

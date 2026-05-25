import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [progress, setProgress] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [quizMode, setQuizMode] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/courses/${id}`);
      setCourse(data);
      if (user) {
        try {
          const myCourses = await API.get('/my-courses');
          const found = myCourses.data.find(c => c.id === id);
          if (found) { setEnrolled(true); setProgress(found.progress); }
          const lp = await API.get(`/lesson-progress/${id}`);
          setCompletedLessons(lp.data.completed);
        } catch (e) {}
      }
    } catch (e) { navigate('/courses'); }
    setLoading(false);
  };

  const handleEnroll = async () => {
    if (!user) return navigate('/login');
    setEnrolling(true);
    try {
      await API.post(`/enroll/${id}`);
      setEnrolled(true); setProgress(0);
      setMsg('Enrolled successfully! Start your first lesson below.');
    } catch (e) {
      setMsg(e.response?.data?.error || 'Error enrolling');
    }
    setEnrolling(false);
  };

  const markLessonDone = async (lessonId) => {
    if (!enrolled) return;
    try {
      await API.post(`/lesson-complete/${lessonId}`);
      const updated = [...new Set([...completedLessons, lessonId])];
      setCompletedLessons(updated);
      const pct = Math.round((updated.length / course.lessons.length) * 100);
      await API.put(`/progress/${id}`, { progress: pct });
      setProgress(pct);
    } catch (e) {}
  };

  const submitQuiz = async () => {
    try {
      const { data } = await API.post(`/quiz-submit/${course.quiz.id}`, { answers: quizAnswers });
      setQuizResult(data);
    } catch (e) {}
  };

  if (loading) return <div className="spinner" />;
  if (!course) return null;

  const questions = course.quiz ? JSON.parse(course.quiz.questions) : [];

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div className="card" style={styles.hero}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>{course.thumbnail}</div>
          <span className="badge badge-accent">{course.category}</span>
          <h1 style={styles.title}>{course.title}</h1>
          <p style={{ color: '#9090b0', fontSize: 16, maxWidth: 600, lineHeight: 1.7 }}>{course.description}</p>
          <div style={styles.meta}>
            <span>👨‍🏫 {course.instructor_name}</span>
            <span>⏱ {course.duration}</span>
            <span>📚 {course.lessons?.length} lessons</span>
          </div>

          {msg && <div className={`alert ${msg.includes('success') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

          {!enrolled ? (
            <button className="btn btn-primary" onClick={handleEnroll} disabled={enrolling} style={{ fontSize: 16, padding: '14px 32px', marginTop: 8 }}>
              {enrolling ? 'Enrolling...' : user ? '🚀 Enroll Now — Free' : '🔑 Login to Enroll'}
            </button>
          ) : (
            <div style={styles.progressBox}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 600 }}>Your Progress</span>
                <span style={{ color: '#6c63ff', fontWeight: 700 }}>{progress}%</span>
              </div>
              <div className="progress-bar" style={{ height: 12 }}>
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              {progress >= 100 && <div style={{ color: '#43e97b', fontWeight: 600, marginTop: 10 }}>🎉 Course Completed!</div>}
            </div>
          )}
        </div>

        <div style={styles.grid}>
          {/* Lessons */}
          <div>
            <h2 style={styles.sectionTitle}>Course Lessons</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {course.lessons?.map((lesson, i) => {
                const done = completedLessons.includes(lesson.id);
                const isActive = activeLesson?.id === lesson.id;
                return (
                  <div key={lesson.id} style={{ ...styles.lessonCard, ...(isActive ? styles.lessonActive : {}), ...(done ? styles.lessonDone : {}) }}>
                    <div style={styles.lessonHeader} onClick={() => setActiveLesson(isActive ? null : lesson)}>
                      <div style={styles.lessonNum}>{done ? '✓' : i + 1}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>{lesson.title}</div>
                        <div style={{ fontSize: 13, color: '#9090b0', marginTop: 2 }}>⏱ {lesson.duration}</div>
                      </div>
                      <span style={{ color: '#5a5a7a', fontSize: 18 }}>{isActive ? '▲' : '▼'}</span>
                    </div>
                    {isActive && (
                      <div style={styles.lessonBody}>
                        <p style={{ color: '#b0b0d0', lineHeight: 1.7, marginBottom: 16 }}>{lesson.content}</p>
                        {enrolled && !done && (
                          <button className="btn btn-primary" onClick={() => markLessonDone(lesson.id)} style={{ fontSize: 14, padding: '10px 20px' }}>
                            ✓ Mark as Complete
                          </button>
                        )}
                        {done && <div style={{ color: '#43e97b', fontWeight: 600 }}>✅ Completed</div>}
                        {!enrolled && <div style={{ color: '#9090b0', fontSize: 14 }}>Enroll to track your progress</div>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quiz Section */}
            {course.quiz && enrolled && (
              <div style={{ marginTop: 32 }}>
                <h2 style={styles.sectionTitle}>📝 Course Quiz</h2>
                {!quizMode && !quizResult && (
                  <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🧪</div>
                    <h3 style={{ fontFamily: 'Syne,sans-serif', marginBottom: 8 }}>{course.quiz.title}</h3>
                    <p style={{ color: '#9090b0', marginBottom: 24 }}>{questions.length} questions to test your knowledge</p>
                    <button className="btn btn-primary" onClick={() => { setQuizMode(true); setQuizAnswers(Array(questions.length).fill(-1)); }}>
                      Start Quiz
                    </button>
                  </div>
                )}
                {quizMode && !quizResult && (
                  <div className="card">
                    {questions.map((q, i) => (
                      <div key={i} style={{ marginBottom: 28 }}>
                        <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 16 }}>Q{i + 1}. {q.q}</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {q.options.map((opt, j) => (
                            <label key={j} style={{ ...styles.option, ...(quizAnswers[i] === j ? styles.optionSelected : {}) }}>
                              <input type="radio" name={`q${i}`} value={j} onChange={() => {
                                const a = [...quizAnswers]; a[i] = j; setQuizAnswers(a);
                              }} style={{ width: 'auto' }} />
                              {opt}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button className="btn btn-primary" onClick={submitQuiz} disabled={quizAnswers.includes(-1)}>
                      Submit Quiz
                    </button>
                  </div>
                )}
                {quizResult && (
                  <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                    <div style={{ fontSize: 56, marginBottom: 16 }}>{quizResult.percentage >= 70 ? '🏆' : '📚'}</div>
                    <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, marginBottom: 8 }}>
                      {quizResult.score}/{quizResult.total} Correct
                    </h3>
                    <div style={{ fontSize: 48, fontWeight: 800, color: quizResult.percentage >= 70 ? '#43e97b' : '#ff6b6b', marginBottom: 16 }}>
                      {quizResult.percentage}%
                    </div>
                    <p style={{ color: '#9090b0' }}>
                      {quizResult.percentage >= 70 ? 'Great job! You passed the quiz.' : 'Review the lessons and try again.'}
                    </p>
                    <button className="btn btn-outline" onClick={() => { setQuizResult(null); setQuizMode(false); }} style={{ marginTop: 20 }}>
                      Retake Quiz
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <div className="card" style={{ position: 'sticky', top: 80 }}>
              <h3 style={{ fontFamily: 'Syne,sans-serif', marginBottom: 16 }}>Course Info</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  ['📚', 'Lessons', course.lessons?.length],
                  ['⏱', 'Duration', course.duration],
                  ['📊', 'Category', course.category],
                  ['👨‍🏫', 'Instructor', course.instructor_name],
                  ['🎯', 'Level', 'Beginner to Advanced'],
                  ['🔐', 'Access', 'Lifetime'],
                ].map(([icon, label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid #2a2a3a' }}>
                    <span style={{ color: '#9090b0', fontSize: 14 }}>{icon} {label}</span>
                    <span style={{ fontWeight: 500, fontSize: 14 }}>{val}</span>
                  </div>
                ))}
              </div>
              {!enrolled && (
                <button className="btn btn-primary" onClick={handleEnroll} style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}>
                  Enroll Now
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', padding: '40px 24px' },
  container: { maxWidth: 1200, margin: '0 auto' },
  hero: { textAlign: 'center', padding: '48px 32px', marginBottom: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 },
  title: { fontFamily: 'Syne, sans-serif', fontSize: 36, fontWeight: 800, maxWidth: 700, lineHeight: 1.2 },
  meta: { display: 'flex', gap: 24, color: '#9090b0', fontSize: 14, flexWrap: 'wrap', justifyContent: 'center' },
  progressBox: { width: '100%', maxWidth: 400, background: '#1c1c27', borderRadius: 12, padding: 20 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' },
  sectionTitle: { fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700, marginBottom: 20 },
  lessonCard: { background: '#13131a', border: '1px solid #2a2a3a', borderRadius: 12, overflow: 'hidden', cursor: 'pointer', transition: 'border-color 0.2s' },
  lessonActive: { border: '1px solid #6c63ff' },
  lessonDone: { borderColor: 'rgba(67,233,123,0.3)' },
  lessonHeader: { display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px' },
  lessonNum: { width: 32, height: 32, borderRadius: '50%', background: '#2a2a3a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 },
  lessonBody: { padding: '0 20px 20px 66px' },
  option: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 8, border: '1px solid #2a2a3a', cursor: 'pointer', fontSize: 14 },
  optionSelected: { border: '1px solid #6c63ff', background: 'rgba(108,99,255,0.1)' },
};

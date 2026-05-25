const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'learnflow_secret_2024';
const DB_PATH = path.join(__dirname, 'learnflow.db');

app.use(cors());
app.use(express.json());

let db;

// Initialize DB
async function initDB() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'student',
    created_at TEXT DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    instructor_id TEXT,
    instructor_name TEXT,
    category TEXT,
    duration TEXT,
    thumbnail TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (instructor_id) REFERENCES users(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    course_id TEXT,
    title TEXT NOT NULL,
    content TEXT,
    video_url TEXT,
    duration TEXT,
    order_num INTEGER,
    FOREIGN KEY (course_id) REFERENCES courses(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS enrollments (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    course_id TEXT,
    enrolled_at TEXT DEFAULT (datetime('now')),
    progress INTEGER DEFAULT 0,
    completed INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS lesson_progress (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    lesson_id TEXT,
    completed INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (lesson_id) REFERENCES lessons(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS quizzes (
    id TEXT PRIMARY KEY,
    course_id TEXT,
    title TEXT,
    questions TEXT,
    FOREIGN KEY (course_id) REFERENCES courses(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS quiz_results (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    quiz_id TEXT,
    score INTEGER,
    total INTEGER,
    submitted_at TEXT DEFAULT (datetime('now'))
  )`);

  // Seed demo data
  seedDemoData();
  saveDB();
  console.log('Database initialized');
}

function saveDB() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function query(sql, params = []) {
  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    return rows;
  } catch (e) {
    return [];
  }
}

function run(sql, params = []) {
  try {
    db.run(sql, params);
    saveDB();
    return true;
  } catch (e) {
    console.error('DB Error:', e.message);
    return false;
  }
}

function seedDemoData() {
  const existing = query('SELECT id FROM users LIMIT 1');
  if (existing.length > 0) return;

  const adminId = uuidv4();
  const instructorId = uuidv4();
  const studentId = uuidv4();

  const adminHash = bcrypt.hashSync('admin123', 10);
  const instructorHash = bcrypt.hashSync('instructor123', 10);
  const studentHash = bcrypt.hashSync('student123', 10);

  db.run(`INSERT INTO users VALUES (?,?,?,?,?,datetime('now'))`, [adminId, 'Admin User', 'admin@learnflow.com', adminHash, 'admin']);
  db.run(`INSERT INTO users VALUES (?,?,?,?,?,datetime('now'))`, [instructorId, 'Dr. Sarah Johnson', 'instructor@learnflow.com', instructorHash, 'instructor']);
  db.run(`INSERT INTO users VALUES (?,?,?,?,?,datetime('now'))`, [studentId, 'Alex Kumar', 'student@learnflow.com', studentHash, 'student']);

  const courses = [
    { id: uuidv4(), title: 'Full Stack Web Development', desc: 'Master React, Node.js, and databases to build production-ready web apps.', cat: 'Technology', dur: '40 hours', thumb: '🌐' },
    { id: uuidv4(), title: 'Data Science with Python', desc: 'Learn data analysis, visualization, and machine learning with Python.', cat: 'Data Science', dur: '35 hours', thumb: '📊' },
    { id: uuidv4(), title: 'UI/UX Design Fundamentals', desc: 'Design beautiful and user-friendly interfaces using modern design principles.', cat: 'Design', dur: '20 hours', thumb: '🎨' },
    { id: uuidv4(), title: 'Digital Marketing Strategy', desc: 'Build and execute effective digital marketing campaigns across all channels.', cat: 'Marketing', dur: '15 hours', thumb: '📱' },
    { id: uuidv4(), title: 'Cloud Computing with AWS', desc: 'Deploy and manage scalable applications on Amazon Web Services.', cat: 'Technology', dur: '30 hours', thumb: '☁️' },
    { id: uuidv4(), title: 'Business Analytics', desc: 'Use data to drive business decisions and improve organizational performance.', cat: 'Business', dur: '25 hours', thumb: '📈' },
  ];

  for (const c of courses) {
    db.run(`INSERT INTO courses VALUES (?,?,?,?,?,?,?,?,datetime('now'))`,
      [c.id, c.title, c.desc, instructorId, 'Dr. Sarah Johnson', c.cat, c.dur, c.thumb]);

    const lessons = [
      { id: uuidv4(), title: 'Introduction & Overview', content: 'Welcome to this course! In this lesson we cover the fundamentals and set up your learning environment.', dur: '15 min', order: 1 },
      { id: uuidv4(), title: 'Core Concepts', content: 'Deep dive into the core concepts that form the foundation of this subject.', dur: '30 min', order: 2 },
      { id: uuidv4(), title: 'Hands-on Practice', content: 'Apply what you have learned through guided exercises and real-world examples.', dur: '45 min', order: 3 },
      { id: uuidv4(), title: 'Advanced Topics', content: 'Explore advanced techniques and best practices used by industry professionals.', dur: '40 min', order: 4 },
      { id: uuidv4(), title: 'Project & Assessment', content: 'Build a complete project and test your knowledge with a comprehensive assessment.', dur: '60 min', order: 5 },
    ];

    for (const l of lessons) {
      db.run(`INSERT INTO lessons VALUES (?,?,?,?,?,?,?)`,
        [l.id, c.id, l.title, l.content, '', l.dur, l.order]);
    }

    // Quiz for each course
    const quizId = uuidv4();
    const questions = JSON.stringify([
      { q: `What is the primary goal of ${c.title}?`, options: ['Learn theory only', 'Build practical skills', 'Pass an exam', 'None of the above'], answer: 1 },
      { q: 'What approach is best for learning?', options: ['Reading only', 'Practice and repetition', 'Watching videos', 'Skipping basics'], answer: 1 },
      { q: 'How should you approach complex topics?', options: ['Skip them', 'Break into smaller parts', 'Memorize everything', 'Ask others to do it'], answer: 1 },
    ]);
    db.run(`INSERT INTO quizzes VALUES (?,?,?,?)`, [quizId, c.id, `${c.title} Quiz`, questions]);

    // Enroll demo student in first 3 courses
    if (courses.indexOf(c) < 3) {
      db.run(`INSERT INTO enrollments VALUES (?,?,?,datetime('now'),?,?)`,
        [uuidv4(), studentId, c.id, Math.floor(Math.random() * 80) + 10, 0]);
    }
  }
}

// Auth middleware
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ── AUTH ROUTES ──
app.post('/api/register', async (req, res) => {
  const { name, email, password, role = 'student' } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

  const existing = query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) return res.status(400).json({ error: 'Email already exists' });

  const hash = bcrypt.hashSync(password, 10);
  const id = uuidv4();
  run(`INSERT INTO users VALUES (?,?,?,?,?,datetime('now'))`, [id, name, email, hash, role]);

  const token = jwt.sign({ id, name, email, role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id, name, email, role } });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const users = query('SELECT * FROM users WHERE email = ?', [email]);
  if (!users.length) return res.status(401).json({ error: 'Invalid credentials' });

  const user = users[0];
  if (!bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// ── COURSE ROUTES ──
app.get('/api/courses', (req, res) => {
  const { category, search } = req.query;
  let sql = 'SELECT * FROM courses WHERE 1=1';
  const params = [];
  if (category && category !== 'All') { sql += ' AND category = ?'; params.push(category); }
  if (search) { sql += ' AND (title LIKE ? OR description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  sql += ' ORDER BY created_at DESC';
  res.json(query(sql, params));
});

app.get('/api/courses/:id', (req, res) => {
  const courses = query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
  if (!courses.length) return res.status(404).json({ error: 'Not found' });
  const course = courses[0];
  course.lessons = query('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_num', [req.params.id]);
  course.quiz = query('SELECT * FROM quizzes WHERE course_id = ? LIMIT 1', [req.params.id])[0] || null;
  res.json(course);
});

app.post('/api/courses', auth, (req, res) => {
  if (!['instructor', 'admin'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  const { title, description, category, duration, thumbnail } = req.body;
  const id = uuidv4();
  run(`INSERT INTO courses VALUES (?,?,?,?,?,?,?,?,datetime('now'))`,
    [id, title, description, req.user.id, req.user.name, category, duration, thumbnail || '📚']);
  res.json({ id, message: 'Course created' });
});

app.put('/api/courses/:id', auth, (req, res) => {
  if (!['instructor', 'admin'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  const { title, description, category, duration } = req.body;
  run('UPDATE courses SET title=?, description=?, category=?, duration=? WHERE id=?',
    [title, description, category, duration, req.params.id]);
  res.json({ message: 'Updated' });
});

app.delete('/api/courses/:id', auth, (req, res) => {
  if (!['instructor', 'admin'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  run('DELETE FROM courses WHERE id=?', [req.params.id]);
  run('DELETE FROM lessons WHERE course_id=?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ── LESSON ROUTES ──
app.post('/api/courses/:courseId/lessons', auth, (req, res) => {
  if (!['instructor', 'admin'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  const { title, content, duration } = req.body;
  const existing = query('SELECT COUNT(*) as cnt FROM lessons WHERE course_id=?', [req.params.courseId]);
  const order = (existing[0]?.cnt || 0) + 1;
  const id = uuidv4();
  run('INSERT INTO lessons VALUES (?,?,?,?,?,?,?)', [id, req.params.courseId, title, content, '', duration || '30 min', order]);
  res.json({ id, message: 'Lesson created' });
});

// ── ENROLLMENT ROUTES ──
app.post('/api/enroll/:courseId', auth, (req, res) => {
  const existing = query('SELECT id FROM enrollments WHERE user_id=? AND course_id=?', [req.user.id, req.params.courseId]);
  if (existing.length) return res.status(400).json({ error: 'Already enrolled' });
  run('INSERT INTO enrollments VALUES (?,?,?,datetime(\'now\'),?,?)', [uuidv4(), req.user.id, req.params.courseId, 0, 0]);
  res.json({ message: 'Enrolled successfully' });
});

app.get('/api/my-courses', auth, (req, res) => {
  const rows = query(`
    SELECT c.*, e.progress, e.enrolled_at, e.completed
    FROM enrollments e JOIN courses c ON e.course_id = c.id
    WHERE e.user_id = ? ORDER BY e.enrolled_at DESC
  `, [req.user.id]);
  res.json(rows);
});

app.put('/api/progress/:courseId', auth, (req, res) => {
  const { progress } = req.body;
  run('UPDATE enrollments SET progress=?, completed=? WHERE user_id=? AND course_id=?',
    [progress, progress >= 100 ? 1 : 0, req.user.id, req.params.courseId]);
  res.json({ message: 'Progress updated' });
});

app.post('/api/lesson-complete/:lessonId', auth, (req, res) => {
  const existing = query('SELECT id FROM lesson_progress WHERE user_id=? AND lesson_id=?', [req.user.id, req.params.lessonId]);
  if (!existing.length) {
    run('INSERT INTO lesson_progress VALUES (?,?,?,?)', [uuidv4(), req.user.id, req.params.lessonId, 1]);
  } else {
    run('UPDATE lesson_progress SET completed=1 WHERE user_id=? AND lesson_id=?', [req.user.id, req.params.lessonId]);
  }
  res.json({ message: 'Marked complete' });
});

app.get('/api/lesson-progress/:courseId', auth, (req, res) => {
  const lessons = query('SELECT id FROM lessons WHERE course_id=?', [req.params.courseId]);
  const completed = query(`
    SELECT lp.lesson_id FROM lesson_progress lp
    JOIN lessons l ON lp.lesson_id = l.id
    WHERE lp.user_id=? AND l.course_id=? AND lp.completed=1
  `, [req.user.id, req.params.courseId]);
  res.json({ total: lessons.length, completed: completed.map(r => r.lesson_id) });
});

// ── QUIZ ROUTES ──
app.post('/api/quiz-submit/:quizId', auth, (req, res) => {
  const { answers } = req.body;
  const quizzes = query('SELECT * FROM quizzes WHERE id=?', [req.params.quizId]);
  if (!quizzes.length) return res.status(404).json({ error: 'Quiz not found' });

  const questions = JSON.parse(quizzes[0].questions);
  let score = 0;
  answers.forEach((ans, i) => {
    if (questions[i] && ans === questions[i].answer) score++;
  });

  run('INSERT INTO quiz_results VALUES (?,?,?,?,?,datetime(\'now\'))',
    [uuidv4(), req.user.id, req.params.quizId, score, questions.length]);

  res.json({ score, total: questions.length, percentage: Math.round((score / questions.length) * 100) });
});

// ── DASHBOARD ──
app.get('/api/dashboard', auth, (req, res) => {
  if (req.user.role === 'student') {
    const enrolled = query('SELECT COUNT(*) as cnt FROM enrollments WHERE user_id=?', [req.user.id])[0]?.cnt || 0;
    const completed = query('SELECT COUNT(*) as cnt FROM enrollments WHERE user_id=? AND completed=1', [req.user.id])[0]?.cnt || 0;
    const avgProgress = query('SELECT AVG(progress) as avg FROM enrollments WHERE user_id=?', [req.user.id])[0]?.avg || 0;
    const quizzesTaken = query('SELECT COUNT(*) as cnt FROM quiz_results WHERE user_id=?', [req.user.id])[0]?.cnt || 0;
    res.json({ enrolled, completed, avgProgress: Math.round(avgProgress), quizzesTaken });
  } else {
    const totalCourses = query('SELECT COUNT(*) as cnt FROM courses WHERE instructor_id=?', [req.user.id])[0]?.cnt || 0;
    const totalStudents = query('SELECT COUNT(DISTINCT user_id) as cnt FROM enrollments WHERE course_id IN (SELECT id FROM courses WHERE instructor_id=?)', [req.user.id])[0]?.cnt || 0;
    const totalCoursesSite = query('SELECT COUNT(*) as cnt FROM courses')[0]?.cnt || 0;
    const totalUsersSite = query('SELECT COUNT(*) as cnt FROM users')[0]?.cnt || 0;
    res.json({ totalCourses, totalStudents, totalCoursesSite, totalUsersSite });
  }
});

app.get('/api/users', auth, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  res.json(query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'));
});

initDB().then(() => {
  app.listen(PORT, () => console.log(`LearnFlow API running on port ${PORT}`));
});

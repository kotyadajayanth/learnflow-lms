# ⚡ LearnFlow — Smart Learning Management System

A full-stack Learning Management System (LMS) built with **ReactJS**, **Node.js + Express**, and **SQLite** (via sql.js). LearnFlow enables students to enroll in courses, track progress, and take quizzes — while instructors and admins can manage the entire platform.

---

## 🚀 Features

### 👨‍🎓 Student Role
- Browse and search courses by category
- Enroll in courses for free
- Track lesson-by-lesson progress with a visual progress bar
- Take quizzes and get instant scored results
- Dashboard with enrollment stats and "Continue Learning" section
- My Learning page with filters (In Progress / Completed / Not Started)

### 👨‍🏫 Instructor Role
- Create and manage courses (title, description, category, duration, emoji thumbnail)
- Add lessons to courses dynamically
- View student enrollment stats on dashboard

### 🔐 Admin Role
- Full course management (all platform courses)
- User management — view all users with roles
- Platform-wide analytics

### General
- JWT-based authentication (Register / Login)
- Role-based access control (student / instructor / admin)
- Responsive design — works on mobile and desktop
- Beautiful dark UI with smooth transitions

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | ReactJS 18, React Router v6 |
| Styling | CSS-in-JS (inline), Google Fonts (Syne + DM Sans) |
| Backend | Node.js, Express.js |
| Database | SQLite via sql.js (pure JavaScript) |
| Auth | JWT (jsonwebtoken), bcryptjs |

---

## 📦 Project Structure

```
learnflow/
├── backend/
│   ├── server.js          # Express API (all routes)
│   ├── package.json
│   └── learnflow.db       # SQLite DB (auto-created on first run)
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── App.js          # Routes + Auth guard
    │   ├── api.js          # Axios instance
    │   ├── index.css       # Global styles + CSS variables
    │   ├── context/AuthContext.js
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   └── CourseCard.js
    │   └── pages/
    │       ├── Home.js
    │       ├── Login.js
    │       ├── Register.js
    │       ├── Dashboard.js
    │       ├── Courses.js
    │       ├── CourseDetail.js
    │       ├── MyCourses.js
    │       └── Manage.js
    └── package.json
```

---

## ⚙️ Setup & Run Locally

### Prerequisites
- Node.js v16+
- npm

### 1. Backend Setup
```bash
cd backend
npm install
node server.js
# API runs on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm start
# App runs on http://localhost:3000
```

### 3. Build for Production
```bash
cd frontend
npm run build
# Serve the build/ folder with any static server
```

---

## 🔑 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Student | student@learnflow.com | student123 |
| Instructor | instructor@learnflow.com | instructor123 |
| Admin | admin@learnflow.com | admin123 |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Register new user |
| POST | `/api/login` | Login and get JWT |

### Courses
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/courses` | No | List all courses (filter by category/search) |
| GET | `/api/courses/:id` | No | Get course with lessons & quiz |
| POST | `/api/courses` | Instructor/Admin | Create course |
| PUT | `/api/courses/:id` | Instructor/Admin | Update course |
| DELETE | `/api/courses/:id` | Instructor/Admin | Delete course |

### Lessons
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/courses/:id/lessons` | Instructor/Admin | Add lesson to course |

### Enrollment & Progress
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/enroll/:courseId` | Student | Enroll in course |
| GET | `/api/my-courses` | Student | Get enrolled courses |
| PUT | `/api/progress/:courseId` | Student | Update course progress |
| POST | `/api/lesson-complete/:lessonId` | Student | Mark lesson complete |
| GET | `/api/lesson-progress/:courseId` | Student | Get lesson completion status |

### Quiz
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/quiz-submit/:quizId` | Student | Submit quiz answers, get score |

### Dashboard & Admin
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/dashboard` | Any | Role-specific stats |
| GET | `/api/users` | Admin | All users |

---

## 🗄️ Database Schema

- **users** — id, name, email, password (hashed), role, created_at
- **courses** — id, title, description, instructor_id, category, duration, thumbnail
- **lessons** — id, course_id, title, content, duration, order_num
- **enrollments** — id, user_id, course_id, progress, completed
- **lesson_progress** — id, user_id, lesson_id, completed
- **quizzes** — id, course_id, title, questions (JSON)
- **quiz_results** — id, user_id, quiz_id, score, total

---

## 🎨 Design Highlights

- **Dark theme** with CSS variables for consistent theming
- **Syne** display font (headers) + **DM Sans** body font
- Gradient accents: `#6c63ff` (purple) + `#43e97b` (green) + `#ff6b6b` (red)
- Glassmorphism navbar with backdrop-filter blur
- Animated progress bars and smooth transitions

---

## 📝 License

Built as a full-stack project assignment. Free to use and extend.

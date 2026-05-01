====================================================
  TASKFLOW — Team Task Manager
  Full-Stack: Spring Boot 3 + React 18 + JWT Auth
====================================================

HOW TO RUN IN VS CODE
─────────────────────

PREREQUISITES:
  - Java 17+     → https://adoptium.net/
  - Maven 3.8+   → https://maven.apache.org/download.cgi
  - Node.js 18+  → https://nodejs.org/

No MySQL needed — uses H2 embedded database by default.

─────────────────────
STEP 1 — Start Backend (Terminal 1)
─────────────────────
  cd backend
  mvn spring-boot:run

  → API runs at http://localhost:8080
  → H2 Console at http://localhost:8080/h2-console
     JDBC URL: jdbc:h2:file:./taskmanagerdb
     Username: sa   Password: (leave blank)

─────────────────────
STEP 2 — Start Frontend (Terminal 2)
─────────────────────
  cd frontend
  npm install
  npm run dev

  → App runs at http://localhost:5173

─────────────────────
GETTING STARTED
─────────────────────
  1. Open http://localhost:5173
  2. Click "Create one" to sign up
  3. Choose "Admin" role for full access
  4. Create a project from the Projects page
  5. Add tasks via Kanban board or List view
  6. Invite team members by searching their email
  7. Assign tasks & track progress on Dashboard

====================================================
REST API QUICK REFERENCE
====================================================

AUTH (public)
  POST /api/auth/signup   → { name, email, password, role }
  POST /api/auth/login    → { email, password }
  GET  /api/auth/me       → (requires Bearer token)

PROJECTS (requires token)
  GET    /api/projects
  POST   /api/projects
  GET    /api/projects/{id}
  PUT    /api/projects/{id}
  DELETE /api/projects/{id}
  GET    /api/projects/{id}/members
  POST   /api/projects/{id}/members
  DELETE /api/projects/{id}/members/{userId}

TASKS (requires token)
  GET    /api/projects/{id}/tasks
  POST   /api/projects/{id}/tasks
  GET    /api/tasks/{id}
  PUT    /api/tasks/{id}
  DELETE /api/tasks/{id}
  GET    /api/tasks/my
  GET    /api/tasks/overdue

USERS & DASHBOARD (requires token)
  GET    /api/dashboard
  GET    /api/users
  GET    /api/users?search=<query>
  DELETE /api/users/{id}   (Admin only)

====================================================
TECH STACK EXPLAINED
====================================================

BACKEND (backend/)
  Spring Boot 3.2     Web framework
  Spring Security     JWT auth + role-based access
  Spring Data JPA     Database ORM
  H2 Database         Embedded DB (dev) — no install needed
  MySQL               Production DB (Railway)
  JJWT 0.12           JWT token generation/validation
  BCrypt              Password hashing
  Lombok              Boilerplate reduction
  Validation API      Request validation (@NotBlank, @Email)

FRONTEND (frontend/)
  React 18            UI library
  Vite                Build tool + dev server
  React Router v6     Client-side routing
  Axios               HTTP client with interceptors
  Google Fonts        Syne + DM Sans typography

SECURITY
  Passwords hashed with BCrypt (cost 10)
  JWT tokens expire after 7 days
  All API routes protected except /api/auth/*
  Role-based guards: ADMIN vs MEMBER
  CORS configured for localhost:5173 and prod domain

====================================================
PROJECT STRUCTURE
====================================================

team-task-manager/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/taskmanager/
│       ├── TaskManagerApplication.java
│       ├── config/SecurityConfig.java
│       ├── controller/ (Auth, Project, Task, User)
│       ├── dto/        (Request/Response DTOs)
│       ├── exception/  (Global error handler)
│       ├── model/      (User, Project, Task, ProjectMember)
│       ├── repository/ (JPA repositories)
│       ├── security/   (JwtUtil, JwtFilter)
│       └── service/    (Auth, Project, Task, Dashboard, User)
│
├── frontend/
│   ├── vite.config.js
│   └── src/
│       ├── api.js
│       ├── App.jsx
│       ├── context/AuthContext.jsx
│       ├── components/Layout.jsx
│       └── pages/ (Login, Signup, Dashboard, Projects,
│                   ProjectDetail, Tasks, Members)
│
└── README.md

====================================================

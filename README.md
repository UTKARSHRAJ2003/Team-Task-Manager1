# 🚀 TaskFlow — Team Task Manager

A full-stack project & task management web app with role-based access control.

**Stack:** Spring Boot 3 + Java 17 + H2/MySQL · React 18 + Vite · JWT Auth

---

## ✨ Features

| Feature | Details |
|---|---|
| **Auth** | JWT signup/login, BCrypt passwords, 7-day tokens |
| **Roles** | Admin (full control) vs Member (view/work) |
| **Projects** | Create, update, delete, archive projects |
| **Tasks** | Kanban board + List view, status/priority/deadline |
| **Team** | Add/remove members per project, search users |
| **Dashboard** | Stats, progress bars, recent activity |
| **Overdue** | Automatic overdue detection & alerts |

---

## 🖥️ Run Locally in VS Code

### Prerequisites
- **Java 17+** — [Download](https://adoptium.net/)
- **Maven 3.8+** — [Download](https://maven.apache.org/download.cgi)
- **Node.js 18+** — [Download](https://nodejs.org/)

> ✅ **No MySQL needed** — uses H2 embedded DB by default.

---

### Terminal 1 — Start Backend

```bash
cd backend
mvn spring-boot:run
```

Backend starts at **http://localhost:8080**

- H2 Console: http://localhost:8080/h2-console
  - JDBC URL: `jdbc:h2:file:./taskmanagerdb`
  - Username: `sa` · Password: *(empty)*

---

### Terminal 2 — Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend starts at **http://localhost:5173**

---

## 🔑 REST API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login, get JWT token |
| GET | `/api/auth/me` | Get current user info |

**Signup body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@company.com",
  "password": "secret123",
  "role": "ADMIN"
}
```

**Login body:**
```json
{ "email": "jane@company.com", "password": "secret123" }
```

All subsequent requests require header:
```
Authorization: Bearer <token>
```

---

### Projects
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/projects` | All members |
| GET | `/api/projects/{id}` | Project members |
| POST | `/api/projects` | Any user |
| PUT | `/api/projects/{id}` | Project admin |
| DELETE | `/api/projects/{id}` | Owner only |
| GET | `/api/projects/{id}/members` | Project members |
| POST | `/api/projects/{id}/members` | Project admin |
| DELETE | `/api/projects/{id}/members/{userId}` | Project admin |

**Create project body:**
```json
{
  "name": "Website Redesign",
  "description": "Q2 redesign initiative",
  "deadline": "2025-06-30"
}
```

---

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects/{id}/tasks` | List project tasks |
| POST | `/api/projects/{id}/tasks` | Create task |
| GET | `/api/tasks/{id}` | Get single task |
| PUT | `/api/tasks/{id}` | Update task |
| DELETE | `/api/tasks/{id}` | Delete task |
| GET | `/api/tasks/my` | My assigned tasks |
| GET | `/api/tasks/overdue` | My overdue tasks |

**Create task body:**
```json
{
  "title": "Design homepage mockup",
  "description": "Use Figma, follow brand guidelines",
  "priority": "HIGH",
  "assigneeId": 2,
  "deadline": "2025-05-15"
}
```

**Update task (status change):**
```json
{ "status": "IN_PROGRESS" }
```

**Valid statuses:** `TODO` · `IN_PROGRESS` · `REVIEW` · `DONE`
**Valid priorities:** `LOW` · `MEDIUM` · `HIGH` · `URGENT`

---

### Users & Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Summary stats |
| GET | `/api/users` | List all users |
| GET | `/api/users?search=jane` | Search users |
| GET | `/api/users/{id}` | Get user by ID |
| DELETE | `/api/users/{id}` | Delete user (Admin only) |

---

## 🚂 Railway Deployment

### Backend

1. Create a new Railway project → **New Service → GitHub Repo**
2. Add a **MySQL** plugin to the project
3. Set environment variables on the backend service:

| Variable | Value |
|----------|-------|
| `SPRING_PROFILES_ACTIVE` | `mysql` |
| `DB_URL` | `jdbc:mysql://<host>:<port>/railway` |
| `DB_USERNAME` | *(from Railway MySQL vars)* |
| `DB_PASSWORD` | *(from Railway MySQL vars)* |
| `APP_JWT_SECRET` | *(any long random string)* |
| `APP_CORS_ALLOWED_ORIGINS` | `https://your-frontend.up.railway.app` |

4. Railway auto-detects Maven and runs `mvn package`

### Frontend

1. Add another service → GitHub Repo (same repo, `frontend/` subfolder)
2. Set **Root Directory** to `frontend`
3. Set env variable: `VITE_API_URL=https://your-backend.up.railway.app`
4. Update `vite.config.js` proxy target to your backend URL

---

## 📁 Project Structure

```
team-task-manager/
├── backend/                        # Spring Boot API
│   ├── pom.xml
│   └── src/main/java/com/taskmanager/
│       ├── TaskManagerApplication.java
│       ├── config/
│       │   └── SecurityConfig.java       # CORS + JWT + roles
│       ├── controller/
│       │   ├── AuthController.java       # POST /api/auth/*
│       │   ├── ProjectController.java    # CRUD /api/projects/*
│       │   ├── TaskController.java       # CRUD /api/tasks/*
│       │   └── UserController.java       # /api/users, /api/dashboard
│       ├── dto/                          # Request/Response objects
│       ├── exception/
│       │   └── GlobalExceptionHandler.java
│       ├── model/
│       │   ├── User.java                 # users table
│       │   ├── Project.java              # projects table
│       │   ├── Task.java                 # tasks table
│       │   └── ProjectMember.java        # project_members join table
│       ├── repository/                   # Spring Data JPA repos
│       ├── security/
│       │   ├── JwtUtil.java              # token generation/validation
│       │   └── JwtFilter.java            # request filter
│       └── service/                      # Business logic layer
│
├── frontend/                       # React + Vite SPA
│   ├── vite.config.js              # dev proxy → localhost:8080
│   └── src/
│       ├── api.js                  # Axios client + interceptors
│       ├── App.jsx                 # Routes
│       ├── context/AuthContext.jsx # Global auth state
│       ├── components/Layout.jsx   # Sidebar nav
│       └── pages/
│           ├── Login.jsx           # /login
│           ├── Signup.jsx          # /signup
│           ├── Dashboard.jsx       # /dashboard — stats
│           ├── Projects.jsx        # /projects — project list
│           ├── ProjectDetail.jsx   # /projects/:id — kanban + members
│           ├── Tasks.jsx           # /tasks — my assigned tasks
│           └── Members.jsx         # /members — all users
│
└── README.md
```

---

## 🔐 Role-Based Access Control

| Action | Member | Admin |
|--------|--------|-------|
| View their projects/tasks | ✅ | ✅ |
| Create projects | ✅ | ✅ |
| Create/update tasks | ✅ (in joined projects) | ✅ |
| Add/remove project members | ❌ | ✅ (project admin) |
| Delete projects | ❌ | ✅ (owner only) |
| Delete other users | ❌ | ✅ (system admin) |

---

## 🛠️ VS Code Tips

Install these extensions for the best dev experience:

- **Extension Pack for Java** (Microsoft)
- **Spring Boot Extension Pack** (VMware)
- **ES7+ React snippets** (dsznajder)
- **Prettier** (code formatter)

Use **Split Terminal** in VS Code to run backend and frontend side by side.

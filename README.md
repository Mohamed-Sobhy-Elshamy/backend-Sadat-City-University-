# SADAT University Management System - Backend API

A complete, robust, and scalable backend system for SADAT University Management. Built with Node.js, Express, and PostgreSQL, this system handles full academic lifecycles including enrollment, grade management, attendance, dynamic GPA calculation, and comprehensive audit logging.

## 🛠 Technology Stack
*   **Runtime:** Node.js (v20)
*   **Framework:** Express.js
*   **Database:** PostgreSQL (with `pg` connection pooling)
*   **Authentication & Auth:** JWT (`jsonwebtoken`) + Password Hashing (`bcryptjs`)
*   **Validation:** Joi
*   **Security:** Helmet, CORS, Express Rate Limit
*   **Deployment:** Docker + Docker Compose

---

## 📁 Project Structure

```text
sadat-university-backend/
├── src/
│   ├── app.js                   # Express app setup and middleware
│   ├── config/
│   │   ├── database.js          # PostgreSQL pool connection
│   │   └── environment.js       # ENV variables validation
│   ├── middleware/
│   │   ├── auth.middleware.js   # JWT Bearer token verification
│   │   ├── role.middleware.js   # RBAC checking (authorize)
│   │   ├── error.middleware.js  # Global error handler (SQL conflicts mapped)
│   │   └── validate.middleware.js # Joi request body & query validation
│   ├── modules/
│   │   ├── auth/                # Login, Register, Refresh Token
│   │   ├── super-admin/         # Full CRUD over university infrastructure
│   │   ├── faculty-admin/       # Department, course, and student ops scoped by faculty
│   │   ├── doctor/              # Grades, attendance, announcements, and schedules
│   │   └── student/             # Course enrollment, GPA, grades, and schedule viewing
│   └── utils/
│       ├── apiResponse.js       # Standardized JSON response helper
│       ├── asyncHandler.js      # Try/catch wrapper
│       ├── gpaCalculator.js     # Letter grade thresholds & 4.0 scale math
│       └── jwtHelper.js         # Token generation & expiry checks
├── database/
│   ├── schema.sql               # Complete SQL schema & ENUMs
│   └── seeds.sql                # Starter data for all roles and tables
├── Dockerfile                   # Prod-ready container definition
├── docker-compose.yml           # Backend + Postgres + pgAdmin orchestration
├── server.js                    # Entry point & graceful shutdown
└── package.json                 # Scripts and dependencies
```

---

## 💾 Database Overview (PostgreSQL)

The database consists of 15 fully relational tables utilizing strict Foreign Key constraints and `ON DELETE CASCADE` actions:

1.  **users**: Core entity mapping `email`, `role`, and `status`.
2.  **faculties** & **departments**: University organizational structure.
3.  **academic_levels** & **semesters**: Time blocks and progression mapping.
4.  **courses**: Driven by credit hours and max capacities.
5.  **enrollments**: Links students to courses; acts transactionally with Grades.
6.  **grades**: Weighted scoring `(Quiz*0.1) + (Mid*0.3) + (Final*0.6)`. Automatically converts to Letter Grade and impacts cumulative GPA.
7.  **attendance**: Tracked by lecture date `(PRESENT, ABSENT, EXCUSED)`.
8.  **schedule**: Maps courses to days and timeblocks.
9.  **student_profile** / **doctor_profile**: Extended demographics and department linking.
10. **announcements**: Role-targeted notifications.
11. **refresh_tokens**: Database-backed JWT refresh list for secure logout.
12. **audit_log**: Trails all `INSERT/UPDATE/DELETE` actions across the system.

---

## 🔐 Roles & Logic Permissions (RBAC)

The system is tightly isolated through specific authorization logic wrappers.

### 1. `SUPER_ADMIN`
*   **Logic:** Complete overarching control.
*   **Capabilities:** Create cross-system accounts, full CRUD on Faculties, Departments, and Semesters. Pull global dashboard statistics and holistic enrollment reports.

### 2. `FACULTY_ADMIN`
*   **Logic:** Scoped specifically to their assigned `dean_id` in the `faculties` table.
*   **Capabilities:** Can manage Departments, assign Doctors, create new Courses, and manage Student active statuses *only* within their own Faculty ecosystem.

### 3. `DOCTOR`
*   **Logic:** Scoped to courses where their `doctor_id` matches `lecturer_id`.
*   **Capabilities:** View their class rosters, push single/bulk grade updates (which dynamically recount GPA), record attendance ledgers by date, drop announcements targeted to their students, and publish their syllabus schedule.

### 4. `STUDENT`
*   **Logic:** Heavily regulated via `enrollments` and `student_profile`.
*   **Capabilities:** Can browse available courses tied to their department/level. When they enroll, a multi-table database transaction ensures active semester timeline, prevents exceeding class maximum seats, places their enrollment record, and seeds an empty grades record automatically. They can view their cumulative dynamic GPA, individual grades, personalized schedule, and targeted announcements.

---

## 🚀 APIs Reference

### Authentication Base (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
|:---|:---|:---|:---|
| `POST` | `/login` | Validates credentials, returns JWT pair. | No |
| `POST` | `/register/student` | Creates open student account. | No |
| `POST` | `/refresh-token` | Trade refresh token for new access token. | No |
| `GET` | `/me` | Get active profile stats. | Yes |
| `PUT` | `/change-password` | Standard password swap. | Yes |
| `POST` | `/logout` | Invalidates refresh token from DB. | Yes |

### Super Admin Base (`/api/super-admin`) *requires 'SUPER_ADMIN'*
| Method | Endpoint | Description |
|:---|:---|:---|
| `GET/PUT/DEL` | `/users` | Manage all system accounts including roles & status |
| `GET/POST/DEL`| `/faculties` | Configure university scopes & assign deans |
| `GET/POST/DEL`| `/departments` | Configure majors under faculties |
| `GET/POST/DEL`| `/semesters` | Time-gate course enrollments |
| `PATCH` | `/semesters/:id/activate` | Marks singular semester as ACTIVE (transactional) |
| `GET` | `/dashboard` | System-wide aggregates and counts |
| `GET` | `/reports/students` | System-wide student academic status report |

### Faculty Admin Base (`/api/faculty-admin`) *requires 'FACULTY_ADMIN'*
| Method | Endpoint | Description |
|:---|:---|:---|
| `GET/POST` | `/departments` | Manage departments (auto-scoped to Admin's Faculty) |
| `GET/POST/PUT/DEL` | `/courses` | Create/assign syllabus & doctor capacity (faculty scoped) |
| `GET` | `/doctors` | List assigned faculty doctors |
| `GET` | `/students` | List enrolled students in faculty |
| `PATCH` | `/students/:id/status` | Mark GRADUATED / WITHDRAWN / SUSPENDED |

### Doctor Base (`/api/doctor`) *requires 'DOCTOR'*
| Method | Endpoint | Description |
|:---|:---|:---|
| `GET` | `/courses` | Fetch assigned course workloads |
| `GET` | `/courses/:id/students` | Get the roster for a course |
| `GET/PUT` | `/grades/:gradeId` | Provide/Update a specific student's grade matrix |
| `POST` | `/courses/:id/grades/bulk` | Push bulk grade updates for quiz/mid/final |
| `GET/POST` | `/attendance` | Mark PRESENT/ABSENT/EXCUSED matrices |
| `GET/POST` | `/announcements` | Target specific demographics |
| `GET/POST` | `/schedule` | Block off teaching time schemas |
| `GET/PUT` | `/profile` | Set office hours & title |

### Student Base (`/api/student`) *requires 'STUDENT'*
| Method | Endpoint | Description |
|:---|:---|:---|
| `GET` | `/courses` | View active enrollments |
| `GET` | `/available-courses` | Query list of eligible, non-full classes |
| `POST` | `/courses/:id/enroll` | Transactionally claim a seat and initialize logic |
| `DELETE` | `/courses/:id/drop` | Remove enrollment and refund course capacity |
| `GET` | `/grades` | Full transcript breakdown |
| `GET` | `/gpa` | On-the-fly weighted 4.0 math aggregation |
| `GET` | `/attendance` | Fetch absence history |
| `GET` | `/announcements` | View university and professor bulletins |
| `GET` | `/dashboard` | Mini-overview widget data |

---

## ⚙️ Quick Start & Deployment

### 1. Requirements
*   Node.js (v20+)
*   Docker & Docker Compose (optional but recommended)
*   PostgreSQL 15+ (if running locally)

### 2. Standard Local Run 
*If you avoid Docker, ensure PostgreSQL is running.*
```bash
# 1. Install dependencies
npm install

# 2. Setup your env variables 
# Make sure DB credentials match your local postgres
cp .env.example .env

# 3. Create the Database (in psql terminal)
# CREATE DATABASE sadat_university;

# 4. Migrate and Seed tables
npm run db:migrate
npm run db:seed

# 5. Start server
npm run dev
```
The API is available at `http://localhost:5000/api`

### 3. Docker One-Click Run (Highly Recommended)
Docker compose automatically handles setting up the database, running the initial schema files securely, pushing the seed data, and starting the isolated backend environment along with a **pgAdmin UI** interface.

```bash
docker-compose up -d --build
```

**Services:**
*   API Backend: `localhost:5000`
*   Database pgAdmin UI: `localhost:5050`
    *   *pgAdmin Login:* admin@sadat.edu.eg
    *   *pgAdmin Pass:* admin123

---

## 🛡 Validating Environment & Testing

Every single user account generated by `seeds.sql` utilizes bcrypt password hashing.
**The Master Password for all pre-seeded accounts is:**
`Password123!`

### Test Credentials Map:
*   **Super Admin:** `superadmin@sadat.edu.eg`
*   **Faculty Admin (ENG):** `fadmin.eng@sadat.edu.eg`
*   **Faculty Admin (SCI):** `fadmin.sci@sadat.edu.eg`
*   **Doctor Example:** `dr.ahmed@sadat.edu.eg`
*   **Student Example:** `student1@sadat.edu.eg`

### How to use API in Postman
1.  Fire a `POST` request to `http://localhost:5000/api/auth/login` containing raw JSON `{ "email": "student1@sadat.edu.eg", "password": "Password123!" }`
2.  Grab the `accessToken` from the response.
3.  In any further requests (e.g. `GET /api/student/courses`), go to your Headers, add `Authorization` and set the value to `Bearer <your_access_token>`.

---
*Created for SADAT University Management System.*

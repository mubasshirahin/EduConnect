<div align="center">

<img src="docs/screenshots/hero.png" alt="EduConnect: Find the Perfect Tutor for Your Child" width="100%" />

# EduConnect

**Admin-moderated home tuition matching for students, guardians and tutors in Bangladesh.**

A MERN-stack platform where students and guardians send a tuition request, an admin turns it into a job post,
tutors apply, and the admin shortlists, shares profiles, schedules up to three demo classes and confirms the match.
Bilingual (English and বাংলা), with light and dark themes.

<p>
  <img src="https://img.shields.io/badge/React-19-0F1F17?style=for-the-badge&logo=react&logoColor=4CC38A" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-7-0F1F17?style=for-the-badge&logo=vite&logoColor=4CC38A" alt="Vite 7" />
  <img src="https://img.shields.io/badge/ESLint-9-0F1F17?style=for-the-badge&logo=eslint&logoColor=4CC38A" alt="ESLint 9" />
  <img src="https://img.shields.io/badge/i18n-EN%20%7C%20BN-0F1F17?style=for-the-badge&logo=googletranslate&logoColor=4CC38A" alt="English and Bangla" />
  <br />
  <img src="https://img.shields.io/badge/Node.js-22+-1F7A4D?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/Express-4-1F7A4D?style=for-the-badge&logo=express&logoColor=white" alt="Express 4" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose_8-1F7A4D?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB with Mongoose 8" />
  <img src="https://img.shields.io/badge/Auth-JWT-1F7A4D?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT auth" />
</p>

<p>
  <a href="https://github.com/mubasshirahin/EduConnect/actions/workflows/ci-cd.yml"><img src="https://img.shields.io/github/actions/workflow/status/mubasshirahin/EduConnect/ci-cd.yml?branch=main&label=CI%2FCD&style=flat-square" alt="CI/CD status" /></a>
  <img src="https://img.shields.io/github/last-commit/mubasshirahin/EduConnect?style=flat-square" alt="Last commit" />
  <img src="https://img.shields.io/github/repo-size/mubasshirahin/EduConnect?style=flat-square" alt="Repo size" />
</p>

[About](#about) · [Features](#features) · [Screenshots](#screenshots) · [Design docs](#design-documentation) · [Tech stack](#tech-stack) · [Getting started](#getting-started) · [API](#api-overview) · [CI/CD](#cicd) · [Authors](#authors)

</div>

---

## About

Finding a home tutor in Bangladesh usually happens through word of mouth, Facebook groups and tuition media agents. Guardians can't easily compare tutors, tutors chase posts that are already filled, and neither side knows whether the other is reliable until money has changed hands.

**EduConnect** puts an admin in the middle of every match. A student or guardian sends a structured tuition request (subject, class, medium, area, schedule and budget). An admin reviews it and publishes it on the job board. Tutors apply, the admin shortlists them and shares a tutor's profile with the guardian, then appoints one tutor for **up to three demo classes** before the job is confirmed.

### Who it's for

| | Student / guardian | Teacher (tutor) | Admin |
| --- | --- | --- | --- |
| **Who** | Students and their guardians looking for a home tutor | Tutors looking for tuition jobs | Platform moderators |
| **Sign-up** | Self-registration with the **Student** role | Self-registration with the **Teacher** role | Configured on the server in `ADMIN_ACCOUNTS`; admin sign-up is disabled |
| **Can do** | Send tuition requests, follow request status, receive tutor profiles, write blog posts, file complaints | Browse and save jobs, apply or withdraw, track application status, write blog posts, file complaints | Accept requests into jobs, post jobs, manage applicants, block users, read complaints |

> [!IMPORTANT]
> **Every match goes through an admin.** Students never post jobs directly: a request is published only when an admin accepts it. A job can be **confirmed only after the appointed teacher has completed 3 demo classes**, and only one teacher per job can be appointed, confirmed or hired at a time. Both rules are enforced on the server.

## Features

<table>
<tr>
<td width="50%" valign="top">

### For students and guardians
- **Structured tuition requests** sent to the admin from Messages: subject, class, medium, area, landmark, schedule, budget and notes
- **Dashboard** with total, live and pending requests, shared profiles and confirmed matches
- **Tutor profiles in chat**: the admin shares a shortlisted tutor's summary straight into the conversation
- **Status page** to follow each request from *pending* to *accepted* and posted
- **Complaints** form that goes to the admin team

</td>
<td width="50%" valign="top">

### For teachers
- **Job board** with search, auto-filled location, subject and class filters, and pagination
- **One-click apply and withdraw**; the admin is notified in Messages on every application
- **Saved jobs** (bookmarks) stored on the account
- **Application status** across the pipeline: pending → shortlisted → profile shared → appointed → confirmed
- **Appointment and confirmation notices** delivered as messages, with demo-class progress (x/3)

</td>
</tr>
<tr>
<td width="50%" valign="top">

### For admins
- **Accept & post**: one click turns a tuition request into a job post linked back to the conversation
- **Applicant management**: shortlist, share profile with the guardian, appoint, log demo classes, confirm or reject
- **User management**: filter by role or blocked state, view a user's profile and messages, block or unblock
- **Platform stats**: users, admins, jobs and blocked accounts
- **Complaints inbox** from students and teachers

</td>
<td width="50%" valign="top">

### Trust, community and experience
- **Passwords hashed with bcrypt** (12 rounds) and **JWT** sessions that last 7 days
- **Blocked accounts can't sign in**, and admin accounts can't be blocked
- **Blog** for study tips, with 1–5 star ratings (authors can't rate their own posts) and threaded comments
- **Reviews** page for students and teachers
- **English / বাংলা** language toggle, **light and dark** themes, a mobile navbar and a Help Hub with FAQs

</td>
</tr>
</table>

## Screenshots

<table>
<tr>
<td><img src="docs/screenshots/hero.png" alt="Landing page in dark mode" /></td>
<td><img src="docs/screenshots/home-light.png" alt="Landing page in light mode" /></td>
</tr>
<tr>
<td align="center"><sub><b>Landing</b>: dark mode</sub></td>
<td align="center"><sub><b>Landing</b>: light mode</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/student-dashboard.png" alt="Student dashboard" /></td>
<td><img src="docs/screenshots/admin-messages.png" alt="Admin reviewing a tuition request" /></td>
</tr>
<tr>
<td align="center"><sub><b>Student dashboard</b>: request activity and matching progress</sub></td>
<td align="center"><sub><b>Admin messages</b>: a tuition request ready to accept and post</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/teacher-jobs.png" alt="Teacher job board" /></td>
<td><img src="docs/screenshots/admin-jobs.png" alt="Admin job board with applicants" /></td>
</tr>
<tr>
<td align="center"><sub><b>Teacher job board</b>: apply and save jobs</sub></td>
<td align="center"><sub><b>Admin job board</b>: manage applicants per post</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/job-board.png" alt="Public job board" /></td>
<td><img src="docs/screenshots/blog.png" alt="Study tips and blog" /></td>
</tr>
<tr>
<td align="center"><sub><b>Public job board</b>: open to guests</sub></td>
<td align="center"><sub><b>Study Tips & Blog</b>: ratings and comments</sub></td>
</tr>
</table>

## Design documentation

Full academic-style design documents, all written from the code, live in [`docs/`](docs/README.md):

| | Document | Highlights |
| --- | --- | --- |
| 📋 | [Requirements (SRS)](docs/01-requirements.md) | 24 functional and 8 non-functional requirements, 12 business rules |
| 🎭 | [Use cases](docs/02-use-cases.md) | Use case diagram, actor matrix, detailed specifications, user stories |
| 🗄️ | [Database design](docs/03-database-design.md) | **ERD**, embedded vs referenced documents, data dictionary, indexes |
| 🧩 | [UML diagrams](docs/04-uml-diagrams.md) | **Class**, **sequence** (×5), **activity** (×2), **state machine** (×4) |
| 🔀 | [Data flow diagrams](docs/05-data-flow-diagrams.md) | DFD Level 0, 1 and 2 |
| 🏗️ | [Architecture](docs/06-architecture.md) | Layered, **component** and **deployment** diagrams, CI/CD, security, RBAC |
| 🔌 | [API reference](docs/07-api-reference.md) | 30 REST endpoints with auth, roles and error codes |
| 🧪 | [Testing and plan](docs/08-testing-and-project-plan.md) | Test cases, traceability matrix, **Gantt chart** from the git history |

<details>
<summary><b>Preview: data model</b></summary>

```mermaid
erDiagram
    USER ||--o{ JOB : "saves (savedJobs)"
    JOB ||--o{ APPLICANT : "embeds"
    USER ||--o{ APPLICANT : "applies as (email)"
    MESSAGE_THREAD ||--o{ MESSAGE : "embeds"
    MESSAGE ||--o| TUITION_REQUEST : "may carry"
    TUITION_REQUEST |o--o| JOB : "accepted into"
    BLOG ||--o{ COMMENT : "embeds"
    BLOG ||--o{ RATING : "embeds"
    USER ||--o{ COMPLAINT : "files"
```

</details>

<details>
<summary><b>Preview: from tuition request to confirmed tutor</b></summary>

```mermaid
sequenceDiagram
    actor S as Student
    actor A as Admin
    actor T as Teacher
    participant API as Express API
    S->>API: POST /api/messages/send (tuitionRequest)
    A->>API: PATCH /threads/:id/requests/:msg/accept
    API-->>A: Job created and posted
    T->>API: POST /api/jobs/:id/apply
    A->>API: POST /applicants/:email/share-profile
    API-->>S: Teacher profile message
    A->>API: PATCH status = appointed
    loop up to 3 demo classes
        A->>API: PATCH action = increment_demo
    end
    A->>API: PATCH status = confirmed
    API-->>T: "Your job is confirmed" message
```

</details>

## Tech stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 7, plain CSS with light and dark themes |
| **i18n** | Custom `LanguageContext` with English and Bangla dictionaries |
| **Backend** | Node.js, Express 4 (ES modules) |
| **Database** | MongoDB with Mongoose 8 |
| **Auth** | JWT (`jsonwebtoken`), bcrypt password hashing (`bcryptjs`) |
| **Testing** | Node's built-in test runner (`node --test`) |
| **DevOps** | GitHub Actions CI/CD with a MongoDB service container |
| **Tooling** | ESLint 9 with React Hooks rules, nodemon |

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        SPA["React 19 SPA<br/>(hash routes, i18n, theme)"]
        LS[("localStorage<br/>token, profile, settings")]
        SPA <--> LS
    end
    subgraph Server["Node.js / Express API"]
        R["Routers<br/>auth · jobs · messages · blogs<br/>bookmarks · complaints · reviews · admin"]
        MW["JWT authenticate<br/>+ role checks"]
        M["Mongoose models"]
        R --> MW --> M
    end
    DB[("MongoDB")]
    SPA -- "/api/* (Vite proxy in dev)" --> R
    M <--> DB
```

## Getting started

### Prerequisites

- Node.js **22** or later (Vite 7 needs 20.19+, CI tests on 22, 24 and 26)
- MongoDB 7 or later running locally, or a MongoDB Atlas connection string

### 1. Clone the repository

```bash
git clone https://github.com/mubasshirahin/EduConnect.git
cd EduConnect
```

### 2. Configure the API

```bash
cd server
cp .env.example .env    # then edit MONGO_URI, JWT_SECRET and ADMIN_ACCOUNTS
npm install
```

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign login tokens |
| `ADMIN_ACCOUNTS` | Comma-separated `email:password` pairs allowed to sign in as admin |

### 3. Seed demo data and start the API

```bash
npm run seed     # demo students, teachers, jobs, requests, blog posts
npm run dev      # http://localhost:5000
```

### 4. Start the frontend

```bash
cd ../client
npm install
npm run dev      # http://localhost:5173
```

Vite proxies `/api` to `http://localhost:5000`.

> [!NOTE]
> If port 5000 is taken (it is reserved on some Windows machines and used by AirPlay on macOS), set `PORT=5050` in `server/.env` and start the client with `API_PROXY_TARGET=http://localhost:5050 npm run dev`.

### Demo accounts

After `npm run seed`, students and teachers share the password `Demo@1234`.

| Role | Email | Notes |
| --- | --- | --- |
| Student | `student@educonnect.test` | Has a pending Biology request; guardian contact on the Physics & Math job |
| Student | `arif.student@educonnect.test` | Has a pending Chemistry request |
| Teacher | `teacher@educonnect.test` | Appointed on a job with 2 of 3 demo classes done |
| Teachers | `sadia.teacher@educonnect.test`, `rakib.teacher@educonnect.test` | Shortlisted and pending applicants |
| Admin | First entry in `ADMIN_ACCOUNTS` | Created automatically on first admin login |

### Useful commands

```bash
# Run the API test suite
cd server && npm test

# Wipe and re-seed the demo data
cd server && npm run seed -- --fresh

# Lint and build the frontend
cd client && npm run lint && npm run build
```

## Project structure

```text
EduConnect/
├── client/                    # React 19 + Vite SPA
│   ├── public/                # Favicon and logo
│   └── src/
│       ├── components/        # Navbar, AuthModal, role shells, notifications
│       ├── pages/             # Dashboards, JobBoard, Messages, Blog, Admin pages
│       ├── i18n/              # LanguageContext and EN/BN translations
│       └── utils/             # Message notification helpers
├── server/                    # Express API
│   ├── src/
│   │   ├── models/            # User, Job, MessageThread, Blog, Complaint, Review
│   │   ├── routes/            # One router per resource
│   │   └── index.js           # App setup and MongoDB connection
│   ├── scripts/               # seed.js, clearUsers.js
│   └── test/                  # node:test schema tests
├── docs/                      # Design documentation and screenshots
└── .github/                   # CI/CD workflow and issue/PR templates
```

## API overview

| Area | Method and endpoint |
| --- | --- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/forgot-password` · `POST /api/auth/reset-password` |
| **Jobs** | `GET /api/jobs` · `POST /api/jobs` (admin) · `POST /api/jobs/:id/apply` · `POST /api/jobs/:id/withdraw` |
| **Applicants** (admin) | `PATCH /api/jobs/:jobId/applicants/:email/status` · `POST /api/jobs/:jobId/applicants/:email/share-profile` |
| **Messages** | `GET /api/messages` · `GET /api/messages/tuition-requests` · `POST /api/messages/send` · `PATCH /api/messages/threads/:threadId/requests/:messageId/accept` (admin) |
| **Bookmarks** | `GET /api/bookmarks` · `POST /api/bookmarks/toggle/:jobId` |
| **Blog** | `GET /api/blogs` · `POST /api/blogs` · `POST /api/blogs/:id/rate` · `POST /api/blogs/:id/comments` · `POST /api/blogs/:id/comments/:commentId/replies` |
| **Complaints** | `GET /api/complaints` (admin) · `POST /api/complaints` (student, teacher) |
| **Reviews** | `GET /api/reviews` · `POST /api/reviews` |
| **Admin** | `GET /api/admin/stats` · `GET /api/admin/users` · `GET /api/admin/users/:email` · `PATCH /api/admin/users/:email/block` |

See the [API reference](docs/07-api-reference.md) for parameters, roles and errors.

## CI/CD

Every push and pull request runs the pipeline in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml):

```mermaid
flowchart LR
    P["push / pull_request"] --> C["Client<br/>lint + build"]
    P --> T["Server tests<br/>Node 22 · 24 · 26"]
    P --> S["API smoke test<br/>MongoDB service"]
    C --> A[("dist artifact")]
    C & T & S --> G{"main branch<br/>and DEPLOY_ENABLED?"}
    G -- yes --> D["Deploy over SSH<br/>(production environment)"]
    G -- no --> X["Skip deploy"]
```

| Stage | What it does |
| --- | --- |
| **Client · lint & build** | `npm ci`, ESLint, `vite build`, uploads `client/dist` as an artifact |
| **Server · tests** | `node --test` on a Node.js 22, 24 and 26 matrix |
| **API smoke test** | Starts MongoDB 8 as a service, seeds demo data, boots the API and checks `/api/health`, login and the job list |
| **Deploy** | Reuses the CI-built bundle, copies the release over SSH and restarts the API with PM2 |

> [!NOTE]
> Deployment is gated three ways: it runs only on a **push to `main`**, only after **all CI jobs pass**, and only when the repository variable **`DEPLOY_ENABLED`** is `true`. The project has no production server at the moment, so the variable is unset and the deploy job is skipped. To turn it on, set `DEPLOY_HOST`, `DEPLOY_USER` and `DEPLOY_PATH` as variables, `SSH_PRIVATE_KEY` as a secret in the `production` environment, and `DEPLOY_ENABLED=true`.

## Authors

<table>
<tr>
<td align="center" width="160">
<a href="https://github.com/mubasshirahin">
<img src="https://github.com/mubasshirahin.png" width="90" alt="Mubasshir Ahin" /><br />
<sub><b>Mubasshir Ahin</b></sub>
</a>
</td>
<td align="center" width="160">
<a href="https://github.com/afra012">
<img src="https://github.com/afra012.png" width="90" alt="Afra Anan" /><br />
<sub><b>Afra Anan</b></sub>
</a>
</td>
<td align="center" width="160">
<a href="https://github.com/irin123-hash">
<img src="https://github.com/irin123-hash.png" width="90" alt="Irin Rahman Ratri" /><br />
<sub><b>Irin Rahman Ratri</b></sub>
</a>
</td>
<td align="center" width="160">
<a href="https://github.com/mdalamin39">
<img src="https://github.com/mdalamin39.png" width="90" alt="Md Al Amin" /><br />
<sub><b>Md Al Amin</b></sub>
</a>
</td>
<td align="center" width="160">
<a href="https://github.com/talhacse20230204002-beep">
<img src="https://github.com/talhacse20230204002-beep.png" width="90" alt="Talha" /><br />
<sub><b>Talha</b></sub>
</a>
</td>
</tr>
</table>

<div align="center">

If you find this project useful, consider giving it a ⭐

</div>

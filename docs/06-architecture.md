# 6. Architecture

## 1. Layered architecture

```mermaid
flowchart TB
    subgraph Presentation["Presentation layer (client/)"]
        P1["Pages<br/>dashboards, JobBoard, Messages, Blog, Admin*"]
        P2["Components<br/>Navbar, AuthModal, role shells, notifications"]
        P3["Cross-cutting<br/>LanguageContext (EN/BN), theme, hash router"]
    end
    subgraph API["API layer (server/src/routes)"]
        A1["Express routers<br/>auth, jobs, messages, blogs, bookmarks,<br/>complaints, reviews, admin"]
        A2["authenticate middleware<br/>JWT verify + role checks"]
    end
    subgraph Domain["Domain / data layer (server/src/models)"]
        D1["Mongoose schemas<br/>validation, enums, defaults"]
    end
    subgraph Persistence["Persistence"]
        DB[("MongoDB")]
        LS[("Browser localStorage")]
    end
    Presentation -- "fetch /api/* (JSON)" --> API
    Presentation --> LS
    API --> Domain --> DB
```

| Layer | Responsibility | Key files |
| --- | --- | --- |
| Presentation | Rendering, routing by `location.hash`, language and theme, polling for messages | `client/src/App.jsx`, `pages/`, `components/`, `i18n/` |
| API | HTTP routing, authentication, authorisation, business rules | `server/src/routes/*.js` |
| Domain | Schemas, validation and defaults | `server/src/models/*.js` |
| Persistence | Documents in MongoDB; session, profile and settings in `localStorage` | |

## 2. Component diagram

```mermaid
flowchart LR
    subgraph Client["React SPA"]
        App["App.jsx<br/>(route switch)"]
        Shells["StudentShell / TeacherShell / AdminShell"]
        Auth["AuthModal"]
        JB["JobBoard"]
        Msg["MessagesPage"]
        Notif["MessageNotifications<br/>(15 s polling)"]
        Blog["BlogPage"]
        AdminP["Admin pages<br/>Users, Blocked, Complaints, Notices"]
        I18n["LanguageContext"]
        App --> Shells
        App --> Auth
        Shells --> JB & Msg & Blog & AdminP
        Shells --> Notif
        App --> I18n
    end
    subgraph Server["Express API"]
        RAuth["auth"]
        RJobs["jobs"]
        RMsg["messages"]
        RBlog["blogs"]
        RBook["bookmarks"]
        RComp["complaints"]
        RRev["reviews"]
        RAdm["admin"]
    end
    Auth --> RAuth
    JB --> RJobs
    JB --> RBook
    Msg --> RMsg
    Notif --> RMsg
    Blog --> RBlog
    AdminP --> RAdm
    AdminP --> RComp
    RJobs -- "pushThreadMessage" --> RMsg
    Server --> Mongo[("MongoDB")]
```

## 3. Deployment diagram

```mermaid
flowchart LR
    subgraph User["User device"]
        BR["Web browser"]
    end
    subgraph Host["Linux host (VPS)"]
        NG["Static file server / reverse proxy<br/>serves client/dist, proxies /api"]
        PM["PM2"]
        NODE["Node.js 22+<br/>server/src/index.js"]
        PM --> NODE
        NG -- "/api" --> NODE
    end
    subgraph Data["Database"]
        MDB[("MongoDB<br/>(self-hosted or Atlas)")]
    end
    BR -- HTTPS --> NG
    NODE -- "MONGO_URI" --> MDB
```

In development, Vite serves the client on port 5173 and proxies `/api` to the API on port 5000 (or to `API_PROXY_TARGET`).

## 4. CI/CD design

```mermaid
flowchart LR
    E["push to main<br/>pull_request<br/>workflow_dispatch"] --> C1
    E --> C2
    E --> C3
    subgraph CI
        C1["client<br/>npm ci → lint → build"]
        C2["server-tests<br/>matrix: Node 22, 24, 26"]
        C3["api-smoke<br/>mongo:8 service → seed → boot → curl"]
    end
    C1 --> ART[("artifact: client-dist")]
    C1 & C2 & C3 --> GATE{"push to main<br/>and vars.DEPLOY_ENABLED == 'true'"}
    GATE -- no --> SKIP["deploy skipped"]
    GATE -- yes --> CD["deploy (environment: production)<br/>download artifact → rsync over SSH<br/>npm ci --omit=dev → pm2 reload"]
    ART --> CD
```

| Choice | Why |
| --- | --- |
| `concurrency` with `cancel-in-progress` | A new push to the same branch cancels the outdated run. |
| `permissions: contents: read` | The workflow token can't write to the repository. |
| Node version **matrix** for server tests | Confirms the API runs on every supported LTS line. Vite 7 needs Node 20.19+, and Node 20 has reached end of life, so the matrix starts at 22. |
| MongoDB **service container** smoke test | Proves the real app boots, connects, seeds and serves authenticated requests, not just that schemas validate. |
| **Artifact reuse** | The deploy job ships the exact bundle that CI built and linted. |
| **Three-way deploy gate** | Only pushes to `main`, only after every CI job passes, and only when `DEPLOY_ENABLED` is set. |
| `environment: production` | Secrets live in a protected environment that can require reviewers. |
| `always()` key cleanup | The SSH key is removed even if a deploy step fails. |

## 5. Security design

| Concern | Current design |
| --- | --- |
| Password storage | bcrypt with cost factor 12 (`bcryptjs`) |
| Sessions | Stateless JWT (`sub` = user id), signed with `JWT_SECRET`, 7-day expiry, sent as `Authorization: Bearer` |
| Admin accounts | Not self-registrable; defined in `ADMIN_ACCOUNTS` on the server |
| Blocking | `isBlocked` checked at login and in the blog router |
| Input validation | Mongoose `required`, `enum`, `min`/`max`, `trim` and `lowercase` on every model |
| Secrets | `.env` is git-ignored; `server/.env.example` documents the variables |
| Error handling | Central Express error handler returns `{ message }` with the error's status |

### Known gaps

These are documented so they can be closed in later iterations (tracked in [future work](08-testing-and-project-plan.md#5-future-work)):

- The `/api/admin/*` routes, `POST /api/jobs/:id/apply`, `POST /api/jobs/:id/withdraw`, `GET /api/messages`, `POST /api/messages/send` and `/api/reviews` don't require a token; identity is taken from the request body or query. The admin UI hides these actions, but the server doesn't enforce them yet.
- `POST /api/auth/forgot-password` returns the reset token in the response instead of emailing it.
- `ADMIN_ACCOUNTS` stores admin passwords in plain text in the environment.
- CORS allows every origin.

## 6. Role-based access control (RBAC)

✅ enforced on the server · 🖥️ only restricted in the UI · — not allowed

| Action | Guest | Student | Teacher | Admin |
| --- | :-: | :-: | :-: | :-: |
| Register | ✅ | ✅ | ✅ | — (403) |
| View jobs | ✅ | ✅ | ✅ | ✅ |
| Create job | — | — | — | ✅ |
| Accept tuition request | — | — | — | ✅ |
| Change applicant status / share profile / log demo | — | — | — | ✅ |
| Apply / withdraw | 🖥️ | 🖥️ | 🖥️ | 🖥️ |
| Bookmark jobs | — | ✅ | ✅ | ✅ |
| Write blog post | — | ✅ | ✅ | — (403) |
| Rate blog post (not own) | — | ✅ | ✅ | ✅ |
| Comment / reply on blog | ✅ (as Anonymous) | ✅ | ✅ | ✅ |
| Submit complaint | — | ✅ | ✅ | — (403) |
| Read complaints | — | — (403) | — (403) | ✅ |
| Post review | ✅ | ✅ | ✅ | ✅ |
| Admin stats, users, block | 🖥️ | 🖥️ | 🖥️ | 🖥️ |

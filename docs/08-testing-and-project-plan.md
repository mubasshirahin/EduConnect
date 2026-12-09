# 8. Testing and Project Plan

## 1. Test strategy

| Level | Tool | Where | Runs in CI |
| --- | --- | --- | :-: |
| Static analysis | ESLint 9 with React Hooks rules | `client/` (`npm run lint`) | ✅ |
| Build | Vite production build | `client/` (`npm run build`) | ✅ |
| Unit (schema) | Node's built-in test runner | `server/test/models.test.js` (`npm test`) | ✅ on Node 22, 24, 26 |
| Integration (smoke) | MongoDB 8 service, seed script and `curl` | `api-smoke` job in `.github/workflows/ci-cd.yml` | ✅ |
| Manual / exploratory | Browser, demo accounts from `npm run seed` | Test cases below | — |

## 2. Test cases

### 2.1 Automated (schema)

| ID | Test | Expected | Req. |
| --- | --- | --- | --- |
| TC-01 | User accepts `student`, `teacher`, `admin` and lowercases email | Valid; `email` lowercased, `isBlocked = false` | FR-01, BR-02 |
| TC-02 | User with role `guardian` or missing fields | Validation error on `role`, `name`, `email`, `passwordHash` | FR-01 |
| TC-03 | Job without title, location, schedule, rate or poster | Validation errors on all six fields | FR-10 |
| TC-04 | New applicant | `status = pending`, `demoClassCount = 0` | FR-12 |
| TC-05 | Applicant status outside the enum (`interview`) | Validation error | FR-15 |
| TC-06 | `demoClassCount` of −1 or 4 | Validation error; 0 and 3 are valid | BR-08 |
| TC-07 | Blog defaults and rating 6 | `status = pending`, `authorRole = student`; rating 6 rejected; `authorRole = admin` rejected | FR-21, BR-11 |
| TC-08 | Complaint by `admin` role | Validation error | BR-12 |
| TC-09 | Review with role `Admin` or rating 0 | Validation error | FR-23 |
| TC-10 | Tuition request default and `rejected` status | Default `pending`; `rejected` not allowed | FR-07 |

### 2.2 Integration and manual

| ID | Scenario | Steps | Expected | Req. |
| --- | --- | --- | --- | --- |
| TC-11 | Health check | `GET /api/health` after seeding | `{ status: "ok", db: "connected" }` | NFR-08 |
| TC-12 | Teacher login | `POST /api/auth/login` as `teacher@educonnect.test` | `200` with a token | FR-03, FR-04 |
| TC-13 | Admin self-registration | `POST /api/auth/register` with `role = admin` | `403 Admin registration is disabled.` | BR-01 |
| TC-14 | Wrong role at login | Log in as a teacher with `role = student` | `401 Selected role does not match this account.` | FR-03 |
| TC-15 | Blocked login | Block a student, then log in | `403 Account is blocked.` | BR-03 |
| TC-16 | Block an admin | `PATCH /api/admin/users/<admin>/block` | `400 Admin accounts cannot be blocked.` | BR-04 |
| TC-17 | Accept a tuition request | Admin clicks **Accept & Post** on a seeded request | Job created; request `accepted`; student dashboard shows it as live | FR-09, BR-06 |
| TC-18 | Accept the same request twice | Repeat TC-17 | Same job returned, no duplicate | BR-06 |
| TC-19 | Apply twice | `POST /api/jobs/:id/apply` twice | One applicant entry; admins messaged once | FR-12, FR-14 |
| TC-20 | Confirm before 3 demos | Teacher with 2 demos → `status = confirmed` | `400 Complete 3 demo classes before confirming this job.` | BR-09 |
| TC-21 | Single holder | Appoint teacher A, then teacher B | A moves back to `shortlisted`, demo count reset | BR-10 |
| TC-22 | Share profile twice | `share-profile` twice for one applicant | Second call `400 …already shared…` | BR-07 |
| TC-23 | Bookmark toggle | `POST /api/bookmarks/toggle/:id` twice | `isSaved` true then false; `GET /api/bookmarks` reflects it | FR-19 |
| TC-24 | Rate own blog post | Author rates their post | `403 You cannot rate your own blog post.` | BR-11 |
| TC-25 | Language and theme | Switch to বাংলা and light mode, reload | Choice persists | NFR-03, NFR-04 |
| TC-26 | Mobile layout | 390 px wide viewport | Navbar collapses into the shell toggle | NFR-05 |

## 3. Requirements traceability matrix

| Requirement | Use case | Test cases | Implemented in |
| --- | --- | --- | --- |
| FR-01, FR-02 | UC-01 | TC-01, TC-02, TC-13 | `routes/auth.js` |
| FR-03, FR-04 | UC-01 | TC-12, TC-14 | `routes/auth.js` |
| FR-05 | UC-02 | — (manual) | `routes/auth.js` |
| FR-06 | UC-01 | TC-17 (admin login) | `routes/auth.js` |
| FR-07, FR-08 | UC-04, UC-05 | TC-10, TC-17 | `routes/messages.js`, `MessagesPage.jsx` |
| FR-09 | UC-08 | TC-17, TC-18 | `routes/messages.js` |
| FR-10, FR-11 | UC-03 | TC-03 | `routes/jobs.js`, `JobBoard.jsx` |
| FR-12 – FR-14 | UC-06 | TC-04, TC-19 | `routes/jobs.js` |
| FR-15 – FR-18 | UC-09 – UC-11 | TC-05, TC-06, TC-20 – TC-22 | `routes/jobs.js` |
| FR-19 | UC-07 | TC-23 | `routes/bookmarks.js` |
| FR-20 | UC-12 | TC-17 | `routes/messages.js` |
| FR-21 | UC-13 | TC-07, TC-24 | `routes/blog.js` |
| FR-22 | UC-14, UC-15 | TC-08 | `routes/complaints.js` |
| FR-23 | UC-17 | TC-09 | `routes/reviews.js` |
| FR-24 | UC-16 | TC-15, TC-16 | `routes/admin.js` |

## 4. Project timeline

Built from the repository's commit history (March to April 2026), plus the documentation and CI/CD work in December 2026.

```mermaid
gantt
    title EduConnect development timeline
    dateFormat YYYY-MM-DD
    axisFormat %d %b

    section Foundation
    Project setup and base structure       :done, f1, 2026-03-07, 2026-03-16
    Admin panel, user count and blocking   :done, f2, 2026-03-17, 1d

    section Accounts
    Forgot password API                    :done, a1, 2026-03-27, 2d
    Terms and conditions on sign-up        :done, a2, 2026-03-27, 2d
    Show/hide password                     :done, a3, 2026-04-10, 1d

    section Matching
    Applicant status pipeline              :done, m1, 2026-03-28, 1d
    Job board search, pagination, filters  :done, m2, 2026-03-31, 5d
    Student–admin tuition request chat     :done, m3, 2026-04-04, 1d
    Admin message notifications            :done, m4, 2026-04-04, 1d
    Accept request and post job            :done, m5, 2026-04-11, 2d
    Complaints flow                        :done, m6, 2026-04-11, 1d

    section Community
    Blog posts                             :done, c1, 2026-03-29, 1d
    Blog ratings and auth                  :done, c2, 2026-03-31, 1d
    Reviews counter                        :done, c3, 2026-03-29, 1d

    section Experience
    Bilingual UI (EN/BN)                   :done, e1, 2026-03-28, 2d
    About page and team                    :done, e2, 2026-03-28, 1d
    Teacher and admin settings pages       :done, e3, 2026-03-28, 1d
    Bangla for seven more pages            :done, e4, 2026-04-10, 1d
    Mobile navbar and responsive views     :done, e5, 2026-04-05, 2026-04-12
    Dashboard polish and branding          :done, e6, 2026-04-12, 1d

    section Quality
    Design docs, tests and CI/CD           :done, q1, 2026-12-10, 1d
```

## 5. Future work

| Priority | Item | Why |
| --- | --- | --- |
| High | Add `authenticate` + admin role check to `/api/admin/*` | Admin endpoints are only restricted in the UI today |
| High | Take identity from the token in `apply`, `withdraw`, `messages/send` and `messages` listing | Prevent acting on behalf of another email |
| High | Email the password reset link instead of returning the token | Account security |
| Medium | Blog moderation endpoint (`pending` → `approved`/`rejected`) and filter `GET /api/blogs` | The status field already exists |
| Medium | Store teacher profiles and admin notices in MongoDB | Today they live in each browser's `localStorage` |
| Medium | Hash admin passwords in `ADMIN_ACCOUNTS` or move admins into the database | Avoid plain-text secrets |
| Medium | Restrict CORS to the deployed frontend origin | Defence in depth |
| Low | Refactor effects flagged by `react-hooks/set-state-in-effect` and turn the rule back to `error` | Fewer cascading renders |
| Low | API integration tests with `supertest` and an in-memory MongoDB | Cover TC-11 – TC-24 automatically |
| Low | Real-time messaging (WebSocket) instead of 15-second polling | Faster notifications |

# 7. API Reference

Base URL: `/api` (proxied by Vite to `http://localhost:5000` in development). All bodies are JSON. Errors are returned as `{ "message": "…" }`.

**Auth column:** 🔓 no token · 🔑 `Authorization: Bearer <JWT>` required · 🔑? token optional

## Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | 🔓 | `{ status: "ok", db: "connected" \| "connecting" \| "disconnected" \| … }` |

## Auth (`/auth`)

| Method | Endpoint | Auth | Body | Success | Errors |
| --- | --- | --- | --- | --- | --- |
| POST | `/auth/register` | 🔓 | `name`, `email`, `password`, `role` (`student` \| `teacher`) | `201 { token, user }` | `400` missing field or bad role · `403` admin registration disabled · `409` email already registered |
| POST | `/auth/login` | 🔓 | `email`, `password`, `role` | `200 { token, user }` | `400` missing field or bad role · `401` invalid email/password or role mismatch · `403` account blocked |
| POST | `/auth/forgot-password` | 🔓 | `email` | `200 { message, resetToken }` (valid 1 hour) | `400` email missing · `404` no account |
| POST | `/auth/reset-password` | 🔓 | `token`, `newPassword` | `200 { message }` | `400` missing field, invalid or expired token |

`user` is `{ id, name, email, role }`. Tokens expire after 7 days.

## Jobs (`/jobs`)

| Method | Endpoint | Auth | Role | Params / body | Success | Errors |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/jobs` | 🔓 | any | Query: `postedByEmail`, `studentEmail`, `applicantEmail` (all optional) | `200 Job[]`, newest first | — |
| POST | `/jobs` | 🔑 | admin | `title`, `location`, `schedule`, `rate`, `postedBy`, `postedByEmail` (required); `subject`, `classLevel` | `201 Job` | `400` missing field · `401` · `403` not admin |
| POST | `/jobs/:id/apply` | 🔓 | — | `email`, `name` | `200 Job` (idempotent) | `400` missing field · `404` job not found |
| POST | `/jobs/:id/withdraw` | 🔓 | — | `email` | `200 Job` | `400` · `404` |
| PATCH | `/jobs/:jobId/applicants/:applicantEmail/status` | 🔑 | admin | `status` (applicant enum) **or** `action: "increment_demo"` | `200 { message, applicant, job }` | `400` missing/invalid status, demo on non-appointed applicant, confirm with < 3 demos · `403` · `404` job or applicant |
| POST | `/jobs/:jobId/applicants/:applicantEmail/share-profile` | 🔑 | admin | `summary` (optional) | `200 { message, applicant, job }` | `400` already shared or no guardian contact · `403` · `404` |

**Side effects**

- `apply` messages every admin: *"<name> applied for <title>."*
- `status = appointed` messages the teacher (`teacher_appointed`).
- `status = confirmed | hired` messages the teacher (`job_confirmed`).
- `status ∈ {appointed, confirmed, hired}` moves any other applicant holding one of those statuses back to `shortlisted` (or `pending`) and resets their demo count.
- `share-profile` messages the job's student (`teacher_profile_shared`) and sets `status = profile_shared`.

## Messages (`/messages`)

| Method | Endpoint | Auth | Role | Params / body | Success | Errors |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/messages` | 🔓 | — | Query: `user` (email) | `200 Thread[]`, latest first, with resolved `participantNames` | `400` user missing |
| GET | `/messages/tuition-requests` | 🔓 | — | Query: `studentEmail` | `200 Request[]` (deduplicated by `requestId`, newest first) | `400` |
| POST | `/messages/send` | 🔓 | — | `from`, `to`, `text` (required); `fromName`, `toName`, `tuitionRequest` | `200 Thread` | `400` missing field |
| PATCH | `/messages/threads/:threadId/requests/:messageId/accept` | 🔑 | admin | — | `200 { message, thread, job }` | `403` not admin · `404` thread or request not found |

`tuitionRequest` fields: `requestId`, `subject`, `classLevel`, `medium`, `location`, `landmark`, `schedule`, `budget`, `details`, `studentEmail`, `studentName`. Older free-text requests are parsed by `parseLegacyTuitionRequest` when accepted.

## Bookmarks (`/bookmarks`)

| Method | Endpoint | Auth | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/bookmarks` | 🔑 | `200 Job[]` (populated) | `401` |
| POST | `/bookmarks/toggle/:jobId` | 🔑 | `200 { isSaved, savedJobs }` | `401` · `404` job not found |

## Blog (`/blogs`)

| Method | Endpoint | Auth | Role | Body | Success | Errors |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/blogs` | 🔓 | any | — | `200 Blog[]`, newest first | — |
| POST | `/blogs` | 🔑 | student, teacher | `title`, `content`, `tags` | `201 Blog` | `400` · `401` · `403` wrong role or blocked |
| POST | `/blogs/:id/rate` | 🔑 | any (not author) | `rating` (integer 1–5) | `200 Blog` | `400` · `401` · `403` own post or blocked · `404` |
| POST | `/blogs/:id/comments` | 🔑? | any | `content` | `201 Blog` | `400` · `404` |
| POST | `/blogs/:id/comments/:commentId/replies` | 🔑? | any | `content` | `201 Blog` | `400` · `404` blog or comment |

Without a token, comments and replies are saved as *Anonymous*.

## Complaints (`/complaints`)

| Method | Endpoint | Auth | Role | Body | Success | Errors |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/complaints` | 🔑 | admin | — | `200 Complaint[]`, newest first | `401` · `403` |
| POST | `/complaints` | 🔑 | student, teacher | `subject`, `details` | `201 Complaint` (author taken from the token) | `400` · `401` · `403` |

## Reviews (`/reviews`)

| Method | Endpoint | Auth | Body | Success | Errors |
| --- | --- | --- | --- | --- | --- |
| GET | `/reviews` | 🔓 | — | `200 Review[]`, newest first | `500` |
| POST | `/reviews` | 🔓 | `name`, `role` (`Teacher` \| `Student`), `rating` (1–5), `comment` | `201 Review` | `400` validation failed |

## Admin (`/admin`)

| Method | Endpoint | Auth | Params / body | Success | Errors |
| --- | --- | --- | --- | --- | --- |
| GET | `/admin/stats` | 🔓 | — | `200 { totalUsers, totalJobs, totalAdmins, totalBlocked }` | — |
| GET | `/admin/users` | 🔓 | Query: `role` (`admin` \| `teacher` \| `student` \| `user`), `blocked` (`true` \| `false`) | `200 User[]` (name, email, role, createdAt, isBlocked, blockedAt) | — |
| GET | `/admin/users/:email` | 🔓 | — | `200 User` (without `passwordHash`) | `404` |
| PATCH | `/admin/users/:email/block` | 🔓 | `blocked` (boolean) | `200 { message, user }` | `400` not a boolean or target is admin · `404` |

> [!WARNING]
> The admin endpoints are only restricted in the UI today. Adding the `authenticate` middleware and an admin role check to this router is the first item in [future work](08-testing-and-project-plan.md#5-future-work).

## Endpoint count

| Router | Endpoints |
| --- | :-: |
| health | 1 |
| auth | 4 |
| jobs | 6 |
| messages | 4 |
| bookmarks | 2 |
| blogs | 5 |
| complaints | 2 |
| reviews | 2 |
| admin | 4 |
| **Total** | **30** |

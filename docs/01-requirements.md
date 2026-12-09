# 1. Software Requirements Specification

## 1.1 Problem statement

Home tuition is one of the most common ways students in Bangladesh get help outside school, but the matching process is informal. Guardians rely on word of mouth, social media groups and tuition agents. Tutors apply to posts that are already filled, guardians can't compare candidates, and there is no trial period before both sides commit.

## 1.2 Purpose and scope

EduConnect is a web platform that puts an **admin moderator** between students/guardians and tutors:

- Students (or guardians on their behalf) send a structured **tuition request**.
- An admin reviews the request and publishes it on the **job board**.
- Teachers apply. The admin shortlists, **shares a tutor profile** with the guardian, **appoints** one tutor for up to **three demo classes**, and then **confirms** the job.

**In scope:** accounts and roles, tuition requests, job board, applications, admin-mediated messaging, a blog, reviews, complaints, user blocking, a bilingual (English/Bangla) interface with light and dark themes.

**Out of scope (current version):** online payments, email or SMS delivery, document verification uploads, map search, and a native mobile app.

## 1.3 Actors

| Actor | Description |
| --- | --- |
| **Guest** | Unauthenticated visitor. Can view the landing page, the public job board, the blog, reviews and the Help Hub. |
| **Student** | Registers with the `student` role. Represents a student or a guardian looking for a tutor. |
| **Teacher** | Registers with the `teacher` role. A tutor looking for tuition jobs. |
| **Admin** | A moderator listed in the server's `ADMIN_ACCOUNTS`. Cannot self-register. |
| **System** | The Express API and MongoDB, which enforce the rules below. |

## 1.4 Functional requirements

### Accounts and authentication

| ID | Requirement |
| --- | --- |
| FR-01 | A guest shall register with name, email, password and a role of `student` or `teacher`. |
| FR-02 | The system shall reject registration with the `admin` role and with an email that is already registered. |
| FR-03 | A user shall log in with email, password and role; the selected role must match the account. |
| FR-04 | The system shall issue a signed JWT on successful registration or login. |
| FR-05 | A user shall request a password reset token and set a new password with a valid, unexpired token. |
| FR-06 | An admin shall log in with credentials from `ADMIN_ACCOUNTS`; the admin user record is created on first login. |

### Tuition requests and jobs

| ID | Requirement |
| --- | --- |
| FR-07 | A student shall send a tuition request to the admin with subject, class, medium, location, landmark, schedule, budget and details. |
| FR-08 | A student shall see all of their tuition requests with their status (`pending` or `accepted`). |
| FR-09 | An admin shall accept a tuition request, which creates a job post linked to the request, thread and message. |
| FR-10 | An admin shall create a job post directly with title, location, schedule, rate, subject and class. |
| FR-11 | Anyone shall list job posts, newest first, optionally filtered by poster, student or applicant email. |

### Applications and hiring

| ID | Requirement |
| --- | --- |
| FR-12 | A teacher shall apply to a job; applying twice has no effect. |
| FR-13 | A teacher shall withdraw an application. |
| FR-14 | The system shall send every admin a message when a teacher applies. |
| FR-15 | An admin shall change an applicant's status to `pending`, `shortlisted`, `profile_shared`, `appointed`, `confirmed`, `rejected` or `hired`. |
| FR-16 | An admin shall share an applicant's profile summary with the job's student in a message, once per applicant. |
| FR-17 | An admin shall record demo classes for an appointed applicant, up to a maximum of three. |
| FR-18 | The system shall message the teacher when they are appointed and when their job is confirmed. |
| FR-19 | A teacher shall save and unsave jobs (bookmarks) and list saved jobs. |

### Messaging, community and moderation

| ID | Requirement |
| --- | --- |
| FR-20 | Users shall exchange messages in one thread per pair of participants. |
| FR-21 | A student or teacher shall publish a blog post; any signed-in user other than the author shall rate it 1–5; anyone shall comment and reply. |
| FR-22 | A student or teacher shall submit a complaint; an admin shall list all complaints. |
| FR-23 | Anyone shall read and submit reviews with a role and a 1–5 rating. |
| FR-24 | An admin shall view platform statistics, list and filter users, view a user's details and block or unblock non-admin users. |

## 1.5 Non-functional requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-01 | Security | Passwords shall be stored as bcrypt hashes with a cost factor of 12. |
| NFR-02 | Security | Tokens shall be signed with `JWT_SECRET` and expire after 7 days. |
| NFR-03 | Usability | The interface shall be available in English and Bangla, switchable at runtime. |
| NFR-04 | Usability | The interface shall support light and dark themes and remember the choice. |
| NFR-05 | Responsiveness | All pages shall be usable on mobile widths, with a collapsible navigation shell. |
| NFR-06 | Timeliness | The client shall poll for new messages every 15 seconds to show notifications. |
| NFR-07 | Maintainability | The client shall pass ESLint and the server shall pass its test suite on every pull request. |
| NFR-08 | Portability | The API shall run on any Node.js 22+ host with a MongoDB connection string. |

## 1.6 Business rules

| ID | Rule | Enforced in |
| --- | --- | --- |
| BR-01 | Only `student` and `teacher` accounts can self-register. | `routes/auth.js` |
| BR-02 | Email addresses are unique and stored in lower case. | `models/User.js` |
| BR-03 | Blocked users cannot log in. | `routes/auth.js` |
| BR-04 | Admin accounts cannot be blocked. | `routes/admin.js` |
| BR-05 | Only admins can create jobs, accept tuition requests, change applicant status and share profiles. | `routes/jobs.js`, `routes/messages.js` |
| BR-06 | A tuition request produces at most one job (matched by `tuitionRequestId`). | `routes/messages.js` |
| BR-07 | A teacher profile can be shared with the guardian only once per applicant. | `routes/jobs.js` |
| BR-08 | Demo classes can be logged only for `appointed`, `confirmed` or `hired` applicants, up to 3. | `routes/jobs.js`, `models/Job.js` |
| BR-09 | A job can be `confirmed` only after 3 demo classes. | `routes/jobs.js` |
| BR-10 | Only one applicant per job can be `appointed`, `confirmed` or `hired`; others are moved back to `shortlisted` or `pending`. | `routes/jobs.js` |
| BR-11 | Authors cannot rate their own blog posts; ratings are 1–5 and one per user (re-rating updates it). | `routes/blog.js` |
| BR-12 | Only students and teachers can write blog posts and submit complaints; only admins can read complaints. | `routes/blog.js`, `routes/complaints.js` |

## 1.7 Assumptions and constraints

- Teacher profile details (phone, city, subjects, expected salary) and dashboard settings are kept in the browser's `localStorage`; the shared profile summary is sent by the admin's client.
- Admin notices are stored per browser in `localStorage` and are not synced through the API.
- The password reset token is returned in the API response; email delivery is not implemented yet (see [future work](08-testing-and-project-plan.md#5-future-work)).

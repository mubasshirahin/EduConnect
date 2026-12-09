# 2. Use Cases

## 1. Actors

| Actor | Goal |
| --- | --- |
| Guest | Learn about the platform and browse open tuition jobs |
| Student | Find a suitable tutor through the admin |
| Teacher | Find and secure tuition jobs |
| Admin | Turn requests into jobs and run a fair hiring process |

## 2. Use case diagram

```mermaid
flowchart LR
    Guest(["👤 Guest"])
    Student(["🎓 Student"])
    Teacher(["🧑‍🏫 Teacher"])
    Admin(["🛡️ Admin"])

    subgraph EduConnect
        UC1(["UC-01 Register / Log in"])
        UC2(["UC-02 Reset password"])
        UC3(["UC-03 Browse job board"])
        UC4(["UC-04 Send tuition request"])
        UC5(["UC-05 Track request status"])
        UC6(["UC-06 Apply / withdraw"])
        UC7(["UC-07 Save job"])
        UC8(["UC-08 Accept request & post job"])
        UC9(["UC-09 Manage applicants"])
        UC10(["UC-10 Share tutor profile"])
        UC11(["UC-11 Log demo class"])
        UC12(["UC-12 Message"])
        UC13(["UC-13 Write / rate / comment blog"])
        UC14(["UC-14 Submit complaint"])
        UC15(["UC-15 Review complaints"])
        UC16(["UC-16 Block / unblock user"])
        UC17(["UC-17 Post review"])
    end

    Guest --- UC1
    Guest --- UC3
    Guest --- UC17
    Student --- UC2
    Student --- UC4
    Student --- UC5
    Student --- UC12
    Student --- UC13
    Student --- UC14
    Teacher --- UC2
    Teacher --- UC3
    Teacher --- UC6
    Teacher --- UC7
    Teacher --- UC12
    Teacher --- UC13
    Teacher --- UC14
    Admin --- UC8
    Admin --- UC9
    Admin --- UC10
    Admin --- UC11
    Admin --- UC12
    Admin --- UC15
    Admin --- UC16
    UC9 -. "«include»" .-> UC10
    UC9 -. "«include»" .-> UC11
    UC4 -. "«include»" .-> UC12
```

## 3. Actor–use case matrix

| Use case | Guest | Student | Teacher | Admin |
| --- | :-: | :-: | :-: | :-: |
| UC-01 Register / Log in | ✅ | ✅ | ✅ | Log in only |
| UC-02 Reset password | | ✅ | ✅ | |
| UC-03 Browse job board | ✅ | ✅ | ✅ | ✅ |
| UC-04 Send tuition request | | ✅ | | |
| UC-05 Track request status | | ✅ | | |
| UC-06 Apply / withdraw | | | ✅ | |
| UC-07 Save job | | | ✅ | |
| UC-08 Accept request & post job | | | | ✅ |
| UC-09 Manage applicants | | | | ✅ |
| UC-10 Share tutor profile | | | | ✅ |
| UC-11 Log demo class | | | | ✅ |
| UC-12 Message | | ✅ | ✅ | ✅ |
| UC-13 Blog | Read, comment | ✅ | ✅ | Read, rate, comment |
| UC-14 Submit complaint | | ✅ | ✅ | |
| UC-15 Review complaints | | | | ✅ |
| UC-16 Block / unblock user | | | | ✅ |
| UC-17 Post review | ✅ | ✅ | ✅ | ✅ |

## 4. Detailed use case specifications

### UC-04 Send tuition request

| Field | Description |
| --- | --- |
| **Actor** | Student |
| **Precondition** | The student is logged in. |
| **Trigger** | The student opens Messages and fills in the tuition request form. |
| **Main flow** | 1. Student enters subject, class, medium, location, landmark, schedule, budget and details. 2. The client generates a `requestId` and calls `POST /api/messages/send` with a `tuitionRequest` object addressed to the admin. 3. The system upserts the thread for the two participants and appends the message with `status = pending`. 4. The request appears on the student dashboard as *Pending review*. |
| **Alternate flow** | 3a. `from`, `to` or `text` is missing → `400 From, to, and text are required.` |
| **Postcondition** | A pending tuition request exists in the student–admin thread. |
| **Rules** | — |

### UC-08 Accept request and post job

| Field | Description |
| --- | --- |
| **Actor** | Admin |
| **Precondition** | A pending tuition request exists in a thread with the admin. |
| **Main flow** | 1. Admin clicks **Accept & Post to Job Board**. 2. `PATCH /api/messages/threads/:threadId/requests/:messageId/accept`. 3. The system finds or creates a job with `tuitionRequestId = requestId`, copying subject, class, location, schedule and budget. 4. Every message carrying that request is set to `accepted` with `acceptedAt`, `acceptedBy` and `jobId`. 5. The job appears on the job board. |
| **Alternate flows** | 2a. Caller isn't an admin → `403`. 3a. Thread or message not found → `404`. |
| **Postcondition** | One job is linked to the request; the request is `accepted`. |
| **Rules** | BR-05, BR-06 |

### UC-06 Apply for a job

| Field | Description |
| --- | --- |
| **Actor** | Teacher |
| **Precondition** | The teacher is logged in and the job exists. |
| **Main flow** | 1. Teacher clicks **Apply**. 2. `POST /api/jobs/:id/apply` with name and email. 3. If the email isn't already an applicant, the system adds it with `status = pending` and messages every admin "<name> applied for <title>." |
| **Alternate flows** | 2a. Missing name or email → `400`. 2b. Job not found → `404`. 3a. Already applied → the job is returned unchanged. |
| **Postcondition** | The teacher appears in the job's applicants. |

### UC-09 Manage applicants (appoint and confirm)

| Field | Description |
| --- | --- |
| **Actor** | Admin |
| **Precondition** | The job has at least one applicant. |
| **Main flow** | 1. Admin opens **Manage Applicants**. 2. Admin shortlists an applicant (`status = shortlisted`). 3. Admin shares the profile (UC-10). 4. Admin appoints the applicant (`status = appointed`); the system resets any other appointed/confirmed/hired applicant and messages the teacher. 5. After each demo class the admin logs it (UC-11). 6. After the third demo the admin confirms (`status = confirmed`); the system messages the teacher. |
| **Alternate flows** | 6a. Fewer than 3 demos → `400 Complete 3 demo classes before confirming this job.` Any step by a non-admin → `403`. Invalid status → `400`. |
| **Postcondition** | Exactly one applicant holds the job. |
| **Rules** | BR-05, BR-08, BR-09, BR-10 |

### UC-16 Block a user

| Field | Description |
| --- | --- |
| **Actor** | Admin |
| **Main flow** | 1. Admin opens a user's profile and clicks **Block**. 2. `PATCH /api/admin/users/:email/block` with `{ "blocked": true }`. 3. The system sets `isBlocked` and `blockedAt`. 4. The user's next login returns `403 Account is blocked.` |
| **Alternate flows** | 2a. `blocked` isn't a boolean → `400`. 2b. Target is an admin → `400 Admin accounts cannot be blocked.` |
| **Rules** | BR-03, BR-04 |

### UC-13 Rate a blog post

| Field | Description |
| --- | --- |
| **Actor** | Any signed-in user |
| **Main flow** | 1. User picks 1–5 stars. 2. `POST /api/blogs/:id/rate`. 3. If the user already rated, the rating is updated; otherwise it is added. |
| **Alternate flows** | Not an integer 1–5 → `400`. Own post → `403 You cannot rate your own blog post.` Blocked user → `403`. |
| **Rules** | BR-11 |

## 5. User stories

| ID | As a… | I want to… | So that… | Use case |
| --- | --- | --- | --- | --- |
| US-01 | guardian | describe exactly what my child needs (class, medium, area, budget) | I'm matched with a suitable tutor | UC-04 |
| US-02 | guardian | see whether my request is still pending or already posted | I know when to expect tutors | UC-05 |
| US-03 | guardian | receive a tutor's summary in chat before they come home | I can decide with confidence | UC-10 |
| US-04 | teacher | filter jobs by location, subject and class | I only see jobs I can take | UC-03 |
| US-05 | teacher | save interesting jobs | I can apply later | UC-07 |
| US-06 | teacher | see where each application stands | I don't chase filled posts | UC-06 |
| US-07 | teacher | try up to three demo classes before the job is confirmed | both sides can judge the fit | UC-11 |
| US-08 | admin | turn a request into a job in one click | guardians don't wait | UC-08 |
| US-09 | admin | block an abusive account | the platform stays safe | UC-16 |
| US-10 | student | share study tips and rate others' posts | the community learns together | UC-13 |

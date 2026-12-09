# 3. Database Design

EduConnect uses **MongoDB** through **Mongoose 8**. There are six collections. Child data that is only ever read with its parent (applicants, messages, comments, ratings) is **embedded**; data shared across documents is **referenced**, either by `ObjectId` or by the user's email.

## 1. Entity relationship diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string name
        string email UK "lowercase"
        string passwordHash
        string role "teacher | student | admin"
        boolean isBlocked
        date blockedAt
        string resetPasswordToken
        date resetPasswordExpires
        ObjectId[] savedJobs FK
        date createdAt
        date updatedAt
    }
    JOB {
        ObjectId _id PK
        string title
        string location
        string subject
        string classLevel
        string schedule
        string rate
        string postedBy
        string postedByEmail
        string studentEmail
        string studentName
        string tuitionRequestId "indexed"
        string sourceThreadId
        string sourceMessageId
    }
    APPLICANT {
        string email
        string name
        date appliedAt
        string status
        date shortlistedAt
        date sharedWithGuardianAt
        date appointedAt
        date confirmedAt
        number demoClassCount "0..3"
    }
    MESSAGE_THREAD {
        string _id PK "emailA|emailB"
        string[] participants "indexed"
        map participantNames
    }
    MESSAGE {
        ObjectId _id PK
        string from
        string to
        string text
        date createdAt
    }
    TUITION_REQUEST {
        string requestId "indexed"
        string subject
        string classLevel
        string medium
        string location
        string landmark
        string schedule
        string budget
        string details
        string studentEmail
        string status "pending | accepted"
        date acceptedAt
        string acceptedBy
        string jobId
    }
    JOB_APPLICATION_UPDATE {
        string type
        string jobId
        string teacherEmail
        string summary
        number demoClassCount
    }
    BLOG {
        ObjectId _id PK
        string title
        string content
        string author
        string authorRole "student | teacher"
        string authorEmail
        string status "pending | approved | rejected"
        string[] tags
    }
    RATING {
        ObjectId userId FK
        string email
        number rating "1..5"
    }
    COMMENT {
        ObjectId authorId FK
        string authorName
        string content
        date createdAt
    }
    REPLY {
        ObjectId authorId FK
        string authorName
        string content
        date createdAt
    }
    COMPLAINT {
        ObjectId _id PK
        string authorName
        string authorEmail
        string authorRole "teacher | student"
        string subject
        string details
    }
    REVIEW {
        ObjectId _id PK
        string name
        string role "Teacher | Student"
        number rating "1..5"
        string comment
        date createdAt
    }

    USER }o--o{ JOB : "savedJobs"
    JOB ||--o{ APPLICANT : "embeds"
    USER ||--o{ APPLICANT : "email"
    MESSAGE_THREAD ||--|{ MESSAGE : "embeds"
    MESSAGE ||--o| TUITION_REQUEST : "embeds"
    MESSAGE ||--o| JOB_APPLICATION_UPDATE : "embeds"
    TUITION_REQUEST |o--o| JOB : "tuitionRequestId"
    USER }|--o{ MESSAGE_THREAD : "participants (email)"
    BLOG ||--o{ RATING : "embeds"
    BLOG ||--o{ COMMENT : "embeds"
    COMMENT ||--o{ REPLY : "embeds"
    USER ||--o{ BLOG : "authorEmail"
    USER ||--o{ COMPLAINT : "authorEmail"
```

## 2. Cardinalities

| Relationship | Cardinality | Implementation |
| --- | --- | --- |
| User ↔ Job (saved) | many-to-many | `User.savedJobs: [ObjectId → Job]` |
| Job → Applicant | one-to-many | Embedded array `Job.applicants` |
| User → Applicant | one-to-many | `applicants.email` matches `User.email` |
| Thread → Message | one-to-many (at least one) | Embedded array `MessageThread.messages` |
| Thread ↔ User | exactly two participants | `_id` is the two emails sorted and joined with `|` |
| Message → TuitionRequest | zero-or-one | Embedded sub-document |
| TuitionRequest → Job | zero-or-one | `Job.tuitionRequestId` and `tuitionRequest.jobId` |
| Blog → Rating / Comment → Reply | one-to-many | Embedded arrays |
| User → Blog, Complaint | one-to-many | Denormalised `authorEmail` and `authorName` |
| Review | standalone | Not linked to a user account |

## 3. Data dictionary

### `users`

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `name` | String | required, trimmed | |
| `email` | String | required, **unique**, lowercase, trimmed | Login identifier and the key used by other collections |
| `passwordHash` | String | required | bcrypt, cost 12 |
| `role` | String | required, enum `teacher`, `student`, `admin` | |
| `isBlocked` | Boolean | default `false` | |
| `blockedAt` | Date | | Set when blocked, cleared when unblocked |
| `resetPasswordToken` | String | | 32 random bytes as hex |
| `resetPasswordExpires` | Date | | Now + 1 hour |
| `savedJobs` | [ObjectId] | ref `Job` | Bookmarks |
| `createdAt`, `updatedAt` | Date | timestamps | |

### `jobs`

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `title`, `location`, `schedule`, `rate` | String | required, trimmed | `rate` is free text such as `8000 BDT/month` |
| `subject`, `classLevel` | String | default `""` | |
| `postedBy`, `postedByEmail` | String | required | Admin name and email |
| `studentEmail`, `studentName` | String | default `""` | Guardian contact, used when sharing a profile |
| `tuitionRequestId` | String | **indexed**, default `""` | Links back to the request |
| `sourceThreadId`, `sourceMessageId` | String | default `""` | Origin of the request |
| `applicants[]` | Sub-document | see below | |

**`applicants[]`**

| Field | Type | Constraints |
| --- | --- | --- |
| `email`, `name` | String | required |
| `appliedAt` | Date | default now |
| `status` | String | enum `pending`, `shortlisted`, `profile_shared`, `appointed`, `confirmed`, `rejected`, `hired`; default `pending` |
| `shortlistedAt`, `sharedWithGuardianAt`, `appointedAt`, `confirmedAt` | Date | Set by the status change |
| `demoClassCount` | Number | min 0, **max 3**, default 0 |

### `messagethreads`

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `_id` | String | required | `"<emailA>|<emailB>"`, sorted, so a pair always maps to one thread |
| `participants` | [String] | **indexed**, lowercase | |
| `participantNames` | Map<String> | | Display names, filled in from `users` when missing |
| `messages[]` | Sub-document | | `from`, `to`, `text` required; timestamps |
| `messages[].tuitionRequest` | Sub-document | `status` enum `pending`, `accepted` | `requestId` indexed |
| `messages[].jobApplicationUpdate` | Sub-document | `type` enum `teacher_profile_shared`, `teacher_appointed`, `job_confirmed`; `demoClassCount` 0–3 | System notices |

### `blogs`

| Field | Type | Constraints |
| --- | --- | --- |
| `title`, `content`, `author`, `authorEmail` | String | required |
| `authorRole` | String | enum `student`, `teacher`; default `student` |
| `status` | String | enum `pending`, `approved`, `rejected`; default `pending` |
| `tags` | [String] | |
| `ratings[]` | `{ userId → User, email, rating }` | `rating` 1–5, required |
| `comments[]` | `{ authorId → User, authorName, authorEmail, content, createdAt, replies[] }` | `authorName`, `content` required |

### `complaints`

| Field | Type | Constraints |
| --- | --- | --- |
| `authorName`, `authorEmail`, `subject`, `details` | String | required |
| `authorRole` | String | required, enum `teacher`, `student` |

### `reviews`

| Field | Type | Constraints |
| --- | --- | --- |
| `name`, `comment` | String | required |
| `role` | String | required, enum `Teacher`, `Student` |
| `rating` | Number | required, 1–5 |
| `createdAt` | Date | default now |

## 4. Normalisation and embedding decisions

MongoDB isn't relational, but the same goals apply: avoid update anomalies and keep each fact in one place.

| Decision | Reason | Trade-off |
| --- | --- | --- |
| **Embed applicants in jobs** | Applicants are always read and changed together with their job, and the "one appointed teacher per job" rule needs them in one atomic document. | Applicant history is lost if a job is deleted. |
| **Embed messages in threads** | A conversation is always loaded as a whole; one document per pair keeps lookups to a single `_id`. | A very long conversation grows one document (16 MB limit). |
| **Embed ratings and comments in blogs** | Average rating and comments are shown with the post. | Same growth trade-off. |
| **Reference jobs from users (`savedJobs`)** | Bookmarks are many-to-many and jobs change independently. | Needs `populate()`. |
| **Use email as a cross-collection key** | Applicants, threads, blogs and complaints all use the user's email, which is unique and lowercase. | Changing a user's email would need a multi-collection update (not supported today). |
| **Denormalise author names** | Blogs, comments and complaints keep `authorName` so they can be shown without a join. | Names don't update if a user is renamed. |

Within each document the attributes depend only on that document's key (no repeating groups or transitive dependencies), which is the document-model equivalent of **3NF**, apart from the deliberate denormalisations listed above.

## 5. Indexes and constraints

| Collection | Index / constraint | Purpose |
| --- | --- | --- |
| `users` | `email` unique | One account per email; fast login |
| `jobs` | `tuitionRequestId` | Find the job for a request (BR-06) |
| `messagethreads` | `_id` (pair key) | One thread per pair |
| `messagethreads` | `participants` | List a user's conversations |
| `messagethreads` | `messages.tuitionRequest.requestId` | Find all copies of a request when accepting |
| All | Mongoose `enum`, `min`, `max`, `required` | Validation before writes (covered by `server/test/models.test.js`) |

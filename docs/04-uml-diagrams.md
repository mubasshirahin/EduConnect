# 4. UML Diagrams

## 1. Class diagrams

### 1.1 Domain model

```mermaid
classDiagram
    direction LR
    class User {
        +String name
        +String email
        +String passwordHash
        +Role role
        +Boolean isBlocked
        +Date blockedAt
        +String resetPasswordToken
        +Date resetPasswordExpires
        +ObjectId[] savedJobs
    }
    class Job {
        +String title
        +String location
        +String subject
        +String classLevel
        +String schedule
        +String rate
        +String postedBy
        +String postedByEmail
        +String studentEmail
        +String studentName
        +String tuitionRequestId
        +String sourceThreadId
        +String sourceMessageId
    }
    class Applicant {
        +String email
        +String name
        +Date appliedAt
        +ApplicantStatus status
        +Date shortlistedAt
        +Date sharedWithGuardianAt
        +Date appointedAt
        +Date confirmedAt
        +Number demoClassCount
    }
    class MessageThread {
        +String _id
        +String[] participants
        +Map participantNames
    }
    class Message {
        +String from
        +String to
        +String text
        +Date createdAt
    }
    class TuitionRequest {
        +String requestId
        +String subject
        +String classLevel
        +String medium
        +String location
        +String landmark
        +String schedule
        +String budget
        +String details
        +String studentEmail
        +RequestStatus status
        +Date acceptedAt
        +String acceptedBy
        +String jobId
    }
    class JobApplicationUpdate {
        +UpdateType type
        +String jobId
        +String jobTitle
        +String teacherEmail
        +String teacherName
        +String summary
        +Number demoClassCount
    }
    class Blog {
        +String title
        +String content
        +String author
        +String authorRole
        +String authorEmail
        +BlogStatus status
        +String[] tags
    }
    class Rating {
        +ObjectId userId
        +String email
        +Number rating
    }
    class Comment {
        +String authorName
        +String content
        +Date createdAt
    }
    class Complaint {
        +String authorName
        +String authorEmail
        +String authorRole
        +String subject
        +String details
    }
    class Review {
        +String name
        +String role
        +Number rating
        +String comment
    }
    class Role {
        <<enumeration>>
        student
        teacher
        admin
    }
    class ApplicantStatus {
        <<enumeration>>
        pending
        shortlisted
        profile_shared
        appointed
        confirmed
        rejected
        hired
    }

    Job "1" *-- "0..*" Applicant : applicants
    MessageThread "1" *-- "1..*" Message : messages
    Message "1" *-- "0..1" TuitionRequest
    Message "1" *-- "0..1" JobApplicationUpdate
    Blog "1" *-- "0..*" Rating
    Blog "1" *-- "0..*" Comment
    Comment "1" *-- "0..*" Comment : replies
    User "0..*" o-- "0..*" Job : savedJobs
    TuitionRequest "0..1" --> "0..1" Job : creates
    User ..> Role
    Applicant ..> ApplicantStatus
```

### 1.2 API layer

```mermaid
classDiagram
    direction TB
    class ExpressApp {
        +cors()
        +json()
        +errorHandler(err, req, res)
    }
    class AuthRouter {
        +register(req, res)
        +login(req, res)
        +forgotPassword(req, res)
        +resetPassword(req, res)
        -createToken(userId) String
    }
    class JobsRouter {
        +list(req, res)
        +create(req, res)
        +apply(req, res)
        +withdraw(req, res)
        +updateApplicantStatus(req, res)
        +shareProfile(req, res)
        -pushThreadMessage(opts) MessageThread
        -buildTeacherSummary(user) String
    }
    class MessagesRouter {
        +listThreads(req, res)
        +listTuitionRequests(req, res)
        +send(req, res)
        +acceptRequest(req, res)
        -collectStudentTuitionRequests(threads, email) Array
        -resolveParticipantNames(threads) Array
        -parseLegacyTuitionRequest(text) Object
    }
    class BlogRouter {
        +list(req, res)
        +create(req, res)
        +rate(req, res)
        +comment(req, res)
        +reply(req, res)
    }
    class AdminRouter {
        +stats(req, res)
        +listUsers(req, res)
        +getUser(req, res)
        +setBlocked(req, res)
    }
    class BookmarksRouter {
        +list(req, res)
        +toggle(req, res)
    }
    class ComplaintsRouter {
        +list(req, res)
        +create(req, res)
    }
    class ReviewsRouter {
        +list(req, res)
        +create(req, res)
    }
    class Authenticate {
        <<middleware>>
        +verifyBearerToken(req) User
    }
    ExpressApp --> AuthRouter : /api/auth
    ExpressApp --> JobsRouter : /api/jobs
    ExpressApp --> MessagesRouter : /api/messages
    ExpressApp --> BlogRouter : /api/blogs
    ExpressApp --> AdminRouter : /api/admin
    ExpressApp --> BookmarksRouter : /api/bookmarks
    ExpressApp --> ComplaintsRouter : /api/complaints
    ExpressApp --> ReviewsRouter : /api/reviews
    JobsRouter ..> Authenticate
    MessagesRouter ..> Authenticate
    BlogRouter ..> Authenticate
    BookmarksRouter ..> Authenticate
    ComplaintsRouter ..> Authenticate
```

Each router file defines its own copy of the `authenticate` middleware (verify the bearer JWT, load the user, attach `req.user`). The blog router's version also rejects blocked users.

## 2. Sequence diagrams

### 2.1 Register and login

```mermaid
sequenceDiagram
    actor U as User
    participant C as React client
    participant A as /api/auth
    participant DB as MongoDB
    U->>C: Fill form, accept terms
    C->>A: POST /register {name, email, password, role}
    alt role is admin
        A-->>C: 403 Admin registration is disabled
    else email exists
        A->>DB: User.findOne(email)
        A-->>C: 409 Email already registered
    else ok
        A->>A: bcrypt.hash(password, 12)
        A->>DB: User.create()
        A-->>C: 201 {token, user}
    end
    U->>C: Log in
    C->>A: POST /login {email, password, role}
    A->>A: Match against ADMIN_ACCOUNTS
    alt admin credentials
        A->>DB: Find or create admin user
    else regular user
        A->>DB: User.findOne(email)
        A->>A: Check role, isBlocked, bcrypt.compare
    end
    A-->>C: 200 {token (7d), user}
    C->>C: Save token and user in localStorage
```

### 2.2 Tuition request to job post

```mermaid
sequenceDiagram
    actor S as Student
    actor Ad as Admin
    participant M as /api/messages
    participant DB as MongoDB
    S->>M: POST /send {from, to: admin, text, tuitionRequest}
    M->>DB: Upsert thread "student|admin", push message (status pending)
    M-->>S: Thread
    Ad->>M: GET /?user=admin
    M-->>Ad: Threads with pending request
    Ad->>M: PATCH /threads/:t/requests/:m/accept
    M->>M: Check role is admin
    M->>DB: Job.findOne({tuitionRequestId})
    alt no job yet
        M->>DB: Job.create(from request fields)
    end
    M->>DB: updateMany: set status accepted, acceptedBy, jobId
    M-->>Ad: {thread, job}
    S->>M: GET /tuition-requests?studentEmail=…
    M-->>S: Request status accepted with jobId
```

### 2.3 Teacher applies for a job

```mermaid
sequenceDiagram
    actor T as Teacher
    participant J as /api/jobs
    participant DB as MongoDB
    T->>J: POST /:id/apply {email, name}
    J->>DB: Job.findById
    alt not already applied
        J->>DB: Push applicant (pending), save
        J->>DB: Find all admins
        loop each admin
            J->>DB: Upsert thread, push "<name> applied for <title>"
        end
    end
    J-->>T: Job
    T->>J: POST /api/bookmarks/toggle/:id
    J-->>T: {isSaved, savedJobs}
```

### 2.4 Share profile, appoint and confirm

```mermaid
sequenceDiagram
    actor Ad as Admin
    participant J as /api/jobs
    participant DB as MongoDB
    actor S as Student
    actor T as Teacher
    Ad->>J: POST /:job/applicants/:email/share-profile {summary}
    J->>DB: Check not shared before
    J->>DB: Push teacher_profile_shared message to student thread
    J->>DB: status = profile_shared
    J-->>S: Profile appears in Messages
    Ad->>J: PATCH status = appointed
    J->>DB: Reset other appointed/confirmed/hired applicants
    J->>DB: Push teacher_appointed message
    J-->>T: "You were appointed"
    loop demo class 1..3
        Ad->>J: PATCH {action: increment_demo}
        J->>DB: demoClassCount = min(count + 1, 3)
    end
    Ad->>J: PATCH status = confirmed
    alt demoClassCount < 3
        J-->>Ad: 400 Complete 3 demo classes first
    else
        J->>DB: confirmedAt = now
        J->>DB: Push job_confirmed message
        J-->>T: "Your job is confirmed"
    end
```

### 2.5 Admin blocks a user

```mermaid
sequenceDiagram
    actor Ad as Admin
    participant AD as /api/admin
    participant AU as /api/auth
    participant DB as MongoDB
    actor U as User
    Ad->>AD: PATCH /users/:email/block {blocked: true}
    AD->>DB: User.findOne(email)
    alt user is admin
        AD-->>Ad: 400 Admin accounts cannot be blocked
    else
        AD->>DB: isBlocked = true, blockedAt = now
        AD-->>Ad: 200 User blocked
    end
    U->>AU: POST /login
    AU->>DB: User.findOne
    AU-->>U: 403 Account is blocked
```

## 3. Activity diagrams

### 3.1 Hiring pipeline

```mermaid
flowchart TD
    A([Student sends tuition request]) --> B{Admin accepts?}
    B -- not yet --> B1[Request stays pending]
    B -- yes --> C[Job created and posted]
    C --> D[Teachers apply]
    D --> E[Admin notified in Messages]
    E --> F{Admin reviews applicants}
    F -- reject --> R([Applicant rejected])
    F -- shortlist --> G[Shortlisted]
    G --> H[Share profile with guardian]
    H --> I[Appoint teacher]
    I --> I2[Other appointed applicants reset]
    I2 --> J[Demo class held]
    J --> K[Admin logs demo class]
    K --> L{3 demo classes?}
    L -- no --> J
    L -- yes --> M[Admin confirms job]
    M --> N([Teacher notified: job confirmed])
```

### 3.2 Rating a blog post

```mermaid
flowchart TD
    A([User clicks a star]) --> B{Signed in?}
    B -- no --> B1([401 Authorization token required])
    B -- yes --> C{Blocked?}
    C -- yes --> C1([403 Account is blocked])
    C -- no --> D{Rating is an integer 1–5?}
    D -- no --> D1([400])
    D -- yes --> E{Own post?}
    E -- yes --> E1([403 Cannot rate own post])
    E -- no --> F{Rated before?}
    F -- yes --> G[Update existing rating]
    F -- no --> H[Add rating]
    G --> I([Return updated blog])
    H --> I
```

## 4. State machines

### 4.1 Applicant status

```mermaid
stateDiagram-v2
    [*] --> pending : apply
    pending --> shortlisted : admin shortlists
    pending --> rejected : admin rejects
    shortlisted --> profile_shared : share profile
    shortlisted --> appointed : appoint
    profile_shared --> appointed : appoint
    appointed --> appointed : log demo class (max 3)
    appointed --> confirmed : confirm [demoClassCount = 3]
    appointed --> hired : mark hired
    appointed --> shortlisted : another applicant appointed
    confirmed --> shortlisted : another applicant appointed
    shortlisted --> rejected : admin rejects
    profile_shared --> rejected : admin rejects
    confirmed --> [*]
    hired --> [*]
    rejected --> [*]
    pending --> [*] : teacher withdraws
```

> The server accepts any status value from the enum, so an admin can also move an applicant backwards (for example `rejected` → `pending`). The diagram shows the transitions the admin UI drives and the automatic reset from BR-10.

### 4.2 Tuition request status

```mermaid
stateDiagram-v2
    [*] --> pending : student sends request
    pending --> accepted : admin accepts (job created or reused)
    accepted --> [*]
```

### 4.3 Blog status

```mermaid
stateDiagram-v2
    [*] --> pending : student or teacher publishes
    pending --> approved : moderation (planned)
    pending --> rejected : moderation (planned)
    approved --> [*]
    rejected --> [*]
```

> The `status` field and its enum exist on the model, but there is no moderation endpoint yet, and `GET /api/blogs` returns posts in every state. See [future work](08-testing-and-project-plan.md#5-future-work).

### 4.4 Account state

```mermaid
stateDiagram-v2
    [*] --> Active : register (student or teacher)
    [*] --> Active : first admin login
    Active --> Blocked : admin blocks [role is not admin]
    Blocked --> Active : admin unblocks
    Active --> ResetPending : forgot password
    ResetPending --> Active : reset with valid token (within 1 hour)
    ResetPending --> Active : token expires
```

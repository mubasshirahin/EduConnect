# 5. Data Flow Diagrams

Notation: rounded boxes are **processes**, rectangles are **external entities**, and cylinders are **data stores** (MongoDB collections or the browser's `localStorage`).

## Level 0: context diagram

```mermaid
flowchart LR
    G[Guest]
    S[Student / guardian]
    T[Teacher]
    A[Admin]
    SYS(("0<br/>EduConnect<br/>system"))

    G -- "registration, review, comment" --> SYS
    SYS -- "job board, blog, reviews" --> G
    S -- "credentials, tuition request, blog post, complaint" --> SYS
    SYS -- "token, request status, tutor profile, messages" --> S
    T -- "credentials, application, bookmark, blog post, complaint" --> SYS
    SYS -- "jobs, application status, appointment and confirmation notices" --> T
    A -- "request acceptance, job, applicant status, block decision" --> SYS
    SYS -- "stats, users, requests, applicants, complaints" --> A
```

## Level 1: main processes

```mermaid
flowchart TB
    S[Student]
    T[Teacher]
    A[Admin]

    P1(["1.0<br/>Authenticate"])
    P2(["2.0<br/>Manage tuition<br/>requests"])
    P3(["3.0<br/>Manage jobs and<br/>applications"])
    P4(["4.0<br/>Messaging"])
    P5(["5.0<br/>Community<br/>(blog, reviews)"])
    P6(["6.0<br/>Moderation<br/>(users, complaints)"])

    D1[("D1 users")]
    D2[("D2 jobs")]
    D3[("D3 messagethreads")]
    D4[("D4 blogs")]
    D5[("D5 reviews")]
    D6[("D6 complaints")]
    D7[("D7 localStorage")]

    S & T & A -- credentials --> P1
    P1 <--> D1
    P1 -- "JWT + user" --> D7

    S -- "request form" --> P2
    P2 -- "request message" --> D3
    A -- "accept" --> P2
    P2 -- "new job" --> D2
    P2 -- "status" --> S

    T -- "apply / withdraw / bookmark" --> P3
    A -- "status, share profile, demo class" --> P3
    P3 <--> D2
    P3 -- "savedJobs" --> D1
    P3 -- "notices" --> P4

    S & T & A -- "text" --> P4
    P4 <--> D3
    P4 -- "threads" --> S & T & A

    S & T -- "posts, ratings, comments" --> P5
    P5 <--> D4
    P5 <--> D5

    S & T -- complaint --> P6
    A -- "block / unblock" --> P6
    P6 <--> D1
    P6 <--> D6
    P6 -- "stats, lists" --> A
```

## Level 2: process 3.0, manage jobs and applications

```mermaid
flowchart TB
    T[Teacher]
    A[Admin]
    S[Student]
    D1[("D1 users")]
    D2[("D2 jobs")]
    D3[("D3 messagethreads")]

    P31(["3.1<br/>List and filter jobs"])
    P32(["3.2<br/>Apply / withdraw"])
    P33(["3.3<br/>Notify admins"])
    P34(["3.4<br/>Update applicant status"])
    P35(["3.5<br/>Enforce single holder<br/>and 3-demo rule"])
    P36(["3.6<br/>Share profile<br/>with guardian"])
    P37(["3.7<br/>Notify teacher"])
    P38(["3.8<br/>Toggle bookmark"])

    T -- "filters" --> P31
    P31 <--> D2
    P31 -- "job list" --> T
    T -- "email, name" --> P32
    P32 <--> D2
    P32 -- "new applicant" --> P33
    D1 -- "admin emails" --> P33
    P33 -- "applied notice" --> D3
    A -- "status / increment_demo" --> P34
    P34 --> P35
    P35 <--> D2
    P35 -- "appointed / confirmed" --> P37
    P37 -- "notice" --> D3
    A -- "summary" --> P36
    P36 -- "profile_shared" --> D2
    P36 -- "teacher_profile_shared" --> D3
    D3 -- "profile message" --> S
    T -- "jobId" --> P38
    P38 <--> D1
```

# EduConnect: Design Documentation

This folder holds the software engineering documents for **EduConnect**, an admin-moderated home tuition matching platform. Every diagram is written in [Mermaid](https://mermaid.js.org/), so GitHub renders it in place, and every rule and field is taken from the code in [`server/`](../server) and [`client/`](../client).

## Contents

| # | Document | What's inside |
| --- | --- | --- |
| 1 | [Requirements (SRS)](01-requirements.md) | Problem, scope, actors, FR-01…FR-24, NFR-01…NFR-08, BR-01…BR-12 |
| 2 | [Use cases](02-use-cases.md) | Use case diagram, actor matrix, detailed use case specs, user stories |
| 3 | [Database design](03-database-design.md) | ERD, cardinalities, data dictionary, embedding decisions, indexes and constraints |
| 4 | [UML diagrams](04-uml-diagrams.md) | Class diagrams, 5 sequence diagrams, 2 activity diagrams, 4 state machines |
| 5 | [Data flow diagrams](05-data-flow-diagrams.md) | DFD Level 0 (context), Level 1 and Level 2 |
| 6 | [Architecture](06-architecture.md) | Layered, component and deployment views, CI/CD design, security, RBAC matrix |
| 7 | [API reference](07-api-reference.md) | All 30 endpoints with auth, roles, parameters and errors |
| 8 | [Testing and project plan](08-testing-and-project-plan.md) | Test cases, traceability matrix, Gantt chart, future work |

## Diagram index

| Diagram | Type | Location |
| --- | --- | --- |
| Use case diagram | Use case | [02 · §2](02-use-cases.md#2-use-case-diagram) |
| Entity relationship diagram | ERD | [03 · §1](03-database-design.md#1-entity-relationship-diagram) |
| Domain model | Class | [04 · §1](04-uml-diagrams.md#11-domain-model) |
| API layer | Class | [04 · §1](04-uml-diagrams.md#12-api-layer) |
| Register and login | Sequence | [04 · §2.1](04-uml-diagrams.md#21-register-and-login) |
| Tuition request to job post | Sequence | [04 · §2.2](04-uml-diagrams.md#22-tuition-request-to-job-post) |
| Apply for a job | Sequence | [04 · §2.3](04-uml-diagrams.md#23-teacher-applies-for-a-job) |
| Share profile, appoint, confirm | Sequence | [04 · §2.4](04-uml-diagrams.md#24-share-profile-appoint-and-confirm) |
| Block a user | Sequence | [04 · §2.5](04-uml-diagrams.md#25-admin-blocks-a-user) |
| Hiring pipeline | Activity | [04 · §3.1](04-uml-diagrams.md#31-hiring-pipeline) |
| Blog rating | Activity | [04 · §3.2](04-uml-diagrams.md#32-rating-a-blog-post) |
| Applicant status | State machine | [04 · §4.1](04-uml-diagrams.md#41-applicant-status) |
| Tuition request status | State machine | [04 · §4.2](04-uml-diagrams.md#42-tuition-request-status) |
| Blog status | State machine | [04 · §4.3](04-uml-diagrams.md#43-blog-status) |
| Account state | State machine | [04 · §4.4](04-uml-diagrams.md#44-account-state) |
| DFD Level 0, 1, 2 | Data flow | [05](05-data-flow-diagrams.md) |
| Layered architecture | Architecture | [06 · §1](06-architecture.md#1-layered-architecture) |
| Component diagram | Component | [06 · §2](06-architecture.md#2-component-diagram) |
| Deployment diagram | Deployment | [06 · §3](06-architecture.md#3-deployment-diagram) |
| CI/CD pipeline | Flowchart | [06 · §4](06-architecture.md#4-cicd-design) |
| Project timeline | Gantt | [08 · §4](08-testing-and-project-plan.md#4-project-timeline) |

## Screenshots

UI screenshots used in the main README are in [`screenshots/`](screenshots). They were taken from a local build running the demo seed (`npm run seed` in `server/`).

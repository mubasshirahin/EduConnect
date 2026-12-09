# Contributing to EduConnect

Thanks for your interest in improving EduConnect, the admin-moderated tuition matching platform for students, guardians and tutors.

## Development setup

Follow [Getting started](README.md#getting-started). In short: start MongoDB, copy `server/.env.example` to `server/.env`, run `npm run seed` and `npm run dev` in `server/`, then `npm run dev` in `client/`.

## Workflow

1. Open or pick an issue.
2. Create a branch from `main`:
   - `feat/<short-name>` for features
   - `fix/issue-<number>-<short-name>` for bug fixes
   - `docs/<short-name>` for documentation
3. Commit using [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `refactor:`, `style:`, `test:`, `ci:`.
4. Open a pull request and fill in the template.

> [!WARNING]
> Every pull request must pass CI: client lint and build, server tests on Node 22, 24 and 26, and the API smoke test against MongoDB. When deployment is enabled, every merge into `main` **deploys to production** automatically.

## Code style and checks

| Part | Tool | Command |
| --- | --- | --- |
| Frontend (React) | ESLint 9 | `cd client && npm run lint` |
| Frontend build | Vite | `cd client && npm run build` |
| Backend tests | `node --test` | `cd server && npm test` |
| Demo data | Seed script | `cd server && npm run seed -- --fresh` |

## Ground rules

- Keep the **admin-in-the-middle** flow intact: students never post jobs directly, and a job is confirmed only after 3 demo classes.
- Put every authorization check **on the server**; the frontend only hides buttons.
- Add every new UI string to **both** the English and Bangla dictionaries.
- Schema changes need validation (`required`, `enum`, `min`/`max`) and a test in `server/test/`.
- When you change the schema, API or a user flow, update the matching document in [`docs/`](docs/README.md).

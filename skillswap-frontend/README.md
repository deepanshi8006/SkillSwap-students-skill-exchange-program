# SkillSwap Frontend

React + Vite + Tailwind CSS frontend for **SkillSwap, the student skill exchange platform**.
It runs today on built-in sample data, and switches to the Spring Boot API with one setting.

## Requirements

- Node.js 18 or newer

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173.

In sample data mode you can log in with any valid email and a password of 6+ characters.

## Environment variables

Copy `.env.example` to `.env` (or create it) in this folder:

```
VITE_API_URL=http://localhost:8080/api
VITE_USE_MOCK=false
```

Use `VITE_USE_MOCK=true` to run the whole UI on built-in sample data without the backend.

| Variable | Meaning |
|---|---|
| `VITE_USE_MOCK` | `true` uses sample data. `false` calls the real backend. |
| `VITE_API_URL` | Base URL of the Spring Boot API. |

Restart `npm run dev` after changing `.env`. Anything in a `VITE_` variable is visible in the
browser, so never put secrets here.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Check the code with ESLint |

## Folder structure

```
src/
  components/
    ui/         Reusable pieces: Button, Field, Card, Modal, Avatar, SkillTag, ...
    layout/     Navbar, Footer, AppLayout, AuthLayout
    students/   StudentCard and the profile modals
    requests/   RequestCard
  context/      Login state (AuthProvider)
  data/         mockData.js (sample data, read only by services) and siteContent.js (landing copy)
  hooks/        useAsync, useDebounce, useAuth
  pages/        Landing, Login, Register, Explore, Profile, Dashboard, Requests, NotFound
  services/     Every API call lives here
  utils/        Small helpers (dates, errors, request helpers)
```

Rule: pages and components never call Axios or import sample data. They call functions from
`src/services`.

## Pages

| URL | Page | Needs login |
|---|---|---|
| `/` | Landing | No |
| `/login`, `/register` | Authentication | No |
| `/explore` | Search students and skills | Yes |
| `/students/:id` | Another student's profile and reviews | Yes |
| `/profile` | My profile (edit profile, add and remove skills) | Yes |
| `/dashboard` | Stats and recent requests | Yes |
| `/requests` | Received and sent requests, plus reviews after completed swaps | Yes |

## API contract (what the backend must provide)

All URLs start with `VITE_API_URL`. Every endpoint except `/auth/*` needs the header
`Authorization: Bearer <token>`. Errors must be JSON with a `message` field.

| Method | URL | Body / query | Returns |
|---|---|---|---|
| POST | `/auth/register` | `{ name, email, university, password }` | `{ token, user }` |
| POST | `/auth/login` | `{ email, password }` | `{ token, user }` |
| GET | `/users/me` | | user |
| PUT | `/users/me` | `{ name, university, major, year, bio }` | user |
| GET | `/users` | `?search=&type=ALL\|OFFERED\|WANTED` | list of students (not including me) |
| GET | `/users/{id}` | | student |
| GET | `/skills` | | list of `{ id, name, category }` |
| POST | `/users/me/skills` | `{ skillName, category, type, level }` | user |
| DELETE | `/users/me/skills/{skillId}` | `?type=OFFERED\|WANTED` | user |
| GET | `/swaps/incoming` | | list of requests |
| GET | `/swaps/outgoing` | | list of requests |
| POST | `/swaps` | `{ receiverId, offeredSkillId, requestedSkillId, message }` | request |
| PUT | `/swaps/{id}/accept`, `/reject`, `/complete`, `/cancel` | | request |
| POST | `/swaps/{id}/reviews` | `{ rating, comment }` | review |
| GET | `/users/{id}/reviews` | | list of `{ id, rating, comment, createdAt, reviewer }` |

Shapes: see `src/data/mockData.js`. A **user** has `id, name, email (own profile only),
university, major, year, bio, rating, reviewCount, swapsCompleted, createdAt, offeredSkills,
wantedSkills`. Each skill in those lists is `{ id, name, category, level }`. A **request** has
`id, requester, receiver, offeredSkill, requestedSkill, message, status, createdAt, updatedAt`,
plus `contactEmail` once it is accepted and `reviewedByMe` (true or false).

## Not included

- Real-time chat and notifications (outside the MVP).

# Duolingo Clone

A full-stack clone of Duolingo's learning experience: a skill-tree path, a lesson player with six exercise types, hearts, XP, streaks, daily goals, weekly leagues, achievements, and an AI "Explain my mistake" tutor.

- **Live demo:** https://duolingo-v1-omega.vercel.app  (free tier: the first request can take ~30-60 s to wake the API)
- **API docs (Swagger):** https://duolingo-api-ivbs.onrender.com/docs
- **Repository:** https://github.com/Parth-git7/Duolingo_v1

> Screenshots:
<img width="944" height="414" alt="image" src="https://github.com/user-attachments/assets/41a5cc17-243d-4ef7-b5f8-a76e8387e201" />
<img width="949" height="413" alt="image" src="https://github.com/user-attachments/assets/8b2ebb43-7414-447c-8a50-d359cd2ba006" />


# Mobile website Screenshots

<table>
  <tr>
    <td align="center"><img src="https://github.com/user-attachments/assets/f5d9235f-ddc1-4325-93b6-a9bef2faf10d" width="220"></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/8e261843-8fb6-464c-9664-95e74bb8f308" width="220"></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/773a5723-bd5d-40dc-bab8-36b20a5a25f3" width="220"></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/25c58c33-cd2b-43d9-b307-0f8720b65d05" width="220"></td>
  </tr>
</table>


## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js (App Router) · TypeScript · Tailwind CSS · TanStack Query · Zustand |
| Backend | Python · FastAPI · SQLAlchemy 2 · Pydantic v2 · Alembic |
| Database | SQLite (foreign keys enforced) |
| AI | OpenAI Chat Completions, called server-side only |
| Tests | pytest (service-level and HTTP-level) |
| Deployment | Vercel (frontend) · Render (API, configured via `render.yaml`) |
| Uptime | UptimeRobot pings `/api/health` every 5 min to keep the free-tier API awake |

## Features

- **Learning path:** 3 units, 15 skills, with locked / available / completed states, progress rings, crowns and a zigzag layout.
- **Lesson player:** multiple choice, translate with word bank, match pairs, fill in the blank, type the answer, listen and tap (browser text-to-speech). The feedback bar, progress bar and requeue-on-mistake follow the original's behaviour.
- **Gamification:** XP and perfect-lesson bonus, daily goal, streaks, hearts with time-based regeneration or gem refill, gems, 11 achievements, 10-league weekly leaderboard with promotion.
- **Legendary challenge:** timed, and a single mistake ends it.
- **AI explanations:** "Explain my mistake" via OpenAI, called server-side only and limited to wrong answers with caching and per-attempt quotas.
- **Extras:** dark mode, sound effects, responsive layout (mobile, tablet, desktop), dev tools to simulate time.
- **Placeholders (as allowed by the brief):** Super subscription, gem packs, email/password/sign-out.

## Run locally

**Backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # add OPENAI_API_KEY to enable the AI explanations
alembic upgrade head             # creates duolingo.db
uvicorn app.main:app --reload    # http://localhost:8000/docs  (seeds demo data on startup)
pytest
```
`python -m app.seed --reset` wipes and reseeds.

**Frontend**
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev                      # http://localhost:3000
```

### Environment variables

| Where | Variable | Purpose |
|---|---|---|
| backend | `DATABASE_URL` | SQLite path (default `sqlite:///./duolingo.db`) |
| backend | `CORS_ORIGINS` | Comma-separated allowed frontend origins |
| backend | `DEFAULT_USER_ID` | The learner used when no `X-User-Id` header is sent |
| backend | `AUTO_SEED` | Seed demo content on startup if the DB is empty |
| backend | `ENABLE_DEV_ENDPOINTS` | Exposes `/api/dev/*` (time travel, add XP, reset) |
| backend | `OPENAI_API_KEY`, `OPENAI_MODEL` | Enables "Explain my mistake" (key never leaves the server) |
| frontend | `NEXT_PUBLIC_API_URL` | Base URL of the API, including `/api` |

## Architecture

```
Browser (Next.js)  ──fetch──▶  FastAPI  ──SQLAlchemy──▶  SQLite
 TanStack Query                routers  (thin HTTP layer)
 Zustand lesson store          services (all game rules)
                               models / schemas
                                  └──▶ OpenAI (explain only)
```

- `backend/app/routers`: thin HTTP handlers.
- `backend/app/services`: business rules: `lessons` (attempt lifecycle), `hearts`, `streaks`, `xp`, `achievements`, `leaderboard`, `path`, `profile`, `explain`, `answer_checker`.
- `backend/app/models`: SQLAlchemy models (content, user, gamification).
- `backend/app/schemas`: Pydantic request/response models and the exercise payload contract.
- `backend/app/seed`: compact vocab data plus a deterministic exercise generator.
- `frontend/src/components`: UI by feature (`lesson`, `path`, `leaderboard`, `profile`, `layout`, `ui`).
- `frontend/src/lib`: API client, query hooks, lesson store, sound and speech helpers.

### Key design decisions

- **The server is the source of truth.** Correct answers are never sent to the browser. Each exercise exposes only a `public()` view, and answers are checked in `answer_checker`. Hearts, XP and progress come from API responses.
- **A lesson only completes if every exercise was answered correctly.** A wrong answer requeues that exercise at the end of the queue, and `complete` re-verifies this on the server.
- **Hearts regenerate lazily.** The regen is computed from timestamps on read, so no scheduler or cron is needed.
- **Injectable clock.** All time-based rules use `core/clock.py`, so streaks, hearts and leagues can be tested and demoed by moving time forward.
- **Exercise content is JSON validated by Pydantic.** A discriminated union per exercise type is validated at seed time and at read time.
- **Structured errors.** Domain errors return `{detail, code}`, so the client branches on `code`, not on message text.
- **The AI explanation is guarded.** It is only produced for an exercise the learner answered wrongly in that attempt (so it can't reveal answers), results are cached, and each attempt has a quota.

## Database schema

```mermaid
erDiagram
  courses ||--o{ units : has
  units ||--o{ skills : has
  skills ||--o{ lessons : has
  lessons ||--o{ exercises : has
  users ||--|| user_stats : has
  courses ||--o{ user_stats : "current course"
  users ||--o{ user_skill_progress : tracks
  skills ||--o{ user_skill_progress : "progress on"
  users ||--o{ lesson_attempts : starts
  lessons ||--o{ lesson_attempts : "attempted as"
  lesson_attempts ||--o{ exercise_results : records
  exercises ||--o{ exercise_results : "answered in"
  users ||--o{ daily_xp : earns
  users ||--o{ user_achievements : unlocks
  achievements ||--o{ user_achievements : "unlocked as"
  users ||--o{ league_memberships : joins
  leagues ||--o{ league_memberships : contains

  courses { int id PK
    string language_code
    string from_language_code
    string title
    string flag }
  units { int id PK
    int course_id FK
    int position
    string title
    string description
    string color }
  skills { int id PK
    int unit_id FK
    int position
    string title
    string icon
    int total_levels }
  lessons { int id PK
    int skill_id FK
    int level
    int position
    string type }
  exercises { int id PK
    int lesson_id FK
    int position
    string type
    json payload
    text audio_text }
  users { int id PK
    string username UK
    string display_name
    string avatar
    int daily_goal_xp
    boolean dark_mode
    boolean sound_on
    datetime created_at }
  user_stats { int user_id PK, FK
    int total_xp
    int gems
    int streak_count
    int longest_streak
    date last_activity_date
    int hearts
    datetime hearts_updated_at
    int current_course_id FK }
  user_skill_progress { int id PK
    int user_id FK
    int skill_id FK
    int level_completed
    boolean is_unlocked }
  lesson_attempts { int id PK
    int user_id FK
    int lesson_id FK
    string status
    int mistakes
    int hearts_lost
    int xp_earned
    datetime started_at
    datetime finished_at
    int duration_ms }
  exercise_results { int id PK
    int attempt_id FK
    int exercise_id FK
    boolean is_correct
    text user_answer
    datetime created_at }
  daily_xp { int user_id PK, FK
    date date PK
    int xp }
  achievements { int id PK
    string code UK
    string title
    string description
    string icon
    string metric
    int threshold
    int tier }
  user_achievements { int user_id PK, FK
    int achievement_id PK, FK
    datetime unlocked_at }
  leagues { int id PK
    string name UK
    int tier UK }
  league_memberships { int id PK
    int user_id FK
    int league_id FK
    date week_start
    int weekly_xp }
```

Uniqueness constraints: `units(course_id, position)`, `skills(unit_id, position)`, `lessons(skill_id, level, position)`, `exercises(lesson_id, position)`, `user_skill_progress(user_id, skill_id)`, `league_memberships(user_id, week_start)`. Foreign keys cascade on delete, and SQLite foreign keys are switched on explicitly. Content is a four-level hierarchy (course → unit → skill → lesson → exercise). Each skill has 3 normal lessons (the crowns) plus 1 legendary challenge.

## API overview

All routes are under `/api`. Errors return `{ "detail": "...", "code": "..." }`.

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Liveness and DB check |
| GET | `/me` | Profile, stats (XP, gems, streak, hearts, daily goal) and this week's activity |
| PATCH | `/me/settings` | Daily goal (10/20/30/50), dark mode, sound |
| GET | `/course/path` | Units and skills with state, crowns and the next lesson id |
| POST | `/lessons/{id}/start` | Start an attempt and receive answer-free exercises |
| POST | `/attempts/{id}/answer` | Check one answer; may cost a heart; returns the correct solution |
| POST | `/attempts/{id}/complete` | Award XP, streak and gems; update progress and achievements |
| POST | `/attempts/{id}/fail` | Quit or out of hearts (idempotent) |
| POST | `/attempts/{id}/explain` | AI explanation of a wrong answer |
| POST | `/hearts/refill` | Spend gems to refill hearts |
| GET | `/leaderboard` | Weekly league standings and promotion state |
| GET | `/achievements` | All achievements with progress |
| GET/POST | `/dev/*` | Clock, time travel, add XP, reset data (only when `ENABLE_DEV_ENDPOINTS=true`) |

### Game rules

| Rule | Value |
|---|---|
| Hearts | 5 max, −1 per wrong answer, +1 every 4 h, full refill 350 gems |
| Lesson XP | 10 (+5 for a perfect lesson); legendary 20 (+5) |
| Legendary | 240 s time limit; a single mistake ends it |
| Gems | +5 per completed lesson |
| Streak | +1 on the first lesson of a new day; breaks after a missed day |
| Leagues | 10 tiers, cohorts of 15, top 5 promoted each week |

## Testing

`pytest` in `backend` covers hearts regeneration, streak rules, XP, answer checking, the full lesson loop (also over HTTP), the legendary timer, leaderboard rollover and promotion, achievements, seed integrity, and the AI-explain guards (OpenAI is mocked). To demo time-based features, use **Settings → Developer tools** (+1 day, +4 hours, +1 week, +100 XP).

## Assumptions and limitations

- **Authentication is simplified**, as the brief allows. Requests act as a seeded default learner, and an `X-User-Id` header can select another user.
- **One seeded language** (Spanish for English speakers), 3 units / 15 skills / 60 lessons. All progress is stored per user in SQLite.
- **Leagues are simulated.** Rival XP is seeded and deterministic, and cohorts are rebuilt each week for the one real learner. There is no real matchmaking.
- **Hosting:** on the free tier the API sleeps when idle, and the SQLite file is ephemeral, so progress resets when the server restarts and demo data is reseeded automatically.
- **In-process state:** the dev clock and the AI explanation cache and quota live in memory, so the API runs as a single worker.
- **Audio:** text-to-speech uses the browser's `speechSynthesis`, so voice quality depends on the device.
- **Dev endpoints** are left on in the demo so reviewers can test streaks and leagues. `/dev/reset` wipes data for everyone.

## Design and assets

The UI replicates Duolingo's interaction patterns and design tokens (palette, 3D buttons, feedback bar, path layout). All artwork (mascot, icons, badges, avatars) is original. Sound effects come from royalty-free libraries (see `frontend/public/sounds/CREDITS.txt`). The font is Nunito, the closest open alternative to Duolingo's proprietary typeface.

## AI usage

Built with AI assistance (Claude, plus Gemini and ChatGPT for illustration drafts). All code was reviewed and is explainable, and the architecture notes above document the decisions.

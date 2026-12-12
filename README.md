# Duolingo Clone

Next.js (TypeScript, Tailwind) + FastAPI + SQLite.  *Phase 0 (skeleton) + Phase 1 (schema, seed data) done.*

## Run locally

**Backend**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head          # creates duolingo.db
python -m app.seed            # optional: also runs automatically on startup (AUTO_SEED=true)
# python -m app.seed --reset  # wipe + reseed
uvicorn app.main:app --reload # http://localhost:8000/docs
pytest
```

**Frontend**
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev                   # http://localhost:3000
```

## Layout
- `backend/app/models` SQLAlchemy models (content, user, gamification)
- `backend/app/core` config + injectable `Clock` (for testing streaks/hearts)
- `backend/app/api/deps.py` DB session + default-learner resolution
- `frontend/tailwind.config.ts` Duolingo design tokens (palette, dark-mode surfaces, animations)
- `frontend/src/components/ui/Button3D.tsx` the signature 3D button

## Seed data (Phase 1)
- `app/seed/content_data.py` compact Spanish vocab: 3 units, 15 skills (6 words + 4 phrases each)
- `app/seed/exercise_factory.py` deterministic generator -> 10-12 varied exercises per lesson
- Per skill: lessons at levels 1-3 (crowns) + level 4 = `legendary` challenge -> 60 lessons, 660 exercises
- Demo learner `learner` (id 1): 3-day streak, skill 1 complete, skill 2 started, 3 achievements
- 14 seeded rivals in the Bronze league for the leaderboard
- Every payload is validated at seed time by `app/schemas/exercise_payloads.py`

## Exercise payload contract (`exercises.payload` JSON)
| type | stored fields (never sent to client: answer / answers) |
|---|---|
| multiple_choice | prompt, emoji?, options[], **answer** |
| translate_word_bank | prompt, source, direction, word_bank[], **answers[]** |
| match_pairs | prompt, pairs[{left,right}] (client gets two shuffled columns) |
| fill_blank | sentence (one `___`), translation, options[], **answer** |
| type_answer | prompt, source, direction, placeholder, **answers[]** |
| listen_tap | prompt, word_bank[], **answers[]** (+ `exercises.audio_text` played via TTS) |

Each Pydantic model exposes `.public()`, the answer-free view used by the lesson API.

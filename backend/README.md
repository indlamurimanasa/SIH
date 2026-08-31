# PALASH MTB-MLE — Backend

## Run locally
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Docs at http://localhost:8000/docs

## Endpoints
- `POST /translate/text` — Hindi text -> tribal language text + audio
- `POST /translate/voice-turn` — one turn of voice-to-voice dialogue (STT done client-side)
- `POST /worksheet/generate` — bilingual worksheet + flashcards for a topic
- `POST /sync/package` — builds the offline content bundle a tablet downloads once

## Why this architecture
Ho, Mundari, and Santhali have almost no public NLP resources. We use a
**curated phrase bank** (linguist-verified, ships with the app) as the primary
translation source for in-curriculum content, with a clearly-flagged
best-effort glossary fallback for anything outside it — see
`app/services/translation_engine.py` for the reasoning and the production
wiring for Bhashini/IndicTrans2 where those do apply (Santhali has partial
coverage; Ho/Mundari currently do not).

## Scaling & DB safety
This server is a **sync/content-generation service**, not a live dependency
for every classroom interaction. Tablets pull a versioned content package
once, then run fully offline (see `content_sync.py`). That means:
- No live DB query per student action — the DB only serves package builds
  and curriculum updates, which are infrequent and cacheable.
- Horizontal scaling is trivial (stateless FastAPI workers) since the heavy
  lifting (translation, TTS) can be pre-computed and cached per phrase.

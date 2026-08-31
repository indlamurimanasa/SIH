# PALASH — AI-Assisted MTB-MLE Translation & Curriculum Suite

Prototype for: *AI-Powered Vernacular Pedagogy and Real-Time Translation Tool
for Mother Tongue-Based Primary Education* (Jharkhand PALASH programme —
Ho, Mundari, Santhali).

## What's here
```
backend/   FastAPI service: translation, TTS asset lookup, worksheet
           generation, offline-package sync
frontend/  Offline-first React PWA for the classroom tablet: lesson
           translation, real-time voice-to-voice, worksheet/flashcard
           generation, and the sync manager
```

## Run it
```bash
# Terminal 1
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Terminal 2
cd frontend
npm install
npm run dev
```
Open the printed local URL on a laptop for dev, or on a tablet's Chrome
browser (same wifi network, use the machine's IP) to test the real
offline/tablet flow.

## How this maps to the 4 required capabilities
1. **Hindi -> tribal language translation** — `LessonTranslator` component
   + `/translate/text`. Backed by a linguist-curated phrase bank (ships
   with the app) with a clearly-labelled best-effort glossary fallback.
2. **Real-time voice-to-voice, <3s latency** — `VoiceTranslator` uses the
   browser's built-in `SpeechRecognition` (Hindi) → backend `/translate/
   voice-turn` → pre-recorded/cached audio playback. Latency is measured
   and displayed live in the UI, not just claimed.
3. **Auto-generated bilingual worksheets & flashcards** — `WorksheetGenerator`
   + `/worksheet/generate`, template-driven and NIPUN Bharat outcome-tagged
   so a curriculum officer can review templates before rollout.
4. **Offline operation on low-end tablets** — `SyncManager` pulls a
   versioned content package once via `/sync/package` and stores it in
   IndexedDB (`src/offline/db.js`). After that, translations are served
   from the local cache first, network second, emergency glossary last —
   the app degrades gracefully rather than breaking with no signal.

## Honest limitations (say these to the jury before they ask)
- Ho and Mundari have no public neural MT/TTS models — accuracy today
  depends entirely on the size of the curated phrase bank, which needs
  ongoing input from native-speaking resource teachers already engaged
  under PALASH. This is a data-partnership problem as much as an
  engineering one.
- The voice-to-voice demo path here does the STT in-browser (works only
  online, since Web Speech API needs Google's servers). A fully offline
  voice pipeline would need an on-device STT model (e.g. a small Whisper
  variant) — flagged as the next engineering milestone, not yet in this
  prototype.
- The <3s latency figure is real for the network/local-cache path shown
  in the demo; a native on-device build would be needed to guarantee this
  when there is truly zero connectivity for the STT step too.

## Scalability & "the database won't hang"
The backend never sits in the live classroom loop after the first sync —
see `backend/README.md`. Tablets read/write locally; the server only
serves infrequent package builds and curriculum updates, so load stays
flat as the number of schools grows, not linear with classroom usage.

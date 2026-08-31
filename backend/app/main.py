"""
PALASH MTB-MLE Translation & Curriculum Suite - Backend
=========================================================
FastAPI backend providing:
  1. Hindi -> Tribal language (Ho / Mundari / Santhali) text translation
  2. Voice-to-voice translation pipeline (STT -> MT -> TTS), target <3s latency
  3. Auto-generated bilingual worksheets aligned to NIPUN Bharat outcomes
  4. Content sync packaging for offline-first Android tablet clients

This backend is the "sync server" — tablets pull a content package once
(when online) and then work fully offline. Voice-to-voice, when a network
is available, can optionally be run live through this server; otherwise
the on-device pipeline (see frontend/src/offline) takes over.
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import time

from app.services.translation_engine import TranslationEngine
from app.services.tts_engine import TTSEngine
from app.services.worksheet_generator import WorksheetGenerator
from app.services.content_sync import ContentSyncService

app = FastAPI(
    title="PALASH MTB-MLE Translation Suite",
    description="AI-assisted translation & curriculum generation for Ho, Mundari, Santhali",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_methods=["*"],
    allow_headers=["*"],
)

translation_engine = TranslationEngine()
tts_engine = TTSEngine()
worksheet_generator = WorksheetGenerator(translation_engine)
sync_service = ContentSyncService(translation_engine, tts_engine)

SUPPORTED_LANGUAGES = ["ho", "mundari", "santhali"]


# ---------- Schemas ----------

class TranslateTextRequest(BaseModel):
    text: str
    target_language: str  # "ho" | "mundari" | "santhali"
    content_type: Optional[str] = "lesson_script"  # lesson_script | activity_instruction | assessment_prompt


class TranslateTextResponse(BaseModel):
    source_text: str
    translated_text: str
    target_language: str
    audio_url: Optional[str] = None
    latency_ms: int


class VoiceTurnRequest(BaseModel):
    # In a real deployment this carries base64 audio; for the prototype we
    # accept already-transcribed text to keep the demo dependency-free.
    hindi_utterance: str
    target_language: str


class VoiceTurnResponse(BaseModel):
    hindi_text: str
    translated_text: str
    target_language: str
    audio_url: str
    latency_ms: int


class WorksheetRequest(BaseModel):
    topic: str
    grade: int  # 1-3, FLN band
    target_language: str
    learning_outcome: str  # NIPUN Bharat outcome code, e.g. "FLN-L1-C4"


class SyncRequest(BaseModel):
    grade: int
    target_language: str
    lesson_ids: List[str]


# ---------- Endpoints ----------

@app.get("/health")
def health():
    return {"status": "ok", "supported_languages": SUPPORTED_LANGUAGES}


@app.post("/translate/text", response_model=TranslateTextResponse)
def translate_text(req: TranslateTextRequest):
    if req.target_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(400, f"Unsupported language. Use one of {SUPPORTED_LANGUAGES}")

    start = time.time()
    translated = translation_engine.translate(
        text=req.text,
        target_lang=req.target_language,
        content_type=req.content_type,
    )
    audio_url = tts_engine.synthesize(translated, req.target_language)
    latency_ms = int((time.time() - start) * 1000)

    return TranslateTextResponse(
        source_text=req.text,
        translated_text=translated,
        target_language=req.target_language,
        audio_url=audio_url,
        latency_ms=latency_ms,
    )


@app.post("/translate/voice-turn", response_model=VoiceTurnResponse)
def voice_turn(req: VoiceTurnRequest):
    """
    One turn of the real-time voice-to-voice loop.
    Server-side path: text (already STT'd) -> MT -> TTS.
    Target budget: <3000ms end-to-end, tracked via latency_ms.
    The frontend also carries an on-device fallback path for true offline use.
    """
    if req.target_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(400, f"Unsupported language. Use one of {SUPPORTED_LANGUAGES}")

    start = time.time()
    translated = translation_engine.translate(
        text=req.hindi_utterance,
        target_lang=req.target_language,
        content_type="dialogue",
    )
    audio_url = tts_engine.synthesize(translated, req.target_language)
    latency_ms = int((time.time() - start) * 1000)

    return VoiceTurnResponse(
        hindi_text=req.hindi_utterance,
        translated_text=translated,
        target_language=req.target_language,
        audio_url=audio_url,
        latency_ms=latency_ms,
    )


@app.post("/worksheet/generate")
def generate_worksheet(req: WorksheetRequest):
    if req.target_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(400, f"Unsupported language. Use one of {SUPPORTED_LANGUAGES}")
    return worksheet_generator.generate(
        topic=req.topic,
        grade=req.grade,
        target_language=req.target_language,
        learning_outcome=req.learning_outcome,
    )


@app.post("/sync/package")
def sync_package(req: SyncRequest):
    """
    Builds a self-contained offline content package (lessons, worksheets,
    flashcards, pre-rendered audio) for a given grade + language.
    The Android app downloads this ONCE while it has connectivity, stores
    it in IndexedDB/local storage, and never needs the network again.
    """
    if req.target_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(400, f"Unsupported language. Use one of {SUPPORTED_LANGUAGES}")
    return sync_service.build_package(
        grade=req.grade,
        target_language=req.target_language,
        lesson_ids=req.lesson_ids,
    )

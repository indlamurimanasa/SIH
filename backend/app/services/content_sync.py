"""
Builds the offline content package that Android tablets download ONCE
(while online, e.g. at a block resource centre with wifi) and then use
indefinitely without any network connection.

This is the answer to "how does this work with no internet" and "how
does the database not get hammered": the tablet is not a thin client
making live API calls during class. It is a local-first app that syncs
a bounded, versioned content bundle and then reads/writes only to its
own on-device store (IndexedDB in the PWA prototype; SQLite in a native
build) for the rest of the school term.
"""
from typing import List


# Toy seed curriculum — in production this is pulled from the NCERT/
# Jharkhand SCERT FLN curriculum database.
SEED_LESSONS = {
    "L1": {"topic": "गिनती (Counting 1-10)", "hindi_script": "आज हम गिनती सीखेंगे"},
    "L2": {"topic": "वर्णमाला (Alphabet)", "hindi_script": "अपनी किताब खोलो"},
    "L3": {"topic": "चित्र पहचान (Picture ID)", "hindi_script": "यह चित्र किसका है"},
}


class ContentSyncService:
    def __init__(self, translation_engine, tts_engine):
        self.translation_engine = translation_engine
        self.tts_engine = tts_engine

    def build_package(self, grade: int, target_language: str, lesson_ids: List[str]) -> dict:
        lessons = []
        for lid in lesson_ids:
            seed = SEED_LESSONS.get(lid)
            if not seed:
                continue
            translated_script = self.translation_engine.translate(
                seed["hindi_script"], target_language, content_type="lesson_script"
            )
            audio_url = self.tts_engine.synthesize(translated_script, target_language)
            lessons.append({
                "lesson_id": lid,
                "topic": seed["topic"],
                "hindi_script": seed["hindi_script"],
                "translated_script": translated_script,
                "audio_asset": audio_url,
            })

        return {
            "package_version": "2026-08-29T00:00:00Z",
            "grade": grade,
            "target_language": target_language,
            "lessons": lessons,
            "sync_note": (
                "Store this package in on-device storage (IndexedDB/SQLite). "
                "Do not re-fetch until a newer package_version is published."
            ),
        }

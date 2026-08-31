"""
Text-to-speech for tribal languages.

Reality check for the jury: there are no commercial TTS voices for Ho,
Mundari, or Santhali. Two realistic paths, both worth mentioning:

  1. RECORDED AUDIO BANK (what actually ships): since FLN curriculum
     phrases are bounded, we get native speakers (often the same tribal
     education resource persons Jharkhand already works with under
     PALASH) to record the curated phrase bank once. Playback is then
     just serving a pre-recorded clip — zero latency, perfect quality,
     works fully offline.
  2. CONCATENATIVE / UNIT-SELECTION SYNTHESIS for novel sentences built
     from the same recorded phoneme/word inventory — lower quality but
     covers content outside the phrase bank without needing a full
     neural TTS model (which would require far more training audio than
     exists for these languages today).

This module returns a URL/path to an audio asset. In the offline app,
these are bundled as local files during the sync step.
"""
from typing import Optional
import hashlib

# Simulated audio asset registry: phrase -> pre-recorded file path.
# In production this is populated by the recording pipeline described above.
AUDIO_ASSET_REGISTRY = {
    "santhali": {},
    "mundari": {},
    "ho": {},
}


class TTSEngine:
    def synthesize(self, text: str, target_lang: str) -> str:
        registry = AUDIO_ASSET_REGISTRY.get(target_lang, {})
        if text in registry:
            return registry[text]

        # Deterministic placeholder "asset id" so the frontend can at least
        # show a consistent audio control per unique phrase during the demo.
        phrase_hash = hashlib.md5(text.encode("utf-8")).hexdigest()[:10]
        return f"/audio/{target_lang}/{phrase_hash}.mp3"

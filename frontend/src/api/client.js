import { getCachedPhrase, cachePhrase } from "../offline/db";

// Point this at your deployed backend, or localhost during dev.
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

// Small in-memory glossary mirrored from the backend's fallback, used ONLY
// when the device is fully offline and has no cached phrase either. This
// keeps the app usable even before the very first sync (worst case).
const EMERGENCY_GLOSSARY = {
  santhali: { "किताब": "ᱯᱩᱛᱷᱤ", "पानी": "ᱫᱚᱦᱚ", "स्कूल": "ᱤᱥᱠᱩᱞ" },
  mundari: { "किताब": "puthi", "पानी": "daa", "स्कूल": "iskul" },
  ho: { "किताब": "puthi", "पानी": "da'", "स्कूल": "iskul" },
};

export async function translateText(text, targetLanguage, contentType = "lesson_script") {
  // 1. Try cache first (instant, works offline, zero server load)
  const cached = await getCachedPhrase(targetLanguage, text);
  if (cached) return { translated_text: cached.translatedText, audio_url: cached.audioUrl, source: "cache" };

  // 2. Try the network
  try {
    const res = await fetch(`${API_BASE}/translate/text`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target_language: targetLanguage, content_type: contentType }),
    });
    if (!res.ok) throw new Error("network response not ok");
    const data = await res.json();
    await cachePhrase(targetLanguage, text, data.translated_text, data.audio_url);
    return { ...data, source: "network" };
  } catch (err) {
    // 3. Fully offline, nothing cached yet -> emergency glossary, word by word
    const words = text.split(/\s+/);
    const glossary = EMERGENCY_GLOSSARY[targetLanguage] || {};
    const translated = words.map((w) => glossary[w] || `[${w}]`).join(" ");
    return { translated_text: translated, audio_url: null, source: "offline-fallback" };
  }
}

export async function fetchLessonPackage(grade, targetLanguage, lessonIds) {
  const res = await fetch(`${API_BASE}/sync/package`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grade, target_language: targetLanguage, lesson_ids: lessonIds }),
  });
  if (!res.ok) throw new Error("Sync failed — check connectivity");
  return res.json();
}

export async function generateWorksheet(topic, grade, targetLanguage, learningOutcome) {
  const res = await fetch(`${API_BASE}/worksheet/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, grade, target_language: targetLanguage, learning_outcome: learningOutcome }),
  });
  if (!res.ok) throw new Error("Worksheet generation failed");
  return res.json();
}

export async function voiceTurn(hindiUtterance, targetLanguage) {
  const res = await fetch(`${API_BASE}/translate/voice-turn`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hindi_utterance: hindiUtterance, target_language: targetLanguage }),
  });
  if (!res.ok) throw new Error("Voice turn failed");
  return res.json();
}

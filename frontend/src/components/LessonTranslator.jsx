import { useState } from "react";
import { translateText } from "../api/client";

const LANGUAGES = [
  { code: "santhali", label: "Santhali (Ol Chiki)" },
  { code: "mundari", label: "Mundari" },
  { code: "ho", label: "Ho" },
];

export default function LessonTranslator() {
  const [text, setText] = useState("आज हम गिनती सीखेंगे");
  const [lang, setLang] = useState("santhali");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function getSpeechLanguageCode(targetLanguage) {
    const languageMap = {
      santhali: "sat-IN",
      mundari: "mni-IN",
      ho: "hoc-IN",
    };

    const preferred = languageMap[targetLanguage] || "hi-IN";
    const voices = window.speechSynthesis?.getVoices?.() || [];
    const matchingVoice = voices.find((voice) =>
      voice.lang && voice.lang.toLowerCase().startsWith(preferred.toLowerCase().replace(/-in$/, ""))
    );

    return matchingVoice?.lang || preferred;
  }

  function playText(textToSpeak, fallbackText = "", targetLanguage = lang) {
    const synth = window.speechSynthesis;
    if (!synth) return;

    const candidateText = (textToSpeak && textToSpeak.trim()) || (fallbackText && fallbackText.trim()) || "";
    const safeText = candidateText.replace(/[\u{1F300}-\u{1FAFF}]/gu, "").trim();
    if (!safeText) return;

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(safeText);
    utterance.lang = getSpeechLanguageCode(targetLanguage);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    synth.speak(utterance);
  }

  async function handleTranslate() {
    setLoading(true);
    const res = await translateText(text, lang, "lesson_script");
    setResult(res);
    setLoading(false);
  }

  return (
    <div className="card">
      <h2>Lesson / Activity Translator</h2>
      <p className="hint">Paste a line from the Hindi FLN lesson script or activity instructions.</p>
      <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="row action-row">
        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>
        <button onClick={handleTranslate} disabled={loading}>
          {loading ? "Translating..." : "Translate"}
        </button>
        {result && (
          <button className="secondary-btn" onClick={() => playText(result.translated_text, result.source_text || result.translated_text, lang)}>
            🔊 Hear it
          </button>
        )}
      </div>

      {result && (
        <div className="result audio-result">
          <div className="translated-text">{result.translated_text}</div>
          <div className="meta">
            source: {result.source} {result.audio_url ? "· audio ready" : ""}
          </div>
          <div className="audio-panel">
            <span className="audio-tag">Audio</span>
            {result.audio_url ? (
              <audio controls src={result.audio_url} />
            ) : (
              <div className="audio-fallback">Browser speech fallback enabled</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

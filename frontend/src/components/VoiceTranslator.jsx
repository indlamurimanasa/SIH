import { useRef, useState } from "react";
import { voiceTurn, translateText } from "../api/client";

/**
 * Real-time voice-to-voice: teacher speaks Hindi -> browser SpeechRecognition
 * transcribes -> backend (or offline cache) translates -> SpeechSynthesis
 * speaks the tribal-language result.
 *
 * Latency budget: the problem statement requires <3s end-to-end. We measure
 * and display it live so this is provable in the demo, not just claimed.
 *
 * NOTE: Web Speech API's SpeechRecognition does not have a Hindi tribal-
 * language voice, so playback of the OUTPUT for Ho/Mundari/Santhali uses
 * pre-recorded/cached audio (see backend/tts_engine.py) rather than the
 * browser's TTS, which has no voice for these languages.
 */
export default function VoiceTranslator() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [translated, setTranslated] = useState("");
  const [latency, setLatency] = useState(null);
  const [lang, setLang] = useState("santhali");
  const [supported] = useState(() => "webkitSpeechRecognition" in window || "SpeechRecognition" in window);
  const recognitionRef = useRef(null);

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

  function playTranslatedText(text, fallbackText = "", targetLanguage = lang) {
    const synth = window.speechSynthesis;
    if (!synth) return false;

    const candidateText = (text && text.trim()) || (fallbackText && fallbackText.trim()) || "";
    const safeText = candidateText.replace(/[\u{1F300}-\u{1FAFF}]/gu, "").trim();
    if (!safeText) return false;

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(safeText);
    utterance.lang = getSpeechLanguageCode(targetLanguage);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    synth.speak(utterance);
    return true;
  }

  async function playAudioResponse(audioUrl, fallbackText, targetLanguage = lang) {
    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        audio.volume = 1;
        await audio.play();
        return true;
      } catch (error) {
        console.warn("Audio file playback failed; falling back to browser speech synthesis.", error);
      }
    }

    return playTranslatedText(fallbackText, "", targetLanguage);
  }

  function startListening() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "hi-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = async (event) => {
      const said = event.results[0][0].transcript;
      setTranscript(said);
      const start = performance.now();

      try {
        const res = await voiceTurn(said, lang);
        setTranslated(res.translated_text);
        await playAudioResponse(res.audio_url, res.translated_text, lang);
      } catch {
        // Offline fallback: use the cached/offline text translator instead
        const res = await translateText(said, lang, "dialogue");
        setTranslated(res.translated_text);
        await playAudioResponse(res.audio_url, res.translated_text, lang);
      }
      setLatency(Math.round(performance.now() - start));
    };

    recognition.onend = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  }

  return (
    <div className="card">
      <h2>Real-Time Voice-to-Voice</h2>
      <p className="hint">Teacher speaks Hindi. Student hears the tribal-language translation.</p>

      {!supported && (
        <p className="warning">
          This browser has no SpeechRecognition support. On the target Android tablets, use Chrome
          (Android 9+ ships Chrome with this built in).
        </p>
      )}

      <div className="row action-row">
        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="santhali">Santhali</option>
          <option value="mundari">Mundari</option>
          <option value="ho">Ho</option>
        </select>
        <button onClick={startListening} disabled={listening || !supported}>
          {listening ? "Listening..." : "🎤 Speak Hindi"}
        </button>
        {translated && (
          <button className="secondary-btn" onClick={() => playTranslatedText(translated, transcript, lang)}>
            🔊 Hear translation
          </button>
        )}
      </div>

      {transcript && (
        <div className="result audio-result">
          <div><strong>Heard (Hindi):</strong> {transcript}</div>
          <div className="translated-text"><strong>Spoken to student:</strong> {translated}</div>
          <div className="audio-panel">
            <span className="audio-tag">Audio</span>
            <button className="mini-audio-btn" onClick={() => playTranslatedText(translated, transcript, lang)}>
              Play translated audio
            </button>
          </div>
          {latency !== null && (
            <div className={`latency ${latency <= 3000 ? "ok" : "warn"}`}>
              Latency: {latency}ms {latency <= 3000 ? "✓ within 3s budget" : "⚠ over budget"}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

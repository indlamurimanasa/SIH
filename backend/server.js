const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const SUPPORTED_LANGUAGES = ["ho", "mundari", "santhali"];

const PHRASE_BANK = {
  santhali: {
    "आज हम गिनती सीखेंगे": "ᱛᱮᱦᱮᱸ ᱟᱞᱮ ᱞᱮᱠᱷᱟ ᱥᱮᱠᱷᱟᱣ ᱠᱟᱱᱟᱭ",
    "अपनी किताब खोलो": "ᱟᱢᱟᱜ ᱯᱩᱛᱷᱤ ᱡᱷᱤᱡᱽᱚᱜ",
    "यह चित्र किसका है": "ᱱᱚᱶᱟ ᱪᱤᱛᱟᱨ ᱚᱠᱟᱭ ᱨᱮᱱᱟᱜ",
    "बहुत अच्छे, शाबाश": "ᱡᱚᱛᱚ ᱵᱮᱥ, ᱥᱟᱵᱟᱥ",
    "किताब": "ᱯᱩᱛᱷᱤ",
    "पानी": "ᱫᱚᱦᱚ",
    "स्कूल": "ᱤᱥᱠᱩᱞ",
    "बच्चे": "ᱦᱚᱲᱠᱚ",
  },
  mundari: {
    "आज हम गिनती सीखेंगे": "tisi'ge abu lekha sikhaḡ'a",
    "अपनी किताब खोलो": "am reyaḡ puthi khoula",
    "यह चित्र किसका है": "nia chitra okoyaḡ tanaa",
    "बहुत अच्छे, शाबाश": "bugi'n, shabash",
    "किताब": "puthi",
    "पानी": "daa",
    "स्कूल": "iskul",
    "बच्चे": "hopon-ko",
  },
  ho: {
    "आज हम गिनती सीखेंगे": "tisiŋ abu lekha sikhaɡ'a",
    "अपनी किताब खोलो": "am reaḡ puthi khola",
    "यह चित्र किसका है": "nea chitra okoyaḡ tana",
    "बहुत अच्छे, शाबाश": "buɡin, shabash",
    "किताब": "puthi",
    "पानी": "da'",
    "स्कूल": "iskul",
    "बच्चे": "hopon-ko",
  },
};

const SEED_LESSONS = {
  L1: { topic: "गिनती (Counting 1-10)", hindi_script: "आज हम गिनती सीखेंगे" },
  L2: { topic: "वर्णमाला (Alphabet)", hindi_script: "अपनी किताब खोलो" },
  L3: { topic: "चित्र पहचान (Picture ID)", hindi_script: "यह चित्र किसका है" },
};

function validateLanguage(language) {
  if (!SUPPORTED_LANGUAGES.includes(language)) {
    return false;
  }
  return true;
}

function translateTextFallback(text, targetLanguage) {
  const bank = PHRASE_BANK[targetLanguage] || {};
  if (!text || !text.trim()) return "";

  if (bank[text.trim()]) {
    return bank[text.trim()];
  }

  const words = text.split(/\s+/);
  const translated = words
    .map((word) => {
      const cleanWord = word.replace(/[।,?!]/g, "");
      return bank[cleanWord] || `[${word}]`;
    })
    .join(" ");

  return `${translated} ⚠ best-effort`;
}

function buildWorksheet(topic, grade, targetLanguage, learningOutcome) {
  const items = [
    {
      hindi_prompt: `गिनती लिखें: ${topic}`,
      translated_prompt: translateTextFallback(`गिनती लिखें: ${topic}`, targetLanguage),
    },
    {
      hindi_prompt: `चित्र को देखें और सही उत्तर चुनें: ${topic}`,
      translated_prompt: translateTextFallback(`चित्र को देखें और सही उत्तर चुनें: ${topic}`, targetLanguage),
    },
    {
      hindi_prompt: `कहानी में ${topic} का प्रयोग करो।`,
      translated_prompt: translateTextFallback(`कहानी में ${topic} का प्रयोग करो।`, targetLanguage),
    },
  ];

  const flashcards = [
    { hindi: "किताब", translated: translateTextFallback("किताब", targetLanguage), image_prompt: "simple_icon_किताब" },
    { hindi: "पानी", translated: translateTextFallback("पानी", targetLanguage), image_prompt: "simple_icon_पानी" },
    { hindi: "स्कूल", translated: translateTextFallback("स्कूल", targetLanguage), image_prompt: "simple_icon_स्कूल" },
    { hindi: "बच्चे", translated: translateTextFallback("बच्चे", targetLanguage), image_prompt: "simple_icon_बच्चे" },
  ];

  return {
    topic,
    grade,
    target_language: targetLanguage,
    learning_outcome: learningOutcome,
    worksheet_items: items,
    flashcards,
  };
}

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    supported_languages: SUPPORTED_LANGUAGES,
    runtime: "node-express",
  });
});

app.post("/translate/text", (req, res) => {
  const { text, target_language, content_type } = req.body || {};

  if (!text || !target_language || !validateLanguage(target_language)) {
    return res.status(400).json({ error: "Invalid text or target language" });
  }

  const start = Date.now();
  const translated = translateTextFallback(text, target_language);
  const latency_ms = Date.now() - start;

  return res.json({
    source_text: text,
    translated_text: translated,
    target_language,
    audio_url: `/audio/${target_language}/${Date.now()}.mp3`,
    latency_ms,
    source: "api",
    content_type: content_type || "lesson_script",
  });
});

app.post("/translate/voice-turn", (req, res) => {
  const { hindi_utterance, target_language } = req.body || {};

  if (!hindi_utterance || !target_language || !validateLanguage(target_language)) {
    return res.status(400).json({ error: "Invalid Hindi utterance or target language" });
  }

  const start = Date.now();
  const translated = translateTextFallback(hindi_utterance, target_language);
  const latency_ms = Date.now() - start;

  return res.json({
    hindi_text: hindi_utterance,
    translated_text: translated,
    target_language,
    audio_url: `/audio/${target_language}/${Date.now()}.mp3`,
    latency_ms,
  });
});

app.post("/worksheet/generate", (req, res) => {
  const { topic, grade, target_language, learning_outcome } = req.body || {};

  if (!topic || !target_language || !validateLanguage(target_language)) {
    return res.status(400).json({ error: "Invalid topic or target language" });
  }

  return res.json(buildWorksheet(topic, Number(grade) || 1, target_language, learning_outcome || "FLN-L1-C4"));
});

app.post("/sync/package", (req, res) => {
  const { grade, target_language, lesson_ids } = req.body || {};

  if (!target_language || !validateLanguage(target_language)) {
    return res.status(400).json({ error: "Invalid target language" });
  }

  const selectedIds = Array.isArray(lesson_ids) && lesson_ids.length ? lesson_ids : ["L1", "L2", "L3"];

  const lessons = selectedIds
    .map((id) => {
      const seed = SEED_LESSONS[id];
      if (!seed) return null;
      const translatedScript = translateTextFallback(seed.hindi_script, target_language);
      return {
        lesson_id: id,
        topic: seed.topic,
        hindi_script: seed.hindi_script,
        translated_script: translatedScript,
        audio_asset: `/audio/${target_language}/${id}.mp3`,
      };
    })
    .filter(Boolean);

  return res.json({
    package_version: "2026-08-29T00:00:00Z",
    grade: Number(grade) || 1,
    target_language,
    lessons,
    sync_note: "Store this package in on-device storage. Fetch only when a new package version is published.",
  });
});

app.listen(PORT, () => {
  console.log(`PALASH backend running on http://localhost:${PORT}`);
});

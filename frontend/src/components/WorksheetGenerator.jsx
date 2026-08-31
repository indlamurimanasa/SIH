import { useState } from "react";
import { generateWorksheet } from "../api/client";
import { saveWorksheet } from "../offline/db";

export default function WorksheetGenerator() {
  const [topic, setTopic] = useState("गिनती");
  const [grade, setGrade] = useState(1);
  const [lang, setLang] = useState("santhali");
  const [worksheet, setWorksheet] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      const ws = await generateWorksheet(topic, Number(grade), lang, "FLN-L1-C4");
      setWorksheet(ws);
      await saveWorksheet(ws); // store locally so it's usable offline afterwards
    } catch (e) {
      alert("Could not reach server — connect once to generate new worksheets, then they work offline.");
    }
    setLoading(false);
  }

  return (
    <div className="card">
      <h2>Bilingual Worksheet & Flashcard Generator</h2>
      <div className="row">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic (Hindi)" />
        <select value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value={1}>Grade 1</option>
          <option value={2}>Grade 2</option>
          <option value={3}>Grade 3</option>
        </select>
        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="santhali">Santhali</option>
          <option value="mundari">Mundari</option>
          <option value="ho">Ho</option>
        </select>
        <button onClick={handleGenerate} disabled={loading}>
          {loading ? "Generating..." : "Generate Worksheet"}
        </button>
      </div>

      {worksheet && (
        <div className="result">
          <h3>Worksheet — {worksheet.topic} (Grade {worksheet.grade})</h3>
          <ol>
            {worksheet.worksheet_items.map((item, i) => (
              <li key={i}>
                <div>{item.hindi_prompt}</div>
                <div className="translated-text">{item.translated_prompt}</div>
              </li>
            ))}
          </ol>

          <h4>Flashcards</h4>
          <div className="flashcard-grid">
            {worksheet.flashcards.map((fc, i) => (
              <div key={i} className="flashcard">
                <div>{fc.hindi}</div>
                <div className="translated-text">{fc.translated}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { fetchLessonPackage } from "../api/client";
import { saveLessonPackage, getLessonPackage } from "../offline/db";

export default function SyncManager() {
  const [lang, setLang] = useState("santhali");
  const [grade, setGrade] = useState(1);
  const [status, setStatus] = useState("idle");
  const [online, setOnline] = useState(navigator.onLine);
  const [localPkg, setLocalPkg] = useState(null);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    getLessonPackage(grade, lang).then(setLocalPkg);
  }, [grade, lang]);

  async function handleSync() {
    setStatus("syncing");
    try {
      const pkg = await fetchLessonPackage(grade, lang, ["L1", "L2", "L3"]);
      await saveLessonPackage(grade, lang, pkg);
      setLocalPkg(pkg);
      setStatus("done");
    } catch {
      setStatus("failed — no connectivity, will use last synced package");
    }
  }

  return (
    <div className="card">
      <h2>Offline Content Sync</h2>
      <div className={`badge ${online ? "online" : "offline"}`}>
        {online ? "● Online" : "○ Offline"}
      </div>
      <p className="hint">
        Sync once while connected (e.g. at the block resource centre). After that, the app
        works with zero network for the rest of the term.
      </p>
      <div className="row">
        <select value={grade} onChange={(e) => setGrade(Number(e.target.value))}>
          <option value={1}>Grade 1</option>
          <option value={2}>Grade 2</option>
          <option value={3}>Grade 3</option>
        </select>
        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="santhali">Santhali</option>
          <option value="mundari">Mundari</option>
          <option value="ho">Ho</option>
        </select>
        <button onClick={handleSync} disabled={!online}>Sync Now</button>
      </div>
      <div className="meta">Status: {status}</div>

      {localPkg && (
        <div className="result">
          <div className="meta">Locally stored package: {localPkg.lessons.length} lessons, version {localPkg.package_version}</div>
          <ul>
            {localPkg.lessons.map((l) => (
              <li key={l.lesson_id}>{l.topic} — <span className="translated-text">{l.translated_script}</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

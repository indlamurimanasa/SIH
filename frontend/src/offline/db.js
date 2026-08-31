import { openDB } from "idb";

// Single local database that holds everything the tablet needs once
// synced: lesson packages, worksheets, and a phrase-level translation
// cache used by the on-device fallback translator when there is no
// network at all (see offline/localTranslate.js).
const DB_NAME = "palash-offline-db";
const DB_VERSION = 1;

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("lessonPackages")) {
        db.createObjectStore("lessonPackages", { keyPath: "key" }); // key = `${grade}-${lang}`
      }
      if (!db.objectStoreNames.contains("phraseCache")) {
        db.createObjectStore("phraseCache", { keyPath: "key" }); // key = `${lang}::${hindiText}`
      }
      if (!db.objectStoreNames.contains("worksheets")) {
        db.createObjectStore("worksheets", { keyPath: "id", autoIncrement: true });
      }
    },
  });
}

export async function saveLessonPackage(grade, lang, pkg) {
  const db = await getDB();
  await db.put("lessonPackages", { key: `${grade}-${lang}`, ...pkg, savedAt: Date.now() });
}

export async function getLessonPackage(grade, lang) {
  const db = await getDB();
  return db.get("lessonPackages", `${grade}-${lang}`);
}

export async function cachePhrase(lang, hindiText, translatedText, audioUrl) {
  const db = await getDB();
  await db.put("phraseCache", { key: `${lang}::${hindiText}`, translatedText, audioUrl });
}

export async function getCachedPhrase(lang, hindiText) {
  const db = await getDB();
  return db.get("phraseCache", `${lang}::${hindiText}`);
}

export async function saveWorksheet(worksheet) {
  const db = await getDB();
  await db.add("worksheets", worksheet);
}

export async function listWorksheets() {
  const db = await getDB();
  return db.getAll("worksheets");
}

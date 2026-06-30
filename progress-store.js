/* ===========================================================
   PROGRESS STORE — IndexedDB layer for the skin-progress photo
   log. Fully local-only: photos never leave the browser, never
   get uploaded anywhere, and aren't included in any Tiny AI
   request. Chosen over localStorage because photos (even resized)
   can easily exceed localStorage's ~5-10MB per-origin quota;
   IndexedDB comfortably handles much larger blobs.
   =========================================================== */

const PROGRESS_DB_NAME = "careHelperProgressDB";
const PROGRESS_DB_VERSION = 1;
const PROGRESS_STORE_NAME = "entries";
const PROGRESS_MAX_DIMENSION = 1280; // resize photos to fit within this on the longest side, keeps storage reasonable

function progressOpenDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB is not available in this browser"));
      return;
    }
    const request = indexedDB.open(PROGRESS_DB_NAME, PROGRESS_DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(PROGRESS_STORE_NAME)) {
        const store = db.createObjectStore(PROGRESS_STORE_NAME, { keyPath: "id" });
        store.createIndex("byDate", "takenAt", { unique: false });
        store.createIndex("byProfile", "profileName", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function progressGenerateId() {
  return `entry_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/* Resize + compress an image File/Blob down to a manageable size before
   storing, so a multi-MB phone photo doesn't bloat IndexedDB unnecessarily. */
function progressResizeImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => { img.src = reader.result; };
    reader.onerror = () => reject(reader.error);
    img.onload = () => {
      let { width, height } = img;
      if (width > PROGRESS_MAX_DIMENSION || height > PROGRESS_MAX_DIMENSION) {
        if (width > height) {
          height = Math.round(height * (PROGRESS_MAX_DIMENSION / width));
          width = PROGRESS_MAX_DIMENSION;
        } else {
          width = Math.round(width * (PROGRESS_MAX_DIMENSION / height));
          height = PROGRESS_MAX_DIMENSION;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode resized image"));
      }, "image/jpeg", 0.82);
    };
    img.onerror = () => reject(new Error("Failed to load image for resizing"));
    reader.readAsDataURL(file);
  });
}

/**
 * Save a new progress entry.
 * @param {Object} opts
 * @param {Blob|File} opts.photo - the image to store (will be resized)
 * @param {string} [opts.note] - optional caption/note
 * @param {string} [opts.profileName] - current profile name, for multi-profile separation
 * @param {number} [opts.dayOfWeek] - 0-6, ties the entry to the weekly routine day
 * @returns {Promise<Object>} the saved entry (without the heavy blob, for quick UI use)
 */
async function progressSaveEntry({ photo, note, profileName, dayOfWeek }) {
  const resizedBlob = await progressResizeImage(photo);
  const db = await progressOpenDB();
  const entry = {
    id: progressGenerateId(),
    takenAt: Date.now(),
    note: (note || "").slice(0, 280),
    profileName: profileName || null,
    dayOfWeek: typeof dayOfWeek === "number" ? dayOfWeek : new Date().getDay(),
    photoBlob: resizedBlob
  };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROGRESS_STORE_NAME, "readwrite");
    tx.objectStore(PROGRESS_STORE_NAME).add(entry);
    tx.oncomplete = () => resolve({ ...entry, photoBlob: undefined, hasPhoto: true });
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * List entries, newest first, optionally filtered to one profile.
 * Returns entries WITH a photoUrl (object URL) ready for <img src>.
 * Caller should call progressRevokeUrls(entries) when done with them
 * (e.g. on page unload or before re-rendering) to avoid leaking memory.
 */
async function progressListEntries(profileName) {
  const db = await progressOpenDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROGRESS_STORE_NAME, "readonly");
    const store = tx.objectStore(PROGRESS_STORE_NAME);
    const entries = [];
    const cursorReq = store.openCursor(null, "prev");
    cursorReq.onsuccess = (event) => {
      const cursor = event.target.result;
      if (cursor) {
        const val = cursor.value;
        if (!profileName || val.profileName === profileName) {
          entries.push({
            id: val.id,
            takenAt: val.takenAt,
            note: val.note,
            profileName: val.profileName,
            dayOfWeek: val.dayOfWeek,
            photoUrl: URL.createObjectURL(val.photoBlob)
          });
        }
        cursor.continue();
      } else {
        entries.sort((a, b) => b.takenAt - a.takenAt);
        resolve(entries);
      }
    };
    cursorReq.onerror = () => reject(cursorReq.error);
  });
}

function progressRevokeUrls(entries) {
  (entries || []).forEach(e => {
    if (e.photoUrl) {
      try { URL.revokeObjectURL(e.photoUrl); } catch (err) { /* already revoked or invalid — safe to ignore */ }
    }
  });
}

async function progressDeleteEntry(id) {
  const db = await progressOpenDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROGRESS_STORE_NAME, "readwrite");
    tx.objectStore(PROGRESS_STORE_NAME).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

async function progressGetEntryCount(profileName) {
  const entries = await progressListEntries(profileName);
  const count = entries.length;
  progressRevokeUrls(entries);
  return count;
}

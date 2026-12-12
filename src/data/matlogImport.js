// One-time import from Mat Log (the old claude.ai training page) into the training log.
//
// Mat Log kept one entry per session, in three shapes:
//   bjj:      date, type gi|nogi|open|drill, techniques[], rolls, rollNotes, feel 1-5, durationMin, notes
//   cardio:   activity treadmill, date, minutes, distanceMi, incline, effort 1-5, notes
//   strength: activity ladder, date, minutes, kcal, source, startedAt, notes
//
// Every imported entry keeps its Mat Log id (matlogId), so importing the same
// file twice adds nothing the second time. Entries that look like a session you
// already logged by hand (same day, same kind) are held back unless you opt in.

const BJJ_TYPE_MAP = { gi: 'gi', nogi: 'nogi', open: 'openmat', drill: 'drills' };

// Mat Log's 1-5 feel → the journal's four feel buttons
const FEEL_MAP = { 1: 'lost', 2: 'okay', 3: 'okay', 4: 'good', 5: 'locked' };
const FEEL_EMOJI = { lost: '😵', okay: '😐', good: '💪', locked: '🔒' };

// Largest export we'll read (a few years of daily sessions is well under this)
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

// 'YYYY-MM-DD' (or a full ISO timestamp) that is a real calendar day → 'YYYY-MM-DD', else null
export function cleanDate(v) {
  if (typeof v !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(v.trim());
  if (!m) return null;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

// Non-negative finite number; numeric strings ("30") count too
const num = (v) => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : undefined;
};
const text = (v) => (typeof v === 'string' ? v.trim() : '');
const cleanId = (v) => {
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  if (typeof v === 'string' && v.trim()) return v.trim();
  return null;
};

// If an entry has no `kind`, work it out from its other fields
function kindOf(e) {
  if (e.kind) return e.kind;
  if (typeof e.type === 'string' && Object.hasOwn(BJJ_TYPE_MAP, e.type)) return 'bjj';
  if (e.activity === 'treadmill') return 'cardio';
  if (e.activity === 'ladder') return 'strength';
  return undefined;
}

// Accepts what you'd reasonably paste: an array of entries, { entries: [...] },
// or database rows shaped { id, data: {...} }.
export function readMatLogFile(raw) {
  if (typeof raw === 'string') {
    if (!raw.trim()) throw new Error('The file is empty.');
    if (raw.length > MAX_IMPORT_BYTES) throw new Error("That file is too big to be a Mat Log export (over 5 MB).");
  }
  let parsed;
  try { parsed = typeof raw === 'string' ? JSON.parse(raw.replace(/^\uFEFF/, '')) : raw; }
  catch { throw new Error("That isn't valid JSON. Paste the whole Mat Log export file."); }

  const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.entries) ? parsed.entries : null;
  if (!list) throw new Error('No entries found. The file should hold a list of Mat Log entries.');
  if (!list.length) throw new Error('The file has no entries in it.');

  return list.map(row => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) return { _bad: true };
    const data = row.data && typeof row.data === 'object' && !Array.isArray(row.data) ? row.data : row;
    return { ...data, id: row.id ?? data.id };
  });
}

// Turns one Mat Log entry into a training log entry (and, for a BJJ session with
// written notes, a journal note). Returns { skip: reason } when it can't be used.
export function mapMatLogEntry(e) {
  if (!e || e._bad) return { skip: "isn't a Mat Log entry" };
  const id = cleanId(e.id);
  if (!id) return { skip: 'no id' };
  const date = cleanDate(e.date);
  if (!date) return { skip: e.date ? `bad date "${String(e.date).slice(0, 20)}"` : 'no date' };

  const base = { date, matlogId: id, source: 'matlog' };
  const notes = text(e.notes);
  const kind = kindOf(e);

  if (kind === 'bjj') {
    const type = (typeof e.type === 'string' && Object.hasOwn(BJJ_TYPE_MAP, e.type) && BJJ_TYPE_MAP[e.type]) || 'gi';
    const techniques = Array.isArray(e.techniques) ? e.techniques.filter(t => typeof t === 'string' && t.trim()) : [];
    const rolls = num(e.rolls);
    const rollNotes = text(e.rollNotes);
    const feelScore = num(e.feel);
    const feel = (feelScore !== undefined && FEEL_MAP[Math.round(feelScore)]) || null;

    const summary = [
      techniques.join(', '),
      rolls ? `${rolls} roll${rolls === 1 ? '' : 's'}` : '',
      notes,
    ].filter(Boolean).join(' · ');

    const log = {
      ...base, type, note: summary,
      minutes: num(e.durationMin),
      techniques, rolls, rollNotes, feel, feelScore,
    };

    // Only sessions with something written get a journal note too
    let journal = null;
    if (notes || rollNotes) {
      const d = new Date(`${date}T12:00:00`);
      journal = {
        matlogId: id, source: 'matlog',
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' +
              d.toLocaleDateString('en-US', { weekday: 'long' }),
        title: techniques[0] || `${type === 'openmat' ? 'Open mat' : type === 'drills' ? 'Drilling' : type === 'nogi' ? 'No-Gi class' : 'Gi class'}`,
        moves: techniques,
        category: type === 'drills' ? 'Drills' : rolls ? 'Sparring' : 'Techniques',
        feel, feelEmoji: feel ? FEEL_EMOJI[feel] : null,
        notesCovered: notes,
        notesExtra: rollNotes,
      };
    }
    return { log, journal };
  }

  if (kind === 'cardio') {
    return {
      log: {
        ...base, type: 'treadmill', note: notes,
        activity: e.activity || 'treadmill',
        minutes: num(e.minutes), distanceMi: num(e.distanceMi),
        incline: num(e.incline), effort: num(e.effort),
      },
    };
  }

  if (kind === 'strength') {
    return {
      log: {
        ...base, type: 'workout', note: notes,
        activity: e.activity || 'strength',
        minutes: num(e.minutes), kcal: num(e.kcal),
        healthSource: e.source || undefined, startedAt: e.startedAt || undefined,
      },
    };
  }

  return { skip: kind ? `unknown kind "${String(kind).slice(0, 20)}"` : 'unknown kind' };
}

// Works out what an import would add, given what's already in the app.
//   logs / journals  → what will be added
//   duplicates       → already imported earlier (same Mat Log id)
//   repeats          → the same Mat Log id appears more than once in this file
//   lookalikes       → same day and kind as a session logged by hand in the app;
//                      held back unless includeLookalikes is set
//   skipped          → entries that couldn't be read, with the reason
export function planMatLogImport(entries, trainingLog = [], notes = [], { includeLookalikes = false } = {}) {
  const haveLog = new Set(trainingLog.map(x => x.matlogId).filter(Boolean));
  const haveNote = new Set(notes.map(x => x.matlogId).filter(Boolean));
  const handLogged = new Set(trainingLog.filter(x => !x.matlogId).map(x => `${x.date}|${x.type}`));
  const seen = new Set();

  const logs = [], journals = [], skipped = [], lookalikes = [];
  let duplicates = 0, repeats = 0;

  entries.forEach(e => {
    const r = mapMatLogEntry(e);
    if (r.skip) { skipped.push({ id: cleanId(e?.id), reason: r.skip }); return; }
    const id = r.log.matlogId;
    if (seen.has(id)) { repeats++; return; }
    seen.add(id);
    if (haveLog.has(id)) { duplicates++; return; }
    if (handLogged.has(`${r.log.date}|${r.log.type}`)) {
      lookalikes.push(r.log);
      if (!includeLookalikes) return;
    }
    logs.push(r.log);
    if (r.journal && !haveNote.has(r.journal.matlogId)) journals.push(r.journal);
  });

  logs.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return { logs, journals, skipped, duplicates, repeats, lookalikes };
}

// One-time import from Mat Log (the old claude.ai training page) into the training log.
//
// Mat Log kept one entry per session, in three shapes:
//   bjj:      date, type gi|nogi|open|drill, techniques[], rolls, rollNotes, feel 1-5, durationMin, notes
//   cardio:   activity treadmill, date, minutes, distanceMi, incline, effort 1-5, notes
//   strength: activity ladder, date, minutes, kcal, source, startedAt, notes
//
// Every imported entry keeps its Mat Log id (matlogId), so importing the same
// file twice adds nothing the second time.

const BJJ_TYPE_MAP = { gi: 'gi', nogi: 'nogi', open: 'openmat', drill: 'drills' };

// Mat Log's 1-5 feel → the journal's four feel buttons
const FEEL_MAP = { 1: 'lost', 2: 'okay', 3: 'okay', 4: 'good', 5: 'locked' };
const FEEL_EMOJI = { lost: '😵', okay: '😐', good: '💪', locked: '🔒' };

const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const text = (v) => (typeof v === 'string' ? v.trim() : '');

// Accepts what you'd reasonably paste: an array of entries, { entries: [...] },
// or database rows shaped { id, data: {...} }.
export function readMatLogFile(raw) {
  let parsed;
  try { parsed = typeof raw === 'string' ? JSON.parse(raw) : raw; }
  catch { throw new Error("That isn't valid JSON. Paste the whole Mat Log export file."); }

  const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.entries) ? parsed.entries : null;
  if (!list) throw new Error('No entries found. The file should hold a list of Mat Log entries.');

  return list.map(row => {
    const data = row && typeof row.data === 'object' && row.data ? row.data : row;
    return { ...data, id: row?.id ?? data?.id };
  });
}

// Turns one Mat Log entry into a training log entry (and, for a BJJ session with
// written notes, a journal note). Returns { skip: reason } when it can't be used.
export function mapMatLogEntry(e) {
  if (!e || !e.id) return { skip: 'no id' };
  if (!isDate(e.date)) return { skip: 'no date' };

  const base = { date: e.date, matlogId: String(e.id), source: 'matlog' };
  const notes = text(e.notes);

  if (e.kind === 'bjj') {
    const type = BJJ_TYPE_MAP[e.type] || 'gi';
    const techniques = Array.isArray(e.techniques) ? e.techniques.filter(t => typeof t === 'string' && t.trim()) : [];
    const rolls = num(e.rolls);
    const rollNotes = text(e.rollNotes);
    const feel = FEEL_MAP[e.feel] || null;

    const summary = [
      techniques.join(', '),
      rolls ? `${rolls} roll${rolls === 1 ? '' : 's'}` : '',
      notes,
    ].filter(Boolean).join(' · ');

    const log = {
      ...base, type, note: summary,
      minutes: num(e.durationMin),
      techniques, rolls, rollNotes, feel, feelScore: num(e.feel),
    };

    // Only sessions with something written get a journal note too
    let journal = null;
    if (notes || rollNotes) {
      const d = new Date(`${e.date}T12:00:00`);
      journal = {
        matlogId: String(e.id), source: 'matlog',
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

  if (e.kind === 'cardio' || e.activity === 'treadmill') {
    return {
      log: {
        ...base, type: 'treadmill', note: notes,
        activity: e.activity || 'treadmill',
        minutes: num(e.minutes), distanceMi: num(e.distanceMi),
        incline: num(e.incline), effort: num(e.effort),
      },
    };
  }

  if (e.kind === 'strength') {
    return {
      log: {
        ...base, type: 'workout', note: notes,
        activity: e.activity || 'strength',
        minutes: num(e.minutes), kcal: num(e.kcal),
        healthSource: e.source || undefined, startedAt: e.startedAt || undefined,
      },
    };
  }

  return { skip: `unknown kind "${e.kind}"` };
}

// Works out what an import would add, given what's already in the app.
export function planMatLogImport(entries, trainingLog = [], notes = []) {
  const haveLog = new Set(trainingLog.map(x => x.matlogId).filter(Boolean));
  const haveNote = new Set(notes.map(x => x.matlogId).filter(Boolean));

  const logs = [], journals = [], skipped = [];
  let duplicates = 0;

  entries.forEach(e => {
    const r = mapMatLogEntry(e);
    if (r.skip) { skipped.push({ id: e?.id, reason: r.skip }); return; }
    if (haveLog.has(r.log.matlogId)) { duplicates++; return; }
    haveLog.add(r.log.matlogId);
    logs.push(r.log);
    if (r.journal && !haveNote.has(r.journal.matlogId)) journals.push(r.journal);
  });

  logs.sort((a, b) => (a.date < b.date ? 1 : -1));
  return { logs, journals, skipped, duplicates };
}

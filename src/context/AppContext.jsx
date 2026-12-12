import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

const STORAGE_KEY = 'tapguard_state';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { /* storage full or unavailable — fail silently */ }
}

// Older saves used different style keys — map them to the current set.
const STYLE_MIGRATIONS = {
  bottom: 'open-guard', wrestling: 'standing',
  dlr: 'open-guard', spider: 'open-guard', 'x-guard': 'open-guard', slx: 'open-guard',
  'knee-slice': 'passing', 'float-pass': 'passing',
  'side-control': 'pins', mount: 'pins', 'north-south': 'pins',
  ashi: 'leg-lock', saddle: 'leg-lock',
};
const CURRENT_STYLES = new Set([
  'standing', 'judo', 'closed-guard', 'open-guard', 'half-guard', 'butterfly', 'rubber',
  'passing', 'pressure', 'pins', 'back-control', 'leg-lock', 'sub-hunting',
]);
function migrateStyles(input) {
  const arr = Array.isArray(input) ? input : [];
  const mapped = arr
    .map(s => (CURRENT_STYLES.has(s) ? s : STYLE_MIGRATIONS[s]))
    .filter(Boolean);
  return Array.from(new Set(mapped));
}

const DEFAULT_COMP = { guard: 3, pass: 3, sub: 3, esc: 3, takedown: 3, position: 3 };

// Belt values come from two places: the settings menu (white/blue/…) and
// onboarding's experience levels (beginner/intermediate/…). Cover both.
const BELT_COLORS = {
  white: '#dddddd', blue: '#3498db', purple: '#9b59b6', brown: '#8B4513', black: '#555555',
  beginner: '#dddddd', intermediate: '#3498db', advanced: '#9b59b6', expert: '#8B4513',
};

const FOCUS_MAP = {
  guard: 'HIP ESCAPE MECHANICS', pass: 'KNEE SLICE FUNDAMENTALS',
  sub: 'ARM LOCK SETUPS', esc: 'BRIDGE & SHRIMP SERIES',
  takedown: 'SINGLE LEG ENTRIES', position: 'SCARF HOLD CONTROL',
};

export function AppProvider({ children }) {
  // Read saved state once, before the first render, so nothing gets overwritten with defaults.
  const [saved] = useState(loadState);

  // Onboarding — older saves called this `onboardingDone`
  const [onboarded, setOnboarded] = useState(saved.onboarded ?? saved.onboardingDone ?? false);
  const [activeTab, setActiveTab] = useState('dash');

  // Profile
  const [nickname, setNickname] = useState(saved.nickname ?? '');
  const [belt,     setBelt]     = useState(typeof saved.belt === 'string' ? saved.belt.toLowerCase() : '');
  const [giPref,   setGiPref]   = useState(saved.giPref   ?? '');
  const [sex,      setSex]      = useState(saved.sex      ?? '');
  const [weight,   setWeight]   = useState(saved.weight   ?? '');
  const [height,   setHeight]   = useState(saved.height   ?? '');
  const [bodyType, setBodyType] = useState(saved.bodyType ?? '');
  const [styles,   setStyles]   = useState(() => migrateStyles(saved.styles));
  const [goals,    setGoals]    = useState(saved.goals ?? []);
  const [comp,     setComp]     = useState(
    saved.comp && typeof saved.comp === 'object' ? { ...DEFAULT_COMP, ...saved.comp } : DEFAULT_COMP
  );

  // Training plan
  const [freq,        setFreq]        = useState(saved.freq        ?? '');
  const [scFreq,      setScFreq]      = useState(saved.scFreq      ?? '');
  const [bjjDays,     setBjjDays]     = useState(saved.bjjDays     ?? []);
  const [workoutDays, setWorkoutDays] = useState(saved.workoutDays ?? []);

  // Progress tracking
  const [exerciseDone,  setExerciseDone]  = useState(saved.exerciseDone  ?? {}); // { 'day-ex': bool }
  const [setLogs,       setSetLogs]       = useState(saved.setLogs       ?? {}); // { 'day-ex-set': { reps, weight } }
  const [bjjHabitsDone, setBjjHabitsDone] = useState(saved.bjjHabitsDone ?? {}); // { 'day-habitId': bool }

  // Journal
  const [notes,    setNotes]    = useState(saved.notes    ?? []);
  const [sessions, setSessions] = useState(saved.sessions ?? []);

  // Training log — every class, open mat, drill session and finished workout, by date.
  // Entry: { id, date: 'YYYY-MM-DD', type, note, minutes?, dayIdx?, sets? }
  const [trainingLog, setTrainingLog] = useState(saved.trainingLog ?? []);

  // Theme — the CSS reads data-theme on <html>
  const [theme, setTheme] = useState(saved.theme ?? 'dark');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Persist everything
  useEffect(() => {
    saveState({
      onboarded,
      nickname, belt, giPref, sex, weight, height, bodyType, styles, goals, comp,
      freq, scFreq, bjjDays, workoutDays,
      exerciseDone, setLogs, bjjHabitsDone,
      notes, sessions, trainingLog, theme,
    });
  }, [
    onboarded,
    nickname, belt, giPref, sex, weight, height, bodyType, styles, goals, comp,
    freq, scFreq, bjjDays, workoutDays,
    exerciseDone, setLogs, bjjHabitsDone,
    notes, sessions, trainingLog, theme,
  ]);

  // ── Actions ────────────────────────────────────────────────────────────────
  const finishOnboarding = () => {
    setOnboarded(true);
    setActiveTab('dash');
  };

  const toggleExercise = (dayIdx, exIdx) => {
    const key = `${dayIdx}-${exIdx}`;
    setExerciseDone(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getSetLog = (dayIdx, exIdx, setIdx) =>
    setLogs[`${dayIdx}-${exIdx}-${setIdx}`] || { reps: '', weight: '' };

  // What you did for this set the last time you finished this day's workout
  const getLastTimeSet = (dayIdx, exIdx, setIdx) => {
    const last = trainingLog.find(e => e.type === 'workout' && e.dayIdx === dayIdx && e.sets);
    return last?.sets?.[`${exIdx}-${setIdx}`] || { reps: '', weight: '' };
  };

  // Placeholder for a set: the set you just did, otherwise the same set last time
  const getPrevSetLog = (dayIdx, exIdx, setIdx) => {
    const before = setIdx > 0 ? getSetLog(dayIdx, exIdx, setIdx - 1) : {};
    const last = getLastTimeSet(dayIdx, exIdx, setIdx);
    return { reps: before.reps || last.reps || '', weight: before.weight || last.weight || '' };
  };

  // Accepts either (…, 'reps', '8') or (…, { reps: '8', weight: '135' })
  const updateSetLog = (dayIdx, exIdx, setIdx, field, value) => {
    const key = `${dayIdx}-${exIdx}-${setIdx}`;
    const patch = typeof field === 'string' ? { [field]: value } : field;
    setSetLogs(prev => ({ ...prev, [key]: { ...(prev[key] || { reps: '', weight: '' }), ...patch } }));
  };

  const toggleBjjHabit = (dayIdx, habitId) => {
    const key = `${dayIdx}-${habitId}`;
    setBjjHabitsDone(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const addNote    = (note) => setNotes(prev => [{ ...note, id: Date.now() }, ...prev]);
  const updateNote = (id, data) => setNotes(prev => prev.map(n => (n.id === id ? { ...n, ...data } : n)));
  const addSession = (session) => setSessions(prev => [session, ...prev]);

  const addLogEntry = (entry) =>
    setTrainingLog(prev => [{ ...entry, id: Date.now() }, ...prev]);
  const removeLogEntry = (id) =>
    setTrainingLog(prev => prev.filter(e => e.id !== id));

  // Add a batch from a Mat Log import (see data/matlogImport.js). Skips anything
  // already imported (checked again here, so a double tap can't add twice), and
  // gives each entry its own id above every existing one (Date.now() alone would repeat).
  const nextIds = (list, count) => {
    const top = list.reduce((m, x) => (typeof x.id === 'number' && x.id > m ? x.id : m), 0);
    const start = Math.max(Date.now(), top + 1);
    return Array.from({ length: count }, (_, i) => start + i);
  };
  const importEntries = ({ logs = [], journals = [] }) => {
    setTrainingLog(prev => {
      const have = new Set(prev.map(e => e.matlogId).filter(Boolean));
      const fresh = logs.filter(e => e.matlogId && !have.has(e.matlogId));
      const ids = nextIds(prev, fresh.length);
      return [...fresh.map((e, i) => ({ ...e, id: ids[i] })), ...prev]
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    });
    setNotes(prev => {
      const have = new Set(prev.map(n => n.matlogId).filter(Boolean));
      const fresh = journals.filter(n => n.matlogId && !have.has(n.matlogId));
      const ids = nextIds(prev, fresh.length);
      return [...fresh.map((n, i) => ({ ...n, id: ids[i] })), ...prev];
    });
  };

  // Save a finished workout to the log (with every set's numbers), then
  // clear that day's checklist so it's fresh next week.
  const finishWorkout = (date, dayIdx, minutes, exerciseCount) => {
    const sets = {};
    const prefix = `${dayIdx}-`;
    Object.entries(setLogs).forEach(([k, v]) => {
      if (k.startsWith(prefix) && (v.reps || v.weight)) sets[k.slice(prefix.length)] = v;
    });
    addLogEntry({ date, type: 'workout', note: '', minutes, dayIdx, sets, exerciseCount });
    setSetLogs(prev => Object.fromEntries(Object.entries(prev).filter(([k]) => !k.startsWith(prefix))));
    setExerciseDone(prev => Object.fromEntries(Object.entries(prev).filter(([k]) => !k.startsWith(prefix))));
  };

  // ── Derived ────────────────────────────────────────────────────────────────
  const lowestComp = Object.entries(comp).sort((a, b) => a[1] - b[1])[0][0];
  const focusSkill = FOCUS_MAP[lowestComp];
  const beltColor  = BELT_COLORS[belt] || BELT_COLORS.white;

  return (
    <AppContext.Provider value={{
      onboarded, setOnboarded, finishOnboarding,
      activeTab, setActiveTab,
      nickname, setNickname,
      belt, setBelt,
      giPref, setGiPref,
      sex, setSex,
      weight, setWeight,
      height, setHeight,
      bodyType, setBodyType,
      styles, setStyles,
      goals, setGoals,
      comp, setComp,
      freq, setFreq,
      scFreq, setScFreq,
      bjjDays, setBjjDays,
      workoutDays, setWorkoutDays,
      exerciseDone, toggleExercise,
      setLogs, getSetLog, getPrevSetLog, updateSetLog,
      bjjHabitsDone, toggleBjjHabit,
      notes, addNote, updateNote,
      sessions, addSession,
      trainingLog, addLogEntry, removeLogEntry, finishWorkout, importEntries,
      theme, setTheme,
      lowestComp, focusSkill, beltColor,
    }}>
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
};

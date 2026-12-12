import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

const BELT_COLORS = {
  White: '#ffffff',
  Blue: '#3b82f6',
  Purple: '#a855f7',
  Brown: '#92400e',
  Black: '#18181b'
};

export const AppProvider = ({ children }) => {
  // Onboarding / Profile
  const [nickname, setNickname] = useState('TAPGUARD USER');
  const [belt, setBelt] = useState('White');
  const [comp, setComp] = useState(false);
  const [styles, setStyles] = useState([]);
  const [goals, setGoals] = useState([]);
  const [onboarded, setOnboarded] = useState(false);

  // App State
  const [activeTab, setActiveTab] = useState('dash');
  const [theme, setTheme] = useState('dark');

  // Training Plan
  const [freq, setFreq] = useState(3);
  const [scFreq, setScFreq] = useState(2);
  const [bjjDays, setBjjDays] = useState([]); // Array of indices 0-6
  const [workoutDays, setWorkoutDays] = useState([]); // Array of indices 0-6

  // Progress Tracking
  const [exerciseDone, setExerciseDone] = useState({}); // { 'day-ex': bool }
  const [logs, setLogsState] = useState({}); // { 'day-ex-set': { reps, weight } }


  // Journaling
  const [notes, setNotes] = useState([]);
  const [sessions, setSessions] = useState([]); // Rolls

  // BJJ Habits
  const [bjjHabitsDone, setBjjHabitsDone] = useState({}); // { 'dayIdx-habitId': bool }

  // Persist state to localStorage
  useEffect(() => {
    const saved = localStorage.getItem('tapguard_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.nickname) setNickname(parsed.nickname);
      if (parsed.belt) setBelt(parsed.belt);
      if (parsed.comp !== undefined) setComp(parsed.comp);
      if (parsed.styles) setStyles(parsed.styles);
      if (parsed.goals) setGoals(parsed.goals);
      if (parsed.onboarded !== undefined) setOnboarded(parsed.onboarded);
      if (parsed.theme) setTheme(parsed.theme);
      if (parsed.freq) setFreq(parsed.freq);
      if (parsed.scFreq) setScFreq(parsed.scFreq);
      if (parsed.bjjDays) setBjjDays(parsed.bjjDays);
      if (parsed.workoutDays) setWorkoutDays(parsed.workoutDays);
      if (parsed.exerciseDone) setExerciseDone(parsed.exerciseDone);
      if (parsed.setLogs) setLogsState(parsed.setLogs);

      if (parsed.notes) setNotes(parsed.notes);
      if (parsed.sessions) setSessions(parsed.sessions);
      if (parsed.bjjHabitsDone) setBjjHabitsDone(parsed.bjjHabitsDone);
    }
  }, []);

  useEffect(() => {
    const state = {
      nickname, belt, comp, styles, goals, onboarded, theme,
      freq, scFreq, bjjDays, workoutDays, exerciseDone, setLogs: logs,
      notes, sessions, bjjHabitsDone
    };
    localStorage.setItem('tapguard_state', JSON.stringify(state));
  }, [
    nickname, belt, comp, styles, goals, onboarded, theme,
    freq, scFreq, bjjDays, workoutDays, exerciseDone, logs,
    notes, sessions, bjjHabitsDone
  ]);


  const toggleExercise = (dayIdx, exIdx) => {
    const key = `${dayIdx}-${exIdx}`;
    setExerciseDone(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getSetLog = (dayIdx, exIdx, setIdx) => {
    return logs[`${dayIdx}-${exIdx}-${setIdx}`] || { reps: '', weight: '' };
  };


  const updateSetLog = (dayIdx, exIdx, setIdx, key, value) => {
    const logKey = `${dayIdx}-${exIdx}-${setIdx}`;
    setLogsState(prev => {
      const current = prev[logKey] || { reps: '', weight: '' };
      const nextData = (typeof key === 'string') ? { [key]: value } : key;
      return {
        ...prev,
        [logKey]: { ...current, ...nextData }
      };
    });
  };


  const getPrevSetLog = (dayIdx, exIdx, setIdx) => {
    return { reps: '', weight: '' };
  };

  const addNote = (note) => {
    setNotes(prev => [{ ...note, id: Date.now() }, ...prev]);
  };

  const updateNote = (id, data) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...data } : n));
  };

  const addSession = (session) => {
    setSessions(prev => [session, ...prev]);
  };

  const toggleBjjHabit = (dayIdx, habitId) => {
    const key = `${dayIdx}-${habitId}`;
    setBjjHabitsDone(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const finishOnboarding = () => {
    setOnboarded(true);
    setActiveTab('dash');
  };

  const beltColor = BELT_COLORS[belt] || BELT_COLORS.White;
  const lowestComp = comp;

  const value = {
    nickname, setNickname,
    belt, setBelt,
    beltColor,
    comp, setComp,
    styles, setStyles,
    goals, setGoals,
    onboarded, setOnboarded,
    finishOnboarding,
    activeTab, setActiveTab,

    theme, setTheme,
    freq, setFreq,
    scFreq, setScFreq,
    bjjDays, setBjjDays,
    workoutDays, setWorkoutDays,
    exerciseDone, toggleExercise,
    setLogs: setLogsState, getSetLog, updateSetLog, getPrevSetLog,

    notes, addNote, updateNote,
    sessions, addSession,
    bjjHabitsDone, toggleBjjHabit,
    lowestComp
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

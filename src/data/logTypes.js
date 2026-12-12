// Kinds of training you can log. Colors match the rest of the Workout tab.
export const LOG_TYPES = [
  { id: 'gi',        label: 'Gi',        icon: '🥋', color: '#4ade80' },
  { id: 'nogi',      label: 'No-Gi',     icon: '🩳', color: '#22d3ee' },
  { id: 'openmat',   label: 'Open Mat',  icon: '🤼', color: '#a78bfa' },
  { id: 'drills',    label: 'Drills',    icon: '🔁', color: '#60a5fa' },
  { id: 'treadmill', label: 'Treadmill', icon: '🏃', color: '#f472b6' },
  { id: 'workout',   label: 'Workout',   icon: '🏋️', color: '#f59e0b' },
];

export const LOG_TYPE = Object.fromEntries(LOG_TYPES.map(t => [t.id, t]));

// Types that count as a jiu-jitsu session (vs. strength & conditioning)
export const BJJ_TYPES = new Set(['gi', 'nogi', 'openmat', 'drills']);

// Local calendar date as 'YYYY-MM-DD' (not UTC, so late-evening classes land on the right day)
export function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Numbers you can add when logging each kind of session. Field names match the
// Mat Log import, so typed-in and imported sessions read the same way.
const MINUTES = { key: 'minutes', label: 'Minutes', placeholder: '60', max: 600 };
export const LOG_FIELDS = {
  bjj: [
    MINUTES,
    { key: 'rolls', label: 'Rounds rolled', placeholder: '5', max: 50, whole: true },
  ],
  treadmill: [
    { ...MINUTES, placeholder: '30' },
    { key: 'distanceMi', label: 'Distance (mi)', placeholder: '2.5', max: 100 },
    { key: 'incline', label: 'Incline (%)', placeholder: '3', max: 40 },
    { key: 'kcal', label: 'Calories', placeholder: '300', max: 5000, whole: true },
  ],
  workout: [
    { ...MINUTES, placeholder: '45' },
    { key: 'kcal', label: 'Calories', placeholder: '300', max: 5000, whole: true },
  ],
};
export const fieldsFor = (type) => (BJJ_TYPES.has(type) ? LOG_FIELDS.bjj : LOG_FIELDS[type] || []);

// How a BJJ session felt (same four as the journal) and treadmill effort
export const FEELS = [
  { id: 'lost',   emoji: '😵', label: 'Lost',   score: 1 },
  { id: 'okay',   emoji: '😐', label: 'Okay',   score: 3 },
  { id: 'good',   emoji: '💪', label: 'Good',   score: 4 },
  { id: 'locked', emoji: '🔒', label: 'Locked', score: 5 },
];
export const FEEL = Object.fromEntries(FEELS.map(f => [f.id, f]));
export const EFFORTS = [1, 2, 3, 4, 5];

// Reads a typed number: '' → undefined (left blank), bad or out of range → NaN
export function readNumber(raw, { max, whole } = {}) {
  const s = String(raw ?? '').trim().replace(',', '.');
  if (!s) return undefined;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0 || (max != null && n > max) || (whole && !Number.isInteger(n))) return NaN;
  return n;
}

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

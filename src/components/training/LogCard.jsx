import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LOG_TYPES, LOG_TYPE, BJJ_TYPES, FEELS, FEEL, EFFORTS, fieldsFor, readNumber, dateKey } from '../../data/logTypes';

const G = '#4ade80';

const inputStyle = (bad) => ({
  width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 12,
  background: 'var(--bg-total)', border: `1px solid ${bad ? '#ef4444' : 'var(--border)'}`,
  color: 'var(--text-pri)', fontSize: 14, outline: 'none',
});
const fieldLabel = { fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-sec)', fontWeight: 700, marginBottom: 4 };

// Row of small toggle chips (feel, effort)
function ChipRow({ label, options, value, onChange, color }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={fieldLabel}>{label}</div>
      <div style={{ display: 'flex', gap: 6 }}>
        {options.map(o => {
          const on = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onChange(on ? null : o.id)}
              style={{
                flex: 1, padding: '8px 2px', borderRadius: 10, cursor: 'pointer',
                background: on ? color + '22' : 'var(--bg-total)',
                border: `1px solid ${on ? color : 'var(--border)'}`,
                color: on ? color : 'var(--text-sec)', fontSize: 12, fontWeight: 700,
              }}
              onMouseEnter={ev => { if (!on) ev.currentTarget.style.borderColor = color + '66'; }}
              onMouseLeave={ev => { if (!on) ev.currentTarget.style.borderColor = 'var(--border)'; }}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Training log for the selected day: pick what you did, then add the numbers.
export default function LogCard({ selectedDate }) {
  const { trainingLog, addLogEntry, removeLogEntry } = useApp();
  const [type, setType] = useState(null);
  const [note, setNote] = useState('');
  const [nums, setNums] = useState({});        // raw text typed into each number field
  const [techniques, setTechniques] = useState('');
  const [feel, setFeel] = useState(null);
  const [effort, setEffort] = useState(null);
  const [activity, setActivity] = useState('');

  const key = dateKey(selectedDate);
  const isFuture = key > dateKey(new Date());
  const entries = trainingLog.filter(e => e.date === key);

  const isBjj = BJJ_TYPES.has(type);
  const fields = type ? fieldsFor(type) : [];
  const parsed = Object.fromEntries(fields.map(f => [f.key, readNumber(nums[f.key], f)]));
  const hasBad = Object.values(parsed).some(v => Number.isNaN(v));

  const reset = () => {
    setType(null); setNote(''); setNums({}); setTechniques(''); setFeel(null); setEffort(null); setActivity('');
  };

  const pickType = (id) => {
    // Numbers carry over when they still apply (e.g. minutes), the rest clears
    if (id === type) { reset(); return; }
    setType(id);
    if (!BJJ_TYPES.has(id)) { setTechniques(''); setFeel(null); }
    if (id !== 'treadmill') setEffort(null);
    if (id !== 'workout') setActivity('');
  };

  const logIt = () => {
    if (!type || hasBad) return;
    const entry = { date: key, type, note: note.trim() };
    fields.forEach(f => { if (parsed[f.key] !== undefined) entry[f.key] = parsed[f.key]; });
    if (isBjj) {
      const list = techniques.split(',').map(t => t.trim()).filter(Boolean);
      if (list.length) entry.techniques = list;
      if (feel) { entry.feel = feel; entry.feelScore = FEEL[feel].score; }
    }
    if (type === 'treadmill' && effort) entry.effort = effort;
    if (type === 'workout' && activity.trim()) entry.activity = activity.trim();
    addLogEntry(entry);
    reset();
  };

  return (
    <div className="liquid-glass" style={{ borderRadius: 20, padding: '18px 18px 16px', marginBottom: 20, border: '1px solid var(--border)' }}>
      <div style={{ fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: G, fontWeight: 900, marginBottom: 12 }}>
        ✅ Training Log
      </div>

      {/* What's already logged for this day */}
      {entries.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          {entries.map(e => {
            const t = LOG_TYPE[e.type] || LOG_TYPE.gi;
            const setCount = e.sets ? Object.keys(e.sets).length : 0;
            // Imported entries (Mat Log) can carry minutes, distance, calories and an activity name
            const stats = [
              e.activity && e.activity !== 'treadmill' ? e.activity[0].toUpperCase() + e.activity.slice(1) : null,
              Array.isArray(e.techniques) && e.techniques.length && !e.note ? e.techniques.join(', ') : null,
              e.minutes ? `${e.minutes} min` : null,
              e.rolls ? `${e.rolls} roll${e.rolls === 1 ? '' : 's'}` : null,
              e.distanceMi ? `${e.distanceMi} mi` : null,
              e.incline ? `${e.incline}% incline` : null,
              e.kcal ? `${e.kcal} kcal` : null,
              e.effort ? `effort ${e.effort}/5` : null,
              setCount ? `${setCount} sets` : null,
              FEEL[e.feel] ? FEEL[e.feel].emoji : null,
            ].filter(Boolean);
            const detail = e.type === 'workout'
              ? [...stats, e.note].filter(Boolean).join(' · ')
              : [e.note, ...stats].filter(Boolean).join(' · ');
            return (
              <div key={e.id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', marginBottom: 6,
                background: t.color + '11', border: `1px solid ${t.color}33`, borderRadius: 12,
              }}>
                <span style={{ fontSize: 18 }}>{t.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: 16, letterSpacing: 0.5, color: t.color }}>{t.label.toUpperCase()}</div>
                  {detail && <div style={{ fontSize: 12, color: 'var(--text-sec)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{detail}</div>}
                </div>
                <button
                  onClick={() => removeLogEntry(e.id)}
                  aria-label={`Remove ${t.label}`}
                  style={{ background: 'none', border: 'none', color: 'var(--text-sec)', fontSize: 18, cursor: 'pointer', padding: '4px 6px', opacity: 0.6 }}
                  onMouseEnter={ev => ev.currentTarget.style.opacity = 1}
                  onMouseLeave={ev => ev.currentTarget.style.opacity = 0.6}
                >×</button>
              </div>
            );
          })}
        </div>
      )}

      {isFuture ? (
        <div style={{ fontSize: 13, color: 'var(--text-sec)', opacity: 0.6 }}>You can log this day once it comes.</div>
      ) : (
        <>
          {/* Type chips */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10 }}>
            {LOG_TYPES.map(t => {
              const on = type === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => pickType(t.id)}
                  style={{
                    padding: '10px 4px', borderRadius: 12, cursor: 'pointer',
                    background: on ? t.color + '22' : 'var(--bg-total)',
                    border: `1px solid ${on ? t.color : 'var(--border)'}`,
                    color: on ? t.color : 'var(--text-sec)',
                    fontSize: 12, fontWeight: 800, letterSpacing: 0.3,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={ev => { if (!on) ev.currentTarget.style.borderColor = t.color + '66'; }}
                  onMouseLeave={ev => { if (!on) ev.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <span style={{ fontSize: 18 }}>{t.icon}</span>
                  {t.label}
                </button>
              );
            })}
          </div>

          {type && (
            <div style={{ marginBottom: 4 }}>
              {/* Numbers for this kind of session — all optional */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 10 }}>
                {fields.map(f => {
                  const bad = Number.isNaN(parsed[f.key]);
                  return (
                    <label key={f.key} style={{ display: 'block' }}>
                      <div style={fieldLabel}>{f.label}</div>
                      <input
                        value={nums[f.key] ?? ''}
                        onChange={e => setNums(prev => ({ ...prev, [f.key]: e.target.value }))}
                        inputMode={f.whole ? 'numeric' : 'decimal'}
                        placeholder={f.placeholder}
                        aria-invalid={bad}
                        style={inputStyle(bad)}
                      />
                    </label>
                  );
                })}
              </div>
              {hasBad && (
                <div style={{ fontSize: 12, color: '#ef4444', marginTop: -4, marginBottom: 10 }}>
                  Check the red box. Numbers only, and not more than {fields.find(f => Number.isNaN(parsed[f.key]))?.max}.
                </div>
              )}

              {isBjj && (
                <>
                  <label style={{ display: 'block', marginBottom: 10 }}>
                    <div style={fieldLabel}>Techniques</div>
                    <input
                      value={techniques}
                      onChange={e => setTechniques(e.target.value)}
                      placeholder="Knee slice, armbar (comma between each)"
                      style={inputStyle(false)}
                    />
                  </label>
                  <ChipRow
                    label="How it felt"
                    options={FEELS.map(f => ({ id: f.id, label: `${f.emoji} ${f.label}` }))}
                    value={feel}
                    onChange={setFeel}
                    color={LOG_TYPE[type].color}
                  />
                </>
              )}

              {type === 'treadmill' && (
                <ChipRow
                  label="Effort (1 easy – 5 all out)"
                  options={EFFORTS.map(n => ({ id: n, label: String(n) }))}
                  value={effort}
                  onChange={setEffort}
                  color={LOG_TYPE[type].color}
                />
              )}

              {type === 'workout' && (
                <label style={{ display: 'block', marginBottom: 10 }}>
                  <div style={fieldLabel}>What kind</div>
                  <input
                    value={activity}
                    onChange={e => setActivity(e.target.value)}
                    placeholder="Ladder, upper body, kettlebells…"
                    style={inputStyle(false)}
                  />
                </label>
              )}

              <label style={{ display: 'block', marginBottom: 10 }}>
                <div style={fieldLabel}>Notes</div>
                <input
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && logIt()}
                  placeholder={isBjj ? 'What did you work on? (optional)' : 'Anything to remember? (optional)'}
                  style={inputStyle(false)}
                />
              </label>
            </div>
          )}

          <button
            onClick={logIt}
            disabled={!type || hasBad}
            style={{
              width: '100%', padding: 14, borderRadius: 14, border: 'none',
              background: type && !hasBad ? G : 'var(--bg-total)', color: type && !hasBad ? '#000' : 'var(--text-sec)',
              fontFamily: "'Barlow Condensed', sans-serif", fontSize: 17, fontWeight: 900, letterSpacing: 1,
              cursor: type && !hasBad ? 'pointer' : 'default', opacity: type && !hasBad ? 1 : 0.5, transition: 'all 0.15s',
            }}
          >
            {type ? `LOG ${LOG_TYPE[type].label.toUpperCase()}` : 'PICK WHAT YOU DID'}
          </button>
        </>
      )}
    </div>
  );
}

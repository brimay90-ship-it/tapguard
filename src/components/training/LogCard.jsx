import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LOG_TYPES, LOG_TYPE, dateKey } from '../../data/logTypes';

const G = '#4ade80';

// One-tap training log for the selected day (what Mat Log used to do).
export default function LogCard({ selectedDate }) {
  const { trainingLog, addLogEntry, removeLogEntry } = useApp();
  const [type, setType] = useState(null);
  const [note, setNote] = useState('');

  const key = dateKey(selectedDate);
  const isFuture = key > dateKey(new Date());
  const entries = trainingLog.filter(e => e.date === key);

  const logIt = () => {
    if (!type) return;
    addLogEntry({ date: key, type, note: note.trim() });
    setType(null);
    setNote('');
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
              e.minutes ? `${e.minutes} min` : null,
              e.distanceMi ? `${e.distanceMi} mi` : null,
              e.incline ? `${e.incline}% incline` : null,
              e.kcal ? `${e.kcal} kcal` : null,
              setCount ? `${setCount} sets` : null,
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
                  onClick={() => setType(on ? null : t.id)}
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
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && logIt()}
              placeholder="What did you work on? (optional)"
              style={{
                width: '100%', boxSizing: 'border-box', marginBottom: 10, padding: '12px 14px', borderRadius: 12,
                background: 'var(--bg-total)', border: '1px solid var(--border)', color: 'var(--text-pri)', fontSize: 14, outline: 'none',
              }}
            />
          )}

          <button
            onClick={logIt}
            disabled={!type}
            style={{
              width: '100%', padding: 14, borderRadius: 14, border: 'none',
              background: type ? G : 'var(--bg-total)', color: type ? '#000' : 'var(--text-sec)',
              fontFamily: "'Barlow Condensed', sans-serif", fontSize: 17, fontWeight: 900, letterSpacing: 1,
              cursor: type ? 'pointer' : 'default', opacity: type ? 1 : 0.5, transition: 'all 0.15s',
            }}
          >
            {type ? `LOG ${LOG_TYPE[type].label.toUpperCase()}` : 'PICK WHAT YOU DID'}
          </button>
        </>
      )}
    </div>
  );
}

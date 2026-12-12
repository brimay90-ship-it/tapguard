import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import RollDetail from './RollDetail';

const G     = '#0BF571';
const AMBER = '#F0A020';
const RED   = '#FF3B5C';
const BLUE  = '#3b82f6';

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function nowLabel() {
  const now    = new Date();
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return { day: String(now.getDate()), month: months[now.getMonth()] };
}

function parseYouTubeId(url) {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes('youtu.be'))    return u.pathname.slice(1).split('?')[0];
    if (u.hostname.includes('youtube.com')) return u.searchParams.get('v');
  } catch { /* fall through */ }
  const match = url.trim().match(/^[a-zA-Z0-9_-]{11}$/);
  return match ? match[0] : null;
}

// ── Camera Picker ─────────────────────────────────────────────────────────────
function CameraPickerSheet({ onPick, onDismiss }) {
  return createPortal(
    <div style={{ 
      position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', backdropFilter:'blur(10px)',
      zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20
    }}>
      <div className="overlay-enter" style={{ 
        width:'100%', maxWidth:400, background:'var(--bg-card)', borderRadius:28, 
        padding:'30px 24px 34px', border:'1px solid var(--border)', 
        animation:'fadeUp 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28) both',
        boxShadow:'0 20px 50px rgba(0,0,0,0.5)',
        display: 'flex', flexDirection: 'column'
      }}>
        <div style={{ textAlign:'center', marginBottom:20 }}>
          <div style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:G, fontWeight:700, marginBottom:8 }}>START RECORDING</div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:28, color:'var(--text-pri)', letterSpacing:1 }}>CHOOSE CAMERA</div>
        </div>

        {/* Option cards */}
        {[
          { label:'Rear Camera',  sub:'Best for filming your rolls',      icon:'📷', facing:'environment' },
          { label:'Front Camera', sub:'Selfie cam — good for solo drill', icon:'🤳', facing:'user' },
        ].map(opt => (
          <div key={opt.facing} onClick={() => onPick(opt.facing)} style={{ background:'var(--bg-total)', border:'1px solid var(--border)', borderRadius:16, padding:'18px', marginBottom:12, cursor:'pointer', display:'flex', alignItems:'center', gap:16, transition:'all 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = G}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <span style={{ fontSize:32 }}>{opt.icon}</span>
            <div>
              <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:18, color:'var(--text-pri)', letterSpacing:0.5 }}>{opt.label}</div>
              <div style={{ fontSize:12, color:'var(--text-sec)', marginTop:2, opacity:0.6 }}>{opt.sub}</div>
            </div>
          </div>
        ))}
        
        <button onClick={onDismiss} style={{ width:'100%', background:'none', border:'none', color:'var(--text-sec)', padding:10, fontSize:13, fontWeight:700, cursor:'pointer', opacity:0.6, marginTop:8 }}>Cancel</button>
      </div>
    </div>,
    document.body
  );
}

// ── YouTube Link Sheet ────────────────────────────────────────────────────────
function YouTubeLinkSheet({ onConfirm, onDismiss }) {
  const [url, setUrl] = useState('');
  const [err, setErr] = useState('');

  const handleConfirm = () => {
    const id = parseYouTubeId(url);
    if (!id) { setErr("Couldn't recognise that URL — paste a full YouTube link or video ID."); return; }
    onConfirm(id);
  };

  return createPortal(
    <div style={{ 
      position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', backdropFilter:'blur(10px)',
      zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20
    }}>
      <div className="overlay-enter" style={{ 
        width:'100%', maxWidth:400, background:'var(--bg-card)', borderRadius:28, 
        padding:'30px 24px 34px', border:'1px solid var(--border)', 
        animation:'fadeUp 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28) both',
        boxShadow:'0 20px 50px rgba(0,0,0,0.5)',
        display: 'flex', flexDirection: 'column'
      }}>
        <div style={{ textAlign:'center', marginBottom:20 }}>
          <div style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:BLUE, fontWeight:700, marginBottom:8 }}>YOUTUBE</div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:28, color:'var(--text-pri)', letterSpacing:1 }}>PASTE VIDEO LINK</div>
        </div>

        <input
          autoFocus value={url}
          onChange={e => { setUrl(e.target.value); setErr(''); }}
          placeholder="https://youtube.com/watch?v=..."
          style={{ width:'100%', background:'var(--bg-total)', border:`1px solid ${err ? RED : 'var(--border)'}`, borderRadius:16, padding:'16px', color:'var(--text-pri)', fontFamily:"'Space Grotesk',sans-serif", fontSize:14, outline:'none', boxSizing:'border-box', transition:'all 0.18s', marginBottom:8 }}
          onFocus={e => e.target.style.borderColor = BLUE}
        />
        {err && <div style={{ fontSize:11, color:RED, marginBottom:16, paddingLeft:4 }}>{err}</div>}
        
        <button onClick={handleConfirm} style={{ width:'100%', background:BLUE, color:'#fff', border:'none', padding:16, borderRadius:16, fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:18, letterSpacing:2, cursor:'pointer', marginBottom:12, boxShadow:`0 8px 24px ${BLUE}44` }}>USE THIS VIDEO</button>
        <button onClick={onDismiss} style={{ width:'100%', background:'none', border:'none', color:'var(--text-sec)', padding:8, fontSize:13, fontWeight:700, cursor:'pointer', opacity:0.6 }}>Cancel</button>
      </div>
    </div>,
    document.body
  );
}

// ── Analysis Modal ────────────────────────────────────────────────────────────
function AnalysisModal({ duration, rounds, mediaSource, onSave, onDismiss }) {
  const { belt, comp, styles, nickname } = useApp();
  const [sessionTitle, setSessionTitle] = useState('');
  const [partner,      setPartner]      = useState('');
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');

  const compSummary   = Object.entries(comp).map(([k, v]) => `${k}: ${v}/10`).join(', ');
  const styleStr      = styles.length ? styles.join(', ') : 'general';
  const durationLabel = duration > 0 ? fmt(duration) : 'Imported';
  const weakest       = Object.entries(comp).sort((a, b) => a[1] - b[1])[0][0];

  const analyze = async () => {
    setError('');
    setLoading(true);

    const prompt = `You are an expert BJJ coach generating a realistic post-session analysis for a student.

Student profile:
- Name: ${nickname || 'the student'}
- Belt: ${belt || 'white'} belt
- Style preference: ${styleStr}
- Self-rated competency scores: ${compSummary}
- Weakest area: ${weakest}

Session details:
- Duration: ${durationLabel}
- Rounds: ${rounds}
- Partner: ${partner || 'unknown belt'}

Based on this profile, generate a realistic and specific analysis of what likely happened in a typical roll for this student. Focus on their weakest areas. Be direct and coach-like — name specific techniques, timestamps, and corrections.

Respond ONLY with valid JSON, no markdown, no preamble:
{
  "title": "short descriptive session name",
  "tags": ["${durationLabel}", "${rounds} round${rounds !== 1 ? 's' : ''}", "one BJJ style tag"],
  "missed": <integer>,
  "missedMoves": [
    { "move": "Exact Technique Name", "explain": "Specific moment with estimated timestamp + why it was available + drill to fix it." }
  ],
  "timeline": [
    { "time": "M:SS", "move": "What happened", "note": "one-line coaching note", "color": "#2d7a4f for success, #e8a020 for neutral, #c0392b for mistake or tap" }
  ]
}

Generate 3–5 missed moves and 7–10 timeline entries. Use real BJJ terminology.`;

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-3-5',
          max_tokens: 1200,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`API ${response.status}: ${errBody}`);
      }

      const data   = await response.json();
      const text   = data.content?.find(b => b.type === 'text')?.text || '';
      const clean  = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);

      const { day, month } = nowLabel();
      onSave({
        id:          Date.now(),
        day, month,
        title:       sessionTitle || parsed.title || 'Open Mat Session',
        tags:        parsed.tags  || [durationLabel, `${rounds} rounds`],
        missed:      parsed.missed ?? parsed.missedMoves?.length ?? 0,
        partner:     partner || 'Training Partner',
        missedMoves: parsed.missedMoves || [],
        timeline:    parsed.timeline    || [],
        aiGenerated: true,
        mediaSource: mediaSource || null,
      });
    } catch (err) {
      console.error('Analysis error:', err);
      setError(`Analysis failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const inp = { width:'100%', background:'var(--bg-total)', border:'1px solid var(--border)', borderRadius:10, padding:'12px 14px', color:'var(--text-pri)', fontFamily:"'Space Grotesk',sans-serif", fontSize:14, fontWeight:500, outline:'none', transition:'border-color 0.18s', boxSizing:'border-box' };
  const lbl = { fontSize:10, letterSpacing:2, textTransform:'uppercase', color:'var(--text-sec)', opacity:0.6, marginBottom:8, fontWeight:700 };

  return (
    <div style={{ 
      position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', backdropFilter:'blur(10px)',
      zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20
    }}>
      <div className="overlay-enter" style={{ 
        width:'100%', maxWidth:400, background:'var(--bg-card)', borderRadius:28, 
        padding:'30px 24px 34px', border:'1px solid var(--border)', 
        animation:'fadeUp 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28) both', 
        maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 50px rgba(0,0,0,0.5)',
        display: 'flex', flexDirection: 'column'
      }}>

        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:G, fontWeight:700, marginBottom:8 }}>
            {mediaSource?.type === 'youtube' ? 'YouTube Linked' : 'Session Ready'}
          </div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:32, color:'var(--text-pri)', letterSpacing:1, lineHeight:1 }}>AI ROLL ANALYSIS</div>
        </div>

        {/* Info Strip */}
        <div style={{ display:'flex', gap:12, marginBottom:20 }}>
          <div style={{ flex:1, background:'var(--bg-total)', border:'1px solid var(--border)', borderRadius:16, padding:'12px', textAlign:'center' }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:22, color:G }}>{durationLabel}</div>
            <div style={{ fontSize:9, letterSpacing:2, textTransform:'uppercase', color:'var(--text-sec)', opacity:0.6, fontWeight:700 }}>DURATION</div>
          </div>
          <div style={{ flex:1, background:'var(--bg-total)', border:'1px solid var(--border)', borderRadius:16, padding:'12px', textAlign:'center' }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:22, color:G }}>{rounds}</div>
            <div style={{ fontSize:9, letterSpacing:2, textTransform:'uppercase', color:'var(--text-sec)', opacity:0.6, fontWeight:700 }}>ROUNDS</div>
          </div>
        </div>

        {/* Profile pill — shows what AI is using */}
        <div style={{ background:'var(--accent)11', border:`1px solid ${G}33`, borderRadius:10, padding:'12px 14px', marginBottom:18 }}>
          <div style={{ fontSize:10, letterSpacing:2, textTransform:'uppercase', color:G, fontWeight:700, marginBottom:6 }}>Analyzing as</div>
          <div style={{ fontSize:13, color:'var(--text-sec)', lineHeight:1.6 }}>
            <span style={{ color:'var(--text-pri)', fontWeight:600 }}>{belt ? belt.charAt(0).toUpperCase()+belt.slice(1) : 'White'} belt</span>
            {' · '}Weakest: <span style={{ color:AMBER, fontWeight:600 }}>{weakest}</span>
            {' · '}Style: {styleStr}
          </div>
        </div>

        {/* Media preview */}
        {mediaSource?.type === 'blob' && (
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:10, letterSpacing:2, textTransform:'uppercase', color:G, fontWeight:700, marginBottom:8 }}>📹 Video Ready</div>
            <div style={{ borderRadius:12, overflow:'hidden', background:'#080808', border:'1px solid rgba(74,222,128,0.2)', aspectRatio:'16/9' }}>
              <video controls src={mediaSource.url} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
            </div>
            <div style={{ fontSize:11, color:'#333', marginTop:6 }}>Playback available this session only.</div>
          </div>
        )}

        {mediaSource?.type === 'youtube' && (
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:10, letterSpacing:2, textTransform:'uppercase', color:BLUE, fontWeight:700, marginBottom:8 }}>▶ YouTube Linked</div>
            <div style={{ borderRadius:12, overflow:'hidden', background:'#080808', border:'1px solid rgba(59,130,246,0.2)', aspectRatio:'16/9' }}>
              <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${mediaSource.id}`} title="Session Video" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{ display:'block' }} />
            </div>
          </div>
        )}

        {/* Optional fields */}
        <div style={{ marginBottom:14 }}>
          <p style={lbl}>Session Name <span style={{ color:'#333' }}>(optional)</span></p>
          <input style={inp} placeholder="e.g. Evening Open Mat" value={sessionTitle}
            onChange={e => setSessionTitle(e.target.value)}
            onFocus={e => e.target.style.borderColor = G}
            onBlur={e  => e.target.style.borderColor = '#1f1f1f'} />
        </div>

        <div style={{ marginBottom:20 }}>
          <p style={lbl}>Partner Belt <span style={{ color:'var(--text-sec)', opacity:0.4 }}>(optional)</span></p>
          <input style={inp} placeholder="e.g. Blue belt, 2 stripe" value={partner}
            onChange={e => setPartner(e.target.value)}
            onFocus={e => e.target.style.borderColor = G}
            onBlur={e  => e.target.style.borderColor = 'var(--border)'} />
        </div>

        {error && (
          <div style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:8, padding:'10px 14px', marginBottom:14, fontSize:13, color:RED }}>{error}</div>
        )}

        <button onClick={analyze} disabled={loading} style={{ 
          width:'100%', background:loading ? '#1A1C20' : G, color:loading ? '#444' : '#000', 
          border:'none', padding:18, borderRadius:16, 
          fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:20, 
          letterSpacing:2, cursor:loading ? 'not-allowed' : 'pointer', 
          transition:'all 0.18s', marginBottom:12, 
          display:'flex', alignItems:'center', justifyContent:'center', gap:10,
          boxShadow: loading ? 'none' : `0 8px 24px ${G}44`
        }}>
          {loading ? (
            <><span style={{ width:16, height:16, border:'2px solid #333', borderTopColor:G, borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block' }} />ANALYZING...</>
          ) : '⚡ START ANALYSIS'}
        </button>

        <button onClick={onDismiss} style={{ width:'100%', background:'none', border:'none', color:'var(--text-sec)', padding:8, fontSize:13, fontWeight:700, cursor:'pointer', opacity:0.6 }}>Discard Session</button>
        <div style={{ height: 10, flexShrink: 0 }} />
      </div>
    </div>
  );
}

// ── Main Rolls Component ──────────────────────────────────────────────────────
export default function Rolls() {
  const { sessions, addSession } = useApp();

  const [selected,     setSelected]    = useState(null);
  const [phase,        setPhase]       = useState('idle'); // idle | picking | recording | youtube | modal
  const [recSeconds,   setRecSeconds]  = useState(0);
  const [rounds,       setRounds]      = useState(1);
  const [savedDur,     setSavedDur]    = useState(0);
  const [mediaSource,  setMediaSource] = useState(null);
  const [camError,     setCamError]    = useState('');
  const [showMenu,     setShowMenu]    = useState(false);

  const timerRef      = useRef(null);
  const mediaRef      = useRef(null);
  const chunksRef     = useRef([]);
  const streamRef     = useRef(null);
  const viewfinderRef = useRef(null);
  const fileInputRef  = useRef(null);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
  }, []);

  useEffect(() => {
    if (phase === 'recording' && viewfinderRef.current && streamRef.current) {
      viewfinderRef.current.srcObject = streamRef.current;
    }
  }, [phase]);

  const stopStream = () => { streamRef.current?.getTracks().forEach(t => t.stop()); streamRef.current = null; };

  const handlePickCamera = async (facingMode) => {
    setCamError('');
    chunksRef.current = [];
    try {
      const stream   = await navigator.mediaDevices.getUserMedia({ video: { facingMode }, audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRef.current = recorder;
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setMediaSource({ type: 'blob', url: URL.createObjectURL(blob) });
        stopStream();
      };
      recorder.start(1000);
      setPhase('recording');
      setRecSeconds(0);
      timerRef.current = setInterval(() => setRecSeconds(s => s + 1), 1000);
    } catch {
      setCamError('Camera access denied — check your browser permissions.');
      setPhase('idle');
    }
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
    setSavedDur(recSeconds);
    setRecSeconds(0);
    if (mediaRef.current?.state !== 'inactive') mediaRef.current.stop();
    setPhase('modal');
  };

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaSource({ type: 'blob', url: URL.createObjectURL(file) });
    setSavedDur(0);
    setPhase('modal');
    e.target.value = '';
  };

  const handleYouTubeConfirm = (videoId) => {
    setMediaSource({ type: 'youtube', id: videoId });
    setSavedDur(0);
    setPhase('modal');
  };

  const handleSave = (session) => {
    addSession(session);
    setPhase('idle');
    setRounds(1);
    setMediaSource(null);
    setSelected(session);
  };

  const handleDismiss = () => {
    if (mediaSource?.type === 'blob') URL.revokeObjectURL(mediaSource.url);
    setMediaSource(null);
    setPhase('idle');
    setRounds(1);
    setSavedDur(0);
  };

  return (
    <div style={{ position:'relative' }}>
      <input ref={fileInputRef} type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" onChange={handleFileImport} style={{ display:'none' }} />

      <div style={{ padding:'20px 20px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:30, color:'var(--text-pri)', letterSpacing:1 }}>ROLL ANALYSIS</div>
          </div>
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowMenu(true)} 
              style={{ width:44, height:44, borderRadius:'50%', background:G, border:'none', color:'#000', fontSize:28, fontFamily:'sans-serif', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:`0 4px 12px ${G}44`, transition:'transform 0.2s', paddingBottom: 2 }}
              onMouseDown={e => e.currentTarget.style.transform='scale(0.95)'}
              onMouseUp={e => e.currentTarget.style.transform='scale(1)'}
            >+</button>
            
            {showMenu && createPortal(
              <div style={{ 
                position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', backdropFilter:'blur(10px)',
                zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20
              }}>
                <div className="overlay-enter" style={{ 
                  width:'100%', maxWidth:320, background:'var(--bg-card)', borderRadius:28, 
                  padding:'24px', border:'1px solid var(--border)', 
                  animation:'fadeUp 0.2s cubic-bezier(0.18, 0.89, 0.32, 1.28) both',
                  boxShadow:'0 20px 50px rgba(0,0,0,0.5)'
                }}>
                  <div style={{ textAlign:'center', marginBottom:20 }}>
                    <div style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:G, fontWeight:700, marginBottom:8 }}>NEW SESSION</div>
                    <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:22, color:'var(--text-pri)', letterSpacing:1 }}>START RECORDING</div>
                  </div>

                  <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    <div onClick={() => { setPhase('picking'); setShowMenu(false); }} style={{ padding:'16px', background:'var(--bg-total)', border:'1px solid var(--border)', borderRadius:16, cursor:'pointer', display:'flex', alignItems:'center', gap:14, transition:'all 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = G}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                    >
                      <span style={{ fontSize:22 }}>⏺</span>
                      <span style={{ fontWeight:700, color:'var(--text-pri)', fontSize:15 }}>Record Live Roll</span>
                    </div>

                    <div onClick={() => { fileInputRef.current.click(); setShowMenu(false); }} style={{ padding:'16px', background:'var(--bg-total)', border:'1px solid var(--border)', borderRadius:16, cursor:'pointer', display:'flex', alignItems:'center', gap:14, transition:'all 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = AMBER}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                    >
                      <span style={{ fontSize:22 }}>📂</span>
                      <span style={{ fontWeight:700, color:'var(--text-pri)', fontSize:15 }}>Import Video</span>
                    </div>

                    <div onClick={() => { setPhase('youtube'); setShowMenu(false); }} style={{ padding:'16px', background:'var(--bg-total)', border:'1px solid var(--border)', borderRadius:16, cursor:'pointer', display:'flex', alignItems:'center', gap:14, transition:'all 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = BLUE}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                    >
                      <span style={{ fontSize:22 }}>▶</span>
                      <span style={{ fontWeight:700, color:'var(--text-pri)', fontSize:15 }}>YouTube Link</span>
                    </div>
                  </div>

                  <button onClick={() => setShowMenu(false)} style={{ width:'100%', background:'none', border:'none', color:'var(--text-sec)', padding:12, fontSize:13, fontWeight:700, cursor:'pointer', opacity:0.6, marginTop:12 }}>Cancel</button>
                </div>
              </div>,
              document.body
            )}
          </div>
        </div>

        <div style={{ fontSize:14, letterSpacing:2, textTransform:'uppercase', color:'var(--text-sec)', fontWeight:800, marginBottom:16, borderBottom:'1px solid var(--border)', paddingBottom:8 }}>Roll log</div>

        {camError && <div style={{ fontSize:11, color:AMBER, marginBottom:16, padding:'8px 12px', background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.15)', borderRadius:8 }}>⚠ {camError}</div>}

        {sessions.map(session => (
          <div key={session.id} onClick={() => setSelected(session)} className="liquid-glass" style={{
            borderRadius:20, padding:'20px', marginBottom:12,
            cursor:'pointer', display:'flex', gap:14, alignItems:'flex-start',
            transition:'all 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28)',
            border:'1px solid var(--border)'
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = G}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <div style={{ textAlign:'center', minWidth:42 }}>
              <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:32, lineHeight:1, color:G }}>{session.day}</div>
              <div style={{ fontSize:10, letterSpacing:2, textTransform:'uppercase', color:'var(--text-sec)', opacity:0.6, fontWeight:800 }}>{session.month}</div>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:8 }}>
                <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:20, color:'var(--text-pri)', letterSpacing:0.5 }}>{session.title.toUpperCase()}</div>
                {session.aiGenerated && <span style={{ fontSize:9, letterSpacing:1.5, textTransform:'uppercase', padding:'3px 8px', background:G+'11', border:`1px solid ${G}33`, borderRadius:20, color:G, fontWeight:800 }}>AI ANALYZED</span>}
              </div>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
                {session.tags.map(t => <span key={t} style={{ fontSize:10, letterSpacing:1, textTransform:'uppercase', padding:'3px 10px', background:'var(--glass-bg)', border:'1px solid var(--glass-border)', borderRadius:20, color:'var(--text-sec)', opacity:0.8, fontWeight:700 }}>{t}</span>)}
              </div>
              <div style={{ fontSize:13, color:AMBER, display:'flex', alignItems:'center', gap:6, fontWeight:700, letterSpacing:0.3 }}>
                <span style={{fontSize:16}}>⚡</span> {session.missed} MISSED OPPORTUNITIES
              </div>
            </div>
            <span style={{ color:'var(--border)', fontSize:22, alignSelf:'center' }}>›</span>
          </div>
        ))}

        {/* Idle state moved to dropdown */}

        {/* ── RECORDING: immersive viewfinder ── */}
        {phase === 'recording' && createPortal(
          <div className="overlay-enter" style={{ 
            position:'fixed', inset:0, background:'#000', zIndex:10000, 
            display:'flex', flexDirection:'column', maxWidth:430, margin:'0 auto' 
          }}>
            <div style={{ position:'relative', flex:1, overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <video ref={viewfinderRef} autoPlay muted playsInline style={{ width:'100%', height:'100%', objectFit:'cover', position:'absolute', inset:0 }} />
              
              {/* Centered Top Indicators */}
              <div style={{ position:'absolute', top:60, left:0, right:0, display:'flex', flexDirection:'column', alignItems:'center', gap:8, zIndex:10 }}>
                <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(255,0,0,0.2)', backdropFilter:'blur(10px)', border:'1px solid rgba(255,0,0,0.3)', borderRadius:50, padding:'6px 14px' }}>
                  <span style={{ width:8, height:8, borderRadius:'50%', background:RED, display:'inline-block', animation:'pulse 1s ease infinite' }} />
                  <span style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color: '#fff', fontWeight:800 }}>RECORDING</span>
                </div>
                <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:52, color:G, letterSpacing:4, textShadow:'0 4px 20px rgba(0,0,0,0.5)' }}>{fmt(recSeconds)}</div>
              </div>

              {/* Centered Rounds Overlay (More 'Game' like) */}
              <div style={{ position:'absolute', bottom:160, left:0, right:0, display:'flex', flexDirection:'column', alignItems:'center', gap:10, zIndex:10 }}>
                <div style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'rgba(255,255,255,0.6)', fontWeight:800 }}>SESSION ROUNDS</div>
                <div style={{ display:'flex', alignItems:'center', gap:24, background:'rgba(255,255,255,0.05)', backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:100, padding:'8px 12px' }}>
                  <button onClick={() => setRounds(r => Math.max(1, r - 1))} style={{ width:44, height:44, borderRadius:'50%', background:'rgba(255,255,255,0.1)', border:'none', color:'#fff', fontSize:24, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s' }}>−</button>
                  <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:900, fontSize:40, color:'#fff', minWidth:40, textAlign:'center' }}>{rounds}</span>
                  <button onClick={() => setRounds(r => r + 1)} style={{ width:44, height:44, borderRadius:'50%', background:'rgba(255,255,255,0.1)', border:'none', color:'#fff', fontSize:24, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s' }}>+</button>
                </div>
              </div>
            </div>

            {/* Bottom Interaction Area */}
            <div style={{ padding:'30px 20px 60px', background:'linear-gradient(to top, #000, transparent)', position:'absolute', bottom:0, left:0, right:0, display:'flex', justifyContent:'center', zIndex:20 }}>
              <button 
                onClick={stopRecording} 
                className="liquid-glass"
                style={{ 
                  width:80, height:80, borderRadius:'50%', background:RED, border:`6px solid rgba(255,255,255,0.2)`, 
                  boxShadow:`0 0 30px ${RED}66`, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
                  transition:'all 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28)'
                }}
                onMouseDown={e => e.currentTarget.style.transform = 'scale(0.85)'}
                onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
              >
                <div style={{ width:24, height:24, background:'#fff', borderRadius:4 }} />
              </button>
            </div>

            {/* Cancel Button */}
            <button onClick={() => { stopStream(); setPhase('idle'); }} style={{ position:'absolute', top:56, right:20, background:'rgba(255,255,255,0.1)', border:'none', borderRadius:'50%', width:36, height:36, color:'#fff', fontWeight:900, fontSize:16, cursor:'pointer', zIndex:30 }}>×</button>
          </div>,
          document.body
        )}
      </div>

      {phase === 'picking'  && <CameraPickerSheet onPick={handlePickCamera} onDismiss={() => setPhase('idle')} />}
      {phase === 'youtube'  && <YouTubeLinkSheet onConfirm={handleYouTubeConfirm} onDismiss={() => setPhase('idle')} />}
      {selected             && <RollDetail session={selected} onBack={() => setSelected(null)} />}
      {phase === 'modal'    && <AnalysisModal duration={savedDur} rounds={rounds} mediaSource={mediaSource} onSave={handleSave} onDismiss={handleDismiss} />}
    </div>
  );
}

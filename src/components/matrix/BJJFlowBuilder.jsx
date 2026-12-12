import { useState, useMemo, useRef, useEffect, useCallback, createContext, useContext } from "react";
import { createPortal } from "react-dom";
import { useApp } from "../../context/AppContext";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { TRANSITIONS } from '../../data/flowTransitions';

// ─── Color system (Reactive) ──────────────────────────────────────────────────
import { DATA, CAT, SKILL_COL } from "../../data/techniques";

const TECH_VIDEOS = {
  // Submissions — Chokes
  1:  [
    { title: 'Perfect Rear Naked Choke – John Danaher', url: 'https://www.youtube.com/embed/l8-JI7NND3E' },
    { title: 'RNC Finishing Details – Marcelo Garcia', url: 'https://www.youtube.com/embed/ce_0XT1BBQA' }
  ],
  2:  [{ title: 'Guillotine Choke Details – Marcelo Garcia', url: 'https://www.youtube.com/embed/ce_0XT1BBQA' }],
  3:  [{ title: 'Arm-in Guillotine – Brian Glick', url: 'https://www.youtube.com/embed/pbawATId2RE' }],
  4:  [{ title: 'Anaconda Choke – Marcelo Garcia', url: 'https://www.youtube.com/embed/A4LQMLYJ9yo' }],
  5:  [{ title: 'D\'Arce Choke – Chewjitsu', url: 'https://www.youtube.com/embed/A_6S-z8tS7o' }],
  6:  [{ title: 'Triangle Choke from Guard', url: 'https://www.youtube.com/embed/pQ43Oy5k9yQ' }],
  7:  [{ title: 'Rear Triangle Choke – John Danaher', url: 'https://www.youtube.com/embed/ypC1N_BBTLQ' }],
  8:  [{ title: 'Bow and Arrow Choke – Bernardo Faria', url: 'https://www.youtube.com/embed/M2G_S9QG9H4' }],
  9:  [{ title: 'Clock Choke – Bernardo Faria', url: 'https://www.youtube.com/embed/-uB6zWf7h4E' }],
  10: [{ title: 'Baseball Bat Choke – Magid Hage', url: 'https://www.youtube.com/embed/k3GN886_CYE' }],
  11: [{ title: 'Ezekiel Choke – Roger Gracie', url: 'https://www.youtube.com/embed/w-KCxVQFMOU' }],
  12: [{ title: 'Loop Choke – Chewjitsu', url: 'https://www.youtube.com/embed/6L1A7_64-Jk' }],
  13: [
    { title: 'Von Flue Choke Mechanics – Chewjitsu', url: 'https://www.youtube.com/embed/LkgswsS78cs' },
    { title: 'Fix Your Von Flue Choke – Knight JJ', url: 'https://www.youtube.com/embed/oA_P5L6S6E8' },
    { title: 'The Guillotine Antidote – Coach Tom', url: 'https://www.youtube.com/embed/gT8G6jWlO9w' }
  ],
  14: [{ title: 'Peruvian Necktie – Knight JJ', url: 'https://www.youtube.com/embed/6k29iUqF5yU' }],
  15: [{ title: 'Japanese Necktie – Knight JJ', url: 'https://www.youtube.com/embed/GhsOYl-GXUk' }],
  16: [{ title: 'North-South Choke – Marcelo Garcia', url: 'https://www.youtube.com/embed/KdnEwvlWWm0' }],
  17: [{ title: 'Arm Triangle – Roger Gracie', url: 'https://www.youtube.com/embed/wrZCRBlAB3Y' }],
  18: [{ title: 'Paper Cutter Choke – Bernardo Faria', url: 'https://www.youtube.com/embed/f06f7K4J7kY' }],
  20: [{ title: 'The Twister – Eddie Bravo', url: 'https://www.youtube.com/embed/a9CgD8B0-lM' }],
  22: [{ title: 'Cross Collar Choke – Roger Gracie', url: 'https://www.youtube.com/embed/ce_0XT1BBQA' }],
  
  // Submissions — Joint Locks
  24: [{ title: 'Armbar from Guard – John Danaher', url: 'https://www.youtube.com/embed/pQ43Oy5k9yQ' }],
  25: [
    { title: 'Kimura from Closed Guard – Roy Dean', url: 'https://www.youtube.com/embed/Xl60Kx_29hU' },
    { title: 'Kimura Finishing Details – Chewjitsu', url: 'https://www.youtube.com/embed/dC_6pW_zK_Y' }
  ],
  26: [{ title: 'Americana Submission – Chewjitsu', url: 'https://www.youtube.com/embed/1v0UqUeL_x8' }],
  27: [{ title: 'Omoplata Setup & Finish – Bernardo Faria', url: 'https://www.youtube.com/embed/E5W95t_Y-gA' }],
  31: [{ title: 'Bicep Slicer Mechanics – Chewjitsu', url: 'https://www.youtube.com/embed/SpFaMe9vYXM' }],
  32: [{ title: 'Calf Slicer (10th Planet) – Chewjitsu', url: 'https://www.youtube.com/embed/BdrvbclxF6A' }],
  136:[{ title: 'The Buggy Choke – Ruotolo Brothers', url: 'https://www.youtube.com/embed/0_3YYrWEGoU' }],
  137:[{ title: 'The Aoki Lock – Brian Glick', url: 'https://www.youtube.com/embed/e77qj87R0P0' }],
  138:[{ title: 'Barataplata – Rafael Barata Freitas', url: 'https://www.youtube.com/embed/kYI9F2XG66w' }],
  139:[{ title: 'The Monoplata – Chewjitsu', url: 'https://www.youtube.com/embed/zfYaDZI0Vh0' }],
  140:[{ title: 'Banana Split – Brandon Mccaghren', url: 'https://www.youtube.com/embed/olGpwduTKxY' }],
  141:[{ title: 'Crotch Ripper – Brandon Mccaghren', url: 'https://www.youtube.com/embed/olGpwduTKxY' }],
  142:[{ title: 'Dead Orchard – Nathan Orchard', url: 'https://www.youtube.com/embed/pf9er1ivzX8' }],
  143:[{ title: 'Texas Cloverleaf – Dean Lister', url: 'https://www.youtube.com/embed/0-Z9L1J0W1E' }],
  144:[{ title: 'Crucifix Short Choke – Marcelo Garcia', url: 'https://www.youtube.com/embed/JPTc1fYiNh4' }],
  
  // Leg Locks & Entanglements
  33: [{ title: 'Heel Hook Fundamentals – Lachlan Giles', url: 'https://www.youtube.com/embed/ucAwPgTLSpQ' }],
  34: [{ title: 'Kneebar Finishing Details – Craig Jones', url: 'https://www.youtube.com/embed/v4lhLkKgVvU' }],
  35: [{ title: 'Toehold Mechanics – Dean Lister', url: 'https://www.youtube.com/embed/17SOoEeBn1w' }],
  36: [{ title: 'Straight Ankle Lock – Dean Lister', url: 'https://www.youtube.com/embed/qdtphNG6Ci8' }],
  37: [{ title: 'The Estima Lock – Braulio Estima', url: 'https://www.youtube.com/embed/dwoUiTFBEaM' }],
  38: [{ title: 'Inside Heel Hook – John Danaher', url: 'https://www.youtube.com/embed/iByvUzTk4Ko' }],
  39: [{ title: 'Outside Heel Hook – Gordon Ryan', url: 'https://www.youtube.com/embed/iByvUzTk4Ko' }],
  64: [{ title: '50/50 Position – Lachlan Giles', url: 'https://www.youtube.com/embed/ucAwPgTLSpQ' }],
  65: [{ title: 'Saddle / Honey Hole – Lachlan Giles', url: 'https://www.youtube.com/embed/d_W8pBw_n8k' }],
  66: [{ title: 'Ashi Garami – John Danaher', url: 'https://www.youtube.com/embed/iByvUzTk4Ko' }],
  131:[{ title: 'The Truck – Brandon Mccaghren', url: 'https://www.youtube.com/embed/olGpwduTKxY' }],

  // Guard Systems & Retention
  40: [{ title: 'Closed Guard Fundamentals – Roger Gracie', url: 'https://www.youtube.com/embed/kPZh0ZZyZj0' }],
  41: [{ title: 'Half Guard Essentials – Marcelo Garcia', url: 'https://www.youtube.com/embed/-GQp1B_RAzY' }],
  42: [{ title: 'Butterfly Guard – Marcelo Garcia', url: 'https://www.youtube.com/embed/0WG1MYvgXAM' }],
  43: [{ title: 'X-Guard System – Marcelo Garcia', url: 'https://www.youtube.com/embed/l5FkoXGMBFU' }],
  44: [{ title: 'Spider Guard Fundamentals – Romulo Barral', url: 'https://www.youtube.com/embed/nVqYbpiEwyE' }],
  45: [{ title: 'De La Riva Guard – Ricardo De La Riva', url: 'https://www.youtube.com/embed/-JXQW-lJpFc' }],
  46: [{ title: 'Reverse De La Riva – Miyao Brothers', url: 'https://www.youtube.com/embed/rhvfZc27erE' }],
  47: [{ title: 'Lasso Guard – Michael Langhi', url: 'https://www.youtube.com/embed/lrPNKFqdev4' }],
  48: [{ title: 'Worm Guard – Keenan Cornelius', url: 'https://www.youtube.com/embed/ZofVvwJcx4k' }],
  49: [{ title: 'Rubber Guard (Mission Control) – Eddie Bravo', url: 'https://www.youtube.com/embed/RJ7Iutti8cY' }],
  50: [{ title: 'Single Leg X-Guard – Marcelo Garcia', url: 'https://www.youtube.com/embed/uAjBy96dVpg' }],
  51: [{ title: 'Deep Half Guard – Jeff Glover', url: 'https://www.youtube.com/embed/WNXrZjz8nFU' }],
  52: [{ title: 'Guard Retention – John Danaher', url: 'https://www.youtube.com/embed/ce_0XT1BBQA' }],
  53: [{ title: 'The Lockdown – Eddie Bravo', url: 'https://www.youtube.com/embed/Y0D5lpXsf1U' }],
  54: [{ title: 'Collar-Sleeve Guard – Rafael Mendes', url: 'https://www.youtube.com/embed/yHdpRMZ1C6A' }],
  129:[{ title: 'Shin-to-Shin Guard – Michelle Nicolini', url: 'https://www.youtube.com/embed/LQDBm3nDwfc' }],
  130:[{ title: 'Quarter Guard (Ankle Trap) – Jeff Glover', url: 'https://www.youtube.com/embed/PhVY8wm6Af8' }],
  
  // Positional Control
  56: [{ title: 'Mount Control – Roger Gracie', url: 'https://www.youtube.com/embed/Wy6Si0FuQaU' }],
  57: [{ title: 'Back Mount – Marcelo Garcia', url: 'https://www.youtube.com/embed/-Htqm0ACI4U' }],
  58: [{ title: 'Side Control Essentials – Saulo Ribeiro', url: 'https://www.youtube.com/embed/iZAs-ZrjsdQ' }],
  59: [{ title: 'North-South Control – Marcelo Garcia', url: 'https://www.youtube.com/embed/VkI7wuhN2Ps' }],
  60: [{ title: 'Knee on Belly – Leandro Lo', url: 'https://www.youtube.com/embed/1Kfn0FA5hHo' }],
  61: [{ title: 'The Crucifix – Garry Tonon', url: 'https://www.youtube.com/embed/npUrHml3hHk' }],
  62: [{ title: 'Body Triangle – Gordon Ryan', url: 'https://www.youtube.com/embed/8JwxpgWGsFU' }],
  63: [{ title: 'Turtle Position – Keenan Cornelius', url: 'https://www.youtube.com/embed/ZofVvwJcx4k' }],
  132:[{ title: 'The Crab Ride – Mikey Musumeci', url: 'https://www.youtube.com/embed/EWZ7DW7ZM7I' }],
  133:[{ title: 'S-Mount Position – Roger Gracie', url: 'https://www.youtube.com/embed/b_1U3br_mOM' }],
  134:[{ title: 'Kesa-Gatame (Scarf Hold) – Ronda Rousey', url: 'https://www.youtube.com/embed/G6DqE_0A5uQ' }],
  135:[{ title: 'Reverse Kesa-Gatame – Saulo Ribeiro', url: 'https://www.youtube.com/embed/murmN5spY4s' }],

  // Sweeps & Reversals
  67: [{ title: 'Hip Bump Sweep – Demian Maia', url: 'https://www.youtube.com/embed/FOf6E7A9Z7s' }],
  68: [{ title: 'Scissor Sweep – Bernardo Faria', url: 'https://www.youtube.com/embed/fTxrekgy_4g' }],
  69: [{ title: 'Flower Sweep – Bernardo Faria', url: 'https://www.youtube.com/embed/nxCusnvjhB0' }],
  70: [{ title: 'Butterfly Sweep – Marcelo Garcia', url: 'https://www.youtube.com/embed/nYdoNA38q30' }],
  71: [{ title: 'The Berimbolo – Mendes Brothers', url: 'https://www.youtube.com/embed/83x6qPltSv4' }],
  72: [{ title: 'X-Guard Sweep – Marcelo Garcia', url: 'https://www.youtube.com/embed/m-ueyJXiShY' }],
  73: [{ title: 'Tripod & Sickle Sweeps – Cobrinha', url: 'https://www.youtube.com/embed/E9a-2I_RkM8' }],
  74: [{ title: 'Electric Chair Sweep – Eddie Bravo', url: 'https://www.youtube.com/embed/CXBQ-_z8dsE' }],
  75: [{ title: 'Waiter Sweep – Jake Mackenzie', url: 'https://www.youtube.com/embed/UuYuorLD154' }],
  79: [{ title: 'Tripod Sweep – Rubens Charles', url: 'https://www.youtube.com/embed/E9a-2I_RkM8' }],
  145:[{ title: 'Balloon Sweep (Overhead) – Bernardo Faria', url: 'https://www.youtube.com/embed/Psqf50I9Xf0' }],
  146:[{ title: 'Kiss of the Dragon (Reverse DLR) – Mikey Musumeci', url: 'https://www.youtube.com/embed/JgzY8OA9LmE' }],
  147:[{ title: 'Helicopter Sweep – Royler Gracie', url: 'https://www.youtube.com/embed/V12Yy6J7C3A' }],
  
  // Guard Passing System
  80: [{ title: 'Torreando Pass – Leandro Lo', url: 'https://www.youtube.com/embed/1uJU1egPrLs' }],
  81: [{ title: 'Knee Slice Pass – JT Torres', url: 'https://www.youtube.com/embed/F1Nd4MmLuDk' }],
  82: [{ title: 'Over-Under Pass – Bernardo Faria', url: 'https://www.youtube.com/embed/4hAY12ghrGk' }],
  83: [{ title: 'Double Under Pass – Bernardo Faria', url: 'https://www.youtube.com/embed/fzQBlzJCpB4' }],
  84: [{ title: 'Leg Drag Pass – Mendes Brothers', url: 'https://www.youtube.com/embed/9CkRlTtnYOk' }],
  85: [{ title: 'Smash Pass (Pressure Passing) – Rodolfo Vieira', url: 'https://www.youtube.com/embed/7jRK3PrBekg' }],
  88: [{ title: 'Headquarters Position – Brian Glick', url: 'https://www.youtube.com/embed/svfr3lXB2yw' }],
  90: [{ title: 'Long Step Pass – Leandro Lo', url: 'https://www.youtube.com/embed/F1Nd4MmLuDk' }],
  150:[{ title: 'Body Lock Pass – Lachlan Giles', url: 'https://www.youtube.com/embed/oF0nU7X-2-s' }],
  151:[{ title: 'Float Pass – Gordon Ryan Study', url: 'https://www.youtube.com/embed/KQY6n4zE8ys' }],
  152:[{ title: 'Folding Pass – Bernardo Faria', url: 'https://www.youtube.com/embed/O-L2N17L9K8' }],
  153:[{ title: 'Backstep Pass – Marcelo Garcia', url: 'https://www.youtube.com/embed/j-h5D9m5e_o' }],
  154:[{ title: 'Leg Pin (Staple) Pass – Ruotolo Brothers', url: 'https://www.youtube.com/embed/hXpD-C9fXG4' }],
  
  // Takedowns & Throws
  92: [{ title: 'Double Leg Takedown – Henry Cejudo', url: 'https://www.youtube.com/embed/lqkEcCtzI0U' }],
  93: [{ title: 'Single Leg Takedown – Marcelo Garcia', url: 'https://www.youtube.com/embed/KEp8AyZ8rEE' }],
  95: [{ title: 'Arm Drag to Back – Marcelo Garcia', url: 'https://www.youtube.com/embed/-Htqm0ACI4U' }],
  96: [{ title: 'Snap Down Mechanics – Frank Mir', url: 'https://www.youtube.com/embed/VkI7wuhN2Ps' }],
  97: [{ title: 'Osoto Gari – Travis Stevens', url: 'https://www.youtube.com/embed/f9urF0uIYi8' }],
  98: [{ title: 'Seoi Nage – Mike Swain', url: 'https://www.youtube.com/embed/SGHQrj09O-g' }],
  99: [{ title: 'Uchi Mata – Sampson Judo', url: 'https://www.youtube.com/embed/XBYFsesDNm4' }],
  100:[{ title: 'O-Goshi (Hip Throw) Essentials', url: 'https://www.youtube.com/embed/SGHQrj09O-g' }],
  148:[{ title: 'Sumi Gaeshi – Travis Stevens', url: 'https://www.youtube.com/embed/jPQHKQkEVFQ' }],
  149:[{ title: 'Tomoe Nage – Shintaro Higashi', url: 'https://www.youtube.com/embed/-zJugf_j72A' }],
  155:[{ title: 'Russian Tie (2-on-1) – Cary Kolat', url: 'https://www.youtube.com/embed/V2wE_6tP0Q' }],
  156:[{ title: 'Fireman\'s Carry – Cary Kolat', url: 'https://www.youtube.com/embed/Kth0Uqo5ygY' }],
  157:[{ title: 'Ankle Pick – Cary Kolat', url: 'https://www.youtube.com/embed/P5p4x4y7W74' }],
  158:[{ title: 'Lateral Drop – Cary Kolat', url: 'https://www.youtube.com/embed/oU11b-zY6pQ' }],
  159:[{ title: 'Mat Return (Wrestling) – Roll Out Mat', url: 'https://www.youtube.com/embed/lZjnTJGIVEs' }],
  160:[{ title: 'Tai Otoshi – Shintaro Higashi', url: 'https://www.youtube.com/embed/09pVWHzOpOw' }],
  
  // Escapes & Recovery
  104:[{ title: 'Bridge & Roll Escape Mechanics', url: 'https://www.youtube.com/embed/uAjBy96dVpg' }],
  105:[{ title: 'Elbow-Knee Escape – Brandon Mccaghren', url: 'https://www.youtube.com/embed/SYel-mVSMAI' }],
  106:[{ title: 'Side Control Escape – Rickson Gracie', url: 'https://www.youtube.com/embed/q7ZpVklyhw8' }],
  107:[{ title: 'Back Escape – Gordon Ryan', url: 'https://www.youtube.com/embed/RscLPT0F-DE' }],
  108:[{ title: 'The Granby Roll – Lachlan Giles', url: 'https://www.youtube.com/embed/61unSJ7vu4I' }],
  109:[{ title: 'Hitchhiker Escape – The Grappling Academy', url: 'https://www.youtube.com/embed/fMK5Gj-TFe8' }],
  161:[{ title: 'Kipping Escape – Brian Glick (Danaher System)', url: 'https://www.youtube.com/embed/zZvC5BVY0ms' }],
  162:[{ title: 'Running Man / Ghost Escape – Brian Peterson', url: 'https://www.youtube.com/embed/6ZKFobk8vOQ' }],
  163:[{ title: 'Heel Slip (Late Stage Defense) – Craig Jones', url: 'https://www.youtube.com/embed/DrjbaXt-nTo' }],
  164:[{ title: 'Takedown Defense (Sprawl) – Chael Sonnen', url: 'https://www.youtube.com/embed/yvP578t3uRE' }],
};

function buildGraph() {
  const byName = {};
  DATA.forEach(t => { byName[t.name.toLowerCase()] = t.id; });
  const adj = {};
  DATA.forEach(t => { adj[t.id] = []; });
  DATA.forEach(t => {
    (t.related_techniques || []).forEach(r => {
      const rid = byName[r.toLowerCase()];
      if (rid && rid !== t.id && !adj[t.id].includes(rid)) {
        adj[t.id].push(rid);
        if (!adj[rid].includes(t.id)) adj[rid].push(t.id);
      }
    });
  });
  return adj;
}

// ─── Context ──────────────────────────────────────────────────────────────────
const Ctx = createContext(null);
const useA = () => useContext(Ctx);

function Provider({ children }) {
  const [store, setStore] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tg_v4")) || { techs: {}, flows: [], belt: "" }; }
    catch { return { techs: {}, flows: [], belt: "" }; }
  });
  const set = fn => setStore(p => {
    const n = typeof fn === "function" ? fn(p) : fn;
    try { localStorage.setItem("tg_v4", JSON.stringify(n)); } catch { }
    return n;
  });
  const rate = (id, prof, status, nc, ne) => set(p => ({ 
    ...p, 
    techs: { 
      ...p.techs, 
      [id]: { proficiency: prof, status, notesCovered: nc || "", notesExtra: ne || "" } 
    } 
  }));
  const saveFlow = (name, path) => set(p => ({ ...p, flows: [...p.flows, { id: Date.now() + "", name, path, createdAt: new Date().toISOString() }] }));
  const delFlow = fid => set(p => ({ ...p, flows: p.flows.filter(f => f.id !== fid) }));
  const setBelt = belt => set(p => ({ ...p, belt }));
  return <Ctx.Provider value={{ store, rate, saveFlow, delFlow, setBelt }}>{children}</Ctx.Provider>;
}

// ─── Diamond canvas geometry ──────────────────────────────────────────────────
// 4 slots at diagonal positions — verified to fit 390pt iPhone with 136pt cards
const D_R = 150;  // center → spoke
const D_GR = 150;  // spoke  → ghost (same as D_R for perfect diamond grid)
const CW = 162;  // center card width
const SW = 136;  // spoke card width
const GW = 84;   // ghost card width

// Diagonal diamond: top-right, bottom-right, bottom-left, top-left
const D4 = [315, 45, 135, 225];

function dXY(deg, r) {
  const rad = (deg * Math.PI) / 180;
  return { x: Math.cos(rad) * r, y: Math.sin(rad) * r };
}

// Ghost directions per spoke (the 3 outward corners of the diamond grid)
const GDIRS = {
  315: [45, 315, 225],
  45: [135, 45, 315],
  135: [225, 135, 45],
  225: [315, 225, 135]
};

// ─── NodeAt ───────────────────────────────────────────────────────────────────
function NodeAt({ dx, dy, z, delay, noFade, onClick, children }) {
  return (
    <div onClick={onClick} style={{
      position: "absolute", left: "50%", top: "50%",
      transform: `translate(calc(-50% + ${Math.round(dx)}px), calc(-50% + ${Math.round(dy)}px))`,
      zIndex: z || 4,
      cursor: onClick ? "pointer" : "default",
      WebkitTapHighlightColor: "transparent",
      userSelect: "none",
      animation: noFade ? "none" : `nFade 0.22s ease ${delay || 0}ms both`,
    }}>
      {children}
    </div>
  );
}

// Opposite angle map for the 4 diamond positions
const OPP_ANGLE = { 315: 135, 45: 225, 135: 315, 225: 45 };

// ─── Diamond Canvas ───────────────────────────────────────────────────────────
// Dead-zone: below this distance, pointer-up counts as a tap not a drag
const DRAG_DEAD = 8;

function DiamondCanvas({ focusId, fromId, fromAngle, path, adj, byId, store, onNavigate, onOpenDetail, onTogglePath }) {
  const [slideOut, setSlideOut] = useState(null);

  // ── Free-pan state ──
  const panOffsetRef = useRef({ x: 0, y: 0 });
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, dx: 0, dy: 0, pointerId: null, didDrag: false });
  const [liveDrag, setLiveDrag] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleNavigate = (nbId, angle) => {
    if (slideOut) return;
    // Reset pan before navigating
    panOffsetRef.current = { x: 0, y: 0 };
    setPanOffset({ x: 0, y: 0 });
    setLiveDrag({ x: 0, y: 0 });
    const p = dXY(angle, D_R);
    setSlideOut({ x: p.x, y: p.y, id: nbId });
    setTimeout(() => onNavigate(nbId, angle), 350);
  };

  const tech = byId[focusId];
  if (!tech) return null;

  const col = catColor(tech);
  const allNbrs = (adj[focusId] || []).map(id => byId[id]).filter(Boolean);

  const fromNode = fromId ? byId[fromId] : null;
  const fromSlotIdx = fromAngle != null ? D4.indexOf(OPP_ANGLE[fromAngle]) : -1;
  const slots = [null, null, null, null];
  if (fromNode && fromSlotIdx >= 0) slots[fromSlotIdx] = fromNode;
  const others = allNbrs.filter(nb => nb.id !== (fromId || -1));
  let oi = 0;
  for (let i = 0; i < 4; i++) {
    if (!slots[i] && oi < others.length) slots[i] = others[oi++];
  }
  const spokes = slots.filter(Boolean);
  const extraN = allNbrs.length - spokes.length;

  const SC = 600;
  const SVG_SIZE = 1200;

  // ── Pointer handlers ──
  const onPointerDown = useCallback((e) => {
    if (slideOut || dragRef.current.active) return;
    dragRef.current = {
      active: true, startX: e.clientX, startY: e.clientY,
      dx: 0, dy: 0, pointerId: e.pointerId, didDrag: false,
    };
  }, [slideOut]);

  const onPointerMove = useCallback((e) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    d.dx = dx; d.dy = dy;
    if (Math.sqrt(dx * dx + dy * dy) > DRAG_DEAD) d.didDrag = true;
    if (!d.didDrag) return;
    e.preventDefault();
    setLiveDrag({ x: dx, y: dy });
  }, []);

  const onPointerUp = useCallback((e) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    d.active = false;
    const wasDrag = d.didDrag;
    d.didDrag = false;
    if (!wasDrag) { setLiveDrag({ x: 0, y: 0 }); return; }
    // Commit pan — canvas stays where user left it
    const nx = panOffsetRef.current.x + d.dx;
    const ny = panOffsetRef.current.y + d.dy;
    panOffsetRef.current = { x: nx, y: ny };
    setPanOffset({ x: nx, y: ny });
    setLiveDrag({ x: 0, y: 0 });
  }, []);

  const onPointerCancel = useCallback((e) => {
    const d = dragRef.current;
    if (d.pointerId === e.pointerId) {
      d.active = false; d.didDrag = false;
      setLiveDrag({ x: 0, y: 0 });
    }
  }, []);

  const totalPanX = slideOut ? -slideOut.x : panOffset.x + liveDrag.x;
  const totalPanY = slideOut ? -slideOut.y : panOffset.y + liveDrag.y;

  return (
    <div ref={containerRef}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}
      style={{ position: "absolute", inset: 0, overflow: "hidden", touchAction: "none" }}
    >
      {/* Inner pannable world */}
      <div style={{
        position: "absolute", left: 0, top: 0, right: 0, bottom: 0,
        transition: slideOut ? "transform 0.35s cubic-bezier(0.25,0.8,0.25,1)" : "none",
        transform: `translate(${totalPanX}px, ${totalPanY}px)`,
      }}>

        {/* Dot grid — tiles infinitely */}
        <div style={{
          position: "absolute", inset: "-200%",
          backgroundImage: "radial-gradient(circle, var(--text-pri) 0.8px, transparent 0.8px)",
          backgroundSize: "24px 24px",
          pointerEvents: "none",
          opacity: 0.1,
        }} />

        {/* Pre-compute ghost layout for lines and cards */}
        {(() => {
          const ghostLayout = [];
          const usedPos = new Set();
          const drawnIds = new Set();
          usedPos.add("0,0");
          usedPos.add("0,210");
          slots.forEach((s, i) => {
            if (s) {
              const p = dXY(D4[i], D_R);
              usedPos.add(`${Math.round(p.x / 10) * 10},${Math.round(p.y / 10) * 10}`);
              drawnIds.add(s.id);
            }
          });
          slots.forEach((nb, i) => {
            if (!nb) return;
            const { x: sx, y: sy } = dXY(D4[i], D_R);
            const availGhosts = (adj[nb.id] || []).filter(gid => gid !== focusId && !drawnIds.has(gid));
            availGhosts.forEach(gtCode => {
              let found = false;
              let ring = 1;
              while (!found && ring < 12) {
                for (let d = 0; d < 3; d++) {
                  const ga = GDIRS[D4[i]][d];
                  const { x: gx, y: gy } = dXY(ga, D_GR * ring);
                  const px = Math.round((sx + gx) / 10) * 10;
                  const py = Math.round((sy + gy) / 10) * 10;
                  const posKey = `${px},${py}`;
                  if (!usedPos.has(posKey)) {
                    usedPos.add(posKey);
                    drawnIds.add(gtCode);
                    ghostLayout.push({ spIndex: i, spId: nb.id, gtCode, ga, px, py, sx, sy });
                    found = true;
                    break;
                  }
                }
                if (!found) ring++;
              }
            });
          });

          return (
            <>
              {/* SVG lines */}
              <svg style={{
                position: "absolute", left: "50%", top: "50%",
                width: SVG_SIZE, height: SVG_SIZE, transform: "translate(-50%, -50%)",
                pointerEvents: "none", zIndex: 1,
                opacity: slideOut ? 0 : 1, transition: "opacity 0.25s"
              }}>
                <defs>
                  <radialGradient id="rfade7" cx="50%" cy="50%" r="50%">
                    <stop offset="30%" stopColor="#fff" stopOpacity="1" />
                    <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                  </radialGradient>
                  <mask id="rmask7"><rect width={SVG_SIZE} height={SVG_SIZE} fill="url(#rfade7)" /></mask>
                </defs>
                <g mask="url(#rmask7)">
                  <circle cx={SC} cy={SC} r="54" fill="none" stroke={col} strokeWidth="1" strokeOpacity="0.18" />
                  <circle cx={SC} cy={SC} r="36" fill="none" stroke={col} strokeWidth="0.5" strokeOpacity="0.08" />
                  {spokes.length === 4 && (() => {
                    const pts = D4.map(a => { const { x, y } = dXY(a, D_R); return `${SC + x},${SC + y}`; }).join(" ");
                    return <polygon points={pts} fill="none" stroke="#1d1d1d" strokeWidth="1" strokeDasharray="6 6" />;
                  })()}
                  {slots.map((nb, i) => {
                    if (!nb) return null;
                    const { x, y } = dXY(D4[i], D_R);
                    const ip = path.includes(nb.id);
                    return (
                      <line key={`cl-${nb.id}`}
                        x1={SC} y1={SC} x2={SC + x} y2={SC + y}
                        stroke={ip ? catColor(nb) : "#282828"}
                        strokeWidth={ip ? 2.5 : 1.5}
                        strokeDasharray={ip ? "none" : "8 5"}
                        strokeOpacity={ip ? 0.9 : 1}
                      />
                    );
                  })}
                  {ghostLayout.map((g) => (
                    <line key={`gl-${g.spId}-${g.gtCode}`}
                      x1={SC + g.sx} y1={SC + g.sy} x2={SC + g.px} y2={SC + g.py}
                      stroke="var(--border)" strokeWidth="1" strokeDasharray="4 5" strokeOpacity="0.6"
                    />
                  ))}
                </g>
              </svg>

              {/* Ghost cards */}
              {ghostLayout.map((g, gi) => {
                const gt = byId[g.gtCode];
                if (!gt) return null;
                const gc = catColor(gt);
                return (
                  <NodeAt key={`g-${g.spId}-${g.gtCode}`} dx={g.px} dy={g.py} z={2} delay={g.spIndex * 40 + gi * 20 + 180}
                    onClick={e => { e.stopPropagation(); if (!dragRef.current.didDrag) handleNavigate(gt.id, g.ga); }}>
                    <div style={{
                      width: GW, padding: "6px 9px", boxSizing: "border-box",
                      background: 'var(--bg-card)', border: `1px solid var(--border)`, borderRadius: 8,
                      opacity: slideOut ? 0 : 1, overflow: "hidden", transition: "opacity 0.25s"
                    }}>
                      <div style={{
                        fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, fontWeight: 700,
                        color: 'var(--text-pri)', whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                      }}>{gt.name}</div>
                      <div style={{
                        fontSize: 8, color: gc, fontWeight: 700, textTransform: "uppercase",
                        letterSpacing: "0.05em", marginTop: 1
                      }}>{gt.subcategory}</div>
                    </div>
                  </NodeAt>
                );
              })}
            </>
          );
        })()}

        {/* Spoke cards */}
        {slots.map((nb, i) => {
          if (!nb) return null;
          const { x, y } = dXY(D4[i], D_R);
          const nbCol = catColor(nb);
          const inPath = path.includes(nb.id);
          const isFrom = nb.id === fromId;
          const prof = store.techs?.[nb.id]?.proficiency || 0;
          const isClicked = slideOut && slideOut.id === nb.id;
          const op = (slideOut && !isClicked) ? 0 : 1;
          return (
            <NodeAt key={`s-${nb.id}`} dx={x} dy={y} z={5} delay={i * 45} noFade={isFrom}
              onClick={slideOut ? null : (e => { e.stopPropagation(); if (!dragRef.current.didDrag) handleNavigate(nb.id, D4[i]); })}>
              <div style={{
                width: SW, boxSizing: "border-box",
                opacity: op, transition: "opacity 0.25s",
                background: inPath ? `${nbCol}1a` : isFrom ? 'var(--bg-card)' : 'var(--bg-card)',
                border: `1.5px solid ${inPath ? nbCol : isFrom ? 'var(--border)' : 'var(--border)'}`,
                borderRadius: 12, padding: "10px 12px",
                boxShadow: inPath ? `0 0 0 2px ${nbCol}28,0 6px 24px #000b` : "0 4px 18px #000a",
                position: "relative", overflow: "hidden",
              }}>
                <div style={{
                  fontFamily: "'Barlow Condensed',sans-serif", fontSize: 14, fontWeight: 700,
                  color: 'var(--text-pri)', lineHeight: 1.2, marginBottom: 3,
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                }}>{nb.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{
                    fontSize: 9, color: nbCol, fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.06em", overflow: "hidden", textOverflow: "ellipsis",
                    whiteSpace: "nowrap", maxWidth: 86,
                  }}>{nb.subcategory}</span>
                  {prof > 0 && (
                    <span style={{
                      marginLeft: "auto", fontSize: 10, fontWeight: 800,
                      color: profColor(prof), fontFamily: "'Barlow Condensed',sans-serif", flexShrink: 0
                    }}>{prof}</span>
                  )}
                </div>
                <div style={{
                  position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
                  fontSize: 10, color: nbCol, opacity: isFrom ? 0.2 : 0.4, pointerEvents: "none",
                }}>{isFrom ? "‹" : "›"}</div>
              </div>
            </NodeAt>
          );
        })}

        {extraN > 0 && (
          <NodeAt dx={0} dy={D_R + 48} z={3} delay={240}>
            <div style={{ textAlign: "center", opacity: slideOut ? 0 : 1, transition: "opacity 0.25s" }}>
              <span style={{ fontSize: 11, color: 'var(--text-sec)', fontFamily: "'DM Sans',sans-serif" }}>
                +{extraN} more · tap Details to see all
              </span>
            </div>
          </NodeAt>
        )}

        {/* Center card */}
        <NodeAt dx={0} dy={0} z={10} delay={0} noFade={fromId != null}
          onClick={slideOut ? null : () => { if (!dragRef.current.didDrag) onOpenDetail(focusId); }}>
          <div style={{
            position: "absolute", inset: -14, borderRadius: 26,
            border: `1.5px solid ${col}`, animation: "cPulse 2.8s ease-out infinite",
            pointerEvents: "none"
          }} />
          <div style={{
            width: CW, background: 'var(--bg-card)', border: `2px solid ${col}`,
            borderRadius: 16, overflow: "hidden",
            boxShadow: `0 0 0 4px ${col}12,0 8px 40px #000e`,
          }}>
            <div style={{ padding: "12px 14px 12px" }}>
              <div style={{
                fontFamily: "'Barlow Condensed',sans-serif",
                fontSize: 20, fontWeight: 700, color: 'var(--text-pri)', lineHeight: 1.15, marginBottom: 5
              }}>{tech.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <span style={{ fontSize: 10, color: col, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {tech.category}
                </span>
                <span style={{ width: 3, height: 3, borderRadius: "50%", background: 'var(--border)', flexShrink: 0 }} />
                <span style={{ fontSize: 10, color: 'var(--text-sec)' }}>{tech.skill_level}</span>
                {(store.techs?.[focusId]?.proficiency || 0) > 0 && (
                  <span style={{
                    marginLeft: "auto", fontSize: 11, fontWeight: 800,
                    color: profColor(store.techs[focusId].proficiency),
                    fontFamily: "'Barlow Condensed',sans-serif"
                  }}>{store.techs[focusId].proficiency}/10</span>
                )}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-sec)', marginBottom: 12, fontFamily: "'DM Sans',sans-serif" }}>
                {allNbrs.length} link{allNbrs.length !== 1 && 's'}
              </div>
              {(store.techs?.[focusId]?.proficiency || 0) > 0 && (
                <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: "hidden", marginBottom: 10 }}>
                  <div style={{
                    height: "100%", width: `${(store.techs[focusId].proficiency || 0) * 10}%`,
                    background: col, opacity: 0.6, borderRadius: 2
                  }} />
                </div>
              )}
              <div style={{ display: "flex", gap: 6, alignItems: "stretch" }}>
                <div style={{
                  flex: 1, textAlign: "center", padding: "8px 0", borderRadius: 8,
                  background: `${col}22`, fontSize: 11, fontWeight: 700, color: col,
                  fontFamily: "'DM Sans',sans-serif"
                }}>Info ›</div>
                <div onClick={(e) => { e.stopPropagation(); if (onTogglePath) onTogglePath(focusId); }}
                  style={{
                  width: 32, borderRadius: 8, background: path.includes(focusId) ? col : 'var(--bg-card)',
                  color: path.includes(focusId) ? 'var(--bg-card)' : 'var(--text-sec)', fontSize: 16,
                  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
                  transition: "background 0.2s, color 0.2s"
                }}>
                  {path.includes(focusId) ? "✓" : "＋"}
                </div>
              </div>
            </div>
          </div>
        </NodeAt>

        <style>{`
          @keyframes nFade  { from{opacity:0} to{opacity:1} }
          @keyframes cPulse { 0%{opacity:.18;transform:scale(1)} 60%{opacity:0;transform:scale(1.18)} 100%{opacity:0} }
        `}</style>
      </div>

      {/* Re-center button */}
      {(Math.abs(panOffset.x) > 30 || Math.abs(panOffset.y) > 30) && !slideOut && (
        <button onClick={() => { panOffsetRef.current = { x: 0, y: 0 }; setPanOffset({ x: 0, y: 0 }); }}
          style={{
            position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)",
            zIndex: 20, background: 'var(--bg-card)', border: `1px solid var(--border)`,
            borderRadius: 20, padding: "6px 16px", cursor: "pointer",
            fontSize: 11, color: 'var(--text-sec)', fontFamily: "'DM Sans',sans-serif", fontWeight: 600,
            boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", gap: 6,
          }}>
          <span style={{ fontSize: 14 }}>◎</span> Re-center
        </button>
      )}
    </div>
  );
}



// ─── Tooltip Hint ─────────────────────────────────────────────────────────────
function TooltipHint({ text }) {
  const [visible, setVisible] = useState(false);
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <div
        onClick={() => setVisible(v => !v)}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        style={{
          width: 22, height: 22, borderRadius: "50%",
          background: 'var(--bg-card)', border: "1px solid #252525",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, color: 'var(--text-sec)', cursor: "pointer",
          fontFamily: "'DM Sans',sans-serif", fontWeight: 700,
          flexShrink: 0, userSelect: "none",
        }}
      >ⓘ</div>
      {visible && (
        <div style={{
          position: "absolute", bottom: "calc(100% + 8px)", right: 0,
          background: 'var(--border)', border: `1px solid var(--border)`,
          borderRadius: 10, padding: "8px 12px",
          fontSize: 11, color: 'var(--text-sec)', fontFamily: "'DM Sans',sans-serif",
          whiteSpace: "nowrap", pointerEvents: "none", zIndex: 50,
          boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
        }}>
          {text}
          <div style={{
            position: "absolute", bottom: -5, right: 8,
            width: 8, height: 8, background: 'var(--border)',
            border: `1px solid var(--border)`, borderTop: "none", borderLeft: "none",
            transform: "rotate(45deg)",
          }} />
        </div>
      )}
    </div>
  );
}

// ─── Path Builder ─────────────────────────────────────────────────────────────
// Redesigned: shows chain with step numbers, visual progress bar,
// inline add/remove per node, and a clear "Build your flow" CTA
function PathBuilder({ path, byId, focusId, onTap, onRemove, onAddFocus, focusInPath, onSave }) {
  const scrollRef = useRef();

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
  }, [path.length]);

  const isEmpty = path.length === 0;

  return (
    <div style={{
      background: "var(--bg-card)",
      borderTop: `1px solid var(--border)`,
      flexShrink: 0,
    }}>
      {isEmpty ? (
        /* Empty state — compact tooltip icon only */
        <div style={{
          padding: "8px 14px",
          display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8,
        }}>
          <TooltipHint text="Tap + Flow in the header to chain techniques into your game plan" />
        </div>
      ) : (
        <div>
          {/* Progress bar */}
          <div style={{ height: 2, background: 'var(--bg-card)' }}>
            <div style={{
              height: "100%",
              width: `${Math.min(path.length * 14, 100)}%`,
              background: "linear-gradient(90deg,#22c55e,#16a34a)",
              transition: "width 0.4s ease",
              borderRadius: 1,
            }} />
          </div>

          {/* Step count + milestone */}
          <div style={{
            padding: "6px 16px 0",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <span style={{ fontSize: 10, color: 'var(--text-sec)', fontFamily: "'DM Sans',sans-serif" }}>
              {path.length} technique{path.length !== 1 ? "s" : ""} in flow
            </span>
            {path.length >= 3 && (
              <span style={{ fontSize: 10, color: "#22c55e", fontFamily: "'DM Sans',sans-serif" }}>
                Flow ready to save ✓
              </span>
            )}
          </div>

          {/* Scrollable chain */}
          <div ref={scrollRef} style={{
            display: "flex", alignItems: "center",
            overflowX: "auto", WebkitOverflowScrolling: "touch",
            scrollbarWidth: "none", padding: "6px 16px 10px",
            gap: 0,
          }}>
            {path.map((id, i) => {
              const t = byId[id]; if (!t) return null;
              const col = catColor(t);
              const isFocus = id === focusId;
              return (
                <div key={id} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                  {/* Step number + name pill */}
                  <div
                    onClick={() => onTap(id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 5,
                      minHeight: 36, padding: "0 10px 0 8px",
                      borderRadius: 20,
                      background: isFocus ? col + "1e" : 'var(--bg-card)',
                      border: `1px solid ${isFocus ? col + "55" : 'var(--border)'}`,
                      cursor: "pointer", whiteSpace: "nowrap",
                      transition: "all 0.15s",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    {/* Step number badge */}
                    <div style={{
                      width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
                      background: isFocus ? col : 'var(--border)',
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 9, fontWeight: 700,
                      color: isFocus ? "#fff" : 'var(--text-sec)',
                      fontFamily: "'Barlow Condensed',sans-serif",
                    }}>{i + 1}</div>
                    <span style={{
                      fontSize: 12, fontWeight: isFocus ? 700 : 500,
                      color: isFocus ? col : "var(--text-sec)",
                      fontFamily: "'DM Sans',sans-serif",
                    }}>{t.name}</span>
                    {/* Remove button */}
                    <div
                      onClick={e => { e.stopPropagation(); onRemove(id); }}
                      style={{
                        width: 16, height: 16, borderRadius: "50%", flexShrink: 0,
                        background: "var(--bg-card)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 9, color: "var(--text-sec)", cursor: "pointer", marginLeft: 2,
                      }}
                    >✕</div>
                  </div>
                  {i < path.length - 1 && (
                    <div style={{
                      width: 16, textAlign: "center",
                      fontSize: 10, color: col + "44",
                      flexShrink: 0,
                    }}>→</div>
                  )}
                </div>
              );
            })}

            {/* Add current focus to path inline */}
            {focusId && !focusInPath && (
              <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                <div style={{ width: 16, textAlign: "center", fontSize: 10, color: 'var(--border)', flexShrink: 0 }}>→</div>
                <div
                  onClick={onAddFocus}
                  style={{
                    display: "flex", alignItems: "center", gap: 5,
                    minHeight: 36, padding: "0 10px 0 8px",
                    borderRadius: 20,
                    background: "transparent",
                    border: "1px dashed #2a2a2a",
                    cursor: "pointer", whiteSpace: "nowrap",
                  }}
                >
                  <div style={{
                    width: 18, height: 18, borderRadius: "50%",
                    background: "#22c55e22",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, color: "#22c55e", flexShrink: 0,
                  }}>+</div>
                  <span style={{ fontSize: 11, color: "#22c55e", fontFamily: "'DM Sans',sans-serif" }}>
                    Add here
                  </span>
                </div>
              </div>
            )}

            {/* ADD THE SAVE BUTTON HERE if path is at least 2 long */}
            {path.length >= 2 && (
              <div style={{ display: "flex", alignItems: "center", flexShrink: 0, paddingLeft: 12 }}>
                <button
                  onClick={onSave}
                  style={{
                    minHeight: 36, padding: "0 18px", borderRadius: 20,
                    border: "1px solid #22c55e", background: "#22c55e14",
                    color: "#22c55e", cursor: "pointer", fontSize: 13,
                    fontFamily: "'DM Sans',sans-serif", flexShrink: 0, fontWeight: 700
                  }}
                >
                  Save ↗
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Detail Sheet ─────────────────────────────────────────────────────────────
function DetailSheet({ tech, path, adj, byId, onClose, onAddToPath, onRemoveFromPath, onNavigate }) {
  const controls = useDragControls();
  const { store, rate } = useA();
  const { addNote, updateNote, notes } = useApp();
  const saved = store.techs?.[tech?.id];
  const [prof, setProf] = useState(saved?.proficiency || 0);
  const [status, setStatus] = useState(saved?.status || "Not started");
  
  // Separate notes: if old 'notes' exist but new fields don't, migrate it to notesExtra
  const [notesCovered, setNotesCovered] = useState(saved?.notesCovered || "");
  const [notesExtra, setNotesExtra] = useState(saved?.notesExtra || saved?.notes || "");
  
  const [tab, setTab] = useState("info");
  const [activeVid, setActiveVid] = useState(0);
  const col = catColor(tech);
  const inPath = path.includes(tech?.id);

  useEffect(() => {
    const s = store.techs?.[tech?.id];
    setProf(s?.proficiency || 0);
    setStatus(s?.status || "Not started");
    setNotesCovered(s?.notesCovered || "");
    setNotesExtra(s?.notesExtra || s?.notes || "");
    setTab("info");
    setActiveVid(0);
  }, [tech?.id]);


  if (!tech) return null;

  const allNbrs = (adj[tech.id] || []).map(id => byId[id]).filter(Boolean);

  return (
    <motion.div 
      drag="y"
      dragControls={controls}
      dragListener={false}
      dragConstraints={{ top: 0 }}
      dragElastic={0.08}
      onDragEnd={(e, info) => {
        if (info.offset.y > 150 || info.velocity.y > 500) {
          onClose();
        }
      }}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 300, mass: 0.8 }}
      style={{
        position: "absolute", top: 1, left: 0, right: 0, bottom: 0,
        background: "var(--bg-card)",
        borderTop: "1px solid var(--border)",
        borderLeft: "1px solid var(--border)",
        borderRight: "1px solid var(--border)",
        borderRadius: "16px 16px 0 0",
        display: "flex", flexDirection: "column",
        boxShadow: "0 -16px 64px rgba(0,0,0,0.4)",
        zIndex: 200,
        height: "calc(100% - 1px)",
        overflow: "hidden"
      }}
    >
      {/* Invisible drag overlay for 'almost anywhere' feel */}
      <div 
        onPointerDown={(e) => controls.start(e)}
        style={{ 
          position: "absolute", inset: 0, zIndex: 0, pointerEvents: "auto",
          touchAction: "none"
        }} 
      />

      {/* Handle — swipe to close */}
      <div 
        onPointerDown={(e) => controls.start(e)}
        style={{ 
          padding: "20px 0 16px", display: "flex", justifyContent: "center", cursor: "grab",
          touchAction: "none", position: "relative", zIndex: 1
        }}
      >
        <div style={{ width: 44, height: 5, borderRadius: 2.5, background: "var(--border)", opacity: 0.6 }} />
      </div>

      {/* Header */}
      <div 
        onPointerDown={(e) => {
          // Only start drag if not clicking a button
          if (e.target.tagName !== "BUTTON") controls.start(e);
        }}
        style={{ padding: "8px 18px 16px", borderBottom: "1px solid #191919", position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 10, color: col, fontWeight: 700, textTransform: "uppercase",
              letterSpacing: "0.09em", marginBottom: 4
            }}>{tech.category}</div>
            <div style={{
              fontFamily: "'Barlow Condensed',sans-serif",
              fontSize: 26, fontWeight: 700, color: 'var(--text-pri)', lineHeight: 1.1
            }}>{tech.name}</div>
            {tech.aka?.length > 0 && (
              <div style={{ fontSize: 11, color: "#777", marginTop: 4 }}>aka {tech.aka.slice(0, 2).join(", ")}</div>
            )}
          </div>
          {/* Actions: Add/remove from path and Close */}
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start", flexShrink: 0 }}>
            <button 
              onPointerDown={e => e.stopPropagation()}
              onClick={() => { inPath ? onRemoveFromPath(tech.id) : onAddToPath(tech.id); haptic(8); }} style={{
              minHeight: 40, padding: "0 16px", borderRadius: 20,
              border: `1.5px solid ${inPath ? 'var(--border)' : col}`,
              background: inPath ? 'var(--bg-card)' : `${col}18`,
              color: inPath ? 'var(--text-sec)' : col,
              cursor: "pointer", fontWeight: 700, fontSize: 12,
              fontFamily: "'DM Sans',sans-serif", flexShrink: 0, whiteSpace: "nowrap",
            }}>{inPath ? "✓ In Flow" : "+ Add to Flow"}</button>
            <button 
              onPointerDown={e => e.stopPropagation()}
              onClick={onClose} style={{
              width: 40, height: 40, borderRadius: 20,
              background: "transparent", border: "1px solid #262626", color: "#777",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, cursor: "pointer", flexShrink: 0
            }}>✕</button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div 
        onPointerDown={(e) => {
          if (e.target.tagName !== "BUTTON") controls.start(e);
        }}
        style={{ display: "flex", flexShrink: 0, borderBottom: "1px solid rgba(255,255,255,0.08)", position: "relative", zIndex: 1 }}>
        {[["info", "Details"], ["train", "Training"], ["links", "Connections"], ["video", "Videos"]].map(([t, l]) => {
          const hasVideo = t === "video" && (TECH_VIDEOS[tech?.id] || []).length > 0;
          return (
            <button 
              key={t} 
              onPointerDown={e => e.stopPropagation()}
              onClick={() => setTab(t)} style={{
              flex: 1, minHeight: 48, fontSize: 11, border: "none", background: "transparent",
              cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
              color: tab === t ? 'var(--text-pri)' : 'var(--text-sec)',
              borderBottom: tab === t ? `2px solid ${col}` : "2px solid transparent",
              fontWeight: tab === t ? 600 : 400,
              position: "relative",
            }}>
              {l}
              {hasVideo && tab !== "video" && (
                <span style={{
                  position: "absolute", top: 8, right: 6,
                  width: 6, height: 6, borderRadius: "50%",
                  background: "#e53e3e", display: "block",
                }} />
              )}
            </button>
          );
        })}
      </div>

      <div 
        style={{ 
          flex: 1, overflowY: "auto", padding: "14px 18px 20px", 
          WebkitOverflowScrolling: "touch", position: "relative", zIndex: 1,
          background: "transparent" // Ensure it doesn't block the background drag overlay completely if empty
        }}>
        <div style={{ minHeight: "100%" }}> {/* Ensure consistent height content container */}
          {tab === "info" && (
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
              {[
                { l: tech.skill_level, c: SKILL_COL[tech.skill_level] },
                { l: tech.gi_nogi, c: "#2563eb" },
                { l: `Risk: ${tech.risk_level}`, c: { Low: "#22c55e", Medium: "#f59e0b", High: "#ef4444" }[tech.risk_level] },
                { l: tech.body_target, c: "#64748b" },
              ].map((b, i) => (
                <span key={i} style={{
                  fontSize: 11, padding: "3px 10px", borderRadius: 20,
                  background: b.c + "1e", color: b.c, fontWeight: 600
                }}>{b.l}</span>
              ))}
            </div>
            {tech.notes && (
              <p style={{
                fontSize: 13, color: "#bbb", lineHeight: 1.7, marginBottom: 14,
                borderLeft: `2px solid ${col}66`, paddingLeft: 12
              }}>{tech.notes}</p>
            )}
            {tech.common_setups?.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div style={{
                  fontSize: 10, fontWeight: 700, color: "#22c55e", textTransform: "uppercase",
                  letterSpacing: "0.08em", marginBottom: 8
                }}>Setups</div>
                {tech.common_setups.map((s, i) => (
                  <div key={i} style={{
                    fontSize: 13, color: "#ccc", padding: "6px 0",
                    borderBottom: `1px solid var(--border)`, lineHeight: 1.55
                  }}>• {s}</div>
                ))}
              </div>
            )}
            {tech.primary_counters?.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div style={{
                  fontSize: 10, fontWeight: 700, color: "#e53e3e", textTransform: "uppercase",
                  letterSpacing: "0.08em", marginBottom: 8
                }}>Counters</div>
                {tech.primary_counters.map((c, i) => (
                  <div key={i} style={{
                    fontSize: 13, color: "var(--text-sec)", padding: "6px 0",
                    borderBottom: "1px solid var(--border)", lineHeight: 1.55
                  }}>• {c}</div>
                ))}
              </div>
            )}
            {tech.notable_practitioners?.length > 0 && (
              <div>
                <div style={{
                  fontSize: 10, fontWeight: 700, color: "#d97706", textTransform: "uppercase",
                  letterSpacing: "0.08em", marginBottom: 8
                }}>Known for</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {tech.notable_practitioners.map((p, i) => (
                    <span key={i} style={{
                      fontSize: 12, padding: "3px 10px", background: "var(--bg-total)",
                      borderRadius: 20, color: "var(--text-sec)", border: "1px solid var(--border)"
                    }}>{p}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "train" && (
          <div>
            <div style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                <span style={{ fontSize: 12, color: "var(--text-sec)" }}>Proficiency</span>
                <span style={{
                  fontSize: 32, fontWeight: 800, color: profColor(prof),
                  fontFamily: "'Barlow Condensed',sans-serif"
                }}>
                  {prof}<span style={{ fontSize: 13, color: "var(--text-sec)", opacity: 0.5 }}>/10</span>
                </span>
              </div>
              <input type="range" min={0} max={10} step={1} value={prof}
                onChange={e => setProf(+e.target.value)}
                style={{ width: "100%", accentColor: profColor(prof), cursor: "pointer" }}
              />
              <div style={{ height: 3, background: "var(--bg-total)", borderRadius: 2, marginTop: 8, overflow: "hidden" }}>
                <div style={{
                  height: "100%", width: `${prof * 10}%`, background: profColor(prof),
                  borderRadius: 2, transition: "width 0.2s,background 0.2s"
                }} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
              {["Not started", "Learning", "Drilling", "Competition ready"].map(s => (
                <button key={s} onClick={() => setStatus(s)} style={{
                  minHeight: 44, borderRadius: 12,
                  border: `1px solid ${status === s ? col : "var(--border)"}`,
                  background: status === s ? col + "1e" : "var(--bg-total)",
                  color: status === s ? col : "var(--text-sec)",
                  cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans',sans-serif",
                }}>{s}</button>
              ))}
            </div>
            {/* Notes Section Header */}
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-pri)', fontFamily: "'Barlow Condensed',sans-serif", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 12 }}>Training Notes</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
              <div style={{ 
                padding: "12px 14px", borderRadius: 12, background: "var(--bg-total)", 
                border: "1px solid var(--border)", minHeight: 44 
              }}>
                <div style={{ fontSize: 9, color: "#22c55e", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>What was covered</div>
                <textarea 
                  value={notesCovered} 
                  onChange={e => setNotesCovered(e.target.value)}
                  placeholder="What was covered today?"
                  onPointerDown={e => e.stopPropagation()}
                  style={{
                    width: "100%", background: "transparent", border: "none",
                    color: "var(--text-pri)", fontSize: 14, fontFamily: "'DM Sans',sans-serif",
                    resize: "none", height: 60, lineHeight: 1.5, outline: "none", padding: 0
                  }}
                />
              </div>
              <div style={{ 
                padding: "12px 14px", borderRadius: 12, background: "var(--bg-total)", 
                border: "1px solid var(--border)", minHeight: 44 
              }}>
                <div style={{ fontSize: 9, color: "#3b82f6", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>Extra Notes</div>
                <textarea 
                  value={notesExtra} 
                  onChange={e => setNotesExtra(e.target.value)}
                  placeholder="Extra insights or details..."
                  onPointerDown={e => e.stopPropagation()}
                  style={{
                    width: "100%", background: "transparent", border: "none",
                    color: "var(--text-sec)", fontSize: 13, fontFamily: "'DM Sans',sans-serif",
                    resize: "none", height: 60, lineHeight: 1.5, outline: "none", padding: 0
                  }}
                />
              </div>
            </div>

            <button onClick={() => { 
              // 1. Matrix local save
              rate(tech.id, prof, status, notesCovered, notesExtra); 
              
              // 2. Sync to Main Journal
              const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
              const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
              const now    = new Date();
              const dateStr = `${months[now.getMonth()]} ${now.getDate()} · ${days[now.getDay()]}`;
              
              const existingMatch = notes.find(n => n.date === dateStr && (n.title.toLowerCase().includes(tech.name.toLowerCase()) || n.moves.includes(tech.name)));
              
              if (existingMatch) {
                updateNote(existingMatch.id, {
                  notesCovered,
                  notesExtra,
                  moves: Array.from(new Set([...existingMatch.moves, tech.name]))
                });
              } else {
                addNote({
                  title: `Technique: ${tech.name}`,
                  date: dateStr,
                  moves: [tech.name],
                  feel: prof >= 8 ? 'locked' : prof >= 5 ? 'good' : prof >= 3 ? 'okay' : 'lost',
                  notesCovered,
                  notesExtra,
                  category: 'Techniques'
                });
              }
              
              haptic(12); onClose(); 
            }} style={{
              width: "100%", minHeight: 46, borderRadius: 12, border: "none",
              background: `linear-gradient(135deg,${col},${col}bb)`,
              color: 'var(--text-pri)', fontWeight: 700, fontSize: 15, cursor: "pointer",
              fontFamily: "'Barlow Condensed',sans-serif", letterSpacing: "0.04em",
            }}>Save to Arsenal</button>
          </div>
        )}

        {tab === "links" && (
          <div>
            <div style={{ fontSize: 11, color: "var(--text-sec)", opacity: 0.6, marginBottom: 12, fontFamily: "'DM Sans',sans-serif" }}>
              {allNbrs.length} connected techniques — tap to navigate
            </div>
            {allNbrs.map(nb => {
              const nc = catColor(nb);
              const inP = path.includes(nb.id);
              return (
                <div key={nb.id} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 0", borderBottom: "1px solid #141414",
                }}>
                  <div style={{ width: 3, height: 36, borderRadius: 2, background: nc, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 14, fontWeight: 600, color: "var(--text-pri)",
                      fontFamily: "'Barlow Condensed',sans-serif",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                    }}>{nb.name}</div>
                    <div style={{ fontSize: 10, color: "var(--text-sec)", opacity: 0.6, marginTop: 1 }}>{nb.subcategory}</div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button onClick={() => { onNavigate(nb.id); onClose(); }} style={{
                      fontSize: 11, padding: "5px 10px", borderRadius: 16,
                      border: `1px solid ${nc}55`, background: `${nc}11`,
                      color: nc, cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                    }}>Go →</button>
                    {!inP && (
                      <button onClick={() => onAddToPath(nb.id)} style={{
                        fontSize: 11, padding: "5px 10px", borderRadius: 16,
                        border: `1px solid var(--border)`, background: "transparent",
                        color: 'var(--text-sec)', cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                      }}>+ Flow</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "video" && (
          <div>
            {(() => {
              const videos = TECH_VIDEOS[tech?.id] || [];
              if (videos.length === 0) {
                return (
                  <div style={{
                    display: "flex", flexDirection: "column", alignItems: "center",
                    gap: 12, padding: "40px 20px", textAlign: "center",
                  }}>
                    <div style={{ fontSize: 32, opacity: 0.2 }}>🎬</div>
                    <div style={{ fontSize: 13, color: 'var(--border)', fontFamily: "'DM Sans',sans-serif", lineHeight: 1.6 }}>
                      No videos indexed yet for this technique.
                    </div>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(tech.name + ' BJJ tutorial')}`}
                      target="_blank" rel="noopener noreferrer"
                      style={{
                        fontSize: 12, color: col, padding: "8px 16px",
                        border: `1px solid ${col}44`, borderRadius: 20,
                        textDecoration: "none", fontFamily: "'DM Sans',sans-serif",
                      }}
                    >
                      Search YouTube →
                    </a>
                  </div>
                );
              }
              
              const currentVid = videos[activeVid] || videos[0];
              
              return (
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  <div>
                    <div style={{
                      width: "100%", aspectRatio: "16/9",
                      borderRadius: 12, overflow: "hidden",
                      background: 'var(--bg-page)', border: `1px solid var(--border)`,
                    }}>
                      <iframe
                        width="100%" height="100%"
                        src={currentVid.url}
                        title={currentVid.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={{ display: "block" }}
                      />
                    </div>
                    
                    {/* Video title styled like Dashboard */}
                    <div style={{ 
                      fontSize: 11, color: col, fontWeight: 800, 
                      textTransform: "uppercase", letterSpacing: "0.08em", 
                      marginTop: 18, marginBottom: 14, fontFamily: "'DM Sans',sans-serif" 
                    }}>
                      {currentVid.title}
                    </div>

                    {/* Selector pills — only show when multiple videos */}
                    {videos.length > 1 && (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                        {videos.map((v, i) => (
                          <button key={i} 
                            onClick={(e) => { e.stopPropagation(); setActiveVid(i); haptic(6); }} 
                            style={{
                              padding: '8px 16px', borderRadius: 20,
                              border: `1px solid ${i === activeVid ? col : 'var(--border)'}`,
                              background: i === activeVid ? `${col}1a` : 'transparent',
                              color: i === activeVid ? col : 'var(--text-sec)',
                              fontSize: 11, fontWeight: 600, cursor: 'pointer',
                              fontFamily: "'DM Sans',sans-serif",
                              transition: 'all 0.15s',
                            }}>
                            {i === activeVid ? '▶ ' : ''}{i + 1}. {v.title.split('–')[0].split('(')[0].trim()}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(tech.name + ' BJJ tutorial')}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{
                      display: "block", textAlign: "center",
                      fontSize: 12, color: 'var(--text-sec)', padding: "10px",
                      textDecoration: "none", fontFamily: "'DM Sans',sans-serif",
                      opacity: 0.6
                    }}
                  >
                    Search more on YouTube →
                  </a>
                </div>
              );
            })()}
          </div>
        )}
        </div>
      </div>
      <style>{`
        @keyframes sheetUp{from{transform:translateY(60%);opacity:0.5}to{transform:translateY(0);opacity:1}}
      `}</style>
    </motion.div>
  );
}

// ─── Library ──────────────────────────────────────────────────────────────────
function Library({ onSelect, onBack }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const filtered = useMemo(() => DATA.filter(t => {
    if (cat !== "All" && t.category !== cat) return false;
    if (q && !t.name.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }), [q, cat]);

  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: 'var(--bg-page)', zIndex: 400, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "24px 14px 0", background: "#0d0d0d", borderBottom: "1px solid #191919", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <button onClick={onBack} style={{
            background: "#181818", border: "none", color: "#999",
            width: 44, height: 44, borderRadius: "50%", cursor: "pointer", fontSize: 20,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
          }}>←</button>
          <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 20, fontWeight: 700, color: 'var(--text-pri)' }}>
            Techniques
          </span>
          <span style={{ marginLeft: "auto", fontSize: 11, color: 'var(--text-sec)' }}>{filtered.length}</span>
        </div>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search techniques..."
          style={{
            width: "100%", boxSizing: "border-box", padding: "10px 14px",
            background: 'var(--bg-card)', border: "1px solid #1e1e1e", borderRadius: 10,
            color: "#e0e0e0", fontSize: 14, marginBottom: 10
          }}
        />
        <div style={{
          display: "flex", gap: 6, overflowX: "auto", paddingBottom: 12,
          WebkitOverflowScrolling: "touch", scrollbarWidth: "none"
        }}>
          {["All", ...Object.keys(CAT)].filter((v, i, a) => a.indexOf(v) === i).map(c => {
            const col = CAT[c] || "#22c55e"; const active = cat === c;
            return (
              <button key={c} onClick={() => setCat(c)} style={{
                minHeight: 36, padding: "0 13px", borderRadius: 20,
                border: `1px solid ${active ? col : 'var(--bg-card)'}`,
                background: active ? col + "1e" : "transparent",
                color: active ? col : 'var(--text-sec)', cursor: "pointer",
                whiteSpace: "nowrap", flexShrink: 0, fontFamily: "'DM Sans',sans-serif", fontSize: 12,
              }}>{c === "All" ? "All" : c.split(" ")[0]}</button>
            );
          })}
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 12px 200px", WebkitOverflowScrolling: "touch" }}>
        {filtered.map(t => {
          const col = catColor(t);
          return (
            <div key={t.id} onClick={() => { haptic(6); onSelect(t.id); onBack(); }}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "12px 12px",
                marginBottom: 5, borderRadius: 12, background: 'var(--bg-card)', border: "1px solid #181818",
                cursor: "pointer", WebkitTapHighlightColor: "transparent", minHeight: 56
              }}>
              <div style={{ width: 3, height: 40, borderRadius: 2, background: col, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 15, fontWeight: 600, color: "#e0e0e0",
                  fontFamily: "'Barlow Condensed',sans-serif",
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                }}>{t.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-sec)', marginTop: 1 }}>{t.subcategory} · {t.skill_level}</div>
              </div>
              <span style={{ fontSize: 14, color: 'var(--border)', flexShrink: 0 }}>›</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Arsenal({ byId, adj, path, onBack, onLoadFlow, onNavigate, onAddToPath, onRemoveFromPath, embedded = false }) {
  const { store, delFlow } = useA();
  const [activeFlow, setActiveFlow] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [view, setView] = useState("saved");
  
  const detailTech = byId[detailId];
  const techPath = activeFlow ? (activeFlow.path || []) : path;

  if (activeFlow) {
    const p = activeFlow.path || [];
    return (
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", background: 'var(--bg-page)' }}>
        <div style={{
          padding: embedded ? "12px 16px 12px" : "24px 16px 12px", background: "#0d0d0d",
          borderBottom: "1px solid #191919", flexShrink: 0, display: "flex", alignItems: "flex-start", gap: 12,
          position: "relative", zIndex: 10
        }}>
          <button onClick={() => setActiveFlow(null)} style={{
            background: "#181818", border: "none", color: "#999",
            width: 44, height: 44, borderRadius: "50%", cursor: "pointer", fontSize: 20,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
          }}>← </button>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, fontWeight: 700, color: 'var(--text-pri)', marginBottom: 2 }}>
              {activeFlow.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-sec)' }}>
              {p.length} technique{p.length !== 1 ? "s" : ""} · {new Date(activeFlow.createdAt).toLocaleDateString()}
            </div>
          </div>
          <button onClick={() => { delFlow(activeFlow.id); setActiveFlow(null); }} style={{
            minHeight: 36, padding: "0 12px", borderRadius: 20,
            border: "1px solid #1e1e1e", background: "transparent",
            color: 'var(--border)', cursor: "pointer", fontSize: 14, flexShrink: 0
          }}>✕</button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px 120px", WebkitOverflowScrolling: "touch" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-sec)', textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>Flow Sequencer</div>
          {p.map((id, i) => {
            const t = byId[id]; if (!t) return null;
            const tc = catColor(t);
            const prevT = i > 0 ? byId[p[i - 1]] : null;
            let tText = prevT ? `Transition to ${t.name}` : "";
            if (prevT) {
              const explicitTrans = TRANSITIONS[`${prevT.id}-${t.id}`];
              if (explicitTrans) {
                tText = explicitTrans;
              } else {
                let match = t.common_setups?.find(s => s.toLowerCase().includes(prevT.name.toLowerCase()));
                if (!match) match = prevT.common_setups?.find(s => s.toLowerCase().includes(t.name.toLowerCase()));
                if (match) {
                  const safeName = prevT.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                  tText = match.replace(new RegExp('^' + safeName + '\\s*(→|->|-|\\u2192)\\s*', 'i'), '').trim();
                  tText = tText.charAt(0).toUpperCase() + tText.slice(1);
                } else {
                if (prevT.category === "Submission" && t.category === "Submission") {
                  tText = `If opponent defends the ${prevT.name}, adjust your angle and attack the ${t.name}`;
                } else if (prevT.category === "Position" && t.category === "Submission") {
                  tText = `From ${prevT.name}, isolate the ${t.body_target?.toLowerCase() || 'target'} and lock in the ${t.name}`;
                } else if (prevT.category === "Guard System" && t.category === "Submission") {
                  tText = `Break posture from ${prevT.name}, control the ${t.body_target?.toLowerCase() || 'target'}, and apply the ${t.name}`;
                } else if (prevT.category === "Guard System" && t.category === "Sweep") {
                  tText = `Secure grips from ${prevT.name}, off-balance their base, and execute the ${t.name}`;
                } else if (prevT.category === "Guard Pass" && t.category === "Position") {
                  tText = `Clear the leg frames via ${prevT.name} and settle heavy into ${t.name}`;
                } else if (prevT.category === "Position" && t.category === "Position") {
                  tText = `Advance from ${prevT.name} by killing their frames and moving to ${t.name}`;
                } else if (prevT.category === "Takedown & Throw" && t.category === "Position") {
                  tText = `Complete the ${prevT.name} and aggressively establish ${t.name}`;
                } else if ((prevT.category === "Takedown & Throw" || prevT.category === "Sweep") && t.category === "Submission") {
                  tText = `Use the momentum of the ${prevT.name} to immediately attack the ${t.name}`;
                } else if (prevT.category === "Escape & Recovery" && t.category === "Guard System") {
                  tText = `Create space with the ${prevT.name} and recover to ${t.name}`;
                } else if (prevT.category === "Leg Entanglement" && t.category === "Submission") {
                  tText = `Control the entanglement, isolate the ${t.body_target?.toLowerCase() || 'leg'}, and finish with the ${t.name}`;
                } else if (prevT.category === "Guard System" && t.category === "Guard System") {
                  tText = `Transition your hooks and grips from ${prevT.name} to establish ${t.name}`;
                } else {
                  tText = `Flow transition from ${prevT.name} to ${t.name}`;
                }
              }
             }
            }
            return (
              <div key={`${id}-${i}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
                {i > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4px 0", width: "100%" }}>
                    <div style={{ height: 16, width: 2, background: 'var(--border)' }} />
                    <div style={{
                      background: '#121212', color: '#a3a3a3', fontSize: 13,
                      fontFamily: "'DM Sans',sans-serif", padding: "12px 18px",
                      borderRadius: 12, maxWidth: "90%", textAlign: "center",
                      border: "1px dashed #2a2a2a", lineHeight: 1.5, margin: "4px 0"
                    }}>
                      {tText}
                    </div>
                    <div style={{ height: 16, width: 2, background: 'var(--border)', position: "relative" }}>
                      <div style={{ position: "absolute", bottom: -2, left: -4, width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: `8px solid var(--border)` }} />
                    </div>
                  </div>
                )}
                <div 
                  onClick={() => setDetailId(id)}
                  style={{
                    width: "100%", background: 'var(--bg-card)', borderRadius: 14, border: "1px solid #191919",
                    padding: "16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12
                  }}
                >
                  <div style={{ width: 4, height: 40, borderRadius: 2, background: tc, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#e0e0e0", fontFamily: "'Barlow Condensed',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                       {t.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-sec)', marginTop: 2 }}>{t.category}</div>
                  </div>
                  <span style={{ fontSize: 14, color: 'var(--border)', flexShrink: 0 }}>›</span>
                </div>
              </div>
            );
          })}
          
          <button onClick={() => { onLoadFlow(activeFlow); setActiveFlow(null); }} style={{
            width: "100%", marginTop: 32, minHeight: 48, borderRadius: 14, border: "1.5px dashed #333",
            background: "transparent", color: "#22c55e", cursor: "pointer", fontSize: 14, fontFamily: "'DM Sans',sans-serif", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 8
          }}>
            ＋ Add Link Techniques
          </button>
        </div>

        <AnimatePresence>
          {detailTech && (
            <DetailSheet
              tech={detailTech} path={techPath} adj={adj} byId={byId}
              onClose={() => setDetailId(null)}
              onAddToPath={onAddToPath}
              onRemoveFromPath={onRemoveFromPath}
              onNavigate={(id) => setDetailId(id)}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  const saved = Object.entries(store.techs || {}).filter(([, v]) => v.proficiency > 0);
  const byCat = {};
  saved.forEach(([id, info]) => {
    const t = byId[+id]; if (!t) return;
    if (!byCat[t.category]) byCat[t.category] = [];
    byCat[t.category].push({ t, info });
  });
  const compReady = saved.filter(([, v]) => v.status === "Competition ready").length;
  const needsWork = saved.filter(([, v]) => v.proficiency > 0 && v.proficiency < 4).length;

  return (
    <div style={{ ...(embedded ? { flex: 1, overflow: "hidden" } : { position: "absolute", inset: 0, zIndex: 400 }), background: 'var(--bg-page)', display: "flex", flexDirection: "column" }}>
      <div style={{
        padding: embedded ? "12px 16px 12px" : "24px 16px 12px", background: "#0d0d0d",
        borderBottom: "1px solid #191919", flexShrink: 0,
        position: "relative", zIndex: 10
      }}>
        {!embedded && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
            <button onClick={onBack} style={{
              background: "#181818", border: "none", color: "#999",
              width: 44, height: 44, borderRadius: "50%", cursor: "pointer", fontSize: 20,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
            }}>←</button>
            <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, fontWeight: 700, color: 'var(--text-pri)' }}>
              Arsenal
            </span>
          </div>
        )}
      </div>

      {/* Saved flows — directly, no sub-tabs */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px 120px", WebkitOverflowScrolling: "touch" }}>
        {(store.flows || []).length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            padding: "48px 24px", gap: 10, height: "100%",
          }}>
            <div style={{ fontSize: 32, opacity: 0.15 }}>⛓</div>
            <div style={{ fontSize: 14, color: 'var(--border)', fontFamily: "'DM Sans',sans-serif", textAlign: "center", lineHeight: 1.6 }}>
              No saved flows yet.<br />
              <span style={{ color: 'var(--text-sec)' }}>Build a flow on the Techniques tab and tap Save ↗</span>
            </div>
          </div>
        ) : (
          (store.flows || []).map(f => {
            const p = f.path || [];
            return (
              <div key={f.id} onClick={() => setActiveFlow(f)} style={{
                background: 'var(--bg-card)', borderRadius: 14, cursor: "pointer",
                padding: "14px", marginBottom: 10, border: "1px solid #191919"
              }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 16, fontWeight: 700, color: "#e0e0e0",
                      fontFamily: "'Barlow Condensed',sans-serif"
                    }}>{f.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-sec)', marginTop: 1 }}>
                      {p.length} technique{p.length !== 1 ? "s" : ""} · {new Date(f.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); delFlow(f.id); }} style={{
                    minHeight: 36, padding: "0 12px", borderRadius: 20,
                    border: "1px solid #1e1e1e", background: "transparent",
                    color: 'var(--border)', cursor: "pointer", fontSize: 14, flexShrink: 0
                  }}>✕</button>
                </div>
                {/* Chain preview */}
                <div style={{
                  display: "flex", alignItems: "center",
                  overflowX: "auto", scrollbarWidth: "none", paddingBottom: 2
                }}>
                  {p.map((id, i) => {
                    const t = byId[id]; if (!t) return null;
                    const tc = catColor(t);
                    const pr = store.techs?.[id]?.proficiency || 0;
                    return (
                      <div key={id} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                          <div style={{
                            width: 7, height: 7, borderRadius: "50%",
                            background: pr > 0 ? tc : tc + "44", border: `1px solid ${tc}`
                          }} />
                          <span style={{
                            fontSize: 9, color: tc,
                            fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 600,
                            whiteSpace: "nowrap", maxWidth: 56,
                            overflow: "hidden", textOverflow: "ellipsis"
                          }}>{t.name.split(" ")[0]}</span>
                        </div>
                        {i < p.length - 1 && <span style={{ color: 'var(--border)', fontSize: 10, padding: "0 3px", marginBottom: 10 }}>›</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Save Modal ────────────────────────────────────────────────────────────────
function SaveModal({ path, byId, onSave, onClose }) {
  const startTech = byId[path[0]];
  const [name, setName] = useState(startTech ? `${startTech.name} Playbook` : "My Playbook");
  return createPortal(
    <div style={{
      position: "fixed", inset: 0, background: "#000b",
      display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 9999
    }}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-card)', borderRadius: "22px 22px 0 0",
        border: `1px solid var(--border)`, padding: "24px 20px",
        width: "100%", maxWidth: 430, boxSizing: "border-box",
        paddingBottom: `max(28px, env(safe-area-inset-bottom, 28px))`,
      }}>
        <div style={{
          fontFamily: "'Barlow Condensed',sans-serif",
          fontSize: 24, fontWeight: 700, color: 'var(--text-pri)', marginBottom: 4
        }}>
          Save Flow
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 16, fontFamily: "'DM Sans',sans-serif" }}>
          {path.length} technique{path.length !== 1 ? "s" : ""} · {path.map(id => byId[id]?.name || "").filter(Boolean).slice(0, 2).join(" → ")}
          {path.length > 2 ? ` → +${path.length - 2} more` : ""}
        </div>
        <input value={name} onChange={e => setName(e.target.value)} autoFocus
          onKeyDown={e => e.key === "Enter" && name.trim() && onSave(name.trim())}
          style={{
            width: "100%", boxSizing: "border-box", padding: "13px 14px",
            background: "#0d0d0d", border: `1px solid var(--border)`, borderRadius: 12,
            color: 'var(--text-pri)', fontSize: 16, marginBottom: 14,
            fontFamily: "'Barlow Condensed',sans-serif"
          }}
        />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => name.trim() && onSave(name.trim())} style={{
            flex: 1, minHeight: 50, borderRadius: 14, border: "none",
            background: "#22c55e", color: "#fff", fontWeight: 700, fontSize: 17,
            cursor: "pointer", fontFamily: "'Barlow Condensed',sans-serif",
            boxShadow: "0 4px 20px #22c55e44",
          }}>Save Playbook ✓</button>
          <button onClick={onClose} style={{
            minHeight: 50, padding: "0 20px", borderRadius: 14,
            border: `1px solid var(--border)`, background: "transparent",
            color: 'var(--text-sec)', fontSize: 14, cursor: "pointer",
          }}>Cancel</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ─── Onboarding ───────────────────────────────────────────────────────────────
const STARTERS = [
  { id: 40, label: "Closed Guard", desc: "Classic guard attacks", cat: "Guard System" },
  { id: 41, label: "Half Guard", desc: "Sweeps & back takes", cat: "Guard System" },
  { id: 57, label: "Back Mount", desc: "Choke & submission system", cat: "Position" },
  { id: 58, label: "Side Control", desc: "Top pressure game", cat: "Position" },
  { id: 42, label: "Butterfly", desc: "Elevations & arm drags", cat: "Guard System" },
  { id: 1, label: "Rear Naked Choke", desc: "The most important finish", cat: "Submission" }
];

const RECOMMENDED_WHITE = [
  { id: 56, label: "Mount", desc: "Top control & submissions", cat: "Position" },
  { id: 26, label: "Americana", desc: "Basic shoulder lock", cat: "Submission" },
  { id: 104, label: "Upa Escape", desc: "Fundamental mount escape", cat: "Escape & Recovery" },
  { id: 92, label: "Double Leg", desc: "Highest% wrestling blast", cat: "Takedown & Throw" },
  { id: 25, label: "Kimura", desc: "Versatile shoulder lock", cat: "Submission" },
  { id: 81, label: "Knee Slice pass", desc: "Fast and heavy pressure", cat: "Guard Pass" }
];


function Onboarding({ belt, byId, onSelect, onSearch }) {
  const isWhite = belt === "White";
  return (
    <div style={{
      position: "absolute", inset: 0, background: 'var(--bg-page)',
      display: "flex", flexDirection: "column", zIndex: 500, padding: "24px 20px 0",
      paddingBottom: "max(16px, env(safe-area-inset-bottom, 16px))"
    }}>
      <div style={{
        fontFamily: "'Barlow Condensed',sans-serif",
        fontSize: 26, fontWeight: 700, color: 'var(--text-pri)', marginBottom: 4
      }}>
        Where do you want to start?
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 20, fontFamily: "'DM Sans',sans-serif", lineHeight: 1.5 }}>
        Pick a starting point and explore where it might lead.
      </div>

      {/* Search area moved to top */}
      <div style={{ marginBottom: 24, flexShrink: 0 }}>
        <div onClick={onSearch} style={{
          display: "flex", alignItems: "center", padding: "14px 18px",
          background: 'var(--bg-card)', border: `1px solid var(--border)`, borderRadius: 16,
          cursor: "pointer", boxShadow: "0 4px 20px rgba(0,0,0,0.3)"
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke='var(--text-sec)' strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 12, flexShrink: 0 }}>
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <span style={{ fontSize: 14, color: 'var(--text-sec)', fontFamily: "'DM Sans',sans-serif", fontWeight: 500 }}>
            Search all 163 techniques...
          </span>
        </div>
      </div>

      {/* Scrollable list so it never overflows */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 20, paddingBottom: 120 }}>

        {/* Core Fundamentals Group */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-pri)', marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Fundamental Positions</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {STARTERS.map(s => {
              const col = CAT[s.cat] || 'var(--text-sec)';
              return (
                <button key={s.id} onClick={() => { haptic(8); onSelect(s.id); }} style={{
                  padding: "12px 12px", borderRadius: 12,
                  border: `1.5px solid ${col}33`, background: `${col}0d`,
                  cursor: "pointer", textAlign: "left",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex", flexDirection: "column",
                }}>
                  <div style={{
                    fontSize: 14, fontWeight: 700, color: 'var(--text-pri)',
                    fontFamily: "'Barlow Condensed',sans-serif", marginBottom: 2
                  }}>{s.label}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-sec)', fontFamily: "'DM Sans',sans-serif", lineHeight: 1.2, flex: 1 }}>{s.desc}</div>
                  <div style={{
                    fontSize: 9, color: col, fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.06em", marginTop: 6
                  }}>{s.cat}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* High Success Plays Group */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-pri)', marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>High-Percentage For Beginners</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {RECOMMENDED_WHITE.map(s => {
              const col = CAT[s.cat] || 'var(--text-sec)';
              return (
                <button key={s.id} onClick={() => { haptic(8); onSelect(s.id); }} style={{
                  padding: "12px 12px", borderRadius: 12,
                  border: `1.5px solid ${col}33`, background: `${col}0d`,
                  cursor: "pointer", textAlign: "left",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex", flexDirection: "column",
                }}>
                  <div style={{
                    fontSize: 14, fontWeight: 700, color: 'var(--text-pri)',
                    fontFamily: "'Barlow Condensed',sans-serif", marginBottom: 2
                  }}>{s.label}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-sec)', fontFamily: "'DM Sans',sans-serif", lineHeight: 1.2, flex: 1 }}>{s.desc}</div>
                  <div style={{
                    fontSize: 9, color: col, fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.06em", marginTop: 6
                  }}>{s.cat}</div>
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── Belt selector ────────────────────────────────────────────────────────────
function BeltPicker({ onSelect }) {
  const BELTS = [
    { b: "White", c: "#e5e5e5" },
    { b: "Blue", c: "#3b82f6" },
    { b: "Purple", c: "#8b5cf6" },
    { b: "Brown", c: "#92400e" },
    { b: "Black", c: 'var(--text-sec)' },
  ];
  return (
    <div style={{
      position: "absolute", inset: 0, background: 'var(--bg-page)', zIndex: 500,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "32px 28px"
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10, marginBottom: 20,
        background: "linear-gradient(135deg,#22c55e,#16a34a)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 20, fontWeight: 900, color: 'var(--text-pri)', fontFamily: "'Barlow Condensed',sans-serif"
      }}>T</div>
      <div style={{
        fontFamily: "'Barlow Condensed',sans-serif",
        fontSize: 28, fontWeight: 700, color: 'var(--text-pri)', marginBottom: 6, textAlign: "center"
      }}>
        What's your belt?
      </div>
      <div style={{
        fontSize: 13, color: 'var(--text-sec)', marginBottom: 32, textAlign: "center",
        fontFamily: "'DM Sans',sans-serif"
      }}>
        We'll personalise your starting view
      </div>
      <div style={{ width: "100%", maxWidth: 280, display: "flex", flexDirection: "column", gap: 10 }}>
        {BELTS.map(({ b, c }) => (
          <button key={b} onClick={() => { haptic(8); onSelect(b); }} style={{
            width: "100%", padding: "15px 20px", borderRadius: 14,
            border: `1.5px solid ${c}44`, background: `${c}0d`,
            color: c, cursor: "pointer",
            fontFamily: "'Barlow Condensed',sans-serif", fontSize: 17, fontWeight: 700,
            textAlign: "left", display: "flex", alignItems: "center", gap: 14,
          }}>
            <div style={{ width: 22, height: 8, borderRadius: 2, background: c, opacity: 0.8, flexShrink: 0 }} />
            {b} Belt
            <span style={{ marginLeft: "auto", fontSize: 14, opacity: 0.3 }}>›</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const adj = useMemo(() => buildGraph(), []);
  const byId = useMemo(() => { const m = {}; DATA.forEach(t => m[t.id] = t); return m; }, []);
  const { store, saveFlow, setBelt } = useA();

  const [focusId, setFocusId] = useState(null);
  const [fromId, setFromId] = useState(null);
  const [fromAngle, setFromAngle] = useState(null);
  const [navKey, setNavKey] = useState(0);
  const [path, setPath] = useState([]);
  const [detailId, setDetailId] = useState(null);
  const [screen, setScreen] = useState("canvas");
  const [showSave, setShowSave] = useState(false);
  const [matrixTab, setMatrixTab] = useState("techniques"); // 'techniques' | 'arsenal'

  // Onboarding
  const [beltDone, setBeltDone] = useState(true);
  const [started, setStarted] = useState(false);

  const detailTech = detailId ? byId[detailId] : null;
  const startTech = focusId ? byId[focusId] : null;
  const flowTitle = startTech ? `${startTech.name} System` : "TAPGUARD";

  // angle: the D4 angle of the spoke that was tapped (from DiamondCanvas)
  function navigateTo(id, angle) {
    setFromId(focusId);
    setFromAngle(angle != null ? angle : null);
    setFocusId(id);
    setDetailId(null);
    setNavKey(k => k + 1);
    haptic(6);
  }
  function addToPath(id) {
    if (!path.includes(id)) { setPath(p => [...p, id]); haptic(10); }
  }
  function removeFromPath(id) { setPath(p => p.filter(x => x !== id)); }
  function loadFlow(f) {
    const v = (f.path || []).filter(id => byId[id]);
    setFromId(null); setFromAngle(null);
    setPath(v); setFocusId(v[0] || null);
    setNavKey(k => k + 1);
    setDetailId(null);
  }
  function clear() {
    setPath([]); setFocusId(null);
    setFromId(null); setFromAngle(null);
    setDetailId(null);
  }

  const focusInPath = focusId && path.includes(focusId);

  return (
    <div style={{
      width: "100%", height: "100%", background: 'var(--bg-page)',
      display: "flex", flexDirection: "column", overflow: "hidden",
      fontFamily: "'DM Sans',sans-serif",
      maxWidth: 430, margin: "0 auto", position: "relative",
      paddingBottom: 115 // Clear the tab bar
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700&family=DM+Sans:wght@400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
        input,textarea,button{font-family:inherit;outline:none;}
        ::-webkit-scrollbar{display:none;}
        input[type=range]{-webkit-appearance:none;height:4px;border-radius:2px;background:#1e1e1e;}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:currentColor;cursor:pointer;}
      `}</style>

      {/* Onboarding layers */}
      { /* Belt picker completely removed for beginners */}
      {beltDone && !started && (
        <Onboarding belt={store.belt || "White"} byId={byId}
          onSelect={id => { setStarted(true); navigateTo(id); }}
          onSearch={() => { setStarted(true); setScreen("library"); }}
        />
      )}


      {/* Matrix tab bar */}
      <div style={{
        display: "flex", flexShrink: 0,
        background: "var(--bg-card)", borderBottom: "1px solid var(--border)",
        padding: "0 14px",
        position: "relative", zIndex: 300 // Stay above everything in the content area
      }}>
        {[["techniques", "Techniques"], ["arsenal", "Arsenal"]].map(([tab, label]) => (
          <button key={tab} onClick={() => setMatrixTab(tab)} style={{
            flex: 1, minHeight: 38, border: "none", background: "transparent",
            cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600,
            color: matrixTab === tab ? "var(--text-pri)" : 'var(--text-sec)',
            borderBottom: matrixTab === tab ? "2px solid #22c55e" : "2px solid transparent",
            transition: "color 0.15s",
          }}>{label}{tab === "arsenal" && (store.flows || []).length > 0 && (
            <span style={{
              marginLeft: 6, fontSize: 9, fontWeight: 700,
              background: "#22c55e", color: "#fff",
              borderRadius: 8, padding: "1px 5px", verticalAlign: "middle",
            }}>{(store.flows || []).length}</span>
          )}</button>
        ))}
      </div>

      {/* Canvas — Techniques tab */}
      {matrixTab === "techniques" && (
        <>
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            {focusId ? (
              <>
                <DiamondCanvas
                  key={navKey}
                  focusId={focusId} fromId={fromId} fromAngle={fromAngle}
                  path={path} adj={adj} byId={byId} store={store}
                  onNavigate={navigateTo}
                  onOpenDetail={id => setDetailId(id)}
                  onTogglePath={id => path.includes(id) ? removeFromPath(id) : addToPath(id)}
                />
                
                {/* Search Icon - Top Right (Only show if detail sheet is closed) */}
                {!detailId && (
                  <button 
                    onClick={() => { haptic(10); setScreen("library"); }}
                    style={{
                      position: "absolute", top: 18, right: 18, zIndex: 350,
                      width: 44, height: 44, borderRadius: "14px",
                      background: 'var(--bg-card)', border: `1px solid var(--border)`,
                      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: "pointer", transition: "transform 0.2s, background 0.2s",
                      backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)",
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
                    onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke='var(--text-pri)' strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                  </button>
                )}
              </>
            ) : started ? (
              <div style={{
                position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: 16, padding: "32px"
              }}>
                <div style={{
                  fontSize: 13, color: 'var(--border)', textAlign: "center",
                  fontFamily: "'DM Sans',sans-serif", lineHeight: 1.6
                }}>
                  Explore the Matrix by tapping any technique node<br />and discover new connections
                </div>
              </div>
            ) : null}

            {/* Detail sheet */}
            <AnimatePresence>
              {detailTech && (
                <DetailSheet
                  tech={detailTech} path={path} adj={adj} byId={byId}
                  onClose={() => setDetailId(null)}
                  onAddToPath={addToPath}
                  onRemoveFromPath={removeFromPath}
                  onNavigate={navigateTo}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Path builder */}
          <PathBuilder
            path={path} byId={byId} focusId={focusId}
            onTap={navigateTo}
            onRemove={removeFromPath}
            onAddFocus={() => addToPath(focusId)}
            focusInPath={focusInPath}
            onSave={() => setShowSave(true)}
          />
        </>
      )}

      {/* Arsenal tab — embedded inline */}
      {matrixTab === "arsenal" && (
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <Arsenal
            byId={byId}
            adj={adj}
            path={path}
            onBack={() => setMatrixTab("techniques")}
            onLoadFlow={f => { loadFlow(f); setMatrixTab("techniques"); }}
            onNavigate={id => { navigateTo(id); setMatrixTab("techniques"); }}
            onAddToPath={addToPath}
            onRemoveFromPath={removeFromPath}
            embedded
          />
        </div>
      )}

      {/* Library overlay */}
      {screen === "library" && (
        <Library 
          onSelect={id => { 
            navigateTo(id); 
            setDetailId(id); // Open detail sheet after searching
            setScreen("canvas"); 
            setMatrixTab("techniques"); 
          }} 
          onBack={() => setScreen("canvas")} 
        />
      )}
      {showSave && (
        <SaveModal path={path} byId={byId}
          onSave={name => { saveFlow(name, path); setShowSave(false); haptic(15); }}
          onClose={() => setShowSave(false)}
        />
      )}
    </div>
  );
}

export default function BJJFlowBuilder() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Provider><App /></Provider>
    </div>
  );
}

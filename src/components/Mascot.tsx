// Tsar Samuil, the app's mascot: a round little tsar in the same flat style as the illustrations,
// wearing a Byzantine-style crown with hanging pearls, in imperial purple, with laser eyes.
// He breathes, his pearls sway, his eyes glow, and every few seconds he fires his lasers.
// All motion is CSS (see "Mascot" in index.css) and stops when the device asks for reduced motion.
import { useId } from 'react'

const C = {
  violet: '#8b5cf6',
  purple: '#6d28d9',
  lilac: '#c4b5fd',
  pink: '#ec4899',
  rose: '#f9a8d4',
  blue: '#60a5fa',
  green: '#34d399',
  amber: '#fbbf24',
  gold: '#f59e0b',
  cream: '#fde68a',
  paper: '#f4f2ff',
  skin: '#f8c9a4',
  skinShade: '#eaa882',
  beard: '#3b2f5c',
  moustache: '#54447f',
  laser: '#ff3b6b',
}

const EYES = [
  { x: 44, y: 57 },
  { x: 60, y: 57 },
]
/** Where the beams go: off to the right, a little down, toward whatever he is looking at. */
const BEAM_DX = 94
const BEAM_DY = 22

/** A pendilium: a string of pearls hanging from the crown, ending in a jewel. */
function Pearls({ x, delay }: { x: number; delay: string }) {
  return (
    <g className="mascot-sway" style={{ animationDelay: delay }}>
      <line x1={x} y1={42} x2={x} y2={64} stroke={C.amber} strokeWidth="1.2" />
      {[48, 54, 60].map((y) => (
        <circle key={y} cx={x} cy={y} r="1.7" fill={C.paper} />
      ))}
      <path d={`M${x} 64 q3.2 3.4 0 6.6 q-3.2 -3.2 0 -6.6z`} fill={C.blue} />
    </g>
  )
}

/** A four-pointed sparkle. */
function Spark({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const k = r * 0.28
  return <path d={`M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k}Z`} fill={fill} />
}

export function Mascot({ className = '', lasers = true }: { className?: string; lasers?: boolean }) {
  // Gradient ids must be unique on the page, and plain enough to sit in url(#…).
  const id = 'samuil' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className={`mascot ${className}`} viewBox="0 0 140 120" role="img" aria-label="Tsar Samuil, with laser eyes">
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.25" stopColor={C.laser} stopOpacity="0.95" />
          <stop offset="1" stopColor={C.laser} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-robe`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.violet} />
          <stop offset="1" stopColor={C.purple} />
        </linearGradient>
      </defs>

      {/* Body: an imperial purple robe with a jewelled gold collar. */}
      <g className="mascot-breathe">
        <path d="M14 122 C14 98 30 86 52 86 C74 86 90 98 90 122 Z" fill={`url(#${id}-robe)`} />
        <path d="M24 100 Q52 116 80 100" stroke={C.amber} strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="38" cy="106" r="2.2" fill={C.pink} />
        <circle cx="52" cy="109" r="2.8" fill={C.blue} />
        <circle cx="66" cy="106" r="2.2" fill={C.pink} />
        <path d="M52 112 V122" stroke={C.amber} strokeWidth="3" />
      </g>

      <g className="mascot-head">
        {/* Hair at the sides, under the crown. */}
        <ellipse cx="30" cy="54" rx="5" ry="9" fill={C.beard} />
        <ellipse cx="74" cy="54" rx="5" ry="9" fill={C.beard} />

        {/* Face. */}
        <circle cx="52" cy="58" r="24" fill={C.skin} />
        <circle cx="38.5" cy="65" r="3.6" fill={C.rose} opacity="0.55" />
        <circle cx="65.5" cy="65" r="3.6" fill={C.rose} opacity="0.55" />
        <ellipse cx="52" cy="64.5" rx="3" ry="2.6" fill={C.skinShade} />

        {/* A proper tsar's beard, moustache and a small smile. */}
        <path d="M29 58 C29 82 40 96 52 98 C64 96 75 82 75 58 C71 70 62 75 52 75 C42 75 33 70 29 58 Z" fill={C.beard} />
        <path d="M39 73 Q45 66 52 70 Q59 66 65 73 Q58 71.5 52 74.5 Q46 71.5 39 73 Z" fill={C.moustache} />
        <path d="M47.5 79 Q52 82.5 56.5 79" stroke={C.rose} strokeWidth="1.8" fill="none" strokeLinecap="round" />

        {/* Stern brows: he means business. */}
        <g className="mascot-brows">
          <path d="M37 48.5 L48 51.5" stroke={C.beard} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M67 48.5 L56 51.5" stroke={C.beard} strokeWidth="3.2" strokeLinecap="round" />
        </g>

        {/* Crown: a red velvet dome with gold ribs, a jewelled band and a cross on top. */}
        <path d="M30 36 C30 19 41 12 52 12 C63 12 74 19 74 36 Z" fill={C.pink} />
        <path d="M52 12 V36 M41 15.5 C38 22 37 29 37.5 36 M63 15.5 C66 22 67 29 66.5 36" stroke={C.amber} strokeWidth="2.4" fill="none" />
        <rect x="27" y="34" width="50" height="9" rx="2.5" fill={C.amber} />
        <rect x="27" y="34" width="50" height="2.2" rx="1" fill={C.cream} opacity="0.7" />
        {[33, 42.5, 52, 61.5, 71].map((x, i) => (
          <circle key={x} cx={x} cy="38.6" r={i % 2 ? 1.8 : 2.3} fill={i % 2 ? C.paper : i === 2 ? C.green : C.blue} />
        ))}
        <path d="M52 2.5 V12 M48 6 H56" stroke={C.amber} strokeWidth="2.6" strokeLinecap="round" />
        <g className="mascot-twinkle">
          <Spark x={67} y={18} r={3.4} fill={C.cream} />
        </g>
        <Pearls x={29.5} delay="0s" />
        <Pearls x={74.5} delay="-0.4s" />

        {/* Laser eyes: a glow with a lens-flare streak, always on. */}
        {EYES.map((e, i) => (
          <g key={i}>
            <circle cx={e.x} cy={e.y} r="8" fill={`url(#${id}-glow)`} className="mascot-glow" />
            <g className="mascot-flare" style={{ transformOrigin: `${e.x}px ${e.y}px` }}>
              <ellipse cx={e.x} cy={e.y} rx="12" ry="1" fill="#ffd1dc" />
              <ellipse cx={e.x} cy={e.y} rx="0.9" ry="5.5" fill="#ffd1dc" />
            </g>
            <circle cx={e.x} cy={e.y} r="2.6" fill="#fff" />
          </g>
        ))}
      </g>

      {/* Every few seconds: pew. Drawn last, so the beams cross over his beard. */}
      {lasers && (
        <g className="mascot-lasers">
          {EYES.map((e, i) => (
            <g key={i}>
              <line className="mascot-beam" x1={e.x} y1={e.y} x2={e.x + BEAM_DX - i * 16} y2={e.y + BEAM_DY - i * 3.5} pathLength={1} stroke={C.laser} strokeWidth="5" strokeLinecap="round" opacity="0.45" />
              <line className="mascot-beam" x1={e.x} y1={e.y} x2={e.x + BEAM_DX - i * 16} y2={e.y + BEAM_DY - i * 3.5} pathLength={1} stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
          <g className="mascot-hit" style={{ transformOrigin: `${EYES[0].x + BEAM_DX}px ${EYES[0].y + BEAM_DY}px` }}>
            <Spark x={EYES[0].x + BEAM_DX} y={EYES[0].y + BEAM_DY} r={9} fill={C.laser} />
            <Spark x={EYES[0].x + BEAM_DX} y={EYES[0].y + BEAM_DY} r={4.5} fill="#fff" />
            <Spark x={EYES[0].x + BEAM_DX - 8} y={EYES[0].y + BEAM_DY - 9} r={3} fill={C.cream} />
          </g>
        </g>
      )}
    </svg>
  )
}

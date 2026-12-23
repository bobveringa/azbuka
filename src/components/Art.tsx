// Small illustrations for explanation cards and section intros. Each is an SVG on a 200×120 canvas,
// in the app's colours, with a gentle animation that stops when the device asks for reduced motion.
import type { ReactNode } from 'react'
import type { ArtName } from '../data/course'

const C = {
  violet: '#8b5cf6',
  lilac: '#c4b5fd',
  pink: '#ec4899',
  rose: '#f9a8d4',
  blue: '#60a5fa',
  sky: '#bae6fd',
  green: '#34d399',
  mint: '#a7f3d0',
  amber: '#fbbf24',
  cream: '#fde68a',
  ink: '#1e1b3a',
  paper: '#f4f2ff',
}

/** A round little person: head, eyes and a smile. */
function Face({ x, y, r = 16, fill, smile = true }: { x: number; y: number; r?: number; fill: string; smile?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x - r * 0.35} cy={y - r * 0.12} r={r * 0.11} fill={C.ink} />
      <circle cx={x + r * 0.35} cy={y - r * 0.12} r={r * 0.11} fill={C.ink} />
      {smile && <path d={`M${x - r * 0.38} ${y + r * 0.25} Q${x} ${y + r * 0.62} ${x + r * 0.38} ${y + r * 0.25}`} stroke={C.ink} strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />}
    </g>
  )
}

/** A person: a face on a rounded body. Children (an arm) are drawn as part of the body. */
function Person({ x, y, s = 1, fill, label, children }: { x: number; y: number; s?: number; fill: string; label?: string; children?: ReactNode }) {
  return (
    <g>
      {/* Group opacity, so a limb overlapping the body blends into one shape. */}
      <g opacity={0.55}>
        <rect x={x - 15 * s} y={y + 12 * s} width={30 * s} height={26 * s} rx={13 * s} fill={fill} />
        {children}
      </g>
      <Face x={x} y={y} r={13 * s} fill={fill} />
      {label && (
        <text x={x} y={y + 52 * s} textAnchor="middle" className="art-label" lang="bg">
          {label}
        </text>
      )}
    </g>
  )
}

function Bubble({ x, y, w, text, fill, tail = 'left', className = '' }: { x: number; y: number; w: number; text: string; fill: string; tail?: 'left' | 'right'; className?: string }) {
  const tx = tail === 'left' ? x + 14 : x + w - 14
  return (
    <g className={className}>
      <rect x={x} y={y} width={w} height={26} rx={13} fill={fill} />
      <path d={`M${tx - 6} ${y + 24} L${tx + (tail === 'left' ? -8 : 8)} ${y + 34} L${tx + 6} ${y + 24} Z`} fill={fill} />
      <text x={x + w / 2} y={y + 17.5} textAnchor="middle" className="art-bubble-text" lang="bg">
        {text}
      </text>
    </g>
  )
}

function Book() {
  return (
    <>
      <path d="M100 30 C80 20 50 20 34 26 L34 96 C50 90 80 90 100 100 Z" fill={C.lilac} />
      <path d="M100 30 C120 20 150 20 166 26 L166 96 C150 90 120 90 100 100 Z" fill={C.rose} />
      <path d="M100 30 L100 100" stroke={C.ink} strokeWidth="2" opacity="0.3" />
      <text x="66" y="72" textAnchor="middle" className="art-big" fill={C.ink} lang="bg">
        А
      </text>
      <text x="134" y="72" textAnchor="middle" className="art-big" fill={C.ink} lang="bg">
        а
      </text>
      <g className="art-twinkle">
        <path d="M172 14 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill={C.amber} />
        <path d="M24 16 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z" fill={C.cream} />
      </g>
    </>
  )
}

function Wave() {
  return (
    <>
      <circle cx="160" cy="26" r="14" fill={C.amber} className="art-pulse" />
      <path d="M0 104 Q50 84 100 98 T200 92 L200 120 L0 120Z" fill={C.violet} opacity="0.35" />
      <Person x={64} y={56} fill={C.rose} />
      {/* A waving-hand emoji reads far better at this size than a drawn arm. */}
      <g className="art-wave" style={{ transformOrigin: '96px 62px' }}>
        <text x="96" y="60" textAnchor="middle" fontSize="26" aria-hidden="true">
          👋
        </text>
      </g>
      <Bubble x={112} y={46} w={82} text="Здравей!" fill={C.paper} className="art-pop" />
    </>
  )
}

function Nod() {
  return (
    <>
      <g className="art-shake">
        <Face x={58} y={56} r={24} fill={C.green} />
      </g>
      <path d="M24 56 h-12 m5 -5 l-5 5 5 5 M92 56 h12 m-5 -5 l5 5 -5 5" stroke={C.mint} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="58" y="108" textAnchor="middle" className="art-label" lang="bg">
        да
      </text>
      <g className="art-nod">
        <Face x={142} y={56} r={24} fill={C.pink} />
      </g>
      <path d="M176 44 v-12 m-5 5 l5 -5 5 5 M176 68 v12 m-5 -5 l5 5 5 -5" stroke={C.rose} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="142" y="108" textAnchor="middle" className="art-label" lang="bg">
        не
      </text>
    </>
  )
}

function People() {
  const ps: [number, string, string][] = [
    [30, C.amber, 'аз'],
    [77, C.lilac, 'ти'],
    [123, C.blue, 'той'],
    [170, C.pink, 'тя'],
  ]
  return (
    <>
      {ps.map(([x, fill, label], i) => (
        <g key={label} className="art-bob" style={{ animationDelay: `${i * 0.25}s` }}>
          <Person x={x} y={44} fill={fill} label={label} />
        </g>
      ))}
    </>
  )
}

function Be() {
  return (
    <>
      <g className="art-slide-l">
        <path d="M8 40 h52 v12 a8 8 0 0 1 0 16 v12 h-52z" fill={C.lilac} />
        <text x="32" y="67" textAnchor="middle" className="art-mid" fill={C.ink} lang="bg">
          аз
        </text>
      </g>
      <g className="art-slide-r">
        <path d="M68 40 h58 v40 h-58 v-12 a8 8 0 0 0 0 -16z" fill={C.pink} />
        <text x="99" y="67" textAnchor="middle" className="art-mid" fill={C.paper} lang="bg">
          съм
        </text>
      </g>
      <text x="134" y="67" className="art-mid" fill={C.paper}>
        =
      </text>
      <text x="152" y="67" className="art-mid" fill={C.cream}>
        I am
      </text>
    </>
  )
}

function Family() {
  return (
    <>
      <path d="M72 24 H128 M100 24 V48 M72 70 H128 M100 70 V84" stroke={C.lilac} strokeWidth="2" fill="none" opacity="0.6" />
      <Person x={60} y={20} s={0.65} fill={C.cream} />
      <Person x={140} y={20} s={0.65} fill={C.cream} />
      <Person x={60} y={64} s={0.75} fill={C.blue} />
      <Person x={140} y={64} s={0.75} fill={C.pink} />
      <g className="art-bob">
        <Person x={100} y={94} s={0.55} fill={C.green} />
      </g>
      <text x="44" y="24" textAnchor="end" className="art-label art-label--sm" lang="bg">
        баба
      </text>
      <text x="156" y="24" className="art-label art-label--sm" lang="bg">
        дядо
      </text>
      <text x="42" y="68" textAnchor="end" className="art-label art-label--sm" lang="bg">
        мама
      </text>
      <text x="158" y="68" className="art-label art-label--sm" lang="bg">
        татко
      </text>
    </>
  )
}

function Gender() {
  const cards: [number, string, string, string, string][] = [
    [8, C.blue, 'той', 'сто', 'л'],
    [72, C.pink, 'тя', 'мас', 'а'],
    [136, C.green, 'то', 'каф', 'е'],
  ]
  return (
    <>
      {cards.map(([x, fill, pro, stem, end], i) => (
        <g key={pro} className="art-rise" style={{ animationDelay: `${i * 0.15}s` }}>
          <rect x={x} y="14" width="56" height="92" rx="14" fill={fill} opacity="0.18" stroke={fill} strokeWidth="1.5" />
          <text x={x + 28} y="44" textAnchor="middle" className="art-mid" fill={fill} lang="bg">
            {pro}
          </text>
          <text x={x + 28} y="84" textAnchor="middle" className="art-word" fill={C.paper} lang="bg">
            {stem}
            <tspan fill={fill} fontWeight="800">
              {end}
            </tspan>
          </text>
        </g>
      ))}
    </>
  )
}

function SunMoon() {
  const stops: [number, string][] = [
    [26, 'утро'],
    [100, 'ден'],
    [146, 'вечер'],
    [184, 'нощ'],
  ]
  return (
    <>
      <path d="M12 96 Q100 -6 188 96" stroke={C.lilac} strokeWidth="2" strokeDasharray="4 6" fill="none" opacity="0.6" />
      <circle cx="26" cy="80" r="9" fill={C.cream} />
      <circle cx="100" cy="26" r="13" fill={C.amber} className="art-pulse" />
      <circle cx="146" cy="56" r="10" fill={C.pink} />
      <g className="art-twinkle">
        <circle cx="182" cy="86" r="9" fill={C.paper} />
        <circle cx="187" cy="82" r="8" fill="#1a1630" />
      </g>
      {stops.map(([x, t]) => (
        <text key={t} x={x} y="114" textAnchor="middle" className="art-label art-label--sm" lang="bg">
          {t}
        </text>
      ))}
    </>
  )
}

function Cheese() {
  return (
    <>
      <g className="art-rise">
        <rect x="26" y="44" width="62" height="48" rx="6" fill={C.paper} />
        <circle cx="44" cy="60" r="4" fill="#d9d4f5" />
        <circle cx="70" cy="74" r="5" fill="#d9d4f5" />
        <text x="57" y="112" textAnchor="middle" className="art-label" lang="bg">
          сирене
        </text>
      </g>
      <g className="art-rise" style={{ animationDelay: '0.2s' }}>
        <path d="M112 92 L176 92 L176 54 Z" fill={C.amber} />
        <path d="M112 92 L176 54 L182 58 L120 94 Z" fill={C.cream} />
        <circle cx="160" cy="80" r="4" fill="#f59e0b" />
        <circle cx="146" cy="86" r="3" fill="#f59e0b" />
        <text x="146" y="112" textAnchor="middle" className="art-label" lang="bg">
          кашкавал
        </text>
      </g>
    </>
  )
}

function Cup() {
  return (
    <>
      <g className="art-steam">
        <path d="M86 40 q-6 -8 0 -16 q6 -8 0 -16" stroke={C.lilac} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M100 40 q-6 -8 0 -16 q6 -8 0 -16" stroke={C.lilac} strokeWidth="3" fill="none" strokeLinecap="round" style={{ animationDelay: '0.5s' }} />
        <path d="M114 40 q-6 -8 0 -16 q6 -8 0 -16" stroke={C.lilac} strokeWidth="3" fill="none" strokeLinecap="round" style={{ animationDelay: '1s' }} />
      </g>
      <path d="M70 46 h60 v30 a24 24 0 0 1 -24 24 h-12 a24 24 0 0 1 -24 -24z" fill={C.pink} />
      <path d="M130 54 a12 12 0 0 1 0 24" stroke={C.pink} strokeWidth="6" fill="none" />
      <ellipse cx="100" cy="47" rx="30" ry="5" fill="#7c2d12" />
      <ellipse cx="100" cy="106" rx="46" ry="5" fill={C.violet} opacity="0.4" />
      <text x="100" y="82" textAnchor="middle" className="art-label" fill={C.paper} lang="bg">
        моля
      </text>
    </>
  )
}

function Paw() {
  const paw = (x: number, y: number, r: number, delay: number) => (
    <g className="art-step" style={{ animationDelay: `${delay}s` }} transform={`translate(${x} ${y}) rotate(${r})`}>
      <ellipse cx="0" cy="6" rx="8" ry="7" fill={C.lilac} />
      <circle cx="-8" cy="-5" r="3.5" fill={C.lilac} />
      <circle cx="-2.5" cy="-9" r="3.5" fill={C.lilac} />
      <circle cx="3.5" cy="-9" r="3.5" fill={C.lilac} />
      <circle cx="9" cy="-5" r="3.5" fill={C.lilac} />
    </g>
  )
  return (
    <>
      {paw(24, 100, -20, 0)}
      {paw(50, 84, 10, 0.3)}
      {paw(78, 98, -10, 0.6)}
      {paw(104, 80, 15, 0.9)}
      <Bubble x={20} y={14} w={74} text="бау-бау!" fill={C.amber} className="art-pop" />
      <Bubble x={118} y={34} w={62} text="мяу!" fill={C.rose} tail="right" className="art-pop art-pop--late" />
    </>
  )
}

function Sizes() {
  return (
    <>
      <g className="art-bob">
        {[28, 44, 66, 82].map((x) => (
          <rect key={x} x={x} y="78" width="11" height="22" rx="4" fill="#a78bfa" />
        ))}
        <ellipse cx="58" cy="66" rx="42" ry="26" fill={C.lilac} />
        <circle cx="102" cy="54" r="20" fill={C.lilac} />
        <ellipse cx="92" cy="54" rx="11" ry="15" fill="#a78bfa" />
        <circle cx="108" cy="50" r="2.6" fill={C.ink} />
        <path d="M118 58 q10 18 2 36" stroke={C.lilac} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M17 60 q-8 6 -6 14" stroke={C.lilac} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <g className="art-bob" style={{ animationDelay: '0.4s' }}>
        <ellipse cx="162" cy="92" rx="14" ry="9" fill={C.rose} />
        <circle cx="174" cy="86" r="6" fill={C.rose} />
        <circle cx="172" cy="79" r="4" fill="#f472b6" />
        <circle cx="177" cy="85" r="1.4" fill={C.ink} />
        <path d="M148 94 q-12 2 -14 -8" stroke={C.rose} strokeWidth="2" fill="none" />
      </g>
      <text x="64" y="116" textAnchor="middle" className="art-label" lang="bg">
        голям
      </text>
      <text x="162" y="116" textAnchor="middle" className="art-label" lang="bg">
        малък
      </text>
    </>
  )
}

function Question() {
  return (
    <>
      <text x="100" y="94" textAnchor="middle" className="art-huge art-bob" fill={C.pink}>
        ?
      </text>
      {(
        [
          [34, 30, 'кой?', C.blue],
          [166, 40, 'какво?', C.green],
          [40, 92, 'къде?', C.amber],
          [160, 98, 'как?', C.lilac],
        ] as const
      ).map(([x, y, t, fill], i) => (
        <g key={t} className="art-float" style={{ animationDelay: `${i * 0.4}s` }}>
          <rect x={x - 28} y={y - 14} width="56" height="22" rx="11" fill={fill} opacity="0.9" />
          <text x={x} y={y + 1.5} textAnchor="middle" className="art-bubble-text" lang="bg">
            {t}
          </text>
        </g>
      ))}
    </>
  )
}

function Chat() {
  return (
    <>
      <Person x={26} y={70} s={0.8} fill={C.amber} />
      <Person x={174} y={70} s={0.8} fill={C.blue} />
      <Bubble x={46} y={14} w={86} text="Как си?" fill={C.cream} className="art-pop" />
      <Bubble x={58} y={56} w={100} text="Добре съм!" fill={C.sky} tail="right" className="art-pop art-pop--late" />
    </>
  )
}

function Dice() {
  const pip = (cx: number, cy: number) => <circle cx={cx} cy={cy} r="4.5" fill={C.ink} />
  return (
    <>
      <g className="art-roll" style={{ transformOrigin: '64px 62px' }}>
        <rect x="36" y="34" width="56" height="56" rx="12" fill={C.paper} />
        {pip(50, 48)}
        {pip(64, 62)}
        {pip(78, 76)}
      </g>
      <g className="art-roll art-roll--2" style={{ transformOrigin: '138px 58px' }}>
        <rect x="110" y="30" width="56" height="56" rx="12" fill={C.pink} />
        {pip(124, 44)}
        {pip(152, 44)}
        {pip(138, 58)}
        {pip(124, 72)}
        {pip(152, 72)}
      </g>
      <text x="64" y="112" textAnchor="middle" className="art-label" lang="bg">
        три
      </text>
      <text x="138" y="112" textAnchor="middle" className="art-label" lang="bg">
        пет
      </text>
    </>
  )
}

function Apple({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -10 C-14 -18 -22 0 -14 12 C-8 20 -2 18 0 16 C2 18 8 20 14 12 C22 0 14 -18 0 -10Z" fill="#f43f5e" />
      <path d="M0 -10 q2 -8 8 -10" stroke="#7c2d12" strokeWidth="2" fill="none" />
      <path d="M3 -14 q8 -6 12 0 q-8 4 -12 0z" fill={C.green} />
    </g>
  )
}

function Plural() {
  return (
    <>
      <g className="art-rise">
        <Apple x={40} y={56} s={1.3} />
      </g>
      <path d="M72 58 h26 m-7 -6 l7 6 -7 6" stroke={C.lilac} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {(
        [
          [124, 44],
          [156, 40],
          [138, 70],
          [170, 68],
        ] as const
      ).map(([x, y], i) => (
        <g key={i} className="art-rise" style={{ animationDelay: `${0.2 + i * 0.12}s` }}>
          <Apple x={x} y={y} />
        </g>
      ))}
      <text x="40" y="104" textAnchor="middle" className="art-label" lang="bg">
        ябълк<tspan fill={C.rose}>а</tspan>
      </text>
      <text x="148" y="104" textAnchor="middle" className="art-label" lang="bg">
        ябълк<tspan fill={C.green}>и</tspan>
      </text>
    </>
  )
}

function OnTen() {
  return (
    <>
      <g className="art-drop">
        <rect x="88" y="16" width="24" height="24" rx="6" fill={C.pink} />
        <text x="100" y="33" textAnchor="middle" className="art-label" fill={C.paper}>
          1
        </text>
      </g>
      <text x="100" y="56" textAnchor="middle" className="art-label art-label--sm" fill={C.rose} lang="bg">
        на
      </text>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={45 + i * 11} y="62" width="9" height="24" rx="3" fill={C.lilac} opacity={0.6 + (i % 2) * 0.3} />
      ))}
      <text x="100" y="110" textAnchor="middle" className="art-word" fill={C.paper} lang="bg">
        едно·<tspan fill={C.rose}>на</tspan>·десет
      </text>
    </>
  )
}

function Coin() {
  return (
    <>
      <g className="art-spin" style={{ transformOrigin: '76px 60px' }}>
        <circle cx="76" cy="60" r="38" fill={C.amber} />
        <circle cx="76" cy="60" r="30" fill="none" stroke="#f59e0b" strokeWidth="3" />
        <text x="76" y="74" textAnchor="middle" className="art-big" fill="#92400e">
          €
        </text>
      </g>
      <g className="art-float">
        <circle cx="152" cy="44" r="18" fill="#e5e7eb" />
        <circle cx="152" cy="44" r="13" fill="none" stroke="#9ca3af" strokeWidth="1.5" />
        <text x="152" y="49" textAnchor="middle" className="art-label art-label--dark">
          50
        </text>
      </g>
      <text x="152" y="84" textAnchor="middle" className="art-label" lang="bg">
        цента
      </text>
      <text x="76" y="114" textAnchor="middle" className="art-label" lang="bg">
        евро
      </text>
    </>
  )
}

function Bag() {
  return (
    <>
      <path d="M58 46 h84 l8 60 h-100z" fill={C.violet} />
      <path d="M80 46 v-8 a20 20 0 0 1 40 0 v8" stroke={C.lilac} strokeWidth="5" fill="none" />
      <g className="art-drop">
        <Apple x={100} y={30} s={0.9} />
      </g>
      <text x="100" y="86" textAnchor="middle" className="art-mid" fill={C.paper} lang="bg">
        имам
      </text>
      <g className="art-float" style={{ animationDelay: '0.6s' }}>
        <circle cx="172" cy="40" r="14" fill="none" stroke={C.rose} strokeWidth="3" />
        <path d="M162 50 l20 -20" stroke={C.rose} strokeWidth="3" />
        <text x="172" y="72" textAnchor="middle" className="art-label art-label--sm" lang="bg">
          нямам
        </text>
      </g>
    </>
  )
}

const ART: Record<ArtName, () => ReactNode> = {
  book: Book,
  wave: Wave,
  nod: Nod,
  people: People,
  be: Be,
  family: Family,
  gender: Gender,
  sunmoon: SunMoon,
  cheese: Cheese,
  cup: Cup,
  paw: Paw,
  sizes: Sizes,
  question: Question,
  chat: Chat,
  dice: Dice,
  plural: Plural,
  onten: OnTen,
  coin: Coin,
  bag: Bag,
}

export function Art({ name, className = '' }: { name: ArtName; className?: string }) {
  const Draw = ART[name]
  return (
    <svg className={`art ${className}`} viewBox="0 0 200 120" aria-hidden="true" data-art={name}>
      <Draw />
    </svg>
  )
}

// Shtarko (Щърко) the stork, the app's mascot, in the same flat style as the illustrations. Around the
// neck is a martenitsa, the red and white charm Bulgarians wear in March until they see their first stork.
// The stork breathes, blinks, sways the tassels, and every few seconds claps its beak, as storks do.
// All motion is CSS (see "Mascot" in index.css) and stops when the device asks for reduced motion.

const C = {
  white: '#ffffff',
  shade: '#ddd6fe',
  black: '#2e2548',
  feather: '#4a3d6e',
  beak: '#f4511e',
  beakShade: '#d63c0f',
  rose: '#f9a8d4',
  red: '#e11d48',
}

/** One martenitsa tassel, hanging from (x, y). */
function Tassel({ x, y, fill, band, delay }: { x: number; y: number; fill: string; band: string; delay: string }) {
  return (
    <g className="mascot-sway" style={{ animationDelay: delay }}>
      <path d={`M${x} ${y} V${y + 7}`} stroke={fill} strokeWidth="1.8" />
      <path
        d={`M${x - 2.6} ${y + 8} L${x - 4.6} ${y + 20} L${x - 1.6} ${y + 18.6} L${x} ${y + 20.6} L${x + 1.6} ${y + 18.6} L${x + 4.6} ${y + 20} L${x + 2.6} ${y + 8}Z`}
        fill={fill}
        stroke={C.red}
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <circle cx={x} cy={y + 7.5} r="3.4" fill={fill} stroke={C.red} strokeWidth="0.8" />
      <path d={`M${x - 3} ${y + 11.2} H${x + 3}`} stroke={band} strokeWidth="1.8" />
    </g>
  )
}

export function Mascot({ className = '' }: { className?: string }) {
  return (
    <svg className={`mascot ${className}`} viewBox="0 0 122 132" role="img" aria-label="Shtarko the stork, wearing a red and white martenitsa">
      {/* Legs: standing on one, the other tucked up. */}
      <g stroke={C.beakShade} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M54 96 L64 107 L50 112" />
        <path d="M44 96 V127 M36 128.5 L44 126 L54 128.5" stroke={C.beak} />
      </g>

      <g className="mascot-breathe">
        {/* Tail and body. */}
        <path d="M20 72 L4 88 L24 92Z" fill={C.shade} stroke={C.shade} strokeWidth="3" strokeLinejoin="round" />
        <path d="M12 84 C16 64 40 56 60 60 C78 64 82 82 70 93 C56 106 24 104 12 84Z" fill={C.white} />
        <path d="M14 87 C28 98 52 100 73 89 C60 106 26 105 14 87Z" fill={C.shade} />
        {/* Folded wing, with a stork's black flight feathers. */}
        <path d="M54 72 C54 90 34 96 3 97 C10 93 12 90 14 86 C10 87 7 87 4 86 C16 80 20 74 28 70Z" fill={C.black} />
        <path d="M46 84 C36 90 26 92 17 92.5 M38 79 C31 83 25 85 18 85.5" stroke={C.feather} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M22 74 C28 62 48 60 56 68 C58 78 50 82 45 78 C42 83 35 82 33 77 C29 80 24 79 22 74Z" fill={C.shade} />
      </g>

      <g className="mascot-head">
        {/* Neck and head. */}
        <path d="M64 76 C74 62 62 50 68 32" stroke={C.white} strokeWidth="19" fill="none" strokeLinecap="round" />
        <circle cx="70" cy="28" r="16" fill={C.white} />
        <path d="M58 17 C52 14 50 16 47 13 C48 20 51 24 56 25Z" fill={C.white} />

        {/* Long red beak; the lower half claps. */}
        <path className="mascot-jaw" d="M82 31 L117 38.5 L83 38.5 C81 36 81 33 82 31Z" fill={C.beakShade} />
        <path d="M83 23 C95 25 108 32 119 38.5 L82 34 C80 30 81 26 83 23Z" fill={C.beak} />

        {/* Eye and cheek. */}
        <g className="mascot-blink">
          <ellipse cx="74" cy="25.5" rx="4" ry="4.6" fill={C.black} />
          <circle cx="75.5" cy="23.8" r="1.5" fill="#fff" />
        </g>
        <circle cx="70" cy="35" r="3.6" fill={C.rose} opacity="0.6" />

        {/* Martenitsa: a twisted red and white cord, tied at the front with two tassels. */}
        <path d="M56.5 57 Q66 65 76.5 57" stroke={C.red} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M58 58.2 Q66 64.5 75.5 58" stroke="#fff" strokeWidth="3.4" strokeDasharray="2.6 3" fill="none" />
        <Tassel x={65} y={62} fill={C.red} band="#fff" delay="0s" />
        <Tassel x={74} y={60} fill="#ffffff" band={C.red} delay="-0.5s" />
        <circle cx="69.5" cy="61.5" r="3" fill={C.red} />
      </g>
    </svg>
  )
}

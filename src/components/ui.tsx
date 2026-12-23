import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { canPlay, speak } from '../lib/speech'

export function Ring({ value, size = 64, stroke = 7, children, color }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="ring-track" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          className="ring-fill"
          style={{ strokeDasharray: c, strokeDashoffset: c * (1 - v), stroke: color }}
        />
      </svg>
      <div className="ring-label">{children}</div>
    </div>
  )
}

export function SpeakButton({
  text,
  size = 'md',
  slow,
  label,
  autoPlay,
  className = '',
}: {
  text: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  slow?: boolean
  label?: string
  autoPlay?: boolean
  className?: string
}) {
  const [playing, setPlaying] = useState(false)
  const play = () => {
    setPlaying(true)
    speak(text, { slow, onEnd: () => setPlaying(false) })
    // Safety net in case the engine never fires onend.
    setTimeout(() => setPlaying(false), 2500)
  }
  useEffect(() => {
    if (autoPlay && canPlay(text)) {
      const t = setTimeout(play, 250)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, autoPlay])
  // Nothing to play: no recording, and no Bulgarian voice on this device.
  if (!canPlay(text)) return null
  return (
    <button
      type="button"
      className={`speak speak--${size} ${playing ? 'is-playing' : ''} ${className}`}
      onClick={play}
      aria-label={label ?? (slow ? 'Play slowly' : 'Play sound')}
    >
      <Icon name={slow ? 'slow' : 'speaker'} size={size === 'xl' ? 40 : size === 'lg' ? 30 : size === 'sm' ? 18 : 22} />
      {label && (
        <span>
          <Mixed text={label} />
        </span>
      )}
    </button>
  )
}

/** Text that may hold Bulgarian words: marks each Cyrillic run as Bulgarian, so it gets the Bulgarian letter shapes. */
export function Mixed({ text }: { text: string }) {
  return text.split(/([\u0301Ѐ-ӿ]+(?:[\s.,…?!-]+[\u0301Ѐ-ӿ]+)*)/).map((part, i) =>
    i % 2 ? (
      <span key={i} lang="bg">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

export function Sheet({ open, onClose, children, className = '' }: { open: boolean; onClose: () => void; children: ReactNode; className?: string }) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className={`sheet ${className}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="sheet-handle" />
        <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close">
          <Icon name="x" size={20} />
        </button>
        {children}
      </div>
    </div>
  )
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="toggle-row">
      <span>
        <span className="toggle-label">{label}</span>
        {hint && <span className="toggle-hint">{hint}</span>}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle" aria-hidden="true" />
    </label>
  )
}

export function Bar({ value, hue }: { value: number; hue?: number }) {
  return (
    <div className="bar">
      <div
        className="bar-fill"
        style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, ...(hue !== undefined ? { background: `linear-gradient(90deg, hsl(${hue} 85% 60%), hsl(${hue + 30} 90% 65%))` } : {}) }}
      />
    </div>
  )
}

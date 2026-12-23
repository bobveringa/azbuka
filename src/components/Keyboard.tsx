import { useCallback, useEffect, useState } from 'react'
import { Icon } from './Icon'
import { sfx } from '../lib/sfx'

// Bulgarian phonetic layout: letters sit roughly where their Latin look-alikes are.
const ROWS = [
  ['я', 'в', 'е', 'р', 'т', 'ъ', 'у', 'и', 'о', 'п', 'ш', 'щ'],
  ['а', 'с', 'д', 'ф', 'г', 'х', 'й', 'к', 'л', 'ю'],
  ['з', 'ь', 'ц', 'ж', 'б', 'н', 'м', 'ч'],
]

// Lets desktop users type with a normal QWERTY keyboard using the same phonetic mapping.
const PHONETIC: Record<string, string> = {
  q: 'я', w: 'в', e: 'е', r: 'р', t: 'т', y: 'ъ', u: 'у', i: 'и', o: 'о', p: 'п', '[': 'ш', ']': 'щ',
  a: 'а', s: 'с', d: 'д', f: 'ф', g: 'г', h: 'х', j: 'й', k: 'к', l: 'л', '\\': 'ю',
  z: 'з', x: 'ь', c: 'ц', v: 'ж', b: 'б', n: 'н', m: 'м', '`': 'ч',
}

// What Shift turns those keys into.
const SHIFTED: Record<string, string> = { '{': 'ш', '}': 'щ', '|': 'ю', '~': 'ч' }

/** Which letters the keyboard types: small ones, capitals, or small ones with a Shift key. */
export type Caps = 'lower' | 'upper' | 'shift'

export function Keyboard({
  onKey,
  onDelete,
  onEnter,
  disabled,
  highlight,
  caps = 'lower',
}: {
  onKey: (k: string) => void
  onDelete: () => void
  onEnter: () => void
  disabled?: boolean
  highlight?: string | null
  caps?: Caps
}) {
  const [shifted, setShifted] = useState(false)
  const upper = caps === 'upper' || (caps === 'shift' && shifted)
  const type = useCallback(
    (k: string, up: boolean) => {
      onKey(up ? k.toUpperCase() : k)
      setShifted(false)
    },
    [onKey],
  )

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter') {
        e.preventDefault()
        onEnter()
        return
      }
      if (disabled) return
      if (e.key === 'Backspace') {
        e.preventDefault()
        onDelete()
        return
      }
      const k = e.key.toLowerCase()
      const up = caps === 'upper' || (caps === 'shift' && (shifted || e.shiftKey))
      if (/^[а-яѝ]$/.test(k)) type(k, up)
      else if (PHONETIC[k] ?? SHIFTED[k]) type(PHONETIC[k] ?? SHIFTED[k], up)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [type, onDelete, onEnter, disabled, caps, shifted])

  const press = (k: string) => {
    if (disabled) return
    sfx('tap')
    type(k, upper)
  }

  return (
    <div className={`kb ${disabled ? 'kb--disabled' : ''}`} lang="bg">
      {ROWS.map((row, i) => (
        <div className="kb-row" key={i}>
          {i === 2 && caps === 'shift' && (
            <button
              className={`kb-key kb-key--wide ${shifted ? 'kb-key--on' : ''}`}
              aria-label="Shift"
              aria-pressed={shifted}
              onPointerDown={(e) => {
                e.preventDefault()
                if (!disabled) setShifted((v) => !v)
              }}
            >
              <Icon name="shift" size={20} />
            </button>
          )}
          {row.map((k) => (
            <button
              key={k}
              className={`kb-key ${highlight === k ? 'kb-key--hint' : ''}`}
              onPointerDown={(e) => {
                e.preventDefault()
                press(k)
              }}
            >
              {upper ? k.toUpperCase() : k}
            </button>
          ))}
          {i === 2 && (
            <button
              className="kb-key kb-key--wide"
              aria-label="Delete"
              onPointerDown={(e) => {
                e.preventDefault()
                if (!disabled) onDelete()
              }}
            >
              <Icon name="delete" size={20} />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

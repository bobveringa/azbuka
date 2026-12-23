import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { isNative } from '../lib/native'
import { listen, pronunciationScore, recognitionSupported, type ListenHandle } from '../lib/speech'

export type PronounceResult = { score: number; heard: string }

const ERRORS: Record<string, string> = {
  'not-allowed': `Microphone access was blocked. Allow it in your ${isNative ? 'phone’s app' : 'browser'} settings.`,
  'service-not-allowed': `Speech recognition isn’t available ${isNative ? 'on this phone' : 'in this browser'}.`,
  'no-speech': 'I didn’t hear anything. Tap the mic and try again.',
  'no-match': 'I didn’t catch that. Tap the mic and try again.',
  'audio-capture': 'No microphone was found.',
  network: 'Speech recognition needs an internet connection.',
  'language-not-supported': isNative
    ? 'Your phone couldn’t check Bulgarian speech. Connect to the internet and try again.'
    : 'This browser can’t recognize Bulgarian speech.',
}

/** Errors that trying again won't fix. */
const DEAD_ENDS = ['service-not-allowed', 'network', 'language-not-supported']

export function Pronounce({
  target,
  onResult,
  onUnavailable,
  compact,
}: {
  target: string
  onResult?: (r: PronounceResult) => void
  /** Called with the reason when speech can't be checked on this device right now. */
  onUnavailable?: (reason: string) => void
  compact?: boolean
}) {
  const [state, setState] = useState<'idle' | 'listening' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<PronounceResult | null>(null)
  const [error, setError] = useState('')
  const handle = useRef<ListenHandle | null>(null)
  /** Misses in a row. Android also says it didn't understand when it has no Bulgarian, so a long run hints at that. */
  const misses = useRef(0)

  useEffect(() => {
    setState('idle')
    setResult(null)
    return () => handle.current?.stop()
  }, [target])

  if (!recognitionSupported)
    return <p className="muted small">Pronunciation checking needs Chrome, Edge or Safari.</p>

  const start = () => {
    if (state === 'listening') {
      handle.current?.stop()
      return
    }
    setError('')
    setState('listening')
    let errored = false
    handle.current = listen({
      onResult: (alts) => {
        misses.current = 0
        const r = pronunciationScore(target, alts)
        setResult(r)
        setState('done')
        onResult?.(r)
      },
      onError: (e) => {
        if (errored) return
        errored = true
        if (e === 'aborted') return
        if (onUnavailable && DEAD_ENDS.includes(e)) return onUnavailable(ERRORS[e])
        if (e === 'no-match') misses.current++
        setError(misses.current >= 3 ? `${ERRORS[e]} If this keeps happening, check that you’re online and that your phone’s speech recognition supports Bulgarian.` : (ERRORS[e] ?? 'Something went wrong. Try again.'))
        setState((s) => (s === 'done' ? s : 'error'))
      },
      onEnd: () => setState((s) => (s === 'listening' ? 'idle' : s)),
    })
  }

  const verdict = result ? (result.score >= 0.75 ? 'great' : result.score >= 0.45 ? 'close' : 'off') : null

  return (
    <div className={`pron ${compact ? 'pron--compact' : ''}`}>
      <button className={`mic ${state === 'listening' ? 'is-listening' : ''}`} onClick={start} aria-label={state === 'listening' ? 'Stop listening' : 'Start speaking'}>
        <span className="mic-pulse" />
        <Icon name="mic" size={compact ? 24 : 32} />
      </button>
      <div className="pron-text" aria-live="polite">
        {state === 'listening' && <span className="pron-status">Listening… say “<span lang="bg">{target}</span>”</span>}
        {state === 'idle' && <span className="pron-status muted">Tap the mic and say “<span lang="bg">{target}</span>”</span>}
        {state === 'error' && <span className="pron-status warn">{error}</span>}
        {state === 'done' && result && (
          <>
            <span className={`pron-verdict pron-verdict--${verdict}`}>
              {verdict === 'great' ? 'Great pronunciation!' : verdict === 'close' ? 'Close! Try once more' : 'Not quite. Listen and try again'}
            </span>
            <span className="pron-heard muted">
              Heard: <b lang="bg">{result.heard || '…'}</b>
            </span>
          </>
        )}
      </div>
    </div>
  )
}

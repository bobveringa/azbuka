import type { Answer } from './Questions'

/** Skips speaking for the rest of the round. */
export function SkipSpeaking({ onAnswer, label = 'Can’t speak right now' }: { onAnswer: (a: Answer) => void; label?: string }) {
  return (
    <button
      className="link-btn link-btn--center"
      onClick={() => onAnswer({ correct: true, right: [], wrong: [], skipped: true, detail: <>Skipped. You can practise speaking any time.</> })}
    >
      {label}
    </button>
  )
}

import { useState } from 'react'
import { recordingSupported } from '../lib/recorder'
import { canCheckSpeech } from '../lib/speech'
import { Pronounce, type PronounceResult } from './Pronounce'
import type { Answer } from './Questions'
import { Recorder } from './Recorder'

/** Say a word or sentence. Checked by speech recognition where that works, otherwise recorded to compare with the model. */
export function SayIt({
  target,
  compact,
  onResult,
  onRecorded,
}: {
  target: string
  compact?: boolean
  onResult?: (r: PronounceResult) => void
  onRecorded?: () => void
}) {
  const [checking, setChecking] = useState(canCheckSpeech)
  const [reason, setReason] = useState('')
  if (checking)
    return (
      <Pronounce
        target={target}
        compact={compact}
        onResult={onResult}
        onUnavailable={(why) => {
          setReason(why)
          setChecking(false)
        }}
      />
    )
  return (
    <>
      {reason && (
        <p className="muted small rec-blocked">
          {reason}
          {recordingSupported && ' You can record yourself and compare instead.'}
        </p>
      )}
      <Recorder say={target} compact={compact} onRecorded={onRecorded} />
    </>
  )
}

/** Skips speaking for the rest of the round. */
export function SkipSpeaking({ onAnswer }: { onAnswer: (a: Answer) => void }) {
  return (
    <button
      className="link-btn link-btn--center"
      onClick={() => onAnswer({ correct: true, right: [], wrong: [], skipped: true, detail: <>Skipped. You can practise speaking any time.</> })}
    >
      Can’t speak right now
    </button>
  )
}

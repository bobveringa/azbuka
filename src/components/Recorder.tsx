import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { SpeakButton } from './ui'
import { isNative } from '../lib/native'
import { record, recordingSupported, type Recording } from '../lib/recorder'
import { playRecording, stopAudio } from '../lib/speech'

/** Time to say it: 3 seconds, or more for a sentence. */
const maxMs = (say: string) => Math.max(3000, 2000 + say.length * 150)

/** Say it, then hear yourself next to the model. For when speech recognition can't judge it: single sounds, or no Bulgarian on this device. */
export function Recorder({ say, compact, onRecorded }: { say: string; compact?: boolean; onRecorded?: () => void }) {
  const [state, setState] = useState<'idle' | 'starting' | 'recording' | 'playing' | 'done' | 'blocked'>(recordingSupported ? 'idle' : 'blocked')
  const rec = useRef<Recording | null>(null)
  const url = useRef<string | null>(null)
  const stopPlayback = useRef<(() => void) | null>(null)
  /** Counts playbacks, so one that was cut off doesn't end the next. */
  const plays = useRef(0)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      rec.current?.stop()
      stopPlayback.current?.()
      if (url.current) URL.revokeObjectURL(url.current)
      url.current = null
    }
  }, [])

  const playBack = () => {
    if (!url.current) return
    const play = ++plays.current
    setState('playing')
    stopPlayback.current = playRecording(url.current, () => {
      if (alive.current && play === plays.current) setState((s) => (s === 'playing' ? 'done' : s))
    })
  }

  const toggle = async () => {
    if (state === 'recording') return rec.current?.stop()
    if (state === 'starting') return
    stopAudio() // so the mic doesn't hear the model
    setState('starting')
    try {
      const r = await record(maxMs(say))
      rec.current = r
      if (!alive.current) return r.stop()
      setState('recording')
      const result = await r.result
      if (!alive.current) {
        if (result) URL.revokeObjectURL(result)
        return
      }
      if (url.current) URL.revokeObjectURL(url.current)
      url.current = result
      if (result) {
        playBack()
        onRecorded?.()
      } else setState('idle')
    } catch {
      if (alive.current) setState('blocked')
    }
  }

  if (state === 'blocked')
    return (
      <p className="muted small rec-blocked">
        {recordingSupported
          ? `The microphone isn’t available. Allow it in your ${isNative ? 'phone’s app' : 'browser'} settings to hear yourself. You can still say it out loud and judge for yourself.`
          : 'Say it out loud a few times and judge for yourself. Recording yourself needs the app or a secure (HTTPS) page.'}
      </p>
    )

  const recording = state === 'recording'
  return (
    <div className={`pron ${compact ? 'pron--compact' : ''}`}>
      <button className={`mic ${recording ? 'is-listening' : ''}`} onClick={() => void toggle()} aria-label={recording ? 'Stop recording' : 'Record yourself'}>
        <span className="mic-pulse" />
        <Icon name="mic" size={compact ? 24 : 32} />
      </button>
      <div className="pron-text" aria-live="polite">
        {recording && <span className="pron-status">Say it now… tap again to stop</span>}
        {(state === 'idle' || state === 'starting') && <span className="pron-status muted">Tap the mic, say it, then hear yourself</span>}
        {(state === 'playing' || state === 'done') && (
          <>
            <span className="pron-status">How close was that?</span>
            <span className="rec-compare">
              <button className={`speak speak--sm ${state === 'playing' ? 'is-playing' : ''}`} onClick={playBack}>
                <Icon name="play" size={14} />
                <span>You</span>
              </button>
              <SpeakButton text={say} size="sm" label="Model" />
            </span>
          </>
        )}
      </div>
    </div>
  )
}

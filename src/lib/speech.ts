import manifest from '../data/audioManifest.json'
import { isNative, nativeListen } from './native'
import { recordingSupported } from './recorder'

let baseRate = Number(localStorage.getItem('bg-learn:rate') ?? '0.9')
export const getRate = () => baseRate
export function setRate(r: number) {
  baseRate = r
  localStorage.setItem('bg-learn:rate', String(r))
}

const CLIPS: Record<string, string> = manifest
export const canPlay = (text: string) => Object.hasOwn(CLIPS, text)

// Audio problems are reported to the UI so the user sees why nothing plays.
type ErrorListener = (msg: string) => void
const errorListeners = new Set<ErrorListener>()
export function onAudioError(l: ErrorListener) {
  errorListeners.add(l)
  return () => errorListeners.delete(l)
}
const reportError = (msg: string) => errorListeners.forEach((l) => l(msg))

let current: HTMLAudioElement | null = null

function playClip(text: string, opts: { slow?: boolean; onEnd?: () => void }) {
  const a = new Audio(`${import.meta.env.BASE_URL}audio/${CLIPS[text]}.mp3`)
  current = a
  a.playbackRate = opts.slow ? 0.65 : Math.max(0.7, Math.min(1.2, baseRate / 0.9))
  a.preservesPitch = true
  let failed = false
  const fail = (msg: string) => {
    if (failed) return
    failed = true
    opts.onEnd?.()
    reportError(msg)
  }
  const loadMsg = 'The sound file could not be loaded. Check your connection and try again.'
  a.onended = () => opts.onEnd?.()
  a.onerror = () => fail(loadMsg)
  a.play().catch((e: unknown) => {
    const name = (e as Error)?.name
    if (name === 'AbortError') return opts.onEnd?.()
    if (name === 'NotAllowedError') fail('Your browser blocked audio. Tap the sound button again.')
    else if (name === 'NotSupportedError') fail(loadMsg)
    else fail('Audio could not play. Check that your device isn’t muted.')
  })
}

export function stopAudio() {
  current?.pause()
  current = null
}

/** Plays the learner's own recording. Like a clip, it stops when anything else starts playing. Returns a way to stop it. */
export function playRecording(url: string, onEnd: () => void) {
  stopAudio()
  const a = new Audio(url)
  current = a
  a.onended = onEnd
  a.onpause = onEnd
  a.onerror = onEnd
  a.play().catch(onEnd)
  return () => a.pause()
}

/** Like `speak`, but stays silent instead of complaining when there is nothing to play. */
export function speakIfPossible(text: string) {
  if (canPlay(text)) speak(text)
}

export function speak(text: string, opts: { slow?: boolean; onEnd?: () => void } = {}) {
  stopAudio()
  if (canPlay(text)) playClip(text, opts)
  else {
    opts.onEnd?.()
    reportError('This item has no bundled pronunciation clip.')
  }
}

// ---------- Speech recognition ----------

interface RecognitionResultLike {
  transcript: string
  confidence: number
}

// Minimal typing for the (still prefixed in many browsers) SpeechRecognition API.
interface SR {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<RecognitionResultLike>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

const SRCtor: (new () => SR) | undefined =
  typeof window !== 'undefined'
    ? ((window as unknown as { SpeechRecognition?: new () => SR }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition)
    : undefined

let checkable = isNative || !!SRCtor

/** Whether speech can be checked here, as far as we know. Safari has speech recognition but only says it lacks Bulgarian once you try. */
export const canCheckSpeech = () => checkable

/** Speech can't be checked on this device after all. Holds until the app is reopened. */
export function stopCheckingSpeech() {
  checkable = false
}

/** Speaking is either checked, or recorded to compare with the model. */
export const canPractiseSpeaking = () => checkable || recordingSupported

export interface ListenHandle {
  stop(): void
}

export function listen(handlers: {
  onResult: (alternatives: string[]) => void
  onError: (error: string) => void
  onEnd: () => void
}): ListenHandle | null {
  stopAudio()
  if (isNative) return nativeListen(handlers)
  if (!SRCtor) return null
  const rec = new SRCtor()
  rec.lang = 'bg-BG'
  rec.interimResults = false
  rec.maxAlternatives = 5
  rec.continuous = false
  let gotResult = false
  rec.onresult = (e) => {
    gotResult = true
    const res = e.results[0]
    const alts: string[] = []
    for (let i = 0; i < res.length; i++) alts.push(res[i].transcript)
    handlers.onResult(alts)
  }
  rec.onerror = (e) => handlers.onError(e.error)
  rec.onend = () => {
    if (!gotResult) handlers.onError('no-speech')
    handlers.onEnd()
  }
  try {
    rec.start()
  } catch {
    handlers.onError('start-failed')
    return null
  }
  return { stop: () => rec.stop() }
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()

function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return dp[a.length][b.length]
}

/** Returns 0..1 similarity of the best recognized alternative to the target. */
export function pronunciationScore(target: string, alternatives: string[]): { score: number; heard: string } {
  const t = normalize(target)
  let best = { score: 0, heard: alternatives[0] ?? '' }
  for (const alt of alternatives) {
    const n = normalize(alt)
    // The recognizer sometimes adds words; also check each word on its own.
    const candidates = [n, ...n.split(' ')]
    for (const c of candidates) {
      if (!c) continue
      const s = 1 - levenshtein(t, c) / Math.max(t.length, c.length)
      if (s > best.score) best = { score: s, heard: alt }
    }
  }
  return best
}

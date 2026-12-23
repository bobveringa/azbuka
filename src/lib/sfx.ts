import { getState } from './progress'

let ctx: AudioContext | null = null
function ac() {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  const c = ac()
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  const t = c.currentTime + start
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

export function sfx(kind: 'correct' | 'wrong' | 'tap' | 'finish') {
  const s = getState().settings
  if (s.haptics && 'vibrate' in navigator) {
    if (kind === 'wrong') navigator.vibrate?.([30, 40, 30])
    else if (kind === 'tap') navigator.vibrate?.(8)
  }
  if (!s.sounds) return
  try {
    if (kind === 'correct') {
      tone(660, 0, 0.12, 'sine')
      tone(990, 0.08, 0.22, 'sine')
    } else if (kind === 'wrong') {
      tone(220, 0, 0.18, 'triangle', 0.1)
      tone(180, 0.1, 0.25, 'triangle', 0.1)
    } else if (kind === 'finish') {
      ;[523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.3, 'sine', 0.1))
    } else {
      tone(880, 0, 0.04, 'sine', 0.04)
    }
  } catch {
    /* audio not available */
  }
}

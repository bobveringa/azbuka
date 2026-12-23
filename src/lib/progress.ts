import { useSyncExternalStore } from 'react'
import { LETTERS } from '../data/letters'

export interface LetterStat {
  box: number // 0..5, Leitner box
  seen: number
  correct: number
  wrong: number
  due: number // timestamp
}

export interface Settings {
  sounds: boolean
  haptics: boolean
  autoplay: boolean
  showLatin: boolean
  nativeKeyboard: boolean
  dailyGoal: number
}

/** Your best result for a course lesson. */
export interface LessonResult {
  stars: number // 1..3
  runs: number
}

/** A confusion: `target` was asked, `picked` was answered instead. */
export type Mixup = [target: string, picked: string]

export interface State {
  letters: Record<string, LetterStat>
  /** How often each letter was taken for another, keyed `target>picked`. */
  confusions: Record<string, number>
  /** Finished course lessons, by lesson id. */
  lessons: Record<string, LessonResult>
  xp: number
  streak: number
  lastDay: string | null
  todayCount: number
  todayDay: string | null
  sessions: number
  settings: Settings
}

const KEY = 'bg-learn:v1'
const BOX_INTERVAL_MIN = [0, 5, 60, 60 * 12, 60 * 24 * 2, 60 * 24 * 6]
export const MAX_BOX = 5

const defaultState = (): State => ({
  letters: {},
  confusions: {},
  lessons: {},
  xp: 0,
  streak: 0,
  lastDay: null,
  todayCount: 0,
  todayDay: null,
  sessions: 0,
  settings: { sounds: true, haptics: true, autoplay: true, showLatin: true,nativeKeyboard: false, dailyGoal: 30 },
})

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as Partial<State>
    const d = defaultState()
    return { ...d, ...parsed, settings: { ...d.settings, ...parsed.settings } }
  } catch {
    return defaultState()
  }
}

let state = load()
const subs = new Set<() => void>()

function commit(next: State) {
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  subs.forEach((s) => s())
}

export function useProgress(): State {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => state,
  )
}

export const getState = () => state

export const today = () => new Date().toLocaleDateString('en-CA')

function yesterday() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toLocaleDateString('en-CA')
}

/** Streak only counts if the last active day was today or yesterday. */
export function liveStreak(s: State) {
  return s.lastDay === today() || s.lastDay === yesterday() ? s.streak : 0
}

export const todayCount = (s: State) => (s.todayDay === today() ? s.todayCount : 0)

export function stat(s: State, lower: string): LetterStat {
  return s.letters[lower] ?? { box: 0, seen: 0, correct: 0, wrong: 0, due: 0 }
}

export function mastery(s: State, lowers: string[]) {
  if (!lowers.length) return 0
  return lowers.reduce((sum, l) => sum + stat(s, l).box, 0) / (lowers.length * MAX_BOX)
}

export function recordAnswer(lowers: string[], correct: boolean) {
  const letters = { ...state.letters }
  const now = Date.now()
  for (const l of lowers) {
    const cur = stat(state, l)
    const box = correct ? Math.min(MAX_BOX, cur.box + 1) : Math.max(0, cur.box - 2)
    letters[l] = {
      box,
      seen: cur.seen + 1,
      correct: cur.correct + (correct ? 1 : 0),
      wrong: cur.wrong + (correct ? 0 : 1),
      due: now + BOX_INTERVAL_MIN[box] * 60_000,
    }
  }
  const t = today()
  let { streak, lastDay } = state
  if (lastDay !== t) {
    streak = lastDay === yesterday() ? streak + 1 : 1
    lastDay = t
  }
  commit({
    ...state,
    letters,
    xp: state.xp + (correct ? 10 : 2),
    streak,
    lastDay,
    todayDay: t,
    todayCount: todayCount(state) + 1,
  })
}

const confKey = ([a, b]: Mixup) => `${a}>${b}`

/**
 * Count new mix-ups, and wind one down each time the letter is answered
 * correctly while the letter it was mixed up with was one of the options.
 */
export function recordMixups(mixups: Mixup[], resolved: Mixup[] = []) {
  if (!mixups.length && !resolved.some((p) => state.confusions[confKey(p)])) return
  const confusions = { ...state.confusions }
  for (const p of mixups) {
    if (p[0] === p[1]) continue
    const k = confKey(p)
    confusions[k] = (confusions[k] ?? 0) + 1
  }
  for (const p of resolved) {
    const k = confKey(p)
    if (!confusions[k]) continue
    if (confusions[k] > 1) confusions[k]--
    else delete confusions[k]
  }
  commit({ ...state, confusions })
}

export interface MixupPair {
  a: string
  b: string
  count: number
}

/** Letter pairs you mix up, both directions added together, most frequent first. */
export function mixupPairs(s: State): MixupPair[] {
  const pairs = new Map<string, MixupPair>()
  for (const [k, n] of Object.entries(s.confusions)) {
    const [x, y] = k.split('>')
    const [a, b] = x < y ? [x, y] : [y, x]
    const id = a + b
    const cur = pairs.get(id) ?? { a, b, count: 0 }
    cur.count += n
    pairs.set(id, cur)
  }
  return [...pairs.values()].sort((p, q) => q.count - p.count)
}

/** Letters this letter gets mixed up with (either way round), most frequent first. */
export function mixupsFor(s: State, lower: string): { lower: string; count: number }[] {
  return mixupPairs(s)
    .filter((p) => p.a === lower || p.b === lower)
    .map((p) => ({ lower: p.a === lower ? p.b : p.a, count: p.count }))
}

export function finishSession() {
  commit({ ...state, sessions: state.sessions + 1 })
}

export function finishLesson(id: string, stars: number) {
  const cur = state.lessons[id] ?? { stars: 0, runs: 0 }
  commit({ ...state, lessons: { ...state.lessons, [id]: { stars: Math.max(cur.stars, stars), runs: cur.runs + 1 } } })
}

export function updateSettings(patch: Partial<Settings>) {
  commit({ ...state, settings: { ...state.settings, ...patch } })
}

export function resetProgress() {
  commit({ ...defaultState(), settings: state.settings })
}

/** Pick letters to practise, weighted toward weak and due letters. */
export function pickLetters(pool: string[], n: number): string[] {
  const now = Date.now()
  const mixed = new Map<string, number>()
  for (const p of mixupPairs(state)) {
    mixed.set(p.a, (mixed.get(p.a) ?? 0) + p.count)
    mixed.set(p.b, (mixed.get(p.b) ?? 0) + p.count)
  }
  const weighted = pool.map((l) => {
    const st = stat(state, l)
    let w = (MAX_BOX + 1 - st.box) ** 2
    if (st.due <= now) w *= 2
    if (st.seen === 0) w *= 1.5
    // Both letters of a mix-up come up more, also the one that was picked by mistake.
    w *= 1 + Math.min(mixed.get(l) ?? 0, 4) * 0.25
    return { l, key: Math.random() ** (1 / w) }
  })
  return weighted
    .sort((a, b) => b.key - a.key)
    .slice(0, n)
    .map((x) => x.l)
}

export const ALL_LOWERS = LETTERS.map((l) => l.lower)

import { CONFUSABLE, CONSONANTS, LETTER_BY_LOWER, VOWELS, isVowel } from '../data/letters'
import { LESSONS, lessonById, type Tip } from '../data/course'
import { WORDS, WORD_BY_BG, type Sentence, type Word } from '../data/words'
import { ALL_LOWERS, getState, mixupPairs, mixupsFor, pickLetters, stat } from './progress'
import { canPlay, canPractiseSpeaking } from './speech'

/** How something is written: in capitals, in small letters, by hand, or as a name that gets one capital. */
export type Look = 'caps' | 'small' | 'hand' | 'name'

/** What you see for a text in a certain look. */
export const shown = (text: string, look?: Look) => (look === 'caps' || look === 'name' ? text.toUpperCase() : look === 'small' ? text.toLowerCase() : text)
/** What you type after seeing that. */
export const copied = (text: string, look: Look) => (look === 'small' ? text.toUpperCase() : look === 'name' ? text : text.toLowerCase())

/** A card that explains something. It has no answer. */
export type Card = { type: 'letter'; letter: string } | { type: 'tip'; tip: Tip } | { type: 'word'; word: Word; showGender?: boolean }

export type Question =
  | { id: number; kind: 'pick-sound'; letter: string; options: string[] }
  | { id: number; kind: 'pick-letter'; letter: string; options: string[] }
  | { id: number; kind: 'listen-letter'; letter: string; options: string[] }
  | { id: number; kind: 'type-letter'; letter: string }
  | { id: number; kind: 'match'; letters: string[]; look?: Look }
  | { id: number; kind: 'read-word'; word: Word; options: Word[]; look?: Look }
  | { id: number; kind: 'spell-word'; word: Word }
  | { id: number; kind: 'speak-word'; word: Word; look?: Look }
  | { id: number; kind: 'teach'; card: Card }
  | { id: number; kind: 'dictate-letter'; letter: string }
  | { id: number; kind: 'dictate-word'; word: Word }
  | { id: number; kind: 'listen-word'; word: Word; options: Word[] }
  | { id: number; kind: 'find-vowels'; cells: string[]; word: Word | null }
  /** Hear a word, tap its stressed vowel. */
  | { id: number; kind: 'find-stress'; word: Word }
  // See it written one way, type it another way.
  | { id: number; kind: 'copy-letter'; letter: string; look: Look }
  | { id: number; kind: 'copy-word'; word: Word; look: Look }
  // Put the letters of a word, or the words of a sentence, in order.
  | { id: number; kind: 'arrange'; word: Word }
  | { id: number; kind: 'fill-gap'; word: Sentence }
  // Words and grammar.
  /** See or hear a Bulgarian word or sentence, pick what it means. */
  | { id: number; kind: 'meaning'; word: Word; options: Word[] }
  /** See the English, pick the Bulgarian. */
  | { id: number; kind: 'translate'; word: Word; options: Word[] }
  /** Pick the missing word of a sentence, such as съм, си or е. */
  | { id: number; kind: 'pick-gap'; word: Sentence; options: string[] }
  /** Is a noun той, тя or то? */
  | { id: number; kind: 'pick-gender'; word: Word }
  /** Match Bulgarian words to their meaning. */
  | { id: number; kind: 'match-words'; words: Word[] }

export type Kind = Question['kind']

export type ModeId = 'smart' | 'mixups' | 'vowels' | 'recognize' | 'listen' | 'type' | 'dictate' | 'dictate-words' | 'read' | 'speak' | 'words' | `lesson:${string}` | `letter:${string}`

export interface Mode {
  id: ModeId
  title: string
  blurb: string
  kinds: Kind[]
  icon: string
  hue: number
}

export const MODES: Mode[] = [
  { id: 'smart', title: 'Smart review', blurb: 'A mix of everything, focused on your weakest letters', kinds: ['pick-sound', 'pick-letter', 'listen-letter', 'type-letter', 'match', 'read-word', 'spell-word'], icon: 'sparkles', hue: 265 },
  { id: 'vowels', title: 'Vowels', blurb: 'Spot them, hear them, say them and type them', kinds: ['find-vowels', 'listen-letter', 'dictate-letter', 'speak-word'], icon: 'music', hue: 335 },
  { id: 'speak', title: 'Speak', blurb: 'Say words out loud and hear how close you are', kinds: ['speak-word'], icon: 'mic', hue: 10 },
  { id: 'dictate', title: 'Hear a letter', blurb: 'Hear a sound, type its letter', kinds: ['dictate-letter'], icon: 'ear', hue: 180 },
  { id: 'dictate-words', title: 'Hear a word', blurb: 'Hear a word, type the whole word', kinds: ['dictate-word'], icon: 'keyboard', hue: 230 },
  { id: 'recognize', title: 'Recognize', blurb: 'See a letter, pick its sound, and match pairs', kinds: ['pick-sound', 'pick-letter', 'match'], icon: 'eye', hue: 200 },
  { id: 'listen', title: 'Listen', blurb: 'Hear a sound or a word and find it', kinds: ['listen-letter', 'listen-word'], icon: 'headphones', hue: 160 },
  { id: 'type', title: 'Spell', blurb: 'See a sound or a word, type it in Cyrillic', kinds: ['type-letter', 'type-letter', 'spell-word'], icon: 'keyboard', hue: 35 },
  { id: 'read', title: 'Read words', blurb: 'Sound out real Bulgarian words', kinds: ['read-word'], icon: 'book', hue: 320 },
  { id: 'words', title: 'Word meanings', blurb: 'The words you’ve learned on the path, both ways', kinds: ['meaning', 'translate', 'listen-word', 'match-words'], icon: 'bulb', hue: 140 },
]

export function modeInfo(id: ModeId): Mode {
  const m = MODES.find((x) => x.id === id)
  if (m) return m
  const smart = MODES[0]
  if (id === 'mixups')
    return { ...smart, id, title: 'Mix-ups', blurb: 'Drill the letters you confuse, side by side', kinds: ['pick-sound', 'pick-letter', 'listen-letter', 'type-letter'] }
  if (id.startsWith('letter:')) {
    const l = LETTER_BY_LOWER[id.slice(7)]
    return { ...smart, id, title: `Letter ${l.upper}`, kinds: ['pick-sound', 'pick-letter', 'listen-letter', 'type-letter', 'read-word', 'spell-word'] }
  }
  return { ...smart, id, title: lessonById(id.slice(7))?.title ?? 'Lesson' }
}

export const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

/** Label shown for a letter's sound in multiple choice. */
export const soundLabel = (lower: string) => (lower === 'ь' ? 'soft sign' : LETTER_BY_LOWER[lower].latin)

export function letterOptions(answer: string, n = 4, among: string[] = ALL_LOWERS): string[] {
  const used = new Set([soundLabel(answer)])
  const out = [answer]
  // Your own mix-ups first (up to two), then look-alikes, then anything.
  const mine = mixupsFor(getState(), answer)
    .slice(0, 2)
    .map((m) => m.lower)
  const candidates = [...mine, ...shuffle(CONFUSABLE[answer] ?? []), ...shuffle(among)].filter((c) => among.includes(c))
  for (const c of candidates) {
    if (out.length >= n) break
    if (out.includes(c) || used.has(soundLabel(c))) continue
    used.add(soundLabel(c))
    out.push(c)
  }
  return shuffle(out)
}

function wordsFor(pool: string[]): Word[] {
  const set = new Set(pool)
  const hits = WORDS.filter((w) => [...w.bg.toLowerCase()].some((c) => set.has(c)))
  return hits.length >= 4 ? hits : WORDS
}

export function wordOptions(answer: Word, n = 4, among: Word[] = WORDS): Word[] {
  // Options must differ in how they read and in what they mean, or two could be right.
  const others = shuffle(among.filter((w) => w.bg !== answer.bg && w.latin !== answer.latin && w.en !== answer.en))
    .sort((a, b) => Math.abs(a.bg.length - answer.bg.length) - Math.abs(b.bg.length - answer.bg.length))
    .slice(0, 8)
  return shuffle([answer, ...shuffle(others).slice(0, n - 1)])
}

/** Letters from your most frequent mix-ups. */
export function mixupPool(): string[] {
  return [...new Set(mixupPairs(getState()).slice(0, 5).flatMap((p) => [p.a, p.b]))]
}

export function poolFor(mode: ModeId): string[] {
  if (mode === 'mixups') {
    const pool = mixupPool()
    return pool.length ? pool : ALL_LOWERS
  }
  if (mode === 'vowels') return VOWELS
  if (mode.startsWith('letter:')) return [mode.slice(7)]
  return ALL_LOWERS
}

/** Letters you have met: taught on a finished dot, or already answered well. */
export function knownLetters(): string[] {
  const s = getState()
  const taught = new Set(LESSONS.filter((l) => s.lessons[l.id]).flatMap((l) => l.letters ?? []))
  return ALL_LOWERS.filter((l) => taught.has(l) || stat(s, l).box >= 2)
}

/** Words written only with these letters. */
export function wordsWith(letters: string[]): Word[] {
  const set = new Set(letters)
  return WORDS.filter((w) => [...w.bg.toLowerCase()].every((c) => set.has(c)))
}

/** Nine letters, or one word, to find the vowels in. Vowels outside `vowels` are left out. */
export function vowelHunt(vowels: string[], asWord: boolean): { cells: string[]; word: Word | null } {
  if (asWord) {
    const fits = WORDS.filter((w) => w.bg.length >= 5 && w.bg.length <= 8 && [...w.bg].every((c) => !isVowel(c) || vowels.includes(c)))
    if (fits.length) {
      const word = pick(fits)
      return { cells: [...word.bg.toLowerCase()], word }
    }
  }
  const vs = shuffle(vowels).slice(0, 4)
  return { cells: shuffle([...vs, ...shuffle(CONSONANTS).slice(0, 9 - vs.length)]), word: null }
}

/** Swap a question that needs sound for a silent one when its word can't be played on this device. */
export function audible(q: Question): Question {
  if (q.kind === 'dictate-word' && !canPlay(q.word.bg)) return { id: q.id, kind: 'spell-word', word: q.word }
  if (q.kind === 'listen-word' && !canPlay(q.word.bg)) return { ...q, kind: 'read-word' }
  return q
}

let idCounter = 1
export const newId = () => idCounter++

/** Words introduced on dots you've finished, or the first few of the path before that. */
export function learnedWords(): Word[] {
  const done = getState().lessons
  const all = LESSONS.flatMap((l) => l.newWords ?? [])
  const learned = [...new Set(LESSONS.filter((l) => done[l.id]).flatMap((l) => l.newWords ?? []))]
  return (learned.length >= 6 ? learned : all.slice(0, 10)).flatMap((w) => WORD_BY_BG[w] ?? [])
}

/** A round on what words mean: see it, say it, hear it, match it. */
function buildWordSession(length: number): Question[] {
  const words = learnedWords()
  const order = shuffle(words)
  const qs: Question[] = [{ id: newId(), kind: 'match-words', words: order.filter((w, i, a) => a.findIndex((x) => x.en === w.en) === i).slice(0, 5) }]
  const kinds = ['meaning', 'translate', 'listen-word'] as const
  for (let i = 0; i < length - 1; i++) {
    const word = order[i % order.length]
    const options = wordOptions(word, 4, words.length >= 4 ? words : WORDS)
    const kind = kinds[i % kinds.length]
    qs.push(kind === 'listen-word' ? audible({ id: newId(), kind, word, options }) : { id: newId(), kind, word, options })
  }
  return qs
}

export function buildSession(mode: ModeId, length = 12): Question[] {
  if (mode === 'words') return buildWordSession(length)
  const info = modeInfo(mode)
  const pool = poolFor(mode)
  const kinds = info.kinds
  const focus = pool.length === 1 ? Array(length).fill(pool[0]) : pickLetters(pool, length)
  while (focus.length < length) focus.push(pick(pool))
  let words = shuffle(wordsFor(pool))
  if (mode === 'dictate-words') {
    // Stick to letters you know, once that leaves enough words for a round.
    const heard = words.filter((w) => canPlay(w.bg))
    const known = wordsWith(knownLetters()).filter((w) => canPlay(w.bg))
    if (heard.length >= length) words = heard
    if (known.length >= 8) words = shuffle(known)
  }
  const usedWords = new Set<string>()
  const nextWord = (letter: string) => {
    const w =
      words.find((x) => !usedWords.has(x.bg) && x.bg.toLowerCase().includes(letter)) ??
      words.find((x) => !usedWords.has(x.bg)) ??
      pick(words)
    usedWords.add(w.bg)
    return w
  }

  const qs: Question[] = []
  let matchUsed = false
  for (let i = 0; i < length; i++) {
    const letter = focus[i]
    let kind = kinds[i % kinds.length]
    if (kinds.length > 2) kind = pick(kinds)
    // Avoid two match rounds per session and listening to the silent soft sign.
    if (kind === 'match' && (matchUsed || pool.length < 4)) kind = 'pick-sound'
    if ((kind === 'listen-letter' || kind === 'dictate-letter') && letter === 'ь') kind = 'pick-letter'
    // Speaking is only asked for when it can be checked or recorded.
    if (kind === 'speak-word' && !canPractiseSpeaking()) kind = 'read-word'
    const id = newId()
    switch (kind) {
      case 'pick-sound':
      case 'pick-letter':
      case 'listen-letter':
        qs.push({ id, kind, letter, options: letterOptions(letter, 4, mode === 'vowels' ? VOWELS : ALL_LOWERS) })
        break
      case 'type-letter':
      case 'dictate-letter':
        qs.push({ id, kind, letter })
        break
      case 'match': {
        matchUsed = true
        const base = pickLetters(pool, 5)
        const seen = new Set<string>()
        const uniq = base.filter((l) => !seen.has(soundLabel(l)) && seen.add(soundLabel(l)))
        qs.push({ id, kind, letters: uniq.slice(0, 5) })
        break
      }
      case 'read-word': {
        const w = nextWord(letter)
        qs.push({ id, kind, word: w, options: wordOptions(w) })
        break
      }
      case 'spell-word':
      case 'speak-word':
        qs.push({ id, kind, word: nextWord(letter) })
        break
      case 'dictate-word':
        qs.push(audible({ id, kind, word: nextWord(letter) }))
        break
      case 'listen-word': {
        const w = nextWord(letter)
        qs.push(audible({ id, kind, word: w, options: wordOptions(w) }))
        break
      }
      case 'find-vowels':
        qs.push({ id, kind, ...vowelHunt(VOWELS, i % 2 === 1) })
        break
      // Only dots on the path use these.
      case 'find-stress':
      case 'copy-letter':
      case 'copy-word':
      case 'arrange':
      case 'fill-gap':
      case 'teach':
      case 'meaning':
      case 'translate':
      case 'pick-gap':
      case 'pick-gender':
      case 'match-words':
        break
    }
  }
  return qs
}

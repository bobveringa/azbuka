// Turns a dot from src/data/course.ts into a list of cards and exercises.
import { isVowel, VOWELS } from '../data/letters'
import { LESSONS, lessonById, lettersUpTo, sectionOf, sentencesBefore, wordsBefore, type Drill, type Lesson } from '../data/course'
import { SENTENCE_BY_BG, WORDS, WORD_BY_BG, genderOf, isSentence, stressed, type Sentence, type Word } from '../data/words'
import { getState, pickLetters } from './progress'
import { audible, letterOptions, newId, shuffle, soundLabel, vowelHunt, wordOptions, wordsWith, type Kind, type Question } from './quiz'
import { canPlay, canPractiseSpeaking } from './speech'

// ---------- Recipes: which exercises a dot ends with ----------

/** New letters. It gets harder along the path: capitals from dot 5, whole words by ear from dot 6. */
function lettersRecipe(index: number): Drill[] {
  return [
    ['dictate-letter', 2, 'new'],
    ...(index >= 4 ? [['copy-letter', 1, 'new', 'caps'] as Drill] : []),
    ...(index >= 1 ? [['dictate-letter', 2, 'review'] as Drill] : []),
    ['arrange', index >= 1 ? 2 : 1, 'words'],
    ['read-word', 1, 'words'],
    ['speak-word', 2, 'words'],
    index >= 5 ? ['dictate-word', 2, 'words'] : ['spell-word', 1, 'words'],
  ]
}

const MIX: Drill[] = [
  ['dictate-letter', 4, 'review'],
  ['copy-letter', 1, 'review', 'caps'],
  ['read-word', 2, 'words'],
  ['arrange', 1, 'words'],
  ['speak-word', 2, 'words'],
  ['dictate-word', 4, 'words'],
]

/** New words: what they mean, both ways, by ear and out loud. */
const VOCAB: Drill[] = [
  ['meaning', 3, 'words'],
  ['listen-word', 1, 'words'],
  ['translate', 3, 'words'],
  ['match-words', 1, 'words'],
  ['speak-word', 2, 'words'],
  ['dictate-word', 2, 'words'],
]

const TOPIC: Drill[] = [
  ['listen-word', 3, 'words'],
  ['read-word', 2, 'words'],
  ['speak-word', 4, 'words'],
  ['dictate-word', 4, 'words'],
]

function recipeFor(l: Lesson): Drill[] {
  if (l.drills) return l.drills
  if (l.letters?.length) return lettersRecipe(LESSONS.indexOf(l))
  if (l.newWords?.length) return VOCAB
  return l.topic ? TOPIC : MIX
}

/** Hands out items one by one, starting over when it runs out. Items that don't pass `ok` are skipped. */
function cycle<T>(items: T[]) {
  let i = 0
  return (ok: (x: T) => boolean = () => true) => {
    for (let n = 0; n < items.length; n++) {
      const x = items[i++ % items.length]
      if (ok(x)) return x
    }
    return null
  }
}

const toWords = (list: string[]) => list.flatMap((w) => WORD_BY_BG[w] ?? [])
const toSentences = (list: string[]) => list.flatMap((s) => SENTENCE_BY_BG[s] ?? [])

/** Which items an exercise can use. */
const fits: Partial<Record<Kind, (w: Word) => boolean>> = {
  'pick-gap': (w) => isSentence(w) && !!w.options?.length,
  'fill-gap': isSentence,
  // Only words with a choice of vowels, that can be heard.
  'find-stress': (w) => stressed(w.bg) !== w.bg && canPlay(w.bg),
  'pick-gender': (w) => !!genderOf(w.bg),
  'match-words': (w) => !isSentence(w),
}

/** Things that can be played come first. The rest become silent exercises, see `audible`. */
const heardFirst = (words: Word[]) => [...words].sort((a, b) => Number(canPlay(b.bg)) - Number(canPlay(a.bg)))

/** Start a review with one gap per grammar lesson before reusing a topic. */
function reviewSentences(previous: Lesson[]): Sentence[] {
  const first = new Set<Sentence>()
  for (const lesson of shuffle(previous)) {
    if (lesson.type !== 'grammar') continue
    const gap = shuffle(toSentences(lesson.sentences ?? [])).find((s) => s.options?.length && !first.has(s))
    if (gap) first.add(gap)
  }
  const all = toSentences(previous.flatMap((l) => l.sentences ?? []))
  return [...new Set([...first, ...shuffle(all)])]
}

function wordsFor(lesson: Lesson, known: string[], previous: Lesson[]): Word[] {
  // Word dots: the new words first, then the others listed.
  if (lesson.newWords) return [...shuffle(toWords(lesson.newWords)), ...shuffle(toWords(lesson.words ?? []))]
  // Keep the whole section available so gender drills can always find enough nouns.
  const taught = [...new Set(previous.flatMap((l) => l.newWords ?? []))]
  if (taught.length && !lesson.letters) {
    const listed = toWords(lesson.words ?? [])
    return [...listed, ...shuffle(toWords(taught)).filter((w) => !listed.includes(w))]
  }
  if (lesson.sentences && !lesson.words) return toSentences(lesson.sentences)
  if (lesson.topic) return shuffle(heardFirst(shuffle(WORDS.filter((w) => w.topic === lesson.topic))).slice(0, 5))
  const listed = shuffle(toWords(lesson.words ?? []))
  const fresh = lesson.letters ?? []
  if (!fresh.length && lesson.type !== 'mix') return listed
  // Top up with other words you can read by now: short ones with the new letters, or anything for a mix.
  const more = shuffle(wordsWith(known))
    .filter((w) => !listed.includes(w) && (!fresh.length || [...w.bg.toLowerCase()].some((c) => fresh.includes(c))))
    .filter((w) => w.bg.length <= 7)
  return [...listed, ...heardFirst(more).slice(0, Math.max(0, (lesson.type === 'mix' ? 10 : 5) - listed.length))]
}

export function buildLesson(id: string): Question[] {
  const lesson = lessonById(id)
  if (!lesson) return []
  const fresh = lesson.letters ?? []
  const known = lettersUpTo(id)
  const older = known.filter((l) => !fresh.includes(l))
  const qs: Question[] = []

  // ----- Material -----
  const newLetters = (lesson.focus ?? fresh).filter((l) => l !== 'ь')
  const reviewPool = (older.length ? older : known).filter((l) => l !== 'ь')
  // Wrong options are letters you know. The first dot borrows a few from the next ones.
  const optionPool = known.length >= 4 ? known : lettersUpTo(LESSONS[1].id)

  const section = sectionOf(id)?.lessons ?? []
  const previous = lesson.type === 'mix' ? section.slice(0, section.indexOf(lesson)) : []
  const words = wordsFor(lesson, known, previous)
  const sentences = lesson.sentences ? shuffle(toSentences(lesson.sentences)) : reviewSentences(previous)
  // One running order for all exercises, so they don't keep using the same word.
  const nextWord = cycle(words)
  const nextSentence = cycle<Word>(sentences)
  const heard = heardFirst(words)
  const nextHeard = cycle(heard.some((w) => canPlay(w.bg)) ? heard.filter((w) => canPlay(w.bg)) : heard)
  const readable = wordsWith(known)
  // Wrong choices for what a word means: other words you've been taught, else any.
  const taught = toWords([...wordsBefore(id), ...(lesson.newWords ?? []), ...(lesson.words ?? [])])
  // Early on that isn't enough, so add words you can read, but none that a later dot introduces.
  const later = new Set(LESSONS.slice(LESSONS.indexOf(lesson) + 1).flatMap((l) => l.newWords ?? []))
  const meaningPool = taught.length >= 6 ? taught : [...taught, ...WORDS.filter((w) => !later.has(w.bg) && !taught.includes(w))]
  // Grammar dots show a word's gender on its card from the gender dot on.
  const showGender = LESSONS.indexOf(lesson) >= LESSONS.findIndex((l) => l.id === 'w-gender')

  // ----- Learn -----
  for (const tip of lesson.tips ?? []) qs.push({ id: newId(), kind: 'teach', card: { type: 'tip', tip } })

  fresh.forEach((letter, i) => {
    qs.push({ id: newId(), kind: 'teach', card: { type: 'letter', letter } })
    if (letter === 'ь') return
    qs.push({ id: newId(), kind: i % 2 ? 'listen-letter' : 'pick-sound', letter, options: letterOptions(letter, 4, optionPool) })
  })

  if (lesson.newWords) for (const word of toWords(lesson.newWords)) qs.push({ id: newId(), kind: 'teach', card: { type: 'word', word, showGender } })
  else if (lesson.topic) for (const word of words) qs.push({ id: newId(), kind: 'teach', card: { type: 'word', word } })
  if (lesson.sentences && !lesson.quiet) for (const word of toSentences(lesson.sentences)) qs.push({ id: newId(), kind: 'teach', card: { type: 'word', word } })

  // ----- Pairs, side by side -----
  for (const [a, b] of lesson.pairs ?? []) for (const letter of shuffle([a, b])) qs.push({ id: newId(), kind: 'listen-letter', letter, options: [a, b] })

  // ----- Drills -----
  for (const [kind, wanted, from = 'new', look] of recipeFor(lesson)) {
    const letters = from === 'review' ? pickLetters(reviewPool, reviewPool.length) : shuffle(newLetters)
    const nextLetter = cycle(letters)
    const ok = fits[kind] ?? (() => true)
    const pool = from === 'sentences' ? sentences : words
    const nextItem = from === 'sentences' ? () => nextSentence(ok) : () => nextWord(ok)
    const count = from === 'words' || from === 'sentences' ? Math.min(wanted, pool.filter(ok).length) : wanted

    for (let i = 0; i < count; i++) {
      const qid = newId()
      switch (kind) {
        case 'pick-sound':
        case 'pick-letter':
        case 'listen-letter': {
          const letter = nextLetter()
          if (letter) qs.push({ id: qid, kind, letter, options: letterOptions(letter, 4, optionPool) })
          break
        }
        case 'type-letter':
        case 'dictate-letter': {
          const letter = nextLetter()
          if (letter) qs.push({ id: qid, kind, letter })
          break
        }
        case 'copy-letter': {
          const letter = nextLetter()
          if (letter && look) qs.push({ id: qid, kind, letter, look })
          break
        }
        case 'match': {
          const seen = new Set<string>()
          const unique = letters.filter((l) => !seen.has(soundLabel(l)) && seen.add(soundLabel(l)))
          // A second round gets other letters.
          const five = unique.slice(i * 5, i * 5 + 5)
          if (five.length >= 4) qs.push({ id: qid, kind, letters: five, look })
          break
        }
        case 'find-vowels': {
          const vowels = known.filter(isVowel)
          qs.push({ id: qid, kind, ...vowelHunt(vowels, i % 2 === 1 || vowels.length === VOWELS.length) })
          break
        }
        case 'read-word':
        case 'listen-word': {
          const word = kind === 'listen-word' && from !== 'sentences' ? nextHeard() : nextItem()
          if (!word) break
          const options = wordOptions(word, 4, readable.length >= 4 ? readable : WORDS)
          qs.push(audible(kind === 'read-word' ? { id: qid, kind, word, options, look } : { id: qid, kind, word, options }))
          break
        }
        case 'copy-word': {
          const word = nextItem()
          if (word && look) qs.push({ id: qid, kind, word, look })
          break
        }
        case 'speak-word': {
          // Speaking is only asked for when it can be checked or recorded.
          const word = canPractiseSpeaking() ? nextItem() : null
          if (word) qs.push({ id: qid, kind, word, look })
          break
        }
        case 'fill-gap': {
          const word = nextItem()
          if (word && isSentence(word)) qs.push({ id: qid, kind, word })
          break
        }
        case 'find-stress':
        case 'arrange':
        case 'spell-word': {
          const word = nextItem()
          if (word) qs.push({ id: qid, kind, word })
          break
        }
        case 'dictate-word': {
          const word = from === 'sentences' ? nextItem() : nextHeard()
          if (word) qs.push(audible({ id: qid, kind, word }))
          break
        }
        case 'meaning':
        case 'translate': {
          const word = nextItem()
          if (!word) break
          // A sentence is compared with other sentences, a word with other words.
          const among = isSentence(word) ? [...sentences, ...toSentences(sentencesBefore(id))] : meaningPool
          qs.push({ id: qid, kind, word, options: wordOptions(word, 4, among.length >= 4 ? among : WORDS) })
          break
        }
        case 'pick-gap': {
          const word = nextItem()
          if (word && isSentence(word) && word.options) qs.push({ id: qid, kind, word, options: shuffle([word.gap, ...word.options]) })
          break
        }
        case 'pick-gender': {
          const word = nextItem()
          if (word) qs.push({ id: qid, kind, word })
          break
        }
        case 'match-words': {
          // Five words with different meanings; a second round takes the next five.
          const seen = new Set<string>()
          const unique = [...pool, ...shuffle(meaningPool)].filter((w) => ok(w) && !seen.has(w.en) && seen.add(w.en))
          const five = unique.slice(i * 5, i * 5 + 5)
          if (five.length >= 4) qs.push({ id: qid, kind, words: five })
          break
        }
        case 'teach':
          break
      }
    }
  }
  return qs
}

/** The dot to do next: the one after the furthest you've got, or one you skipped. Null when the path is done. */
export function nextLesson(after?: string): Lesson | null {
  const done = getState().lessons
  const from = after ? LESSONS.findIndex((l) => l.id === after) : LESSONS.findLastIndex((l) => done[l.id])
  return LESSONS.slice(from + 1).find((l) => !done[l.id]) ?? LESSONS.find((l) => !done[l.id]) ?? null
}

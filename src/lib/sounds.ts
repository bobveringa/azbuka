// How letters change sound inside a word, to explain a spelling that follows the ear.
import { isVowel } from '../data/letters'
import { stressAt, stressed } from '../data/words'

/** Twins made the same way: the first buzzes, the second is quiet. */
export const TWINS: [string, string][] = [
  ['б', 'п'],
  ['в', 'ф'],
  ['г', 'к'],
  ['д', 'т'],
  ['ж', 'ш'],
  ['з', 'с'],
]
const QUIET_TWIN: Record<string, string> = Object.fromEntries(TWINS)
const BUZZING_TWIN: Record<string, string> = Object.fromEntries(TWINS.map(([b, q]) => [q, b]))
const QUIET = new Set([...TWINS.map(([, q]) => q), 'х', 'ц', 'ч', 'щ'])

/** Vowels that sound alike when they aren't stressed. */
const LAZY = ['аъ', 'оу']

/** Whether the buzzing consonant at `i` loses its buzz: at the end of a word, or before a quiet sound. */
function goesQuiet(word: string, i: number): boolean {
  const next = word[i + 1]
  if (!next) return true
  return QUIET.has(next) || (next in QUIET_TWIN && goesQuiet(word, i + 1))
}

/** Why `typed` can sound right at position `i` of `word`, or null when it's a real mistake. */
function reason(bg: string, i: number, typed: string): string | null {
  const word = bg.toLowerCase()
  const c = word[i]
  const next = word[i + 1]
  if (isVowel(c)) {
    const at = stressAt(bg)
    const alike = LAZY.some((p) => c !== typed && p.includes(c) && p.includes(typed))
    return alike && at >= 0 && at !== i ? `Without stress, ${c} and ${typed} can sound alike: ${stressed(bg)}.` : null
  }
  if (QUIET_TWIN[c] === typed && goesQuiet(word, i)) return next ? `Before ${next}, ${c} sounds like ${typed}.` : `At the end of a word, ${c} sounds like ${typed}.`
  // в doesn't pass on its buzz: the к in квартал stays quiet.
  if (BUZZING_TWIN[c] === typed && next in QUIET_TWIN && next !== 'в' && !goesQuiet(word, i + 1)) return `Before ${next}, ${c} sounds like ${typed}.`
  return null
}

/**
 * The reasons when every mistake in `typed` is a letter that sounds right, such as вуда for вода.
 * Null when it's spelled right, or when something else is wrong too.
 */
export function soundSlips(bg: string, typed: string): string[] | null {
  const word = bg.toLowerCase()
  if (typed === word || typed.length !== word.length) return null
  const reasons: string[] = []
  for (let i = 0; i < word.length; i++) {
    if (word[i] === typed[i]) continue
    const why = reason(bg, i, typed[i])
    if (!why) return null
    reasons.push(why)
  }
  return [...new Set(reasons)]
}

// Small pieces shared by the exercises.
import { LETTER_BY_LOWER } from '../data/letters'
import { isSentence, stressed, type Sentence, type Word } from '../data/words'
import { soundLabel } from '../lib/quiz'
import { Mixed } from './ui'

const L = (lower: string) => LETTER_BY_LOWER[lower]

export function LetterPair({ lower }: { lower: string }) {
  const l = L(lower)
  return (
    <span lang="bg" className="pair">
      {l.upper}
      <span className="pair-lower">{l.lower}</span>
    </span>
  )
}

export const explainLetter = (lower: string) => {
  const l = L(lower)
  return (
    <>
      <b lang="bg">
        {l.upper} {l.lower}
      </b>{' '}
      = “{soundLabel(lower)}”, {l.sound}
    </>
  )
}

export const explainWord = (w: Word) =>
  w.isSound ? (
    <>
      <b lang="bg">{w.bg}</b> = “{w.latin}”{w.en && <>, {w.en}</>}
    </>
  ) : (
    <>
      <b lang="bg">{stressed(w.bg)}</b> ({w.latin}) means “{isSentence(w) ? w.en : w.en.split(',')[0]}”
    </>
  )

/** Keep the completed sentence and the reason together, even on a retry. */
export function GapFeedback({ sentence }: { sentence: Sentence }) {
  return (
    <>
      <b lang="bg">{sentence.bg}</b>
      {sentence.why ? <span className="feedback-example"><Mixed text={sentence.why} /></span> : <> means “{sentence.en}”</>}
    </>
  )
}

/** The different letters in a word. */
export const lettersIn = (w: Word) => [...new Set([...w.bg.toLowerCase()].filter((c) => L(c)))]

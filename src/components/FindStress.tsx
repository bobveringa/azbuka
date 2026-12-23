import { useState } from 'react'
import { isVowel } from '../data/letters'
import { stressAt } from '../data/words'
import type { Question } from '../lib/quiz'
import { speakIfPossible } from '../lib/speech'
import { explainWord } from './explain'
import { HearIt, type Props } from './Questions'

/** Hear a word and tap the vowel that is stressed. */
export function FindStress({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'find-stress' }>>) {
  const [picked, setPicked] = useState<number | null>(null)
  const at = stressAt(q.word.bg)

  const pick = (i: number) => {
    setPicked(i)
    speakIfPossible(q.word.bg)
    // This is about the word, so it says nothing about how well a letter is known.
    onAnswer({ correct: i === at, right: [], wrong: [], detail: explainWord(q.word) })
  }

  const state = (i: number) => {
    if (!answered) return ''
    if (i === at) return picked === at ? 'is-correct' : 'is-missed'
    return i === picked ? 'is-wrong' : 'is-dim'
  }

  return (
    <>
      <p className="q-prompt">Tap the stressed vowel</p>
      <div className="q-hero">
        <HearIt text={q.word.bg} />
        <div className="hero-hint">Which vowel is longer and louder?</div>
        <div className="hunt hunt--word" lang="bg">
          {[...q.word.bg].map((c, i) =>
            isVowel(c.toLowerCase()) ? (
              <button key={i} className={`hunt-cell ${state(i)}`} disabled={answered} onClick={() => pick(i)}>
                {c}
              </button>
            ) : (
              <span key={i} className="hunt-cell hunt-cell--fixed">
                {c}
              </span>
            ),
          )}
        </div>
      </div>
    </>
  )
}

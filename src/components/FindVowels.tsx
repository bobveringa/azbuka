import { useState } from 'react'
import { isVowel } from '../data/letters'
import type { Question } from '../lib/quiz'
import { sfx } from '../lib/sfx'
import { speakIfPossible } from '../lib/speech'
import { explainWord } from './explain'
import type { Answer } from './Questions'

/** Tap every vowel in a grid of letters, or in a word. */
export function FindVowels({ q, answered, onAnswer }: { q: Extract<Question, { kind: 'find-vowels' }>; answered: boolean; onAnswer: (a: Answer) => void }) {
  const [picked, setPicked] = useState<Set<number>>(new Set())
  const total = q.cells.filter(isVowel).length

  const toggle = (i: number) => {
    sfx('tap')
    const next = new Set(picked)
    if (!next.delete(i)) next.add(i)
    setPicked(next)
  }

  const check = () => {
    const vowels = [...new Set(q.cells.filter(isVowel))]
    const missed = vowels.filter((v) => q.cells.some((c, i) => c === v && !picked.has(i)))
    const extra = [...new Set([...picked].map((i) => q.cells[i]).filter((c) => !isVowel(c)))]
    const correct = !missed.length && !extra.length
    if (q.word) speakIfPossible(q.word.bg)
    onAnswer({
      correct,
      right: correct ? vowels : [],
      wrong: missed,
      detail: (
        <>
          {extra.length > 0 && (
            <>
              <b lang="bg">{extra.join(', ')}</b> {extra.length > 1 ? 'aren’t vowels' : 'isn’t a vowel'}.{' '}
            </>
          )}
          {vowels.length > 1 ? 'The vowels are' : 'The vowel is'} <b lang="bg">{vowels.join(', ')}</b>.{q.word && <> {explainWord(q.word)}</>}
        </>
      ),
    })
  }

  const cellState = (c: string, on: boolean) => {
    if (!answered) return on ? 'is-selected' : ''
    if (isVowel(c)) return on ? 'is-correct' : 'is-missed'
    return on ? 'is-wrong' : 'is-dim'
  }

  return (
    <>
      <p className="q-prompt">{q.word ? 'Tap the vowels in this word' : 'Tap all the vowels'}</p>
      <div className="q-hero">
        <div className="hero-hint">{total === 1 ? 'There is 1' : `There are ${total}`}. Say each one: can you sing it and hold it?</div>
        <div className={`hunt ${q.word ? 'hunt--word' : ''}`} lang="bg">
          {q.cells.map((c, i) => (
            <button key={i} className={`hunt-cell ${cellState(c, picked.has(i))}`} disabled={answered} aria-pressed={picked.has(i)} onClick={() => toggle(i)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="q-bottom">
        {!answered && (
          <button className="btn btn--primary btn--block" disabled={!picked.size} onClick={check}>
            Check
          </button>
        )}
      </div>
    </>
  )
}

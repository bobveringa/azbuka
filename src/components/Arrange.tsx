import { useMemo, useState } from 'react'
import { isSentence } from '../data/words'
import { shuffle, type Question } from '../lib/quiz'
import { sfx } from '../lib/sfx'
import { speakIfPossible } from '../lib/speech'
import { explainWord, lettersIn } from './explain'
import type { Answer } from './Questions'
import { SpeakButton } from './ui'

/** Shuffled, but never already in the right order when that can be avoided. */
function scramble(parts: string[]): string[] {
  for (let i = 0; i < 20; i++) {
    const r = shuffle(parts)
    if (r.join() !== parts.join()) return r
  }
  return parts
}

/** Tap loose letters into a word, or loose words into a sentence. */
export function Arrange({ q, answered, onAnswer }: { q: Extract<Question, { kind: 'arrange' }>; answered: boolean; onAnswer: (a: Answer) => void }) {
  const { word } = q
  const sentence = isSentence(word)
  const parts = useMemo(() => (sentence ? word.bg.replace(/[.,!?]/g, '').split(' ') : [...word.bg.toLowerCase()]), [word, sentence])
  const tiles = useMemo(() => scramble(parts), [parts])
  /** Tiles placed so far, as positions in `tiles`. */
  const [placed, setPlaced] = useState<number[]>([])

  const put = (i: number) => {
    sfx('tap')
    setPlaced((p) => (p.includes(i) ? p : [...p, i]))
  }
  const take = (i: number) => {
    sfx('tap')
    setPlaced((p) => p.filter((x) => x !== i))
  }

  const check = () => {
    const built = placed.map((i) => tiles[i])
    const correct = built.join(' ') === parts.join(' ')
    speakIfPossible(word.bg)
    onAnswer({
      correct,
      right: correct ? lettersIn(word) : [],
      wrong: correct || sentence ? [] : [...new Set(parts.filter((c, i) => built[i] !== c))],
      detail: explainWord(word),
    })
  }

  return (
    <>
      <p className="q-prompt">{sentence ? 'Put the words in order' : 'Build this word'}</p>
      <div className="q-hero">
        <div className="word-card">
          <span className="word-emoji">{word.emoji}</span>
          <div>
            <div className="word-en">{word.en}</div>
            {!sentence && <div className="word-latin muted">{word.latin}</div>}
          </div>
          <SpeakButton text={word.bg} autoPlay size="md" />
        </div>
        <div className={`arr-line ${sentence ? 'arr-line--words' : ''}`} lang="bg" aria-label="Your answer">
          {parts.map((part, n) => {
            const i = placed[n]
            const state = !answered ? 'is-filled' : tiles[i] === part ? 'is-correct' : 'is-wrong'
            return i === undefined ? (
              <span key={n} className="arr-tile arr-tile--empty" />
            ) : (
              <button key={n} className={`arr-tile ${state}`} disabled={answered} onClick={() => take(i)}>
                {tiles[i]}
              </button>
            )
          })}
        </div>
      </div>
      <div className="q-bottom">
        {!answered && (
          <>
            <div className={`arr-bank ${sentence ? 'arr-line--words' : ''}`} lang="bg">
              {tiles.map((t, i) => (
                <button key={i} className="arr-tile" disabled={placed.includes(i)} onClick={() => put(i)}>
                  {t}
                </button>
              ))}
            </div>
            <button className="btn btn--primary btn--block" disabled={placed.length < parts.length} onClick={check}>
              Check
            </button>
          </>
        )}
      </div>
    </>
  )
}

// Exercises about what words mean and how they fit together: meaning, translation, grammar gaps, gender and matching.
import { useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, PRONOUN, genderOf, genderWhy, gapped, isSentence, type Gender, type Word } from '../data/words'
import { shuffle, type Question } from '../lib/quiz'
import { sfx } from '../lib/sfx'
import { speakIfPossible } from '../lib/speech'
import { GapFeedback, explainWord } from './explain'
import type { Props } from './Questions'
import { BigWord, Choices } from './Questions'
import { Mixed, SpeakButton } from './ui'

/** The word with its example sentence, for the feedback bar. */
function explainWithExample(w: Word) {
  const ex = EXAMPLES[w.bg]
  return (
    <>
      {explainWord(w)}
      {ex && (
        <span className="feedback-example">
          <span lang="bg">{ex[0]}</span> · {ex[1]}
        </span>
      )}
    </>
  )
}

/** Two columns unless an option is too long for half the width. */
const longOptions = (options: string[]) => options.some((o) => o.length > 13)

/** See or hear Bulgarian, pick what it means. */
export function Meaning({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'meaning' }>>) {
  const sentence = isSentence(q.word)
  const options = q.options.map((o) => o.en)
  return (
    <>
      <p className="q-prompt">What does this {sentence ? 'sentence' : 'word'} mean?</p>
      <div className="q-hero">
        <BigWord text={q.word.bg} />
        <SpeakButton text={q.word.bg} autoPlay size="md" />
        {answered && <div className="reveal word-emoji-lg">{q.word.emoji}</div>}
      </div>
      <Choices
        options={options}
        answer={q.word.en}
        answered={answered}
        long={longOptions(options)}
        render={(o) => <span className="choice-text">{o}</span>}
        onPick={(o) => onAnswer({ correct: o === q.word.en, right: [], wrong: [], detail: explainWithExample(q.word) })}
      />
    </>
  )
}

/** See the English, pick the Bulgarian. */
export function Translate({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'translate' }>>) {
  const sentence = isSentence(q.word)
  const options = q.options.map((o) => o.bg)
  return (
    <>
      <p className="q-prompt">How do you say this in Bulgarian?</p>
      <div className="q-hero">
        <span className="word-emoji-lg">{q.word.emoji}</span>
        <div className="hero-en">“{q.word.en}”</div>
      </div>
      <Choices
        options={options}
        answer={q.word.bg}
        answered={answered}
        long={sentence || longOptions(options)}
        render={(o) => (
          <span className="choice-text" lang="bg">
            {o}
          </span>
        )}
        onPick={(o) => {
          speakIfPossible(q.word.bg)
          onAnswer({ correct: o === q.word.bg, right: [], wrong: [], detail: explainWithExample(q.word) })
        }}
      />
    </>
  )
}

/** Pick the word that fills the gap in a sentence. */
export function PickGap({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'pick-gap' }>>) {
  const [picked, setPicked] = useState<string | null>(null)
  const [before, after] = gapped(q.word, '\u0000').split('\u0000')
  const shown = answered ? q.word.gap : picked
  const right = picked === q.word.gap
  return (
    <>
      <p className="q-prompt">Pick the missing word</p>
      <div className="q-hero">
        <div className="gap-sentence" lang="bg">
          {before}
          <span className={`gap-slot ${shown ? 'is-filled' : ''} ${answered ? (right ? 'is-correct' : 'is-wrong') : ''}`}>{shown ?? ' '}</span>
          {after}
        </div>
        <div className="hero-hint">
          {q.word.emoji} “{q.word.en}”
        </div>
        {answered && <SpeakButton text={q.word.bg} size="sm" label="Listen" />}
      </div>
      <Choices
        options={q.options}
        answer={q.word.gap}
        answered={answered}
        render={(o) => <span lang="bg">{o}</span>}
        onPick={(o) => {
          setPicked(o)
          speakIfPossible(q.word.bg)
          onAnswer({
            correct: o === q.word.gap,
            right: [],
            wrong: [],
            detail: <GapFeedback sentence={q.word} />,
          })
        }}
      />
    </>
  )
}

const GENDER_EN: Record<Gender, string> = { m: 'he', f: 'she', n: 'it' }

/** Is this noun той, тя or то? */
export function PickGender({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'pick-gender' }>>) {
  const g = genderOf(q.word.bg)
  const order: Gender[] = ['m', 'f', 'n']
  return (
    <>
      <p className="q-prompt">
        <Mixed text="Is it той, тя or то?" />
      </p>
      <div className="q-hero">
        <span className="word-emoji-lg">{q.word.emoji}</span>
        <BigWord text={q.word.bg} />
        <div className="hero-hint">“{q.word.en}”</div>
        <SpeakButton text={q.word.bg} size="sm" />
      </div>
      <Choices
        options={order.map((x) => PRONOUN[x])}
        answer={g ? PRONOUN[g] : ''}
        answered={answered}
        three
        render={(o) => {
          const x = order.find((k) => PRONOUN[k] === o)!
          return (
            <span className={`gender-choice tone-${x}`}>
              <b lang="bg">{o}</b>
              <small>{GENDER_EN[x]}</small>
            </span>
          )
        }}
        onPick={(o) =>
          onAnswer({
            correct: !!g && o === PRONOUN[g],
            right: [],
            wrong: [],
            detail: <Mixed text={genderWhy(q.word.bg)} />,
          })
        }
      />
    </>
  )
}

/** Tap a Bulgarian word, then its meaning. */
export function MatchWords({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'match-words' }>>) {
  const right = useMemo(() => shuffle(q.words), [q.words])
  const [selL, setSelL] = useState<Word | null>(null)
  const [selR, setSelR] = useState<Word | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [shake, setShake] = useState<{ l: string; r: string } | null>(null)
  const mistakes = useRef(0)

  useEffect(() => {
    if (!selL || !selR) return
    if (selL.bg === selR.bg) {
      sfx('tap')
      speakIfPossible(selL.bg)
      const next = [...matched, selL.bg]
      setMatched(next)
      if (next.length === q.words.length) {
        const n = mistakes.current
        setTimeout(
          () => onAnswer({ correct: n <= 1, right: [], wrong: [], detail: n ? <>{n} mix-up{n > 1 ? 's' : ''}. They’ll come back.</> : <>All pairs matched with no mistakes.</> }),
          250,
        )
      }
    } else {
      mistakes.current++
      setShake({ l: selL.bg, r: selR.bg })
      sfx('wrong')
      setTimeout(() => setShake(null), 400)
    }
    setSelL(null)
    setSelR(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selL, selR])

  const cls = (w: Word, side: 'l' | 'r') =>
    `match-item ${matched.includes(w.bg) ? 'is-matched' : ''} ${(side === 'l' ? selL : selR)?.bg === w.bg ? 'is-selected' : ''} ${shake?.[side] === w.bg ? 'is-shake' : ''}`

  return (
    <>
      <p className="q-prompt">Match the words to their meaning</p>
      <div className="match match--words">
        <div className="match-col">
          {q.words.map((w) => (
            <button
              key={w.bg}
              className={cls(w, 'l')}
              disabled={answered || matched.includes(w.bg)}
              onClick={() => {
                speakIfPossible(w.bg)
                setSelL(w)
              }}>
              <span lang="bg">{w.bg}</span>
            </button>
          ))}
        </div>
        <div className="match-col">
          {right.map((w) => (
            <button key={w.bg} className={cls(w, 'r')} disabled={answered || matched.includes(w.bg)} onClick={() => setSelR(w)}>
              <span className="match-en">{w.en}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

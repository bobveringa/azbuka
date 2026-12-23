import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LETTER_BY_LOWER } from '../data/letters'
import type { Question } from '../lib/quiz'
import { copied, shown, soundLabel, type Look } from '../lib/quiz'
import { useProgress, type Mixup } from '../lib/progress'
import { speak, speakIfPossible } from '../lib/speech'
import { sfx } from '../lib/sfx'
import { soundSlips } from '../lib/sounds'
import { gapped, isSentence, stressed } from '../data/words'
import { Keyboard, type Caps } from './Keyboard'
import { Mixed, SpeakButton } from './ui'
import { Icon } from './Icon'
import { GapFeedback, LetterPair, explainLetter, explainWord, lettersIn } from './explain'
import { SayIt, SkipSpeaking } from './Speaking'

export interface Answer {
  correct: boolean
  /** Letters to mark as correct / wrong in progress. */
  right: string[]
  wrong: string[]
  /** Letters taken for another letter: [asked, answered]. */
  mixups?: Mixup[]
  /** Pairs answered right while the look-alike was on offer, which winds a mix-up down. */
  resolved?: Mixup[]
  /** Short explanation shown in the feedback bar. */
  detail: React.ReactNode
  skipped?: boolean
  /** Practised but not judged, so it doesn't count towards accuracy or stars. */
  unscored?: boolean
  /** Heading of the feedback bar, instead of the usual praise or “Not quite”. */
  title?: string
}

export type Props<Q> = { q: Q; answered: boolean; onAnswer: (a: Answer) => void }

const L = (lower: string) => LETTER_BY_LOWER[lower]

const isHand = (look?: Look) => (look === 'hand' ? 'hand' : '')

/** A word or sentence, big. */
export function BigWord({ text, look }: { text: string; look?: Look }) {
  return (
    <div className={`hero-word ${isHand(look)} ${text.replace(/\u0301/g, '').length > 8 ? 'is-long' : ''}`} lang="bg">
      {shown(text, look)}
    </div>
  )
}

// ---------- Multiple choice ----------

/** Result of picking `picked` when the answer was `letter` out of `options`. */
function letterChoice(letter: string, picked: string, options: string[]): Omit<Answer, 'detail'> {
  const ok = picked === letter
  return ok
    ? { correct: true, right: [letter], wrong: [], resolved: options.filter((o) => o !== letter).map((o): Mixup => [letter, o]) }
    : { correct: false, right: [], wrong: [letter], mixups: [[letter, picked]] }
}

export function Choices({
  options,
  answer,
  answered,
  render,
  onPick,
  cyrillic,
  long,
  three,
}: {
  options: string[]
  answer: string
  answered: boolean
  render: (o: string) => React.ReactNode
  onPick: (o: string) => void
  cyrillic?: boolean
  /** One option per row, for long ones. */
  long?: boolean
  /** Three options in a row. */
  three?: boolean
}) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className={`choices ${long ? 'choices--long' : ''} ${three ? 'choices--three' : ''}`}>
      {options.map((o, i) => {
        const state = !answered ? '' : o === answer ? 'is-correct' : o === picked ? 'is-wrong' : 'is-dim'
        return (
          <button
            key={o}
            className={`choice ${cyrillic ? 'choice--cyr' : ''} ${state}`}
            disabled={answered}
            onClick={() => {
              setPicked(o)
              onPick(o)
            }}
            style={{ animationDelay: `${i * 40}ms` }}
          >
            {render(o)}
          </button>
        )
      })}
    </div>
  )
}

export function PickSound({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'pick-sound' }>>) {
  return (
    <>
      <p className="q-prompt">What sound does this letter make?</p>
      <div className="q-hero">
        <div className="hero-letter">
          <LetterPair lower={q.letter} />
        </div>
        {answered && <SpeakButton text={L(q.letter).say} autoPlay size="sm" />}
      </div>
      <Choices
        options={q.options}
        answer={q.letter}
        answered={answered}
        render={(o) => <span className="latin">{soundLabel(o)}</span>}
        onPick={(o) => onAnswer({ ...letterChoice(q.letter, o, q.options), detail: explainLetter(q.letter) })}
      />
    </>
  )
}

export function PickLetter({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'pick-letter' }>>) {
  const l = L(q.letter)
  return (
    <>
      <p className="q-prompt">Which letter makes this sound?</p>
      <div className="q-hero">
        <div className="hero-sound">{soundLabel(q.letter)}</div>
        <div className="hero-hint">{l.sound}</div>
      </div>
      <Choices
        cyrillic
        options={q.options}
        answer={q.letter}
        answered={answered}
        render={(o) => <LetterPair lower={o} />}
        onPick={(o) => {
          speak(l.say)
          onAnswer({ ...letterChoice(q.letter, o, q.options), detail: explainLetter(q.letter) })
        }}
      />
    </>
  )
}

export function ListenLetter({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'listen-letter' }>>) {
  const l = L(q.letter)
  return (
    <>
      <p className="q-prompt">Which letter do you hear?</p>
      <div className="q-hero">
        <HearIt text={l.say} big />
      </div>
      <Choices
        cyrillic
        options={q.options}
        answer={q.letter}
        answered={answered}
        render={(o) => <LetterPair lower={o} />}
        onPick={(o) => onAnswer({ ...letterChoice(q.letter, o, q.options), detail: explainLetter(q.letter) })}
      />
    </>
  )
}

// ---------- Typing ----------

function TypingInput({
  value,
  setValue,
  onSubmit,
  disabled,
  maxLength,
  hint,
  caps = 'lower',
}: {
  value: string
  setValue: (fn: (v: string) => string) => void
  onSubmit: () => void
  disabled: boolean
  maxLength: number
  hint?: string | null
  caps?: Caps
}) {
  const { settings } = useProgress()
  const add = useCallback((k: string) => setValue((v) => (v.length >= maxLength ? v : v + k)), [setValue, maxLength])
  const del = useCallback(() => setValue((v) => v.slice(0, -1)), [setValue])
  if (settings.nativeKeyboard) {
    return (
      <form
        className="native-input"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        <input
          lang="bg"
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          disabled={disabled}
          value={value}
          placeholder="Type in Cyrillic…"
          onChange={(e) => {
            const v = e.target.value.slice(0, maxLength)
            setValue(() => (caps === 'lower' ? v.toLowerCase() : caps === 'upper' ? v.toUpperCase() : v))
          }}
        />
        <span className="native-hint muted small">Using your phone’s keyboard. Add a Bulgarian keyboard in your phone settings.</span>
      </form>
    )
  }
  return <Keyboard onKey={add} onDelete={del} onEnter={onSubmit} disabled={disabled} highlight={hint} caps={caps} />
}

/** The sound to type: plays once by itself, then on demand, also slowly. */
export function HearIt({ text, big }: { text: string; big?: boolean }) {
  return (
    <div className={`listen-pair ${big ? 'listen-pair--big' : ''}`}>
      <SpeakButton text={text} size="xl" autoPlay />
      <SpeakButton text={text} size="sm" slow />
    </div>
  )
}

const COPY_LETTER: Record<Look, string> = {
  caps: 'Type its small letter',
  small: 'Type its capital',
  name: 'Type its small letter',
  hand: 'Which letter is this? Type it',
}

const COPY_WORD: Record<Look, string> = {
  caps: 'Type this in small letters',
  small: 'Type this in capitals',
  name: 'Type this name with one capital',
  hand: 'Type what you read',
}

export function TypeLetter({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'type-letter' | 'dictate-letter' | 'copy-letter' }>>) {
  const heard = q.kind === 'dictate-letter'
  const look = q.kind === 'copy-letter' ? q.look : undefined
  const l = L(q.letter)
  const target = look ? copied(q.letter, look) : q.letter
  const [value, setValue] = useState('')
  const [showHint, setShowHint] = useState(false)
  useEffect(() => {
    setValue('')
    setShowHint(false)
  }, [q.id])
  const done = useRef(false)
  useEffect(() => {
    done.current = false
  }, [q.id])
  useEffect(() => {
    if (!value || answered || done.current) return
    done.current = true
    const typed = value.slice(-1)
    const ok = typed === target
    speak(l.say)
    onAnswer({
      correct: ok,
      right: ok && !showHint ? [q.letter] : [],
      wrong: ok ? [] : [q.letter],
      mixups: !ok && L(typed.toLowerCase()) ? [[q.letter, typed.toLowerCase()]] : [],
      detail: ok ? explainLetter(q.letter) : <>You typed <b lang="bg">{typed}</b>. The letter is {explainLetter(q.letter)}</>,
    })
  }, [value, answered, q.letter, target, l.say, onAnswer, showHint])

  return (
    <>
      <p className="q-prompt">{heard ? 'Type the letter you hear' : look ? COPY_LETTER[look] : 'Type the letter for'}</p>
      <div className="q-hero">
        {heard ? (
          <HearIt text={l.say} />
        ) : look ? (
          <div className={`hero-letter ${isHand(look)}`} lang="bg">
            {shown(q.letter, look)}
          </div>
        ) : (
          <>
            <div className="hero-sound">{soundLabel(q.letter)}</div>
            <div className="hero-hint">{l.sound}</div>
          </>
        )}
        <div className={`slot slot--single ${answered ? (value === target ? 'is-correct' : 'is-wrong') : ''}`} lang="bg">
          {value || <span className="caret" />}
        </div>
        {!answered && !showHint && (
          <button className="link-btn" onClick={() => setShowHint(true)}>
            <Icon name="bulb" size={16} /> Show me on the keyboard
          </button>
        )}
      </div>
      <div className="q-bottom">
        {!answered && <TypingInput value={value} setValue={setValue} onSubmit={() => {}} disabled={answered} maxLength={1} hint={showHint ? q.letter : null} caps={look === 'small' ? 'upper' : 'lower'} />}
      </div>
    </>
  )
}

export function SpellWord({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'spell-word' | 'dictate-word' | 'copy-word' | 'fill-gap' }>>) {
  const heard = q.kind === 'dictate-word'
  const unit = q.word.isSound ? 'sound' : 'word'
  const look = q.kind === 'copy-word' ? q.look : undefined
  // Both keyboards type lowercase in a gap, including at the start of a sentence.
  const target = q.kind === 'fill-gap' ? q.word.gap.toLowerCase() : look ? copied(q.word.bg, look) : q.word.bg.toLowerCase()
  const chars = [...target]
  const [value, setValue] = useState('')
  const [hints, setHints] = useState(0)
  useEffect(() => {
    setValue('')
    setHints(0)
  }, [q.id])
  const typed = [...value]

  const submit = () => {
    if (answered || !value) return
    const ok = value === target
    // Choosing a listed alternative (e.g. една for едно) isn't evidence of a letter mix-up.
    const wrongForm = q.kind === 'fill-gap' && q.word.options?.some((option) => option.toLowerCase() === value)
    // Spelled the way it sounds, such as вуда for вода: still wrong, but not a letter they don't know.
    const slips = heard ? soundSlips(q.word.bg, value) : null
    // Progress is about letters, so a capital where a small one belongs doesn't count against the letter.
    const pairs = chars.map((c, i) => [c.toLowerCase(), typed[i]?.toLowerCase()]).filter(([c]) => L(c))
    const wrong = pairs.filter(([c, t]) => c !== t).map(([c]) => c)
    const right = pairs.filter(([c, t]) => c === t).map(([c]) => c)
    // Only a same-length answer lines up letter by letter; a missing or extra
    // letter would shift everything after it and invent mix-ups.
    const mixups =
      typed.length === chars.length
        ? pairs.flatMap(([c, t]): Mixup[] => (c !== t && L(t) ? [[c, t]] : []))
        : []
    onAnswer({
      correct: ok,
      right: ok && hints === 0 ? [...new Set(right)] : [],
      wrong: wrongForm || slips ? [] : [...new Set(wrong)],
      mixups: wrongForm || slips ? [] : mixups,
      title: slips ? 'So close!' : undefined,
      detail:
        q.kind === 'fill-gap' ? (
          <GapFeedback sentence={q.word} />
        ) : slips ? (
          <>
            You wrote what you heard. <Mixed text={slips.join(' ')} /> <span className="feedback-example">{explainWord(q.word)}</span>
          </>
        ) : (
          explainWord(q.word)
        ),
    })
    speakIfPossible(q.word.bg)
  }

  const nextHint = () => {
    // Fix the typed text up to the first mistake and reveal the next letter.
    let i = 0
    while (i < typed.length && typed[i] === chars[i]) i++
    if (i >= chars.length) return
    setValue(() => chars.slice(0, i + 1).join(''))
    setHints((h) => h + 1)
  }

  return (
    <>
      <p className="q-prompt">{heard ? `Type the ${unit} you hear` : look ? COPY_WORD[look] : q.kind === 'fill-gap' ? 'Type the missing word' : `Spell this ${unit} in Cyrillic`}</p>
      <div className="q-hero">
        {heard ? (
          <HearIt text={q.word.bg} />
        ) : look ? (
          <>
            <BigWord text={q.word.bg} look={look} />
            {answered && (
              <div className="reveal">
                <span className="word-emoji">{q.word.emoji}</span> “{q.word.en}”
                <SpeakButton text={q.word.bg} size="sm" />
              </div>
            )}
          </>
        ) : q.kind === 'fill-gap' ? (
          <>
            <div className="hero-word is-long" lang="bg">
              {answered ? q.word.bg : gapped(q.word)}
            </div>
            <div className="hero-hint">
              {q.word.emoji} “{q.word.en}”
            </div>
          </>
        ) : (
          <div className="word-card">
            {!q.word.isSound && <span className="word-emoji">{q.word.emoji}</span>}
            <div>
              <div className="word-en">{q.word.isSound ? `“${q.word.latin}”` : q.word.en}</div>
              <div className="word-latin muted">{q.word.isSound ? q.word.en : q.word.latin}</div>
            </div>
            <SpeakButton text={q.word.bg} autoPlay size="md" />
          </div>
        )}
        <div className="slots" lang="bg">
          {chars.map((c, i) => {
            const t = typed[i]
            const st = answered ? (t === c ? 'is-correct' : 'is-wrong') : t ? 'is-filled' : i === typed.length ? 'is-active' : ''
            return (
              <div key={i} className={`slot ${st}`}>
                {t ?? ''}
              </div>
            )
          })}
        </div>
        {answered && value !== target && (
          <div className="correction" lang="bg">
            Correct: <b>{look || q.kind === 'fill-gap' ? target : q.word.bg}</b>
          </div>
        )}
        {!answered && (
          <button className="link-btn" onClick={nextHint}>
            <Icon name="bulb" size={16} /> Hint
          </button>
        )}
      </div>
      <div className="q-bottom">
        {!answered && <TypingInput value={value} setValue={setValue} onSubmit={submit} disabled={answered} maxLength={chars.length} caps={look === 'small' ? 'upper' : look === 'name' ? 'shift' : 'lower'} />}
        {!answered && (
          <button className="btn btn--primary btn--block" disabled={!value} onClick={submit}>
            Check
          </button>
        )}
      </div>
    </>
  )
}

// ---------- Words ----------

export function ReadWord({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'read-word' }>>) {
  return (
    <>
      <p className="q-prompt">How do you read this{q.word.isSound ? '' : ' word'}?</p>
      <div className="q-hero">
        <BigWord text={answered ? stressed(q.word.bg) : q.word.bg} look={q.look} />
        {answered && (
          <div className="reveal">
            {!q.word.isSound && (
              <>
                <span className="word-emoji">{q.word.emoji}</span> “{q.word.en}”
              </>
            )}
            <SpeakButton text={q.word.bg} autoPlay size="sm" />
          </div>
        )}
      </div>
      <Choices
        options={q.options.map((o) => o.latin)}
        answer={q.word.latin}
        answered={answered}
        render={(o) => <span className="latin">{o}</span>}
        onPick={(o) => {
          const ok = o === q.word.latin
          onAnswer({
            correct: ok,
            right: ok ? lettersIn(q.word) : [],
            wrong: [],
            detail: explainWord(q.word),
          })
        }}
      />
    </>
  )
}

/** Hear a word or syllable, find it written in Cyrillic. */
export function ListenWord({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'listen-word' }>>) {
  return (
    <>
      <p className="q-prompt">What do you hear?</p>
      <div className="q-hero">
        <HearIt text={q.word.bg} big />
      </div>
      <Choices
        options={q.options.map((o) => o.bg)}
        answer={q.word.bg}
        answered={answered}
        render={(o) => <span lang="bg">{o}</span>}
        onPick={(o) => {
          const ok = o === q.word.bg
          onAnswer({ correct: ok, right: ok ? lettersIn(q.word) : [], wrong: [], detail: explainWord(q.word) })
        }}
      />
    </>
  )
}

export function SpeakWord({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'speak-word' }>>) {
  const { settings } = useProgress()
  const [tries, setTries] = useState(0)
  const letters = useMemo(() => lettersIn(q.word), [q.word])
  const unit = isSentence(q.word) ? 'sentence' : 'word'
  useEffect(() => setTries(0), [q.id])
  // Set once they've recorded themselves, where speech can't be checked.
  const [recorded, setRecorded] = useState(false)
  return (
    <>
      <p className="q-prompt">Say this {unit} out loud</p>
      <div className="q-hero">
        <BigWord text={stressed(q.word.bg)} look={q.look} />
        {settings.showLatin && <div className="hero-hint">{q.word.latin}</div>}
        <div className="reveal">
          <span className="word-emoji">{q.word.emoji}</span> “{q.word.en}”
          <SpeakButton text={q.word.bg} size="sm" label="Listen" />
        </div>
      </div>
      <div className="q-bottom">
        {!answered && (
          <SayIt
            key={q.id}
            target={q.word.bg}
            onRecorded={() => setRecorded(true)}
            onResult={(r) => {
              const n = tries + 1
              setTries(n)
              if (r.score >= 0.75) {
                onAnswer({ correct: true, right: letters, wrong: [], detail: <>You said <b lang="bg">{q.word.bg}</b> like a local.</> })
              } else if (n >= 3) {
                onAnswer({ correct: false, right: [], wrong: [], detail: <>Keep practising <b lang="bg">{q.word.bg}</b> ({q.word.latin}). Listen to it a few times.</> })
              }
            }}
          />
        )}
        {!answered && !recorded && <SkipSpeaking onAnswer={onAnswer} />}
        {!answered && recorded && (
          <button
            className="btn btn--primary btn--block"
            onClick={() =>
              onAnswer({ correct: true, right: [], wrong: [], unscored: true, title: 'Good practice!', detail: <>You practised saying <b lang="bg">{q.word.bg}</b>. This one isn’t scored.</> })
            }
          >
            Done
          </button>
        )}
      </div>
    </>
  )
}

// ---------- Match pairs ----------

export function Match({ q, answered, onAnswer }: Props<Extract<Question, { kind: 'match' }>>) {
  const right = useMemo(() => [...q.letters].sort(() => Math.random() - 0.5), [q.letters])
  const [selL, setSelL] = useState<string | null>(null)
  const [selR, setSelR] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [shake, setShake] = useState<{ l: string; r: string } | null>(null)
  const mistakes = useRef<Set<string>>(new Set())
  const mixups = useRef<Mixup[]>([])

  useEffect(() => {
    if (!selL || !selR) return
    if (selL === selR) {
      sfx('tap')
      speak(L(selL).say)
      const next = [...matched, selL]
      setMatched(next)
      if (next.length === q.letters.length) {
        const wrong = [...mistakes.current]
        setTimeout(
          () =>
            onAnswer({
              correct: wrong.length <= 1,
              right: q.letters.filter((l) => !mistakes.current.has(l)),
              wrong,
              mixups: mixups.current,
              detail: wrong.length ? <>Watch out for {wrong.map((w) => L(w).upper).join(', ')}.</> : <>All pairs matched with no mistakes.</>,
            }),
          250,
        )
      }
    } else {
      mistakes.current.add(selL)
      mixups.current.push([selL, selR])
      setShake({ l: selL, r: selR })
      sfx('wrong')
      setTimeout(() => setShake(null), 400)
    }
    setSelL(null)
    setSelR(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selL, selR])

  const cls = (l: string, side: 'l' | 'r') =>
    `match-item ${matched.includes(l) ? 'is-matched' : ''} ${(side === 'l' ? selL : selR) === l ? 'is-selected' : ''} ${
      shake && shake[side] === l ? 'is-shake' : ''
    }`

  return (
    <>
      <p className="q-prompt">{q.look === 'hand' ? 'Match handwriting to print' : q.look ? 'Match capitals to small letters' : 'Match the letters to their sounds'}</p>
      <div className="match">
        <div className="match-col">
          {q.letters.map((l) => (
            <button key={l} className={`${cls(l, 'l')} match-item--cyr`} disabled={answered || matched.includes(l)} onClick={() => setSelL(l)}>
              {q.look ? (
                <span lang="bg" className={isHand(q.look)}>
                  {shown(l, q.look)}
                </span>
              ) : (
                <LetterPair lower={l} />
              )}
            </button>
          ))}
        </div>
        <div className="match-col">
          {right.map((l) => (
            <button key={l} className={`${cls(l, 'r')} ${q.look ? 'match-item--cyr' : ''}`} disabled={answered || matched.includes(l)} onClick={() => setSelR(l)}>
              {q.look ? <span lang="bg">{l}</span> : <span className="latin">{soundLabel(l)}</span>}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

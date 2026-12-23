import { useCallback, useEffect, useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { ListenLetter, ListenWord, Match, PickLetter, PickSound, ReadWord, SpeakWord, SpellWord, TypeLetter, type Answer } from '../components/Questions'
import { Arrange } from '../components/Arrange'
import { MatchWords, Meaning, PickGap, PickGender, Translate } from '../components/WordQuestions'
import { FindVowels } from '../components/FindVowels'
import { FindStress } from '../components/FindStress'
import { Teach } from '../components/Teach'
import { Ring } from '../components/ui'
import { LETTER_BY_LOWER } from '../data/letters'
import { buildLesson } from '../lib/lesson'
import { finishLesson, finishSession, recordAnswer, recordMixups } from '../lib/progress'
import { buildSession, modeInfo, soundLabel, type ModeId, type Question } from '../lib/quiz'
import { sfx } from '../lib/sfx'

const PRAISE = ['Nice!', 'Great job!', 'Correct!', 'Excellent!', 'Отлично!', 'Браво!', 'Super!']

const isSpeaking = (q: Question) => q.kind === 'speak-word'

const starsFor = (accuracy: number) => (accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : 1)

export function Session({ mode, onExit, onAgain, onNext }: { mode: ModeId; onExit: () => void; onAgain: () => void; onNext?: () => void }) {
  const lessonId = mode.startsWith('lesson:') ? mode.slice(7) : null
  const info = modeInfo(mode)
  const initial = useMemo(() => (lessonId ? buildLesson(lessonId) : buildSession(mode, 12)), [mode, lessonId])
  const [queue, setQueue] = useState<Question[]>(initial)
  const [idx, setIdx] = useState(0)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [results, setResults] = useState<SessionResults>({
    correct: 0,
    total: 0,
    firstTries: 0,
    firstRight: 0,
    xp: 0,
    missed: new Set(),
    mixups: new Map(),
    combo: 0,
    best: 0,
  })
  const [requeued, setRequeued] = useState<Set<number>>(new Set())
  const [praise, setPraise] = useState(PRAISE[0])
  const done = idx >= queue.length
  const q = queue[idx]

  const onAnswer = useCallback(
    (a: Answer) => {
      if (answer || !q) return
      setAnswer(a)
      if (a.skipped) {
        // Can't speak now means not for the rest of this round either, unless speaking is all there is.
        if (mode !== 'speak') setQueue((qs) => qs.filter((x, i) => i <= idx || !isSpeaking(x)))
        return
      }
      if (a.unscored) {
        // Counts as practice for the day, with the XP of any attempt, but says nothing about accuracy.
        sfx('correct')
        recordAnswer([], false)
        setResults((r) => ({ ...r, xp: r.xp + 2 }))
        return
      }
      sfx(a.correct ? 'correct' : 'wrong')
      if (a.right.length) recordAnswer(a.right, true)
      if (a.wrong.length) recordAnswer(a.wrong, false)
      if (!a.right.length && !a.wrong.length) recordAnswer([], a.correct)
      // A retry repeats a question right after its answer was shown, so getting it right then proves little.
      recordMixups(a.mixups ?? [], q.id >= RETRY_BASE ? [] : a.resolved)
      setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)])
      setResults((r) => {
        const combo = a.correct ? r.combo + 1 : 0
        const mixups = new Map(r.mixups)
        for (const [x, y] of a.mixups ?? []) {
          if (x === y) continue
          const k = x < y ? x + y : y + x
          mixups.set(k, (mixups.get(k) ?? 0) + 1)
        }
        // Stars go by first tries.
        const counts = q.id < RETRY_BASE
        return {
          firstTries: r.firstTries + (counts ? 1 : 0),
          firstRight: r.firstRight + (counts && a.correct ? 1 : 0),
          correct: r.correct + (a.correct ? 1 : 0),
          total: r.total + 1,
          xp: r.xp + (a.correct ? 10 : 2),
          missed: a.correct ? r.missed : new Set([...r.missed, ...a.wrong]),
          mixups,
          combo,
          best: Math.max(r.best, combo),
        }
      })
      // Wrong answers come back once at the end of the session.
      if (!a.correct && !requeued.has(q.id) && q.kind !== 'speak-word') {
        const again = buildRetry(q)
        // Mark both so a retry that is missed again does not loop forever.
        setRequeued((s) => new Set(s).add(q.id).add(again.id))
        setQueue((qs) => [...qs, again])
      }
    },
    [answer, q, requeued, mode, idx],
  )

  const next = useCallback(() => {
    setAnswer(null)
    setIdx((i) => i + 1)
  }, [])

  useEffect(() => {
    if (!answer) return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        next()
      }
    }
    // Defer so the Enter that submitted the answer does not also skip ahead.
    const t = setTimeout(() => window.addEventListener('keydown', h), 50)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', h)
    }
  }, [answer, next])

  useEffect(() => {
    if (done) {
      finishSession()
      sfx('finish')
    }
  }, [done])

  const stars = lessonId ? starsFor(results.firstTries ? results.firstRight / results.firstTries : 1) : 0
  useEffect(() => {
    if (done && lessonId) finishLesson(lessonId, stars)
  }, [done, lessonId, stars])

  if (done) return <Results info={info} results={results} stars={stars} onExit={onExit} onAgain={onAgain} onNext={onNext} />

  const props = { answered: !!answer, onAnswer }
  const progress = idx / queue.length

  return (
    <div className={`session ${answer ? 'has-feedback' : ''}`}>
      <header className="session-top">
        <button className="icon-btn" onClick={onExit} aria-label="End session">
          <Icon name="x" />
        </button>
        <div className="session-bar">
          <div className="session-bar-fill" style={{ width: `${Math.max(4, progress * 100)}%` }} />
        </div>
        <div className={`combo ${results.combo >= 3 ? 'is-hot' : ''}`} title="Combo">
          <Icon name="bolt" size={16} />
          {results.combo}
        </div>
      </header>

      <main className={`q q--${q.kind}`} key={q.id}>
        {q.kind === 'pick-sound' && <PickSound q={q} {...props} />}
        {q.kind === 'pick-letter' && <PickLetter q={q} {...props} />}
        {q.kind === 'listen-letter' && <ListenLetter q={q} {...props} />}
        {q.kind === 'teach' && <Teach q={q} onNext={next} />}
        {(q.kind === 'type-letter' || q.kind === 'dictate-letter' || q.kind === 'copy-letter') && <TypeLetter q={q} {...props} />}
        {q.kind === 'match' && <Match q={q} {...props} />}
        {q.kind === 'read-word' && <ReadWord q={q} {...props} />}
        {q.kind === 'listen-word' && <ListenWord q={q} {...props} />}
        {q.kind === 'find-vowels' && <FindVowels q={q} {...props} />}
        {q.kind === 'find-stress' && <FindStress q={q} {...props} />}
        {q.kind === 'arrange' && <Arrange q={q} {...props} />}
        {(q.kind === 'spell-word' || q.kind === 'dictate-word' || q.kind === 'copy-word' || q.kind === 'fill-gap') && <SpellWord q={q} {...props} />}
        {q.kind === 'speak-word' && <SpeakWord q={q} {...props} />}
        {q.kind === 'meaning' && <Meaning q={q} {...props} />}
        {q.kind === 'translate' && <Translate q={q} {...props} />}
        {q.kind === 'pick-gap' && <PickGap q={q} {...props} />}
        {q.kind === 'pick-gender' && <PickGender q={q} {...props} />}
        {q.kind === 'match-words' && <MatchWords q={q} {...props} />}
      </main>

      <div className={`feedback ${answer ? 'is-open' : ''} ${answer ? (answer.correct ? 'is-correct' : 'is-wrong') : ''}`} aria-live="polite">
        {answer && (
          <>
            <div className="feedback-head">
              <span className="feedback-icon">
                <Icon name={answer.correct ? 'check' : 'x'} size={20} stroke={3} />
              </span>
              <span className="feedback-title">{answer.title ?? (answer.skipped ? 'Skipped' : answer.correct ? praise : 'Not quite')}</span>
            </div>
            <p className="feedback-detail">{answer.detail}</p>
            <button className={`btn btn--block ${answer.correct ? 'btn--success' : 'btn--danger'}`} onClick={next} autoFocus>
              Continue
            </button>
          </>
        )}
      </div>
    </div>
  )
}

interface SessionResults {
  correct: number
  total: number
  firstTries: number
  firstRight: number
  xp: number
  missed: Set<string>
  /** Letter pairs mixed up this session, keyed by the two letters in order. */
  mixups: Map<string, number>
  combo: number
  best: number
}

const RETRY_BASE = 1_000_000
let retryId = RETRY_BASE
function buildRetry(q: Question): Question {
  // Re-ask in a different form when possible so it is not pure memorisation of the position.
  const id = retryId++
  if (q.kind === 'pick-sound') return { ...q, id, kind: 'pick-letter', options: [...q.options].sort(() => Math.random() - 0.5) }
  if (q.kind === 'pick-letter' || q.kind === 'listen-letter') return { ...q, id, options: [...q.options].sort(() => Math.random() - 0.5) }
  if (q.kind === 'read-word' || q.kind === 'listen-word' || q.kind === 'meaning' || q.kind === 'translate') return { ...q, id, options: [...q.options].sort(() => Math.random() - 0.5) }
  if (q.kind === 'pick-gap') return { ...q, id, options: [...q.options].sort(() => Math.random() - 0.5) }
  return { ...q, id }
}

function Results({
  info,
  results,
  stars,
  onExit,
  onAgain,
  onNext,
}: {
  info: ReturnType<typeof modeInfo>
  results: SessionResults
  /** 1 to 3 for a lesson, 0 for a practice round. */
  stars: number
  onExit: () => void
  onAgain: () => void
  onNext?: () => void
}) {
  const acc = results.total ? results.correct / results.total : 0
  const title = !results.total ? 'Good practice!' : acc >= 0.9 ? 'Outstanding!' : acc >= 0.7 ? 'Well done!' : acc >= 0.5 ? 'Good effort!' : 'Keep going!'
  return (
    <div className="results">
      <div className="results-burst" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} style={{ ['--i' as string]: i }} />
        ))}
      </div>
      {stars > 0 ? (
        <div className="stars stars--lg" role="img" aria-label={`${stars} of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <Icon key={n} name="star" size={n === 2 ? 64 : 48} className={n <= stars ? 'on' : ''} />
          ))}
        </div>
      ) : (
        <div className="results-trophy">
          <Icon name="trophy" size={44} />
        </div>
      )}
      <h1 className="results-title">{title}</h1>
      <p className="muted">{info.title} complete</p>
      <div className="results-stats">
        {results.total > 0 && (
          <div className="stat-card">
            <Ring value={acc} size={72}>
              <b>{Math.round(acc * 100)}%</b>
            </Ring>
            <span className="stat-label">Accuracy</span>
          </div>
        )}
        <div className="stat-card">
          <div className="stat-big">+{results.xp}</div>
          <span className="stat-label">XP earned</span>
        </div>
        <div className="stat-card">
          <div className="stat-big">{results.best}</div>
          <span className="stat-label">Best combo</span>
        </div>
      </div>
      {results.missed.size > 0 && (
        <div className="results-missed">
          <span className="muted small">Letters to review</span>
          <div className="chips" lang="bg">
            {[...results.missed].slice(0, 8).map((l) => (
              <span key={l} className="chip">
                {LETTER_BY_LOWER[l]?.upper} <span className="muted">{LETTER_BY_LOWER[l]?.latin}</span>
              </span>
            ))}
          </div>
        </div>
      )}
      {results.mixups.size > 0 && (
        <div className="results-missed">
          <span className="muted small">You mixed up</span>
          <div className="chips" lang="bg">
            {[...results.mixups]
              .sort((x, y) => y[1] - x[1])
              .slice(0, 4)
              .map(([k]) => {
                const [a, b] = [...k].map((c) => LETTER_BY_LOWER[c])
                return (
                  <span key={k} className="chip">
                    {a.upper} ↔ {b.upper}{' '}
                    <span className="muted">
                      {soundLabel(a.lower)} / {soundLabel(b.lower)}
                    </span>
                  </span>
                )
              })}
          </div>
        </div>
      )}
      <div className="results-actions">
        {onNext && (
          <button className="btn btn--primary btn--block" onClick={onNext}>
            Next dot <Icon name="chevron" size={18} />
          </button>
        )}
        <button className={`btn ${onNext ? 'btn--ghost' : 'btn--primary'} btn--block`} onClick={onAgain}>
          <Icon name="refresh" size={18} /> {stars > 0 ? 'Repeat dot' : 'Practice again'}
        </button>
        <button className="btn btn--ghost btn--block" onClick={onExit}>
          Done
        </button>
      </div>
    </div>
  )
}

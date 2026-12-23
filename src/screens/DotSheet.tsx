import { Icon } from '../components/Icon'
import { Mixed } from '../components/ui'
import { LESSONS, lessonById, sectionOf } from '../data/course'
import { LETTER_BY_LOWER } from '../data/letters'
import { WORD_BY_BG } from '../data/words'
import { useProgress } from '../lib/progress'
import { nextLesson } from '../lib/lesson'
import { soundLabel } from '../lib/quiz'
import { DotFace } from './Home'

/** What's on a dot, and the button to start it. */
export function DotSheet({ id, onStart }: { id: string; onStart: () => void }) {
  const s = useProgress()
  const lesson = lessonById(id)
  if (!lesson) return null
  const i = LESSONS.indexOf(lesson)
  const section = sectionOf(id)
  const result = s.lessons[id]
  const next = nextLesson()
  const ahead = !result && next && LESSONS.indexOf(next) < i
  return (
    <div className="dot-sheet">
      <div className={`dot ${result ? 'is-done' : 'is-next'} ${lesson.type ? `dot--${lesson.type}` : ''}`} aria-hidden="true">
        <DotFace lesson={lesson} />
      </div>
      <span className="eyebrow">
        {section ? `${section.title} · Dot ${section.lessons.indexOf(lesson) + 1} of ${section.lessons.length}` : `Dot ${i + 1} of ${LESSONS.length}`}
      </span>
      <h2>{lesson.title}</h2>
      {lesson.letters?.length ? (
        <div className="dot-letters">
          {lesson.letters.map((l) => (
            <NewLetter key={l} lower={l} />
          ))}
        </div>
      ) : (
        <>
          {lesson.type === 'grammar' && <span className="plan-tag">Grammar</span>}
          {lesson.about && (
            <p className="muted">
              <Mixed text={lesson.about} />
            </p>
          )}
          {lesson.newWords?.length ? (
            <div className="dot-words" lang="bg">
              {lesson.newWords.map((w) => (
                <span key={w} className="dot-word">
                  <span>{WORD_BY_BG[w]?.emoji}</span> {w}
                </span>
              ))}
            </div>
          ) : null}
        </>
      )}
      {result && (
        <span className="stars" role="img" aria-label={`${result.stars} of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <Icon key={n} name="star" size={22} className={n <= result.stars ? 'on' : ''} />
          ))}
        </span>
      )}
      {ahead && <p className="muted small">This one is further along. You can jump ahead if you already know the dots before it.</p>}
      <button className="btn btn--primary btn--block" onClick={onStart}>
        <Icon name={result ? 'refresh' : 'play'} size={18} /> {result ? 'Practise again' : ahead ? 'Jump ahead' : 'Start'}
      </button>
    </div>
  )
}

function NewLetter({ lower }: { lower: string }) {
  const l = LETTER_BY_LOWER[lower]
  return (
    <span className="dot-letter">
      <b lang="bg">
        {l.upper} {l.lower}
      </b>
      <span className="muted small">{soundLabel(lower)}</span>
    </span>
  )
}

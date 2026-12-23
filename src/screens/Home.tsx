import { useEffect, useRef } from 'react'
import { Art } from '../components/Art'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { Mixed, Ring } from '../components/ui'
import { LESSONS, SECTIONS, sectionOf, type Lesson, type Section } from '../data/course'
import { nextLesson } from '../lib/lesson'
import { liveStreak, todayCount, useProgress } from '../lib/progress'
import type { ModeId } from '../lib/quiz'

/** Spacing between dots, in px. */
const STEP = 112
/** Sideways position of a point on the path, in % of the width. Fractions fall between dots. */
const xAt = (t: number) => 50 + 27 * Math.sin(t * 0.95)

export function Home({
  onStart,
  onDot,
  onSettings,
  sectionId,
  onSections,
}: {
  onStart: (m: ModeId) => void
  onDot: (id: string) => void
  onSettings: () => void
  /** The section to show. Defaults to the one with your next dot. */
  sectionId?: string
  onSections: () => void
}) {
  const s = useProgress()
  const count = todayCount(s)
  const goal = s.settings.dailyGoal
  const streak = liveStreak(s)
  const next = nextLesson()
  const done = LESSONS.filter((l) => s.lessons[l.id]).length
  const section = SECTIONS.find((x) => x.id === sectionId) ?? sectionOf(next?.id ?? '') ?? SECTIONS[0]
  const n = SECTIONS.indexOf(section)
  const following = SECTIONS[n + 1]
  const sectionDone = section.lessons.filter((l) => s.lessons[l.id]).length
  const nextRef = useRef<HTMLButtonElement>(null)

  // Open the path where you left off.
  useEffect(() => {
    if (next && section.lessons.indexOf(next) > 2) nextRef.current?.scrollIntoView({ block: 'center' })
    else window.scrollTo(0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="screen">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" lang="bg">
            Аа
          </span>
          <span className="brand-name">Azbuka</span>
        </div>
        <div className="topbar-actions">
          <div className={`pill ${streak ? 'pill--fire' : ''}`} title="Day streak">
            <Icon name="flame" size={16} /> {streak}
          </div>
          <button className="icon-btn" onClick={onSettings} aria-label="Settings">
            <Icon name="gear" />
          </button>
        </div>
      </header>

      <div className="mascot-hello">
        <Mascot className="mascot--hello" />
        <p className="mascot-bubble">
          {count >= goal ? (
            <>
              <b lang="bg">Браво!</b>
              <span>Today’s goal is done. Shtarko is clapping for you.</span>
            </>
          ) : done === 0 ? (
            <>
              <b lang="bg">Здравей!</b>
              <span>I’m Shtarko the stork. Let’s learn the azbuka.</span>
            </>
          ) : (
            <>
              <b lang="bg">Хайде!</b>
              <span>{streak > 1 ? `${streak} days in a row. Keep it going.` : 'Ready for a few more letters?'}</span>
            </>
          )}
        </p>
      </div>

      <section className="hero-card">
        <div className="hero-card-glow" />
        <div className="hero-card-body">
          <div>
            <span className="eyebrow">Today</span>
            <h2>{count >= goal ? 'Goal reached!' : `${goal - count} answers to go`}</h2>
            <p className="hero-card-sub">
              {next ? `Up next: ${next.title}` : 'You finished the path'} · {s.xp} XP
            </p>
          </div>
          <Ring value={count / goal} size={76} stroke={8} color="#fff">
            <b>{count}</b>
            <small>/{goal}</small>
          </Ring>
        </div>
        <div className="hero-card-actions">
          {next && (
            <button className="btn btn--light" onClick={() => onStart(`lesson:${next.id}`)}>
              <Icon name="play" size={16} /> Continue
            </button>
          )}
          <button className={`btn ${next ? 'btn--glass' : 'btn--light'}`} onClick={() => onStart('smart')}>
            Smart review
          </button>
        </div>
      </section>

      <section>
        <button className="section-banner" onClick={onSections} aria-label={`Section ${n + 1}: ${section.title}. Show all sections`}>
          <div className="section-banner-text">
            <span className="eyebrow">Section {n + 1}</span>
            <h3>{section.title}</h3>
            <span className="muted small">
              {sectionDone} of {section.lessons.length} dots
            </span>
          </div>
          <span className="section-banner-all">
            <Icon name="grid" size={18} /> All sections
          </span>
        </button>
        <SectionIntro key={section.id} section={section} open={sectionDone === 0} />
        <Path lessons={section.lessons} nextId={next?.id} started={done > 0} nextRef={nextRef} onDot={onDot} />
        {following && (
          <button className="section-next" onClick={onSections}>
            <span className="eyebrow">Next: Section {n + 2}</span>
            <b>{following.title}</b>
            {!following.lessons.length && <span className="soon-badge">Coming soon</span>}
          </button>
        )}
      </section>
    </div>
  )
}

/** What a section teaches, at the start of its path. Open until you've done a dot of it. */
export function SectionIntro({ section, open }: { section: Section; open: boolean }) {
  return (
    <details className="section-intro" open={open}>
      <summary>
        {section.art && <Art name={section.art} className="art--thumb" />}
        <span className="section-intro-head">
          <span className="eyebrow">What you’ll learn</span>
          <span className="section-intro-about">{section.about}</span>
        </span>
        <Icon name="chevron" size={18} className="section-intro-chevron" />
      </summary>
      <div className="section-intro-body">
        {section.art && <Art name={section.art} className="art--intro" />}
        <SectionPlan section={section} />
      </div>
    </details>
  )
}

/** The topics and grammar of a section, as two short lists. */
export function SectionPlan({ section }: { section: Section }) {
  return (
    <div className="section-plan">
      <ul className="plan-list">
        {section.learn.map((t) => (
          <li key={t}>
            <Icon name="check" size={14} stroke={3} />
            <span>
              <Mixed text={t} />
            </span>
          </li>
        ))}
      </ul>
      {section.grammar && (
        <>
          <span className="plan-tag">Grammar</span>
          <ul className="plan-list plan-list--grammar">
            {section.grammar.map((t) => (
              <li key={t}>
                <Icon name="sparkles" size={14} />
                <span>
                  <Mixed text={t} />
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function Path({
  lessons,
  nextId,
  started,
  nextRef,
  onDot,
}: {
  lessons: Lesson[]
  nextId?: string
  started: boolean
  nextRef: React.RefObject<HTMLButtonElement | null>
  onDot: (id: string) => void
}) {
  const s = useProgress()
  return (
    <div className="path" style={{ height: lessons.length * STEP }}>
      {lessons.map((l, i) => {
        const result = s.lessons[l.id]
        const isNext = l.id === nextId
        const state = result ? 'is-done' : isNext ? 'is-next' : 'is-ahead'
        // Little dots leading to the next one, lit once this one is done.
        const trail =
          i < lessons.length - 1
            ? [0.36, 0.5, 0.64].map((f) => (
                <span key={f} className={`path-trail ${result ? 'is-lit' : ''}`} style={{ left: `${xAt(i + f)}%`, top: (i + f) * STEP + STEP / 2 }} />
              ))
            : null
        return (
          <div key={l.id}>
            {trail}
            <div className="path-stop" style={{ left: `${xAt(i)}%`, top: i * STEP + STEP / 2 }}>
              {isNext && <span className={`path-tag ${xAt(i) > 50 ? 'is-left' : ''}`}>{started ? 'Next' : 'Start here'}</span>}
              <button ref={isNext ? nextRef : undefined} className={`dot ${state} ${l.type ? `dot--${l.type}` : ''}`} onClick={() => onDot(l.id)} aria-label={`Dot ${i + 1}: ${l.title}`}>
                <DotFace lesson={l} />
              </button>
              {result && (
                <span className="stars dot-stars" role="img" aria-label={`${result.stars} of 3 stars`}>
                  {[1, 2, 3].map((n) => (
                    <Icon key={n} name="star" size={12} className={n <= result.stars ? 'on' : ''} />
                  ))}
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function DotFace({ lesson }: { lesson: Lesson }) {
  if (lesson.face === '★') return <Icon name="star" size={26} />
  const handwritten = lesson.id.startsWith('dot-hand') || lesson.id === 'dot-menu'
  return (
    <span lang="bg" className={`dot-face ${handwritten ? 'hand' : ''} ${lesson.face.length > 3 ? 'is-long' : ''}`}>
      {lesson.face}
    </span>
  )
}

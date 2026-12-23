import { useEffect } from 'react'
import { Icon } from '../components/Icon'
import { SECTIONS, sectionOf, type Section } from '../data/course'
import { nextLesson } from '../lib/lesson'
import { SectionPlan } from './Home'
import { useProgress } from '../lib/progress'

/** Every section of the course, with how far you are in each. Picking one shows its path on Home. */
export function Sections({ viewing, onPick, onBack }: { viewing?: string; onPick: (id: string) => void; onBack: () => void }) {
  const s = useProgress()
  const current = sectionOf(nextLesson()?.id ?? '')?.id

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" onClick={onBack} aria-label="Back to the path">
          <Icon name="back" />
        </button>
        <h2 className="topbar-title">Sections</h2>
        <span className="icon-btn-spacer" />
      </header>

      <div className="section-list">
        {SECTIONS.map((sec, n) => {
          const done = sec.lessons.filter((l) => s.lessons[l.id]).length
          const state: SectionState = !sec.lessons.length ? 'soon' : done === sec.lessons.length ? 'done' : sec.id === current ? 'current' : done ? 'started' : 'ahead'
          return <SectionCard key={sec.id} section={sec} n={n + 1} done={done} state={state} viewing={sec.id === viewing} onPick={() => onPick(sec.id)} />
        })}
      </div>
    </div>
  )
}

type SectionState = 'current' | 'started' | 'done' | 'ahead' | 'soon'

const ACTION: Record<SectionState, string> = {
  current: 'Continue',
  started: 'Continue',
  done: 'Review',
  ahead: 'Jump here',
  soon: 'Coming soon',
}

function SectionCard({ section, n, done, state, viewing, onPick }: { section: Section; n: number; done: number; state: SectionState; viewing: boolean; onPick: () => void }) {
  const total = section.lessons.length
  const soon = state === 'soon'
  return (
    <section className={`section-card is-${state} ${viewing ? 'is-viewing' : ''}`}>
      <div className="section-card-top">
        <span className="eyebrow">
          Section {n}
          {state === 'done' && ' · Complete'}
        </span>
        {state === 'done' && <Icon name="check" size={18} />}
      </div>
      <h3>{section.title}</h3>
      <p className="section-card-about">{section.about}</p>
      <SectionPlan section={section} />
      {!soon && (
        <div className="section-card-progress">
          <div className="bar">
            <div className="bar-fill" style={{ width: `${(done / total) * 100}%` }} />
          </div>
          <span className="small">
            {done} of {total} dots
          </span>
        </div>
      )}
      {soon ? (
        <span className="soon-badge">Coming soon</span>
      ) : (
        <button className={`btn btn--sm ${state === 'current' ? 'btn--light' : 'btn--ghost'}`} onClick={onPick}>
          {ACTION[state]}
        </button>
      )}
    </section>
  )
}

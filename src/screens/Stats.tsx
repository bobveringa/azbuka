import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Bar, Ring } from '../components/ui'
import { GROUPS, LETTERS, LETTER_BY_LOWER, lettersInGroup } from '../data/letters'
import { ALL_LOWERS, MAX_BOX, liveStreak, mastery, mixupPairs, resetProgress, stat, useProgress } from '../lib/progress'
import { soundLabel, type ModeId } from '../lib/quiz'

export function Stats({ onLetter, onStart }: { onLetter: (l: string) => void; onStart: (m: ModeId) => void }) {
  const s = useProgress()
  const [confirm, setConfirm] = useState(false)
  const overall = mastery(s, ALL_LOWERS)
  const mastered = ALL_LOWERS.filter((l) => stat(s, l).box >= 4).length
  const totals = ALL_LOWERS.reduce((a, l) => ({ c: a.c + stat(s, l).correct, w: a.w + stat(s, l).wrong }), { c: 0, w: 0 })
  const acc = totals.c + totals.w ? totals.c / (totals.c + totals.w) : 0
  const weakest = [...LETTERS]
    .filter((l) => stat(s, l.lower).seen > 0)
    .sort((a, b) => stat(s, a.lower).box - stat(s, b.lower).box || stat(s, b.lower).wrong - stat(s, a.lower).wrong)
    .slice(0, 5)
  const pairs = mixupPairs(s).slice(0, 6)

  return (
    <div className="screen">
      <header className="page-head">
        <h1>Progress</h1>
        <p className="muted">Every correct answer moves a letter up. Mistakes move it back down.</p>
      </header>

      <section className="overview">
        <Ring value={overall} size={120} stroke={11}>
          <b className="ring-big">{Math.round(overall * 100)}%</b>
          <small>mastered</small>
        </Ring>
        <div className="overview-stats">
          <div>
            <b>{mastered}</b>
            <span>/30 letters solid</span>
          </div>
          <div>
            <b>{s.xp}</b>
            <span>XP</span>
          </div>
          <div>
            <b>{liveStreak(s)}</b>
            <span>day streak</span>
          </div>
          <div>
            <b>{Math.round(acc * 100)}%</b>
            <span>accuracy</span>
          </div>
        </div>
      </section>

      <section className="card">
        <h3>By letter type</h3>
        {GROUPS.map((g) => {
          const m = mastery(
            s,
            lettersInGroup(g.id).map((l) => l.lower),
          )
          return (
            <div key={g.id} className="group-row">
              <div className="group-row-head">
                <span>{g.title}</span>
                <span className="muted small">{Math.round(m * 100)}%</span>
              </div>
              <Bar value={m} hue={g.hue} />
            </div>
          )
        })}
      </section>

      <section className="card">
        <h3>Letter map</h3>
        <div className="heat" lang="bg">
          {LETTERS.map((l) => {
            const b = stat(s, l.lower).box
            return (
              <button key={l.lower} className={`heat-cell heat-${b}`} onClick={() => onLetter(l.lower)} aria-label={`${l.upper}, level ${b} of ${MAX_BOX}`}>
                {l.upper}
              </button>
            )
          })}
        </div>
        <div className="heat-legend muted small">
          <span>New</span>
          {Array.from({ length: MAX_BOX + 1 }).map((_, i) => (
            <i key={i} className={`heat-${i}`} />
          ))}
          <span>Mastered</span>
        </div>
      </section>

      {weakest.length > 0 && (
        <section className="card">
          <h3>Needs work</h3>
          <div className="chips" lang="bg">
            {weakest.map((l) => (
              <button key={l.lower} className="chip" onClick={() => onLetter(l.lower)}>
                {l.upper} <span className="muted">{l.latin}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {pairs.length > 0 && (
        <section className="card">
          <h3>Mix-ups</h3>
          <p className="muted small">Letters you took for each other. They fade as you get them right side by side.</p>
          <ul className="mixups">
            {pairs.map((p) => {
              const [a, b] = [LETTER_BY_LOWER[p.a], LETTER_BY_LOWER[p.b]]
              return (
                <li key={p.a + p.b} className="mixup">
                  <button className="mixup-letter" lang="bg" onClick={() => onLetter(a.lower)}>
                    {a.upper}
                    <small>{soundLabel(a.lower)}</small>
                  </button>
                  <span className="mixup-arrow" aria-label="mixed up with">
                    ↔
                  </span>
                  <button className="mixup-letter" lang="bg" onClick={() => onLetter(b.lower)}>
                    {b.upper}
                    <small>{soundLabel(b.lower)}</small>
                  </button>
                  <span className="mixup-count muted small">{p.count}×</span>
                </li>
              )
            })}
          </ul>
          <button className="btn btn--primary btn--block" onClick={() => onStart('mixups')}>
            <Icon name="play" size={16} /> Practise mix-ups
          </button>
        </section>
      )}

      <div className="danger-zone">
        {!confirm ? (
          <button className="btn btn--ghost" onClick={() => setConfirm(true)}>
            <Icon name="refresh" size={16} /> Reset progress
          </button>
        ) : (
          <div className="confirm">
            <span>Erase all progress?</span>
            <button className="btn btn--danger btn--sm" onClick={() => (resetProgress(), setConfirm(false))}>
              Erase
            </button>
            <button className="btn btn--ghost btn--sm" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

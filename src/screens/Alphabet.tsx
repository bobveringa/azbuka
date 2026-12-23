import { useState } from 'react'
import { GROUPS, LETTERS, isVowel, type GroupId } from '../data/letters'
import { MAX_BOX, stat, useProgress } from '../lib/progress'

export function Alphabet({ onLetter }: { onLetter: (l: string) => void }) {
  const s = useProgress()
  const [filter, setFilter] = useState<GroupId | 'all' | 'vowels'>('all')
  const list = filter === 'all' ? LETTERS : filter === 'vowels' ? LETTERS.filter((l) => isVowel(l.lower)) : LETTERS.filter((l) => l.group === filter)
  const hue = (g: GroupId) => GROUPS.find((x) => x.id === g)!.hue
  return (
    <div className="screen">
      <header className="page-head">
        <h1>Alphabet</h1>
        <p className="muted">
          30 letters. Tap one to hear it. <span lang="bg">Азбука</span> means alphabet.
        </p>
      </header>
      <div className="filters" role="tablist">
        <button className={`filter ${filter === 'all' ? 'is-on' : ''}`} onClick={() => setFilter('all')}>
          All
        </button>
        <button className={`filter ${filter === 'vowels' ? 'is-on' : ''}`} style={{ ['--h' as string]: 335 }} onClick={() => setFilter('vowels')}>
          Vowels
        </button>
        {GROUPS.map((g) => (
          <button key={g.id} className={`filter ${filter === g.id ? 'is-on' : ''}`} style={{ ['--h' as string]: g.hue }} onClick={() => setFilter(g.id)}>
            {g.short ?? g.title}
          </button>
        ))}
      </div>
      <div className="letter-grid">
        {list.map((l, i) => {
          const st = stat(s, l.lower)
          return (
            <button
              key={l.lower}
              className="tile"
              style={{ ['--h' as string]: hue(l.group), animationDelay: `${i * 15}ms` }}
              onClick={() => onLetter(l.lower)}
            >
              <span className="tile-letter" lang="bg">
                {l.upper}
                <small>{l.lower}</small>
              </span>
              <span className="tile-latin">{l.lower === 'ь' ? 'soft' : l.latin}</span>
              <span className="tile-dots" aria-label={`Mastery ${st.box} of ${MAX_BOX}`}>
                {Array.from({ length: MAX_BOX }).map((_, j) => (
                  <i key={j} className={j < st.box ? 'on' : ''} />
                ))}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

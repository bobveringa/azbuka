import { Icon } from '../components/Icon'
import { Recorder } from '../components/Recorder'
import { SayIt } from '../components/Speaking'
import { Mixed, SpeakButton } from '../components/ui'
import { GROUPS, LETTERS, LETTER_BY_LOWER, isVowel, vowelPartner } from '../data/letters'
import { stressed } from '../data/words'
import { MAX_BOX, mixupsFor, stat, useProgress } from '../lib/progress'

export function LetterDetail({ lower, onPractice, onNav }: { lower: string; onPractice: () => void; onNav: (l: string) => void }) {
  const l = LETTER_BY_LOWER[lower]
  const s = useProgress()
  const st = stat(s, lower)
  const mixups = mixupsFor(s, lower).slice(0, 4)
  const partner = vowelPartner(lower)
  const g = GROUPS.find((x) => x.id === l.group)!
  const i = LETTERS.indexOf(l)
  const prev = LETTERS[(i + LETTERS.length - 1) % LETTERS.length]
  const next = LETTERS[(i + 1) % LETTERS.length]
  return (
    <div className="detail" style={{ ['--h' as string]: g.hue }}>
      <div className="detail-top">
        <button className="icon-btn" onClick={() => onNav(prev.lower)} aria-label="Previous letter">
          <Icon name="back" />
        </button>
        <span className="detail-group">
          {i + 1} / 30 · {isVowel(lower) ? 'Vowel' : g.title}
        </span>
        <button className="icon-btn" onClick={() => onNav(next.lower)} aria-label="Next letter">
          <Icon name="chevron" />
        </button>
      </div>
      <div className="detail-letter" lang="bg" key={lower}>
        <span>{l.upper}</span>
        <span className="detail-lower">{l.lower}</span>
      </div>
      <div className="detail-sound">
        <span className="detail-latin">{l.lower === 'ь' ? 'soft sign' : l.latin}</span>
        <span className="muted">{l.sound}</span>
      </div>
      <div className="detail-audio">
        <SpeakButton text={l.say} size="lg" label="Hear it" autoPlay={s.settings.autoplay} />
        <SpeakButton text={l.say} size="lg" slow label="Slow" />
      </div>
      {l.note && (
        <p className="detail-note">
          <Icon name="bulb" size={16} /> <Mixed text={l.note} />
        </p>
      )}
      <div className="example">
        <span className="example-emoji">{l.emoji}</span>
        <div className="example-body">
          <div className="example-word" lang="bg">
            {(stressed(l.word).match(/.\u0301?/gu) ?? []).map((c, k) => (
              <span key={k} className={c[0].toLowerCase() === l.lower ? 'hl' : ''}>
                {c}
              </span>
            ))}
          </div>
          <div className="muted small">
            {l.wordLatin} · {l.meaning}
          </div>
        </div>
        <SpeakButton text={l.word} size="md" />
      </div>
      {partner && (
        <p className="detail-note">
          <Icon name="music" size={16} />
          <span>
            Its vowel partner is <b lang="bg">{LETTER_BY_LOWER[partner].upper}</b>. The two can sound alike when they aren’t stressed.
          </span>
        </p>
      )}
      {lower !== 'ь' && (
        <div className="detail-section" key={`say-${lower}`}>
          <span className="eyebrow">Say the sound</span>
          <Recorder say={l.say} />
        </div>
      )}
      <div className="detail-section">
        <span className="eyebrow">Say the word</span>
        <SayIt key={l.word} target={l.word} compact />
      </div>
      {mixups.length > 0 && (
        <div className="detail-section">
          <span className="eyebrow">You mix it up with</span>
          <div className="chips" lang="bg">
            {mixups.map((m) => (
              <button key={m.lower} className="chip" onClick={() => onNav(m.lower)}>
                {LETTER_BY_LOWER[m.lower].upper} <span className="muted">{m.count}×</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="detail-foot">
        <div className="detail-mastery">
          <span className="muted small">Mastery</span>
          <span className="tile-dots tile-dots--lg">
            {Array.from({ length: MAX_BOX }).map((_, j) => (
              <i key={j} className={j < st.box ? 'on' : ''} />
            ))}
          </span>
        </div>
        <button className="btn btn--primary" onClick={onPractice}>
          Practice {l.upper}
        </button>
      </div>
    </div>
  )
}

import { useEffect } from 'react'
import { LETTER_BY_LOWER, isVowel } from '../data/letters'
import type { Row, Tip } from '../data/course'
import { EXAMPLES, PRONOUN, genderOf, stressed } from '../data/words'
import { soundLabel, type Card, type Question } from '../lib/quiz'
import { useProgress } from '../lib/progress'
import { canPlay, speak } from '../lib/speech'
import { Art } from './Art'
import { Icon } from './Icon'
import { Mixed, SpeakButton } from './ui'

/** A card that explains something before the exercises. */
export function Teach({ q, onNext }: { q: Extract<Question, { kind: 'teach' }>; onNext: () => void }) {
  const { settings } = useProgress()
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      // A focused button already reacts to Enter by itself.
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) onNext()
    }
    // Defer so the Enter that left the previous question doesn't skip this card.
    const t = setTimeout(() => window.addEventListener('keydown', h), 50)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', h)
    }
  }, [onNext])

  return (
    <>
      <div className="teach">
        <TeachCard card={q.card} autoplay={settings.autoplay} />
      </div>
      <div className="q-bottom">
        <button className="btn btn--primary btn--block" onClick={onNext}>
          Got it <Icon name="chevron" size={18} />
        </button>
      </div>
    </>
  )
}

function TeachCard({ card, autoplay }: { card: Card; autoplay: boolean }) {
  switch (card.type) {
    case 'tip':
      return <TipCard tip={card.tip} />
    case 'word': {
      const w = card.word
      const example = EXAMPLES[w.bg]
      const g = card.showGender ? genderOf(w.bg) : undefined
      return (
        <div className="lesson-card">
          {g ? (
            <span className={`badge badge--tone tone-${g}`}>
              <span lang="bg">{PRONOUN[g]}</span> word
            </span>
          ) : (
            <span className="badge">New word</span>
          )}
          <span className="teach-emoji">{w.emoji}</span>
          <div className={`hero-word ${w.bg.length > 8 ? 'is-long' : ''}`} lang="bg">
            {stressed(w.bg)}
          </div>
          <div className="muted">
            {w.latin} · {w.en}
          </div>
          <div className="detail-audio">
            <SpeakButton text={w.bg} size="lg" label="Hear it" autoPlay={autoplay} />
            <SpeakButton text={w.bg} size="lg" slow label="Slow" />
          </div>
          {example && <Example bg={example[0]} en={example[1]} word={w.bg} />}
        </div>
      )
    }
    case 'letter': {
      const l = LETTER_BY_LOWER[card.letter]
      const vowel = isVowel(l.lower)
      return (
        <div className="lesson-card">
          <span className={`badge ${vowel ? 'badge--vowel' : ''}`}>{vowel ? 'Vowel' : l.lower === 'ь' ? 'Sign' : 'Consonant'}</span>
          <div className="lesson-letter" lang="bg">
            {l.upper}
            <span>{l.lower}</span>
          </div>
          <div className="detail-sound">
            <span className="detail-latin">{soundLabel(l.lower)}</span>
            <span className="muted">{l.sound}</span>
          </div>
          <div className="detail-audio">
            <SpeakButton text={l.say} size="lg" autoPlay={autoplay} label="Hear it" />
            <SpeakButton text={l.word} size="lg" label={l.word} />
          </div>
          <div className="lesson-example">
            <span className="example-emoji">{l.emoji}</span>
            <span>
              <b lang="bg">{stressed(l.word)}</b>{' '}
              <span className="muted">
                · {l.wordLatin} · {l.meaning}
              </span>
            </span>
          </div>
          {l.note && (
            <p className="detail-note">
              <Mixed text={l.note} />
            </p>
          )}
        </div>
      )
    }
  }
}

/** An example sentence for a word, like the example word on a letter's card. The word itself is highlighted. */
function Example({ bg, en, word }: { bg: string; en: string; word: string }) {
  const on = canPlay(bg)
  // Highlight the word, also when it starts the sentence with a capital.
  const at = bg.toLowerCase().indexOf(word.toLowerCase())
  return (
    <button className="lesson-example teach-example" disabled={!on} onClick={() => speak(bg)}>
      {on && <Icon name="speaker" size={16} />}
      <span>
        <b lang="bg">
          {at < 0 ? (
            bg
          ) : (
            <>
              {bg.slice(0, at)}
              <mark>{bg.slice(at, at + word.length)}</mark>
              {bg.slice(at + word.length)}
            </>
          )}
        </b>
        <span className="muted"> · {en}</span>
      </span>
    </button>
  )
}

/** A row of a table on a tip card: Bulgarian, with an ending or word highlighted, and its meaning. */
function TipRow({ row }: { row: Row }) {
  const say = row.say ?? row.bg
  const on = canPlay(say)
  const at = row.mark ? row.bg.lastIndexOf(row.mark) : -1
  return (
    <button className={`tip-row ${row.tone ? `tone-${row.tone}` : ''} ${row.bg.length > 13 ? 'tip-row--stack' : ''}`} disabled={!on} onClick={() => speak(say)}>
      <span className="tip-row-bg" lang="bg">
        {at < 0 ? (
          row.bg
        ) : (
          <>
            {row.bg.slice(0, at)}
            <mark>{row.mark}</mark>
            {row.bg.slice(at + row.mark!.length)}
          </>
        )}
      </span>
      <span className="tip-row-en">
        <Mixed text={row.en} />
      </span>
      {on && <Icon name="speaker" size={14} />}
    </button>
  )
}

function TipCard({ tip }: { tip: Tip }) {
  // Whole words need wider tiles than single letters.
  const longest = Math.max(0, ...(tip.tiles ?? []).map((t) => (t.hand ? t.text.length * 0.7 : t.text.length)))
  return (
    <div className="lesson-card">
      {tip.art && <Art name={tip.art} className="art--tip" />}
      <h2>{tip.title}</h2>
      <p className="teach-body">
        <Mixed text={tip.body} />
      </p>
      {tip.tiles && (
        <div className={`teach-tiles ${tip.layout === 'pair' ? 'teach-tiles--pair' : longest > 4 ? 'teach-tiles--words' : ''}`}>
          {tip.tiles.map((t) => {
            const say = t.say ?? t.text
            const on = canPlay(say)
            return (
              <button key={t.text} className={`teach-tile ${t.tone ? `tone-${t.tone}` : ''}`} disabled={!on} onClick={() => speak(say)}>
                <span
                  // Long words shrink to the tile's width (in container units) instead of spilling out.
                  style={t.text.length > 5 ? { fontSize: `min(1.15rem, ${(100 / (t.text.length * (t.hand ? 0.6 : 0.9))).toFixed(1)}cqi)` } : undefined}
                  className={`teach-tile-text ${t.text.length > 3 ? 'is-word' : ''} ${t.hand ? 'hand' : ''} ${t.stdShape ? 'std-shape' : ''}`} lang="bg">
                  {t.text}
                </span>
                <span className="teach-tile-label">
                  {on && <Icon name="speaker" size={14} />} <Mixed text={t.label} />
                </span>
              </button>
            )
          })}
        </div>
      )}
      {tip.rows && (
        <div className="tip-rows">
          {tip.rows.map((r) => (
            <TipRow key={r.bg} row={r} />
          ))}
        </div>
      )}
    </div>
  )
}

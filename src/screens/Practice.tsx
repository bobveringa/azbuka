import { Icon } from '../components/Icon'
import { MODES, type ModeId } from '../lib/quiz'
import { recognitionSupported } from '../lib/speech'

export function Practice({ onStart }: { onStart: (m: ModeId) => void }) {
  const [smart, ...rest] = MODES
  return (
    <div className="screen">
      <header className="page-head">
        <h1>Practice</h1>
        <p className="muted">Short rounds of 12 questions. Mistakes come back at the end.</p>
      </header>
      <button className="mode mode--hero" style={{ ['--h' as string]: smart.hue }} onClick={() => onStart(smart.id)}>
        <span className="mode-icon">
          <Icon name={smart.icon} size={26} />
        </span>
        <span className="mode-body">
          <span className="mode-title">{smart.title}</span>
          <span className="mode-blurb">{smart.blurb}</span>
        </span>
        <span className="mode-go">
          <Icon name="play" size={18} />
        </span>
      </button>
      <div className="modes">
        {rest.filter((m) => m.id !== 'speak' || recognitionSupported).map((m) => {
          return (
            <button key={m.id} className="mode" style={{ ['--h' as string]: m.hue }} onClick={() => onStart(m.id)}>
              <span className="mode-icon">
                <Icon name={m.icon} size={22} />
              </span>
              <span className="mode-title">{m.title}</span>
              <span className="mode-blurb">{m.blurb}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Toggle, SpeakButton } from '../components/ui'
import { updateSettings, useProgress } from '../lib/progress'
import { recordingSupported } from '../lib/recorder'
import { canCheckSpeech, getRate, setRate } from '../lib/speech'

export function Settings() {
  const { settings } = useProgress()
  const [rate, setRateState] = useState(getRate())

  return (
    <div className="settings">
      <h2>Settings</h2>

      <div className="card">
        <h3>Pronunciation audio</h3>
        <label className="range-row">
          <span>Speed</span>
          <input
            type="range"
            min={0.5}
            max={1.2}
            step={0.05}
            value={rate}
            onChange={(e) => {
              const r = Number(e.target.value)
              setRate(r)
              setRateState(r)
            }}
          />
          <span className="mono small">{rate.toFixed(2)}×</span>
        </label>
        <div className="settings-test">
          <SpeakButton text="Здравей! Аз уча българската азбука." label="Test audio" size="sm" />
        </div>
        {!canCheckSpeech() && (
          <p className="muted small">
            Bulgarian speech can’t be checked on this device.
            {recordingSupported && ' In speaking exercises, you record yourself and compare instead.'}
          </p>
        )}
      </div>

      <div className="card">
        <h3>Practice</h3>
        <Toggle label="Play sounds automatically" checked={settings.autoplay} onChange={(v) => updateSettings({ autoplay: v })} />
        <Toggle label="Show Latin spelling" hint="Shown under words when speaking" checked={settings.showLatin} onChange={(v) => updateSettings({ showLatin: v })} />
        <Toggle
          label="Use my phone’s keyboard"
          hint="Instead of the built-in Bulgarian keyboard"
          checked={settings.nativeKeyboard}
          onChange={(v) => updateSettings({ nativeKeyboard: v })}
        />
        <Toggle label="Sound effects" checked={settings.sounds} onChange={(v) => updateSettings({ sounds: v })} />
        <Toggle label="Vibration" checked={settings.haptics} onChange={(v) => updateSettings({ haptics: v })} />
        <label className="range-row">
          <span>Daily goal</span>
          <select className="select select--sm" value={settings.dailyGoal} onChange={(e) => updateSettings({ dailyGoal: Number(e.target.value) })}>
            {[10, 20, 30, 50, 80].map((n) => (
              <option key={n} value={n}>
                {n} answers
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}

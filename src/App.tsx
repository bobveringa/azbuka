import { useCallback, useEffect, useRef, useState } from 'react'
import { exitApp, onBackButton } from './lib/native'
import { nextLesson } from './lib/lesson'
import { onAudioError } from './lib/speech'
import { Icon } from './components/Icon'
import { Sheet } from './components/ui'
import type { ModeId } from './lib/quiz'
import { Alphabet } from './screens/Alphabet'
import { DotSheet } from './screens/DotSheet'
import { Home } from './screens/Home'
import { LetterDetail } from './screens/LetterSheet'
import { Practice } from './screens/Practice'
import { Sections } from './screens/Sections'
import { Session } from './screens/Session'
import { Settings } from './screens/Settings'
import { Stats } from './screens/Stats'

type Tab = 'home' | 'alphabet' | 'practice' | 'progress'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'alphabet', label: 'Alphabet', icon: 'grid' },
  { id: 'practice', label: 'Practice', icon: 'target' },
  { id: 'progress', label: 'Progress', icon: 'chart' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<{ mode: ModeId; n: number } | null>(null)
  const [letter, setLetter] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [dot, setDot] = useState<string | null>(null)
  /** The section shown on Home, when picked from the overview. Otherwise Home shows the one you're in. */
  const [section, setSection] = useState<string | null>(null)
  const [sectionsOpen, setSectionsOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const off = onAudioError((msg) => {
      setToast(msg)
      clearTimeout(t)
      t = setTimeout(() => setToast(null), 5000)
    })
    return () => {
      off()
      clearTimeout(t)
    }
  }, [])
  const toastEl = toast && (
    <div className="toast" role="alert" onClick={() => setToast(null)}>
      <Icon name="speaker" size={18} /> {toast}
    </div>
  )

  const start = useCallback((mode: ModeId) => {
    setLetter(null)
    setDot(null)
    setSession({ mode, n: Date.now() })
  }, [])
  const closeLetter = useCallback(() => setLetter(null), [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])
  const closeDot = useCallback(() => setDot(null), [])

  // Android back button: close whatever is on top, then go to Home, then leave the app.
  const goBack = () => {
    if (settingsOpen) setSettingsOpen(false)
    else if (dot) setDot(null)
    else if (letter) setLetter(null)
    else if (session) setSession(null)
    else if (sectionsOpen) setSectionsOpen(false)
    else if (tab !== 'home') setTab('home')
    else exitApp()
  }
  const goBackRef = useRef(goBack)
  useEffect(() => {
    goBackRef.current = goBack
  })
  useEffect(() => onBackButton(() => goBackRef.current()), [])

  const lessonId = session?.mode.startsWith('lesson:') ? session.mode.slice(7) : null
  const upNext = lessonId ? nextLesson(lessonId) : null

  if (session)
    return (
      <div className="app app--focus">
        <Session
          key={session.n}
          mode={session.mode}
          onExit={() => setSession(null)}
          onAgain={() => start(session.mode)}
          onNext={upNext ? () => start(`lesson:${upNext.id}`) : undefined}
        />
        {toastEl}
      </div>
    )

  return (
    <div className="app">
      <div className="bg-orbs" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="content" key={tab}>
        {tab === 'home' &&
          (sectionsOpen ? (
            <Sections
              viewing={section ?? undefined}
              onPick={(id) => {
                setSection(id)
                setSectionsOpen(false)
              }}
              onBack={() => setSectionsOpen(false)}
            />
          ) : (
            <Home onStart={start} onDot={setDot} onSettings={() => setSettingsOpen(true)} sectionId={section ?? undefined} onSections={() => setSectionsOpen(true)} />
          ))}
        {tab === 'alphabet' && <Alphabet onLetter={setLetter} />}
        {tab === 'practice' && <Practice onStart={start} />}
        {tab === 'progress' && <Stats onLetter={setLetter} onStart={start} />}
      </div>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab ${tab === t.id ? 'is-on' : ''}`}
            onClick={() => {
              setTab(t.id)
              setSectionsOpen(false)
            }}
            aria-current={tab === t.id}
          >
            <Icon name={t.icon} size={22} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <Sheet open={!!letter} onClose={closeLetter}>
        {letter && <LetterDetail lower={letter} onNav={setLetter} onPractice={() => start(`letter:${letter}`)} />}
      </Sheet>
      <Sheet open={!!dot} onClose={closeDot}>
        {dot && <DotSheet id={dot} onStart={() => start(`lesson:${dot}`)} />}
      </Sheet>
      {toastEl}
      <Sheet open={settingsOpen} onClose={closeSettings}>
        <Settings />
      </Sheet>
    </div>
  )
}

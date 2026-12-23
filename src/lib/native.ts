// Everything specific to the phone app (Capacitor). In a browser this is all inert.
import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'
import { SpeechRecognition } from '@capacitor-community/speech-recognition'

export const isNative = Capacitor.isNativePlatform()

export function exitApp() {
  if (isNative) void App.minimizeApp()
}

/** Android's back button or back gesture. */
export function onBackButton(handler: () => void): () => void {
  if (!isNative) return () => {}
  const sub = App.addListener('backButton', handler)
  return () => void sub.then((s) => s.remove())
}

// The plugin reports Android's recognizer errors as English text; translate them
// to the Web Speech error names the UI already knows.
const SPEECH_ERRORS: Record<string, string> = {
  'Missing permission': 'not-allowed',
  'Insufficient permissions': 'not-allowed',
  'Speech recognition service is not available.': 'service-not-allowed',
  'Audio recording error': 'audio-capture',
  'Network error': 'network',
  'Network timeout': 'network',
  'error from server': 'network',
  'No match': 'no-speech',
  'No speech input': 'no-speech',
  // Android's catch-all: usually it just didn't catch the word, sometimes Bulgarian isn't available at all.
  "Didn't understand, please try again.": 'no-match',
}

/** Same contract as `listen` in speech.ts. Web Speech recognition doesn't work inside an Android WebView. */
export function nativeListen(handlers: {
  onResult: (alternatives: string[]) => void
  onError: (error: string) => void
  onEnd: () => void
}) {
  let stopped = false
  const run = async () => {
    try {
      const perm = await SpeechRecognition.requestPermissions()
      if (perm.speechRecognition !== 'granted') return handlers.onError('not-allowed')
      if (stopped) return
      const { matches } = await SpeechRecognition.start({ language: 'bg-BG', maxResults: 5, partialResults: false, popup: false })
      if (matches?.length) handlers.onResult(matches)
      else handlers.onError('no-speech')
    } catch (e) {
      const msg = (e as Error)?.message ?? ''
      // Tapping the mic again to stop makes the recognizer report an error when nothing was said.
      if (stopped && SPEECH_ERRORS[msg] !== 'network') handlers.onError('no-speech')
      else handlers.onError(SPEECH_ERRORS[msg] ?? msg)
    } finally {
      handlers.onEnd()
    }
  }
  void run()
  return {
    stop() {
      stopped = true
      SpeechRecognition.stop().catch(() => {})
    },
  }
}

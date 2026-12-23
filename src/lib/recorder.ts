// Records a few seconds of the learner's voice so they can compare it with the model. Nothing leaves the device.

// Phones only offer the microphone on HTTPS (or inside the app), so this is off over plain HTTP.
export const recordingSupported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && 'MediaRecorder' in window

export interface Recording {
  stop(): void
  /** Resolves with a URL to play, or null if nothing was recorded. Revoke it when done. */
  result: Promise<string | null>
}

/** Rejects when the microphone is blocked or missing. */
export async function record(maxMs: number): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const rec = new MediaRecorder(stream)
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data)
  }
  const result = new Promise<string | null>((resolve) => {
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      resolve(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })) : null)
    }
  })
  const stop = () => {
    clearTimeout(timer)
    if (rec.state !== 'inactive') rec.stop()
  }
  const timer = setTimeout(stop, maxMs)
  rec.start()
  return { stop, result }
}

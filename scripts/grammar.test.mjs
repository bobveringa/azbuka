import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { after, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import audio from '../src/data/audioManifest.json' with { type: 'json' }

// Use the app's TypeScript loader without starting a browser or touching saved progress.
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null }, configurable: true })
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const { SECTIONS } = await vite.ssrLoadModule('/src/data/course.ts')
const { gapped, genderWhy, SENTENCE_BY_BG } = await vite.ssrLoadModule('/src/data/words.ts')
const { buildLesson } = await vite.ssrLoadModule('/src/lib/lesson.ts')
const { GapFeedback } = await vite.ssrLoadModule('/src/components/explain.tsx')

function checkAudio(bg) {
  const clip = audio[bg]
  assert.ok(clip && existsSync(`public/audio/${clip}.mp3`), bg)
}

for (const { lessons } of SECTIONS) {
  for (const [index, lesson] of lessons.entries()) {
    const grammar = lesson.type === 'grammar'
    const review = lesson.type === 'mix' && lesson.drills?.some(([kind]) => kind === 'pick-gap')
    if (!grammar && !review) continue

    test(lesson.id, () => {
      for (const bg of lesson.sentences ?? []) {
        const s = SENTENCE_BY_BG[bg]
        assert.ok(s?.why && s.options?.length, bg)
        assert.equal(gapped(s).split('____').length, 2, bg)
        assert.equal(gapped(s).replace('____', s.gap), bg)
        assert.equal(new Set([s.gap, ...s.options]).size, s.options.length + 1, bg)
        const feedback = renderToStaticMarkup(createElement(GapFeedback, { sentence: s }))
        assert.equal(feedback.replace(/<[^>]+>/g, ''), bg + s.why)
        checkAudio(bg)
      }
      for (const tip of lesson.tips ?? []) {
        for (const row of tip.rows ?? []) {
          if (row.mark) assert.ok(row.bg.includes(row.mark), row.bg)
          checkAudio(row.say ?? row.bg)
        }
        for (const tile of tip.tiles ?? []) checkAudio(tile.say ?? tile.text)
      }
      const previous = lessons.slice(0, index)
      const topics = previous.filter((l) => l.type === 'grammar' && l.sentences?.length)
      for (let run = 0; run < 20; run++) {
        const questions = buildLesson(lesson.id)
        for (const [kind, count] of lesson.drills) {
          if (kind === 'speak-word') continue
          const drills = questions.filter((q) => q.kind === kind)
          assert.equal(drills.length, count, kind)
          for (const q of drills) {
            if (kind === 'pick-gender') assert.ok(genderWhy(q.word.bg))
            if (kind === 'pick-gap') assert.ok(q.options.includes(q.word.gap))
            if (review && q.word) {
              assert.ok(previous.some((l) => l.sentences?.includes(q.word.bg) || l.newWords?.includes(q.word.bg)), q.word.bg)
            }
          }
        }
        if (review) {
          const gaps = questions.filter((q) => q.kind === 'pick-gap').map((q) => q.word.bg)
          assert.equal(new Set(gaps).size, gaps.length)
          for (const topic of topics) assert.ok(gaps.some((bg) => topic.sentences.includes(bg)), topic.id)
        }
      }
    })
  }
}

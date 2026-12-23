# Azbuka · Learn Bulgarian

A mobile-first web app for learning Bulgarian: first the 30 letters of the Cyrillic alphabet, then words and grammar.

**[Open it in your browser](https://bobveringa.github.io/azbuka/)** or
**[download the Android app](https://github.com/bobveringa/azbuka/releases/latest)** (the `.apk` file; Android asks you
to allow installs from your browser the first time).

## Run it

```bash
npm install
npm run dev        # http://localhost:8765 on this computer
npm run test:grammar  # check grammar exercises, audio clips and section reviews
npm run phone      # HTTP on your local network, for testing on your phone
npm run phone:https  # same, over HTTPS (needed for the microphone)
```

`npm run phone` prints a `Network:` address such as `http://192.168.1.20:8765`. Open it on a phone on the same Wi-Fi.
Over plain HTTP, phone browsers block the microphone, so pronunciation practice won't work; everything else does.
For the microphone, use `npm run phone:https`. Its certificate is self-signed, so accept the browser warning once.
On Windows, allow Node.js through the firewall on private networks if the phone can't connect.

On the phone, use **Add to Home Screen** to install it like an app.

`npm run build` writes a static site to `dist/` that can be hosted anywhere (GitHub Pages, Netlify, Cloudflare Pages).

## Android app

The same code also builds into an Android app with [Capacitor](https://capacitorjs.com). Everything is inside the app,
so it needs no server and works in airplane mode. Only the pronunciation check may need internet,
because it uses the phone's own speech recognition.

```bash
npm run android:apk      # build azbuka.apk in the project root
npm run android:install  # install it on a phone connected by USB (with USB debugging on)
npm run android:deploy   # both
```

You need JDK 21 to 24 (found automatically in `~/.jdks`) and the Android SDK.
Installing a newer APK over the old one keeps your progress; uninstalling deletes it.

These are debug builds, signed with your computer's own debug key. The APKs on GitHub are signed with the release key,
and Android won't install one over the other: you have to uninstall first, which deletes your progress.

## Publishing

GitHub Actions does the building:

- **Every push and pull request** is linted, tested and built, including a debug APK you can download from the run.
- **Every push to `main`** also updates the website on GitHub Pages.
- **Every `v*` tag** builds a signed APK and publishes it as a GitHub release.

One-time setup, after creating the repository on GitHub:

1. In **Settings › Pages**, set the source to **GitHub Actions**.
2. Run `npm run android:signing -- --github` (needs the JDK and the [GitHub CLI](https://cli.github.com)). It creates the
   release key in `signing.local/` and saves it as the repository secrets `ANDROID_KEYSTORE_BASE64` and
   `ANDROID_KEYSTORE_PASSWORD`. **Back up `signing.local/` somewhere safe and private.** Without that key, you can't
   release updates that install over the existing app.

To release a new version, with everything committed on `main`:

```bash
npm version patch            # or minor or major; updates package.json, commits and tags
git push --follow-tags
```

The Android version comes from `package.json`. Use plain `1.2.3` versions, with minor and patch below 100.
`npm run android:release` builds the same signed APK on your computer.

## What's inside

- **The path**: sections of dots on the Home screen, each dot a short lesson that builds on the ones before. Each dot explains something, then has you hear it, say it and type it, and gives 1 to 3 stars. You can tap ahead to skip dots you already know. Each section opens with a short overview of what it teaches; the Sections screen shows the plan for all of them.
  1. **Learn to Read** (26 dots): two letters per dot, plus stress and sound changes, capitals, names, handwriting and first sentences.
  2. **First Words** (15 dots): greetings, family, food, animals and a first chat, with grammar: pronouns, съм, той/тя/то, не and ли, and adjectives that match.
  3. **Numbers and Plurals** (12 dots): 0 to 100, plurals, един/една/едно, два/две and the counted form, имам/има, and prices in euro.
  4. Planned: The and This, Doing Things, Out and About, About Me, Everyday Conversations.
- **Word cards**: every new word gets a card like a letter's, with its example sentence (tap to hear it) and, once genders are taught, a той, тя or то badge. Explanation cards can carry a table of forms and a small animated illustration (`src/components/Art.tsx`).
- **Alphabet**: all 30 letters with sound, example word, audio, slow audio and a "say the word" mic check.
- **Practice modes**: Smart review (spaced repetition on your weakest letters), Vowels, Speak, Hear a letter, Hear a word, Recognize, Listen, Spell, Read words, Word meanings (the words from dots you've finished).
- **Question types**: letter → sound, sound → letter, listen → letter or word, hear and type a letter or word, find the vowels, tap the stressed vowel, match pairs (sounds, capitals or handwriting), read a word, spell a word, build a word from its letters or a sentence from its words, fill the gap in a sentence, copy between capitals, small letters and handwriting, say a word or sentence out loud (checked by speech recognition; where that can't check Bulgarian, such as on iPhones and iPads, you record yourself and compare with the model, unscored), what a word or sentence means and how to say it in Bulgarian, match words to their meaning, pick the missing word (съм, си or е; един or една), and whether a noun is той, тя or то.
- **Built-in Bulgarian phonetic keyboard** (or your phone's own keyboard, in Settings). On a computer, QWERTY keys map phonetically (`w`→в, `y`→ъ, `[`→ш, `` ` ``→ч …).
- **Progress**: Leitner-box spaced repetition per letter, XP, daily goal and streak, stored in the browser (localStorage).

## Audio

Azbuka plays bundled MP3s from `public/audio`. `src/data/audioManifest.json` maps each text to its clip.
Settings › Pronunciation audio controls playback speed. Mic-based pronunciation checking uses speech recognition
on supported browsers and Android. Elsewhere, you record yourself and compare; those recordings never leave the device.

## Adding more practice

- **A dot**: add an object to a section's lesson list in `src/data/course.ts`, after its last dot. It needs an `id`, a `title`, a `face` (what's
  on the dot) and something to practise: `letters`, `newWords` (each gets a card and comes back in later mixes), `words`, `sentences` or a `topic` (a word theme). Without `drills` you get a
  standard mix; with `drills` you choose the exercises yourself, such as `['copy-word', 3, 'words', 'hand']` for three words to read
  in handwriting and type, or `['pick-gap', 6, 'sentences']` to pick the missing word of six sentences. Add `tips` for explanation cards, with `rows` for a table
  and `art` for an illustration. Set `type: 'grammar'` to colour the dot as a grammar dot. Never reuse or rename an id, because progress is saved under it.
- **A section**: fill in the `lessons` of a coming-soon section in `SECTIONS`, and keep its `learn` and `grammar` lists in step with what it teaches.
- **Words**: add a row to `src/data/words.ts`, and an example to `EXAMPLES` there for its card. With two vowels or more, also add it to `STRESSED` with a mark on the stressed vowel. A noun that gender drills may use goes in `GENDERS`.
  Sentences go in `RAW_SENTENCES`, with the word to leave out for "fill the gap" and, for "pick the missing word", the wrong choices.
  For grammar sentences, add a short explanation as the sixth field. It appears after both kinds of gap exercise.
  Until a word has a clip, "hear it and type it" becomes "spell it".
- **The standard mix** for dots: `lettersRecipe` and `MIX` in `src/lib/lesson.ts`.
- **Handwriting** uses Marck Script (SIL Open Font License), bundled in `src/assets/fonts`, so it looks the same everywhere.

## Code map

- `src/data/letters.ts`, `src/data/words.ts`: letters, groups, the word list and bare sounds (vowel pairs, syllables)
- `src/data/course.ts`: the dots of the path
- `src/lib/lesson.ts`: turns a dot into exercises
- `src/lib/quiz.ts`: question types and session building
- `src/lib/sounds.ts`: how letters change sound in a word, to explain spellings that follow the ear
- `src/lib/progress.ts`: progress, spaced repetition, settings
- `src/lib/speech.ts`: bundled pronunciation playback and speech recognition
- `src/lib/recorder.ts`: records the learner's voice, to compare with the model
- `src/lib/native.ts`: the phone-app parts (back button, native speech recognition); does nothing in a browser
- `src/components/Questions.tsx`, `Arrange.tsx`, `FindVowels.tsx`, `Speaking.tsx`: the exercise UIs
- `src/screens/*`: Home (with the path), DotSheet, Alphabet, Practice, Progress, Session, Settings

## License

Azbuka's code and course content are licensed under the [GNU AGPL v3.0](LICENSE) (`AGPL-3.0-only`).
Bundled libraries and fonts keep their own licenses, listed in
[third-party-licenses.txt](public/third-party-licenses.txt). The voice clips in `public/audio` are not covered by the AGPL.
They were generated with Microsoft's Bulgarian voice (Borislav) and come with no license for reuse. Recordings by a
Bulgarian speaker are planned to replace many of them.

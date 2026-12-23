// The learning path: sections of dots, each a short lesson that builds on all the dots before it.
// To add a dot, add an object to a section's lesson list below; src/lib/lesson.ts turns it into exercises.
// To fill a coming-soon section, give it lessons in SECTIONS.
// Progress is saved under each dot's `id`, so never reuse or rename one.
import type { Kind, Look } from '../lib/quiz'
import type { Gender, Topic } from './words'

/** An illustration drawn in src/components/Art.tsx. */
export type ArtName =
  | 'book' | 'wave' | 'nod' | 'people' | 'be' | 'family' | 'gender' | 'sunmoon' | 'cheese' | 'cup' | 'paw' | 'sizes'
  | 'question' | 'chat' | 'dice' | 'plural' | 'onten' | 'coin' | 'bag'

export interface Tile {
  /** Cyrillic shown big. Also what gets spoken, unless `say` is set. */
  text: string
  label: string
  say?: string
  /** Show `text` in handwriting. */
  hand?: boolean
  /** Show `text` in the other print style, as in Russian (д like a little house), instead of the Bulgarian shapes. */
  stdShape?: boolean
  /** Colour it as a той, тя or то word. */
  tone?: Gender
}

/** One line of a table on an explanation card, such as a verb form and what it means. Tap to hear it. */
export interface Row {
  bg: string
  en: string
  /** What gets spoken, when not `bg`. */
  say?: string
  /** The part of `bg` to highlight, such as an ending. Its last occurrence is marked. */
  mark?: string
  tone?: Gender
}

/** An explanation shown before the exercises. */
export interface Tip {
  title: string
  body: string
  tiles?: Tile[]
  /** 'pair' puts two tiles side by side, 'grid' (default) wraps. */
  layout?: 'pair' | 'grid'
  /** A small table, for forms that go together. */
  rows?: Row[]
  /** An illustration above the title. */
  art?: ArtName
}

/** Where an exercise gets its letters (new, review), words (words) or sentences (sentences). */
export type Source = 'new' | 'review' | 'words' | 'sentences'

/** [exercise, how many, where the letters or words come from, how they are written] */
export type Drill = [kind: Kind, count: number, from?: Source, look?: Look]

export interface Lesson {
  id: string
  title: string
  /** What's on the dot. One or two letters, or ★ for a star. */
  face: string
  /** Colours the dot: plain, a writing dot (capitals, handwriting), a grammar dot, or a mix of everything so far. */
  type?: 'writing' | 'grammar' | 'mix'
  /** Letters introduced here, each with its own card. */
  letters?: string[]
  /** Words introduced here, each with its own card and an example. They come back in later mixes. */
  newWords?: string[]
  tips?: Tip[]
  /** Letters drilled two at a time, side by side. */
  pairs?: [string, string][]
  /** Words to practise. Dots with new letters add other words you can read by then. */
  words?: string[]
  /** Or draw words from a theme, with a card for each. */
  topic?: Topic
  /** Whole sentences, from SENTENCES in words.ts. */
  sentences?: string[]
  /** Leave out the card per sentence, when the tips already show them. */
  quiet?: boolean
  /** Letters to practise, when not the new ones or everything known. */
  focus?: string[]
  /** Exercises to use instead of the default recipe (see lesson.ts). */
  drills?: Drill[]
  /** One line about the dot, for dots without new letters. */
  about?: string
}

/** A stretch of the path with one goal. A section without lessons shows as coming soon. */
export interface Section {
  id: string
  title: string
  /** One line on what you'll be able to do after it. */
  about: string
  /** What it teaches, shown at the start of the section and in the overview. */
  learn: string[]
  /** The grammar it teaches. */
  grammar?: string[]
  art?: ArtName
  lessons: Lesson[]
}

const hand = (...letters: string[]): Tile[] => letters.map((text) => ({ text, label: text, say: ['и', 'е'].includes(text) ? text : `${text}ъ`, hand: true }))

const LEARN_TO_READ: Lesson[] = [
  {
    id: 'dot-am',
    title: 'А and М',
    face: 'А М',
    letters: ['а', 'м'],
    words: ['мама'],
    tips: [
      {
        title: 'Read as it’s written',
        body: 'Bulgarian is written almost the way it sounds, so once you know the letters you can read nearly anything. А and М look and sound like English. Together they make your first word.',
        tiles: [{ text: 'мама', label: 'mom' }],
      },
    ],
  },
  { id: 'dot-tk', title: 'Т and К', face: 'Т К', letters: ['т', 'к'], words: ['мак', 'там', 'как'] },
  {
    id: 'dot-oe',
    title: 'О and Е',
    face: 'О Е',
    letters: ['о', 'е'],
    words: ['котка', 'око', 'ток', 'татко'],
    tips: [
      {
        title: 'What is a vowel?',
        body: 'A sound you can sing and hold: “aaa”, “ooo”, “eee”. You already know А. Now you get two more. Every Bulgarian syllable has exactly one vowel.',
        tiles: [
          { text: 'а', label: 'aaa' },
          { text: 'о', label: 'ooo' },
          { text: 'е', label: 'eh' },
        ],
      },
      {
        title: 'One vowel is stronger',
        body: 'In a word with more than one vowel, one of them is stressed: a bit longer and louder. In this app a small line shows which one. Everyday Bulgarian leaves the line out.',
        layout: 'pair',
        tiles: [
          { text: 'ко́тка', label: 'KOT-ka', say: 'котка' },
          { text: 'око́', label: 'o-KO', say: 'око' },
        ],
      },
    ],
  },
  {
    id: 'dot-case-1',
    title: 'Big and small',
    face: 'Аа',
    type: 'writing',
    about: 'Swap between capital and small letters.',
    words: ['мама', 'котка', 'мак', 'око', 'там', 'как'],
    tips: [
      {
        title: 'Big and small letters',
        body: 'Every letter comes in two sizes, as in English. Some small letters are just a smaller copy of the capital, like м and о. Others change shape, so learn both: т even looks like an m.',
        tiles: [
          { text: 'А а', label: 'changes', say: 'а' },
          { text: 'Т т', label: 'changes', say: 'тъ' },
          { text: 'К к', label: 'changes', say: 'къ' },
          { text: 'Е е', label: 'changes', say: 'е' },
          { text: 'М м', label: 'same', say: 'мъ' },
          { text: 'О о', label: 'same', say: 'о' },
        ],
      },
    ],
    drills: [
      ['match', 1, 'review', 'caps'],
      ['copy-letter', 2, 'review', 'caps'],
      ['copy-letter', 2, 'review', 'small'],
      ['read-word', 2, 'words', 'caps'],
      ['copy-word', 2, 'words', 'caps'],
      ['copy-word', 1, 'words', 'small'],
      ['speak-word', 1, 'words', 'caps'],
      ['dictate-letter', 2, 'review'],
    ],
  },
  {
    id: 'dot-nv',
    title: 'Н and В',
    face: 'Н В',
    letters: ['н', 'в'],
    words: ['не', 'кон', 'нов'],
    tips: [
      {
        title: 'Don’t be fooled',
        body: 'Some letters look English but sound different. From here on, trust your ears, not your eyes.',
        layout: 'pair',
        tiles: [
          { text: 'н', label: 'not h, but n', say: 'нъ' },
          { text: 'в', label: 'not b, but v', say: 'въ' },
        ],
      },
      {
        title: 'A quiet в',
        body: 'At the end of a word, в loses its buzz and sounds like an f. You write нов but say “nof”.',
        tiles: [{ text: 'нов', label: 'sounds like nof' }],
      },
    ],
  },
  { id: 'dot-sr', title: 'С and Р', face: 'С Р', letters: ['с', 'р'], words: ['море', 'сок', 'нос'] },
  { id: 'dot-mix-1', title: 'Mix: the first ten', face: '★', type: 'mix', about: 'Everything so far, all mixed up.', words: ['море', 'крак', 'коса', 'кон'] },
  {
    id: 'dot-uh',
    title: 'У and Х',
    face: 'У Х',
    letters: ['у', 'х'],
    pairs: [['о', 'у']],
    words: ['ухо', 'муха', 'хора'],
    tips: [
      {
        title: 'Vowel partners: О and У',
        body: 'У is a vowel too. Round your lips and say О, then push them forward until they almost close: that’s У.',
        layout: 'pair',
        tiles: [
          { text: 'о', label: 'open' },
          { text: 'у', label: 'closed' },
        ],
      },
    ],
  },
  {
    id: 'dot-id',
    title: 'И and Д',
    face: 'И Д',
    letters: ['и', 'д'],
    pairs: [['е', 'и']],
    words: ['вода', 'вино', 'ден'],
    tips: [
      {
        title: 'Vowel partners: Е and И',
        body: 'Е is relaxed. Stretch it into a wide smile and you get И.',
        layout: 'pair',
        tiles: [
          { text: 'е', label: 'open' },
          { text: 'и', label: 'closed' },
        ],
      },
    ],
  },
  {
    id: 'dot-signs',
    title: 'Street signs',
    face: 'БГ',
    type: 'writing',
    about: 'Read signs in capitals and write them small.',
    words: ['метро', 'вход', 'кино', 'ресторант', 'море', 'вино'],
    tips: [
      {
        title: 'Letters that go quiet',
        body: 'You saw that в sounds like f at the end of a word. It does that before a quiet sound like х too. And д at the end of a word sounds like т. So вход has two surprises.',
        tiles: [{ text: 'вход', label: 'sounds like fhot' }],
      },
      {
        title: 'Out on the street',
        body: 'Signs are written in capitals. You know enough letters to read these.',
        tiles: [
          { text: 'МЕТРО', label: 'metro', say: 'метро' },
          { text: 'КИНО', label: 'cinema', say: 'кино' },
          { text: 'ВХОД', label: 'entrance', say: 'вход' },
          { text: 'РЕСТОРАНТ', label: 'restaurant', say: 'ресторант' },
        ],
      },
    ],
    drills: [
      ['match', 1, 'review', 'caps'],
      ['read-word', 3, 'words', 'caps'],
      ['copy-word', 3, 'words', 'caps'],
      ['copy-word', 2, 'words', 'small'],
      ['speak-word', 2, 'words', 'caps'],
      ['dictate-letter', 2, 'review'],
    ],
  },
  { id: 'dot-lb', title: 'Л and Б', face: 'Л Б', letters: ['л', 'б'], words: ['бира', 'билет', 'слон'] },
  {
    id: 'dot-pg',
    title: 'П and Г',
    face: 'П Г',
    letters: ['п', 'г'],
    words: ['град', 'супа', 'парк'],
    pairs: [['б', 'п']],
    tips: [
      {
        title: 'Twins that swap',
        body: 'Say “б” and “п”: your mouth does the same, but only б buzzes. г and к are twins too, and so are д and т. At the end of a word, the buzz goes away. You write град but say “grat”.',
        tiles: [
          { text: 'б', label: 'buzzes', say: 'бъ' },
          { text: 'п', label: 'quiet', say: 'пъ' },
          { text: 'град', label: 'sounds like grat' },
        ],
      },
    ],
  },
  {
    id: 'dot-az',
    title: 'Ъ and З',
    face: 'Ъ З',
    letters: ['ъ', 'з'],
    pairs: [['а', 'ъ']],
    words: ['ръка', 'зъб', 'гъба'],
    tips: [
      {
        title: 'Vowel partners: А and Ъ',
        body: 'Ъ is the famous Bulgarian vowel. For А your mouth is wide open. Half close it and you get Ъ: “uh”, as if you are thinking.',
        layout: 'pair',
        tiles: [
          { text: 'а', label: 'open' },
          { text: 'ъ', label: 'closed' },
        ],
      },
    ],
  },
  {
    id: 'dot-stress',
    title: 'Strong and lazy vowels',
    face: 'а́',
    about: 'Hear which vowel is stressed, and what happens to the others.',
    words: ['вода', 'маса', 'луна', 'котка', 'музика', 'кола', 'банан', 'театър', 'ръка', 'домат'],
    tips: [
      {
        title: 'Find the strong vowel',
        body: 'The stress can fall anywhere, and the spelling doesn’t show it. So learn it with the word: listen for the vowel that is longer and louder.',
        rows: [
          { bg: 'му́зика', say: 'музика', en: 'at the start', mark: 'у́' },
          { bg: 'теа́тър', say: 'театър', en: 'in the middle', mark: 'а́' },
          { bg: 'луна́', say: 'луна', en: 'at the end', mark: 'а́' },
        ],
      },
      {
        title: 'Lazy vowels',
        body: 'Vowels without stress get lazy. а drifts towards ъ, and о drifts towards у. The spelling stays the same, so you may hear something like у and still write о.',
        rows: [
          { bg: 'ма́са', say: 'маса', en: 'the last а is close to ъ', mark: 'а' },
          { bg: 'вода́', say: 'вода', en: 'the о leans towards у', mark: 'о' },
        ],
      },
    ],
    drills: [
      ['find-stress', 5, 'words'],
      ['dictate-word', 4, 'words'],
      ['speak-word', 2, 'words'],
    ],
  },
  { id: 'dot-mix-2', title: 'Mix: whole words', face: '★', type: 'mix', about: 'Everything so far, with more whole words.', words: ['театър', 'пазар', 'зима', 'хотел', 'книга'] },
  {
    id: 'dot-yya',
    title: 'Й and Я',
    face: 'Й Я',
    letters: ['й', 'я'],
    pairs: [['а', 'я']],
    words: ['хляб', 'мляко', 'здравей'],
    tips: [
      {
        title: 'Add a y',
        body: 'Й is a quick “y”. After a vowel it makes one smooth sound: ой is “oy”, ей is “ey”. Я has the “y” built in: y + а.',
        tiles: [
          { text: 'ей', label: 'hey' },
          { text: 'ой', label: 'boy' },
          { text: 'я', label: 'ya' },
        ],
      },
    ],
  },
  {
    id: 'dot-names',
    title: 'Names',
    face: 'Ив',
    type: 'writing',
    about: 'Big letter first, then small ones.',
    words: ['Иван', 'Мария', 'Варна', 'Пловдив', 'България'],
    tips: [
      {
        title: 'When to use a capital',
        body: 'Names of people and places start with a capital, and so does a sentence. Days and months don’t, unlike in English.',
        tiles: [
          { text: 'Иван', label: 'a name' },
          { text: 'Варна', label: 'a city' },
          { text: 'България', label: 'Bulgaria' },
        ],
      },
    ],
    drills: [
      ['match', 1, 'review', 'caps'],
      ['read-word', 2, 'words'],
      ['copy-word', 4, 'words', 'name'],
      ['copy-letter', 2, 'review', 'small'],
      ['speak-word', 2, 'words'],
      ['dictate-letter', 2, 'review'],
    ],
  },
  { id: 'dot-zhch', title: 'Ж and Ч', face: 'Ж Ч', letters: ['ж', 'ч'], words: ['жаба', 'чай', 'чадър'] },
  { id: 'dot-shsht', title: 'Ш and Щ', face: 'Ш Щ', letters: ['ш', 'щ'], pairs: [['ш', 'щ']], words: ['къща', 'нощ', 'шапка'] },
  {
    id: 'dot-hand-1',
    title: 'Handwritten letters',
    face: 'тд',
    type: 'writing',
    about: 'How people write these letters by hand.',
    focus: ['т', 'д', 'п', 'и', 'г', 'в'],
    words: ['вода', 'парк', 'три', 'град', 'пет', 'риба'],
    tips: [
      {
        title: 'Written by hand',
        body: 'On a handwritten note or a menu, letters are joined up and slanted. Luckily, they look a lot like the small letters you’ve learned: т like an m, и like a u, п like an n and д like a g.',
        tiles: hand('т', 'и', 'п', 'д', 'г', 'в'),
      },
      {
        title: 'Another style you’ll see',
        body: 'Some signs, packaging and websites print small letters in another style, the one used in Russian. They’re the same letters, just drawn differently. Under each one is the shape you’ve learned.',
        tiles: ['д', 'т', 'п', 'и', 'г', 'в', 'ж', 'л'].map((text) => ({ text, label: text, say: text === 'и' ? text : `${text}ъ`, stdShape: true })),
      },
    ],
    drills: [
      ['match', 1, 'new', 'hand'],
      ['copy-letter', 4, 'new', 'hand'],
      ['read-word', 2, 'words', 'hand'],
      ['copy-word', 3, 'words', 'hand'],
      ['speak-word', 1, 'words', 'hand'],
      ['match', 1, 'review', 'hand'],
    ],
  },
  {
    id: 'dot-tsyu',
    title: 'Ц and Ю',
    face: 'Ц Ю',
    letters: ['ц', 'ю'],
    pairs: [['у', 'ю']],
    words: ['ключ', 'цена', 'цвете'],
    tips: [
      {
        title: 'Another built-in y',
        body: 'Я was y + а. Ю is y + у. With it you know all eight vowels.',
        layout: 'pair',
        tiles: [
          { text: 'у', label: 'u' },
          { text: 'ю', label: 'yu' },
        ],
      },
    ],
  },
  {
    id: 'dot-fsoft',
    title: 'Ф and Ь',
    face: 'Ф Ь',
    letters: ['ф', 'ь'],
    words: ['кафе', 'София', 'шофьор'],
    tips: [
      {
        title: 'The last two letters',
        body: 'Ь has no sound of its own. It only comes before о, and together they say “yo”. At the start of a word or after a vowel, “yo” is written йо instead.',
        layout: 'pair',
        tiles: [
          { text: 'шофьор', label: 'ьо' },
          { text: 'йогурт', label: 'йо' },
        ],
      },
    ],
  },
  {
    id: 'dot-all',
    title: 'All 30 letters',
    face: '30',
    type: 'mix',
    about: 'You’ve met the whole alphabet. Show it!',
    words: ['телефон', 'хляб', 'книга', 'чадър', 'зъб'],
    tips: [
      {
        title: 'Six pairs of twins',
        body: 'Now you know them all. At the end of a word, or right before a quiet consonant, the buzzing twin sounds like the quiet one. It can go the other way too: футбол sounds like “fudbol”. The spelling never changes.',
        rows: [
          { bg: 'хляб', en: 'б sounds like п', mark: 'б' },
          { bg: 'Пло́вдив', say: 'Пловдив', en: 'the last в sounds like ф', mark: 'в' },
          { bg: 'сняг', en: 'г sounds like к', mark: 'г' },
          { bg: 'град', en: 'д sounds like т', mark: 'д' },
          { bg: 'мъж', en: 'ж sounds like ш', mark: 'ж' },
          { bg: 'аз', en: 'з sounds like с', mark: 'з' },
        ],
      },
    ],
    drills: [
      ['match', 2, 'review'],
      ['dictate-letter', 5, 'review'],
      ['find-vowels', 1],
      ['copy-letter', 2, 'review', 'caps'],
      ['speak-word', 2, 'words'],
      ['dictate-word', 3, 'words'],
    ],
  },
  {
    id: 'dot-hand-2',
    title: 'Handwritten words',
    face: 'дом',
    type: 'writing',
    about: 'Read whole words written by hand.',
    words: ['дом', 'море', 'пиле', 'утро', 'зима', 'хотел', 'билет'],
    drills: [
      ['match', 1, 'review', 'hand'],
      ['copy-letter', 2, 'review', 'hand'],
      ['read-word', 3, 'words', 'hand'],
      ['copy-word', 4, 'words', 'hand'],
      ['speak-word', 2, 'words', 'hand'],
    ],
  },
  {
    id: 'dot-menu',
    title: 'A handwritten menu',
    face: 'чай',
    type: 'writing',
    about: 'What would you like to order?',
    words: ['кафе', 'чай', 'супа', 'салата', 'бира', 'вода'],
    tips: [
      {
        title: 'Today’s menu',
        body: 'You walk into a small café. The menu is written by hand.',
        tiles: ['кафе', 'чай', 'вода', 'бира', 'супа', 'салата'].map((text, i) => ({ text, label: ['coffee', 'tea', 'water', 'beer', 'soup', 'salad'][i], hand: true })),
      },
    ],
    drills: [
      ['read-word', 3, 'words', 'hand'],
      ['copy-word', 4, 'words', 'hand'],
      ['speak-word', 3, 'words', 'hand'],
      ['dictate-word', 3, 'words'],
    ],
  },
  {
    id: 'dot-sentences',
    title: 'First sentences',
    face: 'Аз…',
    about: 'Put words together and say something.',
    sentences: ['Аз съм Иван.', 'Обичам кафе.', 'Това е котка.', 'Къде е метрото?'],
    tips: [
      {
        title: 'Your first sentences',
        body: 'You can read every word now, so let’s build sentences. Bulgarian has no separate word for “a”: “a cat” is just котка. And “the” is stuck on the end: метро is metro, метрото is the metro.',
        tiles: [
          { text: 'метро', label: 'metro' },
          { text: 'метрото', label: 'the metro' },
        ],
      },
    ],
    drills: [
      ['arrange', 4, 'words'],
      ['fill-gap', 4, 'words'],
      ['speak-word', 3, 'words'],
    ],
  },
]

// ---------- Section 2: First Words ----------

/** Pick the missing word, put words in order, type the gap, say it. */
const GRAMMAR = (pick = 6, arrange = 3, fill = 2, speak = 2): Drill[] => [
  ['pick-gap', pick, 'sentences'],
  ['arrange', arrange, 'sentences'],
  ['fill-gap', fill, 'sentences'],
  ['speak-word', speak, 'sentences'],
]

const FIRST_WORDS: Lesson[] = [
  {
    id: 'w-hello',
    title: 'Hello and goodbye',
    face: 'чао',
    newWords: ['здравей', 'здравейте', 'чао', 'довиждане'],
    sentences: ['Добро утро!', 'Добър ден!', 'Добър вечер!', 'Лека нощ!'],
    quiet: true,
    tips: [
      {
        art: 'wave',
        title: 'One friend or a whole room',
        body: 'Say здравей to one friend. Add -те and you get здравейте: hello to a group, or to someone you don’t know well, like a shop assistant.',
        layout: 'pair',
        tiles: [
          { text: 'здравей', label: 'to a friend' },
          { text: 'здравейте', label: 'to many, or polite' },
        ],
      },
      {
        art: 'sunmoon',
        title: 'Through the day',
        body: 'Bulgarians greet by the time of day. Добър ден is the everyday hello in shops and offices.',
        rows: [
          { bg: 'Добро утро!', en: 'good morning' },
          { bg: 'Добър ден!', en: 'good day, hello' },
          { bg: 'Добър вечер!', en: 'good evening' },
          { bg: 'Лека нощ!', en: 'good night' },
        ],
      },
    ],
    drills: [
      ['meaning', 3, 'words'],
      ['translate', 2, 'words'],
      ['pick-gap', 3, 'sentences'],
      ['meaning', 2, 'sentences'],
      ['speak-word', 2, 'words'],
      ['dictate-word', 2, 'words'],
    ],
  },
  {
    id: 'w-please',
    title: 'Yes, no, please, thanks',
    face: 'да',
    newWords: ['да', 'не', 'моля', 'благодаря', 'мерси', 'извинете'],
    sentences: ['Да, моля.', 'Не, благодаря.'],
    quiet: true,
    tips: [
      {
        art: 'nod',
        title: 'Watch the head!',
        body: 'Many Bulgarians shake their head for да (yes) and nod for не (no), the opposite of most countries. When in doubt, listen to the word.',
        layout: 'pair',
        tiles: [
          { text: 'да', label: 'yes: a shake' },
          { text: 'не', label: 'no: a nod' },
        ],
      },
      {
        title: 'One word, three jobs',
        body: 'моля is “please”, but it’s also the answer to благодаря (“you’re welcome”) and what you say when you didn’t hear (“pardon?”).',
        rows: [
          { bg: 'Кафе, моля.', en: 'a coffee, please' },
          { bg: 'Благодаря! Моля.', en: 'thank you! you’re welcome', say: 'благодаря' },
          { bg: 'Моля?', en: 'pardon?', say: 'моля' },
        ],
      },
    ],
  },
  {
    id: 'w-pronouns',
    title: 'I, you, he, she',
    face: 'аз',
    newWords: ['аз', 'ти', 'той', 'тя', 'то', 'ние', 'вие', 'те'],
    tips: [
      {
        art: 'people',
        title: 'Who’s who',
        body: 'Use ти with one friend. Use вие with a group or to be polite to one person. You can often leave out a pronoun when the verb makes it clear who you mean.',
        rows: [
          { bg: 'аз', en: 'I' },
          { bg: 'ти', en: 'you (a friend)' },
          { bg: 'той', en: 'he', tone: 'm' },
          { bg: 'тя', en: 'she', tone: 'f' },
          { bg: 'то', en: 'it', tone: 'n' },
          { bg: 'ние', en: 'we' },
          { bg: 'вие', en: 'you (many, or polite)' },
          { bg: 'те', en: 'they' },
        ],
      },
    ],
  },
  {
    id: 'w-be',
    title: 'I am, you are',
    face: 'съм',
    type: 'grammar',
    about: 'The most useful verb: to be.',
    sentences: ['Аз съм Иван.', 'Ти си Мария.', 'Той е тук.', 'Тя е там.', 'Ние сме приятели.', 'Вие сте тук.', 'Те са вкъщи.', 'Иван съм.'],
    quiet: true,
    tips: [
      {
        art: 'be',
        title: 'To be: съм',
        body: 'Match the verb to the person. English “you are” can be ти си or вие сте. For той, тя and то, the verb stays е.',
        rows: [
          { bg: 'аз съм', en: 'I am', mark: 'съм' },
          { bg: 'ти си', en: 'you are', mark: 'си' },
          { bg: 'той е, тя е, то е', en: 'he, she, it is', say: 'Той е тук.', mark: 'е' },
          { bg: 'ние сме', en: 'we are', mark: 'сме' },
          { bg: 'вие сте', en: 'you are (group or polite)', mark: 'сте' },
          { bg: 'те са', en: 'they are', mark: 'са' },
        ],
      },
      {
        title: 'Drop the аз',
        body: 'The verb already says who, so аз is often left out. But съм never starts a sentence: it leans on the word before it.',
        layout: 'pair',
        tiles: [
          { text: 'Аз съм Иван.', label: 'I am Ivan' },
          { text: 'Иван съм.', label: 'I’m Ivan' },
        ],
      },
    ],
    drills: GRAMMAR(8, 3, 2, 2),
  },
  {
    id: 'w-family',
    title: 'Family',
    face: 'мама',
    newWords: ['мама', 'татко', 'майка', 'баща', 'брат', 'сестра', 'баба', 'дядо'],
    tips: [
      {
        art: 'family',
        title: 'Mom or mother?',
        body: 'At home you say мама and татко. майка and баща are “mother” and “father”, for talking about someone’s parents.',
        rows: [
          { bg: 'мама', en: 'mom' },
          { bg: 'майка', en: 'mother' },
          { bg: 'татко', en: 'dad' },
          { bg: 'баща', en: 'father' },
        ],
      },
    ],
  },
  {
    id: 'w-gender',
    title: 'He, she or it',
    face: 'той',
    type: 'grammar',
    about: 'Every noun is a той, тя or то word.',
    newWords: ['стол', 'маса', 'книга'],
    words: ['хляб', 'татко', 'нощ', 'кафе', 'куче', 'момиче'],
    tips: [
      {
        art: 'gender',
        title: 'Clues to a noun’s gender',
        body: 'Learn each noun with its gender. The last letter often helps you choose between masculine (той), feminine (тя) and neuter (то).',
        rows: [
          { bg: 'стол', en: 'ends in a consonant: той', tone: 'm', mark: 'л' },
          { bg: 'маса', en: 'ends in -а or -я: тя', tone: 'f', mark: 'а' },
          { bg: 'кафе', en: 'ends in -о or -е: то', tone: 'n', mark: 'е' },
        ],
      },
      {
        title: 'When the ending misleads you',
        body: 'The family words татко (dad) and дядо (grandpa) are masculine despite the -о. Learn нощ (night) as feminine even though it ends in a consonant.',
        tiles: [
          { text: 'татко', label: 'той', tone: 'm' },
          { text: 'дядо', label: 'той', tone: 'm' },
          { text: 'нощ', label: 'тя', tone: 'f' },
        ],
      },
    ],
    drills: [
      ['meaning', 3, 'words'],
      ['pick-gender', 9, 'words'],
      ['translate', 2, 'words'],
      ['speak-word', 1, 'words'],
    ],
  },
  {
    id: 'w-this',
    title: 'This is…',
    face: 'това',
    type: 'grammar',
    about: 'Point at things, and say what they’re not.',
    sentences: ['Какво е това?', 'Това е книга.', 'Това е куче.', 'Това е котка.', 'Това не е кафе.', 'Това не е котка, а куче.'],
    quiet: true,
    tips: [
      {
        art: 'question',
        title: '“This is” for all three genders',
        body: 'Use Това е for “this is” with all three genders. You can go straight to the noun where English needs “a” or “an”.',
        rows: [
          { bg: 'Какво е това?', en: 'what is this?' },
          { bg: 'Това е стол.', en: 'this is a chair', tone: 'm' },
          { bg: 'Това е книга.', en: 'this is a book', tone: 'f' },
          { bg: 'Това е куче.', en: 'this is a dog', tone: 'n' },
        ],
      },
      {
        title: 'Not: не',
        body: 'Put не before е to say “this isn’t”. To correct a guess, use а to introduce the right answer.',
        rows: [
          { bg: 'Това не е кафе.', en: 'this is not coffee', mark: 'не' },
          { bg: 'Това не е котка, а куче.', en: 'it’s not a cat, it’s a dog', mark: 'а' },
        ],
      },
    ],
    drills: GRAMMAR(6, 3, 2, 2),
  },
  {
    id: 'w-food',
    title: 'Food',
    face: 'хляб',
    newWords: ['хляб', 'сирене', 'кашкавал', 'яйце', 'ябълка', 'домат', 'краставица', 'вода'],
    tips: [
      {
        art: 'cheese',
        title: 'Two cheeses',
        body: 'Bulgaria has two cheeses on every table: white сирене, salty like feta, and yellow кашкавал. Put сирене on tomatoes and cucumbers and you have шопска салата.',
        layout: 'pair',
        tiles: [
          { text: 'сирене', label: 'white cheese' },
          { text: 'кашкавал', label: 'yellow cheese' },
        ],
      },
    ],
  },
  {
    id: 'w-want',
    title: 'I want, I love',
    face: 'искам',
    type: 'grammar',
    about: 'Ask for things politely.',
    newWords: ['искам', 'обичам'],
    sentences: ['Искам вода.', 'Аз искам чай.', 'Ти искаш кафе.', 'Тя иска хляб.', 'Обичам кафе.', 'Не обичам мляко.', 'Искам кафе, моля.'],
    quiet: true,
    tips: [
      {
        art: 'cup',
        title: 'The ending tells you who',
        body: 'Start with иска. Add -м for аз or -ш for ти. For той or тя, keep иска. The same pattern gives обичам, обичаш and обича.',
        rows: [
          { bg: 'искам', en: 'I want', mark: 'м' },
          { bg: 'искаш', en: 'you want', say: 'Ти искаш кафе.', mark: 'ш' },
          { bg: 'иска', en: 'he, she wants', say: 'Тя иска хляб.' },
          { bg: 'обичам', en: 'I love, I like', mark: 'м' },
        ],
      },
      {
        title: 'Be polite',
        body: 'Add моля to soften a request. To say “I don’t like”, put не before обичам. You can leave out аз in both examples.',
        rows: [
          { bg: 'Искам кафе, моля.', en: 'I’d like a coffee, please' },
          { bg: 'Не обичам мляко.', en: 'I don’t like milk', mark: 'Не' },
        ],
      },
    ],
    drills: [['meaning', 2, 'words'], ...GRAMMAR(6, 3, 2, 2)],
  },
  {
    id: 'w-mix-1',
    title: 'Mix: first words',
    face: '★',
    type: 'mix',
    about: 'Words and sentences from this section so far.',
    drills: [
      ['match-words', 1, 'words'],
      ['meaning', 3, 'words'],
      ['translate', 3, 'words'],
      ['pick-gap', 3, 'sentences'],
      ['listen-word', 2, 'words'],
      ['arrange', 2, 'sentences'],
      ['speak-word', 2, 'words'],
    ],
  },
  {
    id: 'w-animals',
    title: 'Animals',
    face: 'мяу',
    newWords: ['куче', 'котка', 'кон', 'крава', 'птица', 'риба', 'мечка', 'вълк'],
    tips: [
      {
        art: 'paw',
        title: 'What does the dog say?',
        body: 'Animals speak Bulgarian too. A Bulgarian dog says бау-бау, and a rooster says кукуригу!',
        tiles: [
          { text: 'бау-бау', label: 'dog' },
          { text: 'мяу', label: 'cat' },
          { text: 'муу', label: 'cow' },
          { text: 'кукуригу', label: 'rooster' },
        ],
      },
    ],
    drills: [
      ['meaning', 2, 'words'],
      ['translate', 2, 'words'],
      ['match-words', 1, 'words'],
      ['pick-gender', 3, 'words'],
      ['listen-word', 1, 'words'],
      ['speak-word', 2, 'words'],
      ['dictate-word', 2, 'words'],
    ],
  },
  {
    id: 'w-adjectives',
    title: 'Big and small',
    face: 'нов',
    type: 'grammar',
    about: 'Describing words follow the noun’s gender.',
    newWords: ['голям', 'малък', 'нов', 'хубав', 'стар'],
    sentences: ['Това е голям град.', 'Това е малка котка.', 'Това е голямо куче.', 'Това е нова кола.', 'Това е хубаво кафе.', 'Това е стар град.'],
    quiet: true,
    tips: [
      {
        art: 'sizes',
        title: 'Words that match',
        body: 'Look at the noun first. With these adjectives, use the short form for той, add -а for тя and add -о for то. Notice how голям changes below.',
        rows: [
          { bg: 'голям град', en: 'a big city', tone: 'm', mark: 'голям' },
          { bg: 'голяма котка', en: 'a big cat', tone: 'f', mark: 'голяма' },
          { bg: 'голямо куче', en: 'a big dog', tone: 'n', mark: 'голямо' },
        ],
      },
      {
        title: 'малък loses a letter',
        body: 'малък drops its ъ before an ending: малък, малка, малко.',
        rows: [
          { bg: 'малък стол', en: 'a small chair', tone: 'm', mark: 'малък' },
          { bg: 'малка маса', en: 'a small table', tone: 'f', mark: 'малка' },
          { bg: 'малко кафе', en: 'a small coffee', tone: 'n', mark: 'малко' },
        ],
      },
    ],
    drills: [['meaning', 2, 'words'], ...GRAMMAR(6, 2, 2, 2)],
  },
  {
    id: 'w-questions',
    title: 'Who, what, where?',
    face: '?',
    type: 'grammar',
    about: 'Ask questions, with and without a question word.',
    newWords: ['кой', 'какво', 'къде', 'как', 'кога'],
    sentences: ['Кой е той?', 'Как си?', 'Къде си?', 'Кога е концертът?', 'Искаш ли кафе?', 'Добре ли си?'],
    quiet: true,
    tips: [
      {
        art: 'question',
        title: 'Question words',
        body: 'Choose a question word for the information you need. Use кой for “who”, как for “how”, къде for “where” and кога for “when”. These questions don’t need ли.',
        rows: [
          { bg: 'Кой е той?', en: 'who is he?', mark: 'Кой' },
          { bg: 'Как си?', en: 'how are you?', mark: 'Как' },
          { bg: 'Къде си?', en: 'where are you?', mark: 'Къде' },
          { bg: 'Кога е концертът?', en: 'when is the concert?', mark: 'Кога' },
        ],
      },
      {
        title: 'Yes or no? Add ли',
        body: 'Put ли after the word you’re asking about. Compare the statement with the question below. With Добре ли си?, ли comes between добре and си.',
        rows: [
          { bg: 'Ти искаш кафе.', en: 'you want coffee', mark: 'искаш' },
          { bg: 'Искаш ли кафе?', en: 'do you want coffee?', mark: 'ли' },
          { bg: 'Добре ли си?', en: 'are you OK?', mark: 'ли' },
        ],
      },
    ],
    drills: [['meaning', 2, 'words'], ['translate', 2, 'words'], ...GRAMMAR(6, 2, 1, 2)],
  },
  {
    id: 'w-chat',
    title: 'A first chat',
    face: 'Как',
    about: 'Meet someone and have a little chat.',
    sentences: ['Как си?', 'Добре съм, благодаря.', 'А ти?', 'Казвам се Мария.', 'Приятно ми е.', 'Аз съм от София.'],
    tips: [
      {
        art: 'chat',
        title: 'Your first conversation',
        body: 'You know enough for a real chat. Tap each line to hear it.',
        rows: [
          { bg: 'Здравей! Как си?', en: 'Hi! How are you?', say: 'Как си?' },
          { bg: 'Добре съм, благодаря.', en: 'I’m fine, thank you.' },
          { bg: 'А ти?', en: 'And you?' },
          { bg: 'Казвам се Мария.', en: 'My name is Maria.' },
          { bg: 'Приятно ми е.', en: 'Nice to meet you.' },
        ],
      },
    ],
    drills: [
      ['meaning', 2, 'sentences'],
      ['pick-gap', 4, 'sentences'],
      ['arrange', 4, 'sentences'],
      ['fill-gap', 2, 'sentences'],
      ['speak-word', 3, 'sentences'],
    ],
  },
  {
    id: 'w-review',
    title: 'Section review',
    face: '★',
    type: 'mix',
    about: 'Everything from First Words. Show what you know!',
    drills: [
      ['match-words', 2, 'words'],
      ['meaning', 3, 'words'],
      ['translate', 3, 'words'],
      ['pick-gender', 3, 'words'],
      ['pick-gap', 5, 'sentences'],
      ['arrange', 2, 'sentences'],
      ['dictate-word', 2, 'words'],
      ['speak-word', 2, 'sentences'],
    ],
  },
]

// ---------- Section 3: Numbers and Plurals ----------

const NUMBERS: Lesson[] = [
  {
    id: 'n-1-5',
    title: 'Zero to five',
    face: '123',
    newWords: ['нула', 'едно', 'две', 'три', 'четири', 'пет'],
    tips: [
      {
        art: 'dice',
        title: 'Let’s count',
        body: 'When you just count, you say едно, две, три. Later you’ll see that “one” and “two” change with the noun.',
        rows: [
          { bg: 'нула', en: '0' },
          { bg: 'едно', en: '1' },
          { bg: 'две', en: '2' },
          { bg: 'три', en: '3' },
          { bg: 'четири', en: '4' },
          { bg: 'пет', en: '5' },
        ],
      },
    ],
  },
  {
    id: 'n-6-10',
    title: 'Six to ten',
    face: '10',
    newWords: ['шест', 'седем', 'осем', 'девет', 'десет'],
    words: ['едно', 'две', 'три', 'четири', 'пет'],
    tips: [
      {
        art: 'dice',
        title: 'Up to ten',
        body: 'Careful with the last two: девет is nine, десет is ten. Only one letter apart!',
        rows: [
          { bg: 'шест', en: '6' },
          { bg: 'седем', en: '7' },
          { bg: 'осем', en: '8' },
          { bg: 'девет', en: '9', mark: 'в' },
          { bg: 'десет', en: '10', mark: 'с' },
        ],
      },
    ],
  },
  {
    id: 'n-one',
    title: 'Един, една, едно',
    face: '1',
    type: 'grammar',
    about: '“One” follows the noun’s gender.',
    sentences: ['Един чай, моля.', 'Една вода, моля.', 'Едно кафе, моля.', 'Имам един брат.', 'Имам една сестра.', 'Искам една ябълка.'],
    quiet: true,
    tips: [
      {
        art: 'cup',
        title: 'One of each',
        body: 'When counting aloud, say едно. Before a noun, use един for той, една for тя and едно for то. Try the same pattern after имам (“I have”).',
        rows: [
          { bg: 'един чай', en: 'one tea', tone: 'm', mark: 'един', say: 'Един чай, моля.' },
          { bg: 'една вода', en: 'one water', tone: 'f', mark: 'една', say: 'Една вода, моля.' },
          { bg: 'едно кафе', en: 'one coffee', tone: 'n', mark: 'едно', say: 'Едно кафе, моля.' },
        ],
      },
    ],
    drills: GRAMMAR(6, 3, 2, 2),
  },
  {
    id: 'n-plural-1',
    title: 'Many: котки',
    face: '+и',
    type: 'grammar',
    about: 'Make plurals in -и and introduce several things with Това са.',
    newWords: ['котки', 'ябълки', 'книги', 'билети', 'домати', 'приятели'],
    sentences: ['Имам две котки.', 'Искам три ябълки.', 'Имам пет книги.', 'Това са билети.', 'Това са домати.', 'Те са приятели.'],
    quiet: true,
    tips: [
      {
        art: 'plural',
        title: 'One cat, two cats',
        body: 'Many feminine nouns swap -а for -и. Many masculine nouns with two or more syllables add -и. Compare the last letters in each pair.',
        rows: [
          { bg: 'котка → котки', en: 'cat → cats', say: 'котки', tone: 'f', mark: 'и' },
          { bg: 'ябълка → ябълки', en: 'apple → apples', say: 'ябълки', tone: 'f', mark: 'и' },
          { bg: 'билет → билети', en: 'ticket → tickets', say: 'билети', tone: 'm', mark: 'и' },
          { bg: 'приятел → приятели', en: 'friend → friends', say: 'приятели', tone: 'm', mark: 'и' },
        ],
      },
      {
        title: 'This is or these are?',
        body: 'Keep Това when you point to several things. Change е to са and put the noun in the plural.',
        rows: [
          { bg: 'Това е котка.', en: 'this is a cat', mark: 'е' },
          { bg: 'Това са билети.', en: 'these are tickets', mark: 'са' },
        ],
      },
    ],
    drills: [['meaning', 2, 'words'], ['translate', 2, 'words'], ...GRAMMAR(6, 2, 2, 2)],
  },
  {
    id: 'n-plural-2',
    title: 'Many: столове, кафета',
    face: 'ове',
    type: 'grammar',
    about: 'Short той words, то words, and a few rebels.',
    newWords: ['столове', 'градове', 'кафета', 'кучета', 'яйца', 'човек', 'дете', 'деца'],
    sentences: ['Две кафета, моля.', 'Имам две кучета.', 'Искам шест яйца.', 'Това са столове.', 'София и Варна са градове.', 'Тук има много деца.'],
    quiet: true,
    tips: [
      {
        art: 'plural',
        title: 'Three more patterns',
        body: 'Many one-syllable masculine nouns add -ове. Some neuter nouns in -е add -та, like кафе and куче. In яйце, change -це to -ца.',
        rows: [
          { bg: 'стол → столове', en: 'chair → chairs', say: 'столове', tone: 'm', mark: 'ове' },
          { bg: 'град → градове', en: 'city → cities', say: 'градове', tone: 'm', mark: 'ове' },
          { bg: 'кафе → кафета', en: 'coffee → coffees', say: 'кафета', tone: 'n', mark: 'та' },
          { bg: 'куче → кучета', en: 'dog → dogs', say: 'кучета', tone: 'n', mark: 'та' },
          { bg: 'яйце → яйца', en: 'egg → eggs', say: 'яйца', tone: 'n', mark: 'а' },
        ],
      },
      {
        title: 'Two plurals to remember',
        body: 'Learn these as pairs. In English, “child” also has an unusual plural.',
        rows: [
          { bg: 'човек → хора', en: 'person → people', say: 'хора' },
          { bg: 'дете → деца', en: 'child → children', say: 'деца' },
        ],
      },
    ],
    drills: [['meaning', 2, 'words'], ['translate', 2, 'words'], ...GRAMMAR(6, 2, 2, 2)],
  },
  {
    id: 'n-two',
    title: 'Два or две',
    face: '2',
    type: 'grammar',
    about: '“Two”, and the special ending after numbers.',
    sentences: ['Два билета, моля.', 'Две бири, моля.', 'Два чая, моля.', 'Две кафета, моля.', 'Искам пет домата.', 'Имам три лимона.', 'Имам два телефона.'],
    quiet: true,
    tips: [
      {
        art: 'cup',
        title: 'Choosing between два and две',
        body: 'Think of the singular noun. For things, use два with masculine nouns and две with feminine or neuter nouns. Feminine and neuter nouns keep their usual plural.',
        rows: [
          { bg: 'два чая', en: 'two teas', tone: 'm', mark: 'два', say: 'Два чая, моля.' },
          { bg: 'две бири', en: 'two beers', tone: 'f', mark: 'две', say: 'Две бири, моля.' },
          { bg: 'две кафета', en: 'two coffees', tone: 'n', mark: 'две', say: 'Две кафета, моля.' },
        ],
      },
      {
        title: 'When to use the count form',
        body: 'After numbers like два and пет, masculine nouns ending in a consonant take -а or -я when they name things or animals. For people, keep the ordinary plural, as in двама приятели (two friends).',
        rows: [
          { bg: 'билети → два билета', en: 'tickets → two tickets', say: 'Два билета, моля.', tone: 'm', mark: 'а' },
          { bg: 'домати → пет домата', en: 'tomatoes → five tomatoes', say: 'Искам пет домата.', tone: 'm', mark: 'а' },
          { bg: 'чай → два чая', en: 'tea → two teas', say: 'Два чая, моля.', tone: 'm', mark: 'я' },
        ],
      },
    ],
    drills: GRAMMAR(7, 2, 2, 2),
  },
  {
    id: 'n-mix',
    title: 'Mix: counting',
    face: '★',
    type: 'mix',
    about: 'Numbers and plurals so far.',
    drills: [
      ['match-words', 1, 'words'],
      ['listen-word', 2, 'words'],
      ['translate', 3, 'words'],
      ['pick-gap', 4, 'sentences'],
      ['arrange', 2, 'sentences'],
      ['dictate-word', 3, 'words'],
      ['speak-word', 2, 'sentences'],
    ],
  },
  {
    id: 'n-11-20',
    title: 'Eleven to twenty',
    face: '20',
    newWords: ['единадесет', 'дванадесет', 'тринадесет', 'петнадесет', 'двадесет'],
    words: ['четиринадесет', 'шестнадесет', 'седемнадесет', 'осемнадесет', 'деветнадесет'],
    tips: [
      {
        art: 'onten',
        title: 'One on ten',
        body: 'Look for -надесет in 11 to 19. Start with еди- for 11 and два- for 12. You’ll also hear shorter forms like единайсет and дванайсет.',
        rows: [
          { bg: 'единадесет', en: '11 = 1 on 10', mark: 'надесет' },
          { bg: 'дванадесет', en: '12 = 2 on 10', mark: 'надесет' },
          { bg: 'петнадесет', en: '15 = 5 on 10', mark: 'надесет' },
          { bg: 'двадесет', en: '20 = two tens', mark: 'десет' },
        ],
      },
    ],
    drills: [
      ['match-words', 1, 'words'],
      ['meaning', 3, 'words'],
      ['translate', 3, 'words'],
      ['listen-word', 3, 'words'],
      ['speak-word', 2, 'words'],
    ],
  },
  {
    id: 'n-tens',
    title: 'Up to a hundred',
    face: '100',
    newWords: ['тридесет', 'четиридесет', 'петдесет', 'сто'],
    words: ['двадесет', 'десет'],
    sentences: ['Двадесет и едно.', 'Тридесет и пет.', 'Сто и десет.'],
    tips: [
      {
        art: 'onten',
        title: 'Tens and “and”',
        body: 'Tens are a number + десет. To say 21, put и (“and”) in between: twenty and one.',
        rows: [
          { bg: 'тридесет', en: '30', mark: 'десет' },
          { bg: 'петдесет', en: '50', mark: 'десет' },
          { bg: 'сто', en: '100' },
          { bg: 'Двадесет и едно.', en: '21 = twenty and one', mark: 'и' },
        ],
      },
    ],
    drills: [
      ['meaning', 2, 'words'],
      ['translate', 2, 'words'],
      ['listen-word', 2, 'words'],
      ['pick-gap', 3, 'sentences'],
      ['arrange', 2, 'sentences'],
      ['speak-word', 2, 'sentences'],
    ],
  },
  {
    id: 'n-have',
    title: 'I have, there is',
    face: 'имам',
    type: 'grammar',
    about: 'Have and don’t have, there is and there isn’t.',
    newWords: ['имам', 'нямам'],
    sentences: ['Имам котка.', 'Аз нямам кола.', 'Имаш ли куче?', 'Тук има аптека.', 'Тук няма метро.', 'Няма проблем.'],
    quiet: true,
    tips: [
      {
        art: 'bag',
        title: 'What do you have?',
        body: 'Use имам for “I have” and нямам for “I don’t have”. To ask a friend, change -м to -ш and add ли.',
        rows: [
          { bg: 'Имам котка.', en: 'I have a cat', mark: 'Имам' },
          { bg: 'Аз нямам кола.', en: 'I don’t have a car', mark: 'нямам' },
          { bg: 'Имаш ли куче?', en: 'do you have a dog?', mark: 'Имаш' },
        ],
      },
      {
        title: 'What’s here?',
        body: 'Use има to say what’s there and няма to say what’s missing. The form stays the same for one thing or many.',
        rows: [
          { bg: 'Тук има аптека.', en: 'there’s a pharmacy here', mark: 'има' },
          { bg: 'Тук има много деца.', en: 'there are many children here', mark: 'има' },
          { bg: 'Тук няма метро.', en: 'there’s no metro here', mark: 'няма' },
          { bg: 'Няма проблем.', en: 'no problem!' },
        ],
      },
    ],
    drills: [['meaning', 2, 'words'], ...GRAMMAR(6, 3, 2, 2)],
  },
  {
    id: 'n-price',
    title: 'How much is it?',
    face: '€',
    about: 'Ask the price and pay in euro.',
    newWords: ['колко', 'евро', 'цент'],
    sentences: ['Колко струва?', 'Струва пет евро.', 'Струва петдесет цента.', 'Колко котки имаш?', 'Сметката, моля.'],
    tips: [
      {
        art: 'coin',
        title: 'Paying in euro',
        body: 'Since 2026, Bulgaria pays in euro. евро never changes: едно евро, пет евро. Say един цент for one cent and петдесет цента for fifty cents.',
        rows: [
          { bg: 'Колко струва?', en: 'how much is it?' },
          { bg: 'Струва пет евро.', en: 'it costs five euros', mark: 'евро' },
          { bg: 'Струва петдесет цента.', en: 'it costs fifty cents', mark: 'а' },
          { bg: 'Сметката, моля.', en: 'the bill, please' },
        ],
      },
    ],
    drills: [
      ['meaning', 2, 'words'],
      ['pick-gap', 4, 'sentences'],
      ['meaning', 2, 'sentences'],
      ['arrange', 3, 'sentences'],
      ['speak-word', 2, 'sentences'],
    ],
  },
  {
    id: 'n-review',
    title: 'Section review',
    face: '★',
    type: 'mix',
    about: 'Numbers, plurals and prices. Show what you know!',
    drills: [
      ['match-words', 2, 'words'],
      ['listen-word', 2, 'words'],
      ['translate', 3, 'words'],
      ['pick-gap', 5, 'sentences'],
      ['arrange', 2, 'sentences'],
      ['dictate-word', 3, 'words'],
      ['speak-word', 2, 'sentences'],
    ],
  },
]

export const SECTIONS: Section[] = [
  {
    id: 'read',
    title: 'Learn to Read',
    about: 'All 30 letters, in print, capitals and handwriting.',
    art: 'book',
    learn: ['All 30 letters and their sounds', 'Which vowel is stressed, and how sounds shift', 'Capitals, small letters and handwriting', 'Read signs, names and a menu'],
    lessons: LEARN_TO_READ,
  },
  {
    id: 'words',
    title: 'First Words',
    about: 'Greet people, talk about family and food, and make your first sentences.',
    art: 'wave',
    learn: ['Hello, goodbye, please and thank you', 'Family, food and animals', 'Ask who, what and where', 'Have a first short chat'],
    grammar: ['I, you, he, she', 'I am, you are: съм', 'Every noun is той, тя or то', 'Not and yes/no questions: не, ли', 'Describing words that match: голям, голяма'],
    lessons: FIRST_WORDS,
  },
  {
    id: 'numbers',
    title: 'Numbers and Plurals',
    about: 'Count to a hundred, talk about more than one, and pay in euro.',
    art: 'dice',
    learn: ['Numbers from 0 to 100', 'Order two coffees', 'Ask how much something costs'],
    grammar: ['One: един, една, едно', 'Plurals: котки, столове, кафета', 'Two: два, две, and два билета', 'Have and there is: имам, има'],
    lessons: NUMBERS,
  },
  {
    id: 'the',
    title: 'The and This',
    about: 'The Bulgarian “the” at the end of words, this and that, and colours.',
    learn: ['Colours', 'Things around the house', 'Point at things: this one, that one'],
    grammar: ['“The” as an ending: котката, кафето, градът', 'This and these: този, тази, това, тези', 'My and your: моят, моята'],
    lessons: [],
  },
  {
    id: 'verbs',
    title: 'Doing Things',
    about: 'Say what you do every day: eat, drink, live, work and speak.',
    learn: ['Your day from morning to night', 'Hobbies and free time', 'Days of the week'],
    grammar: ['The three verb families: чета, говоря, гледам', 'Can and must: мога, трябва', 'Short object words: ме, те, го'],
    lessons: [],
  },
  {
    id: 'out',
    title: 'Out and About',
    about: 'Order at a café, shop at the market, ask the way and catch a bus.',
    learn: ['Café and restaurant', 'Shopping and the market', 'Directions and transport', 'Telling the time'],
    grammar: ['Where: в, на, до, от', 'Polite requests: бихте ли', 'Left, right, straight on'],
    lessons: [],
  },
  {
    id: 'me',
    title: 'About Me',
    about: 'Say where you’re from, what you do, and what you did yesterday.',
    learn: ['Where you’re from and what you do', 'Likes and dislikes', 'Months and seasons'],
    grammar: ['Short forms: ми, ти, му', 'I like: харесва ми', 'Yesterday: the past tense'],
    lessons: [],
  },
  {
    id: 'talk',
    title: 'Everyday Conversations',
    about: 'Short conversations that use everything so far.',
    learn: ['Make plans with a friend', 'At the doctor and the pharmacy', 'On the phone'],
    grammar: ['Tomorrow: the future with ще', 'Putting it all together'],
    lessons: [],
  },
]

/** Every dot on the path, in order, across all sections. */
export const LESSONS: Lesson[] = SECTIONS.flatMap((s) => s.lessons)

/** The section a dot belongs to. */
export const sectionOf = (id: string): Section | undefined => SECTIONS.find((s) => s.lessons.some((l) => l.id === id))

const BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]))
export const lessonById = (id: string): Lesson | undefined => BY_ID[id]

/** Words introduced with a card on the dots before this one. */
export function wordsBefore(id: string): string[] {
  const i = LESSONS.findIndex((l) => l.id === id)
  return [...new Set(LESSONS.slice(0, Math.max(0, i)).flatMap((l) => l.newWords ?? []))]
}

/** Sentences practised on the dots before this one. */
export function sentencesBefore(id: string): string[] {
  const i = LESSONS.findIndex((l) => l.id === id)
  return [...new Set(LESSONS.slice(0, Math.max(0, i)).flatMap((l) => l.sentences ?? []))]
}

/** Every letter taught up to and including a dot. */
export function lettersUpTo(id: string): string[] {
  const i = LESSONS.findIndex((l) => l.id === id)
  return [...new Set(LESSONS.slice(0, i + 1).flatMap((l) => l.letters ?? []))]
}

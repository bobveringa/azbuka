export type GroupId = 'familiar' | 'false-friends' | 'new-shapes' | 'unique'

export interface Letter {
  upper: string
  lower: string
  /** Romanization used in the app (Bulgarian streamlined system, ъ shown as ă) */
  latin: string
  /** Short English approximation */
  sound: string
  /** What the speech engine reads to produce the letter's sound */
  say: string
  /** Bulgarian name of the letter */
  name: string
  word: string
  wordLatin: string
  meaning: string
  emoji: string
  group: GroupId
  note?: string
}

export interface Group {
  id: GroupId
  title: string
  /** A shorter title for tight spots, like the filters on the alphabet screen. */
  short?: string
  subtitle: string
  description: string
  hue: number
}

export const GROUPS: Group[] = [
  {
    id: 'familiar',
    title: 'Old friends',
    subtitle: 'Look and sound like English',
    description: 'These six letters look and sound almost exactly like their English twins. A free win to start with.',
    hue: 160,
  },
  {
    id: 'false-friends',
    title: 'False friends',
    subtitle: 'Look English, sound different',
    description: 'They look familiar, but they trick you. Р is an R, Н is an N and В is a V.',
    hue: 30,
  },
  {
    id: 'new-shapes',
    title: 'New shapes',
    subtitle: 'New letters, familiar sounds',
    description: 'Shapes you have not seen before, but the sounds are ones you already know from English.',
    hue: 255,
  },
  {
    id: 'unique',
    title: 'The special ones',
    short: 'Special',
    subtitle: 'Sounds English writes with two letters',
    description: 'Ж, Ц, Ч, Ш, Щ, Ю and Я pack a whole sound into one letter, and Ъ is the famous Bulgarian vowel.',
    hue: 335,
  },
]

const L = (
  upper: string,
  latin: string,
  sound: string,
  say: string,
  name: string,
  word: string,
  wordLatin: string,
  meaning: string,
  emoji: string,
  group: GroupId,
  note?: string,
): Letter => ({ upper, lower: upper.toLowerCase(), latin, sound, say, name, word, wordLatin, meaning, emoji, group, note })

export const LETTERS: Letter[] = [
  L('А', 'a', 'a as in “father”', 'а', 'а', 'ананас', 'ananas', 'pineapple', '🍍', 'familiar'),
  L('Б', 'b', 'b as in “bed”', 'бъ', 'бъ', 'банан', 'banan', 'banana', '🍌', 'new-shapes', 'Looks a bit like a 6. Don’t mix it up with В.'),
  L('В', 'v', 'v as in “van”', 'въ', 'въ', 'вода', 'voda', 'water', '💧', 'false-friends', 'Looks like a B, but it is a V.'),
  L('Г', 'g', 'g as in “go”', 'гъ', 'гъ', 'гъба', 'găba', 'mushroom', '🍄', 'new-shapes', 'Always a hard g, never like the g in “gem”.'),
  L('Д', 'd', 'd as in “dog”', 'дъ', 'дъ', 'дом', 'dom', 'home', '🏠', 'new-shapes', 'The capital looks like a little house. Small д looks like a g.'),
  L('Е', 'e', 'e as in “bet”', 'е', 'е', 'елха', 'elha', 'fir tree', '🎄', 'familiar'),
  L('Ж', 'zh', 's as in “pleasure”', 'жъ', 'жъ', 'жаба', 'zhaba', 'frog', '🐸', 'unique', 'Think of a bug with legs: a buzzing “zh” sound.'),
  L('З', 'z', 'z as in “zoo”', 'зъ', 'зъ', 'зебра', 'zebra', 'zebra', '🦓', 'new-shapes', 'Looks like a 3.'),
  L('И', 'i', 'ee as in “see”', 'и', 'и', 'игла', 'igla', 'needle', '🪡', 'new-shapes', 'The capital looks like a backwards N. Small и looks like a u.'),
  L('Й', 'y', 'y as in “yes”', 'йъ', 'и кратко', 'йогурт', 'yogurt', 'yogurt', '🥣', 'new-shapes', 'И with a little hat. A short “y” that glides into vowels.'),
  L('К', 'k', 'k as in “kite”', 'къ', 'къ', 'котка', 'kotka', 'cat', '🐱', 'familiar'),
  L('Л', 'l', 'l as in “lamp”', 'лъ', 'лъ', 'лъв', 'lăv', 'lion', '🦁', 'new-shapes', 'The capital looks like a tent. Small л looks like an upside-down v.'),
  L('М', 'm', 'm as in “moon”', 'мъ', 'мъ', 'мечка', 'mechka', 'bear', '🐻', 'familiar'),
  L('Н', 'n', 'n as in “no”', 'нъ', 'нъ', 'нос', 'nos', 'nose', '👃', 'false-friends', 'Looks like an H, but it is an N.'),
  L('О', 'o', 'o as in “more”', 'о', 'о', 'око', 'oko', 'eye', '👁️', 'familiar'),
  L('П', 'p', 'p as in “pen”', 'пъ', 'пъ', 'пиле', 'pile', 'chicken', '🐔', 'new-shapes', 'The capital looks like the π symbol. Small п looks like an n.'),
  L('Р', 'r', 'rolled r, like Spanish “perro”', 'ръ', 'ръ', 'риба', 'riba', 'fish', '🐟', 'false-friends', 'Looks like a P, but it is a rolled R.'),
  L('С', 's', 's as in “sun”', 'съ', 'съ', 'слон', 'slon', 'elephant', '🐘', 'false-friends', 'Looks like a C, but it is always an S.'),
  L('Т', 't', 't as in “top”', 'тъ', 'тъ', 'торта', 'torta', 'cake', '🎂', 'familiar', 'Small т looks like an m.'),
  L('У', 'u', 'oo as in “book”', 'у', 'у', 'ухо', 'uho', 'ear', '👂', 'false-friends', 'Looks like a Y, but it is an “oo” sound.'),
  L('Ф', 'f', 'f as in “fun”', 'фъ', 'фъ', 'фея', 'feya', 'fairy', '🧚', 'new-shapes', 'A circle with a line through it: f.'),
  L('Х', 'h', 'ch as in Scottish “loch”, softer', 'хъ', 'хъ', 'хляб', 'hlyab', 'bread', '🍞', 'false-friends', 'Looks like an X, but it is a breathy H.'),
  L('Ц', 'ts', 'ts as in “cats”', 'цъ', 'цъ', 'цвете', 'tsvete', 'flower', '🌸', 'unique', 'A П-like box with a little tail.'),
  L('Ч', 'ch', 'ch as in “chair”', 'чъ', 'чъ', 'чадър', 'chadăr', 'umbrella', '☂️', 'unique', 'Looks like an upside-down h, or the number 4.'),
  L('Ш', 'sh', 'sh as in “shoe”', 'шъ', 'шъ', 'шапка', 'shapka', 'hat', '🧢', 'unique', 'Looks like a W with a flat bottom.'),
  L('Щ', 'sht', 'sht as in “ashtray”', 'щъ', 'щъ', 'щит', 'shtit', 'shield', '🛡️', 'unique', 'Ш with a tail. In Bulgarian it is “sht”, not “shch” like in Russian.'),
  L('Ъ', 'ă', 'u as in “but”, or a in “sofa”', 'ъ', 'ер голям', 'ъгъл', 'ăgăl', 'corner', '📐', 'unique', 'A real vowel in Bulgarian, and a very common one.'),
  L('Ь', 'y', 'softens the sound before О', 'ьо', 'ер малък', 'шофьор', 'shofyor', 'driver', '🚗', 'unique', 'Never on its own. It only appears before О, making “yo”.'),
  L('Ю', 'yu', 'you as in “youth”', 'ю', 'ю', 'юмрук', 'yumruk', 'fist', '✊', 'unique', 'Like an I glued to an O.'),
  L('Я', 'ya', 'ya as in “yard”', 'я', 'я', 'ябълка', 'yabălka', 'apple', '🍎', 'unique', 'Looks like a backwards R.'),
]

export const LETTER_BY_LOWER: Record<string, Letter> = Object.fromEntries(LETTERS.map((l) => [l.lower, l]))

/** The eight vowel letters: six plain vowels, then the two that start with a “y” sound. */
export const VOWELS = ['а', 'ъ', 'о', 'у', 'е', 'и', 'я', 'ю']
export const isVowel = (lower: string) => VOWELS.includes(lower)
/** Every consonant that makes a sound of its own (so not ь). */
export const CONSONANTS = LETTERS.map((l) => l.lower).filter((l) => !isVowel(l) && l !== 'ь')

/** Open and closed partners. Unstressed, the open one drifts towards the closed one. */
export const VOWEL_PAIRS: [string, string][] = [
  ['а', 'ъ'],
  ['о', 'у'],
  ['е', 'и'],
]

export const vowelPartner = (lower: string): string | null => {
  const p = VOWEL_PAIRS.find((x) => x.includes(lower))
  return p ? (p[0] === lower ? p[1] : p[0]) : null
}

export const lettersInGroup = (g: GroupId) => LETTERS.filter((l) => l.group === g)

/** Letters that learners often confuse with each other */
export const CONFUSABLE: Record<string, string[]> = {
  б: ['в', 'ь', 'ъ'],
  в: ['б', 'р', 'з'],
  г: ['п', 'т', 'л'],
  д: ['л', 'ц', 'а'],
  ж: ['х', 'к', 'з'],
  з: ['в', 'е', 'с'],
  и: ['й', 'н', 'п'],
  й: ['и', 'ю', 'я'],
  л: ['п', 'д', 'г'],
  н: ['и', 'п', 'х'],
  п: ['л', 'н', 'г'],
  р: ['я', 'в', 'ф'],
  с: ['ц', 'з', 'ш'],
  у: ['ч', 'ю', 'ъ'],
  х: ['ж', 'к', 'ц'],
  ц: ['щ', 'ч', 'с'],
  ч: ['ц', 'щ', 'у'],
  ш: ['щ', 'ж', 'ч'],
  щ: ['ш', 'ц', 'ч'],
  ъ: ['ь', 'а', 'б'],
  ь: ['ъ', 'б', 'й'],
  ю: ['у', 'я', 'й'],
  я: ['р', 'а', 'ю'],
}

const TRANSLIT: Record<string, string> = Object.fromEntries(LETTERS.map((l) => [l.lower, l.latin]))

/** Latin spelling. A capital stays a capital: България is Bălgariya. */
export function transliterate(word: string): string {
  return [...word]
    .map((c) => {
      const latin = TRANSLIT[c.toLowerCase()]
      if (!latin) return c
      return c === c.toLowerCase() ? latin : latin.charAt(0).toUpperCase() + latin.slice(1)
    })
    .join('')
}

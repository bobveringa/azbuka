import { isVowel, transliterate } from './letters'

/** Themes a word lesson can be built from. */
export type Topic = 'people' | 'numbers' | 'food' | 'animals' | 'town'

export interface Word {
  bg: string
  en: string
  emoji: string
  latin: string
  topic?: Topic
  /** A bare sound such as a syllable, not a real word. `en` is then a hint, or empty. */
  isSound?: boolean
}

// [Bulgarian, English, emoji, topic]. A new word joins the first lesson that has taught all its letters.
const RAW: [string, string, string, Topic?][] = [
  ['мама', 'mom', '👩', 'people'],
  ['татко', 'dad', '👨', 'people'],
  ['дом', 'home', '🏠'],
  ['кола', 'car', '🚗', 'town'],
  ['вода', 'water', '💧', 'food'],
  ['нос', 'nose', '👃'],
  ['око', 'eye', '👁️'],
  ['ухо', 'ear', '👂'],
  ['котка', 'cat', '🐱', 'animals'],
  ['куче', 'dog', '🐶', 'animals'],
  ['риба', 'fish', '🐟', 'animals'],
  ['слон', 'elephant', '🐘', 'animals'],
  ['мечка', 'bear', '🐻', 'animals'],
  ['лъв', 'lion', '🦁', 'animals'],
  ['жаба', 'frog', '🐸', 'animals'],
  ['зебра', 'zebra', '🦓', 'animals'],
  ['жираф', 'giraffe', '🦒', 'animals'],
  ['тигър', 'tiger', '🐯', 'animals'],
  ['вълк', 'wolf', '🐺', 'animals'],
  ['кон', 'horse', '🐴', 'animals'],
  ['мишка', 'mouse', '🐭', 'animals'],
  ['птица', 'bird', '🐦', 'animals'],
  ['банан', 'banana', '🍌', 'food'],
  ['ябълка', 'apple', '🍎', 'food'],
  ['ягода', 'strawberry', '🍓', 'food'],
  ['лимон', 'lemon', '🍋', 'food'],
  ['домат', 'tomato', '🍅', 'food'],
  ['картоф', 'potato', '🥔', 'food'],
  ['хляб', 'bread', '🍞', 'food'],
  ['сирене', 'white cheese', '🧀', 'food'],
  ['мляко', 'milk', '🥛', 'food'],
  ['яйце', 'egg', '🥚', 'food'],
  ['чай', 'tea', '🍵', 'food'],
  ['кафе', 'coffee', '☕', 'food'],
  ['сок', 'juice', '🧃', 'food'],
  ['вино', 'wine', '🍷', 'food'],
  ['торта', 'cake', '🎂', 'food'],
  ['пица', 'pizza', '🍕', 'food'],
  ['баница', 'banitsa', '🥧', 'food'],
  ['цвете', 'flower', '🌸'],
  ['дърво', 'tree', '🌳'],
  ['слънце', 'sun', '☀️'],
  ['луна', 'moon', '🌙'],
  ['звезда', 'star', '⭐'],
  ['море', 'sea', '🌊', 'town'],
  ['сняг', 'snow', '❄️'],
  ['огън', 'fire', '🔥'],
  ['град', 'city', '🏙️', 'town'],
  ['къща', 'house', '🏡', 'town'],
  ['мост', 'bridge', '🌉', 'town'],
  ['парк', 'park', '🏞️', 'town'],
  ['хотел', 'hotel', '🏨', 'town'],
  ['такси', 'taxi', '🚕', 'town'],
  ['метро', 'metro', '🚇', 'town'],
  ['стол', 'chair', '🪑'],
  ['маса', 'table', '🍽️'],
  ['книга', 'book', '📖'],
  ['ключ', 'key', '🔑'],
  ['телефон', 'phone', '📱'],
  ['музика', 'music', '🎵'],
  ['футбол', 'football', '⚽'],
  ['чадър', 'umbrella', '☂️'],
  ['шапка', 'hat', '🧢'],
  ['щит', 'shield', '🛡️'],
  ['юмрук', 'fist', '✊'],
  ['гъба', 'mushroom', '🍄'],
  ['фея', 'fairy', '🧚'],
  ['пиле', 'chicken', '🐔', 'animals'],
  ['шофьор', 'driver', '🧑‍✈️'],
  ['сърце', 'heart', '❤️'],
  ['ден', 'day', '🌤️'],
  ['нощ', 'night', '🌃'],
  ['утро', 'morning', '🌅'],
  ['юни', 'June', '📅'],
  ['да', 'yes', '👍', 'people'],
  ['не', 'no', '👎', 'people'],
  ['чао', 'bye', '👋', 'people'],
  ['здравей', 'hello', '😊', 'people'],
  ['благодаря', 'thank you', '🙏', 'people'],
  ['обичам', 'I love', '💕', 'people'],
  ['щастие', 'happiness', '😄'],
  ['София', 'Sofia', '🏛️', 'town'],
  ['България', 'Bulgaria', '🇧🇬', 'town'],
  ['моля', 'please', '🤲', 'people'],
  ['аз', 'I', '🙋', 'people'],
  ['ти', 'you (one friend)', '🫵', 'people'],
  ['той', 'he', '👦', 'people'],
  ['тя', 'she', '👧', 'people'],
  ['ние', 'we', '👥', 'people'],
  ['жена', 'woman', '👩‍🦰', 'people'],
  ['мъж', 'man', '🧔', 'people'],
  ['момче', 'boy', '👦', 'people'],
  ['момиче', 'girl', '👧', 'people'],
  ['баба', 'grandma', '👵', 'people'],
  ['добре', 'good, OK', '👌', 'people'],
  ['приятел', 'friend', '🤝', 'people'],
  ['едно', 'one', '1️⃣', 'numbers'],
  ['две', 'two', '2️⃣', 'numbers'],
  ['три', 'three', '3️⃣', 'numbers'],
  ['четири', 'four', '4️⃣', 'numbers'],
  ['пет', 'five', '5️⃣', 'numbers'],
  ['шест', 'six', '6️⃣', 'numbers'],
  ['седем', 'seven', '7️⃣', 'numbers'],
  ['осем', 'eight', '8️⃣', 'numbers'],
  ['девет', 'nine', '9️⃣', 'numbers'],
  ['десет', 'ten', '🔟', 'numbers'],
  ['супа', 'soup', '🍲', 'food'],
  ['салата', 'salad', '🥗', 'food'],
  ['месо', 'meat', '🥩', 'food'],
  ['бира', 'beer', '🍺', 'food'],
  ['ракия', 'rakia', '🥃', 'food'],
  ['мусака', 'moussaka', '🥘', 'food'],
  ['боб', 'beans', '🫘', 'food'],
  ['мед', 'honey', '🍯', 'food'],
  ['ориз', 'rice', '🍚', 'food'],
  ['сладолед', 'ice cream', '🍨', 'food'],
  ['кокос', 'coconut', '🥥', 'food'],
  ['кит', 'whale', '🐳', 'animals'],
  ['рак', 'crab', '🦀', 'animals'],
  ['муха', 'fly', '🪰', 'animals'],
  ['крава', 'cow', '🐄', 'animals'],
  ['овца', 'sheep', '🐑', 'animals'],
  ['пчела', 'bee', '🐝', 'animals'],
  ['мравка', 'ant', '🐜', 'animals'],
  ['заек', 'rabbit', '🐰', 'animals'],
  ['плаж', 'beach', '🏖️', 'town'],
  ['пазар', 'market', '🛒', 'town'],
  ['музей', 'museum', '🖼️', 'town'],
  ['театър', 'theatre', '🎭', 'town'],
  ['кино', 'cinema', '🎬', 'town'],
  ['ресторант', 'restaurant', '🍴', 'town'],
  ['влак', 'train', '🚆', 'town'],
  ['билет', 'ticket', '🎫', 'town'],
  ['аптека', 'pharmacy', '💊', 'town'],
  ['улица', 'street', '🛣️', 'town'],
  ['вход', 'entrance', '🚪', 'town'],
  ['изход', 'exit', '🏃', 'town'],
  ['там', 'there', '👉'],
  ['тук', 'here', '📍'],
  ['как', 'how', '❓'],
  ['кой', 'who', '🤔'],
  ['мак', 'poppy', '🌺'],
  ['ток', 'electricity', '🔌'],
  ['атом', 'atom', '⚛️'],
  ['майка', 'mother', '🤱'],
  ['ръка', 'hand', '✋'],
  ['крак', 'leg', '🦵'],
  ['коса', 'hair', '💇'],
  ['уста', 'mouth', '👄'],
  ['сън', 'dream', '💤'],
  ['нов', 'new', '🆕'],
  ['вятър', 'wind', '💨'],
  ['хора', 'people', '👨‍👩‍👧‍👦'],
  ['хоро', 'folk dance', '💃'],
  ['лампа', 'lamp', '💡'],
  ['лято', 'summer', '☀️'],
  ['зима', 'winter', '☃️'],
  ['зъб', 'tooth', '🦷'],
  ['филм', 'film', '🎞️'],
  ['чаша', 'cup', '🥤'],
  ['цена', 'price', '💰'],
  ['месец', 'month', '🗓️'],
  ['синьо', 'blue', '🔵'],
  ['актьор', 'actor', '🎭'],
  ['йогурт', 'yogurt', '🥣', 'food'],
  ['ананас', 'pineapple', '🍍', 'food'],
  ['елха', 'fir tree', '🎄'],
  ['игла', 'needle', '🪡'],
  ['ъгъл', 'corner', '📐'],
  ['йога', 'yoga', '🧘'],
  ['район', 'district', '🗺️'],
  ['Иван', 'Ivan, a name', '👨'],
  ['Мария', 'Maria, a name', '👩'],
  ['Варна', 'Varna, a city by the sea', '🏖️'],
  ['Пловдив', 'Plovdiv, a city', '🏛️'],
  // First Words
  ['здравейте', 'hello (to many, or polite)', '🙌', 'people'],
  ['довиждане', 'goodbye', '🤚', 'people'],
  ['мерси', 'thanks (casual)', '😊', 'people'],
  ['извинете', 'excuse me', '🙇', 'people'],
  ['то', 'it', '📦', 'people'],
  ['вие', 'you (many, or polite)', '🧑‍🤝‍🧑', 'people'],
  ['те', 'they', '👪', 'people'],
  ['баща', 'father', '👨‍👧', 'people'],
  ['брат', 'brother', '🧒', 'people'],
  ['сестра', 'sister', '👱‍♀️', 'people'],
  ['дядо', 'grandpa', '👴', 'people'],
  ['кашкавал', 'yellow cheese', '🧀', 'food'],
  ['краставица', 'cucumber', '🥒', 'food'],
  ['голям', 'big', '🐘'],
  ['малък', 'small', '🐭'],
  ['хубав', 'nice, beautiful', '✨'],
  ['стар', 'old', '🏚️'],
  ['какво', 'what', '🤷'],
  ['къде', 'where', '🗺️'],
  ['кога', 'when', '⏰'],
  ['искам', 'I want', '🙋‍♂️'],
  ['имам', 'I have', '🎒'],
  ['нямам', 'I don’t have', '🚫'],
  // Numbers and Plurals
  ['нула', 'zero', '0️⃣', 'numbers'],
  ['единадесет', 'eleven', '1️⃣1️⃣', 'numbers'],
  ['дванадесет', 'twelve', '1️⃣2️⃣', 'numbers'],
  ['тринадесет', 'thirteen', '1️⃣3️⃣', 'numbers'],
  ['четиринадесет', 'fourteen', '1️⃣4️⃣', 'numbers'],
  ['петнадесет', 'fifteen', '1️⃣5️⃣', 'numbers'],
  ['шестнадесет', 'sixteen', '1️⃣6️⃣', 'numbers'],
  ['седемнадесет', 'seventeen', '1️⃣7️⃣', 'numbers'],
  ['осемнадесет', 'eighteen', '1️⃣8️⃣', 'numbers'],
  ['деветнадесет', 'nineteen', '1️⃣9️⃣', 'numbers'],
  ['двадесет', 'twenty', '2️⃣0️⃣', 'numbers'],
  ['тридесет', 'thirty', '3️⃣0️⃣', 'numbers'],
  ['четиридесет', 'forty', '4️⃣0️⃣', 'numbers'],
  ['петдесет', 'fifty', '5️⃣0️⃣', 'numbers'],
  ['сто', 'a hundred', '💯', 'numbers'],
  ['евро', 'euro', '💶', 'town'],
  ['цент', 'cent', '🪙', 'town'],
  ['колко', 'how much, how many', '🔢'],
  ['човек', 'person', '🧍'],
  ['дете', 'child', '🧒'],
  // Plurals
  ['котки', 'cats', '🐱🐱', 'animals'],
  ['кучета', 'dogs', '🐶🐶', 'animals'],
  ['ябълки', 'apples', '🍎🍎', 'food'],
  ['домати', 'tomatoes', '🍅🍅', 'food'],
  ['яйца', 'eggs', '🥚🥚', 'food'],
  ['кафета', 'coffees', '☕☕', 'food'],
  ['книги', 'books', '📚'],
  ['маси', 'tables', '🍽️🍽️'],
  ['столове', 'chairs', '🪑🪑'],
  ['телефони', 'phones', '📱📱'],
  ['билети', 'tickets', '🎟️🎟️', 'town'],
  ['градове', 'cities', '🏙️🏙️', 'town'],
  ['приятели', 'friends', '🧑‍🤝‍🧑', 'people'],
  ['деца', 'children', '👧👦', 'people'],
]

export const WORDS: Word[] = RAW.map(([bg, en, emoji, topic]) => ({ bg, en, emoji, latin: transliterate(bg), topic }))

// Where the stress falls, for every word above with two vowels or more. Bulgarian spelling doesn't show it.
// Checked against Wiktionary. The mark goes right after the stressed vowel.
const STRESS_MARK = '\u0301'
const STRESSED: Record<string, string> = Object.fromEntries(
  `
ма́ма та́тко кола́ вода́ око́ ухо́ ко́тка ку́че ри́ба ме́чка жа́ба зе́бра жира́ф ти́гър ми́шка пти́ца бана́н я́бълка я́года лимо́н
дома́т карто́ф си́рене мля́ко яйце́ кафе́ ви́но то́рта пи́ца ба́ница цве́те дърво́ слъ́нце луна́ звезда́ море́ о́гън къ́ща хоте́л такси́
метро́ ма́са кни́га телефо́н му́зика фу́тбол чадъ́р ша́пка юмру́к гъ́ба фе́я пи́ле шофьо́р сърце́ у́тро ю́ни ча́о здраве́й благодаря́
оби́чам ща́стие Со́фия Бълга́рия мо́ля ни́е жена́ момче́ моми́че ба́ба добре́ прия́тел едно́ че́тири се́дем о́сем де́вет де́сет
су́па сала́та месо́ би́ра раки́я мусака́ ори́з сладоле́д коко́с муха́ кра́ва овца́ пчела́ мра́вка за́ек паза́р музе́й теа́тър ки́но
рестора́нт биле́т апте́ка у́лица и́зход а́том ма́йка ръка́ коса́ уста́ вя́тър хо́ра хоро́ ла́мпа ля́то зи́ма ча́ша цена́ ме́сец
си́ньо актьо́р йо́гурт анана́с елха́ игла́ ъ́гъл йо́га райо́н Ива́н Мари́я Ва́рна Пло́вдив
здраве́йте дови́ждане мерси́ извине́те ви́е баща́ сестра́ дя́до кашкава́л кра́ставица голя́м ма́лък ху́бав какво́ къде́ кога́
и́скам и́мам ня́мам ну́ла едина́десет двана́десет трина́десет четирина́десет петна́десет шестна́десет седемна́десет осемна́десет
деветна́десет два́десет три́десет четири́десет петдесе́т е́вро ко́лко чове́к дете́
ко́тки ку́чета я́бълки дома́ти яйца́ кафе́та кни́ги ма́си сто́лове телефо́ни биле́ти градове́ прия́тели деца́
`
    .trim()
    .split(/\s+/)
    .map((w) => [w.replace(STRESS_MARK, ''), w]),
)

/** The word with a mark on its stressed vowel: вода is вода́. Words with one vowel, and anything not in the list, stay as they are. */
export const stressed = (bg: string): string => STRESSED[bg] ?? bg

/** Position of the stressed vowel, or -1 when it isn't known. */
export function stressAt(bg: string): number {
  if (STRESSED[bg]) return STRESSED[bg].indexOf(STRESS_MARK) - 1
  const vowels = [...bg.toLowerCase()].flatMap((c, i) => (isVowel(c) ? [i] : []))
  return vowels.length === 1 ? vowels[0] : -1
}

// [Bulgarian, English, emoji, missing word, wrong choices, explanation of the answer].
// A sentence without wrong choices is never used to pick a word. Lessons refer to a sentence by its Bulgarian text.
const RAW_SENTENCES: [string, string, string, string, string[]?, string?][] = [
  ['Аз съм Иван.', 'I am Ivan.', '🙋', 'съм', ['си', 'е'], 'Pair аз with съм for “I am”.'],
  ['Обичам кафе.', 'I love coffee.', '☕', 'Обичам', ['Обичаш', 'Обича'], 'The -м in обичам tells you the speaker means “I”.'],
  ['Това е котка.', 'This is a cat.', '🐱', 'е', ['са', 'си'], 'Use е for one cat. For several cats you’d say Това са котки.'],
  ['Къде е метрото?', 'Where is the metro?', '🚇', 'метрото', ['метро'], 'The ending -то turns метро into метрото (“the metro”).'],
  // Greetings
  ['Добро утро!', 'Good morning!', '🌅', 'утро', ['ден', 'вечер']],
  ['Добър ден!', 'Good day! (hello)', '☀️', 'ден', ['утро', 'нощ']],
  ['Добър вечер!', 'Good evening!', '🌆', 'вечер', ['утро', 'нощ']],
  ['Лека нощ!', 'Good night!', '🌙', 'нощ', ['ден', 'вечер']],
  ['Не, благодаря.', 'No, thank you.', '🙅', 'благодаря', ['моля', 'здравей']],
  ['Да, моля.', 'Yes, please.', '👍', 'моля', ['благодаря', 'чао']],
  // To be
  ['Ти си Мария.', 'You are Maria.', '👩', 'си', ['съм', 'е'], 'For one person you know well, pair ти with си.'],
  ['Той е тук.', 'He is here.', '📍', 'е', ['си', 'са'], 'Use е with той, тя or то. Here той е means “he is”.'],
  ['Тя е там.', 'She is there.', '👉', 'е', ['съм', 'сме'], 'Тя takes е, just like той and то.'],
  ['Ние сме приятели.', 'We are friends.', '🧑‍🤝‍🧑', 'сме', ['сте', 'са'], 'Ние means “we”, so use сме. Save сте for вие.'],
  ['Вие сте тук.', 'You are here.', '🗺️', 'сте', ['сме', 'си'], 'Pair вие with сте for a group or to address one person politely.'],
  ['Те са вкъщи.', 'They are at home.', '🏠', 'са', ['сте', 'е'], 'Те means “they”. Use са for “they are”.'],
  ['Иван съм.', 'I’m Ivan.', '🙋‍♂️', 'съм', ['си', 'е'], 'Съм already tells you “I”. With аз left out, the name comes first.'],
  // This is
  ['Какво е това?', 'What is this?', '🤔', 'Какво', ['Кой', 'Къде'], 'Какво asks what something is. Кой asks who someone is.'],
  ['Това е книга.', 'This is a book.', '📖', 'Това', ['Ти', 'Те'], 'Use Това е for “this is” even when the noun is feminine like книга.'],
  ['Това е куче.', 'This is a dog.', '🐶', 'е', ['са', 'сме'], 'Use Това е for “this is”. Куче is singular, so the verb is е.'],
  ['Това не е кафе.', 'This is not coffee.', '🚫', 'не', ['да', 'и'], 'Put не immediately before е to turn “is” into “isn’t”.'],
  ['Това не е котка, а куче.', 'It’s not a cat, it’s a dog.', '🐶', 'а', ['и', 'не'], 'Use а to correct a guess. Here it introduces the right animal, куче.'],
  // I want
  ['Искам вода.', 'I want water.', '💧', 'Искам', ['Искаш', 'Иска'], 'The -м in искам means “I” here, so you can leave out аз.'],
  ['Аз искам чай.', 'I want tea.', '🍵', 'искам', ['искаш', 'иска'], 'Аз takes искам. Add -м to иска for “I want”.'],
  ['Ти искаш кафе.', 'You want coffee.', '☕', 'искаш', ['искам', 'иска'], 'Ти calls for the -ш ending in искаш.'],
  ['Тя иска хляб.', 'She wants bread.', '🍞', 'иска', ['искам', 'искаш'], 'For тя, use иска on its own. The endings -м and -ш go with аз and ти.'],
  ['Не обичам мляко.', 'I don’t like milk.', '🥛', 'обичам', ['обичаш', 'обича'], 'Не makes the sentence negative. The -м in обичам still means “I”.'],
  ['Искам кафе, моля.', 'I’d like a coffee, please.', '☕', 'моля', ['благодаря', 'здравей'], 'Моля means “please” here. Add it at the end of a request.'],
  // Big and small
  ['Това е голям град.', 'This is a big city.', '🏙️', 'голям', ['голяма', 'голямо'], 'Град is masculine, so use the basic form голям.'],
  ['Това е малка котка.', 'This is a small cat.', '🐱', 'малка', ['малък', 'малко'], 'Котка is feminine. Drop ъ from малък and add -а to get малка.'],
  ['Това е голямо куче.', 'This is a big dog.', '🐕', 'голямо', ['голям', 'голяма'], 'Куче is neuter, so голям takes -о.'],
  ['Това е нова кола.', 'This is a new car.', '🚗', 'нова', ['нов', 'ново'], 'Кола is feminine, so add -а to нов.'],
  ['Това е хубаво кафе.', 'This is nice coffee.', '☕', 'хубаво', ['хубав', 'хубава'], 'Кафе is neuter. The adjective takes -о even though the noun ends in -е.'],
  ['Това е стар град.', 'This is an old city.', '🏛️', 'стар', ['стара', 'старо'], 'Град is masculine, so use стар without an extra ending.'],
  // Questions
  ['Кога е концертът?', 'When is the concert?', '🎵', 'Кога', ['Къде', 'Как'], 'Кога asks about time. Къде would ask where the concert is.'],
  ['Кой е той?', 'Who is he?', '🤔', 'Кой', ['Какво', 'Къде'], 'Кой asks about a person’s identity. Къде would ask where he is.'],
  ['Как си?', 'How are you?', '😊', 'Как', ['Кой', 'Къде'], 'Как asks how someone is. Къде asks where they are.'],
  ['Къде си?', 'Where are you?', '📍', 'Къде', ['Кога', 'Как'], 'Use къде for a place and кога for a time.'],
  ['Искаш ли кафе?', 'Do you want coffee?', '☕', 'ли', ['е', 'не'], 'Put ли after искаш to ask whether someone wants coffee.'],
  ['Добре ли си?', 'Are you OK?', '🤗', 'ли', ['е', 'съм'], 'Put ли after добре and before си to ask if someone is OK.'],
  // A first chat
  ['Добре съм, благодаря.', 'I’m fine, thank you.', '👍', 'съм', ['си', 'е']],
  ['А ти?', 'And you?', '🫵', 'ти', ['аз', 'той']],
  ['Казвам се Мария.', 'My name is Maria.', '👩', 'се', ['съм', 'си']],
  ['Приятно ми е.', 'Nice to meet you.', '🤝', 'ми', ['ти', 'е']],
  ['Аз съм от София.', 'I am from Sofia.', '🏛️', 'от', ['и', 'на']],
  // One: един, една, едно
  ['Един чай, моля.', 'One tea, please.', '🍵', 'Един', ['Една', 'Едно'], 'Чай is masculine, so “one tea” starts with един.'],
  ['Една вода, моля.', 'One water, please.', '💧', 'Една', ['Един', 'Едно'], 'Вода is feminine, so it takes една.'],
  ['Едно кафе, моля.', 'One coffee, please.', '☕', 'Едно', ['Един', 'Една'], 'Кафе is neuter, so it takes едно.'],
  ['Имам един брат.', 'I have one brother.', '🧒', 'един', ['една', 'едно'], 'Брат is masculine. Choose един to match it.'],
  ['Имам една сестра.', 'I have one sister.', '👱‍♀️', 'една', ['един', 'едно'], 'Сестра is feminine. Choose една to match it.'],
  ['Искам една ябълка.', 'I want one apple.', '🍎', 'една', ['един', 'едно'], 'Ябълка is feminine, so use една before it.'],
  // Plurals in -и
  ['Имам две котки.', 'I have two cats.', '🐱', 'котки', ['котка', 'коткове'], 'Две calls for more than one cat. Replace the -а in котка with -и.'],
  ['Искам три ябълки.', 'I want three apples.', '🍎', 'ябълки', ['ябълка', 'ябълкове'], 'For three apples, change the -а in ябълка to -и.'],
  ['Имам пет книги.', 'I have five books.', '📚', 'книги', ['книга', 'книгове'], 'After пет, use the plural. Книга changes its -а to -и.'],
  ['Това са билети.', 'These are tickets.', '🎟️', 'билети', ['билет', 'билета'], 'Са introduces several tickets. Add -и to билет for the ordinary plural.'],
  ['Това са домати.', 'These are tomatoes.', '🍅', 'са', ['е', 'сме'], 'Домати means several tomatoes. Pair Това with са for more than one.'],
  ['Те са приятели.', 'They are friends.', '🧑‍🤝‍🧑', 'приятели', ['приятел', 'приятелове'], 'Те means “they”. Add -и to приятел for the plural приятели.'],
  // Plurals in -ове, -а, -ета
  ['Две кафета, моля.', 'Two coffees, please.', '☕', 'кафета', ['кафе', 'кафеи'], 'Кафе is neuter. Use две and add -та to кафе for the plural.'],
  ['Имам две кучета.', 'I have two dogs.', '🐶', 'кучета', ['куче', 'кучи'], 'Куче adds -та in the plural. Две goes with the neuter noun куче.'],
  ['Искам шест яйца.', 'I want six eggs.', '🥚', 'яйца', ['яйце', 'яйцета'], 'After шест you need the plural. The -це in яйце changes to -ца.'],
  ['Това са столове.', 'These are chairs.', '🪑', 'столове', ['столи', 'стол'], 'Стол has one syllable and takes -ове in the ordinary plural.'],
  ['София и Варна са градове.', 'Sofia and Varna are cities.', '🏙️', 'градове', ['гради', 'град'], 'Two cities need a plural. Add -ове to град.'],
  ['Тук има много деца.', 'There are many children here.', '👧', 'деца', ['дети', 'детета'], 'Много means “many”. Learn the irregular pair дете and деца together.'],
  // Two: два, две, and два стола
  ['Два билета, моля.', 'Two tickets, please.', '🎟️', 'Два', ['Две'], 'Билет is masculine. Choose два and use the count form билета.'],
  ['Две бири, моля.', 'Two beers, please.', '🍺', 'Две', ['Два'], 'Бира is feminine, so use две with its plural бири.'],
  ['Два чая, моля.', 'Two teas, please.', '🍵', 'Два', ['Две'], 'Чай is masculine. Use два and change the final -й of чай to -я.'],
  ['Искам пет домата.', 'I want five tomatoes.', '🍅', 'домата', ['домати', 'домат'], 'Пет gives an exact count, so домат takes -а. Compare Това са домати.'],
  ['Имам три лимона.', 'I have three lemons.', '🍋', 'лимона', ['лимони', 'лимон'], 'Лимон is masculine. After три use the count form лимона.'],
  ['Имам два телефона.', 'I have two phones.', '📱', 'телефона', ['телефони', 'телефон'], 'Два calls for the count form телефона. The ordinary plural is телефони.'],
  // Bigger numbers
  ['Двадесет и едно.', 'Twenty-one.', '2️⃣1️⃣', 'и', ['на', 'от']],
  ['Тридесет и пет.', 'Thirty-five.', '3️⃣5️⃣', 'пет', ['шест', 'три']],
  ['Сто и десет.', 'A hundred and ten.', '💯', 'десет', ['две', 'пет']],
  // I have, there is
  ['Имам котка.', 'I have a cat.', '🐱', 'Имам', ['Имаш', 'Има'], 'Имам means “I have”. The -м tells you who has the cat.'],
  ['Аз нямам кола.', 'I don’t have a car.', '🚗', 'нямам', ['имам', 'няма'], 'Use the single word нямам for “I don’t have”. The -м matches аз.'],
  ['Имаш ли куче?', 'Do you have a dog?', '🐶', 'Имаш', ['Имам', 'Има'], 'The -ш ending addresses one friend. Ли turns it into a question.'],
  ['Тук има аптека.', 'There is a pharmacy here.', '💊', 'има', ['няма', 'имам'], 'Има says something is present. Тук tells you where.'],
  ['Тук няма метро.', 'There is no metro here.', '🚇', 'няма', ['нямам', 'има'], 'Няма means “there is no”. Нямам would mean “I don’t have”.'],
  ['Няма проблем.', 'No problem.', '👌', 'Няма', ['Нямам', 'Има'], 'Няма проблем literally means “There is no problem”.'],
  // Prices
  ['Колко струва?', 'How much is it?', '💶', 'струва', ['има', 'е']],
  ['Струва пет евро.', 'It costs five euros.', '💶', 'евро', ['евра', 'еврота']],
  ['Струва петдесет цента.', 'It costs fifty cents.', '🪙', 'цента', ['цент', 'центове']],
  ['Колко котки имаш?', 'How many cats do you have?', '🐱', 'Колко', ['Какво', 'Кой']],
  ['Сметката, моля.', 'The bill, please.', '🧾', 'моля', ['благодаря', 'здравей']],
]

/** A whole sentence, in the same shape as a word. */
export interface Sentence extends Word {
  gap: string
  /** Wrong choices for the gap. */
  options?: string[]
  /** A short explanation shown after answering a gap. */
  why?: string
}

export const SENTENCES: Sentence[] = RAW_SENTENCES.map(([bg, en, emoji, gap, options, why]) => ({ bg, en, emoji, gap, options, why, latin: transliterate(bg) }))
export const SENTENCE_BY_BG: Record<string, Sentence> = Object.fromEntries(SENTENCES.map((s) => [s.bg, s]))
export const isSentence = (w: Word): w is Sentence => 'gap' in w

/** The sentence with its gap as a blank. Only the whole word is blanked, so the gap а isn't taken out of Това. */
export function gapped(s: Sentence, blank = '____'): string {
  const esc = s.gap.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return s.bg.replace(new RegExp(`(^|[^\\p{L}])${esc}(?=[^\\p{L}]|$)`, 'u'), `$1${blank}`)
}

// Example sentences on the card that introduces a word, like the example word on a letter's card.
// [example, English]. These need audio clips too.
export const EXAMPLES: Record<string, [string, string]> = {
  'здравей': ['Здравей, Мария!', 'Hi, Maria!'],
  'здравейте': ['Здравейте, как сте?', 'Hello, how are you?'],
  'чао': ['Чао, до утре!', 'Bye, see you tomorrow!'],
  'довиждане': ['Довиждане и благодаря!', 'Goodbye and thank you!'],
  'да': ['Да, моля.', 'Yes, please.'],
  'не': ['Не, благодаря.', 'No, thank you.'],
  'моля': ['Кафе, моля.', 'A coffee, please.'],
  'благодаря': ['Благодаря много!', 'Thank you very much!'],
  'мерси': ['Мерси, чао!', 'Thanks, bye!'],
  'извинете': ['Извинете, къде е метрото?', 'Excuse me, where is the metro?'],
  'аз': ['Аз съм Иван.', 'I am Ivan.'],
  'ти': ['Ти си Мария.', 'You are Maria.'],
  'той': ['Той е тук.', 'He is here.'],
  'тя': ['Тя е там.', 'She is there.'],
  'то': ['То е малко.', 'It is small.'],
  'ние': ['Ние сме приятели.', 'We are friends.'],
  'вие': ['Вие откъде сте?', 'Where are you from?'],
  'те': ['Те са вкъщи.', 'They are at home.'],
  'мама': ['Мама е вкъщи.', 'Mom is at home.'],
  'татко': ['Татко е тук.', 'Dad is here.'],
  'майка': ['Това е моята майка.', 'This is my mother.'],
  'баща': ['Това е моят баща.', 'This is my father.'],
  'брат': ['Имам един брат.', 'I have one brother.'],
  'сестра': ['Имам една сестра.', 'I have one sister.'],
  'баба': ['Баба прави баница.', 'Grandma makes banitsa.'],
  'дядо': ['Дядо е на село.', 'Grandpa is in the village.'],
  'стол': ['Това е стол.', 'This is a chair.'],
  'маса': ['Това е маса.', 'This is a table.'],
  'книга': ['Това е книга.', 'This is a book.'],
  'хляб': ['Искам хляб, моля.', 'Bread, please.'],
  'сирене': ['Обичам сирене.', 'I love white cheese.'],
  'кашкавал': ['Пица с кашкавал.', 'Pizza with yellow cheese.'],
  'яйце': ['Едно яйце, моля.', 'One egg, please.'],
  'ябълка': ['Ябълката е червена.', 'The apple is red.'],
  'домат': ['Шопска салата: домат, краставица и сирене.', 'Shopska salad: tomato, cucumber and white cheese.'],
  'краставица': ['Краставицата е зелена.', 'The cucumber is green.'],
  'вода': ['Искам вода.', 'I want water.'],
  'куче': ['Кучето казва бау.', 'The dog says woof.'],
  'котка': ['Котката казва мяу.', 'The cat says meow.'],
  'кон': ['Конят е бърз.', 'The horse is fast.'],
  'крава': ['Кравата казва му.', 'The cow says moo.'],
  'птица': ['Птицата пее.', 'The bird sings.'],
  'риба': ['Рибата живее в морето.', 'The fish lives in the sea.'],
  'мечка': ['Мечката обича мед.', 'The bear loves honey.'],
  'вълк': ['Вълкът е в гората.', 'The wolf is in the forest.'],
  'голям': ['Слонът е голям.', 'The elephant is big.'],
  'малък': ['Този стол е малък.', 'This chair is small.'],
  'нов': ['Телефонът е нов.', 'The phone is new.'],
  'хубав': ['Хубав ден!', 'Have a nice day!'],
  'стар': ['Градът е стар.', 'The city is old.'],
  'кой': ['Кой е това?', 'Who is that?'],
  'какво': ['Какво е това?', 'What is this?'],
  'къде': ['Къде е метрото?', 'Where is the metro?'],
  'как': ['Как си?', 'How are you?'],
  'кога': ['Кога е концертът?', 'When is the concert?'],
  'искам': ['Искам кафе.', 'I want coffee.'],
  'обичам': ['Обичам те.', 'I love you.'],
  'имам': ['Имам котка.', 'I have a cat.'],
  'нямам': ['Нямам кола.', 'I don’t have a car.'],
  'нула': ['Нула градуса.', 'Zero degrees.'],
  'едно': ['Едно кафе, моля.', 'One coffee, please.'],
  'две': ['Две бири, моля.', 'Two beers, please.'],
  'три': ['Три ябълки.', 'Three apples.'],
  'четири': ['Четири сезона.', 'Four seasons.'],
  'пет': ['Пет евро.', 'Five euros.'],
  'шест': ['Шест яйца.', 'Six eggs.'],
  'седем': ['Седем дни.', 'Seven days.'],
  'осем': ['Осем часа.', 'Eight o’clock.'],
  'девет': ['Девет котки.', 'Nine cats.'],
  'десет': ['Десет пръста.', 'Ten fingers.'],
  'единадесет': ['Единадесет играчи.', 'Eleven players.'],
  'дванадесет': ['Дванадесет месеца.', 'Twelve months.'],
  'петнадесет': ['Петнадесет минути.', 'Fifteen minutes.'],
  'двадесет': ['Двадесет евро.', 'Twenty euros.'],
  'тридесет': ['Тридесет дни.', 'Thirty days.'],
  'петдесет': ['Петдесет цента.', 'Fifty cents.'],
  'сто': ['Сто процента!', 'A hundred percent!'],
  'евро': ['Това струва пет евро.', 'This costs five euros.'],
  'цент': ['Един цент.', 'One cent.'],
  'колко': ['Колко струва?', 'How much is it?'],
  'човек': ['Един човек, много хора.', 'One person, many people.'],
  'дете': ['Едно дете.', 'One child.'],
  'деца': ['Децата играят.', 'The children are playing.'],
}

/** Whether a noun is a той (he), тя (she) or то (it) word. Only for the nouns listed here. */
export type Gender = 'm' | 'f' | 'n'
const GENDERS: Record<Gender, string[]> = {
  m: ['стол', 'хляб', 'град', 'телефон', 'чай', 'сок', 'кон', 'вълк', 'брат', 'татко', 'дядо', 'баща', 'домат', 'кашкавал', 'билет', 'приятел', 'мъж', 'хотел', 'парк', 'ключ', 'лимон', 'нос', 'банан'],
  f: ['маса', 'книга', 'вода', 'котка', 'ябълка', 'сестра', 'мама', 'майка', 'баба', 'риба', 'крава', 'птица', 'мечка', 'жена', 'кола', 'нощ', 'краставица', 'торта', 'пица', 'чаша', 'баница', 'супа', 'бира'],
  n: ['кафе', 'мляко', 'море', 'куче', 'яйце', 'сирене', 'вино', 'дърво', 'момче', 'момиче', 'дете', 'слънце', 'цвете', 'такси', 'кино', 'метро', 'око', 'ухо'],
}
const GENDER_OF: Record<string, Gender> = Object.fromEntries((Object.entries(GENDERS) as [Gender, string[]][]).flatMap(([g, ws]) => ws.map((w) => [w, g])))
export const genderOf = (bg: string): Gender | undefined => GENDER_OF[bg]
export const PRONOUN: Record<Gender, string> = { m: 'той', f: 'тя', n: 'то' }

/** Why a noun has its gender, for the feedback after guessing it. */
export function genderWhy(bg: string): string {
  const g = genderOf(bg)
  if (!g) return ''
  if (['татко', 'дядо', 'баща'].includes(bg)) return `${bg} names a male relative. It’s masculine (той) despite the -${bg.at(-1)}.`
  if (bg === 'нощ') return 'нощ is an exception: it ends in a consonant but it’s тя.'
  if (bg === 'такси') return 'Remember такси as a neuter word (то) ending in -и.'
  if (bg === 'момиче') return 'момиче (girl) ends in -е, so it’s то, even though a girl is a she.'
  const last = bg.at(-1)
  if (g === 'm') return `${bg} ends in a consonant (${last}), so it’s той.`
  if (g === 'f') return `${bg} ends in -${last}, so it’s тя.`
  return `${bg} ends in -${last}, so it’s то.`
}

// [sound, hint]. Vowel pairs used in tips. Same row shape as above. These need audio clips too.
const RAW_SOUNDS: [string, string][] = [
  ['ай', 'like “eye”'],
  ['ей', 'like “hey”'],
  ['ой', 'like “boy”'],
  ['уй', 'like “gooey”, said fast'],
]

export const WORD_BY_BG: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.bg, w]))

/** A bare sound in the same shape as a word. */
export const soundOf = (bg: string): Word => ({
  bg,
  en: RAW_SOUNDS.find((r) => r[0] === bg)?.[1] ?? '',
  emoji: '',
  latin: transliterate(bg),
  isSound: true,
})

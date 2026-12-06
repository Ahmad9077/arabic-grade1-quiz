// Content for «اللغة العربية - الأول الابتدائي» — the third Arabic test.
// The school's card: «لغتي العربية», Grade 1, term 1, part 2 (2026/2027) —
//   الدرس الأول  pp. 206–211  «مَعَ حَمَدٍ قَلَمٌ.»
//   الدرس الثاني pp. 222–227  «أَنَا أَمَلُ. أَسْكُنُ فِي بَيْتٍ سَعِيدٍ.»
//   السلامة اللغوية pp. 236 + 253  «أنا» and «نحن»
// Each lesson's pages hold the same activities, and each becomes a lesson here, in the book's order:
//   الفهم والاستيعاب  → topic `understand`  (the right ending, the picture for the lesson, the text)
//   «أصل – أرتب – أكمل» → topic `sentences` (the same word, the words in order, the missing word)
//   الحصيلة اللغوية    → topic `vocab`       (the plural of قلم and بيت, the synonym of أسكن)
//   البلاغة            → topic `rhetoric`    (the different shape, the like shape, the odd one out)
//   السلامة اللغوية    → topic `pronouns`    (finding أنا and نحن, and choosing one for a sentence)
//   «أكتب»             → topic `handwriting` (the lessons' sentences, written over in grey)
// The book's «أصل» boards are asked as choices (the family's rule: no matching boards unless the
// school's card asks for them). Each question carries the book's own instruction line; the mock
// test follows the same order, «السؤال الأول» to «السؤال السادس».
//
// Voices: words, sentences and the book's questions in Modern Standard Arabic with full diacritics
// (Layla); everything else in Kuwaiti (Maryam), written for this quiz only, several lines for every
// moment, dealt so the same words do not come twice running. Spoken lines carry no «…» (the voice
// reads it as a sigh). Wording never speaks to a girl or a boy.
// Question keys are permanent Hub identifiers: never rename or reuse one.
//
// Editions. The site is published more than once, each copy its own Hub quiz with its own
// questions, stars and results (see EDITIONS at the end of this file):
//   `main` — the school card above; its wording never speaks to a girl or a boy.
//   `saud` — a boy called سعود (a Hub group of his own), his school's card for Monday
//            7 December 2026: الفهم والاستيعاب pp. 208–209, التعبير p. 220, الحصيلة اللغوية
//            p. 226, البلاغة p. 227, السلامة اللغوية pp. 236 and 253. Maryam speaks to a boy and
//            says his name now and then; page 220 puts his name in the lesson's sentence.
// A new card for one edition changes that edition's lists only.
// This file is self-contained so Node scripts can import it directly.

export const QUIZ_ID = 'arabic-grade1'

export type EditionId = 'main' | 'saud'

export type TopicId = 'understand' | 'sentences' | 'expression' | 'vocab' | 'rhetoric' | 'pronouns' | 'handwriting'
export type QuestionKind = 'pick' | 'order' | 'trace'
export type Format =
  | 'completion'
  | 'scene'
  | 'question'
  | 'same'
  | 'order'
  | 'fill'
  | 'express'
  | 'rename'
  | 'plural-pic'
  | 'plural-word'
  | 'synonym'
  | 'odd-shape'
  | 'like-shape'
  | 'odd-one'
  | 'find'
  | 'pronoun'
  | 'copy'

/**
 * A picture: an emoji; `txt:<text>` (words in the reading font); `scene:<a>|<b>` (a person and
 * what goes with them); `many:<emoji>` (a group of the same thing); `shape:<kind>` or
 * `face:<kind>` (a drawn shape, plain or with a smiling face).
 */
export type ArtRef = string

export type Random = () => number

export interface Option {
  id: string
  art: ArtRef
  /** Accessible name. */
  label: string
  /** A word choice read aloud while its tile lights up, in an edition that reads its choices. */
  clip?: string
}

/** A clip, or one of Maryam's connecting lines (a round picks which of its variants). */
export type Spoken = string | { line: ArGroup }

/** The parts of a question that a round may draw afresh. */
export interface Dress {
  options?: Option[]
  answer?: string
  subject?: ArtRef
  note?: string
}

export interface Question {
  key: string
  topic: TopicId
  kind: QuestionKind
  format: Format
  /** The book's instruction line, when it names the question's own word. */
  instruction?: string
  /** What the question is about (a sentence or a word): a round does not ask about it twice running. */
  focus?: string
  /** What the question says, in order: Layla's word, question or sentence, then Maryam's line. */
  ask: string[]
  /** The style's set of Maryam's lines; each round says one of them. */
  lines: LineGroup
  /** The Arabic line under the instruction: the one Maryam says. */
  help: string
  /** The words to read in the box, with their diacritics; `＿` marks the missing word. */
  prompt?: string
  /** The picture beside the words, or the big word or shape the question is about. */
  subject?: ArtRef
  /** order: the sentence's words in their right order (the last one carries the full stop). */
  words?: string[]
  /** copy: the sentence to write over, with its diacritics as printed in the book. */
  text?: string
  options: Option[]
  answer: string
  /** Said after a right answer. */
  reveal: string[]
  /** Said after a miss, after a kind word: the answer, or the sentence it makes. */
  explain: Spoken[]
  /** Shown in the feedback. */
  note: string
  difficulty: number
  skills: string[]
  /** Draws new pictures or words for each round; the key and its skill stay the same. */
  vary?: (random: Random) => Dress
}

export interface Topic {
  id: TopicId
  title: string
  /** Where it is in the book. */
  card: string
  /** Two pictures for the lesson card. */
  art: [ArtRef, ArtRef]
}

export interface FormatInfo {
  /** The book's instruction line. */
  instruction: string
  /** The question's number on the mock test. */
  part: 1 | 2 | 3 | 4 | 5 | 6
}

/** The blank in a sentence to complete. */
export const GAP = '＿'

// ── The book's words and sentences ────────────────────────────────────────
export interface Word {
  /** Permanent Latin id, used in clip names. */
  id: string
  /** As it reads in the lesson's text, with its diacritics. */
  text: string
  /** For the voice, alone (pausal form). */
  spoken: string
}

export const WORDS = {
  maa: { id: 'maa', text: 'مَعَ', spoken: 'مَعْ' },
  hamad: { id: 'hamad', text: 'حَمَدٍ', spoken: 'حَمَد' },
  qalam: { id: 'qalam', text: 'قَلَمٌ', spoken: 'قَلَم' },
  ana: { id: 'ana', text: 'أَنَا', spoken: 'أَنَا' },
  amal: { id: 'amal', text: 'أَمَلُ', spoken: 'أَمَل' },
  askunu: { id: 'askunu', text: 'أَسْكُنُ', spoken: 'أَسْكُنُ' },
  fi: { id: 'fi', text: 'فِي', spoken: 'فِي' },
  bayt: { id: 'bayt', text: 'بَيْتٍ', spoken: 'بَيْت' },
  said: { id: 'said', text: 'سَعِيدٍ', spoken: 'سَعِيد' },
  nahnu: { id: 'nahnu', text: 'نَحْنُ', spoken: 'نَحْنُ' },
  aqlam: { id: 'aqlam', text: 'أَقْلَامٌ', spoken: 'أَقْلَام' },
  buyut: { id: 'buyut', text: 'بُيُوتٌ', spoken: 'بُيُوت' },
  aishu: { id: 'aishu', text: 'أَعِيشُ', spoken: 'أَعِيشُ' },
  // Page 220 («التعبير»): what else Hamad may hold, and the child's own name in his place.
  kitab: { id: 'kitab', text: 'كِتَابٌ', spoken: 'كِتَاب' },
  kura: { id: 'kura', text: 'كُرَةٌ', spoken: 'كُرَة' },
  alam: { id: 'alam', text: 'عَلَمٌ', spoken: 'عَلَم' },
  haqiba: { id: 'haqiba', text: 'حَقِيبَةٌ', spoken: 'حَقِيبَة' },
  saud: { id: 'saud', text: 'سُعُودٍ', spoken: 'سُعُود' },
} as const satisfies Record<string, Word>

export type WordId = keyof typeof WORDS

/**
 * Words that only stand among the choices of سعود's questions (a look-alike, another name, another
 * verb). His edition reads every word choice aloud, so these are recorded too.
 */
export const CHOICE_WORDS = {
  anas: { id: 'anas', text: 'أَنَسٍ', spoken: 'أَنَس' },
  maan: { id: 'maan', text: 'مَعًا', spoken: 'مَعًا' },
  hamid: { id: 'hamid', text: 'حَامِدٍ', spoken: 'حَامِد' },
  banat: { id: 'banat', text: 'بَنَاتٌ', spoken: 'بَنَات' },
  alabu: { id: 'alabu', text: 'أَلْعَبُ', spoken: 'أَلْعَبُ' },
  aktubu: { id: 'aktubu', text: 'أَكْتُبُ', spoken: 'أَكْتُبُ' },
  arsumu: { id: 'arsumu', text: 'أَرْسُمُ', spoken: 'أَرْسُمُ' },
  anta: { id: 'anta', text: 'أَنْتَ', spoken: 'أَنْتَ' },
  naht: { id: 'naht', text: 'نَحْتٌ', spoken: 'نَحْت' },
  lahn: { id: 'lahn', text: 'لَحْنٌ', spoken: 'لَحْن' },
  nahl: { id: 'nahl', text: 'نَحْلٌ', spoken: 'نَحْل' },
} as const satisfies Record<string, Word>

export interface Sentence {
  id: string
  /** With its diacritics. */
  text: string
  /** The page it is printed on, or none for sentences in the book's pattern. */
  page?: number
}

export const SENTENCES = {
  'maa-hamad-qalam': { id: 'maa-hamad-qalam', text: 'مَعَ حَمَدٍ قَلَمٌ.', page: 206 },
  'ana-amal': { id: 'ana-amal', text: 'أَنَا أَمَلُ.', page: 222 },
  askunu: { id: 'askunu', text: 'أَسْكُنُ فِي بَيْتٍ سَعِيدٍ.', page: 222 },
  'ana-askunu': { id: 'ana-askunu', text: 'أَنَا أَسْكُنُ فِي بَيْتٍ سَعِيدٍ.', page: 225 },
  'nahnu-usra': { id: 'nahnu-usra', text: 'نَحْنُ أُسْرَةٌ سَعِيدَةٌ.', page: 253 },
  'ana-usaidu': { id: 'ana-usaidu', text: 'أَنَا أُسَاعِدُ أُمِّي.', page: 236 },
  'ana-unazzifu': { id: 'ana-unazzifu', text: 'أَنَا أُنَظِّفُ أَسْنَانِي بَعْدَ الْأَكْلِ.', page: 236 },
  // Page 253 asks for sentences that start with «نحن» about its pictures; these follow its
  // pictures and the lessons' words.
  'nahnu-nalabu': { id: 'nahnu-nalabu', text: 'نَحْنُ نَلْعَبُ فِي الْحَدِيقَةِ.' },
  'nahnu-nakulu': { id: 'nahnu-nakulu', text: 'نَحْنُ نَأْكُلُ مَعًا.' },
  'nahnu-nadhhabu': { id: 'nahnu-nadhhabu', text: 'نَحْنُ نَذْهَبُ إِلَى الْمَدْرَسَةِ.' },
  'nahnu-nuhibbu': { id: 'nahnu-nuhibbu', text: 'نَحْنُ نُحِبُّ الْكُوَيْتَ.' },
  'ana-aqrau': { id: 'ana-aqrau', text: 'أَنَا أَقْرَأُ الْقِصَّةَ.' },
  'ana-ashrabu': { id: 'ana-ashrabu', text: 'أَنَا أَشْرَبُ الْحَلِيبَ.' },
  'ana-aktubu': { id: 'ana-aktubu', text: 'أَنَا أَكْتُبُ بِالْقَلَمِ.' },
  // Page 220: «أكمل – أقرأ: مع حمد ……» and «أستبدل باسم حمد اسمي، ثم أعيد كتابة الجملة».
  'maa-hamad-kitab': { id: 'maa-hamad-kitab', text: 'مَعَ حَمَدٍ كِتَابٌ.' },
  'maa-hamad-kura': { id: 'maa-hamad-kura', text: 'مَعَ حَمَدٍ كُرَةٌ.' },
  'maa-hamad-alam': { id: 'maa-hamad-alam', text: 'مَعَ حَمَدٍ عَلَمٌ.' },
  'maa-hamad-haqiba': { id: 'maa-hamad-haqiba', text: 'مَعَ حَمَدٍ حَقِيبَةٌ.' },
  'maa-saud-qalam': { id: 'maa-saud-qalam', text: 'مَعَ سُعُودٍ قَلَمٌ.' },
  'maa-saud-kitab': { id: 'maa-saud-kitab', text: 'مَعَ سُعُودٍ كِتَابٌ.' },
} as const satisfies Record<string, Sentence>

export type SentenceId = keyof typeof SENTENCES

/** The book's questions and sentence beginnings, read before the choices (no closing stop). */
export const STEMS = {
  writing: 'أَحْتَاجُ عِنْدَ الْكِتَابَةِ إِلَى',
  'amal-house': 'تَسْكُنُ أَمَلُ فِي بَيْتٍ',
  'hamad-holds': 'مَاذَا يُمْسِكُ حَمَدٌ بِيَدِهِ؟',
  'amal-lives': 'أَيْنَ تَسْكُنُ أَمَلُ؟',
  'who-pen': 'مَعَ مَنِ الْقَلَمُ؟',
  'who-house': 'مَنْ تَسْكُنُ فِي بَيْتٍ سَعِيدٍ؟',
  'plural-qalam': 'جَمْعُ كَلِمَةِ قَلَمٍ',
  'plural-bayt': 'جَمْعُ كَلِمَةِ بَيْتٍ',
  synonym: 'مُرَادِفُ كَلِمَةِ أَسْكُنُ',
} as const

export type StemId = keyof typeof STEMS

// ── Shapes (البلاغة) ───────────────────────────────────────────────────────
export type ShapeKind = 'circle' | 'oval' | 'square' | 'rectangle' | 'triangle'

export const SHAPES: Record<ShapeKind, { name: string; spoken: string; id: string; shown: string }> = {
  circle: { id: 'daira', name: 'الدائرة', spoken: 'دَائِرَة', shown: 'الدَّائِرَةُ' },
  oval: { id: 'baydawi', name: 'الشكل البيضاوي', spoken: 'بَيْضَاوِيّ', shown: 'الشَّكْلُ الْبَيْضَاوِيُّ' },
  square: { id: 'murabba', name: 'المربع', spoken: 'مُرَبَّع', shown: 'الْمُرَبَّعُ' },
  rectangle: { id: 'mustatil', name: 'المستطيل', spoken: 'مُسْتَطِيل', shown: 'الْمُسْتَطِيلُ' },
  triangle: { id: 'muthallath', name: 'المثلث', spoken: 'مُثَلَّث', shown: 'الْمُثَلَّثُ' },
}

// ── Clip ids ──────────────────────────────────────────────────────────────
// fs/… is Modern Standard Arabic (Layla, with diacritics); ar/… is Kuwaiti (Maryam).
export const clip = {
  word: (id: WordId) => `fs/word/${WORDS[id].id}`,
  shape: (kind: ShapeKind) => `fs/word/${SHAPES[kind].id}`,
  sentence: (id: SentenceId) => `fs/sentence/${id}`,
  stem: (id: StemId) => `fs/stem/${id}`,
  /** Maryam's line `n` (from 0) for a question style. */
  line: (group: LineGroup, n = 0) => `ar/q/${group}-${n + 1}`,
  ar: (group: ArGroup, n = 0) => `ar/ui/${group}-${n + 1}`,
}

// ── Lessons and the book's instruction lines ──────────────────────────────
export const TOPICS: Topic[] = [
  { id: 'understand', title: 'الفهم والاستيعاب', card: 'الدرسان الأول والثاني', art: ['🏠', '✏️'] },
  { id: 'sentences', title: 'الكلمات والجمل', card: 'أصل – أرتب – أكمل', art: ['🧩', '📝'] },
  { id: 'vocab', title: 'الحصيلة اللغوية', card: 'الجمع والمرادف', art: ['🏘️', '✏️'] },
  { id: 'rhetoric', title: 'البلاغة', card: 'الأشكال والمجموعات', art: ['🔺', '⚽'] },
  // Apple draws its family emoji as grey outlines: groups of people are single faces side by side.
  { id: 'pronouns', title: 'السلامة اللغوية', card: 'أنا ونحن · ص ٢٣٦ و٢٥٣', art: ['🙋', '👫'] },
  { id: 'handwriting', title: 'أكتب بخط جميل', card: 'جمل الدرسين', art: ['📒', '✏️'] },
]

export const FORMATS: Record<Format, FormatInfo> = {
  completion: { instruction: 'أختار التكملة الصحيحة', part: 1 },
  scene: { instruction: 'أختار الصورة المعبرة عن الدرس', part: 1 },
  question: { instruction: 'أقرأ – أختار الإجابة الصحيحة', part: 1 },
  same: { instruction: 'أختار الكلمة المشابهة', part: 2 },
  order: { instruction: 'أرتب – أقرأ', part: 2 },
  fill: { instruction: 'أكمل – أقرأ', part: 2 },
  express: { instruction: 'أكمل – أقرأ', part: 2 },
  rename: { instruction: 'أستبدل باسم حمد اسمي', part: 2 },
  'plural-pic': { instruction: 'أضع العلامة تحت الصورة المناسبة', part: 3 },
  'plural-word': { instruction: 'أختار الجمع المناسب', part: 3 },
  synonym: { instruction: 'أختار التكملة الصحيحة', part: 3 },
  'odd-shape': { instruction: 'ألاحظ – أحوط الشكل المختلف', part: 4 },
  'like-shape': { instruction: 'أختار الصورة المشابهة للشكل', part: 4 },
  'odd-one': { instruction: 'ألاحظ – أختار الشيء الذي لا ينتمي إلى المجموعة', part: 4 },
  find: { instruction: 'أقرأ – أحوط الكلمة', part: 5 },
  pronoun: { instruction: 'أختار – أكمل الجملة بالكلمة المناسبة', part: 5 },
  copy: { instruction: 'أنسخ الجملة بخط جميل', part: 6 },
}

/** The mock test's question headings, as on the school's test paper. */
export const PART_TITLES = ['', 'السؤال الأول', 'السؤال الثاني', 'السؤال الثالث', 'السؤال الرابع', 'السؤال الخامس', 'السؤال السادس'] as const

// ── What Maryam says for each question style ──────────────────────────────
// Several lines per style, in different shapes (a question, a tip, a picture to imagine),
// written for this quiz rather than taken from the family's other quizzes. Layla's word,
// question or sentence is said just before the line.
export const ASK_LINES = {
  completion: ['شنو يكمل الجملة صح؟', 'نقرا البداية، ونختار التكملة.', 'وحدة بس تكمل الجملة، وينها؟'],
  scene: ['أي صورة تحكي هالجملة؟', 'نسمع الجملة، ونلقى صورتها.', 'الصورة اللي تشبه الدرس، وينها؟'],
  question: ['جواب السؤال في الدرس، شنو هو؟', 'نتذكر الدرس، ونختار الجواب.', 'سؤال سهل، نختار الصح.'],
  // Same word and finding أنا or نحن: after the word.
  same: ['ندور عليها، نفسها بالضبط.', 'نطالع حرف حرف، وين نفس الكلمة؟', 'كلمات تتشابه، وحدة بس هي نفسها.'],
  order: ['ندوس الكلمات بالترتيب، ونسوي الجملة.', 'نرتبها كلمة كلمة، من أول الجملة.', 'نرتب الكلمات، وتطلع جملة حلوة.'],
  fill: ['الجملة ناقصها كلمة، شنو هي؟', 'نقرا الجملة، ونحط الكلمة الناقصة.', 'كلمة ضايعة، نرجعها مكانها.'],
  // Page 220, in سعود's edition: what Hamad holds in the picture, then his own name for Hamad's.
  express: ['نطالع الصورة، شنو مع حمد؟', 'حمد ماسك شي بإيده، شنو هو؟', 'الصورة تقول لنا شنو الكلمة الناقصة.'],
  rename: ['نشيل اسم حمد، ونحط اسم سعود مكانه.', 'الجملة الحين عن سعود، وين اسمه؟', 'اسم سعود بدال اسم حمد، نختاره.'],
  plural: ['الجمع يعني وايد، مو واحد.', 'شنو جمع هالكلمة؟', 'نختار الجمع، أكثر من اثنين.'],
  synonym: ['المرادف كلمة بنفس المعنى.', 'أي كلمة معناها مثلها؟', 'كلمة ثانية تعطي نفس المعنى، وينها؟'],
  // The different shape and the odd one out.
  odd: ['وحدة مو مثل الباقين، وينها؟', 'نطالع زين، شنو اللي يختلف؟', 'أي وحدة ما تناسب البقية؟'],
  // After the shape's name.
  'like-shape': ['أي صورة شكلها مثله؟', 'ندور على شي بنفس الشكل.', 'نطالع الشكل، ونلقى شي يشبهه.'],
  pronoun: ['نطالع الصورة، أنا ولا نحن؟', 'في الصورة واحد بروحه، ولا أكثر من واحد؟', 'أنا أكتب، ونحن نكتب، شنو يناسب؟'],
  // After the sentence.
  copy: [
    'ننسخ الجملة بخط حلو، نمشي بإصبعنا فوق الرمادي.',
    'نكتب الجملة على مهل، كلمة كلمة، من اليمين.',
    'خطنا حلو ومرتب، نكتب فوق الكتابة الرمادية.',
  ],
} as const satisfies Record<string, readonly string[]>

export type LineGroup = keyof typeof ASK_LINES

/** Maryam's lines for the moments around the questions. */
export const AR_LINES = {
  welcome: ['هلا والله! درس حمد ودرس أمل ينطرونا، نختار درس.', 'يا هلا! جمل وكلمات حلوة اليوم، من وين نبدأ؟'],
  'test-intro': ['اختبار تجريبي مثل ورقة المدرسة، يلا نبدأ من السؤال الأول!', 'جاهزين؟ نفس أسئلة الاختبار وبنفس الترتيب، يلا!'],
  // The mock test, as each of its questions begins.
  'part-1': ['السؤال الأول'],
  'part-2': ['السؤال الثاني'],
  'part-3': ['السؤال الثالث'],
  'part-4': ['السؤال الرابع'],
  'part-5': ['السؤال الخامس'],
  'part-6': ['السؤال السادس'],
  /** Copying: the first check did not pass. */
  'trace-again': ['شوي بعد! نكتب فوق الخط الرمادي بالضبط.', 'باقي كلمات ما كتبناها، نكملها فوق الرمادي.'],
  /** A copy that missed: before the sentence is said. */
  review: ['نطالعها مع بعض.', 'نسمع الجملة مرة ثانية.'],
  /** A wrong choice: a kind word, then the explanation. */
  retry: ['قريبة حيل!', 'ما عليه، نتعلمها الحين.', 'حلو إننا حاولنا!', 'هذي تبي تركيز شوي.', 'عادي، الغلط يعلمنا.', 'المرة الياية نضبطها!', 'نشوفها سوا.'],
  // Cheers: for any question, and for one lesson.
  cheer: [
    'الكلمات صارت صحابنا!',
    'قراية ولا أحلى!',
    'صح، ومن أول مرة!',
    'يا سلام على هالجواب!',
    'تبارك الله!',
    'قرايتنا قوية!',
    'العربي حلو، والجواب أحلى!',
    'نجمة جديدة لنا!',
    'زين زين!',
    'الله الله، صح!',
    'عين ما تغلط!',
    'فهمناها زين!',
    'جذي الشطارة!',
    'هذا الكلام!',
    'وصلنا للجواب الصح!',
    'صح، وبسرعة!',
  ],
  'cheer-understand': ['فهمنا الدرس زين!', 'قرينا وفهمنا!'],
  'cheer-sentences': ['الجملة صارت مرتبة!', 'كلمة كلمة، وكلها صح!'],
  'cheer-vocab': ['كلمة يديدة صارت لنا!', 'عرفنا معناها!'],
  'cheer-rhetoric': ['عين تلقط كل شي!', 'لقيناها بسرعة!'],
  'cheer-pronouns': ['أنا ونحن صاروا سهلين!', 'اخترنا الكلمة اللي تناسب!'],
  'cheer-trace': ['خط يجنن!', 'كتبناها حلوة ومرتبة!', 'الجملة صارت أحلى بخطنا!'],
  /** Three, then five right answers running. */
  'streak-3': ['ثلاثة ورا بعض، كلها صح!', 'ثلاثة صح، نكمل!'],
  'streak-5': ['خمسة صح ورا بعض، عاش!', 'خمسة كلها صح، ما شاء الله!'],
  'done-great': ['النجوم كلها لنا، والكلمات بعد!', 'جولة تفرح الأهل!'],
  'done-good': ['زين! نعيدها ونصير أشطر.', 'كل جولة نتعلم أكثر، نعيدها؟'],
} as const satisfies Record<string, readonly string[]>

export type ArGroup = keyof typeof AR_LINES

/**
 * What Maryam says to سعود: to a boy, with his name now and then. `instead` takes the place of
 * the shared lines of a moment, `also` joins them in the same deck.
 */
const SAUD_LINES: { instead: Partial<Record<ArGroup, readonly string[]>>; also: Partial<Record<ArGroup, readonly string[]>> } = {
  instead: {
    welcome: ['هلا سعود! درس حمد وكلماته ينطرونك، اختار درس.', 'يا هلا بالبطل! جمل وكلمات حلوة اليوم، من وين تبي تبدأ؟'],
    'test-intro': ['يا سعود، هذا اختبار تجريبي مثل ورقة المدرسة، يلا نبدأ من السؤال الأول!', 'جاهز يا بطل؟ نفس أسئلة الاختبار وبنفس الترتيب، يلا!'],
    'done-great': ['النجوم كلها لك يا سعود!', 'جولة تفرح الأهل، بيض الله ويهك يا بطل!'],
    'done-good': ['زين يا سعود! تعيدها وتصير أشطر.', 'كل جولة تتعلم أكثر يا بطل، نعيدها؟'],
  },
  also: {
    cheer: ['كفو يا سعود!', 'عفية عليك يا بطل!', 'شاطر يا سعود!', 'يا سلام عليك يا بطل العربي!', 'إنت نجم القراية يا سعود!', 'قريتها صح يا بطل!'],
    retry: ['قريبة يا سعود!', 'ولا يهمك يا بطل!'],
    'streak-3': ['ثلاثة صح يا سعود، كمل!'],
    'streak-5': ['خمسة ورا بعض يا بطل، ما شاء الله!'],
  },
}

const EDITION_LINES: Partial<Record<EditionId, typeof SAUD_LINES>> = { saud: SAUD_LINES }

export interface Line {
  text: string
  clip: string
}

/** Maryam's lines for a moment, as one edition says them. */
export function arLines(group: ArGroup, edition: EditionId = 'main'): Line[] {
  const shared = AR_LINES[group].map((text, n) => ({ text, clip: clip.ar(group, n) }))
  const own = EDITION_LINES[edition]
  if (!own) return shared
  const mine = (lines: readonly string[] = []) => lines.map((text, n) => ({ text, clip: `ar/ui/${edition}/${group}-${n + 1}` }))
  return own.instead[group] ? mine(own.instead[group]) : [...shared, ...mine(own.also[group])]
}

/** A spoken line as it is shown on screen. */
export function shown(text: string): string {
  return text.trim()
}

/** A question style's line set, with its first line as the one asked until a round picks. */
function voiced(group: LineGroup, before: string[] = []): Pick<Question, 'lines' | 'ask' | 'help'> {
  return { lines: group, ask: [...before, clip.line(group)], help: shown(ASK_LINES[group][0]) }
}

// ── Question builders ─────────────────────────────────────────────────────
type Extra = { difficulty: number }

const SKILLS: Record<Format, string[]> = {
  completion: ['comprehension', 'sentence_completion'],
  scene: ['comprehension', 'picture_meaning'],
  question: ['comprehension', 'text_recall'],
  same: ['word_recognition', 'visual_matching'],
  order: ['sentence_order', 'reading'],
  fill: ['sentence_completion', 'reading'],
  express: ['expression', 'sentence_completion'],
  rename: ['expression', 'sentence_building'],
  'plural-pic': ['vocabulary', 'plural'],
  'plural-word': ['vocabulary', 'plural'],
  synonym: ['vocabulary', 'synonym'],
  'odd-shape': ['rhetoric', 'shapes'],
  'like-shape': ['rhetoric', 'shapes'],
  'odd-one': ['rhetoric', 'categories'],
  find: ['pronouns', 'word_recognition'],
  pronoun: ['pronouns', 'grammar'],
  copy: ['handwriting', 'copying'],
}

function pickOne<T>(items: readonly T[], random: Random): T {
  return items[Math.floor(random() * items.length)] ?? items[0]!
}

/** `count` different items, in random order. */
function pickSome<T>(items: readonly T[], count: number, random: Random): T[] {
  const pool = [...items]
  const picked: T[] = []
  while (picked.length < count && pool.length > 0) picked.push(...pool.splice(Math.floor(random() * pool.length), 1))
  return picked
}

function base(key: string, topic: TopicId, kind: QuestionKind, format: Format, extra: Extra) {
  return { key: `${topic}:${key}`, topic, kind, format, options: [] as Option[], reveal: [] as string[], explain: [] as Spoken[], note: '', skills: SKILLS[format], ...extra }
}

/** A word to choose, in the reading font. */
const wordOption = (text: string, id = bare(text)): Option => ({ id, art: `txt:${text}`, label: bare(text) })
/** A picture to choose. */
const pictureOption = (id: string, art: ArtRef, label: string): Option => ({ id, art, label })

interface Picture {
  art: ArtRef
  label: string
}

const sentenceText = (id: SentenceId) => SENTENCES[id].text

/** 1a. «أختار التكملة الصحيحة»: the beginning of a sentence, and its ending among others. */
function completion(key: string, stem: StemId, answer: Picture | string, others: readonly (Picture | string)[], pick: number, reveal: string[], extra: Extra): Question {
  const option = (entry: Picture | string, n: number) => (typeof entry === 'string' ? wordOption(entry) : pictureOption(`p${n}`, entry.art, entry.label))
  const dress = (decoys: (Picture | string)[]): Dress => ({ options: [answer, ...decoys].map((entry) => option(entry, entry === answer ? 0 : 1 + others.indexOf(entry))) })
  const first = dress(others.slice(0, pick)).options!
  return {
    ...base(key, 'understand', 'pick', 'completion', extra),
    ...voiced('completion', [clip.stem(stem)]),
    focus: stem,
    prompt: `${STEMS[stem]} ${GAP}`,
    options: first,
    answer: first[0]!.id,
    reveal,
    explain: reveal,
    note: `${bare(STEMS[stem])} ${typeof answer === 'string' ? bare(answer) : answer.label}`,
    vary: others.length > pick ? (random) => dress(pickSome(others, pick, random)) : undefined,
  }
}

/** 1b. «الصورة المعبرة عن الدرس»: the lesson's sentences, and the picture that tells them. */
function scene(key: string, sentences: SentenceId[], right: Picture, wrong: readonly Picture[], extra: Extra): Question {
  const dress = (other: Picture): Dress => ({ options: [pictureOption('right', right.art, right.label), pictureOption('other', other.art, other.label)] })
  return {
    ...base(key, 'understand', 'pick', 'scene', extra),
    ...voiced('scene', sentences.map(clip.sentence)),
    focus: sentences[0],
    prompt: sentences.map(sentenceText).join(' '),
    ...(dress(wrong[0]!) as Required<Pick<Dress, 'options'>>),
    answer: 'right',
    reveal: sentences.map(clip.sentence),
    explain: sentences.map(clip.sentence),
    note: right.label,
    vary: (random) => dress(pickOne(wrong, random)),
  }
}

/** 1c. A question on the lesson's text, its answer among others. */
function question(key: string, stem: StemId, focus: SentenceId, answer: Picture | string, others: readonly (Picture | string)[], reveal: string[], extra: Extra): Question {
  const q = completion(key, stem, answer, others, 2, reveal, extra)
  return { ...q, ...voiced('question', [clip.stem(stem)]), format: 'question', skills: SKILLS.question, focus, prompt: STEMS[stem], note: `${bare(STEMS[stem])} ${typeof answer === 'string' ? bare(answer) : answer.label}` }
}

const LESSON_WORDS: WordId[] = ['maa', 'hamad', 'qalam', 'ana', 'amal', 'askunu', 'fi', 'bayt', 'said', 'nahnu']

/** 2a. «أصل كل كلمة بالكلمة المشابهة لها», as a choice: the same word, a look-alike, another word. */
function same(id: WordId, lookAlike: string, extra: Extra): Question {
  const word = WORDS[id]
  const near = LESSON_WORDS.filter((other) => other !== id)
  const dress = (other: WordId): Dress => ({ options: [wordOption(word.text, 'same'), wordOption(lookAlike, 'look'), wordOption(WORDS[other].text, 'other')] })
  return {
    ...base(`same-${id}`, 'sentences', 'pick', 'same', extra),
    ...voiced('same', [clip.word(id)]),
    focus: id,
    subject: `txt:${word.text}`,
    ...(dress(near[0]!) as Required<Pick<Dress, 'options'>>),
    answer: 'same',
    reveal: [clip.word(id)],
    explain: [clip.word(id)],
    note: bare(word.text),
    vary: (random) => dress(pickOne(near, random)),
  }
}

/** 2b. «أرتب – أكتب – أقرأ»: the words of a sentence, shuffled, to tap in order. */
function order(id: SentenceId, extra: Extra, own?: { topic: TopicId; format: Format; instruction: string }): Question {
  const words = sentenceText(id).split(' ')
  return {
    ...base(`order-${id}`, own?.topic ?? 'sentences', 'order', own?.format ?? 'order', extra),
    ...voiced('order'),
    ...(own ? { instruction: own.instruction } : {}),
    focus: id,
    words,
    answer: words.map((word) => bare(word.replace(/\.$/, ''))).join(' '),
    reveal: [clip.sentence(id)],
    explain: [clip.sentence(id)],
    note: sentenceText(id),
  }
}

/** 2c. «أكمل – أقرأ»: a lesson sentence with one word missing, and its picture. */
function fill(key: string, id: SentenceId, gap: number, decoys: string[], picture: ArtRef, extra: Extra): Question {
  const words = sentenceText(id).split(' ')
  const right = words[gap]!.replace(/\.$/, '')
  const prompt = words.map((word, n) => (n === gap ? (word.endsWith('.') ? `${GAP}.` : GAP) : word)).join(' ')
  return {
    ...base(`fill-${key}`, 'sentences', 'pick', 'fill', extra),
    ...voiced('fill'),
    focus: id,
    prompt,
    subject: picture,
    options: [wordOption(right, 'right'), ...decoys.map((text, n) => wordOption(text, `w${n + 1}`))],
    answer: 'right',
    reveal: [clip.sentence(id)],
    explain: [clip.sentence(id)],
    note: sentenceText(id),
  }
}

/** The things Hamad may hold on page 220, each with its word. */
const HELD: { word: WordId; sentence: SentenceId; art: ArtRef }[] = [
  { word: 'qalam', sentence: 'maa-hamad-qalam', art: 'scene:👦|✏️' },
  { word: 'kitab', sentence: 'maa-hamad-kitab', art: 'scene:👦|📕' },
  { word: 'kura', sentence: 'maa-hamad-kura', art: 'scene:👦|⚽' },
  { word: 'alam', sentence: 'maa-hamad-alam', art: 'scene:👦|🇰🇼' },
  { word: 'haqiba', sentence: 'maa-hamad-haqiba', art: 'scene:👦|🎒' },
]

/** «التعبير» (page 220), «أكمل – أقرأ: مع حمد ……»: the picture says which word ends the sentence. */
function express(word: WordId, extra: Extra): Question {
  const held = HELD.find((entry) => entry.word === word)!
  const others = HELD.filter((entry) => entry !== held).map((entry) => entry.word)
  const dress = (decoys: WordId[]): Dress => ({ options: [wordOption(WORDS[word].text, 'right'), ...decoys.map((id) => wordOption(WORDS[id].text, id))] })
  return {
    ...base(`fill-${word}`, 'expression', 'pick', 'express', extra),
    ...voiced('express'),
    focus: held.sentence,
    prompt: `مَعَ حَمَدٍ ${GAP}.`,
    subject: held.art,
    ...(dress(others.slice(0, 2)) as Required<Pick<Dress, 'options'>>),
    answer: 'right',
    reveal: [clip.sentence(held.sentence)],
    explain: [clip.sentence(held.sentence)],
    note: sentenceText(held.sentence),
    vary: (random) => dress(pickSome(others, 2, random)),
  }
}

/** «التعبير» (page 220), «أستبدل باسم حمد اسمي»: the lesson's sentence, with the child's name for Hamad's. */
function rename(key: string, from: SentenceId, to: SentenceId, picture: ArtRef, extra: Extra): Question {
  const words = sentenceText(to).split(' ')
  return {
    ...base(`name-${key}`, 'expression', 'pick', 'rename', extra),
    ...voiced('rename', [clip.sentence(from)]),
    focus: to,
    prompt: [words[0], GAP, ...words.slice(2)].join(' '),
    subject: picture,
    options: [wordOption(WORDS.saud.text, 'right'), wordOption(WORDS.hamad.text, 'hamad'), wordOption('أَمَلَ', 'amal')],
    answer: 'right',
    reveal: [clip.sentence(to)],
    explain: [clip.sentence(to)],
    note: sentenceText(to),
  }
}

/** 3a. «جمع كلمة (قلم)»: one, or a group (the book's two pictures). */
function pluralPicture(key: 'qalam' | 'bayt', art: string, plural: WordId, extra: Extra): Question {
  const stem: StemId = key === 'qalam' ? 'plural-qalam' : 'plural-bayt'
  return {
    ...base(`plural-${key}`, 'vocab', 'pick', 'plural-pic', extra),
    ...voiced('plural', [clip.stem(stem)]),
    focus: key,
    prompt: `جَمْعُ كَلِمَةِ (${WORDS[key].text.replace(/[ٌٍ]$/, 'ٌ')}):`,
    options: [pictureOption('many', `many:${art}`, bare(WORDS[plural].text)), pictureOption('one', art, bare(WORDS[key].text))],
    answer: 'many',
    reveal: [clip.word(plural)],
    explain: [clip.stem(stem), clip.word(plural)],
    note: `${bare(WORDS[key].text)} ← ${bare(WORDS[plural].text)}`,
  }
}

/** 3b. «أصل كلمة (قلم) بجمعها المناسب», as a choice. */
function pluralWord(key: 'qalam' | 'bayt', plural: WordId, decoys: string[], extra: Extra): Question {
  const q = pluralPicture(key, '', plural, extra)
  return {
    ...q,
    key: `vocab:plural-${key}-word`,
    format: 'plural-word',
    options: [wordOption(WORDS[plural].text, 'right'), ...decoys.map((text, n) => wordOption(text, `w${n + 1}`))],
    answer: 'right',
  }
}

/** 3c. «مرادف كلمة (أسكن)». */
function synonym(extra: Extra): Question {
  const others = ['أَلْعَبُ', 'أَكْتُبُ', 'أَرْسُمُ']
  const dress = (decoys: string[]): Dress => ({ options: [wordOption(WORDS.aishu.text, 'right'), ...decoys.map((text) => wordOption(text))] })
  return {
    ...base('synonym-askunu', 'vocab', 'pick', 'synonym', extra),
    ...voiced('synonym', [clip.stem('synonym')]),
    focus: 'askunu',
    prompt: 'مُرَادِفُ كَلِمَةِ (أَسْكُنُ):',
    ...(dress(others.slice(0, 2)) as Required<Pick<Dress, 'options'>>),
    answer: 'right',
    reveal: [clip.word('aishu')],
    explain: [clip.stem('synonym'), clip.word('aishu')],
    note: 'أسكن = أعيش',
    vary: (random) => dress(pickSome(others, 2, random)),
  }
}

/** 4a. «أحوط الشكل المختلف»: four smiling shapes, one of another shape (page 211). */
function oddShape(same: ShapeKind, odd: ShapeKind, extra: Extra): Question {
  const dress = (random?: Random): Dress => {
    const spot = random ? Math.floor(random() * 4) : 3
    return { options: [0, 1, 2, 3].map((n) => pictureOption(n === spot ? 'odd' : `s${n}`, `face:${n === spot ? odd : same}`, n === spot ? SHAPES[odd].name : SHAPES[same].name)) }
  }
  return {
    ...base(`shape-${odd}-in-${same}`, 'rhetoric', 'pick', 'odd-shape', extra),
    ...voiced('odd'),
    focus: `shape-${same}`,
    ...(dress() as Required<Pick<Dress, 'options'>>),
    answer: 'odd',
    reveal: [clip.shape(odd)],
    explain: [clip.shape(odd)],
    note: `${SHAPES[odd].name} يختلف عن ${SHAPES[same].name}`,
    vary: (random) => dress(random),
  }
}

/** Everyday things by their shape (page 211: the ball, the window, the set square, the notebook). */
const BY_SHAPE: Partial<Record<ShapeKind, Picture[]>> = {
  circle: [
    { art: '⚽', label: 'كرة' },
    { art: '🍪', label: 'بسكويتة' },
    { art: '🕐', label: 'ساعة' },
    { art: '🍩', label: 'دونات' },
  ],
  square: [{ art: '🪟', label: 'شباك' }],
  triangle: [
    { art: '📐', label: 'مسطرة مثلثة' },
    { art: '🍕', label: 'قطعة بيتزا' },
  ],
  rectangle: [
    { art: '🚪', label: 'باب' },
    { art: '📱', label: 'هاتف' },
    { art: '💵', label: 'نقود' },
  ],
}

/** 4b. «أصل بين الأشكال المتشابهة» / «ألون الصور المشابهة لشكل الـ ■», as a choice. */
function likeShape(kind: ShapeKind, extra: Extra): Question {
  // A square and an oblong are not told apart here: they never stand against each other.
  const kin = (a: ShapeKind, b: ShapeKind) => a === b || (['square', 'rectangle'].includes(a) && ['square', 'rectangle'].includes(b))
  const others = (Object.keys(BY_SHAPE) as ShapeKind[]).filter((other) => !kin(other, kind))
  const dress = (random?: Random): Dress => {
    const own = BY_SHAPE[kind]!
    const right = random ? pickOne(own, random) : own[0]!
    const shapes = random ? pickSome(others, 2, random) : others.slice(0, 2)
    const wrong = shapes.map((other) => (random ? pickOne(BY_SHAPE[other]!, random) : BY_SHAPE[other]![0]!))
    return {
      options: [pictureOption('right', right.art, right.label), ...wrong.map((entry, n) => pictureOption(`w${n + 1}`, entry.art, entry.label))],
      note: `${right.label} شكلها مثل ${SHAPES[kind].name}`,
    }
  }
  const first = dress()
  return {
    ...base(`like-${kind}`, 'rhetoric', 'pick', 'like-shape', extra),
    ...voiced('like-shape', [clip.shape(kind)]),
    focus: `shape-${kind}`,
    subject: `shape:${kind}`,
    prompt: SHAPES[kind].shown,
    options: first.options!,
    answer: 'right',
    reveal: [clip.shape(kind)],
    explain: [clip.shape(kind)],
    note: first.note!,
    vary: (random) => dress(random),
  }
}

interface Group {
  id: string
  /** What the group is, for the feedback. */
  name: string
  members: Picture[]
  odd: Picture[]
  instruction?: string
}

/** 4c. Three of a group and one that does not belong (pages 227: the room, the school bag, the chairs). */
const GROUPS: Group[] = [
  {
    id: 'room',
    name: 'الغرفة',
    instruction: 'ألاحظ – أميز الشيء الذي لا ينتمي إلى الغرفة',
    members: [
      { art: '🛏️', label: 'سرير' },
      { art: '🕰️', label: 'ساعة' },
      { art: '📚', label: 'كتب' },
      { art: '🪑', label: 'كرسي' },
      { art: '💡', label: 'مصباح' },
    ],
    odd: [
      { art: '🐴', label: 'حصان' },
      { art: '🐄', label: 'بقرة' },
      { art: '🐪', label: 'جمل' },
    ],
  },
  {
    id: 'school',
    name: 'أدوات المدرسة',
    members: [
      { art: '✏️', label: 'قلم' },
      { art: '📕', label: 'كتاب' },
      { art: '📏', label: 'مسطرة' },
      { art: '🖍️', label: 'ألوان' },
      { art: '✂️', label: 'مقص' },
      { art: '🎒', label: 'حقيبة' },
    ],
    odd: [
      { art: '🧸', label: 'دمية' },
      { art: '🍌', label: 'موز' },
      { art: '🐟', label: 'سمكة' },
    ],
  },
  {
    id: 'fruit',
    name: 'الفواكه',
    members: [
      { art: '🍎', label: 'تفاحة' },
      { art: '🍌', label: 'موز' },
      { art: '🍇', label: 'عنب' },
      { art: '🍊', label: 'برتقالة' },
      { art: '🍓', label: 'فراولة' },
      { art: '🍉', label: 'بطيخ' },
    ],
    odd: [
      { art: '🚗', label: 'سيارة' },
      { art: '🧦', label: 'جوارب' },
      { art: '✏️', label: 'قلم' },
    ],
  },
  {
    id: 'animals',
    name: 'الحيوانات',
    members: [
      { art: '🐱', label: 'قطة' },
      { art: '🐶', label: 'كلب' },
      { art: '🐰', label: 'أرنب' },
      { art: '🐮', label: 'بقرة' },
      { art: '🐑', label: 'خروف' },
      { art: '🐔', label: 'دجاجة' },
    ],
    odd: [
      { art: '🍎', label: 'تفاحة' },
      { art: '🚌', label: 'حافلة' },
      { art: '🪑', label: 'كرسي' },
    ],
  },
  {
    id: 'vehicles',
    name: 'وسائل النقل',
    members: [
      { art: '🚗', label: 'سيارة' },
      { art: '🚌', label: 'حافلة' },
      { art: '✈️', label: 'طائرة' },
      { art: '🚂', label: 'قطار' },
      { art: '🚢', label: 'سفينة' },
    ],
    odd: [
      { art: '🌳', label: 'شجرة' },
      { art: '🍌', label: 'موز' },
      { art: '🐱', label: 'قطة' },
    ],
  },
  {
    id: 'clothes',
    name: 'الملابس',
    members: [
      { art: '👕', label: 'قميص' },
      { art: '👖', label: 'بنطلون' },
      { art: '👗', label: 'فستان' },
      { art: '🧦', label: 'جوارب' },
      { art: '🧢', label: 'قبعة' },
      { art: '🧥', label: 'معطف' },
    ],
    odd: [
      { art: '🥕', label: 'جزر' },
      { art: '⚽', label: 'كرة' },
      { art: '🐟', label: 'سمكة' },
    ],
  },
  {
    id: 'sea',
    name: 'حيوانات البحر',
    members: [
      { art: '🐟', label: 'سمكة' },
      { art: '🐬', label: 'دلفين' },
      { art: '🐙', label: 'أخطبوط' },
      { art: '🦀', label: 'سلطعون' },
      { art: '🐳', label: 'حوت' },
    ],
    odd: [
      { art: '🐪', label: 'جمل' },
      { art: '🦁', label: 'أسد' },
      { art: '🐔', label: 'دجاجة' },
    ],
  },
  {
    id: 'kitchen',
    name: 'أدوات المطبخ',
    members: [
      { art: '🍳', label: 'مقلاة' },
      { art: '🥄', label: 'ملعقة' },
      { art: '🍴', label: 'شوكة وسكين' },
      { art: '🍽️', label: 'صحن' },
      { art: '🫖', label: 'إبريق' },
    ],
    odd: [
      { art: '⚽', label: 'كرة' },
      { art: '🧸', label: 'دمية' },
      { art: '🚗', label: 'سيارة' },
    ],
  },
]

function oddOne(group: Group, extra: Extra): Question {
  const dress = (random?: Random): Dress => {
    const members = random ? pickSome(group.members, 3, random) : group.members.slice(0, 3)
    const odd = random ? pickOne(group.odd, random) : group.odd[0]!
    return {
      options: [pictureOption('odd', odd.art, odd.label), ...members.map((entry, n) => pictureOption(`m${n + 1}`, entry.art, entry.label))],
      note: `${odd.label} لا ينتمي إلى ${group.name}`,
    }
  }
  const first = dress()
  return {
    ...base(`group-${group.id}`, 'rhetoric', 'pick', 'odd-one', extra),
    ...voiced('odd'),
    instruction: group.instruction,
    focus: group.id,
    options: first.options!,
    answer: 'odd',
    note: first.note!,
    vary: (random) => dress(random),
  }
}

/** 5a. «أقرأ – أحوط كلمة (أنا)» (page 236) and «أقرأ – أظلل كلمة (نحن)» (page 253). */
function find(id: 'ana' | 'nahnu', instruction: string, decoys: string[], extra: Extra): Question {
  const word = WORDS[id]
  return {
    ...base(`find-${id}`, 'pronouns', 'pick', 'find', extra),
    ...voiced('same', [clip.word(id)]),
    instruction,
    focus: id,
    options: [wordOption(word.text, 'right'), ...decoys.map((text, n) => wordOption(text, `w${n + 1}`))],
    answer: 'right',
    reveal: [clip.word(id)],
    explain: [clip.word(id)],
    note: bare(word.text),
  }
}

/** 5b. «أختار – أكمل الجملة بالكلمة المناسبة» (pages 236 and 253): أنا or نحن, by its picture. */
function pronoun(id: SentenceId, picture: ArtRef, extra: Extra): Question {
  const words = sentenceText(id).split(' ')
  const right = bare(words[0]!) === 'أنا' ? 'ana' : 'nahnu'
  return {
    ...base(id, 'pronouns', 'pick', 'pronoun', extra),
    ...voiced('pronoun'),
    focus: id,
    prompt: [GAP, ...words.slice(1)].join(' '),
    subject: picture,
    options: [wordOption(WORDS.ana.text, 'ana'), wordOption(WORDS.nahnu.text, 'nahnu')],
    answer: right,
    reveal: [clip.sentence(id)],
    explain: [clip.word(right), clip.sentence(id)],
    note: sentenceText(id),
  }
}

/** 6. «أكتب»: write over the grey sentence with a finger. */
function copy(id: SentenceId, extra: Extra, instruction?: string): Question {
  return {
    ...base(id, 'handwriting', 'trace', 'copy', extra),
    ...voiced('copy', [clip.sentence(id)]),
    ...(instruction ? { instruction } : {}),
    focus: id,
    text: sentenceText(id),
    answer: sentenceText(id),
    reveal: [clip.sentence(id)],
    explain: [clip.sentence(id)],
    note: sentenceText(id),
  }
}

const d = (difficulty: number): Extra => ({ difficulty })

// The lessons' two people and their pictures.
const HAMAD_PEN: Picture = { art: 'scene:👦|✏️', label: 'حمد ومعه قلم' }
const AMAL_HOUSE: Picture = { art: 'scene:👧|🏠', label: 'أمل عند بيتها' }

export const QUESTIONS: Question[] = [
  // 1. الفهم والاستيعاب: pages 208 and 224, and the lessons' questions (pages 207 and 223)
  completion(
    'writing',
    'writing',
    { art: '✏️', label: 'قلم' },
    [
      { art: '✂️', label: 'مقص' },
      { art: '🎒', label: 'حقيبة' },
      { art: '🧸', label: 'دمية' },
      { art: '⚽', label: 'كرة' },
      { art: '🍎', label: 'تفاحة' },
    ],
    3,
    [clip.stem('writing'), clip.word('qalam')],
    d(25),
  ),
  completion('amal-house', 'amal-house', 'سَعِيدٍ', ['كَبِيرٍ', 'نَظِيفٍ'], 2, [clip.stem('amal-house'), clip.word('said')], d(40)),
  scene('lesson-1', ['maa-hamad-qalam'], HAMAD_PEN, [
    { art: 'scene:👦|🇰🇼', label: 'حمد ومعه علم' },
    { art: 'scene:👦|⚽', label: 'حمد ومعه كرة' },
    { art: 'scene:👦|🎈', label: 'حمد ومعه بالون' },
  ], d(20)),
  scene('lesson-2', ['ana-amal', 'askunu'], AMAL_HOUSE, [
    { art: 'scene:👧|🌳', label: 'أمل في الحديقة' },
    { art: 'scene:👧|🏫', label: 'أمل في المدرسة' },
    { art: 'scene:👧|🏖️', label: 'أمل على البحر' },
  ], d(20)),
  question('hamad-holds', 'hamad-holds', 'maa-hamad-qalam', { art: '✏️', label: 'قلم' }, [
    { art: '🇰🇼', label: 'علم' },
    { art: '⚽', label: 'كرة' },
  ], [clip.sentence('maa-hamad-qalam')], d(25)),
  question('amal-lives', 'amal-lives', 'askunu', { art: '🏠', label: 'في بيت' }, [
    { art: '🌳', label: 'في حديقة' },
    { art: '🏫', label: 'في مدرسة' },
  ], [clip.sentence('askunu')], d(30)),
  question('who-pen', 'who-pen', 'maa-hamad-qalam', 'حَمَدٍ', ['أَمَلَ', 'أَنَسٍ'], [clip.sentence('maa-hamad-qalam')], d(35)),
  question('who-house', 'who-house', 'askunu', 'أَمَلُ', ['حَمَدٌ', 'أَنَسٌ'], [clip.sentence('ana-amal'), clip.sentence('askunu')], d(35)),

  // 2. The same word (pages 208 and 224, with a look-alike), the words in order (209, 225),
  //    the missing word (209, 225)
  same('maa', 'مَعًا', d(35)),
  same('hamad', 'حَامِدٍ', d(40)),
  same('qalam', 'عَلَمٌ', d(40)),
  same('ana', 'أَنْتَ', d(40)),
  same('amal', 'أَكَلَ', d(40)),
  same('askunu', 'يَسْكُنُ', d(45)),
  same('fi', 'فِيلٌ', d(35)),
  same('bayt', 'بِنْتٍ', d(45)),
  same('said', 'بَعِيدٍ', d(45)),
  same('nahnu', 'نَحْلٌ', d(45)),
  order('maa-hamad-qalam', d(30)),
  order('askunu', d(40)),
  order('ana-askunu', d(50)),
  order('nahnu-usra', d(35)),
  order('ana-usaidu', d(35)),
  order('nahnu-nalabu', d(45)),
  fill('qalam', 'maa-hamad-qalam', 2, ['فِي', 'أَسْكُنُ'], HAMAD_PEN.art, d(25)),
  fill('hamad', 'maa-hamad-qalam', 1, ['فِي', 'أَنَا'], HAMAD_PEN.art, d(35)),
  fill('maa', 'maa-hamad-qalam', 0, ['أَنَا', 'بَيْتٌ'], HAMAD_PEN.art, d(40)),
  fill('amal', 'ana-amal', 1, ['فِي', 'مَعَ'], 'scene:👧|👋', d(25)),
  fill('bayt', 'askunu', 2, ['أَنَا', 'مَعَ'], AMAL_HOUSE.art, d(35)),
  fill('said', 'askunu', 3, ['فِي', 'أَنَا'], AMAL_HOUSE.art, d(40)),
  fill('askunu', 'askunu', 0, ['مَعَ', 'فِي'], AMAL_HOUSE.art, d(45)),

  // 3. الحصيلة اللغوية: the plural of قلم (page 210) and بيت (page 226), the synonym of أسكن (226)
  pluralPicture('qalam', '✏️', 'aqlam', d(20)),
  pluralPicture('bayt', '🏠', 'buyut', d(20)),
  pluralWord('qalam', 'aqlam', ['أَعْلَامٌ', 'قَلَمٌ'], d(40)),
  pluralWord('bayt', 'buyut', ['بَيْتٌ', 'بَنَاتٌ'], d(40)),
  synonym(d(45)),

  // 4. البلاغة: the different shape and the like shapes (page 211), what does not belong (227)
  oddShape('circle', 'oval', d(35)),
  oddShape('square', 'triangle', d(20)),
  oddShape('triangle', 'circle', d(20)),
  oddShape('circle', 'square', d(25)),
  oddShape('square', 'rectangle', d(45)),
  likeShape('circle', d(25)),
  likeShape('square', d(35)),
  likeShape('triangle', d(30)),
  likeShape('rectangle', d(35)),
  ...GROUPS.map((group) => oddOne(group, d(group.id === 'room' ? 30 : 25))),

  // 5. السلامة اللغوية: أنا (page 236) and نحن (page 253)
  find('ana', 'أقرأ – أحوط كلمة (أنا)', ['أَمَلُ', 'نَحْنُ', 'أَنْتَ'], d(30)),
  find('nahnu', 'أقرأ – أظلل كلمة (نحن)', ['نَحْتٌ', 'لَحْنٌ', 'نَحْلٌ'], d(45)),
  pronoun('nahnu-usra', 'scene:👨👩👧|🏠', d(30)),
  pronoun('ana-usaidu', 'scene:👧|🧹', d(40)),
  pronoun('ana-unazzifu', 'scene:🧒|🪥', d(35)),
  pronoun('ana-askunu', AMAL_HOUSE.art, d(35)),
  pronoun('nahnu-nalabu', 'scene:👧👦|⚽', d(35)),
  pronoun('nahnu-nakulu', 'scene:👨👩👧|🍽️', d(35)),
  pronoun('nahnu-nadhhabu', 'scene:👧👦|🏫', d(40)),
  pronoun('nahnu-nuhibbu', 'scene:👧👦|🇰🇼', d(40)),
  pronoun('ana-aqrau', 'scene:🧒|📖', d(30)),
  pronoun('ana-ashrabu', 'scene:🧒|🥛', d(30)),
  pronoun('ana-aktubu', 'scene:🧒|✏️', d(35)),

  // 6. «أكتب»: the lessons' sentences (pages 209 and 225) and the language pages' (236, 253)
  copy('maa-hamad-qalam', d(30)),
  copy('ana-amal', d(25)),
  copy('askunu', d(45)),
  copy('nahnu-usra', d(40)),
  copy('ana-usaidu', d(40)),
]

// ── سعود's edition ────────────────────────────────────────────────────────
// His card's pages only. Questions shared with the main edition keep their keys; the ones made
// for him (page 220, and his name in the lesson's sentence) have keys of their own.
const SAUD_SHARED = new Set([
  // الفهم والاستيعاب, pages 208–209: the first lesson only
  'understand:writing',
  'understand:lesson-1',
  'understand:hamad-holds',
  'understand:who-pen',
  'sentences:same-maa',
  'sentences:same-hamad',
  'sentences:same-qalam',
  'sentences:order-maa-hamad-qalam',
  'sentences:fill-qalam',
  'sentences:fill-hamad',
  'sentences:fill-maa',
  // الحصيلة اللغوية, page 226 (the card names the plural of بيت)
  'vocab:plural-bayt',
  'vocab:plural-bayt-word',
  'vocab:synonym-askunu',
  // «أكتب»: pages 209, 236 and 253
  'handwriting:maa-hamad-qalam',
  'handwriting:ana-usaidu',
  'handwriting:nahnu-usra',
])

/** البلاغة on page 227 is what does not belong (the shapes are page 211); السلامة اللغوية is whole, but for the second lesson's own sentence. */
const inSaudCard = (question: Question): boolean =>
  SAUD_SHARED.has(question.key) ||
  (question.topic === 'rhetoric' && question.format === 'odd-one') ||
  (question.topic === 'pronouns' && question.key !== 'pronouns:ana-askunu')

const RENAME_THEN_ORDER = 'أستبدل باسم حمد اسمي، ثم أرتب الجملة'
const RENAME_THEN_WRITE = 'أستبدل باسم حمد اسمي، ثم أعيد كتابة الجملة'

const SAUD_OWN: Question[] = [
  // التعبير, page 220
  express('qalam', d(20)),
  express('kitab', d(25)),
  express('kura', d(25)),
  express('alam', d(35)),
  express('haqiba', d(30)),
  rename('qalam', 'maa-hamad-qalam', 'maa-saud-qalam', 'scene:🙋‍♂️|✏️', d(35)),
  rename('kitab', 'maa-hamad-kitab', 'maa-saud-kitab', 'scene:🙋‍♂️|📕', d(35)),
  order('maa-saud-qalam', d(40), { topic: 'expression', format: 'rename', instruction: RENAME_THEN_ORDER }),
  copy('maa-saud-qalam', d(35), RENAME_THEN_WRITE),
]

const SAUD_TOPICS: Topic[] = [
  { id: 'understand', title: 'الفهم والاستيعاب', card: 'ص ٢٠٨ و٢٠٩', art: ['👦', '✏️'] },
  { id: 'sentences', title: 'الكلمات والجمل', card: 'أصل – أرتب – أكمل · ص ٢٠٨ و٢٠٩', art: ['🧩', '📝'] },
  { id: 'expression', title: 'التعبير', card: 'ص ٢٢٠', art: ['📕', '💬'] },
  { id: 'vocab', title: 'الحصيلة اللغوية', card: 'ص ٢٢٦', art: ['🏘️', '🏠'] },
  { id: 'rhetoric', title: 'البلاغة', card: 'ص ٢٢٧', art: ['🛏️', '🐴'] },
  { id: 'pronouns', title: 'السلامة اللغوية', card: 'أنا ونحن · ص ٢٣٦ و٢٥٣', art: ['🙋', '👫'] },
  { id: 'handwriting', title: 'أكتب بخط جميل', card: 'جمل الدروس', art: ['📒', '✏️'] },
]

/** One published copy of the site: a Hub quiz with its own lessons, questions and mock test. */
export interface Edition {
  id: EditionId
  quizId: string
  /** The Hub's name for it. */
  title: string
  /** Its page under the site's address. */
  path: string
  /** The school card's pages, under the home screen's heading. */
  pages: string
  topics: Topic[]
  questions: Question[]
  /** The mock test: one question of any of these styles per place, in the paper's order. */
  test: Format[][]
  /** Questions in a lesson's round, where it is not the usual eight. */
  rounds: Partial<Record<TopicId, number>>
  /** Layla reads each word choice aloud after the question, while its tile lights up. */
  readsChoices: boolean
}

export const EDITIONS: Record<EditionId, Edition> = {
  main: {
    id: 'main',
    quizId: QUIZ_ID,
    title: 'اللغة العربية - الأول الابتدائي',
    path: '',
    pages: 'الدرس الأول ص ٢٠٦–٢١١ · الدرس الثاني ص ٢٢٢–٢٢٧ · السلامة اللغوية ص ٢٣٦ و٢٥٣',
    topics: TOPICS,
    questions: QUESTIONS,
    test: [
      ['completion'],
      ['scene'],
      ['question'],
      ['same'],
      ['order'],
      ['fill'],
      ['plural-pic', 'plural-word'],
      ['synonym'],
      ['odd-shape', 'like-shape'],
      ['odd-one'],
      ['find'],
      ['pronoun'],
      ['pronoun'],
      ['copy'],
    ],
    // Copying a sentence takes a while: a writing round is shorter. The vocabulary pages hold five questions.
    rounds: { handwriting: 4, vocab: 5 },
    readsChoices: false,
  },
  saud: {
    id: 'saud',
    quizId: 'arabic-grade1-saud',
    title: 'اللغة العربية - سعود',
    path: 'saud/',
    pages: 'الدرس الأول ص ٢٠٨ و٢٠٩ و٢٢٠ · الدرس الثاني ص ٢٢٦ و٢٢٧ و٢٣٦ · الدرس الثالث ص ٢٥٣',
    topics: SAUD_TOPICS,
    questions: [...QUESTIONS.filter(inSaudCard), ...SAUD_OWN].sort(
      (a, b) => SAUD_TOPICS.findIndex((topic) => topic.id === a.topic) - SAUD_TOPICS.findIndex((topic) => topic.id === b.topic),
    ),
    test: [
      ['completion'],
      ['scene'],
      ['question'],
      ['same'],
      ['order'],
      ['fill'],
      ['express'],
      ['rename'],
      ['plural-pic', 'plural-word'],
      ['synonym'],
      ['odd-one'],
      ['find'],
      ['pronoun'],
      ['pronoun'],
      ['copy'],
    ],
    rounds: { handwriting: 4 },
    // The user's request, 6 December 2026: where the choices are words, read them to him.
    readsChoices: true,
  },
}

// ── Reading the word choices aloud ────────────────────────────────────────
/** Layla's clip of a word choice, by its letters: the same word with another ending is the same clip. */
export function choiceClip(text: string): string | undefined {
  const word = [...Object.values(WORDS), ...Object.values(CHOICE_WORDS)].find((entry) => bare(entry.text) === bare(text))
  return word ? `fs/word/${word.id}` : undefined
}

/** The question with its word choices read aloud: pictures and shapes stay silent. */
export function readChoices(question: Question): Question {
  const read = (option: Option): Option => {
    const said = option.art.startsWith('txt:') ? choiceClip(option.art.slice(4)) : undefined
    return said ? { ...option, clip: said } : option
  }
  return { ...question, options: question.options.map(read) }
}

/** Cheers for any question. */
export function cheers(edition: EditionId = 'main'): Line[] {
  return arLines('cheer', edition)
}

/** Kind words after a wrong choice. */
export function retries(edition: EditionId = 'main'): Line[] {
  return arLines('retry', edition)
}

export const CHEERS: Line[] = cheers()

const OWN_CHEERS: Record<TopicId, ArGroup> = {
  understand: 'cheer-understand',
  sentences: 'cheer-sentences',
  expression: 'cheer-sentences',
  vocab: 'cheer-vocab',
  rhetoric: 'cheer-rhetoric',
  pronouns: 'cheer-pronouns',
  handwriting: 'cheer-trace',
}

/** Cheers made for this lesson's questions. */
export function ownCheers(question: Pick<Question, 'topic'>): Line[] {
  return arLines(OWN_CHEERS[question.topic])
}

/** The streak cheers, by how many right answers ran. */
export function streaks(edition: EditionId = 'main'): Record<number, Line[]> {
  return { 3: arLines('streak-3', edition), 5: arLines('streak-5', edition) }
}

export interface AudioCue {
  id: string
  text: string
  /** `ar` Kuwaiti (Maryam, no diacritics), `fs` standard Arabic (Layla, with diacritics). */
  voice: 'ar' | 'fs'
}

export function bare(text: string): string {
  return text.replace(/[ً-ْٰ]/g, '')
}

function groupCues<G extends string>(lines: Record<G, readonly string[]>, id: (group: G, n: number) => string): AudioCue[] {
  return (Object.keys(lines) as G[]).flatMap((group) => lines[group].map((text, n) => ({ id: id(group, n), text: bare(text), voice: 'ar' as const })))
}

export function audioCues(): AudioCue[] {
  const fs = (id: string, text: string): AudioCue => ({ id, text, voice: 'fs' })
  return [
    ...(Object.keys(WORDS) as WordId[]).map((id) => fs(clip.word(id), `${WORDS[id].spoken}.`)),
    ...Object.values(CHOICE_WORDS).map((word) => fs(`fs/word/${word.id}`, `${word.spoken}.`)),
    ...(Object.keys(SHAPES) as ShapeKind[]).map((kind) => fs(clip.shape(kind), `${SHAPES[kind].spoken}.`)),
    ...(Object.keys(SENTENCES) as SentenceId[]).map((id) => fs(clip.sentence(id), SENTENCES[id].text)),
    ...(Object.keys(STEMS) as StemId[]).map((id) => fs(clip.stem(id), STEMS[id])),
    ...groupCues(ASK_LINES, clip.line),
    ...groupCues(AR_LINES, clip.ar),
    // The lines one edition says for itself.
    ...(Object.keys(EDITION_LINES) as EditionId[]).flatMap((edition) =>
      (Object.keys(AR_LINES) as ArGroup[]).flatMap((group) =>
        arLines(group, edition)
          .filter((line) => line.clip.startsWith(`ar/ui/${edition}/`))
          .map((line) => ({ id: line.clip, text: bare(line.text), voice: 'ar' as const })),
      ),
    ),
  ]
}

/** Every clip of one of Maryam's line sets. */
export function lineClips(group: LineGroup): string[] {
  return ASK_LINES[group].map((_, n) => clip.line(group, n))
}

/** Every clip a question can play in any of its draws, with any of its lines. */
function questionClips(question: Question): string[] {
  const clips = [...question.ask, ...question.reveal, ...question.options.flatMap((option) => (option.clip ? [option.clip] : []))]
  clips.push(...lineClips(question.lines))
  for (const item of question.explain) clips.push(...(typeof item === 'string' ? [item] : arLines(item.line).map((line) => line.clip)))
  return clips
}

/** Every clip a round needs, so it can be loaded before the first question. */
export function roundClips(questions: Question[], edition: EditionId = 'main'): string[] {
  const moments: ArGroup[] = ['trace-again', 'review', 'retry', 'part-1', 'part-2', 'part-3', 'part-4', 'part-5', 'part-6']
  return [
    ...new Set([
      ...questions.flatMap(questionClips),
      ...moments.flatMap((group) => arLines(group, edition).map((line) => line.clip)),
      ...[...cheers(edition), ...questions.flatMap(ownCheers), ...Object.values(streaks(edition)).flat()].map((line) => line.clip),
      ...[...arLines('done-great', edition), ...arLines('done-good', edition)].map((line) => line.clip),
    ]),
  ]
}

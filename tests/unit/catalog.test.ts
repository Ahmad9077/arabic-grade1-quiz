import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  AR_LINES,
  ASK_LINES,
  CHOICE_WORDS,
  EDITIONS,
  FORMATS,
  GAP,
  QUESTIONS,
  QUIZ_ID,
  SENTENCES,
  TOPICS,
  WORDS,
  arLines,
  audioCues,
  bare,
  choiceClip,
  readChoices,
  roundClips,
  type ArGroup,
  type Question,
} from '../../src/data/catalog'
import { buildPractice, buildTest, dressQuestion, practiceSize, questionsFor, scrambleWords } from '../../src/domain/round'
import OTHER_QUIZ_LINES from './other-quiz-lines.json'

const DIACRITICS = /[ً-ْٰ]/
/** The card's pages: lesson one, lesson two, and the two language pages. */
const CARD_PAGES = (page: number) => (page >= 206 && page <= 211) || (page >= 222 && page <= 227) || page === 236 || page === 253

function seeded(seed: number) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

/** Every question as it can come up: its first draw and many random ones. */
const DRESSED: Question[] = QUESTIONS.flatMap((q) => [q, ...Array.from({ length: 40 }, (_, n) => dressQuestion(q, seeded(n + 11)))])
const byFormat = (format: Question['format']) => DRESSED.filter((q) => q.format === format)
const textOf = (art: string) => bare(art.replace(/^txt:/, ''))

describe('question bank', () => {
  it('uses the permanent quiz id', () => {
    expect(QUIZ_ID).toBe('arabic-grade1')
    expect(EDITIONS.main).toMatchObject({ quizId: 'arabic-grade1', path: '', topics: TOPICS, questions: QUESTIONS })
  })

  it('registers exactly these questions with the Hub, and removes the earlier tests’', () => {
    const seed = fs.readFileSync('integration/seed-arabic-grade1.sql', 'utf8')
    const inserted = seed.split('insert into public.question_difficulty_profiles')[1]!.match(/'[a-z]+:[a-z0-9-]+'/g) ?? []
    expect(inserted.map((key) => key.slice(1, -1))).toEqual(QUESTIONS.map((q) => q.key))
    expect(seed).toContain("delete from public.question_difficulty_profiles\nwhere quiz_id = 'arabic-grade1'")
    expect(seed).not.toMatch(/insert into public\.quiz_assignments/)
  })

  it('has unique, well-formed permanent keys, none of them the last test’s', () => {
    const keys = QUESTIONS.map((q) => q.key)
    expect(new Set(keys).size).toBe(keys.length)
    for (const q of QUESTIONS) expect(q.key).toMatch(new RegExp(`^${q.topic}:[a-z0-9-]+$`))
    for (const old of ['picture', 'sound', 'missing', 'blend']) expect(keys.some((key) => key.startsWith(`${old}:`))).toBe(false)
  })

  it('follows the book: six lessons in its order, each with enough for a full round', () => {
    expect(TOPICS.map((t) => t.id)).toEqual(['understand', 'sentences', 'vocab', 'rhetoric', 'pronouns', 'handwriting'])
    expect(TOPICS.map((t) => t.title)).toEqual(['الفهم والاستيعاب', 'الكلمات والجمل', 'الحصيلة اللغوية', 'البلاغة', 'السلامة اللغوية', 'أكتب بخط جميل'])
    expect(Object.values(FORMATS).map((f) => f.part)).toEqual([1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6])
    for (const topic of TOPICS) {
      expect(QUESTIONS.filter((q) => q.topic === topic.id).length, topic.id).toBeGreaterThanOrEqual(practiceSize(topic.id))
    }
  })

  it('takes its sentences from the card’s pages, with their short vowels', () => {
    for (const s of Object.values(SENTENCES)) {
      expect(s.text, s.id).toMatch(DIACRITICS)
      if ('page' in s) expect(CARD_PAGES(s.page), s.id).toBe(true)
    }
    const book = Object.values(SENTENCES).filter((s) => 'page' in s).map((s) => bare(s.text))
    expect(book).toEqual(expect.arrayContaining(['مع حمد قلم.', 'أنا أمل.', 'أسكن في بيت سعيد.', 'نحن أسرة سعيدة.']))
  })

  it('gives every choice one right answer and no picture or word twice', () => {
    for (const q of DRESSED.filter((entry) => entry.kind === 'pick')) {
      const ids = q.options.map((o) => o.id)
      expect(new Set(ids).size, q.key).toBe(ids.length)
      expect(ids.filter((id) => id === q.answer), q.key).toHaveLength(1)
      // The different shape stands among copies of one shape; every other choice is its own.
      const arts = q.options.map((o) => o.art)
      if (q.format !== 'odd-shape') expect(new Set(arts).size, q.key).toBe(arts.length)
      expect(q.options.length, q.key).toBeGreaterThanOrEqual(2)
    }
  })

  it('1. asks about the lessons: the right ending, the lesson’s picture, the text', () => {
    for (const q of byFormat('completion')) expect(q.prompt!.endsWith(GAP), q.key).toBe(true)
    for (const q of byFormat('scene')) {
      expect(q.options).toHaveLength(2)
      expect(q.options.every((o) => o.art.startsWith('scene:'))).toBe(true)
    }
    for (const q of byFormat('question')) expect(q.prompt!.endsWith('؟'), q.key).toBe(true)
  })

  it('2a. finds the same word among a look-alike and another lesson word', () => {
    for (const q of byFormat('same')) {
      const target = textOf(q.subject!)
      expect(q.options.filter((o) => textOf(o.art) === target).map((o) => o.id)).toEqual([q.answer])
    }
  })

  it('2b. puts a sentence’s words in order, never handing them over already ordered', () => {
    for (const q of byFormat('order')) {
      expect(q.words!.join(' ')).toBe(SENTENCES[q.focus as keyof typeof SENTENCES].text)
      for (let n = 0; n < 30; n += 1) expect(scrambleWords(q.words!, seeded(n + 1)).map(bare).join(' ')).not.toBe(q.answer)
    }
  })

  it('2c and 5b. complete a sentence: the right word gives the book’s sentence', () => {
    for (const q of [...byFormat('fill'), ...byFormat('pronoun')]) {
      expect(q.prompt!.split(GAP), q.key).toHaveLength(2)
      const right = q.options.find((o) => o.id === q.answer)!
      expect(bare(q.prompt!.replace(GAP, textOf(right.art))), q.key).toBe(bare(SENTENCES[q.focus as keyof typeof SENTENCES].text))
    }
    for (const q of byFormat('pronoun')) expect(q.options.map((o) => textOf(o.art)).sort()).toEqual(['أنا', 'نحن'])
  })

  it('3. asks the plurals of قلم and بيت and the synonym of أسكن', () => {
    expect(byFormat('plural-pic').every((q) => q.options.find((o) => o.id === q.answer)!.art.startsWith('many:'))).toBe(true)
    expect(new Set(byFormat('plural-word').map((q) => textOf(q.options.find((o) => o.id === q.answer)!.art)))).toEqual(new Set(['أقلام', 'بيوت']))
    expect(new Set(byFormat('synonym').map((q) => textOf(q.options.find((o) => o.id === q.answer)!.art)))).toEqual(new Set(['أعيش']))
  })

  it('4. shows one different shape, one matching thing, one odd picture', () => {
    for (const q of byFormat('odd-shape')) {
      const odd = q.options.find((o) => o.id === q.answer)!.art
      expect(q.options.filter((o) => o.art === odd), q.key).toHaveLength(1)
    }
    for (const q of byFormat('like-shape')) expect(q.subject).toMatch(/^shape:/)
    for (const q of byFormat('odd-one')) expect(q.options).toHaveLength(4)
  })

  it('6. copies the lessons’ sentences', () => {
    for (const q of byFormat('copy')) expect(Object.values(SENTENCES).some((s) => s.text === q.text && 'page' in s), q.key).toBe(true)
  })
})

/** The lines سعود's edition says for itself, by their moment. */
const SAUD_OWN_LINES = (Object.keys(AR_LINES) as ArGroup[]).flatMap((group) =>
  arLines(group, 'saud')
    .filter((line) => line.clip.startsWith('ar/ui/saud/'))
    .map((line) => ({ group, ...line })),
)

describe('narration', () => {
  const shared = [...Object.values(ASK_LINES).flat(), ...Object.values(AR_LINES).flat()]
  const maryam = [...shared, ...SAUD_OWN_LINES.map((line) => line.text)]

  it('has every clip a round can play', () => {
    const ids = new Set(audioCues().map((cue) => cue.id))
    const all = roundClips(DRESSED)
    for (const id of all) expect(ids.has(id), id).toBe(true)
  })

  it('has a recorded file for every clip, and no clip left over', () => {
    const manifest = JSON.parse(fs.readFileSync('public/audio/manifest.json', 'utf8')) as { clips: Record<string, unknown> }
    const ids = audioCues().map((cue) => cue.id)
    for (const id of ids) {
      expect(manifest.clips[id], id).toBeTruthy()
      expect(fs.existsSync(`public/audio/${id}.mp3`), id).toBe(true)
    }
    expect(Object.keys(manifest.clips).sort()).toEqual([...ids].sort())
  })

  it('reads letters, words and sentences with full diacritics, and Maryam without', () => {
    for (const cue of audioCues()) {
      if (cue.voice === 'fs') expect(cue.text, cue.id).toMatch(DIACRITICS)
      else expect(cue.text, cue.id).not.toMatch(DIACRITICS)
    }
  })

  it('never writes a sigh, and uses Kuwaiti words', () => {
    for (const line of maryam) {
      expect(line, line).not.toMatch(/…|\.\.|أوه|آه|همم/)
      expect(line, line).not.toMatch(/نحوط|ذبيت|نذب|فديت|سيكل|الجاية|\bثلاث\b|\bخمس\b/)
    }
  })

  it('speaks to every child alike, but in the lines made for one child', () => {
    for (const line of shared) expect(line, line).not.toMatch(/عليك|عليج|أحسنت|شاطرة|شاطر\b|يا بطل|يا بطلة|حبيبتي|حبيبي/)
  })

  it('has several lines for every style and moment, none taken from the family’s other quizzes', () => {
    for (const [group, lines] of Object.entries(ASK_LINES)) expect(lines.length, group).toBeGreaterThanOrEqual(3)
    expect(AR_LINES.cheer.length).toBeGreaterThanOrEqual(16)
    const strip = (text: string) => text.replace(/[!،.؟…]/g, '').trim()
    const old = new Set((OTHER_QUIZ_LINES as string[]).map(strip))
    for (const line of maryam) expect(old.has(strip(line)), line).toBe(false)
    expect(new Set(maryam.map(strip)).size).toBe(maryam.length)
  })
})

describe('سعود’s edition', () => {
  const saud = EDITIONS.saud
  const mainKeys = new Set(QUESTIONS.map((q) => q.key))
  const own = saud.questions.filter((q) => !mainKeys.has(q.key))

  it('is a Hub quiz of its own, on its own page', () => {
    expect(saud).toMatchObject({ id: 'saud', quizId: 'arabic-grade1-saud', title: 'اللغة العربية - سعود', path: 'saud/' })
    const page = fs.readFileSync('saud/index.html', 'utf8')
    expect(page).toContain('<div id="root" data-edition="saud" data-app-root="../"></div>')
    expect(fs.readFileSync('index.html', 'utf8')).toContain('<div id="root"></div>')
  })

  it('follows his card: seven lessons in the book’s order, with page 220’s «التعبير»', () => {
    expect(saud.topics.map((t) => t.id)).toEqual(['understand', 'sentences', 'expression', 'vocab', 'rhetoric', 'pronouns', 'handwriting'])
    expect(saud.topics.map((t) => t.title)).toEqual(['الفهم والاستيعاب', 'الكلمات والجمل', 'التعبير', 'الحصيلة اللغوية', 'البلاغة', 'السلامة اللغوية', 'أكتب بخط جميل'])
    expect(saud.questions).toHaveLength(46)
    for (const topic of saud.topics) {
      const bank = questionsFor(topic.id, saud)
      expect(bank.length, topic.id).toBeGreaterThanOrEqual(3)
      expect(practiceSize(topic.id, saud), topic.id).toBeLessThanOrEqual(bank.length)
    }
    // In lesson order, so the Hub's list reads like the home screen.
    const places = saud.questions.map((q) => saud.topics.findIndex((t) => t.id === q.topic))
    expect(places).toEqual([...places].sort((a, b) => a - b))
  })

  it('shares the main edition’s questions as they are, and leaves out what his card does not cover', () => {
    for (const q of saud.questions.filter((entry) => mainKeys.has(entry.key))) expect(QUESTIONS.find((entry) => entry.key === q.key), q.key).toBe(q)
    const keys = saud.questions.map((q) => q.key)
    expect(new Set(keys).size).toBe(keys.length)
    // The second lesson's text (pages 222–225) and the shapes of page 211 are not on his card.
    expect(saud.questions.some((q) => q.focus === 'ana-amal' || q.focus === 'ana-askunu' || (q.focus === 'askunu' && q.format !== 'synonym'))).toBe(false)
    expect(saud.questions.some((q) => q.format === 'odd-shape' || q.format === 'like-shape')).toBe(false)
    expect(keys).toEqual(expect.arrayContaining(['understand:writing', 'sentences:order-maa-hamad-qalam', 'vocab:plural-bayt', 'vocab:plural-bayt-word', 'vocab:synonym-askunu']))
    expect(keys).not.toContain('vocab:plural-qalam')
  })

  it('adds page 220 with keys of its own: what Hamad holds, then his own name for Hamad’s', () => {
    expect(own.map((q) => q.key)).toEqual([
      'expression:fill-qalam',
      'expression:fill-kitab',
      'expression:fill-kura',
      'expression:fill-alam',
      'expression:fill-haqiba',
      'expression:name-qalam',
      'expression:name-kitab',
      'expression:order-maa-saud-qalam',
      'handwriting:maa-saud-qalam',
    ])
    for (const q of own) expect(q.key).toMatch(new RegExp(`^${q.topic}:[a-z0-9-]+$`))
    const dressed = own.flatMap((q) => [q, ...Array.from({ length: 40 }, (_, n) => dressQuestion(q, seeded(n + 3)))])
    for (const q of dressed.filter((entry) => entry.format === 'express')) {
      expect(q.prompt).toBe(`مَعَ حَمَدٍ ${GAP}.`)
      expect(q.options).toHaveLength(3)
      expect(new Set(q.options.map((o) => o.art)).size, q.key).toBe(3)
      const right = q.options.find((o) => o.id === q.answer)!
      expect(q.prompt!.replace(GAP, textOf(right.art).length ? right.art.replace(/^txt:/, '') : ''), q.key).toBe(SENTENCES[q.focus as keyof typeof SENTENCES].text)
    }
    for (const q of dressed.filter((entry) => entry.format === 'rename' && entry.kind === 'pick')) {
      const right = q.options.find((o) => o.id === q.answer)!
      expect(textOf(right.art)).toBe('سعود')
      expect(q.prompt!.replace(GAP, right.art.replace(/^txt:/, '')), q.key).toBe(SENTENCES[q.focus as keyof typeof SENTENCES].text)
      // Hamad's sentence is read first, then the line about his own name.
      expect(q.ask[0]).toMatch(/^fs\/sentence\/maa-hamad-/)
    }
    const ordered = own.find((q) => q.kind === 'order')!
    expect(ordered.words!.map(bare)).toEqual(['مع', 'سعود', 'قلم.'])
    expect(ordered.instruction).toBe('أستبدل باسم حمد اسمي، ثم أرتب الجملة')
    const copied = own.find((q) => q.kind === 'trace')!
    expect(bare(copied.text!)).toBe('مع سعود قلم.')
    expect(copied.instruction).toBe('أستبدل باسم حمد اسمي، ثم أعيد كتابة الجملة')
  })

  it('registers exactly its questions with the Hub, under its own id', () => {
    const seed = fs.readFileSync('integration/seed-arabic-grade1-saud.sql', 'utf8')
    const inserted = seed.split('insert into public.question_difficulty_profiles')[1]!.match(/'[a-z]+:[a-z0-9-]+'/g) ?? []
    expect(inserted.map((key) => key.slice(1, -1))).toEqual(saud.questions.map((q) => q.key))
    expect(seed).toContain("'arabic-grade1-saud',\n  'اللغة العربية - سعود',\n  'https://ahmad9077.github.io/arabic-grade1-quiz/saud/'")
    expect(seed).not.toContain("('arabic-grade1',")
    expect(seed).not.toMatch(/insert into public\.(quiz_assignments|quiz_group)/)
  })

  it('speaks to a boy, with his name now and then, in clips of its own', () => {
    expect(SAUD_OWN_LINES.length).toBeGreaterThanOrEqual(18)
    for (const line of SAUD_OWN_LINES) {
      expect(line.clip).toMatch(/^ar\/ui\/saud\/[a-z0-9-]+-\d+$/)
      expect(line.text, line.text).not.toMatch(/عليج|شاطرة|بطلة|حبيبتي|اختاري|تبين|إنتي/)
    }
    const named = SAUD_OWN_LINES.filter((line) => line.text.includes('سعود')).length
    expect(named).toBeGreaterThan(0)
    // Sparingly: most of what a round says does not name him.
    const cheers = arLines('cheer', 'saud')
    expect(cheers.filter((line) => line.text.includes('سعود')).length / cheers.length).toBeLessThan(0.2)
    // The moments that greet or sum up are his own; cheers and kind words join the shared ones.
    for (const group of ['welcome', 'test-intro', 'done-great', 'done-good'] as const) {
      expect(arLines(group, 'saud').every((line) => line.clip.startsWith('ar/ui/saud/')), group).toBe(true)
      expect(arLines(group, 'saud').length, group).toBeGreaterThanOrEqual(2)
    }
    expect(arLines('cheer', 'saud').length).toBe(AR_LINES.cheer.length + 6)
    expect(arLines('retry', 'saud').length).toBe(AR_LINES.retry.length + 2)
  })

  it('leaves the main edition’s lines as they were', () => {
    for (const group of Object.keys(AR_LINES) as ArGroup[]) {
      expect(arLines(group).map((line) => line.text), group).toEqual([...AR_LINES[group]])
      expect(arLines(group).some((line) => line.clip.includes('/saud/')), group).toBe(false)
    }
    expect(roundClips(QUESTIONS).some((id) => id.includes('/saud/') || id.includes('saud'))).toBe(false)
  })

  it('has every clip one of its rounds can play', () => {
    const ids = new Set(audioCues().map((cue) => cue.id))
    const dressed = saud.questions.flatMap((q) => [q, ...Array.from({ length: 20 }, (_, n) => dressQuestion(q, seeded(n + 5)))])
    const all = roundClips(dressed, 'saud')
    for (const id of all) expect(ids.has(id), id).toBe(true)
    expect(all).toEqual(expect.arrayContaining(['ar/ui/saud/cheer-1', 'ar/ui/saud/done-great-1', 'ar/ui/saud/retry-1', 'fs/sentence/maa-saud-qalam']))
  })
})

describe('reading the word choices aloud', () => {
  const saud = EDITIONS.saud
  const cues = new Map(audioCues().map((cue) => [cue.id, cue]))
  const draws = (q: Question) => [q, ...Array.from({ length: 30 }, (_, n) => dressQuestion(q, seeded(n + 3)))]

  it('is on for سعود’s edition only', () => {
    expect(saud.readsChoices).toBe(true)
    expect(EDITIONS.main.readsChoices).toBe(false)
  })

  it('gives each word choice of his questions, in any draw, Layla’s clip of that very word', () => {
    let words = 0
    for (const q of saud.questions) {
      for (const draw of draws(q)) {
        for (const option of readChoices(draw).options) {
          if (!option.art.startsWith('txt:')) {
            // Pictures and shapes are not read.
            expect(option.clip, `${q.key} ${option.id}`).toBeUndefined()
            continue
          }
          words += 1
          expect(option.clip, `${q.key} ${option.art}`).toBe(choiceClip(option.art.slice(4)))
          const cue = cues.get(option.clip!)
          expect(cue?.voice, `${q.key} ${option.art}`).toBe('fs')
          expect(bare(cue!.text).replace(/\.$/, ''), `${q.key} ${option.art}`).toBe(textOf(option.art))
          expect(fs.existsSync(`public/audio/${option.clip}.mp3`), option.clip).toBe(true)
        }
      }
    }
    expect(words).toBeGreaterThan(100)
  })

  it('reads in every style that has word choices', () => {
    const read = new Set(saud.questions.filter((q) => readChoices(q).options.some((option) => option.clip)).map((q) => q.format))
    expect([...read].sort()).toEqual(['express', 'fill', 'find', 'plural-word', 'pronoun', 'question', 'rename', 'same', 'synonym'])
  })

  it('keeps one clip for one spelling: no two recorded words share their letters', () => {
    const all = [...Object.values(WORDS), ...Object.values(CHOICE_WORDS)]
    expect(new Set(all.map((word) => bare(word.text))).size).toBe(all.length)
    expect(new Set(all.map((word) => word.id)).size).toBe(all.length)
    expect(choiceClip('أَمَلَ')).toBe('fs/word/amal')
    expect(choiceClip('بَيْتٌ')).toBe('fs/word/bayt')
    expect(choiceClip('نَحْلٌ')).toBe('fs/word/nahl')
    expect(choiceClip('كَبِيرٍ')).toBeUndefined()
  })

  it('reaches his rounds and his mock test, with the clips loaded for the round, and not the main edition’s', () => {
    const round = [...saud.topics.flatMap((topic) => buildPractice(topic.id, [], [], seeded(7), saud)), ...buildTest([], [], seeded(9), saud)]
    const wordTiles = round.flatMap((q) => q.options.filter((option) => option.art.startsWith('txt:')))
    expect(wordTiles.length).toBeGreaterThan(20)
    for (const option of wordTiles) expect(option.clip, option.art).toBeTruthy()
    expect(roundClips(round, 'saud')).toEqual(expect.arrayContaining(wordTiles.map((option) => option.clip!)))
    const main = [...EDITIONS.main.topics.flatMap((topic) => buildPractice(topic.id, [], [], seeded(7), EDITIONS.main)), ...buildTest([], [], seeded(9), EDITIONS.main)]
    expect(main.some((q) => q.options.some((option) => option.clip))).toBe(false)
  })
})

import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  AR_LINES,
  ASK_LINES,
  FORMATS,
  GAP,
  QUESTIONS,
  QUIZ_ID,
  SENTENCES,
  TOPICS,
  audioCues,
  bare,
  roundClips,
  type Question,
} from '../../src/data/catalog'
import { dressQuestion, practiceSize, scrambleWords } from '../../src/domain/round'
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
    expect(Object.values(FORMATS).map((f) => f.part)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6])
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

describe('narration', () => {
  const maryam = [...Object.values(ASK_LINES).flat(), ...Object.values(AR_LINES).flat()]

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

  it('speaks to every child alike', () => {
    for (const line of maryam) expect(line, line).not.toMatch(/عليك|عليج|أحسنت|شاطرة|شاطر\b|يا بطل|يا بطلة|حبيبتي|حبيبي/)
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

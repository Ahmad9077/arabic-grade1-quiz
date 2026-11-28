import { FORMATS, PART_TITLES, QUESTIONS, type Format, type Option, type Question, type Random, type TopicId } from '../data/catalog'
import { shuffle } from './variety'
import { voiceQuestion } from './voice'

export type { Random }
export { shuffle }

export const PRACTICE_SIZE = 8
/** Copying a sentence takes a while: a writing round is shorter. The vocabulary pages hold five questions. */
const PRACTICE_SIZES: Partial<Record<TopicId, number>> = { handwriting: 4, vocab: 5 }

export function practiceSize(topic: TopicId): number {
  return PRACTICE_SIZES[topic] ?? PRACTICE_SIZE
}

/** One question of the mock test: any of these styles. */
export interface Slot {
  formats: Format[]
}

/** The mock test, in the book's order: «السؤال الأول» to «السؤال السادس». */
export const TEST_PLAN: Slot[] = [
  { formats: ['completion'] },
  { formats: ['scene'] },
  { formats: ['question'] },
  { formats: ['same'] },
  { formats: ['order'] },
  { formats: ['fill'] },
  { formats: ['plural-pic', 'plural-word'] },
  { formats: ['synonym'] },
  { formats: ['odd-shape', 'like-shape'] },
  { formats: ['odd-one'] },
  { formats: ['find'] },
  { formats: ['pronoun'] },
  { formats: ['pronoun'] },
  { formats: ['copy'] },
]

export const TEST_SIZE = TEST_PLAN.length

/** Hub-preferred keys first (in plan order), then questions not seen recently, then the rest. */
export function orderQuestions(
  pool: readonly Question[],
  preferredKeys: readonly string[],
  recentKeys: readonly string[],
  random: Random = Math.random,
): Question[] {
  const byKey = new Map(pool.map((question) => [question.key, question]))
  const preferred = preferredKeys.map((key) => byKey.get(key)).filter((q): q is Question => Boolean(q))
  const used = new Set(preferred.map((question) => question.key))
  const recent = new Set(recentKeys)
  const rest = shuffle(pool.filter((question) => !used.has(question.key)), random)
  const fresh = rest.filter((question) => !recent.has(question.key))
  const stale = rest.filter((question) => recent.has(question.key))
  return [...preferred, ...fresh, ...stale]
}

export function questionsFor(topic: TopicId): Question[] {
  return QUESTIONS.filter((question) => question.topic === topic)
}

/** The question with this round's own draw of pictures or words. */
export function dressQuestion(question: Question, random: Random = Math.random): Question {
  if (!question.vary) return question
  return { ...question, ...question.vary(random) }
}

export function buildPractice(
  topic: TopicId,
  preferredKeys: readonly string[] = [],
  recentKeys: readonly string[] = [],
  random: Random = Math.random,
): Question[] {
  const chosen = orderQuestions(questionsFor(topic), preferredKeys, recentKeys, random).slice(0, practiceSize(topic))
  return dressRound(spreadFocus(chosen), random)
}

export function buildTest(
  preferredKeys: readonly string[] = [],
  recentKeys: readonly string[] = [],
  random: Random = Math.random,
): Question[] {
  const chosen: Question[] = []
  for (const slot of TEST_PLAN) {
    const pool = QUESTIONS.filter((question) => slot.formats.includes(question.format) && !chosen.includes(question))
    const ordered = orderQuestions(pool, preferredKeys, recentKeys, random)
    // Each sentence or word once across the test where the bank allows it.
    const seen = new Set(chosen.map((question) => question.focus).filter(Boolean))
    const pick = ordered.find((question) => !question.focus || !seen.has(question.focus)) ?? ordered[0]
    if (pick) chosen.push(pick)
  }
  return dressRound(chosen, random)
}

/** Each question's draw and its turn of Maryam's lines, never the same line twice in a round. */
function dressRound(questions: Question[], random: Random): Question[] {
  const said = new Map<string, number[]>()
  return questions.map((question) => {
    const dressed = dressQuestion(question, random)
    const before = said.get(dressed.lines) ?? []
    const voiced = voiceQuestion(dressed, random, before)
    said.set(dressed.lines, [...before, Number(voiced.ask.at(-1)!.split('-').at(-1)) - 1])
    return voiced
  })
}

/**
 * A practice round never asks about the same sentence or word twice running. The order otherwise
 * stays as chosen: questions not seen lately open the round, so it never starts with the one just done.
 */
function spreadFocus(questions: Question[]): Question[] {
  const result: Question[] = []
  const pool = [...questions]
  while (pool.length > 0) {
    const last = result.at(-1)
    const index = pool.findIndex((question) => !last?.focus || question.focus !== last.focus)
    result.push(...pool.splice(index === -1 ? 0 : index, 1))
  }
  return result
}

/** The test's heading for question `index`: «السؤال الأول», and whether this question opens its part. */
export function testSlot(index: number): { part: number; title: string; first: boolean } {
  const partOf = (slot: Slot) => FORMATS[slot.formats[0]!].part
  const slot = TEST_PLAN[index] ?? TEST_PLAN[0]!
  const before = TEST_PLAN[index - 1]
  const part = partOf(slot)
  return { part, title: PART_TITLES[part], first: !before || partOf(before) !== part }
}

/** The book's instruction line for a question: its own, when it names its word. */
export function instructionFor(question: Pick<Question, 'format' | 'instruction'>): string {
  return question.instruction ?? FORMATS[question.format].instruction
}

/** Choices are shuffled for every question. */
export function arrangeOptions(question: Question, random: Random = Math.random): Option[] {
  return shuffle(question.options, random)
}

/** The words of a sentence to put in order, never already in their right order. */
export function scrambleWords(words: readonly string[], random: Random = Math.random): string[] {
  const plain = words.map((word) => word.replace(/\.$/, ''))
  if (plain.length < 2) return plain
  for (let tries = 0; tries < 20; tries += 1) {
    const mixed = shuffle(plain, random)
    if (mixed.join(' ') !== plain.join(' ')) return mixed
  }
  return [...plain.slice(1), plain[0]!]
}

export function starsFor(score: number, total: number): 1 | 2 | 3 {
  if (total === 0) return 1
  const ratio = score / total
  if (ratio >= 0.9) return 3
  if (ratio >= 0.6) return 2
  return 1
}

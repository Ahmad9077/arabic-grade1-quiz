import { EDITIONS, FORMATS, PART_TITLES, readChoices, type Edition, type Format, type Option, type Question, type Random, type TopicId } from '../data/catalog'
import { EDITION } from '../edition'
import { shuffle } from './variety'
import { voiceQuestion } from './voice'

export type { Random }
export { shuffle }

export const PRACTICE_SIZE = 8

/** Questions in a lesson's round: the edition's own number for it, or the lesson's whole bank when that is smaller. */
export function practiceSize(topic: TopicId, edition: Edition = EDITION): number {
  return Math.min(edition.rounds[topic] ?? PRACTICE_SIZE, questionsFor(topic, edition).length)
}

/** One question of the mock test: any of these styles. */
export interface Slot {
  formats: Format[]
}

/** An edition's mock test, in the book's order: «السؤال الأول» to «السؤال السادس». */
export function testPlan(edition: Edition = EDITION): Slot[] {
  return edition.test.map((formats) => ({ formats }))
}

/** The main edition's mock test. */
export const TEST_PLAN: Slot[] = testPlan(EDITIONS.main)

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

export function questionsFor(topic: TopicId, edition: Edition = EDITION): Question[] {
  return edition.questions.filter((question) => question.topic === topic)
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
  edition: Edition = EDITION,
): Question[] {
  const chosen = orderQuestions(questionsFor(topic, edition), preferredKeys, recentKeys, random).slice(0, practiceSize(topic, edition))
  return dressRound(spreadFocus(chosen), random, edition)
}

export function buildTest(
  preferredKeys: readonly string[] = [],
  recentKeys: readonly string[] = [],
  random: Random = Math.random,
  edition: Edition = EDITION,
): Question[] {
  const chosen: Question[] = []
  for (const slot of testPlan(edition)) {
    const pool = edition.questions.filter((question) => slot.formats.includes(question.format) && !chosen.includes(question))
    const ordered = orderQuestions(pool, preferredKeys, recentKeys, random)
    // Each sentence or word once across the test where the bank allows it.
    const seen = new Set(chosen.map((question) => question.focus).filter(Boolean))
    const pick = ordered.find((question) => !question.focus || !seen.has(question.focus)) ?? ordered[0]
    if (pick) chosen.push(pick)
  }
  return dressRound(chosen, random, edition)
}

/**
 * Each question's draw and its turn of Maryam's lines, never the same line twice in a round.
 * An edition that reads its choices gets each word choice's clip.
 */
function dressRound(questions: Question[], random: Random, edition: Edition): Question[] {
  const said = new Map<string, number[]>()
  return questions.map((question) => {
    const dressed = dressQuestion(question, random)
    const before = said.get(dressed.lines) ?? []
    const voiced = voiceQuestion(dressed, random, before)
    said.set(dressed.lines, [...before, Number(voiced.ask.at(-1)!.split('-').at(-1)) - 1])
    return edition.readsChoices ? readChoices(voiced) : voiced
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
export function testSlot(index: number, edition: Edition = EDITION): { part: number; title: string; first: boolean } {
  const partOf = (slot: Slot) => FORMATS[slot.formats[0]!].part
  const plan = testPlan(edition)
  const slot = plan[index] ?? plan[0]!
  const before = plan[index - 1]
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

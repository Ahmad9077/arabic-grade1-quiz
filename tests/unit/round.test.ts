import { describe, expect, it } from 'vitest'
import { EDITIONS, FORMATS, QUESTIONS, SENTENCES, TOPICS } from '../../src/data/catalog'
import { TEST_PLAN, TEST_SIZE, arrangeOptions, buildPractice, buildTest, instructionFor, orderQuestions, practiceSize, starsFor, testPlan, testSlot } from '../../src/domain/round'

function seeded(seed: number) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

describe('rounds', () => {
  it('builds a practice round from one lesson without repeats or the same sentence twice running', () => {
    for (const topic of TOPICS.map((t) => t.id)) {
      const round = buildPractice(topic, [], [], seeded(3))
      expect(round).toHaveLength(practiceSize(topic))
      expect(new Set(round.map((q) => q.key)).size).toBe(round.length)
      expect(round.every((q) => q.topic === topic)).toBe(true)
      for (let n = 1; n < round.length; n += 1) if (round[n]!.focus) expect(round[n]!.focus, topic).not.toBe(round[n - 1]!.focus)
    }
  })

  it('opens a practice round with questions not seen lately', () => {
    const first = buildPractice('sentences', [], [], seeded(5))
    const recent = first.map((q) => q.key)
    const second = buildPractice('sentences', [], recent, seeded(6))
    const unseen = second.filter((q) => !recent.includes(q.key))
    expect(unseen.length).toBeGreaterThan(0)
    expect(second.slice(0, unseen.length).every((q) => !recent.includes(q.key))).toBe(true)
  })

  it('builds the fourteen-question mock test in the book’s order', () => {
    for (let seed = 1; seed < 30; seed += 1) {
      const round = buildTest([], [], seeded(seed))
      expect(TEST_SIZE).toBe(14)
      expect(round).toHaveLength(TEST_SIZE)
      expect(round.map((q) => FORMATS[q.format].part)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6])
      round.forEach((q, n) => expect(TEST_PLAN[n]!.formats).toContain(q.format))
      expect(new Set(round.map((q) => q.key)).size).toBe(TEST_SIZE)
      // The sentence to copy is one of the lessons'.
      expect(Object.values(SENTENCES).some((s) => s.text === round.at(-1)!.text)).toBe(true)
    }
  })

  it('heads each part of the test like the school paper', () => {
    expect(testSlot(0)).toMatchObject({ part: 1, title: 'السؤال الأول', first: true })
    expect(testSlot(1).first).toBe(false)
    expect(testSlot(3)).toMatchObject({ part: 2, title: 'السؤال الثاني', first: true })
    expect(testSlot(6)).toMatchObject({ part: 3, title: 'السؤال الثالث', first: true })
    expect(testSlot(8)).toMatchObject({ part: 4, title: 'السؤال الرابع', first: true })
    expect(testSlot(10)).toMatchObject({ part: 5, title: 'السؤال الخامس', first: true })
    expect(testSlot(13)).toMatchObject({ part: 6, title: 'السؤال السادس', first: true })
  })

  it('names the word to find in its instruction, as the book does', () => {
    const find = QUESTIONS.filter((q) => q.format === 'find').map(instructionFor)
    expect(find).toEqual(['أقرأ – أحوط كلمة (أنا)', 'أقرأ – أظلل كلمة (نحن)'])
  })

  it('gives every attempt its own draw and its own lines', () => {
    const rounds = Array.from({ length: 6 }, (_, n) => buildTest([], [], seeded(n + 21)))
    const draws = new Set(rounds.map((round) => round.map((q) => q.options.map((o) => o.art).join()).join('|')))
    expect(draws.size).toBe(rounds.length)
    for (const round of rounds) {
      const byStyle = new Map<string, string[]>()
      for (const q of round) byStyle.set(q.lines, [...(byStyle.get(q.lines) ?? []), q.ask.at(-1)!])
      for (const said of byStyle.values()) expect(new Set(said).size).toBe(said.length)
    }
  })

  it('puts Hub-selected questions first, then unseen ones', () => {
    const pool = QUESTIONS.filter((q) => q.topic === 'sentences')
    const preferred = [pool[5]!.key, pool[2]!.key]
    const recent = pool.slice(0, 8).map((q) => q.key)
    const ordered = orderQuestions(pool, preferred, recent, seeded(1))
    expect(ordered.slice(0, 2).map((q) => q.key)).toEqual(preferred)
    expect(recent).not.toContain(ordered[2]!.key)
  })

  it('shuffles the choices', () => {
    const moved = QUESTIONS.filter((q) => q.kind === 'pick').some((q) => arrangeOptions(q, seeded(9)).map((o) => o.id).join() !== q.options.map((o) => o.id).join())
    expect(moved).toBe(true)
  })

  it('builds سعود’s rounds from his edition only', () => {
    const saud = EDITIONS.saud
    const keys = new Set(saud.questions.map((q) => q.key))
    for (const topic of saud.topics.map((t) => t.id)) {
      const round = buildPractice(topic, [], [], seeded(4), saud)
      expect(round, topic).toHaveLength(practiceSize(topic, saud))
      expect(round.every((q) => q.topic === topic && keys.has(q.key)), topic).toBe(true)
      expect(new Set(round.map((q) => q.key)).size, topic).toBe(round.length)
    }
    expect(practiceSize('expression', saud)).toBe(8)
    expect(practiceSize('handwriting', saud)).toBe(4)
  })

  it('builds سعود’s fifteen-question mock test in the paper’s order, with «التعبير» in the second question', () => {
    const saud = EDITIONS.saud
    const plan = testPlan(saud)
    for (let seed = 1; seed < 30; seed += 1) {
      const round = buildTest([], [], seeded(seed), saud)
      expect(round).toHaveLength(15)
      expect(round.map((q) => FORMATS[q.format].part)).toEqual([1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 4, 5, 5, 5, 6])
      round.forEach((q, n) => expect(plan[n]!.formats).toContain(q.format))
      expect(new Set(round.map((q) => q.key)).size).toBe(15)
      expect(round.every((q) => saud.questions.some((entry) => entry.key === q.key))).toBe(true)
      expect(round[6]!.key).toMatch(/^expression:fill-/)
      expect(round[7]!.key).toMatch(/^expression:(name|order)-/)
    }
    expect(testSlot(3, saud)).toMatchObject({ part: 2, title: 'السؤال الثاني', first: true })
    expect(testSlot(7, saud)).toMatchObject({ part: 2, first: false })
    expect(testSlot(8, saud)).toMatchObject({ part: 3, title: 'السؤال الثالث', first: true })
    expect(testSlot(10, saud)).toMatchObject({ part: 4, title: 'السؤال الرابع', first: true })
    expect(testSlot(11, saud)).toMatchObject({ part: 5, title: 'السؤال الخامس', first: true })
    expect(testSlot(14, saud)).toMatchObject({ part: 6, title: 'السؤال السادس', first: true })
    // The main edition's test is as it was.
    expect(TEST_PLAN).toHaveLength(14)
  })

  it('awards stars generously for young learners', () => {
    expect(starsFor(8, 8)).toBe(3)
    expect(starsFor(5, 8)).toBe(2)
    expect(starsFor(2, 8)).toBe(1)
    expect(starsFor(0, 0)).toBe(1)
  })
})

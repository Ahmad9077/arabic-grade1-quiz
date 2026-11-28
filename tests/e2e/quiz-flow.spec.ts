import { expect, test } from '@playwright/test'
import { ASK_LINES, FORMATS, GAP, bare, shown } from '../../src/data/catalog'
import { PRACTICE_SIZE, TEST_SIZE, instructionFor } from '../../src/domain/round'
import { answer, current, noHorizontalScroll, start, trace } from './helpers'

test('home lists the book’s six lessons in order and the mock test, in Arabic RTL', async ({ page }) => {
  await start(page)
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('.topic-card')).toHaveCount(6)
  await expect(page.locator('.topic-card').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-topic')))).resolves.toEqual([
    'understand',
    'sentences',
    'vocab',
    'rhetoric',
    'pronouns',
    'handwriting',
  ])
  await expect(page.locator('.section-sub')).toContainText('ص ٢٠٦–٢١١')
  await expect(page.locator('.test-banner')).toBeVisible()
  await expect(page.locator('.preview-badge').first()).toBeVisible()
  await noHorizontalScroll(page)
})

test('the lessons’ understanding: the book’s line, and a new help line each time', async ({ page }) => {
  await start(page)
  await page.locator('.topic-card[data-topic="understand"]').click()
  const seen: string[] = []
  for (let n = 0; n < 3; n += 1) {
    const { question } = await current(page, false)
    await expect(page.locator('.paper-instruction')).toHaveText(instructionFor(question))
    const help = (await page.locator('.paper-help p').textContent())!
    expect(ASK_LINES[question.lines].map(shown)).toContain(help)
    if (seen.length > 0 && question.lines === 'completion') expect(seen.at(-1)).not.toBe(help)
    seen.push(help)
    await answer(page, true)
    await expect(page.locator('.feedback-good')).toBeVisible()
    await expect(page.locator('.ink-good')).toHaveCount(1)
    await page.locator('.next-button').click()
  }
})

test('a full round of words and sentences: gaps fill, words line up, stars and a review of misses', async ({ page }) => {
  test.setTimeout(150_000)
  await start(page)
  await page.locator('.topic-card[data-topic="sentences"]').click()
  for (let n = 0; n < PRACTICE_SIZE; n += 1) {
    const correct = n !== 2 && n !== 5
    const { section, question } = await current(page, false)
    if (question.format === 'fill') await expect(section.locator('.gap-box.is-filled')).toHaveCount(0)
    await answer(page, correct)
    await expect(page.locator(correct ? '.feedback-good' : '.feedback-miss')).toBeVisible()
    if (question.format === 'fill') await expect(section.locator(correct ? '.gap-box.is-good' : '.gap-box.is-miss')).toHaveCount(1)
    if (question.format === 'order') await expect(section.locator(correct ? '.order-line.is-good' : '.order-line.is-miss')).toHaveCount(1)
    await expect(page.locator('.feedback-note')).toHaveText(question.note)
    await noHorizontalScroll(page)
    await page.locator('.next-button').click()
  }
  await expect(page.locator('.results-card')).toBeVisible()
  await expect(page.locator('.results-number')).toHaveText('٦')
  await expect(page.locator('.review-item')).toHaveCount(2)
  await page.getByRole('button', { name: /الدروس/ }).click()
  await expect(page.locator('.topic-card[data-topic="sentences"] .star-icon.is-filled')).toHaveCount(2)
})

test('putting words in order: a placed word goes back with a tap, the full line is marked', async ({ page }) => {
  await start(page)
  test.setTimeout(150_000)
  await page.locator('.topic-card[data-topic="sentences"]').click()
  // Find an ordering question: a round draws eight of the lesson's questions, so try a few rounds.
  for (let n = 0; n < PRACTICE_SIZE * 4; n += 1) {
    if (n > 0 && n % PRACTICE_SIZE === 0) await page.getByRole('button', { name: /مرة ثانية/ }).click()
    const { section, question } = await current(page, false)
    if (question.format !== 'order') {
      await answer(page, true)
      await page.locator('.next-button').click()
      continue
    }
    const words = question.words!.map((word) => bare(word.replace(/\.$/, '')))
    await expect(section.locator('.order-gap')).toHaveCount(words.length)
    await section.locator(`.order-tile[data-word="${words[1]}"]`).click()
    await expect(section.locator('.order-word')).toHaveCount(1)
    await section.locator('.order-word').click()
    await expect(section.locator('.order-word')).toHaveCount(0)
    await answer(page, true)
    await expect(section.locator('.order-line.is-good .order-word')).toHaveCount(words.length)
    return
  }
  throw new Error('no ordering question in the round')
})

test('أنا or نحن: the chosen word goes into the sentence’s gap', async ({ page }) => {
  await start(page)
  await page.locator('.topic-card[data-topic="pronouns"]').click()
  for (let n = 0; n < 4; n += 1) {
    const { section, question } = await current(page, false)
    await expect(page.locator('.paper-instruction')).toHaveText(instructionFor(question))
    await answer(page, true)
    if (question.format === 'pronoun') {
      await expect(section.locator('.gap-box.is-good')).toHaveText(question.answer === 'ana' ? 'أَنَا' : 'نَحْنُ')
      expect(question.prompt).toContain(GAP)
    }
    await page.locator('.next-button').click()
  }
})

test('copying: writing over the grey sentence completes it; scribbling twice does not', async ({ page }) => {
  test.setTimeout(150_000)
  await start(page)
  await page.locator('.topic-card[data-topic="handwriting"]').click()
  const first = await current(page)
  await trace(page, first.section)
  await expect(page.locator('.feedback-good')).toBeVisible()
  await expect(first.section.locator('.trace-board.is-good')).toHaveCount(1)
  await page.locator('.next-button').click()

  const second = await current(page)
  const box = (await second.section.locator('.trace-ink').boundingBox())!
  await page.mouse.move(box.x + 6, box.y + 6)
  await page.mouse.down()
  await page.mouse.move(box.x + 40, box.y + 10)
  await page.mouse.up()
  await second.section.getByRole('button', { name: 'خلصت' }).click()
  // One more try: the ink is cleared, nothing is marked yet.
  await expect(page.locator('.feedback')).toHaveCount(0)
  await expect(second.section.getByRole('button', { name: 'خلصت' })).toBeDisabled({ timeout: 3000 })
  await page.mouse.move(box.x + 6, box.y + 6)
  await page.mouse.down()
  await page.mouse.move(box.x + 40, box.y + 10)
  await page.mouse.up()
  await second.section.getByRole('button', { name: 'خلصت' }).click()
  await expect(page.locator('.feedback-miss')).toBeVisible()
  await noHorizontalScroll(page)
})

test('the mock test follows the book: «السؤال الأول» to «السؤال السادس»', async ({ page }) => {
  test.setTimeout(240_000)
  await start(page)
  await page.locator('.test-banner').click()
  const parts: string[] = []
  for (let n = 0; n < TEST_SIZE; n += 1) {
    const { question } = await current(page, false)
    await expect(page.locator('.paper-instruction')).toHaveText(instructionFor(question))
    expect(FORMATS[question.format]).toBeTruthy()
    parts.push((await page.locator('.paper-part').textContent()) ?? '')
    await answer(page, true)
    await noHorizontalScroll(page)
    await page.locator('.next-button').click()
  }
  expect(parts).toEqual([
    'السؤال الأول:', 'السؤال الأول:', 'السؤال الأول:',
    'السؤال الثاني:', 'السؤال الثاني:', 'السؤال الثاني:',
    'السؤال الثالث:', 'السؤال الثالث:',
    'السؤال الرابع:', 'السؤال الرابع:',
    'السؤال الخامس:', 'السؤال الخامس:', 'السؤال الخامس:',
    'السؤال السادس:',
  ])
  await expect(page.locator('.results-number')).toHaveText('١٤')
})

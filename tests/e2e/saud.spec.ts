import { expect, test } from '@playwright/test'
import { EDITIONS } from '../../src/data/catalog'
import { answer, current, noHorizontalScroll, start } from './helpers'

// سعود's edition: the same site on its own page, with his card's lessons and his own Hub quiz.
const saud = EDITIONS.saud

test('سعود’s page lists his seven lessons and his fifteen-question test', async ({ page }) => {
  await start(page, '/saud/')
  await expect(page.locator('.topic-card')).toHaveCount(7)
  expect(await page.locator('.topic-card').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-topic')))).toEqual(saud.topics.map((t) => t.id))
  await expect(page.locator('.topic-card[data-topic="expression"] .topic-card-title')).toHaveText('التعبير')
  await expect(page.locator('.test-banner-sub')).toContainText('١٥')
  await expect(page.locator('.section-sub')).toHaveText(saud.pages)
  await noHorizontalScroll(page)
})

test('the main page is as it was: six lessons, fourteen questions', async ({ page }) => {
  await start(page)
  await expect(page.locator('.topic-card')).toHaveCount(6)
  await expect(page.locator('.topic-card[data-topic="expression"]')).toHaveCount(0)
  await expect(page.locator('.test-banner-sub')).toContainText('١٤')
})

test('a round of «التعبير» asks page 220 and ends with stars kept apart from the main edition’s', async ({ page }) => {
  test.setTimeout(120_000)
  await start(page, '/saud/')
  await page.locator('.topic-card[data-topic="expression"]').click()
  const seen: string[] = []
  for (let n = 0; n < 8; n += 1) {
    const { question } = await current(page, false)
    expect(question.topic).toBe('expression')
    seen.push(question.format)
    await answer(page, true)
    await page.locator('.next-button').click()
  }
  expect(seen).toContain('express')
  expect(seen).toContain('rename')
  await expect(page.locator('.results-card')).toBeVisible()
  // Stars are kept under his own quiz id (only the sound switch is the device's, for both pages).
  const stored = await page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes(':progress:')))
  expect(stored).toEqual(['arabic-grade1-saud:progress:v2'])
})

test('his mock test runs its fifteen questions in the paper’s order', async ({ page }) => {
  test.setTimeout(180_000)
  await start(page, '/saud/')
  await page.locator('.test-banner').click()
  const formats: string[] = []
  for (let n = 0; n < 15; n += 1) {
    const { question } = await current(page, false)
    formats.push(question.format)
    expect(saud.test[n]).toContain(question.format)
    await answer(page, n % 5 !== 4)
    await page.locator('.next-button').click()
  }
  await expect(page.locator('.results-card')).toBeVisible()
  expect(formats.slice(6, 8)).toEqual(['express', 'rename'])
})

test('his page plays its sound from the site’s shared folder, with his own lines', async ({ page }) => {
  const audio: string[] = []
  page.on('request', (req) => {
    const { pathname } = new URL(req.url())
    if (pathname.endsWith('.mp3')) audio.push(pathname)
  })
  await start(page, '/saud/')
  await page.locator('.topic-card[data-topic="expression"]').click()
  await answer(page, true)
  await expect.poll(() => audio.length).toBeGreaterThan(0)
  // Clips live once, at the site's root: never under saud/audio.
  expect(audio.every((path) => path.startsWith('/audio/'))).toBe(true)
  expect(audio.some((path) => path.startsWith('/audio/ar/ui/saud/'))).toBe(true)
})

test('production build asks the Hub guard for سعود’s own quiz', async ({ page }) => {
  await page.route('https://ahmad9077.github.io/quizzes-hub/**', async (route) => {
    const url = route.request().url()
    if (url.includes('config.js')) return route.fulfill({ contentType: 'text/javascript', body: 'window.QUIZZES_HUB_CONFIG = {}' })
    if (url.includes('access-guard.js')) {
      return route.fulfill({
        contentType: 'text/javascript',
        body: `window.__guardQuizId = document.currentScript.dataset.quizId;
               window.QuizzesHubAccessReady = Promise.resolve({ ok: true, quizId: 'arabic-grade1-saud', difficulty: 'easy' });`,
      })
    }
    return route.fulfill({ contentType: 'text/javascript', body: '' })
  })
  await page.goto('http://127.0.0.1:4188/arabic-grade1-quiz/saud/')
  await expect(page.getByRole('button', { name: /هيا نبدأ/ })).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { __guardQuizId: string }).__guardQuizId)).toBe('arabic-grade1-saud')
  await expect(page.locator('.preview-badge')).toHaveCount(0)
})

test('his page reads the word choices aloud, each tile lighting up in its turn', async ({ page }) => {
  test.setTimeout(60_000)
  const audio: string[] = []
  page.on('request', (req) => {
    const { pathname } = new URL(req.url())
    if (pathname.endsWith('.mp3')) audio.push(pathname)
  })
  await start(page, '/saud/')
  // «السلامة اللغوية»: every question there has word choices («أنا», «نحن» and their look-alikes).
  await page.locator('.topic-card[data-topic="pronouns"]').click()
  const { section } = await current(page, false)
  const tiles = await section.locator('.option.option-text').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-option')))
  expect(tiles.length).toBeGreaterThanOrEqual(2)
  // After the question, every tile takes its turn, and none stays lit.
  const lit = new Set<string>()
  await expect
    .poll(
      async () => {
        for (const id of await page.locator('.option.is-speaking').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-option') ?? ''))) lit.add(id)
        return lit.size
      },
      { timeout: 30_000, intervals: [100] },
    )
    .toBe(tiles.length)
  await expect(page.locator('.option.is-speaking')).toHaveCount(0, { timeout: 10_000 })
  expect(audio.filter((path) => path.startsWith('/audio/fs/word/')).length).toBeGreaterThanOrEqual(2)
  // A tap while a word is being read answers at once and ends the reading.
  await page.locator('.speaker-button').first().click()
  await expect(page.locator('.option.is-speaking')).toHaveCount(1, { timeout: 15_000 })
  await answer(page, true)
  await expect(page.locator('.option.is-speaking')).toHaveCount(0)
})

test('the main page does not read its word choices', async ({ page }) => {
  await start(page)
  await page.locator('.topic-card[data-topic="pronouns"]').click()
  await current(page, false)
  let lit = 0
  for (let n = 0; n < 40; n += 1) {
    lit += await page.locator('.option.is-speaking').count()
    await page.waitForTimeout(150)
  }
  expect(lit).toBe(0)
})

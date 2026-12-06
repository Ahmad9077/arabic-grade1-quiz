# اللغة العربية - الأول الابتدائي

A test-only practice site (no learn cards) for the third Grade 1 Arabic test, from the Ministry book «لغتي العربية»,
part 2, as the school's card lists it: lesson one (pages 206–211, «مَعَ حَمَدٍ قَلَمٌ.»), lesson two (pages 222–227,
«أَنَا أَمَلُ. أَسْكُنُ فِي بَيْتٍ سَعِيدٍ.») and السلامة اللغوية (pages 236 and 253, «أنا» and «نحن»). The second
test's letter lessons are gone.

| Lesson | From the book | On screen |
| --- | --- | --- |
| الفهم والاستيعاب | «أختار التكملة الصحيحة»، «الصورة المعبرة عن الدرس»، the lessons' questions | the sentence or question read aloud, then pictures or words to choose |
| الكلمات والجمل | «أصل الكلمة بالمشابهة»، «أرتب – أكتب – أقرأ»، «أكمل – أقرأ» | the same word among a look-alike; words tapped into order on a line; the missing word fills the gap |
| الحصيلة اللغوية | the plural of قلم and بيت, the synonym of أسكن | one thing or a group; أقلام / أعلام; أعيش / ألعب |
| البلاغة | the different shape, like shapes (page 211), what does not belong (page 227) | drawn smiling shapes; everyday things by shape; groups of pictures with one odd |
| السلامة اللغوية | «أحوط كلمة (أنا)»، «أظلل كلمة (نحن)»، «أكمل الجملة بالكلمة المناسبة» | the word among look-alikes; أنا or نحن into a sentence by its picture |
| أكتب بخط جميل | the lessons' «أكتب» | the sentences written over in grey on notebook lines with a finger |

The book's «أصل» boards are asked as choices (no matching boards unless the school's card asks for them).
Mock test: 14 questions in the book's order, headed «السؤال الأول» to «السؤال السادس» (3 · 3 · 2 · 2 · 3 · 1);
a sentence comes up once across the test. Every attempt is different: pictures, look-alikes and groups are drawn
afresh each round, words to order are shuffled, unseen questions come first.

Voices: words, sentences and the book's questions in Modern Standard Arabic with full diacritics (Layla, the approved
Arabic voice); instructions, help lines and cheers in Kuwaiti (Maryam), written for this quiz only — several lines
for every style and moment, dealt so none repeats twice running, no «…» in a spoken line (it is read as a sigh).
Pictures are emoji. One copy for every child.

## سعود's edition (`saud/`)
A second copy of the site for the Hub group of سعود, built from the same bundle: its page
`saud/index.html` marks the root with `data-edition="saud"`, and `EDITIONS` in `src/data/catalog.ts` gives it its
own Hub quiz (`arabic-grade1-saud`), lessons, questions, mock test, stars and lines. Nothing of the main edition
changes: same quiz id, keys, test and clips.

- His school's card (second test, Monday 7 December 2026): الفهم والاستيعاب pages 208–209, التعبير page 220,
  الحصيلة اللغوية page 226 (the plural of بيت, the synonym of أسكن), البلاغة page 227 (what does not belong),
  السلامة اللغوية pages 236 and 253. 46 questions in seven lessons; a 15-question mock test (3 · 5 · 2 · 1 · 3 · 1).
- «التعبير» is his own lesson, with keys of its own (`expression:…`): «أكمل – أقرأ: مع حمد ……» by the picture of
  what Hamad holds, then «أستبدل باسم حمد اسمي» — his name chosen, the sentence ordered, and «مَعَ سُعُودٍ قَلَمٌ.» copied.
- Maryam speaks to a boy there, with his name now and then: his own greeting, test opening and round endings, and
  cheers and kind words that join the shared ones (`ar/ui/saud/…`). The shared lines speak to every child alike.
- Where the choices are words, Layla reads each one after the question while its tile lights up (the user's
  request, 6 December 2026): `readsChoices: true` on the edition makes a round give every word tile its clip
  (`readChoices` in the catalog; pictures and shapes are not read). The words that only stand among his choices are
  `CHOICE_WORDS`, recorded as `fs/word/<id>` like the lesson's words. Whisper mishears a single word checked alone:
  check a new word after a carrier clip. The main edition does not read its choices.
- Its Hub seed is `integration/seed-arabic-grade1-saud.sql`; it creates no assignments and joins no group.
- A preview page of it alone: `npm run build:preview && node scripts/make-artifact-page.mjs saud`.

## Status
Published 29 November 2026 after the family’s approval: live on the Hub at https://haya-nt3lm.com/arabic-grade1-quiz/ (it replaced the second test). Not assigned to any account.

سعود's edition was published 6 December 2026 after the family’s approval, at https://haya-nt3lm.com/arabic-grade1-quiz/saud/ (Hub quiz `arabic-grade1-saud`, migration 038). Reading its word choices aloud was published the same day, after the user approved its preview.

## Development
```bash
npm install
npm run dev            # preview mode at http://127.0.0.1:4187
npm run check          # lint, types, unit tests, seed check, preview build
npx playwright test    # iPhone/iPad WebKit + desktop Chromium flows, sound and Hub contract
npm run build:hub      # production Hub build into dist-hub/ (base /arabic-grade1-quiz/)
```

- Content, permanent question keys and the book's sentences: `src/data/catalog.ts`
- Narration: `python3 scripts/generate-audio.py` (skips unchanged clips; `--only id --force` re-records a take;
  if the balance check times out, `ELEVEN_KNOWN_REMAINING=<credits>` lets it go on),
  `python3 scripts/check-audio.py` (local whisper transcription, no cloud; one-word clips are best re-checked after a
  lead-in clip), `python3 scripts/check-breaths.py public/audio` (sighs and long breaths inside a clip).
- Hub seeds: `npm run generate:hub-seed` → `integration/seed-arabic-grade1.sql` (removes the earlier tests' profiles)
  and `integration/seed-arabic-grade1-saud.sql` (سعود's edition).

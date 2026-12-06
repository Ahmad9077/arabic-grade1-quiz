import { useEffect, useMemo, useRef, useState } from 'react'
import { Art } from '../art/Art'
import { celebrate } from '../art/confetti'
import { useNarrator } from '../audio/NarratorContext'
import type { Cue } from '../audio/player'
import { sfx } from '../audio/sfx'
import { CHEERS, GAP, bare, roundClips, shown, type Line as Spoken, type Option, type Question } from '../data/catalog'
import { TONES, toneStyle, type ToneId } from '../data/tones'
import { EDITION_ID } from '../edition'
import { arabicNumber } from '../domain/format'
import { arrangeOptions, instructionFor, scrambleWords, testSlot } from '../domain/round'
import { cheerFor, explainClips, kindWord, sayLine } from '../domain/voice'
import type { Attempt } from '../hub/bridge'
import { TraceBoard } from './TraceBoard'
import { ArrowIcon, BigButton, CloseButton, SpeakerButton, StarIcon, order } from './ui'

// Narration starts once the question has settled on screen.
const ASK_DELAY_MS = 380

export interface Round {
  id: number
  kind: 'practice' | 'test'
  tone: ToneId
  questions: Question[]
}

interface QuizScreenProps {
  round: Round
  /** Play the mock-test introduction before the first question. */
  intro?: boolean
  onExit: () => void
  onFinish: (attempts: Attempt[]) => void
}

type Phase = 'asking' | 'answered'

export function QuizScreen({ round, intro = false, onExit, onFinish }: QuizScreenProps) {
  const narrator = useNarrator()
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('asking')
  const [chosen, setChosen] = useState<string | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  // What was said after the answer: the cheer or the kind word, then what «إعادة» replays.
  const [said, setSaid] = useState<{ line: Spoken; replay: Cue[] }>({ line: CHEERS[0]!, replay: [] })
  const streak = useRef(0)
  const [confirmExit, setConfirmExit] = useState(false)
  // The word choice being read aloud: its tile lights up.
  const [speaking, setSpeaking] = useState<string | null>(null)
  const tileRefs = useRef(new Map<string, HTMLButtonElement>())
  const bodyRef = useRef<HTMLDivElement>(null)

  const question = round.questions[index]!
  const options = useMemo(() => arrangeOptions(question), [question])
  const slot = round.kind === 'test' ? testSlot(index) : null
  const tone = round.kind === 'test' ? question.topic : round.tone
  const correctOption = question.options.find((option) => option.id === question.answer)
  const revealCues: Cue[] = question.reveal.map((id, n) => ({ clip: id, gap: n === 0 ? 300 : 220 }))
  // The question, then each word choice in the order the tiles stand (an edition that reads its choices).
  const askCues = useMemo<Cue[]>(
    () => [
      ...question.ask.map((id, n) => ({ clip: id, gap: n === 0 ? 0 : 160, onStart: () => setSpeaking(null) })),
      ...options.flatMap((option, n) => (option.clip ? [{ clip: option.clip, gap: n === 0 ? 380 : 260, onStart: () => setSpeaking(option.id) }] : [])),
    ],
    [question, options],
  )
  const ask = (cues: Cue[]) => void narrator.play(cues).then((finished) => finished && setSpeaking(null))

  // Load every clip of the round up front, so no question waits for its audio.
  useEffect(() => {
    narrator.preload(roundClips(round.questions, EDITION_ID))
  }, [narrator, round.questions])

  useEffect(() => {
    // The mock test opens with its introduction, and each of its questions with its heading.
    const before = [
      ...(intro && index === 0 ? [{ clip: sayLine('test-intro').clip }] : []),
      ...(slot?.first ? [{ clip: sayLine(`part-${slot.part}` as 'part-1').clip, gap: 300 }] : []),
    ]
    const opening = before.length > 0 ? [...before, { ...askCues[0]!, gap: 500 }, ...askCues.slice(1)] : askCues
    const timer = window.setTimeout(() => ask(opening), ASK_DELAY_MS)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the intro plays once, before question one
  }, [askCues, narrator])

  useEffect(() => () => narrator.stop(), [narrator])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [index])

  // Keep the answers in view above the feedback sheet on short phone screens.
  useEffect(() => {
    if (phase !== 'answered') return
    const timer = window.setTimeout(() => {
      const box = bodyRef.current?.getBoundingClientRect()
      const sheet = document.querySelector('.feedback')?.getBoundingClientRect()
      if (!box || !sheet) return
      const overlap = box.bottom + 12 - sheet.top
      if (overlap > 0) window.scrollBy({ top: overlap, behavior: 'smooth' })
    }, 650)
    return () => window.clearTimeout(timer)
  }, [phase])

  function replay() {
    if (phase === 'asking') ask(askCues)
    else void narrator.play(said.replay)
  }

  function settle(correct: boolean, chosenId: string, anchor?: HTMLElement | null) {
    setPhase('answered')
    setSpeaking(null)
    setAttempts((list) => [...list, { questionKey: question.key, chosen: chosenId, correct }])
    // A miss explains the answer: the word, or the sentence it makes.
    const explainCues: Cue[] = explainClips(question).map((id, n) => ({ clip: id, gap: n === 0 ? 300 : 220 }))
    if (correct) {
      sfx.correct()
      streak.current += 1
      const line = cheerFor(question, streak.current)
      setSaid({ line, replay: revealCues.length > 0 ? revealCues : explainCues })
      celebrate(anchor ?? undefined, TONES[tone].tone)
      void narrator.play([{ clip: line.clip, gap: 300 }, ...revealCues])
    } else {
      sfx.wrong()
      streak.current = 0
      const line = question.kind === 'trace' ? sayLine('review') : kindWord()
      setSaid({ line, replay: explainCues })
      void narrator.play([{ clip: line.clip, gap: 450 }, ...explainCues])
    }
  }

  function answer(option: Option) {
    if (phase !== 'asking') return
    narrator.stop()
    setChosen(option.id)
    settle(option.id === question.answer, option.id, tileRefs.current.get(option.id))
  }

  function next() {
    sfx.tap()
    narrator.stop()
    if (index + 1 >= round.questions.length) {
      onFinish(attempts)
      return
    }
    setIndex(index + 1)
    setPhase('asking')
    setChosen(null)
    setSpeaking(null)
  }

  const lastCorrect = attempts.at(-1)?.correct ?? false
  const answered = phase === 'answered'
  const chosenOption = question.options.find((option) => option.id === chosen)

  function optionState(option: Option): string {
    const isChosen = chosen === option.id
    const isAnswer = option.id === question.answer
    if (!answered) return ''
    if (isChosen) return isAnswer ? 'is-correct' : 'is-wrong'
    return isAnswer ? 'is-reveal' : 'is-dim'
  }

  function tileRef(id: string) {
    return (node: HTMLButtonElement | null) => {
      if (node) tileRefs.current.set(id, node)
      else tileRefs.current.delete(id)
    }
  }

  return (
    <main className={`screen quiz-screen ${answered ? 'has-feedback' : ''}`} style={toneStyle(tone)}>
      <header className="top-bar quiz-top">
        <CloseButton onClick={() => setConfirmExit(true)} />
        <div className="track" aria-label={`السؤال ${arabicNumber(index + 1)} من ${arabicNumber(round.questions.length)}`}>
          {round.questions.map((entry, n) => {
            const attempt = attempts[n]
            const state = attempt ? (attempt.correct ? 'is-right' : 'is-miss') : n === index ? 'is-current' : ''
            return (
              <span key={entry.key} className={`track-step ${state}`}>
                {attempt?.correct ? (
                  <span className="track-star pop">
                    <StarIcon />
                  </span>
                ) : null}
              </span>
            )
          })}
        </div>
        <span className="quiz-count">
          {arabicNumber(index + 1)}/{arabicNumber(round.questions.length)}
        </span>
      </header>

      <section
        key={`${round.id}-${index}`}
        className={`question question-${question.kind} format-${question.format} topic-${question.topic} question-in`}
        data-question-key={question.key}
        data-format={question.format}
      >
        <div className="paper-head">
          <div className="paper-line">
            {slot ? <span className="paper-part">{slot.title}:</span> : null}
            <h1 className="paper-instruction">{instructionFor(question)}</h1>
          </div>
          <div className="paper-help">
            <SpeakerButton onClick={replay} />
            <p>{question.help}</p>
          </div>
        </div>

        <div ref={bodyRef} className="paper-box">
          {question.kind === 'trace' ? (
            <TraceBoard
              key={question.key}
              text={question.text ?? ''}
              locked={answered}
              onMiss={() => {
                sfx.wrong()
                void narrator.play([{ clip: sayLine('trace-again').clip }])
              }}
              onDone={(correct, board) => settle(correct, correct ? 'traced' : 'not-traced', board)}
            />
          ) : null}

          {question.kind === 'order' && question.words ? (
            <OrderBoard key={question.key} words={question.words} answered={answered} good={lastCorrect} onDone={(built, anchor) => settle(built === question.answer, built, anchor)} />
          ) : null}

          {question.kind === 'pick' ? (
            <>
              {question.subject || question.prompt ? (
                <div className={`stage ${question.subject && question.prompt ? 'has-both' : ''}`}>
                  {question.subject ? (
                    <div className={`subject pop ${subjectKind(question.subject)}`} style={order(0, { '--base-delay': '80ms' })} aria-hidden="true">
                      <span className="subject-art">
                        <Art art={question.subject} />
                      </span>
                    </div>
                  ) : null}
                  {question.prompt ? (
                    <Prompt text={question.prompt} filled={answered ? fillText(chosenOption ?? correctOption) : null} tone={answered ? (lastCorrect ? 'good' : 'miss') : null} />
                  ) : null}
                </div>
              ) : null}
              <div className={`options holds-${optionKind(options[0]?.art ?? '')} count-${options.length}`} dir="rtl">
                {options.map((option, n) => {
                  const state = optionState(option)
                  return (
                    <div key={option.id} className="option-slot rise" style={order(n, { '--base-delay': '140ms' })}>
                      <button
                        ref={tileRef(option.id)}
                        type="button"
                        className={`option ${optionKind(option.art)} ${state} ${!answered && speaking === option.id ? 'is-speaking' : ''}`}
                        onClick={() => answer(option)}
                        disabled={answered}
                        aria-label={option.label}
                        data-option={option.id}
                      >
                        <span className="option-art" aria-hidden="true">
                          <Art art={option.art} />
                        </span>
                        {state === 'is-correct' || state === 'is-reveal' ? <InkRing tone="good" /> : state === 'is-wrong' ? <InkRing tone="miss" /> : null}
                      </button>
                    </div>
                  )
                })}
              </div>
            </>
          ) : null}
        </div>
      </section>

      {answered ? (
        <aside key={`feedback-${index}`} className={`feedback ${lastCorrect ? 'feedback-good' : 'feedback-miss'}`} role="status">
          <div className="feedback-head">
            {lastCorrect ? (
              <span className="feedback-star spin-in">
                <StarIcon />
              </span>
            ) : (
              <span className="feedback-bulb" aria-hidden="true">
                <Art art="💡" />
              </span>
            )}
            <div className="feedback-titles">
              {lastCorrect || question.kind === 'trace' ? (
                <p className="feedback-title">{shown(said.line.text)}</p>
              ) : (
                <>
                  <p className="feedback-encourage">{shown(said.line.text)}</p>
                  <p className="feedback-title">الجواب الصحيح:</p>
                  {correctOption && !correctOption.art.startsWith('txt:') ? (
                    <span className={`feedback-answer ${optionKind(correctOption.art)}`} aria-label={correctOption.label}>
                      <Art art={correctOption.art} />
                    </span>
                  ) : null}
                </>
              )}
            </div>
          </div>
          <p className={`feedback-note ${question.topic === 'rhetoric' ? 'is-plain' : ''}`} dir="rtl">
            {question.note}
          </p>
          <div className="feedback-actions">
            <SpeakerButton onClick={() => void narrator.play(said.replay)} label="إعادة" />
            <BigButton onClick={next} pulse className="next-button">
              {index + 1 >= round.questions.length ? 'النتيجة' : 'التالي'}
              <ArrowIcon direction="next" />
            </BigButton>
          </div>
        </aside>
      ) : null}

      {confirmExit ? (
        <div className="sheet-backdrop fade-in">
          <div className="sheet pop" role="dialog" aria-modal="true" aria-labelledby="exit-title">
            <p id="exit-title" className="sheet-title">
              نطلع من الجولة؟
            </p>
            <p className="sheet-sub">إجابات هذي الجولة ما راح تنحفظ.</p>
            <div className="sheet-actions">
              <BigButton onClick={() => setConfirmExit(false)}>نكمل</BigButton>
              <BigButton tone="paper" onClick={onExit}>
                خروج
              </BigButton>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  )
}

/** The word that goes into a sentence's gap: a word choice as written, a picture by its name. */
function fillText(option: Option | undefined): string | null {
  if (!option) return null
  return option.art.startsWith('txt:') ? option.art.slice(4) : option.label
}

/** The sentence or question to read, with its gap as a dashed box until it is filled. */
function Prompt({ text, filled, tone }: { text: string; filled: string | null; tone: 'good' | 'miss' | null }) {
  const [before, after] = text.includes(GAP) ? text.split(GAP) : [text, null]
  return (
    <p className="prompt-line pop" dir="rtl" style={order(1, { '--base-delay': '100ms' })}>
      {before}
      {after !== null ? (
        <>
          <span className={`gap-box ${filled ? `is-filled is-${tone} pop` : ''}`} aria-label={filled ? bare(filled) : 'فراغ'}>
            {filled ?? '\u00a0'}
          </span>
          {after}
        </>
      ) : null}
    </p>
  )
}

/**
 * «أرتب»: the sentence's words, shuffled; each tap moves one onto the line, from the right.
 * A word on the line goes back with a tap until the last one is placed: then it is marked.
 */
function OrderBoard({ words, answered, good, onDone }: { words: string[]; answered: boolean; good: boolean; onDone: (built: string, anchor: HTMLElement | null) => void }) {
  const tiles = useMemo(() => scrambleWords(words), [words])
  const [placed, setPlaced] = useState<number[]>([])
  const lineRef = useRef<HTMLDivElement>(null)

  function put(tile: number) {
    if (answered || placed.includes(tile)) return
    sfx.tap()
    const next = [...placed, tile]
    setPlaced(next)
    if (next.length === tiles.length) onDone(next.map((n) => bare(tiles[n]!)).join(' '), lineRef.current)
  }

  function takeBack(at: number) {
    if (answered) return
    sfx.tap()
    setPlaced(placed.filter((_, n) => n !== at))
  }

  return (
    <div className="order-board">
      <div ref={lineRef} className={`order-line ${answered ? (good ? 'is-good' : 'is-miss') : ''}`} dir="rtl" aria-label="الجملة">
        {words.map((_, n) => {
          const tile = placed[n]
          const slot =
            tile === undefined ? (
              <span key={`gap-${n}`} className="order-gap" aria-hidden="true" />
            ) : (
              <button key={`word-${tile}`} type="button" className="order-word pop" onClick={() => takeBack(n)} disabled={answered} aria-label={`${bare(tiles[tile]!)}، نرجعها`}>
                {tiles[tile]}
              </button>
            )
          // The full stop stays with the last word, never alone on a line.
          return n < words.length - 1 ? (
            slot
          ) : (
            <span key="end" className="order-end">
              {slot}
              <span className="order-stop" aria-hidden="true">
                .
              </span>
            </span>
          )
        })}
      </div>
      <div className="order-tiles" dir="rtl">
        {tiles.map((word, n) => (
          <button
            key={n}
            type="button"
            className={`order-tile press rise ${placed.includes(n) ? 'is-used' : ''}`}
            style={order(n, { '--base-delay': '140ms' })}
            onClick={() => put(n)}
            disabled={answered || placed.includes(n)}
            aria-label={bare(word)}
            data-word={bare(word)}
          >
            {word}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Words are set in the reading font; scenes, groups and shapes have their own frames. */
export function optionKind(art: string): string {
  if (art.startsWith('txt:')) return 'option-text'
  if (art.startsWith('scene:')) return 'option-scene'
  if (art.startsWith('many:')) return 'option-many'
  if (art.startsWith('shape:') || art.startsWith('face:')) return 'option-shape'
  return 'option-picture'
}

function subjectKind(art: string): string {
  if (art.startsWith('txt:')) return 'subject-text'
  if (art.startsWith('shape:')) return 'subject-shape'
  return 'subject-picture'
}

/** A hand-drawn ring, like the pen circle on a marked test paper. */
function InkRing({ tone }: { tone: 'good' | 'miss' }) {
  return (
    <svg className={`ink-ring ink-${tone}`} viewBox="0 0 120 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M58 7 C 24 6, 4 24, 6 50 C 8 79, 34 95, 64 94 C 96 93, 115 74, 114 49 C 113 24, 90 8, 54 9 C 42 10, 32 13, 25 18" pathLength="100" />
    </svg>
  )
}

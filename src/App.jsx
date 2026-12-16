import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { AppHeader, PatientHeader, Tabs } from './Chrome.jsx'
import { TissueForm, Listening, WoundImages, Fab, TISSUE_GROUPS } from './Part1.jsx'
import { SummaryList, AgentBar, Progress, Z15, Z15b, Z16, ZGap, Z19, EndCard, WIZ } from './Part2.jsx'
import { Toast, HotContext, EASE_OUT_EXPO } from './ui.jsx'

const STAGE_W = 862
const STAGE_H = 1372

const HINTS = {
  P1: 'Let AI listen to the visit.',
  P2: 'AI only listens once the clinician switches it on. Tap Finished when the visit ends.',
  P3: 'Dashed means AI drafted it. Change adherent yellow slough to 26% – 50%, then confirm.',
  P4: 'AI flags what it isn’t sure of. Correct the flagged detection, then confirm.',
  Z9: 'The visit is documented. Let the agent draft the summary.',
  Z10: 'Every step stays visible, and the clinician can stop it at any time.',
  Z15: 'The agent is confident. Is it right?',
  Z15b: 'Pick 05/02, the last visit. The agent recalculates.',
  Z16: 'Two sources disagree. The clinician decides.',
  Z17: 'Not every field matters at every visit.',
  Z19: 'Every line traces back to a source. Scroll down and submit when it’s right.',
  END: 'That’s the whole visit. Start again to try a different choice.',
}

const WIZARD = ['Z15', 'Z15b', 'Z16', 'Z17', 'Z19']
const PART1 = ['P1', 'P2', 'P3', 'P4']

function freshAnswers() {
  const a = {}
  TISSUE_GROUPS.forEach((g) => (a[g.id] = { ai: g.ai, user: null }))
  return a
}

function useStageScale() {
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return scale
}

export default function App() {
  const reduce = useReducedMotion()
  const scale = useStageScale()
  const embedded = typeof window !== 'undefined' && window.self !== window.top

  const [screen, setScreen] = useState('P1')
  const [answers, setAnswers] = useState(freshAnswers)
  const [tissueConfirmed, setTissueConfirmed] = useState(false)
  const [photo2, setPhoto2] = useState({ value: 'Moist yellow slough', verified: false })
  const [imagesConfirmed, setImagesConfirmed] = useState(false)
  const [steps, setSteps] = useState(['next', 'next', 'next'])
  const [pick, setPick] = useState(null)
  const [dressing, setDressing] = useState(null)
  const [toastMsg, setToastMsg] = useState(null)
  const [dir, setDir] = useState('slide')
  const [flash, setFlash] = useState(0)

  const flashTimer = useRef(null)
  const timers = useRef([])
  const toastTimer = useRef(null)
  const scrollRef = useRef(null)

  const toast = useCallback((text) => {
    clearTimeout(toastTimer.current)
    setToastMsg({ text, id: Date.now() })
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200)
  }, [])
  const inactive = useCallback(() => toast('Not part of this demo.'), [toast])

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => clearTimers, [])

  const isWizard = WIZARD.includes(screen)
  const contentKey = PART1.includes(screen) ? screen : screen === 'END' ? 'END' : 'SUM'

  // Scroll back to the top whenever the content or wizard step changes.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: 0 })
  }, [screen])

  const go = (next, how = 'slide') => {
    setDir(how)
    setScreen(next)
  }

  /* ----- Part 1 actions ----- */
  const pickAnswer = (id, opt) =>
    setAnswers((a) => ({ ...a, [id]: { ...a[id], user: opt === a[id].ai ? null : opt } }))

  const confirmTissue = () => {
    setTissueConfirmed(true)
    later(700, () => go('P4', 'fade'))
  }
  const confirmImages = () => {
    setImagesConfirmed(true)
    later(700, () => go('Z9', 'fade'))
  }

  /* ----- Part 2 actions ----- */
  const runAgent = () => {
    clearTimers()
    go('Z10', 'none')
    setSteps(['working', 'next', 'next'])
    later(2500, () => setSteps(['done', 'next', 'next']))
    later(3300, () => setSteps(['done', 'working', 'next']))
    later(5800, () => setSteps(['done', 'done', 'next']))
    later(6600, () => setSteps(['done', 'done', 'working']))
    later(8100, () => setSteps(['done', 'done', 'done']))
    later(8700, () => go('Z15', 'fade'))
  }
  const stopAgent = () => {
    clearTimers()
    setSteps(['next', 'next', 'next'])
    go('Z9', 'none')
  }

  const skipToAgent = () => {
    clearTimers()
    setAnswers((a) => ({ ...a, ays: { ...a.ays, user: '26% – 50%' } }))
    setTissueConfirmed(true)
    setPhoto2({ value: 'Adherent yellow slough', verified: true })
    setImagesConfirmed(true)
    go('Z9', 'fade')
  }

  const restart = () => {
    clearTimers()
    setAnswers(freshAnswers())
    setTissueConfirmed(false)
    setPhoto2({ value: 'Moist yellow slough', verified: false })
    setImagesConfirmed(false)
    setSteps(['next', 'next', 'next'])
    setPick(null)
    setDressing(null)
    go('P1', 'fade')
  }

  /* The one thing to tap next gets a pulsing ring. */
  const hot = (() => {
    switch (screen) {
      case 'P1': return 'switch'
      case 'P2': return 'finished'
      case 'P3': return tissueConfirmed ? null : answers.ays.user !== '26% – 50%' ? 'opt-ays-26' : 'confirm-tissue'
      case 'P4': return imagesConfirmed ? null : !photo2.verified ? 'detect' : 'confirm-images'
      case 'Z9': return 'draft'
      case 'Z15': return 'no-photo'
      case 'Z15b': return pick ? 'use-photo' : 'pick-0502'
      case 'Z16': return dressing ? 'confirm-dressing' : 'dressing-opts'
      case 'Z17': return 'skip-gap'
      case 'Z19': return 'submit'
      case 'END': return 'restart'
      default: return null
    }
  })()

  // A wrong tap (any other control) makes the next target pulse twice, then it stops.
  const onScreenClick = (e) => {
    if (!hot) return
    const ctl = e.target.closest('button, [role="radio"], [role="option"]')
    if (!ctl || ctl.closest('.hot-target')) return
    clearTimeout(flashTimer.current)
    setFlash(0)
    requestAnimationFrame(() => setFlash(Date.now()))
    flashTimer.current = setTimeout(() => setFlash(0), 3300)
  }
  useEffect(() => {
    clearTimeout(flashTimer.current)
    setFlash(0)
  }, [hot])

  const ays = answers.ays.user || answers.ays.ai
  const tissueLine = `Adherent yellow slough ${ays.replace('% – ', ' to ').replace('None', 'none')}`

  /* ----- derived chrome ----- */
  const activeTab = screen === 'P4' ? 'Wound images' : PART1.includes(screen) ? 'Characteristics of tissue' : 'Summary'
  const part = PART1.includes(screen) ? 1 : 2
  const status = isWizard || screen === 'END' ? 'Saved' : null
  const barMode = screen === 'Z9' ? 'ready' : screen === 'Z10' ? 'running' : 'hidden'
  const fab = screen === 'P1' || screen === 'P3' ? 'Exposed structures' : screen === 'P4' ? 'Measurement' : null

  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.3 } }

  const slideVariants = {
    enter: (d) => (reduce || d !== 'slide' ? { opacity: 0, x: 0 } : { x: '100%', opacity: 1 }),
    center: (d) => ({ x: 0, opacity: 1, transition: d === 'slide' && !reduce ? { duration: 0.8, ease: EASE_OUT_EXPO } : { duration: 0.2 } }),
    exit: (d) => (reduce || d !== 'slide' ? { opacity: 0, transition: { duration: 0.2 } } : { x: '-100%', opacity: 1, transition: { duration: 0.8, ease: EASE_OUT_EXPO } }),
  }

  const wizardBody = () => {
    switch (screen) {
      case 'Z15':
        return <Z15 onNo={() => go('Z15b', 'fade')} onInactive={inactive} />
      case 'Z15b':
        return <Z15b pick={pick} setPick={setPick} onUse={() => go('Z16')} onInactive={inactive} toast={toast} />
      case 'Z16':
        return <Z16 dressing={dressing} setDressing={setDressing} onConfirm={() => go('Z17')} onInactive={inactive} toast={toast} />
      case 'Z17':
        return <ZGap field="Appearance" onSkip={() => go('Z19')} onInactive={inactive} />
      case 'Z19':
        return <Z19 tissueLine={tissueLine} dressing={dressing} onSubmit={() => go('END', 'fade')} onInactive={inactive} />
      default:
        return null
    }
  }

  return (
    <HotContext.Provider value={{ id: hot, flash: !!flash }}>
    <div className={`viewport ${embedded ? 'embedded' : 'standalone'}`}>
      <div className="stage" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}>
        {/* Above the iPad: which part of the visit, and a shortcut to the agent */}
        <div className="above">
          <div className="parts" aria-label="Progress through the visit">
            <span className={`part ${part === 1 ? 'on' : ''}`}>Part 1 · AI assistant</span>
            <span className="part-sep" aria-hidden="true">→</span>
            <span className={`part ${part === 2 ? 'on' : ''}`}>Part 2 · Agent</span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {part === 1 ? (
              <motion.button key="skip" type="button" className="skip-link" onClick={skipToAgent} {...fade}>
                Skip to the agent →
              </motion.button>
            ) : (
              <motion.button key="back" type="button" className="skip-link" onClick={restart} {...fade}>
                ← Back to the AI assistant
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* The iPad */}
        <div className="ipad">
          <span className="ipad-btn b1" /><span className="ipad-btn b2" /><span className="ipad-btn b3" />
          <span className="speaker" />
          <span className="home" />
          <div className="screen" onClickCapture={onScreenClick}>
            <AppHeader status={status} onInactive={inactive} />
            <PatientHeader onInactive={inactive} />
            <Tabs active={activeTab} onInactive={inactive} />

            <div className="content" ref={scrollRef}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={contentKey} className="content-inner" {...fade}>
                  {screen === 'P1' && (
                    <TissueForm mode="empty" answers={answers} confirmed={false} onSwitchToAI={() => go('P2', 'fade')} onInactive={inactive} toast={toast} />
                  )}
                  {screen === 'P2' && <Listening onFinished={() => go('P3', 'fade')} onInactive={inactive} />}
                  {screen === 'P3' && (
                    <TissueForm mode="drafted" answers={answers} confirmed={tissueConfirmed} onPick={pickAnswer} onConfirm={confirmTissue} onInactive={inactive} toast={toast} />
                  )}
                  {screen === 'P4' && (
                    <WoundImages photo2={photo2} setPhoto2={setPhoto2} confirmed={imagesConfirmed} onConfirm={confirmImages} onInactive={inactive} toast={toast} />
                  )}
                  {contentKey === 'SUM' && (
                    <div className="screen-pad">
                      <h2 className="h-sum">Summary</h2>
                      <AnimatePresence mode="wait" initial={false}>
                        {isWizard ? (
                          <motion.div key="wiz" {...fade}>
                            <Progress step={screen} />
                            <div className="slide-area">
                              <AnimatePresence initial={false} mode="popLayout" custom={dir}>
                                <motion.div key={screen} custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit" className="slide">
                                  {wizardBody()}
                                </motion.div>
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div key="list" {...fade}>
                            <SummaryList tissueConfirmed={tissueConfirmed} onInactive={inactive} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                  {screen === 'END' && <EndCard onRestart={restart} />}
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {fab && (
                <motion.div key={fab} className="fab-wrap" {...fade}>
                  <Fab onInactive={inactive}>{fab}</Fab>
                </motion.div>
              )}
            </AnimatePresence>

            <AgentBar mode={barMode} steps={steps} onDraft={runAgent} onStop={stopAgent} onInactive={inactive} />
            <Toast message={toastMsg} />
          </div>
        </div>

        {/* Below the iPad: one hint for this step, and the concept tag */}
        <div className="below">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={HINTS[screen]} className="hint" {...fade}>
              {HINTS[screen]}
            </motion.p>
          </AnimatePresence>
          <p className="tag">Concept · simulated AI · dummy data</p>
        </div>
      </div>
      <div className="sr-only" aria-live="polite">{HINTS[screen]}</div>
    </div>
    </HotContext.Provider>
  )
}

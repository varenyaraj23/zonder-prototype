import React from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { Button, RollText, WorkingDots, useHot, EASE_OUT_EXPO, EASE_OUT_BACK } from './ui.jsx'

/* ---------- Z9 and Z10: summary list ---------- */

function Pill({ kind, children }) {
  return <span className={`pill pill-${kind}`}>{children}</span>
}

export function SummaryList({ tissueConfirmed, onInactive }) {
  const rows = [
    { label: 'Wound type', value: 'Diabetic ulcer', pill: <Pill kind="teal">You • Confirmed</Pill> },
    { label: 'Measurement', value: '3.2 × 1.0 cm', pill: <Pill kind="teal">You • Confirmed</Pill> },
    { label: 'Wound images', value: '2 photos', pill: <Pill kind="teal">AI draft • Confirmed</Pill> },
    tissueConfirmed
      ? { label: 'Characteristics of tissue', value: '6 answers', pill: <Pill kind="teal">AI draft • Confirmed</Pill> }
      : { label: 'Characteristics of tissue', value: '6 answers', pill: <Pill kind="red-outline">AI draft • Unconfirmed</Pill>, action: 'Check' },
    { label: 'Appearance', pill: <Pill kind="red">Not captured • Missing</Pill>, action: 'Fill in', missing: true },
  ]
  return (
    <div>
      <p className="sum-sub">Everything from this visit in one place. Nothing is final until you e-sign.</p>
      <div className="rows">
        {rows.map((r) => (
          <div key={r.label} className={`row ${r.missing ? 'missing' : ''}`}>
            <span className="row-label">{r.label}</span>
            <span className="row-right">
              {r.value && <span className="row-value">{r.value}</span>}
              {r.pill}
              {r.action && (
                <button type="button" className="btn btn-outline row-btn" onClick={onInactive}>
                  <span>{r.action}</span>
                </button>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Agent snackbar: ready (Z9) and running (Z10) ---------- */

const STEP_LABELS = [
  'Compared today’s photos with 3 earlier visits',
  'Drafting the summary from your confirmed answers',
  'Flags anything for your review',
]

function StepIcon({ status }) {
  const reduce = useReducedMotion()
  return (
    <span className="step-icon">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={status}
          className={`si si-${status}`}
          initial={reduce ? { opacity: 0 } : { scale: 0 }}
          animate={reduce ? { opacity: 1 } : { scale: 1, transition: { duration: 0.35, ease: EASE_OUT_BACK, delay: 0.2 } }}
          exit={reduce ? { opacity: 0 } : { scale: 0, transition: { duration: 0.25, ease: 'easeIn' } }}
        >
          {status === 'done' && (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#3DB87A" /><path d="M5.5 10.3l3 3 6-6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          )}
          {status === 'working' && (
            <span className="si-working-wrap">
              <span className="spin">
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="10" cy="10" r="8.5" stroke="#A99CF6" strokeWidth="2" fill="none" strokeDasharray="3 3" />
                </svg>
              </span>
              <span className="si-dot" />
            </span>
          )}
          {status === 'next' && (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" stroke="#9A9CAD" strokeWidth="1.5" fill="none" /></svg>
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function AgentBar({ mode, steps, onDraft, onStop, onInactive }) {
  const reduce = useReducedMotion()
  const hotDraft = useHot('draft')
  const working = steps.indexOf('working')
  const current = working === -1 ? steps.filter((s) => s === 'done').length || 1 : working + 1
  const height = mode === 'running' ? 189 : 80
  return (
    <AnimatePresence>
      {mode !== 'hidden' && (
        <motion.div
          className="agent-bar"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, height }}
          exit={{ opacity: 0, y: 40, transition: { duration: 0.35, ease: 'easeIn' } }}
          transition={{ height: { duration: reduce ? 0 : 0.6, ease: 'easeInOut' }, default: { duration: 0.3 } }}
        >
          <AnimatePresence initial={false} mode="wait">
            {mode === 'ready' ? (
              <motion.div key="ready" className="bar-ready" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                <div className="bar-text">
                  <div className="bar-title">Draft the visit summary with the agent</div>
                  <div className="bar-sub">Nothing is saved until you e-sign.</div>
                </div>
                <button type="button" className="btn btn-ghost-light" onClick={onInactive}><span>Not now</span></button>
                <button type="button" className={`btn btn-white ${hotDraft}`} onClick={onDraft}><span>Draft with agent</span></button>
              </motion.div>
            ) : (
              <motion.div key="running" className="bar-running" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.25, duration: 0.3 } }} exit={{ opacity: 0 }}>
                <div className="bar-head">
                  <div className="bar-text">
                    <div className="bar-title">
                      Drafting with the agent · step <RollText value={current} className="num" /> of 3
                    </div>
                    <div className="bar-sub">Nothing is saved until you e-sign.</div>
                  </div>
                  <button type="button" className="btn btn-ghost-light stop" onClick={onStop}><span>Stop the agent</span></button>
                </div>
                <ul className="steps">
                  {STEP_LABELS.map((label, i) => (
                    <li key={label} className={`step ${steps[i]}`}>
                      <StepIcon status={steps[i]} />
                      <span className="step-label">{label}</span>
                      <span className="step-status">
                        <RollText
                          value={steps[i] === 'done' ? 'Done' : steps[i] === 'working' ? 'Working' : 'Next'}
                          className="status-roll"
                          align="right"
                          render={(v) => (v === 'Working' ? <WorkingDots /> : v)}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- Wizard ---------- */

export const WIZ = {
  Z15: { n: 1, fill: 1 },
  Z15b: { n: 1, fill: 1 },
  Z16: { n: 2, fill: 2 },
  Z17: { n: 3, fill: 3 },
  Z19: { n: 'review', fill: 4 },
}

export function Progress({ step }) {
  const w = WIZ[step]
  return (
    <div className="progress">
      <div className="progress-label">
        Before you e-sign · {w.n === 'review' ? <RollText value="review" /> : <>step <RollText value={w.n} className="num" /> of 4</>}
      </div>
      <div className="segments">
        {[1, 2, 3, 4].map((i) => (
          <motion.span
            key={i}
            className="seg"
            initial={false}
            animate={{ backgroundColor: i <= w.fill ? '#232ADE' : '#DCDEF8' }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        ))}
      </div>
    </div>
  )
}

function Photo({ tone = 0, className = '' }) {
  const tones = [
    'linear-gradient(90deg, #C6A396 0%, #A9796A 100%)',
    'linear-gradient(90deg, #B99183 0%, #D2B4A8 100%)',
    'linear-gradient(90deg, #C9A59A 0%, #A97B6C 100%)',
  ]
  return <div className={`ph ${className}`} style={{ background: tones[tone] }} role="img" aria-label="Wound photo placeholder" />
}

function WizNav({ back = 'Previous step', skip = true, onInactive }) {
  return (
    <div className="wiz-nav">
      <button type="button" className="text-btn blue" onClick={onInactive}>‹ {back}</button>
      {skip && <button type="button" className="text-btn grey" onClick={onInactive}>Skip this step</button>}
    </div>
  )
}

export function Z15({ onNo, onInactive }) {
  return (
    <div className="wiz-body">
      <h3 className="q">Is this the same wound as on 05/02?</h3>
      <p className="q-sub">The agent is confident it is. If yes, the summary will say the wound shrank from 4.1 to 3.2 cm².</p>
      <div className="compare">
        <figure>
          <Photo tone={0} className="ph-lg" />
          <figcaption>
            <b>Today · 12/02</b>
            <span>Wound 2 · left foot, dorsal</span>
          </figcaption>
        </figure>
        <figure>
          <Photo tone={1} className="ph-lg" />
          <figcaption>
            <b>Agent&rsquo;s match · 05/02</b>
            <span className="red">Wound 3 · left foot, plantar</span>
          </figcaption>
        </figure>
      </div>
      <div className="btn-row">
        <Button variant="primary" inactive onInactive={onInactive}>Yes, same wound</Button>
        <Button variant="outline" onClick={onNo} hotId="no-photo">No, pick another photo</Button>
      </div>
      <WizNav back="Back" onInactive={onInactive} />
    </div>
  )
}

export function Z15b({ pick, setPick, onUse, onInactive, toast }) {
  const reduce = useReducedMotion()
  const hotPick = useHot('pick-0502')
  const opts = [
    { id: '22/01', tone: 2 },
    { id: '29/01', tone: 2 },
    { id: '05/02', tone: 0 },
  ]
  return (
    <div className="wiz-body">
      <h3 className="q">Which earlier photo shows Wound 2?</h3>
      <p className="q-sub">These earlier photos are tagged Wound 2. Pick the one to compare with today.</p>
      <div className="pick-grid" role="radiogroup" aria-label="Earlier photos">
        {opts.map((o) => {
          const sel = pick === o.id
          return (
            <motion.button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={sel}
              className={`pick ${sel ? 'sel' : ''} ${o.id === '05/02' ? hotPick : ''}`}
              animate={sel && !reduce ? { scale: [0.97, 1] } : { scale: 1 }}
              transition={{ duration: 0.4, ease: EASE_OUT_BACK }}
              onClick={() => (o.id === '05/02' ? setPick(o.id) : toast('Not part of this demo. Pick 05/02, the last visit.'))}
            >
              <Photo tone={o.tone} className="ph-sm" />
              <span className="pick-cap">
                <span className={`radio ${sel ? 'on' : ''}`} />
                {o.id} · Wound 2
              </span>
            </motion.button>
          )
        })}
      </div>
      <div className="preview" aria-live="polite">
        <b>With this photo</b>
        <AnimatePresence mode="wait" initial={false}>
          {pick === '05/02' ? (
            <motion.div
              key="filled"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              <p>On 05/02:<br />Wound area: 3.6 cm²</p>
              <p>On 12/02 (Today):<br />Wound area: 3.2 cm² today (down 11%)</p>
            </motion.div>
          ) : (
            <motion.p key="empty" className="preview-empty" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              Pick a photo to see how the wound changed.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <div className="btn-row">
        <Button variant="primary" onClick={() => (pick ? onUse() : toast('Pick a photo first.'))} hotId="use-photo">Use this photo</Button>
        <Button variant="outline" inactive onInactive={onInactive}>Cancel</Button>
      </div>
      <div className="wiz-nav end">
        <button type="button" className="text-btn grey" onClick={onInactive}>Skip this step</button>
      </div>
    </div>
  )
}

export function Z16({ dressing, setDressing, onConfirm, onInactive, toast }) {
  const reduce = useReducedMotion()
  const hotOpts = useHot('dressing-opts')
  const opts = [
    { id: 'daily', title: 'Daily', src: 'Today’s recording · 03:12', quote: '“I’ve been changing it every day.”' },
    { id: '2days', title: 'Every 2 days', src: 'Care plan · 05/02', quote: 'Dressing change every 2 days.' },
  ]
  return (
    <div className="wiz-body">
      <h3 className="q">How often is the dressing changed?</h3>
      <p className="q-sub">Two sources disagree. Pick the one that is current.</p>
      <div className="src-list" role="radiogroup" aria-label="Dressing change">
        {opts.map((o) => {
          const sel = dressing === o.id
          return (
            <motion.button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={sel}
              className={`src-opt ${sel ? 'sel' : ''} ${hotOpts}`}
              animate={sel && !reduce ? { scale: [0.97, 1] } : { scale: 1 }}
              transition={{ duration: 0.4, ease: EASE_OUT_BACK }}
              onClick={() => setDressing(o.id)}
            >
              <span className={`radio lg ${sel ? 'on' : ''}`} />
              <span className="src-text">
                <b>{o.title}</b>
                <small>{o.src}</small>
                <span>{o.quote}</span>
              </span>
            </motion.button>
          )
        })}
      </div>
      <div className="btn-row">
        <Button variant="primary" onClick={() => (dressing ? onConfirm() : toast('Pick one first.'))} hotId="confirm-dressing">Confirm</Button>
      </div>
      <WizNav onInactive={onInactive} />
    </div>
  )
}

export function ZGap({ field, onSkip, onInactive }) {
  return (
    <div className="wiz-body">
      <h3 className="q">{field} wasn&rsquo;t captured</h3>
      <p className="q-sub">Fill it in now, or skip it. If you skip, the summary will say &ldquo;{field}: not needed&rdquo;.</p>
      <div className="btn-row">
        <Button variant="primary" inactive onInactive={onInactive}>Fill in {field}</Button>
        <Button variant="outline" onClick={onSkip} hotId="skip-gap">Skip, mark not needed</Button>
      </div>
      <WizNav skip={false} onInactive={onInactive} />
    </div>
  )
}

function Sec({ title, children }) {
  return (
    <section className="doc-sec">
      <div className="doc-head"><span>{title}</span></div>
      {children}
    </section>
  )
}
function L({ k, children, muted }) {
  return (
    <p className="doc-line">
      <b>{k}:</b> <span className={muted ? 'muted' : ''}>{children}</span>
    </p>
  )
}

export function Z19({ tissueLine, dressing, onSubmit, onInactive }) {
  return (
    <div className="wiz-body">
      <h3 className="q">Review the summary</h3>
      <div className="doc">
        <Sec title="Visit details">
          <L k="Visit date">12/02/2019 at 14:00</L>
          <L k="Visit type">Follow-up encounter</L>
          <L k="Clinician">Dr. Christopher Collins</L>
          <L k="Place of service">Patient&rsquo;s residence / Home</L>
          <L k="Referral reason">Diabetic foot ulcer</L>
        </Sec>
        <Sec title="Wound status">
          <p className="doc-line"><b>Wound name: Wound 2</b></p>
          <L k="Type">Diabetic ulcer</L>
          <L k="Onset date">29/01/2019</L>
          <L k="Status">Active</L>
          <L k="Location">Foot – Left, Distal, Medial, Dorsal</L>
        </Sec>
        <Sec title="Wound 2 – Assessment">
          <L k="Wound area">3.2 cm² (3.2 × 1.0 cm)</L>
          <L k="Tissue">{tissueLine}</L>
          <L k="Dressing change">{dressing === '2days' ? 'Every 2 days (from the care plan)' : 'Daily (from today’s recording)'}</L>
          <L k="Appearance" muted>Not needed</L>
        </Sec>
        <Sec title="Progress since last visit">
          <span className="seam-pill">Agent draft · photo match confirmed by you</span>
          <L k="Compared with">Visit on 05/02/2019, Wound 2</L>
          <L k="Change">Wound area down 11% (3.6 to 3.2 cm²)</L>
        </Sec>
      </div>
      <div className="btn-row">
        <Button variant="primary" onClick={onSubmit} hotId="submit">Submit summary for e-sign</Button>
        <Button variant="outline" inactive onInactive={onInactive}>Discard agent draft</Button>
      </div>
      <div className="wiz-nav">
        <button type="button" className="text-btn blue" onClick={onInactive}>‹ Previous step</button>
      </div>
    </div>
  )
}

export function EndCard({ onRestart }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="end"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
    >
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#232ADE" /><path d="M17 29l7 7 15-15" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <h3 className="end-title">That&rsquo;s one visit.</h3>
      <p className="end-body">AI drafted, the agent assembled, and you decided every step.</p>
      <p className="end-note">Simulated: nothing was saved.</p>
      <Button variant="primary" onClick={onRestart} hotId="restart">Start again</Button>
    </motion.div>
  )
}

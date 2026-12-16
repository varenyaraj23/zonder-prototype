import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { Button, useHot, IconClose, IconSparkle, IconMic, IconCheckCircle, IconChevronRight, IconUpload } from './ui.jsx'

export const OPTIONS = ['None', '1% – 25%', '26% – 50%', '51% – 75%', '76% – 100%']

export const TISSUE_GROUPS = [
  { id: 'ays', label: 'Adherent yellow slough', ai: '1% – 25%' },
  { id: 'mys', label: 'Moist yellow slough', ai: '26% – 50%' },
  { id: 'dbe', label: 'Dry black eschar', ai: '26% – 50%' },
  { id: 'mbe', label: 'Moist black eschar', ai: 'None' },
  { id: 'epi', label: 'Epithelialization', ai: '1% – 25%' },
  { id: 'gra', label: 'Granulation', ai: '51% – 75%' },
]

export const DETECTIONS = ['Adherent yellow slough', 'Moist yellow slough', 'Dry black eschar', 'Granulation']

function AINote({ children }) {
  return (
    <div className="ai-note">
      <span className="ai-chip">AI</span>
      <span>{children}</span>
    </div>
  )
}

export function Fab({ children, onInactive }) {
  return (
    <button type="button" className="fab" onClick={onInactive}>
      <span>{children}</span>
      <IconChevronRight size={18} />
    </button>
  )
}

/* P1 and P3: Characteristics of tissue, before AI and with AI-drafted answers. */
export function TissueForm({ mode, answers, confirmed, onPick, onConfirm, onSwitchToAI, onInactive, toast }) {
  const drafted = mode === 'drafted'
  const hotSwitch = useHot('switch')
  const hotTarget = useHot('opt-ays-26')
  return (
    <div className="screen-pad">
      {mode === 'empty' ? (
        <div className="ai-banner">
          <span>You can also record this visit and let AI draft it</span>
          <button type="button" className={`btn btn-outline-strong switch-ai ${hotSwitch}`} onClick={onSwitchToAI}>
            <span>Switch to AI</span>
            <IconSparkle size={18} />
          </button>
          <button type="button" className="icon-btn" aria-label="Dismiss" onClick={onInactive}><IconClose size={22} /></button>
        </div>
      ) : (
        <AINote>AI drafted this from the visit recording — review each field before confirming.</AINote>
      )}

      <div className="title-row">
        <h2 className="h-title">Characteristics of tissue</h2>
        {drafted && (
          <Button variant="primary" icon={<IconCheckCircle size={22} />} onClick={onConfirm} className="confirm-btn" hotId="confirm-tissue">
            Confirm
          </Button>
        )}
      </div>

      {TISSUE_GROUPS.map((g) => {
        const a = answers[g.id]
        return (
          <fieldset key={g.id} className="opt-group">
            <legend className="opt-label">
              {g.label}
              <span className="req">*</span>
            </legend>
            <div className="opt-grid">
              {OPTIONS.map((opt) => {
                const isUser = a.user === opt
                const isConfirmedAi = drafted && confirmed && a.user === null && a.ai === opt
                const isDraft = drafted && !confirmed && a.ai === opt && !isUser
                const filled = isUser || isConfirmedAi
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`opt ${filled ? 'filled' : ''} ${isDraft ? 'draft' : ''} ${g.id === 'ays' && opt === '26% – 50%' ? hotTarget : ''}`}
                    aria-pressed={filled}
                    aria-label={`${g.label}: ${opt}${isDraft ? ', drafted by AI' : ''}`}
                    onClick={() => (drafted && !confirmed ? onPick(g.id, opt) : drafted ? undefined : toast('In this demo, let AI draft the answers first.'))}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )
      })}
      <div style={{ height: 96 }} />
    </div>
  )
}

/* P2: Listening to the visit. Simulated: no microphone is used. */
export function Listening({ onFinished, onInactive }) {
  const reduce = useReducedMotion()
  const [secs, setSecs] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const mm = String(Math.floor(secs / 60)).padStart(2, '0')
  const ss = String(secs % 60).padStart(2, '0')
  const bars = [14, 22, 34, 54, 34, 44, 22, 28, 14]
  return (
    <div className="listening">
      <IconMic size={40} className="mic" />
      <div className="wave" aria-hidden="true">
        {bars.map((h, i) => (
          <motion.span
            key={i}
            className="bar"
            style={{ height: h }}
            animate={reduce ? {} : { scaleY: [1, 0.45, 1] }}
            transition={{ duration: 1.1, repeat: Infinity, delay: (i % 4) * 0.18, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <h2 className="listen-title">Listening to the visit</h2>
      <p className="listen-sub">Nothing is saved yet. Ask me to pause anytime.</p>
      <div className="listen-timer" aria-label={`Recording time ${mm} minutes ${ss} seconds`}>{mm}:{ss}</div>
      <Button variant="primary" icon={<IconCheckCircle size={22} />} onClick={onFinished} className="finished-btn" hotId="finished">
        Finished
      </Button>
      <button type="button" className="text-btn blue" onClick={onInactive}>Pause</button>
      <button type="button" className="text-btn grey small" onClick={onInactive}>Cancel</button>
    </div>
  )
}

/* P4: Wound images, with one detection flagged for the clinician to verify. */
export function WoundImages({ photo2, setPhoto2, confirmed, onConfirm, onInactive, toast }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const hotDetect = useHot('detect')
  const cards = [
    { id: 1, src: '/img/wound-photo-1.jpg', value: 'Adherent yellow slough', flagged: false },
    { id: 2, src: '/img/wound-photo-2.jpg', value: photo2.value, flagged: !photo2.verified },
  ]
  const tryConfirm = () => {
    if (!photo2.verified) {
      toast('Check the flagged photo first.')
      return
    }
    onConfirm()
  }
  return (
    <div className="screen-pad">
      <AINote>AI analysed these photos — review each detection before confirming.</AINote>
      <div className="title-row">
        <h2 className="h-title">Wound images</h2>
        <Button variant="primary" icon={<IconCheckCircle size={22} />} onClick={tryConfirm} className="confirm-btn" hotId="confirm-images">
          Confirm
        </Button>
      </div>
      {cards.map((c) => (
        <div key={c.id} className="img-card">
          <div className={`photo-wrap ${confirmed ? 'solid' : ''}`}>
            <img src={c.src} alt={`Wound photo ${c.id}, blurred`} />
            <AnimatePresence>
              {c.flagged && (
                <motion.span className="verify-chip" exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.25 }}>
                  Please verify
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="img-fields">
            {c.id === 2 ? (
              <div className="field-wrap">
                <button
                  type="button"
                  className={`field ${menuOpen ? 'focus' : hotDetect}`}
                  aria-haspopup="listbox"
                  aria-expanded={menuOpen}
                  onClick={() => (confirmed ? undefined : setMenuOpen((o) => !o))}
                >
                  <span className={`field-label ${photo2.verified ? 'blue' : menuOpen ? 'blue' : ''}`}>
                    {photo2.verified ? 'Verified by clinician' : 'AI wound detection'}
                  </span>
                  <span className="field-value">{c.value}</span>
                </button>
                <AnimatePresence>
                  {menuOpen && (
                    <motion.ul
                      className="menu"
                      role="listbox"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                    >
                      {DETECTIONS.map((d) => (
                        <li key={d}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={d === c.value}
                            className={`${d === c.value ? 'sel' : ''} ${hotDetect && d === 'Adherent yellow slough' ? `${hotDetect} hot-inset` : ''}`}
                            onClick={() => {
                              setPhoto2({ value: d, verified: true })
                              setMenuOpen(false)
                            }}
                          >
                            {d}
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="field static">
                <span className="field-label">AI wound detection</span>
                <span className="field-value">{c.value}</span>
              </div>
            )}
            <div className="field notes">
              <span className="field-label">Additional notes</span>
            </div>
          </div>
        </div>
      ))}
      <div className="upload-card">
        <button type="button" className="upload-box" onClick={onInactive} aria-label="Add photo">
          <IconUpload size={64} />
        </button>
      </div>
      <div style={{ height: 96 }} />
    </div>
  )
}

import React, { useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { IconMenu, IconBack, IconChevronLeft, IconChevronRight, IconPerson, IconCalendar } from './ui.jsx'

export function AppHeader({ status, onInactive }) {
  return (
    <div className="app-header">
      <button type="button" className="icon-btn light" aria-label="Menu" onClick={onInactive}>
        <IconMenu />
      </button>
      <button type="button" className="back-link" onClick={onInactive}>
        <IconBack size={20} />
        <span>Wound list</span>
      </button>
      <div className="header-status" aria-live="polite">
        <AnimatePresence>
          {status && (
            <motion.span key={status} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              {status}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export function PatientHeader({ onInactive }) {
  return (
    <div className="patient">
      <div className="patient-name">
        John Mast Spinka <span className="patient-visit">• &nbsp;SOC evaluation</span>
      </div>
      <div className="patient-meta">
        <span><IconPerson size={14} /> Female</span>
        <span><IconCalendar size={14} /> 01/01/1990 (29)</span>
      </div>
      <div className="wound-card">
        <div className="wound-card-text">
          <div className="wound-title">Wound 2 <span className="wound-active">• Active</span></div>
          <div className="wound-date"><b>12/02/2019 (2 weeks)</b> • Diabetic ulcer</div>
          <div className="wound-loc">Foot – Left, Distal, Medial, Dorsal, Anterior, Inferior</div>
        </div>
        <div className="wound-pager">
          <button type="button" className="icon-btn blue" aria-label="Previous wound" onClick={onInactive}><IconChevronLeft /></button>
          <span>2/4</span>
          <button type="button" className="icon-btn blue" aria-label="Next wound" onClick={onInactive}><IconChevronRight /></button>
        </div>
      </div>
      <button type="button" className="btn btn-outline close-form" onClick={onInactive}><span>Close form</span></button>
    </div>
  )
}

const TABS = ['Summary', 'Wound type', 'Wound images', 'Measurement', 'Appearance', 'Characteristics of tissue', 'Exposed structure', 'Periwound skin appearance']

export function Tabs({ active, onInactive }) {
  const reduce = useReducedMotion()
  const refs = useRef({})
  const [geo, setGeo] = useState({ offset: 48, left: 0, width: 0 })

  useLayoutEffect(() => {
    const el = refs.current[active]
    if (!el) return
    const left = el.offsetLeft
    const width = el.offsetWidth
    const center = left + width / 2
    // Keep the start of the list visible when the active tab fits; otherwise centre it.
    let offset = 48
    if (offset + center > 560) offset = 364 - center
    setGeo({ offset, left, width })
  }, [active])

  const t = reduce ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
  return (
    <div className="tabs">
      <motion.div className="tabs-row" animate={{ x: geo.offset }} transition={t} initial={false}>
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            ref={(el) => (refs.current[name] = el)}
            className={`tab ${name === active ? 'active' : ''}`}
            aria-current={name === active ? 'page' : undefined}
            onClick={name === active ? undefined : onInactive}
          >
            {name}
          </button>
        ))}
        <motion.div className="tab-underline" animate={{ x: geo.left, width: geo.width }} transition={t} initial={false} />
      </motion.div>
      <div className="tabs-edge left"><button type="button" className="icon-btn" aria-label="Previous tabs" onClick={onInactive}><IconChevronLeft size={20} /></button></div>
      <div className="tabs-edge right"><button type="button" className="icon-btn" aria-label="Next tabs" onClick={onInactive}><IconChevronRight size={20} /></button></div>
    </div>
  )
}

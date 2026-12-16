import React, { createContext, useContext } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'

export const HotContext = createContext({ id: null, flash: false })
/* Marks the element the reader should tap next. It only pulses ('hot') after a wrong tap. */
export function useHot(id) {
  const { id: hotId, flash } = useContext(HotContext)
  if (!id || hotId !== id) return ''
  return flash ? 'hot-target hot' : 'hot-target'
}

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1]
export const EASE_OUT_BACK = [0.34, 1.56, 0.64, 1]

const svg = (path, size = 24, extra = {}) => (props) => (
  <svg width={props.size || size} height={props.size || size} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...extra} {...props}>
    {path}
  </svg>
)

export const IconMenu = svg(<path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />)
export const IconBack = svg(<path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />)
export const IconChevronLeft = svg(<path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />)
export const IconChevronRight = svg(<path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />)
export const IconClose = svg(<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />)
export const IconPerson = svg(<path d="M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5z" fill="currentColor" />)
export const IconCalendar = svg(
  <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /><rect x="9" y="13" width="3" height="3" fill="currentColor" stroke="none" /></g>
)
export const IconSparkle = svg(
  <path d="M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6L10 3zm8 10l.8 2.2L21 16l-2.2.8L18 19l-.8-2.2L15 16l2.2-.8L18 13z" fill="currentColor" />
)
export const IconMic = svg(
  <g><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor" /><path d="M5 11a7 7 0 0014 0M12 18v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></g>
)
export const IconCheckCircle = svg(
  <g fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16.5 9.5" strokeLinecap="round" strokeLinejoin="round" /></g>
)
export const IconUpload = svg(
  <g fill="currentColor"><path d="M4 11h7V4h3v7h7v3h-7v7h-3v-7H4z" /></g>
)

export function Button({ variant = 'primary', children, className = '', inactive, onInactive, onClick, icon, hotId, ...rest }) {
  const hot = useHot(hotId)
  const handle = (e) => {
    if (inactive) {
      onInactive && onInactive()
      return
    }
    onClick && onClick(e)
  }
  return (
    <button type="button" className={`btn btn-${variant} ${className} ${hot}`} onClick={handle} {...rest}>
      {icon}
      <span>{children}</span>
    </button>
  )
}

/* Text that rolls up when its value changes: old moves up and fades, new rises from below. */
export function RollText({ value, className = '', render, align }) {
  const reduce = useReducedMotion()
  return (
    <span className={`roll ${align === 'right' ? 'roll-right' : ''} ${className}`}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          className="roll-item"
          initial={reduce ? { opacity: 0 } : { y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {render ? render(value) : value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/* "Working" with three dots that pulse one after another. */
export function WorkingDots() {
  const reduce = useReducedMotion()
  return (
    <span className="working-dots">
      Working
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="dot"
          animate={reduce ? { opacity: 1 } : { opacity: [0.25, 1, 0.25] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
        >
          .
        </motion.span>
      ))}
    </span>
  )
}

export function Toast({ message }) {
  return (
    <div className="toast-wrap" aria-live="assertive">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message.id}
            className="toast"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

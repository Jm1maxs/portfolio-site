import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })

  return <motion.div className="mira-scroll-progress" style={{ scaleX }} aria-hidden="true" />
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  immediate = false,
  className = '',
  style,
}) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, x, y }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{
          duration,
          delay,
          ease: [0.25, 0.1, 0.25, 1],
        }}
        className={className}
        style={style}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '120px', amount: 0 }}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  )
}

export function Magnet({
  children,
  padding = 150,
  strength = 3,
  tilt = true,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
  className = '',
}) {
  const ref = useRef(null)
  const [state, setState] = useState({ x: 0, y: 0, rx: 0, ry: 0, active: false })

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(pointer: coarse)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const onMove = e => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const withinX = e.clientX >= rect.left - padding && e.clientX <= rect.right + padding
      const withinY = e.clientY >= rect.top - padding && e.clientY <= rect.bottom + padding

      if (withinX && withinY) {
        const dx = e.clientX - centerX
        const dy = e.clientY - centerY
        const maxRange = Math.max(rect.width, rect.height, 260)
        const ry = tilt ? Math.max(-8, Math.min(8, (dx / maxRange) * 14)) : 0
        const rx = tilt ? Math.max(-7, Math.min(7, -(dy / maxRange) * 12)) : 0
        setState({
          x: dx / strength,
          y: dy / strength,
          rx,
          ry,
          active: true,
        })
      } else {
        setState(prev => (prev.active ? { x: 0, y: 0, rx: 0, ry: 0, active: false } : prev))
      }
    }

    const onLeave = () => {
      setState({ x: 0, y: 0, rx: 0, ry: 0, active: false })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', onLeave)
    }
  }, [padding, strength, tilt])

  return (
    <div ref={ref} className={className}>
      <div
        style={{
          transform: tilt
            ? `perspective(950px) translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg)`
            : `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`,
          transition: state.active ? activeTransition : inactiveTransition,
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  )
}

function AnimatedChar({ char, progress, range }) {
  const opacity = useTransform(progress, range, [0.22, 1])
  return (
    <span className="mira-char">
      <span className="mira-char__ghost" aria-hidden="true">
        {char}
      </span>
      <motion.span className="mira-char__live" style={{ opacity }}>
        {char}
      </motion.span>
    </span>
  )
}

export function AnimatedText({ text, className = '' }) {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.92', 'center 0.46'],
  })

  const chars = Array.from(text)
  const total = chars.length

  return (
    <p ref={containerRef} className={className}>
      {chars.map((char, i) => {
        const start = Math.max(0, (i / total) * 0.86)
        const end = Math.min(1, start + 0.14)
        return (
          <AnimatedChar
            key={`${i}-${char}`}
            char={char}
            progress={scrollYProgress}
            range={[start, end]}
          />
        )
      })}
    </p>
  )
}

export function ContactButton({ label = '联系我', onClick, href, className = '' }) {
  if (href) {
    return (
      <a href={href} className={`mira-contact-btn ${className}`} onClick={onClick}>
        <span>{label}</span>
      </a>
    )
  }
  return (
    <button type="button" className={`mira-contact-btn ${className}`} onClick={onClick}>
      <span>{label}</span>
    </button>
  )
}

export function LiveProjectButton({ label = '查看作品', href, onClick, className = '' }) {
  if (href) {
    const isExternal = /^https?:\/\//i.test(href)
    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noreferrer' : undefined}
        className={`mira-live-btn ${className}`}
        onClick={onClick}
      >
        {label}
      </a>
    )
  }
  return (
    <button type="button" className={`mira-live-btn ${className}`} onClick={onClick}>
      {label}
    </button>
  )
}

export function CornerProp({
  src,
  sheetUrl,
  boxX = 0,
  boxY = 0,
  boxW = 1,
  boxH = 1,
  sheetSize = 2048,
  alt = '',
  className = '',
  delay = 0.1,
  fromX = -80,
  parallaxOffset = 34,
  floatDuration = 5.4,
}) {
  const propRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: propRef,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [-parallaxOffset, parallaxOffset])

  return (
    <div ref={propRef} className={`mira-corner-prop ${className}`}>
      <motion.div style={{ y }}>
        <FadeIn delay={delay} x={fromX} y={0} duration={0.9}>
          <motion.div
            animate={{ y: [0, -7, 0], rotate: [0, fromX < 0 ? 2.5 : -2.5, 0] }}
            transition={{
              duration: floatDuration,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {src ? (
              <img src={src} alt={alt} loading="lazy" className="mira-prop-img" aria-hidden={!alt} />
            ) : (
              <div
                className="mira-sprite-box"
                style={{ aspectRatio: `${boxW} / ${boxH}` }}
                aria-hidden={!alt}
              >
                <img
                  src={sheetUrl}
                  alt={alt}
                  loading="lazy"
                  style={{
                    width: `${(sheetSize / boxW) * 100}%`,
                    maxWidth: 'none',
                    left: `${(-boxX / boxW) * 100}%`,
                    top: `${(-boxY / boxH) * 100}%`,
                  }}
                />
              </div>
            )}
          </motion.div>
        </FadeIn>
      </motion.div>
    </div>
  )
}

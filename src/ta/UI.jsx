import { motion } from 'framer-motion'

export function Chapter({ num, title, tag }) {
  return (
    <motion.div
      className="ai-chapter"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '80px', amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="ai-index">
        {num}{' '}
        <motion.i
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'left center' }}
        />{' '}
        {tag}
      </div>
      <h2 className="hero-heading">{title}</h2>
    </motion.div>
  )
}

export function Options({ options, value, onChange, label }) {
  return (
    <div className="ai-options" role="group" aria-label={label}>
      {options.map((name, i) => (
        <button type="button" key={name} aria-pressed={value === i} onClick={() => onChange(i)}>{name}</button>
      ))}
    </div>
  )
}

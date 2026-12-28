import { FadeIn } from '../components/mira/Primitives'

export function Chapter({ num, title, tag }) {
  return (
    <FadeIn className="ai-chapter" y={18}>
      <div className="ai-index">{num} <i /> {tag}</div>
      <h2 className="hero-heading">{title}</h2>
    </FadeIn>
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

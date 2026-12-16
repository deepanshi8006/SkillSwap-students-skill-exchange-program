import { LEVEL_LABELS } from '../../constants'

// "offered" skills use the brand color, "wanted" skills use the accent color.
const variants = {
  offered: 'bg-brand-50 text-brand-700 ring-brand-200',
  wanted: 'bg-accent-50 text-accent-700 ring-accent-500/30',
}

export default function SkillTag({ skill, variant = 'offered', showLevel = false, onRemove }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${variants[variant]}`}
    >
      {skill.name}
      {showLevel && skill.level && (
        <span className="font-normal opacity-70">{LEVEL_LABELS[skill.level]}</span>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(skill)}
          className="-mr-1 rounded-full px-1 leading-none opacity-60 hover:opacity-100"
          aria-label={`Remove ${skill.name}`}
        >
          ✕
        </button>
      )}
    </span>
  )
}

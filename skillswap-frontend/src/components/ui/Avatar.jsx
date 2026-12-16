// Shows the student's initials on a colored circle (the color depends on their id).
const palettes = [
  'bg-brand-100 text-brand-700',
  'bg-accent-100 text-accent-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
]

const sizes = {
  sm: 'h-9 w-9 text-sm',
  md: 'h-12 w-12 text-base',
  lg: 'h-20 w-20 text-2xl',
}

export default function Avatar({ name = '', id = 0, size = 'md' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${
        palettes[id % palettes.length]
      } ${sizes[size]}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}

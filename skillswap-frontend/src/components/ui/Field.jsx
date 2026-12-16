const base =
  'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30'

const stateClasses = (error) =>
  error ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-brand-500'

function Field({ label, id, error, hint, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  )
}

export function Input({ label, id, error, hint, className = '', ...props }) {
  return (
    <Field label={label} id={id} error={error} hint={hint}>
      <input
        id={id}
        className={`${base} ${stateClasses(error)} ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
    </Field>
  )
}

export function Textarea({ label, id, error, hint, rows = 4, className = '', ...props }) {
  return (
    <Field label={label} id={id} error={error} hint={hint}>
      <textarea
        id={id}
        rows={rows}
        className={`${base} ${stateClasses(error)} ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
    </Field>
  )
}

export function Select({ label, id, error, hint, className = '', children, ...props }) {
  return (
    <Field label={label} id={id} error={error} hint={hint}>
      <select
        id={id}
        className={`${base} ${stateClasses(error)} ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
    </Field>
  )
}

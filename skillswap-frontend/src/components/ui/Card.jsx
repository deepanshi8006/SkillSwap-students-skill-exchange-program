export default function Card({ className = '', padding = 'p-5 sm:p-6', children, ...props }) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white shadow-sm ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

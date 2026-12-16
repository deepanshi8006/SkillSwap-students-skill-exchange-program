export default function StarRating({ rating = 0, count = 0 }) {
  if (!count) {
    return <span className="text-xs text-slate-500">No reviews yet</span>
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <span className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= Math.round(rating) ? 'text-amber-400' : 'text-slate-300'}>
            ★
          </span>
        ))}
      </span>
      <span className="font-semibold text-slate-800">{rating.toFixed(1)}</span>
      <span className="text-slate-500">({count})</span>
      <span className="sr-only">
        Rated {rating.toFixed(1)} out of 5 from {count} reviews
      </span>
    </span>
  )
}

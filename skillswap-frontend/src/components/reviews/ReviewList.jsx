import Avatar from '../ui/Avatar'
import Card from '../ui/Card'
import { formatDate } from '../../utils/format'

function Stars({ rating }) {
  return (
    <span className="text-sm" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rating ? 'text-amber-400' : 'text-slate-300'} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  )
}

export default function ReviewList({ reviews }) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900">Reviews</h2>
      {reviews.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No reviews yet. They appear after completed swaps.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100">
          {reviews.map((review) => (
            <li key={review.id} className="flex gap-3 py-4">
              <Avatar name={review.reviewer.name} id={review.reviewer.id} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-sm font-semibold text-slate-900">{review.reviewer.name}</span>
                  <Stars rating={review.rating} />
                  <span className="text-xs text-slate-500">{formatDate(review.createdAt)}</span>
                </div>
                {review.comment && <p className="mt-1 text-sm text-slate-700">{review.comment}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

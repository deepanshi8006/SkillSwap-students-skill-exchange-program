import { useState } from 'react'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import { Textarea } from '../ui/Field'
import { MAX_REVIEW_LENGTH } from '../../constants'
import { createReview } from '../../services/reviewService'
import { getErrorMessage } from '../../utils/errors'
import { getPerspective } from '../../utils/requests'

const RATINGS = [1, 2, 3, 4, 5]

// Lets a student rate the other student after a completed swap.
export default function ReviewModal({ request, direction, onClose, onSubmitted }) {
  const { other } = getPerspective(request, direction)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (rating === 0) {
      setError('Choose a rating from 1 to 5 stars.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await createReview(request.id, { rating, comment: comment.trim() })
      onSubmitted(other)
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <Modal title={`Review ${other.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <Alert variant="error">{error}</Alert>}

        <div>
          <p className="mb-1 text-sm font-medium text-slate-700">How was your swap?</p>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {RATINGS.map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                onClick={() => setRating(value)}
                className={`text-3xl leading-none transition-colors hover:text-amber-400 ${
                  value <= rating ? 'text-amber-400' : 'text-slate-300'
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <Textarea
          id="reviewComment"
          label="Comment (optional)"
          rows={4}
          maxLength={MAX_REVIEW_LENGTH}
          placeholder="What went well? Would you swap again?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          hint={`${comment.length}/${MAX_REVIEW_LENGTH}`}
        />

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Submit review
          </Button>
        </div>
      </form>
    </Modal>
  )
}

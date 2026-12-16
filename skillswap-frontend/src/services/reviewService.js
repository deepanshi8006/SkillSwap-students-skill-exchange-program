import api, { USE_MOCK, simulate } from './api'
import { currentUser, students } from '../data/mockData'

// Sample mode only: remembers which swaps you reviewed until the page is refreshed
const reviewedRequestIds = new Set()

// Sample mode only: a few believable reviews to show on profiles
const SAMPLE_REVIEWS = [
  { rating: 5, comment: 'Explained everything clearly and was very patient.', createdAt: '2026-11-20T10:00:00Z' },
  { rating: 5, comment: 'Well prepared and easy to talk to. Learned a lot in two sessions.', createdAt: '2026-10-28T16:30:00Z' },
  { rating: 4, comment: 'Friendly and reliable. Would swap again.', createdAt: '2026-10-02T09:15:00Z' },
]

// Used by exchangeService (sample mode) to set "reviewedByMe" on completed swaps
export const hasReviewed = (requestId) => reviewedRequestIds.has(Number(requestId))

// GET /api/users/{id}/reviews  ->  [{ id, rating, comment, createdAt, reviewer: { id, name, university } }]
export async function getReviews(userId) {
  if (!USE_MOCK) {
    const { data } = await api.get(`/users/${userId}/reviews`)
    return data
  }

  const everyone = [currentUser, ...students]
  const person = everyone.find((s) => s.id === Number(userId))
  if (!person) {
    await simulate(null)
    throw new Error('Student not found')
  }

  const reviewers = everyone.filter((s) => s.id !== person.id)
  const count = Math.min(person.reviewCount, SAMPLE_REVIEWS.length)
  const reviews = SAMPLE_REVIEWS.slice(0, count).map((review, index) => {
    const reviewer = reviewers[(index + person.id) % reviewers.length]
    return {
      id: person.id * 100 + index,
      ...review,
      reviewer: { id: reviewer.id, name: reviewer.name, university: reviewer.university },
    }
  })
  return simulate(reviews)
}

// POST /api/swaps/{id}/reviews   { rating, comment }  ->  the new review
// The backend decides who is being reviewed (the other student) and rejects
// reviews for swaps that are not completed or were already reviewed.
export async function createReview(requestId, { rating, comment }) {
  if (!USE_MOCK) {
    const { data } = await api.post(`/swaps/${requestId}/reviews`, { rating, comment })
    return data
  }

  if (reviewedRequestIds.has(Number(requestId))) {
    await simulate(null)
    throw new Error('You have already reviewed this swap.')
  }
  reviewedRequestIds.add(Number(requestId))
  return simulate({ id: Date.now(), rating, comment, createdAt: new Date().toISOString() })
}

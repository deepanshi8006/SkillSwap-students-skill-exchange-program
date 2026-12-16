import api, { USE_MOCK, simulate } from './api'
import { exchangeRequests, currentUser, students, skills } from '../data/mockData'
import { hasReviewed } from './reviewService'

// A working copy so changes last until you refresh the page
const requests = structuredClone(exchangeRequests)
let nextRequestId = 200

const STATUS_BY_ACTION = {
  accept: 'ACCEPTED',
  reject: 'REJECTED',
  complete: 'COMPLETED',
  cancel: 'CANCELLED',
}

const newestFirst = (a, b) => b.createdAt.localeCompare(a.createdAt)

// The other student's email is only revealed once a swap is accepted, and completed swaps
// say whether I already reviewed them. The real backend adds "contactEmail" and "reviewedByMe".
function withContact(request) {
  const result = { ...request, reviewedByMe: request.status === 'COMPLETED' && hasReviewed(request.id) }
  if (request.status !== 'ACCEPTED' && request.status !== 'COMPLETED') return result
  const other = request.requester.id === currentUser.id ? request.receiver : request.requester
  result.contactEmail = `${other.name.toLowerCase().replace(/\s+/g, '.')}@campus.edu`
  return result
}

const toUserRef = (user) => ({ id: user.id, name: user.name, university: user.university })
const toSkillRef = (skill) => ({ id: skill.id, name: skill.name })

// GET /api/swaps/incoming  (requests other students sent to me)
export async function getIncomingRequests() {
  if (!USE_MOCK) {
    const { data } = await api.get('/swaps/incoming')
    return data
  }
  const result = requests
    .filter((r) => r.receiver.id === currentUser.id)
    .sort(newestFirst)
    .map(withContact)
  return simulate(result)
}

// GET /api/swaps/outgoing  (requests I sent to other students)
export async function getOutgoingRequests() {
  if (!USE_MOCK) {
    const { data } = await api.get('/swaps/outgoing')
    return data
  }
  const result = requests
    .filter((r) => r.requester.id === currentUser.id)
    .sort(newestFirst)
    .map(withContact)
  return simulate(result)
}

// POST /api/swaps   { receiverId, offeredSkillId, requestedSkillId, message }  ->  new request
export async function createRequest({ receiverId, offeredSkillId, requestedSkillId, message }) {
  if (!USE_MOCK) {
    const { data } = await api.post('/swaps', {
      receiverId,
      offeredSkillId,
      requestedSkillId,
      message,
    })
    return data
  }

  const receiver = students.find((s) => s.id === Number(receiverId))
  const offered = skills.find((s) => s.id === Number(offeredSkillId))
  const requested = skills.find((s) => s.id === Number(requestedSkillId))
  if (!receiver || !offered || !requested) {
    await simulate(null)
    throw new Error('This swap request is not valid')
  }

  const duplicate = requests.some(
    (r) =>
      r.status === 'PENDING' &&
      r.requester.id === currentUser.id &&
      r.receiver.id === receiver.id &&
      r.offeredSkill.id === offered.id &&
      r.requestedSkill.id === requested.id,
  )
  if (duplicate) {
    await simulate(null)
    throw new Error('You already have a pending request for this swap')
  }

  const now = new Date().toISOString()
  const request = {
    id: nextRequestId++,
    requester: toUserRef(currentUser),
    receiver: toUserRef(receiver),
    offeredSkill: toSkillRef(offered),
    requestedSkill: toSkillRef(requested),
    message: message.trim(),
    status: 'PENDING',
    createdAt: now,
    updatedAt: now,
  }
  requests.push(request)
  return simulate(request)
}

// PUT /api/swaps/{id}/accept | reject | complete | cancel  ->  updated request
// NOTE: the sample-data version does NOT check permissions. The real backend enforces
// who may do what and which status changes are allowed. The UI only shows valid buttons,
// but the backend is the real security.
export async function updateRequestStatus(id, action) {
  if (!USE_MOCK) {
    const { data } = await api.put(`/swaps/${id}/${action}`)
    return data
  }

  const request = requests.find((r) => r.id === Number(id))
  if (!request) {
    await simulate(null)
    throw new Error('Request not found')
  }
  request.status = STATUS_BY_ACTION[action]
  request.updatedAt = new Date().toISOString()
  if (action === 'complete') {
    currentUser.swapsCompleted += 1
  }
  return simulate(withContact(request))
}

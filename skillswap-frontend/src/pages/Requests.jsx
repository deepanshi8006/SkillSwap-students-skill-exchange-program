import { useState } from 'react'
import RequestCard from '../components/requests/RequestCard'
import ReviewModal from '../components/requests/ReviewModal'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import EmptyState from '../components/ui/EmptyState'
import { Select } from '../components/ui/Field'
import Loader from '../components/ui/Loader'
import PageHeader from '../components/ui/PageHeader'
import useAsync from '../hooks/useAsync'
import useAuth from '../hooks/useAuth'
import { REQUEST_ACTION_MESSAGES, REQUEST_STATUS } from '../constants'
import {
  getIncomingRequests,
  getOutgoingRequests,
  updateRequestStatus,
} from '../services/exchangeService'
import { getErrorMessage } from '../utils/errors'

const TABS = [
  { value: 'incoming', label: 'Received' },
  { value: 'outgoing', label: 'Sent' },
]

export default function Requests() {
  const { refreshUser } = useAuth()
  const [tab, setTab] = useState('incoming')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState(null)
  const [reviewing, setReviewing] = useState(null) // the request being reviewed

  const { data, error, reload } = useAsync(
    async () => {
      const [incoming, outgoing] = await Promise.all([getIncomingRequests(), getOutgoingRequests()])
      return { incoming, outgoing }
    },
    [],
    { keepPrevious: true },
  )

  async function handleAction(request, action) {
    setBusyId(request.id)
    setNotice(null)
    try {
      await updateRequestStatus(request.id, action)
      setNotice({ type: 'success', text: REQUEST_ACTION_MESSAGES[action] })
      reload()
      // Completing a swap changes the student's stats, so refresh the profile too
      if (action === 'complete') refreshUser()
    } catch (err) {
      setNotice({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setBusyId(null)
    }
  }

  if (error) {
    return (
      <Container className="py-10">
        <Alert variant="error" onRetry={reload}>
          {error}
        </Alert>
      </Container>
    )
  }

  if (!data) return <Loader fullPage label="Loading requests…" />

  const list = data[tab].filter((r) => statusFilter === 'ALL' || r.status === statusFilter)

  return (
    <Container className="py-10">
      <PageHeader
        title="Exchange requests"
        subtitle="Answer requests from other students and follow the ones you sent."
      />

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex rounded-lg border border-slate-300 bg-white p-1" role="tablist">
          {TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={tab === item.value}
              onClick={() => setTab(item.value)}
              className={`flex-1 rounded-md px-4 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
                tab === item.value ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label} ({data[item.value].length})
            </button>
          ))}
        </div>

        <div className="sm:w-48">
          <Select
            id="statusFilter"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All statuses</option>
            {Object.entries(REQUEST_STATUS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {notice && (
        <Alert variant={notice.type} className="mt-6">
          {notice.text}
        </Alert>
      )}

      <div className="mt-6 space-y-4">
        {list.length === 0 ? (
          <EmptyState
            icon="📭"
            title={
              data[tab].length === 0
                ? tab === 'incoming'
                  ? 'No requests received yet'
                  : 'You have not sent any requests yet'
                : 'No requests with that status'
            }
            message={
              data[tab].length === 0
                ? 'Browse students and offer a swap to get things moving.'
                : 'Choose another status to see more.'
            }
            action={
              data[tab].length === 0 ? (
                <Button to="/explore">Explore students</Button>
              ) : (
                <Button variant="secondary" onClick={() => setStatusFilter('ALL')}>
                  Show all statuses
                </Button>
              )
            }
          />
        ) : (
          list.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              direction={tab}
              busy={busyId === request.id}
              onAction={handleAction}
              onReview={setReviewing}
            />
          ))
        )}
      </div>

      {reviewing && (
        <ReviewModal
          request={reviewing}
          direction={tab}
          onClose={() => setReviewing(null)}
          onSubmitted={(other) => {
            setReviewing(null)
            setNotice({ type: 'success', text: `Thanks! Your review of ${other.name} was saved.` })
            reload()
          }}
        />
      )}
    </Container>
  )
}

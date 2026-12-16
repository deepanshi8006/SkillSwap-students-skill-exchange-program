import { Link } from 'react-router-dom'
import Alert from '../components/ui/Alert'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Container from '../components/ui/Container'
import EmptyState from '../components/ui/EmptyState'
import Loader from '../components/ui/Loader'
import PageHeader from '../components/ui/PageHeader'
import SkillTag from '../components/ui/SkillTag'
import StatusBadge from '../components/ui/StatusBadge'
import useAsync from '../hooks/useAsync'
import useAuth from '../hooks/useAuth'
import { getIncomingRequests, getOutgoingRequests } from '../services/exchangeService'
import { getPerspective } from '../utils/requests'

const RECENT_COUNT = 5

function StatCard({ value, label, to }) {
  const content = (
    <Card className={to ? 'transition-colors hover:border-brand-300' : ''}>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-600">{label}</p>
    </Card>
  )
  return to ? <Link to={to}>{content}</Link> : content
}

function RecentRequest({ request, direction }) {
  const { other, iTeach, iLearn } = getPerspective(request, direction)
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="flex items-center gap-3">
        <Avatar name={other.name} id={other.id} size="sm" />
        <div>
          <p className="text-sm font-semibold text-slate-900">{other.name}</p>
          <p className="text-xs text-slate-500">
            {direction === 'incoming' ? 'Asked you' : 'You asked'} · teach {iTeach.name}, learn{' '}
            {iLearn.name}
          </p>
        </div>
      </div>
      <StatusBadge status={request.status} />
    </li>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { data, error, reload } = useAsync(async () => {
    const [incoming, outgoing] = await Promise.all([getIncomingRequests(), getOutgoingRequests()])
    return { incoming, outgoing }
  }, [])

  if (error) {
    return (
      <Container className="py-10">
        <Alert variant="error" onRetry={reload}>
          {error}
        </Alert>
      </Container>
    )
  }

  if (!data) return <Loader fullPage label="Loading your dashboard…" />

  const { incoming, outgoing } = data
  const pendingIncoming = incoming.filter((r) => r.status === 'PENDING').length
  const activeSwaps = [...incoming, ...outgoing].filter((r) => r.status === 'ACCEPTED').length

  const recent = [
    ...incoming.map((request) => ({ request, direction: 'incoming' })),
    ...outgoing.map((request) => ({ request, direction: 'outgoing' })),
  ]
    .sort((a, b) => b.request.createdAt.localeCompare(a.request.createdAt))
    .slice(0, RECENT_COUNT)

  return (
    <Container className="py-10">
      <PageHeader
        title={`Welcome back, ${user.name.split(' ')[0]}`}
        subtitle="Here is what is happening with your swaps."
        action={<Button to="/explore">Find a student</Button>}
      />

      {pendingIncoming > 0 && (
        <Alert variant="info" className="mt-6">
          You have {pendingIncoming} pending {pendingIncoming === 1 ? 'request' : 'requests'} waiting
          for a reply.{' '}
          <Link to="/requests" className="font-semibold underline">
            Review them
          </Link>
        </Alert>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard value={pendingIncoming} label="Requests to answer" to="/requests" />
        <StatCard value={activeSwaps} label="Active swaps" to="/requests" />
        <StatCard value={user.swapsCompleted} label="Swaps completed" />
        <StatCard
          value={user.reviewCount ? user.rating.toFixed(1) : '–'}
          label={user.reviewCount ? `Rating from ${user.reviewCount} reviews` : 'No reviews yet'}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Recent requests</h2>
              <Link to="/requests" className="text-sm font-medium text-brand-700 hover:text-brand-800">
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon="📭"
                  title="No requests yet"
                  message="Browse students and send your first swap request."
                  action={<Button to="/explore">Explore students</Button>}
                />
              </div>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100">
                {recent.map(({ request, direction }) => (
                  <RecentRequest key={request.id} request={request} direction={direction} />
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">My skills</h2>
            <Link to="/profile" className="text-sm font-medium text-brand-700 hover:text-brand-800">
              Manage
            </Link>
          </div>

          <p className="mt-4 text-sm font-medium text-slate-600">Can teach</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {user.offeredSkills.length === 0 && (
              <span className="text-sm text-slate-500">Nothing added yet</span>
            )}
            {user.offeredSkills.map((skill) => (
              <SkillTag key={skill.id} skill={skill} variant="offered" />
            ))}
          </div>

          <p className="mt-5 text-sm font-medium text-slate-600">Wants to learn</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {user.wantedSkills.length === 0 && (
              <span className="text-sm text-slate-500">Nothing added yet</span>
            )}
            {user.wantedSkills.map((skill) => (
              <SkillTag key={skill.id} skill={skill} variant="wanted" />
            ))}
          </div>
        </Card>
      </div>
    </Container>
  )
}

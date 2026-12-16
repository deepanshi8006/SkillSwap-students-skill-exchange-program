import { Link } from 'react-router-dom'
import Avatar from '../ui/Avatar'
import Button from '../ui/Button'
import Card from '../ui/Card'
import SkillTag from '../ui/SkillTag'
import StatusBadge from '../ui/StatusBadge'
import { formatDate } from '../../utils/format'
import { getActions, getPerspective } from '../../utils/requests'

// direction: "incoming" (sent to me) or "outgoing" (sent by me)
// onAction(request, action): action is accept | reject | cancel | complete
// onReview(request): open the review form for a completed swap
export default function RequestCard({ request, direction, busy = false, onAction, onReview }) {
  const { other, iTeach, iLearn } = getPerspective(request, direction)
  const actions = getActions(direction, request.status)

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={other.name} id={other.id} size="sm" />
          <div>
            <Link
              to={`/students/${other.id}`}
              className="font-semibold text-slate-900 hover:text-brand-700"
            >
              {other.name}
            </Link>
            <p className="text-xs text-slate-500">
              {direction === 'incoming' ? 'Sent you a request' : 'You sent a request'} on{' '}
              {formatDate(request.createdAt)}
            </p>
          </div>
        </div>
        <StatusBadge status={request.status} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 p-3 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-slate-600">You teach</span>
          <SkillTag skill={iTeach} variant="offered" />
        </div>
        <span className="text-brand-600" aria-hidden="true">
          ⇄
        </span>
        <div className="flex items-center gap-2">
          <span className="text-slate-600">You learn</span>
          <SkillTag skill={iLearn} variant="wanted" />
        </div>
      </div>

      {request.message && (
        <p className="mt-4 border-l-2 border-slate-200 pl-3 text-sm text-slate-700">
          {request.message}
        </p>
      )}

      {request.contactEmail && (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Contact {other.name.split(' ')[0]} at{' '}
          <a className="font-semibold underline" href={`mailto:${request.contactEmail}`}>
            {request.contactEmail}
          </a>
        </p>
      )}

      {request.status === 'COMPLETED' && (
        <div className="mt-4">
          {request.reviewedByMe ? (
            <p className="text-sm text-slate-500">You reviewed this swap. Thank you!</p>
          ) : (
            <Button size="sm" onClick={() => onReview(request)}>
              Leave a review
            </Button>
          )}
        </div>
      )}

      {actions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {actions.map(({ action, label, variant }) => (
            <Button
              key={action}
              size="sm"
              variant={variant}
              disabled={busy}
              onClick={() => onAction(request, action)}
            >
              {label}
            </Button>
          ))}
        </div>
      )}
    </Card>
  )
}

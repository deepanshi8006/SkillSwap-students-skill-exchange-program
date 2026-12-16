import { REQUEST_STATUS } from '../../constants'

export default function StatusBadge({ status }) {
  const config = REQUEST_STATUS[status] ?? REQUEST_STATUS.PENDING
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${config.classes}`}
    >
      {config.label}
    </span>
  )
}

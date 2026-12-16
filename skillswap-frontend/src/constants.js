export const APP_NAME = 'SkillSwap'
export const TAGLINE = 'Learn something new by teaching what you know'

// Links shown in the navbar once the student is logged in
export const NAV_LINKS = [
  { to: '/explore', label: 'Explore' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/requests', label: 'Requests' },
]

export const SKILL_LEVELS = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
]
export const LEVEL_LABELS = Object.fromEntries(SKILL_LEVELS.map((l) => [l.value, l.label]))

export const SKILL_TYPES = [
  { value: 'OFFERED', label: 'I can teach this' },
  { value: 'WANTED', label: 'I want to learn this' },
]

export const SEARCH_TYPES = [
  { value: 'ALL', label: 'All skills' },
  { value: 'OFFERED', label: 'Can teach' },
  { value: 'WANTED', label: 'Wants to learn' },
]

export const DEFAULT_SKILL_CATEGORY = 'Other'
export const MAX_MESSAGE_LENGTH = 500
export const MAX_BIO_LENGTH = 500
export const MAX_REVIEW_LENGTH = 500
export const MIN_PASSWORD_LENGTH = 8

export const REQUEST_STATUS = {
  PENDING: { label: 'Pending', classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
  ACCEPTED: { label: 'Accepted', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REJECTED: { label: 'Declined', classes: 'bg-rose-50 text-rose-700 ring-rose-200' },
  COMPLETED: { label: 'Completed', classes: 'bg-brand-50 text-brand-700 ring-brand-200' },
  CANCELLED: { label: 'Cancelled', classes: 'bg-slate-100 text-slate-600 ring-slate-200' },
}

export const REQUEST_ACTION_MESSAGES = {
  accept: 'Request accepted. You can now contact each other.',
  reject: 'Request declined.',
  cancel: 'Request cancelled.',
  complete: 'Swap marked as completed.',
}

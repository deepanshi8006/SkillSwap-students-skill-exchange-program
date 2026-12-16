// Helpers for showing an exchange request from the logged-in student's point of view.

export function getPerspective(request, direction) {
  const incoming = direction === 'incoming'
  return {
    other: incoming ? request.requester : request.receiver,
    // Incoming: the requester offers a skill to me and asks me to teach theirs.
    iTeach: incoming ? request.requestedSkill : request.offeredSkill,
    iLearn: incoming ? request.offeredSkill : request.requestedSkill,
  }
}

// Which buttons to show. The backend enforces the same rules; this only hides invalid buttons.
export function getActions(direction, status) {
  if (status === 'PENDING') {
    return direction === 'incoming'
      ? [
          { action: 'accept', label: 'Accept', variant: 'primary' },
          { action: 'reject', label: 'Decline', variant: 'secondary' },
        ]
      : [{ action: 'cancel', label: 'Cancel request', variant: 'secondary' }]
  }
  if (status === 'ACCEPTED') {
    return [{ action: 'complete', label: 'Mark as completed', variant: 'primary' }]
  }
  return []
}

import { useState } from 'react'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import { Select, Textarea } from '../ui/Field'
import { MAX_MESSAGE_LENGTH } from '../../constants'
import { createRequest } from '../../services/exchangeService'
import { getErrorMessage } from '../../utils/errors'

// mySkills: skills I can teach. student: the student I am sending the request to.
export default function SendRequestModal({ student, mySkills, onClose, onSent }) {
  const [offeredSkillId, setOfferedSkillId] = useState(mySkills[0]?.id ?? '')
  const [requestedSkillId, setRequestedSkillId] = useState(student.offeredSkills[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const cannotSend = mySkills.length === 0 || student.offeredSkills.length === 0

  async function handleSubmit(event) {
    event.preventDefault()
    if (!message.trim()) {
      setError('Add a short message so they know what you have in mind.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await createRequest({
        receiverId: student.id,
        offeredSkillId: Number(offeredSkillId),
        requestedSkillId: Number(requestedSkillId),
        message,
      })
      onSent()
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <Modal title={`Request a swap with ${student.name}`} onClose={onClose}>
      {cannotSend ? (
        <div className="space-y-4">
          <Alert variant="info">
            {mySkills.length === 0
              ? 'Add at least one skill you can teach to your profile before sending a request.'
              : `${student.name} has not listed a skill to teach yet, so there is nothing to request.`}
          </Alert>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            {mySkills.length === 0 && <Button to="/profile">Go to my profile</Button>}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && <Alert variant="error">{error}</Alert>}

          <Select
            id="offeredSkill"
            label="I will teach"
            value={offeredSkillId}
            onChange={(e) => setOfferedSkillId(e.target.value)}
          >
            {mySkills.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </Select>

          <Select
            id="requestedSkill"
            label={`I want to learn from ${student.name.split(' ')[0]}`}
            value={requestedSkillId}
            onChange={(e) => setRequestedSkillId(e.target.value)}
          >
            {student.offeredSkills.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </Select>

          <Textarea
            id="message"
            label="Message"
            rows={4}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="Say hello, suggest times that work for you, and what you hope to cover."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            hint={`${message.length}/${MAX_MESSAGE_LENGTH}`}
          />

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Send request
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}

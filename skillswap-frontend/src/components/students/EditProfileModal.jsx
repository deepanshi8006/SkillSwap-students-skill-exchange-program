import { useState } from 'react'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import { Input, Select, Textarea } from '../ui/Field'
import { MAX_BIO_LENGTH } from '../../constants'
import { updateProfile } from '../../services/studentService'
import { getErrorMessage } from '../../utils/errors'
import { yearLabel } from '../../utils/format'

const YEARS = [1, 2, 3, 4, 5, 6]

export default function EditProfileModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: user.name ?? '',
    university: user.university ?? '',
    major: user.major ?? '',
    year: user.year ?? 1,
    bio: user.bio ?? '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) =>
    setForm((f) => ({ ...f, [event.target.name]: event.target.value }))

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Enter your name.'
    if (!form.university.trim()) next.university = 'Enter your university.'
    return next
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setServerError('')
    setSubmitting(true)
    try {
      await updateProfile(form)
      onSaved()
    } catch (err) {
      setServerError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <Input id="name" name="name" label="Full name" value={form.name} onChange={handleChange} error={errors.name} />
        <Input id="university" name="university" label="University" value={form.university} onChange={handleChange} error={errors.university} />

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input id="major" name="major" label="Course or major" value={form.major} onChange={handleChange} />
          </div>
          <Select id="year" name="year" label="Year" value={form.year} onChange={handleChange}>
            {YEARS.map((year) => (
              <option key={year} value={year}>
                {yearLabel(year)}
              </option>
            ))}
          </Select>
        </div>

        <Textarea
          id="bio"
          name="bio"
          label="About you"
          rows={4}
          maxLength={MAX_BIO_LENGTH}
          value={form.bio}
          onChange={handleChange}
          hint={`${form.bio.length}/${MAX_BIO_LENGTH}`}
        />

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  )
}

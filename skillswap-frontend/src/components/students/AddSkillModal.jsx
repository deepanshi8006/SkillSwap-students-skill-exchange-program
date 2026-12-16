import { useState } from 'react'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import { Input, Select } from '../ui/Field'
import useAsync from '../../hooks/useAsync'
import { DEFAULT_SKILL_CATEGORY, SKILL_LEVELS, SKILL_TYPES } from '../../constants'
import { addUserSkill, getSkills } from '../../services/skillService'
import { getErrorMessage } from '../../utils/errors'

const MAX_SKILL_NAME_LENGTH = 50

export default function AddSkillModal({ onClose, onAdded }) {
  const { data: skills } = useAsync(() => getSkills(), [])
  const [form, setForm] = useState({
    skillName: '',
    type: 'OFFERED',
    level: 'BEGINNER',
    category: DEFAULT_SKILL_CATEGORY,
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) =>
    setForm((f) => ({ ...f, [event.target.name]: event.target.value }))

  const categories = [
    ...new Set([...(skills ?? []).map((s) => s.category), DEFAULT_SKILL_CATEGORY]),
  ].sort()

  async function handleSubmit(event) {
    event.preventDefault()
    const name = form.skillName.trim()
    if (!name) {
      setErrors({ skillName: 'Enter the name of a skill.' })
      return
    }
    setErrors({})
    setServerError('')
    setSubmitting(true)
    try {
      await addUserSkill({ ...form, skillName: name })
      onAdded()
    } catch (err) {
      setServerError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <Modal title="Add a skill" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <div>
          <Input
            id="skillName"
            name="skillName"
            label="Skill"
            list="skill-suggestions"
            maxLength={MAX_SKILL_NAME_LENGTH}
            placeholder="e.g. Python, Guitar, French"
            value={form.skillName}
            onChange={handleChange}
            error={errors.skillName}
            hint="Pick a suggestion or type a new skill."
            autoComplete="off"
          />
          <datalist id="skill-suggestions">
            {(skills ?? []).map((skill) => (
              <option key={skill.id} value={skill.name} />
            ))}
          </datalist>
        </div>

        <Select id="type" name="type" label="This skill is" value={form.type} onChange={handleChange}>
          {SKILL_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </Select>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="level" name="level" label="Your level" value={form.level} onChange={handleChange}>
            {SKILL_LEVELS.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </Select>
          <Select
            id="category"
            name="category"
            label="Category"
            value={form.category}
            onChange={handleChange}
            hint="Used only if the skill is new."
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Add skill
          </Button>
        </div>
      </form>
    </Modal>
  )
}

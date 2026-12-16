import { useState } from 'react'
import { useParams } from 'react-router-dom'
import AddSkillModal from '../components/students/AddSkillModal'
import EditProfileModal from '../components/students/EditProfileModal'
import SendRequestModal from '../components/students/SendRequestModal'
import ReviewList from '../components/reviews/ReviewList'
import Alert from '../components/ui/Alert'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Container from '../components/ui/Container'
import Loader from '../components/ui/Loader'
import SkillTag from '../components/ui/SkillTag'
import StarRating from '../components/ui/StarRating'
import useAsync from '../hooks/useAsync'
import useAuth from '../hooks/useAuth'
import { getReviews } from '../services/reviewService'
import { removeUserSkill } from '../services/skillService'
import { getCurrentUser, getStudentById } from '../services/studentService'
import { getErrorMessage } from '../utils/errors'
import { formatMonthYear, yearLabel } from '../utils/format'

function Stat({ value, label }) {
  return (
    <div>
      <p className="text-xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  )
}

function SkillSection({ title, skills, variant, emptyText, onRemove }) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {skills.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">{emptyText}</p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <SkillTag key={skill.id} skill={skill} variant={variant} showLevel onRemove={onRemove} />
          ))}
        </div>
      )}
    </Card>
  )
}

// Used for both routes: /profile (my own) and /students/:id (someone else)
export default function Profile() {
  const { id } = useParams()
  const { user: me, refreshUser } = useAuth()
  const isOwn = !id || Number(id) === me?.id

  const { data: student, error, reload } = useAsync(
    () => (isOwn ? getCurrentUser() : getStudentById(id)),
    [id, isOwn],
  )

  // Reviews are about this profile's student: me, or the student in the URL
  const reviewsUserId = isOwn ? me?.id : Number(id)
  const { data: reviews, reload: reloadReviews } = useAsync(
    () => getReviews(reviewsUserId),
    [reviewsUserId],
  )

  const [modal, setModal] = useState(null) // 'edit' | 'skill' | 'request' | null
  const [notice, setNotice] = useState(null)

  const closeModal = () => setModal(null)

  async function handleProfileChanged(message) {
    closeModal()
    setNotice({ type: 'success', text: message })
    await refreshUser()
    reload()
    reloadReviews()
  }

  async function handleRemoveSkill(skill, type) {
    setNotice(null)
    try {
      await removeUserSkill(skill.id, type)
      await refreshUser()
      reload()
    } catch (err) {
      setNotice({ type: 'error', text: getErrorMessage(err) })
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

  if (!student) return <Loader fullPage label="Loading profile…" />

  return (
    <Container className="py-10">
      {notice && (
        <Alert variant={notice.type} className="mb-6">
          {notice.text}
        </Alert>
      )}

      <Card padding="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <Avatar name={student.name} id={student.id} size="lg" />

          <div className="flex-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {student.name}
            </h1>
            <p className="mt-1 text-slate-600">
              {[student.major, student.year && yearLabel(student.year)].filter(Boolean).join(', ')}
            </p>
            <p className="text-sm text-slate-500">{student.university}</p>
            {isOwn && student.email && <p className="text-sm text-slate-500">{student.email}</p>}

            <div className="mt-3">
              <StarRating rating={student.rating} count={student.reviewCount} />
            </div>

            {student.bio ? (
              <p className="mt-4 max-w-2xl text-slate-700">{student.bio}</p>
            ) : (
              isOwn && (
                <p className="mt-4 text-sm text-slate-500">
                  Add a short bio so other students know what to expect.
                </p>
              )
            )}
          </div>

          <div className="flex flex-wrap gap-2 sm:flex-col">
            {isOwn ? (
              <>
                <Button onClick={() => setModal('skill')}>Add a skill</Button>
                <Button variant="secondary" onClick={() => setModal('edit')}>
                  Edit profile
                </Button>
              </>
            ) : (
              <Button onClick={() => setModal('request')}>Request a swap</Button>
            )}
          </div>
        </div>

        <div className="mt-6 flex gap-10 border-t border-slate-200 pt-6">
          <Stat value={student.swapsCompleted} label="Swaps completed" />
          <Stat value={student.reviewCount} label="Reviews" />
          <Stat value={formatMonthYear(student.createdAt)} label="Member since" />
        </div>
      </Card>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <SkillSection
          title="Can teach"
          skills={student.offeredSkills}
          variant="offered"
          emptyText={isOwn ? 'You have not added a skill to teach yet.' : 'No skills listed yet.'}
          onRemove={isOwn ? (skill) => handleRemoveSkill(skill, 'OFFERED') : undefined}
        />
        <SkillSection
          title="Wants to learn"
          skills={student.wantedSkills}
          variant="wanted"
          emptyText={isOwn ? 'You have not added a skill to learn yet.' : 'No skills listed yet.'}
          onRemove={isOwn ? (skill) => handleRemoveSkill(skill, 'WANTED') : undefined}
        />
      </div>

      <div className="mt-6">
        {reviews && <ReviewList reviews={reviews} />}
      </div>

      {modal === 'edit' && (
        <EditProfileModal
          user={student}
          onClose={closeModal}
          onSaved={() => handleProfileChanged('Profile updated.')}
        />
      )}
      {modal === 'skill' && (
        <AddSkillModal onClose={closeModal} onAdded={() => handleProfileChanged('Skill added.')} />
      )}
      {modal === 'request' && (
        <SendRequestModal
          student={student}
          mySkills={me?.offeredSkills ?? []}
          onClose={closeModal}
          onSent={() => {
            closeModal()
            setNotice({
              type: 'success',
              text: `Request sent to ${student.name}. Track it on your Requests page.`,
            })
          }}
        />
      )}
    </Container>
  )
}

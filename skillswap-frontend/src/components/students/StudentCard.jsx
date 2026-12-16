import Avatar from '../ui/Avatar'
import Button from '../ui/Button'
import Card from '../ui/Card'
import SkillTag from '../ui/SkillTag'
import StarRating from '../ui/StarRating'

function SkillRow({ label, skills, variant, max }) {
  if (!skills.length) return null
  const visible = skills.slice(0, max)
  const hidden = skills.length - visible.length

  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-slate-500">{label}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        {visible.map((skill) => (
          <SkillTag key={skill.id} skill={skill} variant={variant} />
        ))}
        {hidden > 0 && <span className="px-1 text-xs text-slate-500">+{hidden} more</span>}
      </div>
    </div>
  )
}

export default function StudentCard({ student }) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start gap-3">
        <Avatar name={student.name} id={student.id} />
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-900">{student.name}</h3>
          <p className="truncate text-sm text-slate-600">{student.major}</p>
          <p className="truncate text-xs text-slate-500">{student.university}</p>
        </div>
      </div>

      <div className="mt-3">
        <StarRating rating={student.rating} count={student.reviewCount} />
      </div>

      <div className="mt-4 flex-1 space-y-3">
        <SkillRow label="Can teach" skills={student.offeredSkills} variant="offered" max={3} />
        <SkillRow label="Wants to learn" skills={student.wantedSkills} variant="wanted" max={2} />
      </div>

      <Button to={`/students/${student.id}`} variant="secondary" className="mt-5 w-full">
        View profile
      </Button>
    </Card>
  )
}

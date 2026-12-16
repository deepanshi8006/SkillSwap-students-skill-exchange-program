import api, { USE_MOCK, simulate } from './api'
import { skills as mockSkills, currentUser } from '../data/mockData'
import { DEFAULT_SKILL_CATEGORY } from '../constants'

// GET /api/skills
export async function getSkills() {
  if (!USE_MOCK) {
    const { data } = await api.get('/skills')
    return data
  }
  return simulate(mockSkills)
}

// Categories are derived from the skill list, so the backend needs no extra endpoint.
export async function getCategories() {
  const skills = await getSkills()
  return [...new Set(skills.map((skill) => skill.category))].sort()
}

// POST /api/users/me/skills   { skillName, category, type, level }  ->  updated user
// The backend finds the skill by name ignoring upper/lower case, or creates it,
// so "python", "Python" and " PYTHON " are always the same skill.
// "type" is OFFERED or WANTED. "category" is only used when the skill is new.
export async function addUserSkill({ skillName, category, type, level }) {
  if (!USE_MOCK) {
    const { data } = await api.post('/users/me/skills', { skillName, category, type, level })
    return data
  }

  const name = skillName.trim()
  let skill = mockSkills.find((s) => s.name.toLowerCase() === name.toLowerCase())
  if (!skill) {
    skill = {
      id: Math.max(...mockSkills.map((s) => s.id)) + 1,
      name,
      category: category || DEFAULT_SKILL_CATEGORY,
    }
    mockSkills.push(skill)
  }

  const list = type === 'OFFERED' ? currentUser.offeredSkills : currentUser.wantedSkills
  if (list.some((s) => s.id === skill.id)) {
    await simulate(null)
    throw new Error('You have already added this skill to that list')
  }
  list.push({ ...skill, level })
  return simulate(currentUser)
}

// DELETE /api/users/me/skills/{skillId}?type=OFFERED  ->  updated user
export async function removeUserSkill(skillId, type) {
  if (!USE_MOCK) {
    const { data } = await api.delete(`/users/me/skills/${skillId}`, { params: { type } })
    return data
  }

  const key = type === 'OFFERED' ? 'offeredSkills' : 'wantedSkills'
  currentUser[key] = currentUser[key].filter((s) => s.id !== Number(skillId))
  return simulate(currentUser)
}

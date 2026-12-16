import api, { USE_MOCK, simulate } from './api'
import { students, currentUser } from '../data/mockData'

// GET /api/users?search=python&type=OFFERED
// "search" matches a student's name, a skill name OR a skill category.
// "type" is ALL (default), OFFERED or WANTED and limits which skills are searched.
// The logged-in student is never included in the results.
export async function getStudents({ search = '', type = 'ALL' } = {}) {
  if (!USE_MOCK) {
    const { data } = await api.get('/users', {
      params: {
        search: search || undefined,
        type: type === 'ALL' ? undefined : type,
      },
    })
    return data
  }

  const query = search.trim().toLowerCase()
  const result = students.filter((student) => {
    if (!query) return true
    const skillsToSearch =
      type === 'OFFERED'
        ? student.offeredSkills
        : type === 'WANTED'
          ? student.wantedSkills
          : [...student.offeredSkills, ...student.wantedSkills]
    return (
      student.name.toLowerCase().includes(query) ||
      skillsToSearch.some(
        (skill) =>
          skill.name.toLowerCase().includes(query) || skill.category.toLowerCase().includes(query),
      )
    )
  })
  return simulate(result)
}

// GET /api/users/{id}
export async function getStudentById(id) {
  if (!USE_MOCK) {
    const { data } = await api.get(`/users/${id}`)
    return data
  }

  const student = [currentUser, ...students].find((s) => s.id === Number(id))
  if (!student) {
    await simulate(null)
    throw new Error('Student not found')
  }
  return simulate(student)
}

// GET /api/users/me
export async function getCurrentUser() {
  if (!USE_MOCK) {
    const { data } = await api.get('/users/me')
    return data
  }
  return simulate(currentUser)
}

// PUT /api/users/me   { name, university, major, year, bio }  ->  updated user
export async function updateProfile(profile) {
  if (!USE_MOCK) {
    const { data } = await api.put('/users/me', profile)
    return data
  }

  Object.assign(currentUser, {
    name: profile.name.trim(),
    university: profile.university.trim(),
    major: profile.major.trim(),
    year: Number(profile.year),
    bio: profile.bio.trim(),
  })
  return simulate(currentUser)
}

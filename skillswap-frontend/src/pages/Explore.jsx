import { useSearchParams } from 'react-router-dom'
import StudentCard from '../components/students/StudentCard'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import EmptyState from '../components/ui/EmptyState'
import { Input } from '../components/ui/Field'
import Loader from '../components/ui/Loader'
import PageHeader from '../components/ui/PageHeader'
import useAsync from '../hooks/useAsync'
import useDebounce from '../hooks/useDebounce'
import { SEARCH_TYPES } from '../constants'
import { getCategories } from '../services/skillService'
import { getStudents } from '../services/studentService'

export default function Explore() {
  // The search text and filter live in the URL (?search=guitar&type=OFFERED),
  // so links like "/explore?search=Music" work and the browser Back button behaves.
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const type = params.get('type') ?? 'ALL'
  const debouncedSearch = useDebounce(search, 300)

  const { data: students, loading, error, reload } = useAsync(
    () => getStudents({ search: debouncedSearch, type }),
    [debouncedSearch, type],
    { keepPrevious: true },
  )
  const { data: categories } = useAsync(() => getCategories(), [])

  function updateParam(key, value) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value && value !== 'ALL') next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }

  const hasFilters = search !== '' || type !== 'ALL'

  return (
    <Container className="py-10">
      <PageHeader
        title="Explore students"
        subtitle="Find someone who teaches what you want to learn."
      />

      {/* Filters */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex-1">
            <Input
              id="search"
              type="search"
              aria-label="Search students and skills"
              placeholder="Search by student, skill or category"
              value={search}
              onChange={(e) => updateParam('search', e.target.value)}
            />
          </div>
          <div className="flex rounded-lg border border-slate-300 bg-white p-1" role="group" aria-label="Skill type">
            {SEARCH_TYPES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => updateParam('type', option.value)}
                aria-pressed={type === option.value}
                className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors md:flex-none ${
                  type === option.value
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {categories && (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const active = search.toLowerCase() === category.toLowerCase()
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => updateParam('search', active ? '' : category)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                    active
                      ? 'border-brand-600 bg-brand-50 font-medium text-brand-700'
                      : 'border-slate-300 bg-white text-slate-600 hover:border-brand-300'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mt-8">
        {error ? (
          <Alert variant="error" onRetry={reload}>
            {error}
          </Alert>
        ) : !students ? (
          <Loader label="Finding students…" />
        ) : students.length === 0 ? (
          <EmptyState
            title="No students match your search"
            message="Try a different skill or category, or clear the filters to see everyone."
            action={
              hasFilters && (
                <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-600" aria-live="polite">
              {students.length} {students.length === 1 ? 'student' : 'students'} found
            </p>
            <div
              className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${
                loading ? 'opacity-60 transition-opacity' : ''
              }`}
            >
              {students.map((student) => (
                <StudentCard key={student.id} student={student} />
              ))}
            </div>
          </>
        )}
      </div>
    </Container>
  )
}

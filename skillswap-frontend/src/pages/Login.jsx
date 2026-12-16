import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { Input } from '../components/ui/Field'
import useAuth from '../hooks/useAuth'
import { USE_MOCK } from '../services/api'
import { getErrorMessage } from '../utils/errors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const location = useLocation()
  // Send the student back to the page they tried to open before being asked to log in
  const from = location.state?.from
    ? location.state.from.pathname + location.state.from.search
    : '/dashboard'

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to={from} replace />

  const handleChange = (event) =>
    setForm((f) => ({ ...f, [event.target.name]: event.target.value }))

  function validate() {
    const next = {}
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Enter your password.'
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
      await login({ email: form.email.trim(), password: form.password })
      // On success isAuthenticated becomes true and <Navigate> above redirects us
    } catch (err) {
      setServerError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Log in to SkillSwap</h1>
      <p className="mt-1 text-slate-600">Welcome back. Pick up your swaps where you left off.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        {USE_MOCK && (
          <Alert variant="info">
            Sample data mode: use any valid email and a password of 6 or more characters.
          </Alert>
        )}
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <Input
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Log in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to SkillSwap?{' '}
        <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-800">
          Create an account
        </Link>
      </p>
    </div>
  )
}

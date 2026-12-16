import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { Input } from '../components/ui/Field'
import useAuth from '../hooks/useAuth'
import { MIN_PASSWORD_LENGTH } from '../constants'
import { getErrorMessage } from '../utils/errors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const { register, isAuthenticated } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    university: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const handleChange = (event) =>
    setForm((f) => ({ ...f, [event.target.name]: event.target.value }))

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Enter your full name.'
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address.'
    if (!form.university.trim()) next.university = 'Enter your university.'
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      next.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
    }
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.'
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
      // confirmPassword is only for this form; the API never receives it
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        university: form.university.trim(),
        password: form.password,
      })
    } catch (err) {
      setServerError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create your account</h1>
      <p className="mt-1 text-slate-600">It takes a minute. You can add your skills right after.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <Input id="name" name="name" label="Full name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} />
        <Input id="email" name="email" type="email" label="Email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Input id="university" name="university" label="University" value={form.university} onChange={handleChange} error={errors.university} />
        <Input
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        />
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">
          Log in
        </Link>
      </p>
    </div>
  )
}

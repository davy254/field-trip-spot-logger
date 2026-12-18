import { useState, type FormEvent } from 'react'
import { describeError } from '../api/errors'
import { useAuth } from '../auth/useAuth'
import type { AuthMode } from '../types'

interface AuthFormProps {
  mode: AuthMode
  onModeChange: (mode: AuthMode) => void
  onClose: () => void
}

function AuthForm({ mode, onModeChange, onClose }: AuthFormProps) {
  const { login, register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isRegister = mode === 'register'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password)
      } else {
        await login(email.trim(), password)
      }
      onClose()
    } catch (err) {
      setError(describeError(err))
      setIsSubmitting(false)
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>{isRegister ? 'Create an account' : 'Log in'}</h2>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {isRegister && (
        <div className="field">
          <label htmlFor="auth-name">Name</label>
          <input
            id="auth-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={80}
            autoComplete="name"
          />
        </div>
      )}

      <div className="field">
        <label htmlFor="auth-email">Email</label>
        <input
          id="auth-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="email"
        />
      </div>

      <div className="field">
        <label htmlFor="auth-password">Password</label>
        <input
          id="auth-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={isRegister ? 8 : undefined}
          maxLength={72}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="link-button"
          onClick={() => onModeChange(isRegister ? 'login' : 'register')}
        >
          {isRegister ? 'I already have an account' : 'Create an account'}
        </button>
      </div>
    </form>
  )
}

export default AuthForm
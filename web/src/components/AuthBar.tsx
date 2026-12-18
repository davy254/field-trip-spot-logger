import { useAuth } from '../auth/useAuth'

interface AuthBarProps {
  onLoginClick: () => void
  onRegisterClick: () => void
}

function AuthBar({ onLoginClick, onRegisterClick }: AuthBarProps) {
  const { user, isAuthLoading, logout } = useAuth()

  if (isAuthLoading) {
    return <div className="auth-bar muted">Checking session…</div>
  }

  if (user) {
    return (
      <div className="auth-bar">
        <span>{user.name}</span>
        {user.role === 'ADMIN' && <span className="badge">Admin</span>}
        <button type="button" onClick={logout}>
          Log out
        </button>
      </div>
    )
  }

  return (
    <div className="auth-bar">
      <button type="button" onClick={onLoginClick}>
        Log in
      </button>
      <button type="button" onClick={onRegisterClick}>
        Register
      </button>
    </div>
  )
}

export default AuthBar
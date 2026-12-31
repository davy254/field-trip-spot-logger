import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import type { AuthMode } from '../types'
import AuthForm from './AuthForm'

const { login, register } = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
}))

vi.mock('../auth/useAuth', () => ({
  useAuth: () => ({ login, register }),
}))

describe('AuthForm', () => {
  const onClose = vi.fn()
  const onModeChange = vi.fn()

  beforeEach(() => {
    login.mockReset()
    register.mockReset()
    onClose.mockReset()
    onModeChange.mockReset()
  })

  function renderForm(mode: AuthMode = 'login') {
    render(<AuthForm mode={mode} onModeChange={onModeChange} onClose={onClose} />)
    return userEvent.setup()
  }

  it('logs in with the typed credentials and closes the form', async () => {
    login.mockResolvedValue(undefined)
    const user = renderForm()

    await user.type(screen.getByLabelText('Email'), 'me@example.com')
    await user.type(screen.getByLabelText('Password'), 'secret-password')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    await waitFor(() => expect(onClose).toHaveBeenCalled())
    expect(login).toHaveBeenCalledWith('me@example.com', 'secret-password')
  })

  it('shows the API message for a wrong password and stays open', async () => {
    login.mockRejectedValue(new ApiError(401, 'Invalid email or password'))
    const user = renderForm()

    await user.type(screen.getByLabelText('Email'), 'me@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password',
    )
    expect(onClose).not.toHaveBeenCalled()
  })

  it('shows a friendly message when the login rate limit is hit', async () => {
    login.mockRejectedValue(new ApiError(429, 'ThrottlerException: Too Many Requests'))
    const user = renderForm()

    await user.type(screen.getByLabelText('Email'), 'me@example.com')
    await user.type(screen.getByLabelText('Password'), 'whatever')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many attempts. Please wait a minute and try again.',
    )
  })

  it('registers with a name, email and password', async () => {
    register.mockResolvedValue(undefined)
    const user = renderForm('register')

    await user.type(screen.getByLabelText('Name'), 'Ada')
    await user.type(screen.getByLabelText('Email'), 'ada@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => expect(onClose).toHaveBeenCalled())
    expect(register).toHaveBeenCalledWith('Ada', 'ada@example.com', 'password123')
  })

  it('offers to switch to registration', async () => {
    const user = renderForm()

    await user.click(screen.getByRole('button', { name: 'Create an account' }))

    expect(onModeChange).toHaveBeenCalledWith('register')
  })
})
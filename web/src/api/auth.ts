import type { User } from '../types'
import { request } from './client'

export function loginRequest(email: string, password: string) {
  return request<{ accessToken: string }>('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
  })
}

export function registerRequest(name: string, email: string, password: string) {
  return request<User>('/auth/register', {
    method: 'POST',
    body: { name, email, password },
    skipAuth: true,
  })
}

export function fetchProfile(signal?: AbortSignal) {
  return request<User>('/users/profile', { signal })
}
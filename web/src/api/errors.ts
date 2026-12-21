import { ApiError } from './client'

export function describeError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) {
      return 'Too many attempts. Please wait a minute and try again.'
    }
    if (err.status === 403) {
      return 'You do not have permission to do that.'
    }
    if (err.status === 401 && err.message === 'Unauthorized') {
      return 'Your session has expired. Please log in again.'
    }
    return err.message
  }
  return err instanceof Error ? err.message : 'Something went wrong'
}
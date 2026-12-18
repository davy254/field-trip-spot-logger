const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, { signal })
  } catch (err) {
    // Re-throw AbortError untouched so useEffect cleanup still ignores it
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err
    }
    throw new ApiError(0, 'Cannot reach the server. Is the API running?')
  }

  if (response.status === 0) {
    throw new ApiError(0, 'Cannot reach the server. Is the API running?')
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    try {
      const body = await response.json()
      if (body?.message) {
        message = Array.isArray(body.message)
          ? body.message.join(', ')
          : body.message
      }
    } catch {
      // The response had no JSON body, so keep the default message
    }
    throw new ApiError(response.status, message)
  }

  return response.json() as Promise<T>
}

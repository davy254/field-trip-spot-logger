import { useEffect, useState } from 'react'
import { describeError } from '../api/errors'
import { fetchSpots } from '../api/spots'
import type { Spot } from '../types'

const NO_SPOTS: Spot[] = []

interface MapState {
  key: string
  spots: Spot[]
  total: number
  error: string | null
}

export function useMapSpots(search: string, categoryId: string, reloadKey: number) {
  const [state, setState] = useState<MapState | null>(null)
  const key = JSON.stringify([search, categoryId, reloadKey])

  useEffect(() => {
    const controller = new AbortController()

    fetchSpots({ search, categoryId, page: 1, limit: 100 }, controller.signal)
      .then((response) =>
        setState({
          key,
          spots: response.data,
          total: response.meta.total,
          error: null,
        }),
      )
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return
        }
        setState({ key, spots: [], total: 0, error: describeError(err) })
      })

    return () => controller.abort()
  }, [search, categoryId, key])

  return {
    // Old markers stay on screen while new ones load, so the map doesn't flicker
    spots: state?.spots ?? NO_SPOTS,
    total: state?.total ?? 0,
    isLoading: state?.key !== key,
    error: state?.key === key ? state.error : null,
  }
}
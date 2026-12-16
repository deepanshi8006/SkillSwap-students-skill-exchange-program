import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../utils/errors'

// Runs an async function (usually a service call) and tracks loading, data and error.
// - deps: when any value changes, the function runs again
// - keepPrevious: keep showing the old data while new data loads (nice for search)
// - reload(): run the function again on demand
export default function useAsync(asyncFn, deps = [], { keepPrevious = false } = {}) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState((s) => ({ data: keepPrevious ? s.data : null, loading: true, error: null }))

    asyncFn()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null })
      })
      .catch((err) => {
        if (!cancelled) setState({ data: null, loading: false, error: getErrorMessage(err) })
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])

  return { ...state, reload }
}

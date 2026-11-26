import { useEffect, useState } from 'react'
import { checkHealth } from '../services/health.js'

export default function useApiHealth() {
  const [status, setStatus] = useState('checking')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    let active = true

    checkHealth(controller.signal)
      .then(() => { if (active) setStatus('online') })
      .catch(() => { if (active) setStatus('offline') })
      .finally(() => clearTimeout(timeout))

    return () => {
      active = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  function refresh() {
    setStatus('checking')
    setAttempt(previous => previous + 1)
  }

  return { status, refresh }
}

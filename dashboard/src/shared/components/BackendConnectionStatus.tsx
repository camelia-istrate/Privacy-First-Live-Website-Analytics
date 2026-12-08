import { useEffect, useState } from 'react'
import { checkApiHealth } from '../apiClient'

type ConnectionState = 'checking' | 'online' | 'unavailable'

const stateLabels: Record<ConnectionState, string> = {
  checking: 'Checking API',
  online: 'API connected',
  unavailable: 'API unavailable',
}

export default function BackendConnectionStatus() {
  const [state, setState] = useState<ConnectionState>('checking')

  useEffect(() => {
    const controller = new AbortController()

    checkApiHealth(controller.signal)
      .then((isAvailable) => {
        setState(isAvailable ? 'online' : 'unavailable')
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState('unavailable')
        }
      })

    return () => controller.abort()
  }, [])

  return (
    <span
      className={`api-connection api-connection-${state}`}
      role="status"
      aria-live="polite"
    >
      <span className="api-connection-dot" aria-hidden="true" />
      {stateLabels[state]}
    </span>
  )
}

import useApiHealth from '../hooks/useApiHealth.js'

const labels = {
  checking: 'Checking backend…',
  online: 'Backend connected',
  offline: 'Backend unavailable',
}

export default function ApiStatus() {
  const { status, refresh } = useApiHealth()
  return (
    <div className="connection">
      <span className="connection-label" data-status={status} role="status">
        {labels[status]}
      </span>
      <button type="button" onClick={refresh} disabled={status === 'checking'}>
        Check again
      </button>
    </div>
  )
}

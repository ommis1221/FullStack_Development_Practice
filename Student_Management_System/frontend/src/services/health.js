export async function checkHealth(signal) {
  const response = await fetch('/api/health', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal,
  })
  if (!response.ok || (await response.json()).status !== 'UP') {
    throw new Error('Health check failed')
  }
}

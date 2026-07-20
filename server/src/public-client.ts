export function getGlydeSessionFromUrl() {
  const params = new URLSearchParams(window.location.search)
  return {
    sessionId: params.get('sessionId') || '',
    serverUrl: params.get('serverUrl') || '',
  }
}

export function normalizeServerUrl(serverUrl) {
  return (serverUrl || window.location.origin).replace(/\/$/, '')
}

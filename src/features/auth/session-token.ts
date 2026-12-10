const sessionTokenKey = 'conta-magno:admin-session-token'

let inMemoryToken: string | null | undefined

export function getSessionToken(): string | null {
  if (inMemoryToken !== undefined) return inMemoryToken

  try {
    return window.sessionStorage.getItem(sessionTokenKey)
  } catch {
    return null
  }
}

export function setSessionToken(token: string): void {
  try {
    window.sessionStorage.setItem(sessionTokenKey, token)
    inMemoryToken = undefined
  } catch {
    inMemoryToken = token
  }
}

export function clearSessionToken(): void {
  try {
    window.sessionStorage.removeItem(sessionTokenKey)
    inMemoryToken = undefined
  } catch {
    inMemoryToken = null
  }
}

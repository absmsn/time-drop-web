const ACCESS_TOKEN_KEY = 'access_token'
const REFRESH_TOKEN_KEY = 'refresh_token'
const EXPIRES_IN_KEY = 'token_expires_in'

export function getAccessToken() {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY)
    || localStorage.getItem(ACCESS_TOKEN_KEY)
    || ''
}

export function getRefreshToken() {
  return sessionStorage.getItem(REFRESH_TOKEN_KEY)
    || localStorage.getItem(REFRESH_TOKEN_KEY)
    || ''
}

export function setAuthTokens(tokens: {
  accessToken: string
  refreshToken: string
  expiresIn: number
}, rememberMe = true) {
  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken)
  storage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken)
  storage.setItem(EXPIRES_IN_KEY, String(tokens.expiresIn))
}

export function clearAuthTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(EXPIRES_IN_KEY)
  sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  sessionStorage.removeItem(REFRESH_TOKEN_KEY)
  sessionStorage.removeItem(EXPIRES_IN_KEY)
}

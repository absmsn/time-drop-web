export interface ApiResponse<T = unknown> {
  error: number
  msg: string
  data: T
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface UserProfile {
  id: string
  email: string
  username: string
  avatarUrl?: string | null
  language?: string | null
  createdAt: string
  lastLoginAt?: string | null
}

export interface LoginRequest {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterRequest {
  email: string
  username: string
  password: string
}

export interface VerifyEmailRequest {
  token: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface UpdateProfileRequest {
  username: string
  email?: string
  avatarUrl?: string | null
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

export interface LoginResponseData {
  tokens: TokenPair
  user: UserProfile
}

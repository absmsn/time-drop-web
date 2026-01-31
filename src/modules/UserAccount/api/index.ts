import request from '@/utils/request'
import type {
  ApiResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponseData,
  RefreshTokenRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  UserProfile,
  VerifyEmailRequest
} from '@/modules/UserAccount/types'

export function login (data: LoginRequest) {
  return request<ApiResponse<LoginResponseData>>({
    url: '/auth/login',
    method: 'post',
    data
  })
}

export function register (data: RegisterRequest) {
  return request<ApiResponse<null>>({
    url: '/auth/register',
    method: 'post',
    data
  })
}

export function verifyEmail (data: VerifyEmailRequest) {
  return request<ApiResponse<null>>({
    url: '/auth/verify-email',
    method: 'post',
    data
  })
}

export function forgotPassword (data: ForgotPasswordRequest) {
  return request<ApiResponse<null>>({
    url: '/auth/forgot-password',
    method: 'post',
    data
  })
}

export function resetPassword (data: ResetPasswordRequest) {
  return request<ApiResponse<null>>({
    url: '/auth/reset-password',
    method: 'post',
    data
  })
}

export function refreshToken (data: RefreshTokenRequest) {
  return request<ApiResponse<null>>({
    url: '/auth/refresh',
    method: 'post',
    data
  })
}

export function logout () {
  return request<ApiResponse<null>>({
    url: '/auth/logout',
    method: 'post'
  })
}

export function getUserProfile() {
  return request<ApiResponse<UserProfile>>({
    url: '/user/profile',
    method: 'get'
  })
}

export function updateProfile (data: UpdateProfileRequest) {
  return request<ApiResponse<null>>({
    url: '/user/profile',
    method: 'put',
    data
  })
}

export function changePassword (data: ChangePasswordRequest) {
  return request<ApiResponse<null>>({
    url: '/user/password',
    method: 'put',
    data
  })
}

export function deactivateAccount () {
  return request<ApiResponse<null>>({
    url: '/user/deactivate',
    method: 'post'
  })
}

// 切换后端语言
export function updateChangeLanguage (data) {
  return request({
    url: '/acl/changelanguage',
    method: 'post',
    data
  })
}

export function getDemoTestList (params) {
  return request({
    url: '/api/demo_test/list',
    method: 'get',
    params
  })
}

export function createDemoTest (data) {
  return request({
    url: '/api/demo_test',
    method: 'post',
    data
  })
}

export function updateDemoTest (data) {
  return request({
    url: `/api/demo_test/${ data.demoId }`,
    method: 'put',
    data
  })
}

export function deleteDemoTest (demoId) {
  return request({
    url: `/api/demo_test/${ demoId }`,
    method: 'delete'
  })
}

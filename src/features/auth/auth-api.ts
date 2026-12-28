import { api } from '@/lib/api'
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  ResendVerificationResponse,
  UserResponse,
  VerifyEmailPayload,
  VerifyEmailResponse,
} from '@/types/api'

export const authApi = {
  login: (payload: LoginPayload) =>
    api.post<AuthResponse>('/auth/login', payload, { auth: false }),

  register: (payload: RegisterPayload) =>
    api.post<UserResponse>('/auth/register', payload, { auth: false }),

  getMe: () => api.get<UserResponse>('/auth/me'),

  verifyEmail: (payload: VerifyEmailPayload) =>
    api.post<VerifyEmailResponse>('/auth/verify-email', payload, { auth: false }),

  resendVerification: (email: string) =>
    api.post<ResendVerificationResponse>(
      '/auth/resend-verification',
      { email },
      { auth: false },
    ),
}

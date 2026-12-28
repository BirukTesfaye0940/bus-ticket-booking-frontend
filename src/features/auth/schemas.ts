import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().email('auth:validation.emailInvalid'),
  password: z.string().min(1, 'auth:validation.passwordRequired'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'auth:validation.fullNameMin'),
  email: z.string().trim().email('auth:validation.emailInvalid'),
  phone_number: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{9,15}$/, 'auth:validation.phoneInvalid'),
  password: z.string().min(8, 'auth:validation.passwordMin'),
})

export type RegisterFormValues = z.infer<typeof registerSchema>

export const verifyEmailSchema = z.object({
  email: z.string().trim().email('auth:validation.emailInvalid'),
  code: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, 'auth:validation.codeLength'),
})

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>

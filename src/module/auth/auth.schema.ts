import { exclusiveFields, matchFields } from '@common/utils/zod-helper'
import z from 'zod'

export const VerificationCodeSchema = z.object({
  id: z.int(),
  code: z.string(),
  email: z.email(),
  type: z.enum(['VERIFY_EMAIL', 'FORGOT_PASSWORD', 'LOGIN_2FA', 'DISABLE_2FA']),
  expiresAt: z.date(),
  createdAt: z.date()
})

export const SendOtpBodySchema = VerificationCodeSchema.pick({ email: true, type: true })

export const RegisterBodySchema = z
  .object({
    email: z.email(),
    name: z.string().min(1),
    password: z.string().min(6),
    confirmPassword: z.string(),
    code: z.string()
  })
  .superRefine(matchFields('password', 'confirmPassword', 'Passwords do not match'))

export const LoginBodySchema = RegisterBodySchema.pick({ email: true, password: true })
export const RefreshTokenBodySchema = z.object({ refreshToken: z.string() })
export const ForgotPasswordBodySchema = RegisterBodySchema.pick({ email: true })
  .extend({
    code: z.string(),
    newPassword: z.string().min(6),
    confirmNewPassword: z.string()
  })
  .superRefine(matchFields('newPassword', 'confirmNewPassword', 'Passwords do not match'))
export const Verify2FABodySchema = z.object({ token: z.string(), totpCode: z.string() })
export const Login2FABodySchema = z
  .object({ token: z.string(), totpCode: z.string().optional(), code: z.string().optional() })
  .superRefine(exclusiveFields('totpCode', 'code'))
export const Disable2FABodySchema = Login2FABodySchema.pick({ totpCode: true, code: true }).superRefine(
  exclusiveFields('totpCode', 'code')
)

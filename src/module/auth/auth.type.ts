import {
  Disable2FASchema,
  ForgotPasswordSchema,
  Login2FASchema,
  LoginSchema,
  RegisterSchema,
  SendOtpSchema,
  VerificationCodeSchema,
  Verify2FASchema
} from '@module/auth/auth.schema'
import z from 'zod'

export type VerificationCode = z.infer<typeof VerificationCodeSchema>
export type Device = {
  id: number
  userId: number
  userAgent: string
  ip: string
  isActive: boolean
  lastActiveAt: Date
  createdAt: Date
}
export type RefreshToken = {
  id: number
  deviceId: number
  token: string
  revokedAt?: Date | null
  expiresAt: Date
  createdAt: Date
}
export type SendOtp = z.infer<typeof SendOtpSchema>
export type CreateVerificationCode = SendOtp & { code: string }
export type FindVerificationCode = Pick<VerificationCode, 'email' | 'type' | 'code'>
export type Register = z.infer<typeof RegisterSchema>
export type Login = z.infer<typeof LoginSchema>
export type RequestMeta = Pick<Device, 'userAgent' | 'ip'>
export type CreateDevice = Pick<Device, 'userAgent' | 'ip' | 'userId'>
export type CreateRefreshToken = Pick<RefreshToken, 'deviceId' | 'expiresAt' | 'token'>
export type UpdateDevice = Partial<Pick<Device, 'ip' | 'isActive'>>
export type GoogleCallbackQuery = {
  code: any
  error: any
}
export type ForgotPassword = z.infer<typeof ForgotPasswordSchema>
export type Verify2FA = z.infer<typeof Verify2FASchema>
export type Login2FA = z.infer<typeof Login2FASchema>
export type Disable2FA = z.infer<typeof Disable2FASchema>

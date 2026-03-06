import {
  Disable2FABodySchema,
  ForgotPasswordBodySchema,
  Login2FABodySchema,
  LoginBodySchema,
  RefreshTokenBodySchema,
  RegisterBodySchema,
  SendOtpBodySchema,
  VerificationCodeSchema,
  Verify2FABodySchema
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
export type SendOtpBody = z.infer<typeof SendOtpBodySchema>
export type CreateVerificationCode = SendOtpBody & { code: string }
export type FindVerificationCode = Pick<VerificationCode, 'email' | 'type' | 'code'>
export type RegisterBody = z.infer<typeof RegisterBodySchema>
export type LoginBody = z.infer<typeof LoginBodySchema>
export type LoginInput = LoginBody & Pick<Device, 'userAgent' | 'ip'>
export type CreateDevice = Pick<Device, 'userAgent' | 'ip' | 'userId'>
export type CreateRefreshToken = Pick<RefreshToken, 'deviceId' | 'expiresAt' | 'token'>
export type RefreshTokenBody = z.infer<typeof RefreshTokenBodySchema>
export type RefreshTokenInput = RefreshTokenBody & Pick<Device, 'ip'>
export type UpdateDevice = { data: Partial<Pick<Device, 'ip' | 'isActive'>>; id: number }
export type GoogleCallbackQuery = {
  code: any
  error: any
}

export type ForgotPasswordBody = z.infer<typeof ForgotPasswordBodySchema>
export type Verify2FABody = z.infer<typeof Verify2FABodySchema>
export type Verify2FAInput = Verify2FABody & { userId: number }
export type Login2FABody = z.infer<typeof Login2FABodySchema>
export type Login2FAInput = Login2FABody & { userAgent: string; ip: string }
export type Disable2FABody = z.infer<typeof Disable2FABodySchema>
export type Disable2FAInput = Disable2FABody & { userId: number }

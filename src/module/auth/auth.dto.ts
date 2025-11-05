import UserSchema from '@common/model/user.model'
import VerificationCodeSchema from '@common/model/verification-code.model'
import { createZodDto } from 'nestjs-zod'
import z from 'zod'

const SendOtpBodySchema = VerificationCodeSchema.pick({ email: true, type: true })
const RegisterBodySchema = UserSchema.pick({ email: true, password: true, name: true })
  .extend({ confirmPassword: z.string(), code: z.string() })
  .superRefine((val, ctx) => {
    if (val.password !== val.confirmPassword) {
      ctx.addIssue({
        path: ['confirmPassword'],
        message: 'Passwords do not match',
        code: 'custom'
      })
    }
  })
const LoginBodySchema = UserSchema.pick({ email: true, password: true })
const RefreshTokenBodySchema = z.object({ refreshToken: z.string() })
const ForgotPasswordBodySchema = UserSchema.pick({ email: true })
  .extend({
    code: z.string(),
    newPassword: z.string().min(6),
    confirmNewPassword: z.string()
  })
  .superRefine((val, ctx) => {
    if (val.newPassword !== val.confirmNewPassword) {
      ctx.addIssue({
        path: ['confirmPassword'],
        message: 'Passwords do not match',
        code: 'custom'
      })
    }
  })
const Verify2FABodySchema = z.object({ token: z.string(), totpCode: z.string() })
const Login2FABodySchema = z
  .object({ token: z.string(), totpCode: z.string().optional(), code: z.string().optional() })
  .superRefine(({ totpCode, code }, ctx) => {
    if (totpCode && code) {
      ctx.addIssue({
        code: 'custom',
        path: ['totpCode'],
        message: "Only one verification code is required (either 'totpCode' or 'code')"
      })
      ctx.addIssue({
        code: 'custom',
        path: ['code'],
        message: "Only one verification code is required (either 'totpCode' or 'code')"
      })
    } else if (!totpCode && !code) {
      ctx.addIssue({
        code: 'custom',
        path: ['totpCode'],
        message: "A verification code is required (either 'totpCode' or 'code')"
      })
      ctx.addIssue({
        code: 'custom',
        path: ['code'],
        message: "A verification code is required (either 'totpCode' or 'code')"
      })
    }
  })
const Disable2FABodySchema = Login2FABodySchema.pick({ totpCode: true, code: true }).superRefine(
  ({ totpCode, code }, ctx) => {
    if (totpCode && code) {
      ctx.addIssue({
        code: 'custom',
        path: ['totpCode'],
        message: "Only one verification code is required (either 'totpCode' or 'code')"
      })
      ctx.addIssue({
        code: 'custom',
        path: ['code'],
        message: "Only one verification code is required (either 'totpCode' or 'code')"
      })
    } else if (!totpCode && !code) {
      ctx.addIssue({
        code: 'custom',
        path: ['totpCode'],
        message: "A verification code is required (either 'totpCode' or 'code')"
      })
      ctx.addIssue({
        code: 'custom',
        path: ['code'],
        message: "A verification code is required (either 'totpCode' or 'code')"
      })
    }
  }
)

export type SendOtpBodyType = z.infer<typeof SendOtpBodySchema>
export type RegisterBodyType = z.infer<typeof RegisterBodySchema>
export type LoginBodyType = z.infer<typeof LoginBodySchema>
export type RefreshTokenBodyType = z.infer<typeof RefreshTokenBodySchema>
export type GoogleCallbackQueryType = {
  code: any
  error: any
}
export type ForgotPasswordBodyType = z.infer<typeof ForgotPasswordBodySchema>
export type Verify2FABodyType = z.infer<typeof Verify2FABodySchema>
export type Login2FABodyType = z.infer<typeof Login2FABodySchema>
export type Disable2FABodyType = z.infer<typeof Disable2FABodySchema>

export class SendOtpBodyDto extends createZodDto(SendOtpBodySchema) {}
export class RegisterBodyDto extends createZodDto(RegisterBodySchema) {}
export class LoginBodyDto extends createZodDto(LoginBodySchema) {}
export class RefreshTokenBodyDto extends createZodDto(RefreshTokenBodySchema) {}
export class LogoutBodyDto extends createZodDto(RefreshTokenBodySchema) {}
export class LogoutAllBodyDto extends createZodDto(RefreshTokenBodySchema) {}
export class ForgotPasswordBodyDto extends createZodDto(ForgotPasswordBodySchema) {}
export class Verify2FABodyDto extends createZodDto(Verify2FABodySchema) {}
export class Login2FABodyDto extends createZodDto(Login2FABodySchema) {}
export class Disable2FABodyDto extends createZodDto(Disable2FABodySchema) {}

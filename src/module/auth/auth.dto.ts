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

export type SendOtpBodyType = z.infer<typeof SendOtpBodySchema>
export type RegisterBodyType = z.infer<typeof RegisterBodySchema>
export type LoginBodyType = z.infer<typeof LoginBodySchema>
export type RefreshTokenBodyType = z.infer<typeof RefreshTokenBodySchema>
export type GoogleCallbackQueryType = {
  code: any
  error: any
}

export class SendOtpBodyDto extends createZodDto(SendOtpBodySchema) {}
export class RegisterBodyDto extends createZodDto(RegisterBodySchema) {}
export class LoginBodyDto extends createZodDto(LoginBodySchema) {}
export class RefreshTokenBodyDto extends createZodDto(RefreshTokenBodySchema) {}
export class LogoutBodyDto extends createZodDto(RefreshTokenBodySchema) {}
export class LogoutAllBodyDto extends createZodDto(RefreshTokenBodySchema) {}

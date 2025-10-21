import UserSchema from '@common/model/user.model'
import VerificationCodeSchema from '@common/model/verification-code.model'
import { createZodDto } from 'nestjs-zod'
import z from 'zod'

const SendOtpBodySchema = VerificationCodeSchema.pick({ email: true, type: true })

export type SendOtpBodyType = z.infer<typeof SendOtpBodySchema>
export class SendOtpBodyDto extends createZodDto(SendOtpBodySchema) {}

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

export type RegisterBodyType = z.infer<typeof RegisterBodySchema>
export class RegisterBodyDto extends createZodDto(RegisterBodySchema) {}

const LoginBodySchema = UserSchema.pick({ email: true, password: true })

export type LoginBodyType = z.infer<typeof LoginBodySchema>
export class LoginBodyDto extends createZodDto(LoginBodySchema) {}

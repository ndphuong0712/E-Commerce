import {
  Disable2FABodySchema,
  ForgotPasswordBodySchema,
  Login2FABodySchema,
  LoginBodySchema,
  RefreshTokenBodySchema,
  RegisterBodySchema,
  SendOtpBodySchema,
  Verify2FABodySchema
} from '@module/auth/auth.schema'
import { createZodDto } from 'nestjs-zod'

export class SendOtpBodyDto extends createZodDto(SendOtpBodySchema) {}
export class RegisterBodyDto extends createZodDto(RegisterBodySchema) {}
export class LoginBodyDto extends createZodDto(LoginBodySchema) {}
export class RefreshTokenBodyDto extends createZodDto(RefreshTokenBodySchema) {}
export class LogoutBodyDto extends RefreshTokenBodyDto {}
export class LogoutAllBodyDto extends RefreshTokenBodyDto {}
export class ForgotPasswordBodyDto extends createZodDto(ForgotPasswordBodySchema) {}
export class Verify2FABodyDto extends createZodDto(Verify2FABodySchema) {}
export class Login2FABodyDto extends createZodDto(Login2FABodySchema) {}
export class Disable2FABodyDto extends createZodDto(Disable2FABodySchema) {}

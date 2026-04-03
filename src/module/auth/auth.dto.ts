import {
  Disable2FASchema,
  ForgotPasswordSchema,
  Login2FASchema,
  LoginSchema,
  RefreshTokenSchema,
  RegisterSchema,
  SendOtpSchema,
  Verify2FASchema
} from '@module/auth/auth.schema'
import { createZodDto } from 'nestjs-zod'

export class SendOtpDto extends createZodDto(SendOtpSchema) {}
export class RegisterBodyDto extends createZodDto(RegisterSchema) {}
export class LoginDto extends createZodDto(LoginSchema) {}
export class RefreshTokenDto extends createZodDto(RefreshTokenSchema) {}
export class LogoutDto extends RefreshTokenDto {}
export class ForgotPasswordDto extends createZodDto(ForgotPasswordSchema) {}
export class Verify2FADto extends createZodDto(Verify2FASchema) {}
export class Login2FADto extends createZodDto(Login2FASchema) {}
export class Disable2FADto extends createZodDto(Disable2FASchema) {}

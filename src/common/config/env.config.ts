import { ERROR } from '@common/constant/error.constant'
import z from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().int(),
  DATABASE_URL: z.string(),
  OTP_EXPIRES_IN_MINUTES: z.coerce.number().int(),
  BCRYPT_SALT: z.coerce.number().int(),
  RESEND_API_KEY: z.string(),
  ACCESS_TOKEN_SECRET: z.string(),
  REFRESH_TOKEN_SECRET: z.string(),
  SETUP_2FA_TOKEN_SECRET: z.string(),
  LOGIN_2FA_TOKEN_SECRET: z.string(),
  ACCESS_TOKEN_EXPIRES_IN: z.string(),
  REFRESH_TOKEN_EXPIRES_IN: z.string(),
  SETUP_2FA_TOKEN_EXPIRES_IN: z.string(),
  LOGIN_2FA_TOKEN_EXPIRES_IN: z.string(),
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  GOOGLE_REDIRECT_URI: z.string(),
  FRONTEND_REDIRECT_URL: z.string(),
  APP_NAME: z.string(),
  TOTP_DIGITS: z.coerce.number().int().min(4).max(8),
  TOTP_PERIOD: z.coerce.number().int().min(15).max(60),
  AWS_S3_ACCESSS_KEY: z.string(),
  AWS_S3_SECRET_ACCESSS_KEY: z.string(),
  AWS_S3_BUCKET: z.string(),
  AWS_S3_REGION: z.string(),
  PRESIGNED_URL_EXPIRES_IN_SECONDS: z.coerce.number().int().min(1),
  INVITE_MEMBER_SECRET: z.string(),
  INVITE_MEMBER_EXPIRES_IN: z.string()
})

export type Env = z.infer<typeof envSchema>

export const validateEnv = (config: Record<string, unknown>) => {
  const result = envSchema.safeParse(config)
  if (result.success) {
    return result.data
  }
  console.log(result.error.issues)
  throw ERROR.INVALID_ENV()
}

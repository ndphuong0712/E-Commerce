import z from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().int(),
  DATABASE_URL: z.string(),
  VERIFY_EMAIL_OTP_EXPIRES_IN_MINUTES: z.coerce.number().int(),
  BCRYPT_SALT: z.coerce.number().int()
})

export type EnvType = z.infer<typeof envSchema>

export const validateEnv = (config: Record<string, unknown>) => {
  const result = envSchema.safeParse(config)
  if (result.success) {
    return result.data
  }
  console.log(result.error.issues)
  throw new Error('Invalid env')
}

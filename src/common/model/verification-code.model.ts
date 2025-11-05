import { VerificationCodeType } from 'prisma/generated/prisma'
import z from 'zod'

const VerificationCodeSchema = z.object({
  id: z.int(),
  code: z.string(),
  email: z.email(),
  type: z.enum([
    VerificationCodeType.VERIFY_EMAIL,
    VerificationCodeType.FORGOT_PASSWORD,
    VerificationCodeType.LOGIN_2FA,
    VerificationCodeType.DISABLE_2FA
  ]),
  expiresAt: z.date(),
  createdAt: z.date()
})

export default VerificationCodeSchema

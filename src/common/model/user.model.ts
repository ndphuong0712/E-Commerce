import { UserRole, UserStatus } from 'prisma/generated/prisma'
import z from 'zod'

const UserSchema = z.object({
  id: z.int(),
  email: z.email(),
  name: z.string().min(1),
  password: z.string().min(6),
  phoneNumber: z
    .string()
    .regex(/^0\d{9}$/)
    .nullish(),
  avatar: z.string().nullish(),
  totpSecret: z.string(),
  status: z.enum([UserStatus.ACTIVE, UserStatus.BANNED]),
  role: z.enum([UserRole.ADMIN, UserRole.USER]),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish()
})

export default UserSchema

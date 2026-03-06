import z from 'zod'

export const UserSchema = z.object({
  id: z.int(),
  email: z.email(),
  name: z.string().min(1),
  password: z.string().min(6),
  phoneNumber: z
    .string()
    .regex(/^0\d{9}$/)
    .nullish(),
  avatar: z.string().nullish(),
  totpSecret: z.string().nullish(),
  status: z.enum(['ACTIVE', 'BANNED']),
  roleId: z.int(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish()
})

import { PaginationQuerySchema } from '@common/schema/pagination.schema'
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
  avatar: z.string().nullable(),
  totpSecret: z.string().nullish(),
  status: z.enum(['ACTIVE', 'BANNED']),
  roleId: z.int(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish()
})

export const GetUserListForAdminSchema = PaginationQuerySchema.extend({
  status: UserSchema.shape.status.optional().catch(undefined),
  roleId: z.coerce.number().int().min(1).optional().catch(undefined),
  search: z.string().min(1).optional().catch(undefined)
})

export const CreateUserByAdminSchema = UserSchema.pick({
  email: true,
  name: true,
  password: true,
  phoneNumber: true,
  avatar: true,
  status: true,
  roleId: true
})

export const UpdateUserByAdminSchema = CreateUserByAdminSchema.omit({ password: true }).extend({
  password: CreateUserByAdminSchema.shape.password.optional()
})

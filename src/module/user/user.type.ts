import {
  CreateUserByAdminSchema,
  GetUserListForAdminSchema,
  UpdateUserByAdminSchema,
  UserSchema
} from '@module/user/user.schema'
import z from 'zod'

export type User = z.infer<typeof UserSchema>
export type CreateUser = Pick<User, 'name' | 'email' | 'password'> & { roleId?: number; status?: User['status'] }
export type UpdatePasswordByEmail = Pick<User, 'email' | 'password'>
export type GetUserListForAdmin = z.infer<typeof GetUserListForAdminSchema>
export type CreateUserByAdmin = z.infer<typeof CreateUserByAdminSchema>
export type UpdateUserByAdmin = z.infer<typeof UpdateUserByAdminSchema>
